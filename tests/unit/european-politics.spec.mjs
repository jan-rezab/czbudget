import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {extractCopy} from '../../scripts/localized-shell-copy.mjs';
import debt from '../../lib/government-debt.js';
const data=JSON.parse(fs.readFileSync(new URL('../../data/european-politics.v1.json',import.meta.url)));
const EU_TOP_TEN=['DEU','FRA','ITA','ESP','NLD','POL','BEL','IRL','SWE','AUT'],PROMISED=['CZE','UKR','POL','DEU','GBR','FRA','USA','CHE','SWE','DNK'];
test('the ten largest EU economies, Czechia, the US and the original countries are covered without gaps, 2005–2025',()=>{
 assert.deepEqual(new Set(data.countries.map(c=>c.code)),new Set([...EU_TOP_TEN,...PROMISED]));
 assert.equal(data.countries.length,16);assert.equal(data.countries[0].code,'CZE');
 const ids=new Set();
 for(const c of data.countries){
  assert(c.terms[0].start<='2005-01-01');assert.equal(c.terms.at(-1).end,null);assert(c.terms.at(-1).start<='2025-12-31');
  assert.equal(new URL(c.history_url).protocol,'https:');
  for(const [i,g] of c.terms.entries()){
   assert(!ids.has(g.id));ids.add(g.id);assert.equal(g.id,`${c.code.toLowerCase()}-${g.start}`);
   if(i)assert.equal(c.terms[i-1].end,g.start);
   if(g.end)assert(g.start<g.end);
   // A cabinet without parties has to say why.
   if(!g.coalition)assert.match(g.note_en,/Caretaker or technocratic/);
   assert.equal(Boolean(g.note_en),Boolean(g.note_cs));
   if(g.program_id){const d=data.documents[g.program_id];assert(d);assert.equal(new URL(d.url).protocol,'https:');assert(d.published_on<=data.as_of);assert(d.summary_en.length&&d.summary_cs.length);}
  }
 }
});
test('the politics file carries no fiscal figures: they come from the published IMF release',()=>{
 for(const c of data.countries)assert.equal(c.observations,undefined);
 const source=fs.readFileSync(new URL('../../european-politics.js',import.meta.url),'utf8');
 assert.match(source,/\/data\/countries\/profiles\/sovereign-benchmark-slim\.v2\.json/);
 assert(!Object.values(data.portraits).some(p=>p.data_uri));
});
test('a government is measured between the year-ends nearest to its first and last day',()=>{
 assert.equal(debt.nearestYearEnd('2021-12-17'),2021);assert.equal(debt.nearestYearEnd('2014-01-29'),2013);
 assert.equal(debt.nearestYearEnd('2010-06-30'),2009);assert.equal(debt.nearestYearEnd('2010-07-01'),2010);
 const cz=data.countries.find(c=>c.code==='CZE'),list=debt.tenures(cz.terms);
 // Babiš I and II are one time in office; his 2025 return is another.
 assert.deepEqual(list.map(g=>g.leader),['Stanislav Gross','Jiří Paroubek','Mirek Topolánek','Jan Fischer','Petr Nečas','Jiří Rusnok','Bohuslav Sobotka','Andrej Babiš','Petr Fiala','Andrej Babiš']);
 assert.deepEqual(list.map(g=>{const s=debt.span(g,2005,2025);return [s.from,s.to];}),[[2005,2005],[2005,2006],[2006,2008],[2008,2010],[2010,2013],[2013,2013],[2013,2017],[2017,2021],[2021,2025],[2025,2025]]);
 assert.equal(debt.tenures(data.countries.find(c=>c.code==='DEU').terms).length,4);
});
test('consecutive governments share one reading, so changes add up to the whole period',()=>{
 for(const c of data.countries){
  const spans=debt.tenures(c.terms).map(g=>debt.span(g,2005,2025));
  assert.equal(spans[0].from,2005);assert.equal(spans.at(-1).to,2025);
  for(let i=1;i<spans.length;i++)assert.equal(spans[i].from,spans[i-1].to,`${c.code} ${i}`);
 }
});
test('changes, balances and the median elsewhere never turn a missing value into zero',()=>{
 const rows=values=>values.map(([year,gross_debt_pct_gdp,balance_pct_gdp])=>({year,gross_debt_pct_gdp,balance_pct_gdp}));
 const own=rows([[2005,30,-1],[2006,32,-3],[2007,null,null],[2008,40,-5]]);
 assert.equal(debt.change(own,2005,2006),2);assert.equal(debt.change(own,2005,2007),null);assert.equal(debt.change(own,2005,2005),null);
 assert.equal(debt.balance(own,2005,2006),-3);assert.equal(debt.balance(own,2005,2008),null);
 assert.equal(debt.median([3,null,1]),2);assert.equal(debt.median([5,1,3]),3);assert.equal(debt.median([null]),null);
 const terms=[{id:'a',leader:'A I',start:'2004-05-01',end:'2006-12-01'},{id:'b',leader:'B',start:'2006-12-01',end:null}];
 const [a,b]=debt.measure({terms,observations:own},[{observations:rows([[2005,10,0],[2006,20,0]])}],2005,2006);
 assert.deepEqual([a.change,a.elsewhere,a.balance,a.clipped],[2,10,-3,true]);assert.deepEqual([b.change,b.elsewhere,b.balance],[null,null,null]);
});
test('short tenures and constitutional distinctions remain explicit',()=>{
 const uk=data.countries.find(c=>c.code==='GBR').terms.find(g=>g.leader==='Liz Truss');
 assert.equal((Date.parse(uk.end)-Date.parse(uk.start))/86400000,49);
 assert.match(data.countries.find(c=>c.code==='CHE').note_en,/collectively/);
 assert.match(data.countries.find(c=>c.code==='USA').note_en,/Congress/);
 assert.match(data.countries.find(c=>c.code==='UKR').terms.find(g=>g.leader==='Denys Shmyhal').note_en,/did not approve/);
});
test('every country with a checked promise has an extracted party program and reviewed source evidence',()=>{
 const manifests=Object.values(data.crawl.sources).filter(s=>s.kind==='party_manifesto');
 assert.equal(manifests.length,10);
 assert.deepEqual(new Set(manifests.map(s=>s.country)),new Set(PROMISED));
 for(const source of manifests){assert.equal(source.status,'extracted');assert.match(source.sha256,/^[a-f0-9]{64}$/);assert(source.characters>1000);}
 for(const c of data.countries.filter(c=>PROMISED.includes(c.code))){
  const promises=data.promise_review.promises.filter(p=>p.country===c.code);assert(promises.length);
  for(const p of promises){
   assert.equal(p.source_sha256,data.crawl.sources[p.source_id].sha256);assert(p.quote&&p.title_en&&p.title_cs);assert(p.observed_on<=data.promise_review.as_of);
   assert(p.government_ids.every(id=>c.terms.some(g=>g.id===id)));
   for(const e of p.evidence){assert.equal(e.source_sha256,data.crawl.sources[e.source_id].sha256);assert.equal(data.crawl.sources[e.source_id].status,'extracted');}
  }
 }
});
test('future, incomparable, qualitative and reversed promises cannot silently become achieved scores',()=>{
 const promises=data.promise_review.promises,p=id=>promises.find(p=>p.id===id);
 assert.equal(p('dnk-welfare-envelope').actual,null);assert(p('dnk-welfare-envelope').deadline>data.promise_review.as_of);assert.equal(p('dnk-welfare-envelope').status,'not_due');
 assert.equal(p('ukr-defence-floor').comparison,'context');assert.equal(p('ukr-defence-floor').status,'scope_mismatch');
 assert.equal(p('che-vat-position').status,'position_only');
 assert.equal(p('deu-wealth-tax').actual,null);
 assert.equal(p('gbr-ni-freeze').status,'breached_reversed');assert.deepEqual(p('gbr-ni-freeze').history.map(o=>o.value),[1.25,0]);
 assert.equal(p('usa-corporation-tax').operator,'gt');assert.equal(p('usa-corporation-tax').status,'not_implemented');
 for(const item of promises.filter(p=>p.status==='implemented')){assert.equal(item.comparison,'matched');assert.equal(item.target,item.actual);assert(item.evidence.length);}
});
test('every individual leader has a self-contained portrait and attribution',()=>{
 for(const c of data.countries.filter(c=>c.code!=='CHE'))for(const g of c.terms){const p=data.portraits[debt.person(g.leader)];assert(p,g.leader);assert(p.author&&p.license&&p.source,g.leader);assert(fs.statSync(new URL('../../'+p.path,import.meta.url)).size>1000,g.leader);}
});

