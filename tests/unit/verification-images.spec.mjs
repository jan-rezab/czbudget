import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { recipe, pin, inspect } from '../../scripts/verification-images.mjs';
import BrowserTimings from '../../scripts/browser-timings.mjs';

const project = 'example-project';
const { files, config, key } = recipe();
const expanded = value => value.replaceAll('$PROJECT_ID', project);
const build = {
  status: 'SUCCESS', id: 'example', projectId: project,
  name: `projects/${project}/locations/europe-west1/builds/example`,
  steps: JSON.parse(expanded(JSON.stringify(config.steps))), tags: config.tags,
  results: { images: config.images.map((name,i) => ({
    name: expanded(name), digest: 'sha256:' + ['a','b'][i].repeat(64),
  })) },
};

test('verification context contains dependency inputs only, and no deployment commands', () => {
  assert.deepEqual(Object.keys(files).sort(), ['Dockerfile','cloudbuild.json','inputs.sha256','package-lock.json',
    'package.json','pipeline/requirements.txt','requirements.lock']);
  assert.deepEqual(config.steps.map(s=>s.args[0]), ['build','pull','tag']);
  assert.match(files.Dockerfile, /npm ci/);
  assert.match(files.Dockerfile, /pip check/);
  for (const file of ['package-lock.json','pipeline/requirements.txt','requirements.lock','package.json']) {
    assert.notEqual(recipe(name=>files[name]+(name===file?' ':'')).key, key);
  }
});

test('each step requires the corresponding immutable digest and current inputs', () => {
  const {next, source} = pin(build, project);
  inspect(next, source, key);
  assert.throws(()=>inspect(next,source,'other'));
  assert.throws(()=>inspect(next,source.replace(next.prepared.sdk,'sdk:latest'),key));
  assert.throws(()=>inspect(next,source.replace(next.prepared.worker,'worker:latest'),key));
  for (const change of [{status:'WORKING'}, {tags:[]}, {name:'other'}, {projectId:'other'}, {steps:[]},
    {results:{images:[]}}, {results:{images:build.results.images.map(image=>({...image,digest:'latest'}))}}]) {
    assert.throws(()=>pin({...build,...change},project));
  }
  inspect(JSON.parse(readFileSync('ui-environment.json')),readFileSync('cloudbuild.yaml','utf8'),key);
});

test('per-attempt timings retain failures and rank the longest cases without page payloads', t => {
  const rows = [];
  t.mock.method(console,'log',json=>rows.push(JSON.parse(json)));
  const reporter = new BrowserTimings();
  for (let ms=1;ms<=14;ms++) {
    reporter.onTestEnd({parent:{project:()=>({name:'mobile'})},location:{file:'test/a.spec.mjs',line:4},title:'a'},
      {duration:ms, workerIndex:1,retry:0,status:ms===14?'failed':'passed',error:'private payload'});
  }
  reporter.onEnd({status:'failed',duration:100});
  assert.equal(rows.length,15);
  assert.equal(rows.at(-1).attempts,14);
  assert.equal(rows.at(-1).slowest.length,12);
  assert.equal(rows.at(-1).slowest[0].status,'failed');
  assert.equal(rows.at(-1).slowest[0].ms,14);
  assert.ok(!JSON.stringify(rows).includes('private payload'));
});
