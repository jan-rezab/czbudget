import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import test from "node:test";
import views from "../../lib/municipal-budget-views.js";
import math from "../../lib/praha-budget-model.js";
import {annualDirectory, comparisonSet, cohort, measure, services, preferredRule, selectPeers, withPopulation} from "../../lib/municipal-peers.mjs";
import {mount} from "../../lib/municipal-peer-panel.mjs";

const own = {name:"Test A",code:"00000001",country:"CZE",currency:"CZK",basis:"actual",
  year:2025,population:100,expenditure:200,revenue:175,balance:-25};
const peer = (code, population, expenditure = 205) => ({code, name:"Test " + code,population, expenditure});
const directory = (...rows) => ({
  country:{code:"CZE",stages:["actual","enacted"]},defaults:{currency:"CZK",years:[2024,2025]},
  entities:[own,...rows],
});

test("only other comparable observations at the latest year, including both boundaries",()=>{
  const data = directory(peer("a",80,160), peer("b",120,240), peer("c",79), peer("d",121),
    peer("e",null), peer("f",90),peer("f",90),
    ...[{years:[2024]}, {years:[2025,2026]}, {country:"SVK"}, {currency:"EUR"},
        {stage:"enacted"}, {scope:"district"}, {period:"Q3"}, {entity_type:"regional"}]
      .map((fields,i)=>({...peer("other"+i,100),...fields})));
  const set = comparisonSet(own,data);
  assert.deepEqual(cohort(set,"population").map(p=>p.code),["b","a"]);
  assert.deepEqual(cohort(set,"expenditure").map(p=>p.code).sort(),["a","b","c","d","e"]);
  assert.equal(cohort(set,"population",true).length,4);
  assert.equal(measure(set.others.find(p=>p.code==="e"),"expenditure","resident"),null);
});

test("no fabricated denominator, silent stage change, duplicate subject or directory mismatch",()=>{
  for (const data of [null,directory(own),{...directory(),country:{code:"DEU"}},
    {...directory(),entities:[{...own,expenditure:210}]},{...directory(),country:{code:"CZE",stages:["cash"]}}]) {
    assert.equal(comparisonSet(own,data).matched,false);
  }
  assert.equal(comparisonSet({...own,population:null},directory()).own.population,100);
  assert.equal(measure({...own,population:0},"expenditure","resident"),null);
  assert.equal(measure(own,"balance","resident"),-0.25);
  assert.equal(measure(own,"missing","share"),null);
  assert.equal(measure({...own,health:0},"health","share"),0);
  assert.equal(measure({...own,expenditure:0},"balance","share"),null);
  const candidates = Array.from({length:40},(_,i)=>peer(String(i+100),200+i));
  assert.equal(cohort(comparisonSet(own,directory(...candidates)),"population",true).length,10);
});

function entity(row) {
  return {national_id:row.code,currency_code:"CZK",fiscal_year:2025,population:{value:row.population},
    budget_breakdown:{fiscal_year:2025,fiscal_period:"2025-12",stages:{actual:{
      purpose_expenditure_total_czk:row.expenditure,
      purpose_expenditure:[["3111",20],["3211",30],["2212",row.expenditure-50]]}}}};
}
test("Czech purpose groups require exact identity, year, scope and reconciled totals",()=>{
  const input = entity(own);
  const result = services(input,own,views,math.serviceFor);
  assert.equal(measure(result,"education","share"),25);
  assert.equal(measure(result,"transport","resident"),1.5);
  assert.equal(measure(result,"culture","share"),null);
  for (const mismatch of [{code:"other"},{expenditure:222},{population:50},{year:2026}])
    assert.equal(services(input,{...own,...mismatch},views,math.serviceFor),null);
  input.budget_breakdown.stages.actual.purpose_expenditure[0][1] = null;
  assert.equal(services(input,own,views,math.serviceFor),null);
});

