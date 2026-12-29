import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ukCouncils} from '../../server/uk-councils.mjs';
const release='eeeeeeee-abcd-abcd-abcd-eeeeeeeeeeee';
const request={release,code:'E06000001',month:'2026-03',part:0};
const call=(params,value)=>ukCouncils(new URLSearchParams(params),{readJSON:async path=>{
  assert.equal(path,'/data/international-municipalities/uk-councils/'+(params.code?[release,request.code,request.month,'0.json'].join('/'):'index.json'));
  return value;
}});
test('read only the published index or one matching disclosure range',async()=>{
  assert.equal((await call({},{release,councils:[]})).release,release);
  assert.equal((await call(request,{...request,rows:[[]]})).rows.length,1);
  await assert.rejects(call(request,{...request,rows:[],part:1}),{status:502});
  await assert.rejects(call(request,{...request,rows:Array(5001)}),{status:502});
});
test('reject unsafe paths, partial and duplicate selectors before any storage access',async()=>{
  for(const entry of [{code:'../x'},{code:'E123'},{release:'latest'},{month:'2026-13'},{part:-1},{part:10000},{object:'x'}])
    await assert.rejects(call({...request,...entry},null),{status:400});
  await assert.rejects(call({code:'E06000001'},null),{status:400});
  await assert.rejects(ukCouncils(new URLSearchParams('code=E06000001&code=E06000001&part=0&month=2026-01')),{status:400});
});
test('unpublished index is explicit, never substitute an empty council table',async()=>{
  const store={readJSON:async()=>{throw Object.assign(Error(),{code:'asset_lock_failed'});}};
  assert.deepEqual(await ukCouncils(new URLSearchParams(),store),{available:false});
  await assert.rejects(ukCouncils(new URLSearchParams(request),store),{code:'asset_lock_failed'});
});
