// Offline tooling only. The operator separately authorizes an environment build,
// reviews its Cloud Build results and pins the returned digests in a source change.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(import.meta.dirname, '..');
const read = file => readFileSync(resolve(root, file), 'utf8');
const env = JSON.parse(read('ui-environment.json'));
const yaml = read('cloudbuild.yaml');
const inputs = ['package.json', 'package-lock.json', 'requirements.lock', 'pipeline/requirements.txt'];
const registry = 'europe-west1-docker.pkg.dev/$PROJECT_ID/cloud-run-source-deploy/psd-verification-';
const hash = data => createHash('sha256').update(data).digest('hex');
const digest = /^sha256:[a-f0-9]{64}$/;
const groups = {
  worker: ['warm-browser-worker','stage-code-runtime','full-python-contracts','full-source-verification',
    'component-verification','image-browser-contract','full-verification'],
  sdk: ['build-admission','verification-input','assert-single-production','assert-verified-candidate',
    'python-contracts','hydrate-published-releases','read-active-data-release','deploy','publish-deployment-event'],
};
const dockerfile = `FROM ${env.image}
WORKDIR /opt/verification
COPY package.json package-lock.json requirements.lock ./
COPY pipeline/requirements.txt pipeline/
RUN npm ci --no-audit --no-fund && npm ls --all && npm cache clean --force
RUN if ! python3 -m pip --version; then apt-get update -qq && apt-get install -y --no-install-recommends python3-pip; fi
RUN python3 -m pip install --no-cache-dir --disable-pip-version-check --target=python -r pipeline/requirements.txt && PYTHONPATH=/opt/verification/python python3 -m pip check
RUN find node_modules python -type f -print0 | sort -z | xargs -0 sha256sum > dependencies.sha256
COPY inputs.sha256 ./
WORKDIR /workspace
`;

export function recipe(load = read) {
  for (const base of [env.image, env.sdk, env.builder]) assert.match(base, /^[\w./:-]+@sha256:[a-f0-9]{64}$/);
  const files = Object.fromEntries(inputs.map(name => [name, load(name)]));
  const key = hash(JSON.stringify([files, dockerfile, env.sdk, env.builder]));
  const tags = Object.keys(groups).map(kind => registry + kind + ':' + key);
  const steps = [
    { name: env.builder, args: ['build', '-t', tags[0], '.'] },
    { name: env.builder, args: ['pull', env.sdk] },
    { name: env.builder, args: ['tag', env.sdk, tags[1]] },
  ];
  const config = { steps, images: tags, tags: ['plane-verification','verification-environment'], timeout: '900s' };
  return { key, config, files: { ...files, Dockerfile: dockerfile, 'inputs.sha256': key + '\n',
    'cloudbuild.json': JSON.stringify(config, null, 2) + '\n' } };
}

export function inspect(config, text, key) {
  const pins = config.prepared;
  if (pins) assert.equal(pins.key, key, 'Verification inputs changed. Refresh pins or revert to the base images.');
  for (const [kind, steps] of Object.entries(groups)) {
    const expected = pins ? pins[kind] : kind === 'worker' ? config.image : config.sdk;
    if (pins) {
      assert.equal(expected.split('@')[0], registry + kind);
      assert.match(expected.split('@')[1], digest);
      assert.equal(expected.split('@').length, 2);
    }
    for (const id of steps) {
      const block = text.split('  - id: ' + id + '\n')[1]?.split('\n  - id: ')[0];
      assert.equal(block?.match(/^    name: (.+)$/m)?.[1], expected, id);
    }
  }
}

export function pin(build, project, current = env, source = yaml) {
  const { key, config } = recipe();
  assert.match(project, /^[a-z][a-z0-9-]+$/);
  assert.equal(build.projectId, project);
  assert.equal(build.status, 'SUCCESS');
  assert.ok([project, build.projectNumber].filter(Boolean).some(id =>
    build.name === `projects/${id}/locations/europe-west1/builds/${build.id}`));
  assert.ok(build.tags.includes('verification-environment') && build.tags.includes('plane-verification'));
  const expanded = value => value.replaceAll('$PROJECT_ID', project);
  assert.ok(build.steps.every(step => !step.entrypoint && !step.script && !step.env?.length && !step.dir));
  assert.deepEqual(build.steps.map(({name,args}) => ({name,args})),
    JSON.parse(expanded(JSON.stringify(config.steps))));
  const prepared = { key, build: build.id };
  const old = current.prepared || { worker: current.image, sdk: current.sdk };
  for (const [i, kind] of Object.keys(groups).entries()) {
    const matches = build.results.images.filter(image => image.name === expanded(config.images[i]));
    assert.equal(matches.length, 1);
    assert.match(matches[0].digest, digest);
    prepared[kind] = registry + kind + '@' + matches[0].digest;
    source = source.replaceAll('name: ' + old[kind] + '\n', 'name: ' + prepared[kind] + '\n');
  }
  const next = { ...current, prepared };
  inspect(next, source, key);
  return { next, source };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [action, file, project] = process.argv.slice(2);
  const { key, files } = recipe();
  if (action === 'check' || action === 'verify') {
    inspect(env, yaml, key);
    if (env.prepared && action === 'check') assert.equal(read('/opt/verification/inputs.sha256').trim(), key);
  } else if (action === 'context') {
    const dir = resolve(file);
    assert.ok(!dir.startsWith(root + '/') && dir !== root);
    mkdirSync(dir, { mode: 0o700 });
    mkdirSync(resolve(dir, 'pipeline'));
    for (const [name, contents] of Object.entries(files)) writeFileSync(resolve(dir,name), contents, { flag: 'wx' });
  } else if (action === 'pin') {
    const { next, source } = pin(JSON.parse(read(file)), project);
    writeFileSync(resolve(root, 'ui-environment.json'), JSON.stringify(next, null, 2) + '\n');
    writeFileSync(resolve(root, 'cloudbuild.yaml'), source);
  } else throw new Error('Expected check, verify, context NEW_DIRECTORY, or pin REVIEWED_BUILD_JSON PROJECT');
  console.log('Verification environment inputs', key);
}