test("same interface in both languages, cohort and plan remain separate",async t=>{
  const original = {window:globalThis.window,document:globalThis.document};
  t.after(()=>{for (const [k,v] of Object.entries(original)) if (v === undefined) delete globalThis[k]; else globalThis[k]=v;});
  globalThis.window = {MunicipalBudgetViews:views,PrahaBudgetMath:math};
  globalThis.document = {querySelector:()=>true};
  const host = {isConnected:true,contains:()=>false,querySelector:()=>null};
  const click = dataset=>host.onclick({target:{closest:()=>({dataset})}});
  const options = {profile:own,conversion:{factor:1,currency:"CZK"},lang:"cs",
    directory:directory(peer("00000002",100,300),peer("00000003",100,500),peer("00000004",100,400)),
    entity:entity(own),fetchEntity:async code=>entity(options.directory.entities.find(row=>row.code===code)),
    plan:{expenditure:180}};
  await mount(host, {...options,source:"/data/profile.json"});
  assert.match(host.innerHTML,/href="\/data\/profile.json"/);
  await mount(host, {...options,rawDownloads:false});
  assert.match(host.innerHTML,/MONITOR MF/);
  assert.doesNotMatch(host.innerHTML,/href="[^"]+\.json/);
  assert.match(host.innerHTML,/Srovnávané obce · 3/);
  assert.match(host.innerHTML,/Medián<\/dt><dd>4 Kč/);
  click({tab:"plan"});
  assert.match(host.innerHTML,/Schváleno<\/dt><dd>1,8 Kč/);
  assert.doesNotMatch(host.innerHTML,/80–120|Srovnávané obce/);
  click({tab:"services"});
  await new Promise(resolve=>setImmediate(resolve));
  assert.match(host.innerHTML,/Školy a vzdělávání/);
  assert.match(host.innerHTML,/Obce s údajem · 3 \/ 3/);
  assert.doesNotMatch(host.innerHTML,/href="[^"]+\.json/);
  click({peer:"00000002"});
  assert.match(host.innerHTML,/Zpět k mediánu/);
  click({reset:""});
  click({mode:"resident"});
  assert.doesNotMatch(host.innerHTML,/Zpět k mediánu/);
  const profile = {...own, country:"USA",currency:"USD",name:"Test & <town>",year:2026,basis:"enacted"};
  await mount(host,{profile,lang:"en",conversion:{factor:1,currency:"USD"},
    directory:{country:{code:"USA",stages:["enacted"]},defaults:{years:[2026],currency:"USD"},entities:[profile,peer("10",105)]},
    breakdown:[{code:"A",name:"Roads",amount:40},{code:"B",name:"Schools",amount:160}]});
  assert.match(host.innerHTML,/2026 · Adopted budget/);
  assert.match(host.innerHTML,/Median requires three values/);
  assert.match(host.innerHTML,/Test &amp; &lt;town&gt;/);
  assert.doesNotMatch(host.innerHTML,/Plan and actual/);
  click({tab:"services"});
  assert.match(host.innerHTML,/Roads/);
  assert.match(host.innerHTML,/80 %/);
  assert.doesNotMatch(host.innerHTML,/Median/);
});

test("unregistered references pin every dependency by its own bytes",()=>{
  const read = path=>readFileSync(new URL("../../"+path,import.meta.url));
  const module = "lib/municipal-peer-panel.mjs";
  const hasFoodReport = JSON.parse(read("deep-dives/reports.json")).reports.some(report => report.slug === "food-security");
  for (const importer of ["global-nav.js","deep-dives/index.html"]) {
    const hash = createHash("sha256").update(read("assets/psd-food-security.svg")).digest("hex");
    if (hasFoodReport) assert.ok(read(importer).includes("psd-food-security.svg?v="+hash), importer);
    else assert.doesNotMatch(read(importer).toString(), /food-security/, importer);
  }
  for (const [importers,dependencies] of [

    [["global-nav.js","deep-dives/index.html",module],["assets/psd-icons.svg"]],
    [["municipal-compare.js"],[module,"lib/municipal-peers.mjs"]],
    [["municipalities-country.js","lib/municipal-comparison.mjs"],["lib/municipal-peers.mjs"]],
    [["municipal-budget.html","praha-budget.html"],["municipal-budget.js"]],
    [["municipal-budget.js","municipal-expanded-profile.js"],[module]],
    [["municipal-expanded-profile.js"],["lib/cz-budget-labels.js"]],
    [[module],["lib/municipal-peers.mjs","lib/municipal-budget-views.js","lib/praha-budget-model.js","municipal-peer-panel.css"]],
  ]) for (const importer of importers) for (const dependency of dependencies) {
    const hash = createHash("sha256").update(read(dependency)).digest("hex");
    assert.ok(read(importer).includes(dependency.split("/").at(-1)+"?v="+hash), importer+" → "+dependency);
  }
});

