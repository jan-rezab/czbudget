"""Reuse successful source validators only on identical, clean local checkouts."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
import os
from pathlib import Path
import runpy
import shutil
import subprocess
import sys
import tempfile
import time

BATCH = 'scripts/prepush-validators.sh'
POINTERS = ('static-assets', 'municipal', 'cityvizor')


def output(*args):
    return subprocess.check_output(args, timeout=30, text=True).strip()


def generations():
    # Reuse the admission client's project and identity for metadata reads only.
    client = runpy.run_path('scripts/build-admission.py')
    api = client['API']()
    def generation(name):
        key = client['encoded'](name + '/current.json')
        meta = api.request(f"https://storage.googleapis.com/storage/v1/b/{client['BUCKET']}/o/{key}?fields=generation")
        return int(meta['generation'])
    with ThreadPoolExecutor(max_workers=3) as pool:
        return dict(zip(POINTERS, pool.map(generation, POINTERS)))


def fingerprint():
    # Local data, installed dependencies and alternate sources may shadow Git
    # or the published pointers. Run live if present.
    if output('git', 'status', '--porcelain', '--ignored', '--untracked-files=normal'):
        return None
    if any(k.startswith(('DATA_ASSET_', 'PUBLIC_SNAPSHOT_', 'CITYVIZOR_SNAPSHOT_'))
           or k in ('SITE_ROOT', 'BUILD_ID', 'NODE_OPTIONS', 'NODE_PATH', 'PYTHONPATH')
           for k in os.environ):
        return None
    keys = ('PSD_GCLOUD_ACCOUNT', 'CLOUDSDK_CORE_ACCOUNT', 'LANG', 'TZ', 'NODE_ENV', 'CI', 'VIRTUAL_ENV')
    # Git prepends its private exec directory to PATH inside a hook. Bind
    # actual resolved tools instead of treating that prefix as a runtime change.
    binaries = [os.path.realpath(shutil.which(name) or name) for name in ('node','npm','python3','gcloud')]
    runtime = [sys.version, sys.executable, binaries, output('node', '-v'), output('npm', '-v'),
               output('git', '--version'), *[os.getenv(k) for k in keys]]
    inputs = ['package.json', 'package-lock.json', 'requirements.lock', 'pipeline/requirements.txt',
              'ui-environment.json', '.githooks/pre-push', BATCH, __file__]
    return dict(schema=1, head=output('git', 'rev-parse', 'HEAD'), tree=output('git', 'rev-parse', 'HEAD^{tree}'),
                runtime=hashlib.sha256(json.dumps(runtime).encode()).hexdigest(),
                inputs=[hashlib.sha256(Path(p).read_bytes()).hexdigest() for p in inputs],
                published=generations())


def snapshot():
    try:
        return fingerprint()
    except (OSError, ValueError, KeyError, subprocess.SubprocessError):
        return None


def matches(path, current):
    if not current or path.is_symlink():
        return False
    try:
        info = path.stat()
        if info.st_uid != os.getuid() or info.st_mode & 0o077:
            return False
        data = json.loads(path.read_text())
        return (data['inputs'] == current and data['passed'] is True
                and 0 <= time.time() - data['finished'] < 86400)
    except (OSError, ValueError, TypeError, KeyError):
        return False


def pin_manifest(directory, generation):
    # Save only the published index temporarily. The site reader checks each
    # range against the pack generation and digest specified in this index.
    client = runpy.run_path('scripts/build-admission.py')
    key = client['encoded']('static-assets/current.json')
    url = f"https://storage.googleapis.com/storage/v1/b/{client['BUCKET']}/o/{key}"
    lock = client['API']().request(f'{url}?alt=media&generation={int(generation)}')
    target = Path(directory)/'lock.json'
    target.write_text(json.dumps(lock))
    return str(target)


def run(path, prepare):
    before = snapshot()
    if not prepare and matches(path, before):
        print('pre-push: verified source validator receipt for', before['head'])
        return
    if prepare:
        path.unlink(missing_ok=True)
    with tempfile.TemporaryDirectory(prefix='psd-source-') as tmp:
        env = dict(os.environ, PSD_BUILD_MODE='local', PYTHONDONTWRITEBYTECODE='1')
        if before:
            env['DATA_ASSET_LOCK'] = pin_manifest(tmp, before['published']['static-assets'])
        subprocess.run(['sh', BATCH], check=True, env=env)
    if not prepare or not before:
        print('Source validators ran live. No evidence reused.')
        return
    after = snapshot()
    if not after or dict(after, published=before['published']) != before:
        raise RuntimeError('Cannot confirm unchanged source after preparation')
    if after['published'] != before['published']:
        print('Published pointers moved. The pinned checks passed but must run live at push.')
        return
    with tempfile.NamedTemporaryFile(mode='w', dir=path.parent, delete=False) as tmp:
        json.dump(dict(inputs=before, passed=True, finished=time.time()), tmp)
    os.replace(tmp.name, path)
    print('Prepared source validators for', before['head'])


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=['prepare', 'check'])
    args = parser.parse_args()
    run(Path(output('git', 'rev-parse', '--git-path', 'psd-source-checks.json')), args.action == 'prepare')