test('every checked promise has a short outcome and a verdict in both languages',()=>{
 const source=fs.readFileSync(new URL('../../european-politics.js',import.meta.url),'utf8');
 const ids=data.promise_review.promises.map(p=>p.id).sort();
 for(const lang of ['en','cs']){
  const copy=extractCopy(source,'copy',lang);
  assert.deepEqual(Object.keys(copy.outcomes).sort(),ids);
  assert(Object.values(copy.outcomes).every(text=>text.length>5));
  assert.deepEqual(Object.keys(copy.verdicts),['kept','missed','reversed','unscored']);
 }
 for(const p of data.promise_review.promises)assert.match(source,new RegExp(`${p.status}:'(kept|missed|reversed|unscored)'`));
});

test('every verdict follows the published rule, whichever party made the promise',()=>{
 const terms=data.countries.flatMap(c=>c.terms),official=s=>data.crawl.sources[s.source_id].kind==='outcome_evidence';
 for(const p of data.promise_review.promises){
  const named=terms.filter(g=>p.government_ids.includes(g.id)),inOffice=named.some(g=>g.start<=p.observed_on&&(!g.end||p.observed_on<g.end));
  assert(p.observed_on<='2024-12-31');assert(p.evidence.every(official));
  if(['implemented','not_implemented','breached_reversed'].includes(p.status)){assert(p.evidence.length,p.id);assert(inOffice,p.id);}
  // The page says these governments were still in office at the end of 2024.
  if(p.status==='not_implemented')assert(named.some(g=>g.start<='2024-12-31'&&(!g.end||g.end>'2024-12-31')),p.id);
 }
});