test("a single explicitly dated return works without an array of historical years",()=>{
  const data={country:{code:"CZE",stages:["actual"]},defaults:{currency:"CZK"},
    entities:[own,...[1,2,3].map(i=>({...peer(String(i),100),year:2025}))]};
  const set=comparisonSet(own,data);
  assert.equal(set.matched,true);
  assert.equal(selectPeers(set,preferredRule(set)).length,3);
  assert.equal(comparisonSet({...own,year:2024},data).matched,false);
});

test("use reported population first and only fill same-year national identifiers",()=>{
  const data=directory(peer("b",0),{...peer("c",null),years:[2024]},peer("d",null));
  const ref={country:"CZE",year:2025,date:"2025-07-01",people:{[own.code]:88,b:120,c:140,d:1.5}};
  assert.equal(withPopulation(data,{...ref,country:"NOR"}),data);
  const updated=withPopulation(data,ref);
  assert.deepEqual(updated.entities.map(e=>e.population),[100,120,null,null]);
  assert.equal(data.entities[1].population,0);
  assert.equal(measure(updated.entities[1],"expenditure","resident"),205/120);
});

test("annual returns retain missing cells, avoid fictional balances and reject other periods",()=>{
  for (const iso of ["POL","DNK","SWE","UKR"]) {
    const source={country:iso,currency:"EUR",year:2025,period:"FY",stage:"actual",scope:"local",
      entities:[{code:"01",expenditure:75,revenue:100}]};
    const data={country:{code:iso},defaults:{currency:"EUR"},entities:[{code:"01"},{code:"02"}]};
    const [a,b]=annualDirectory(data,source).entities;
    assert.equal(a.balance,["POL","DNK"].includes(iso)?25:null);
    assert.equal(b.expenditure,null);
    for(const bad of [{year:2026},{country:"USA"},{period:"Q3"},{stage:"enacted"},{entities:[...source.entities,...source.entities]}])
      assert.throws(()=>annualDirectory(data,{...source,...bad}));
  }
});

test("budget viewers show the population edition without exposing raw downloads",async t=>{
  const original = {window:globalThis.window,document:globalThis.document,fetch:globalThis.fetch};
  t.after(()=>{for (const [k,v] of Object.entries(original)) if (v === undefined) delete globalThis[k]; else globalThis[k]=v;});
  globalThis.window = {MunicipalBudgetViews:views,PrahaBudgetMath:math};
  globalThis.document = {querySelector:()=>true};
  globalThis.fetch = async url=>({ok:true,json:async()=>url.includes("municipal-reference")
    ? {country:"CZE",year:2025,date:"2025-01-01",people:{"00000001":100}}
    : directory(peer("00000002",100),peer("00000003",100),peer("00000004",100))});
  const host={isConnected:true,contains:()=>false,querySelector:()=>null};
  for (const lang of ["cs","en"]) for (const rawDownloads of [false,true]) {
    await mount(host,{profile:own,conversion:{factor:1,currency:"CZK"},lang,rawDownloads});
    assert.match(host.innerHTML,/2025-01-01/);
    assert.equal(host.innerHTML.includes('href="/public-data/municipal-reference'),rawDownloads);
  }
});
