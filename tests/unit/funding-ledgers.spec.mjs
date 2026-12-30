import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createLedgers,missingLedger,ledgerRows,ledgerSources,teachingExample,overview,overviewText} from '../../lib/funding-ledgers.mjs';
import {chapters} from '../../lib/funding-deep-dive.mjs';
const read=f=>JSON.parse(readFileSync(new URL('../../data/'+f,import.meta.url)));
const input={education:read('education-deep-dive.v1.json'),healthInsurers:read('cz-health-insurers-2024.json'),health:read('country-health.v1.json')};
const graphs=createLedgers(input);
const get=id=>graphs.find(g=>g.id===id);
const sum=(edges,key,id)=>edges.filter(e=>e[key]===id).reduce((s,e)=>s+(e.value??0),0);
const near=(a,b)=>assert.ok(Math.abs(a-b)<.00001,`${a} != ${b}`);
test('every graph has auditable numbers and bilingual labels, including missing routes',()=>{
 assert.equal(graphs.length,16);
 for(const g of graphs.concat(['school','health','pension','social'].map(t=>missingLedger('RUS',t)))){
  const ids=new Set(g.nodes.map(n=>n.id));assert.equal(ids.size,g.nodes.length);
  for(const s of g.sourceIds)assert.ok(ledgerSources[s]?.url.startsWith('https://'));
  for(const text of [g.title,g.note,...g.nodes.flatMap(n=>[n.label,n.note]),...g.edges.map(e=>e.label)])for(const lang of ['en','cs'])assert.equal(typeof text[lang],'string');
  for(const e of g.edges){assert.ok(ids.has(e.from)&&ids.has(e.to));assert.ok(e.value===null||Number.isFinite(e.value)&&e.value>=0);assert.ok(g.nodes.find(n=>n.id===e.from).row<g.nodes.find(n=>n.id===e.to).row);if(e.value===null)assert.equal(e.status,'unknown');}
 }
});
test('Czech education consolidates ministry transfers exactly once; residual is not labelled own tax revenue',()=>{
 const g=get('cz-education'),n=Object.fromEntries(g.nodes.map(n=>[n.id,n]));near(n.ministry.value+n.residual.value,g.total);near(sum(g.edges,'to','local'),n.local.value);near(sum(g.edges,'to','delivery'),g.total);near(n.ministry.value+input.education.local.net_czk_bn-g.total,input.education.ministry.education_local_transfers_czk_bn);assert.equal(g.edges.find(e=>e.from==='residual').status,'derived');
});
test('US school revenue and expenditure retain their difference without fabricated cash balancing',()=>{
 const g=get('us-school');near(sum(g.edges,'to','district'),994.9);near(sum(g.edges,'from','district'),983.7);assert.match(g.balance.en,/not|reconciliation/);assert.equal(g.edges.find(e=>e.to==='other').status,'derived');
});
test('French primary-education categories reconcile but remain classifications within the state budget',()=>{
 const g=get('fr-school');near(sum(g.edges,'from','state'),g.total);near(sum(g.edges,'from','staff'),26.590427344);assert.ok(g.edges.every(e=>e.status==='classification'));assert.match(g.note.en,/Municipal.*outside/);
});
test('Czech insurer financing gap balances cash expenditure; missing provider amounts never become zero',()=>{
 const g=get('cz-health');near(sum(g.edges,'to','insurers'),input.healthInsurers.summary.expenditure_mczk/1000);assert.equal(g.edges.find(e=>e.to==='care').value,null);assert.equal(ledgerRows(g,'en',true).find(r=>r.status==='unknown').value,null);
});
test('OASI payments reconcile with income and reserve drawdown, separately from disability insurance',()=>{
 const g=get('us-pension');near(sum(g.edges,'to','fund'),sum(g.edges,'from','fund'));near(sum(g.edges,'from','fund'),g.total);assert.match(g.note.en,/OASI only/);
});
test('Ukraine plans remain distinct from execution and do not become payroll contributions',()=>{
 const g=get('ua-pension');near(sum(g.edges,'to','pfu'),1025.2);near(sum(g.edges,'from','pfu'),1020.9);assert.equal(g.stage,'plan');assert.match(g.note.en,/not all payroll/);for(const id of ['ua-school','ua-health','ua-social']){const p=get(id);assert.equal(p.stage,'plan');assert.equal(p.edges.at(-1).value,null);}
});
test('per-100 conversion uses the declared denominator and preserves source data',()=>{
 const g=get('us-school'),rows=ledgerRows(g,'cs',true);near(rows.filter(r=>r.to.includes('systémů')).reduce((s,r)=>s+r.value,0),100);near(g.edges[0].value,115.1);for(const topic of ['school','health','pension','social'])assert.ok(ledgerRows(missingLedger('RUS',topic),'en',true).every(r=>r.value===null));
});

