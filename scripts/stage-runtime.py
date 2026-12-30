#!/usr/bin/env python3
"""Assemble the explicit runtime surface after validation, outside the source context."""
import argparse
import json
import os
from pathlib import Path
import re
import shutil
import hashlib
import subprocess

DIRECTORIES = {'assets', 'cityvizor', 'cz', 'data', 'deep-dives', 'explore', 'lib', 'municipalities', 'process', 'stories', 'studio'}
# Mirrors ASSET_PATH in server/static-assets.mjs: these are served from published packs.
OFFLOADED = {'isred', 'industrial-intelligence', 'czech-nku', 'contracts', 'czech-project-geography', 'industry', 'paq',
             'monitor-2026', 'dotaceeu', 'mv-administration-grants', 'mf-perimeter-history', 'france-municipal-profiles',
             'countries', 'public-entities', 'economy', 'international-municipalities',
             'czech-sfdi-tables', 'monitor-grants'}
OFFLOADED_SUBDIRECTORIES = {'registry/source-provenance'}
OFFLOADED_FILES = {'data/trade/automotive-monthly.v1.json', 'data/municipal-budget-codebook.v1.json'} | {
    f'data/{name}.v1.json' for name in [
        'international-municipalities', 'municipal-snapshot', 'municipal-history-directory',
        'cze-medicine-reimbursements', 'cze-school-funding-2026', 'czech-consolidated-accounts',
        'czech-sfdi-financing', 'pensions-today', 'methodology-sources', 'eu-budget-flows',
        'sovereign-benchmark-slim', 'czech-municipal-budget-map', 'defense-outlook']}
ROOT_EXTENSIONS = {'.html', '.js', '.css', '.svg', '.png', '.ico', '.xml', '.txt'}


def version_runtime_references(root, output, inventory):
    """Version registered adapters in the staged image, never in authored source."""
    registry_path = root / 'chart-components.json'
    if not registry_path.exists():
        return {}
    registry = json.loads(registry_path.read_text())
    versions = {}
    for relative in registry['release']['content_versioned_adapters']:
        source = root / relative
        if not source.is_file():
            raise ValueError('Registered release adapter is missing: ' + relative)
        versions[relative] = hashlib.sha256(source.read_bytes()).hexdigest()
    candidates = [path for base in [output / 'public', output / 'server'] if base.exists()
                  for path in base.rglob('*') if path.is_file() and path.suffix in {'.html', '.js', '.mjs'}]
    for target in candidates:
        original = target.read_text()
        updated = original
        for relative, digest in versions.items():
            basename = Path(relative).name
            # Whole file names only: trade-deep-dive.js is also the end of energy-trade-deep-dive.js.
            updated = re.sub(r'(?<![\w.-])' + re.escape(basename) + r'(?![\w-])(?:\?v=[A-Za-z0-9._-]+)?',
                             basename + '?v=' + digest, updated)
        if updated != original:
            # Targets can be hard-linked to source; unlink before writing so staging
            # can never mutate the checkout it is assembling.
            target.unlink()
            target.write_text(updated)
            inventory[target.relative_to(output).as_posix()] = target.stat().st_size
    (output / 'asset-versions.json').write_text(json.dumps(versions, sort_keys=True))
    inventory['asset-versions.json'] = (output / 'asset-versions.json').stat().st_size
    return versions


def included(relative):
    parts = relative.parts
    if any(p.startswith('.') or re.search(r' \d{1,2}(?:\.|$)', p) for p in parts):
        return False
    name = relative.as_posix()
    if name in OFFLOADED_FILES:
        return False
    if len(parts) == 1:
        return relative.suffix in ROOT_EXTENSIONS and name != 'brand-preview.html'
    if parts[0] not in DIRECTORIES:
        return False
    if parts[0] == 'data' and parts[1] in OFFLOADED:
        return False
    if parts[0] == 'data' and len(parts) > 2 and '/'.join(parts[1:3]) in OFFLOADED_SUBDIRECTORIES:
        return False
    if re.fullmatch(r'data/(municipal-expansion|municipal-benchmarks)/[^/]+/[^/]+\.json', name):
        return False
    if re.fullmatch(r'data/(entities|municipal-history)/\d{8}\.json', name):
        return False
    if re.fullmatch(r'(municipalities/[^/]+/[^/]+|cz/municipalities/[^/]+)/index.html', name):
        return name in {'municipalities/france/profile/index.html', 'municipalities/germany/profile/index.html'}
    return True


def stage(root, output, lock=None):
    if output.exists():
        raise ValueError('Runtime staging must start in a new directory')
    output.mkdir(parents=True)
    inventory = {}

    def copy(source, target):
        if source.is_symlink():
            raise ValueError('Runtime symlink is not allowed: ' + str(source))
        target.parent.mkdir(parents=True, exist_ok=True)
        try:
            os.link(source, target)
        except OSError:
            shutil.copyfile(source, target)
        inventory[target.relative_to(output).as_posix()] = source.stat().st_size

    def walk(folder):
        for item in sorted(folder.iterdir()):
            relative = item.relative_to(root)
            if not included(relative):
                # Root directory names are classified independently of root file suffixes.
                if folder == root and item.name in DIRECTORIES and item.is_dir() and not item.is_symlink():
                    walk(item)
                continue
            if item.is_symlink():
                raise ValueError('Runtime symlink is not allowed: ' + str(item))
            if item.is_dir():
                walk(item)
            else:
                copy(item, output / 'public' / relative)
    walk(root)
    for source in (root / 'server').rglob('*'):
        if source.is_symlink():
            raise ValueError('Server symlink is not allowed')
        if source.is_file():
            copy(source, output / source.relative_to(root))
    if lock is not None:
        copy(lock, output / 'server/data-assets-lock.json')
    copy(root / 'nginx.conf.template', output / 'nginx.conf.template')
    copy(root / 'Dockerfile.slim', output / 'Dockerfile')
    renderer = root / 'scripts/render-localized-shells.mjs'
    if renderer.is_file():
        subprocess.run(['node', str(renderer), str(root), str(output / 'public')], check=True)
        country_shells = list((output / 'public/country-shells').glob('*.html'))
        if len(country_shells) != 390:
            raise ValueError(f'Expected 390 localized country shells, got {len(country_shells)}')
        shell_manifest = output / 'public/localized-shells.json'
        shells = json.loads(shell_manifest.read_text())
        for relative in [*shells['files'], 'localized-shells.json']:
            target = output / 'public' / relative
            if not target.is_file():
                raise ValueError('Missing localized shell: ' + str(target))
            inventory[target.relative_to(output).as_posix()] = target.stat().st_size
    version_runtime_references(root, output, inventory)
    total = sum(inventory.values())
    if total > 768 * 1024 * 1024:
        raise ValueError('Runtime context exceeds 768 MiB budget: ' + str(total))
    (output / 'inventory.json').write_text(json.dumps(inventory, sort_keys=True))
    print(json.dumps({'runtime_files': len(inventory), 'runtime_bytes': total}), flush=True)
    return inventory


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=Path.cwd())
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--lock', type=Path)
    args = parser.parse_args()
    stage(args.root.resolve(), args.output.resolve(), args.lock.resolve() if args.lock else None)