test('fictional school example balances each budget and cannot be mistaken for observations',()=>{
 const g=teachingExample;assert.equal(g.stage,'illustrative');assert.ok(g.edges.every(e=>e.status==='illustrative'));near(sum(g.edges,'to','municipal'),.0001);near(sum(g.edges,'from','municipal'),.0001);near(sum(g.edges,'from','state')+sum(g.edges,'from','own'),g.total);near(sum(g.edges,'to','teachers')+sum(g.edges,'to','suppliers')+sum(g.edges,'to','builder'),g.total);
});
test('first screen: known payers fill exactly 100 cells, unknown payers stay null, wording is bilingual',()=>{
 for(const code of ['CZE','USA','FRA','RUS','UKR']){
  const cols=overview(graphs,code);assert.deepEqual(cols.map(c=>c.topic),['school','health','pension','social']);
  for(const col of cols){
   for(const x of [col.name,col.scope,col.middle,col.end,...col.payers.map(p=>p.label)].filter(Boolean))for(const lang of ['en','cs'])assert.ok(typeof x[lang]==='string'&&x[lang].length>0);
   for(const [,id] of col.middle.en.matchAll(/\{(\w+)\}/g))assert.ok(Number.isFinite(col.shares[id]));
   assert.ok(col.sources.every(s=>s?.url.startsWith('https://')));assert.ok(col.payers.length>=1&&col.payers.length<=3);
   if(code==='RUS')assert.ok(col.payers.every(p=>p.share===null&&p.value===null));
   if(col.payers.every(p=>p.share!==null)){near(col.payers.reduce((s,p)=>s+p.share,0),100);assert.equal(col.payers.reduce((s,p)=>s+Math.round(p.share),0),100);assert.ok(col.payers.every((p,i,a)=>!i||a[i-1].share>=p.share));}
   else assert.ok(col.payers.every(p=>p.share===null));
  }
 }
 // One label may stand for several payers only while their split is unknown.
 for(const g of graphs){const first=g.nodes.filter(n=>n.row===0),named=overviewText[g.id].payers.length;assert.ok(named===first.length||named===1&&first.some(n=>n.value===null),g.id);}
});
test('first screen: the numbers quoted in the page findings match the ledgers',()=>{
 const col=(code,topic)=>overview(graphs,code).find(c=>c.topic===topic),r=v=>Math.round(v);
 const cz=col('CZE','school');assert.ok(cz.year===2025&&cz.shares.ministry>50&&cz.shares.local>50);
 const us=col('USA','school').payers;assert.deepEqual(us.map(p=>r(p.share)),[45,43,12]);
 assert.equal(col('FRA','school').payers[0].share,100);assert.equal(col('UKR','school').stage,'plan');
});
test('chapter headings quote the ledgers below them',()=>{
 const share=(id,from)=>String(Math.round(get(id).edges.find(e=>e.from===from).value/get(id).total*100)),billions=v=>v.toFixed(1);
 const quoted={
  CZE:{school:[String(Math.round(get('cz-education').nodes.find(n=>n.id==='ministry').value/get('cz-education').total*100)),share('cz-education','local')],pension:[share('cz-pension','contributions')],social:[billions(get('cz-social').total)]},
  USA:{school:[share('us-school','state'),share('us-school','local'),share('us-school','federal')],health:[share('usa-health','households')],pension:[share('us-pension','tax'),share('us-pension','reserves')],social:[share('us-social','federal')]},
  FRA:{health:[share('fra-health','households')],pension:[billions(get('fr-pension').total)]},
  UKR:{school:[billions(get('ua-school').total)],pension:[share('ua-pension','pension')],social:[billions(get('ua-social').total)]},
 };
 for(const [code,topics] of Object.entries(quoted))for(const [topic,numbers] of Object.entries(topics))for(const n of numbers){
  assert.ok(chapters[code][topic].en.includes(n),`${code} ${topic} ${n}`);assert.ok(chapters[code][topic].cs.includes(n.replace('.',',')),`${code} ${topic} ${n}`);
 }
 assert.ok(Object.values(chapters.RUS).every(x=>!/\d/.test(x.en+x.cs)));
});
