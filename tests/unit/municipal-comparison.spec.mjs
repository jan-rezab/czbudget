import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {allocate,resident,record,put,stats,directory,benchmark,czech,lines} from "../../lib/municipal-comparison.mjs";
import {comparisonSet, preferredRule, selectPeers} from "../../lib/municipal-peers.mjs";
import {cases,sources} from "../../lib/municipal-example.mjs";
import {fields,parser,files,readRelease,native,munifi} from "../../lib/municipal-releases.mjs";
import {municipalityPage} from "../../server/municipality-page.mjs";
import {extractCopy,translateMarked} from "../../scripts/localized-shell-copy.mjs";

const source=path=>readFileSync(new URL("../../"+path,import.meta.url),"utf8");
const sample=(i,pop=100)=>{
  const row=record("A"+i,"Town "+i,2025,"EUR","actual","local",pop);
  put(row,"expenditure",i*100);
  return row;
};
test("city share is population based and explicitly net of transfers",()=>{
  assert.deepEqual(allocate(200,20,1100,100,100),{local:10,share:10,combined:20,assigned:200});
  for (const bad of [[null,20,1100,100,100],[100,101,300,0,100],[1,1,1,2,2],[0,2,3,null,4],[0,0,0,0,10]])
    assert.equal(allocate(...bad),null);
  assert.equal(resident(0,5),0);
  assert.equal(resident(1,0),null);
  assert.equal(resident(null,77),null);
});
test("both approved plans and the 2025 outturn keep the six services separate from the full budgets",()=>{
  const results=Object.values(cases).map(d=>{
    const [a,b,c]=d.people;
    const sums=d.services.reduce((r,[m,p,h,g])=>[r[0]+m/a,r[1]+allocate(p,b,h,g,c).combined,r[2]+allocate(p,b,h,0,c).combined],[0,0,0]);
    return sums.map(Math.round);
  });
  assert.deepEqual(results[0],[10863,14409,22769]);
  assert.deepEqual(results[1].slice(0,2),[7355,10648]);
  assert.equal(cases.actual25.services.length,6);
  assert.equal(cases.actual25.budgets,undefined);
  assert.equal(Math.round(allocate(1370337350,51511,...cases.plan26.city,1407084).combined),102970);
  assert.equal(new Set(sources.map(([,u])=>new URL(u).href)).size,17);
});
test("equal weights, ties, sample sizes, zeros and incompatible years or scopes",()=>{
  const rows=Array.from({length:20},(_,i)=>sample(i));
  rows[2].metrics.get("expenditure").total=100;
  const other=sample(60);
  const set=[...rows,{...other,year:2024},{...other,stage:"enacted"},{...other,currency:"DKK"},
    {...other,scope:"region"},sample(80,null)];
  const all=stats(set,rows[0],"expenditure","total",true);
  assert.deepEqual([all.eligible,all.n,all.median,all.low.length,all.bottom,all.top],[20,19,10,2,1,19]);
  assert.equal(stats(set,rows[0],"expenditure","total",false).n,20);
  assert.equal(stats(rows.slice(0,2),rows[0],"expenditure","total",true).median,null);
  assert.equal(stats(rows.slice(0,9),rows[0],"expenditure","total",true).bottom,null);
  assert.equal(stats(rows,rows[0],"absent","total",false).n,0);
  assert.equal(stats([79,80,120,121].map(n=>sample(n,n)),rows[0],"expenditure","total",true,true).n,4);
});
test("latest published year governs directory amounts, absent data cannot become zero",()=>{
  const data={country:{code:"ESP"},defaults:{years:[2025,2026],currency:"EUR"},entities:[
    {code:"010",name:"One",expenditure:0},{code:"020",name:"Two",years:[2025],expenditure:null}]};
  const [a,b]=directory(data,"ESP");
  assert.equal(a.stage,"enacted");assert.equal(a.code,"010");assert.equal(a.metrics.get("expenditure").total,0);
  assert.equal(b.stage,"actual");assert.equal(b.metrics.size,0);
  assert.throws(()=>directory(data,"CZE"));
  data.entities.push(data.entities[0]);assert.throws(()=>directory(data,"ESP"));
});
test("actual KOSTRA operating expenditure excludes revenue and higher level groups, Iv3 years remain distinct",()=>{
  const load=iso=>benchmark(JSON.parse(source("data/municipal-benchmarks/"+iso.toLowerCase()+".json")),iso);
  const nor=load("NOR"),nl=load("NLD");
  const codes=["201","202","355","370","335","380"].map(k=>k+":AGD10");
  assert.equal(nor.filter(r=>codes.every(k=>r.metrics.has(k))).length,226);
  assert.equal(nor.some(r=>r.metrics.has("202:AGD14")||r.metrics.has("FGK9:AGD10")),false);
  assert.ok(nor[0].metrics.has("202:AGD10"));
  assert.equal(nor[0].metrics.get("202:AGD10").total,undefined);
  assert.equal(nl.filter(r=>r.year===2025 && r.metrics.has("7.3")).length,327);
  assert.equal(nl.filter(r=>r.year===2024).length,15);
  assert.ok(load("FIN")[0].history.length>1);
});
test("Czech detail needs exactly reconciled December spending and a matching denominator",()=>{
  const row=record("00000001","A",2025,"CZK","actual","",10);
  put(row,"expenditure",100);
  const entity={national_id:row.code,currency_code:"CZK",fiscal_year:2025,population:{value:10},budget_breakdown:{
    fiscal_year:2025,fiscal_period:"2025-12",stages:{actual:{purpose_expenditure_total_czk:100,purpose_expenditure:[["3113",100]]}}}};
  const history={municipality:{national_id:row.code,currency_code:"CZK"},series:[{year:2025,current_expense:60,capital_expense:40}]};
  const detail=czech(row,entity,history,k=>k);
  assert.equal(detail.metrics.get("3113").total,100);assert.equal(detail.metrics.get("expenditure").capital,40);
  assert.equal(row.metrics.get("expenditure").capital,undefined);
  entity.population.value=11;
  assert.equal(czech(row,entity,history,k=>k).metrics.has("3113"),false);
  const v={year:2025,stage:"actual",side:"expenditure",dimension:"joint",currency:"CZK",functional_code:"3113",reporting_scope:"standalone_accounting_unit"};
  const data={country:"CZE",entity_code:row.code,joint_lines:[{...v,economic_code:"5000",amount:40},{...v,economic_code:"6000",amount:60}]};
  assert.equal(lines(detail,"CZE",data,"cs").metrics.get("3113").capital,60);
  data.joint_lines[0].stage="revised";
  assert.equal(lines(detail,"CZE",data,"cs").metrics.get("3113").capital,undefined);
});
test("French economic, wrong-year and functional lines cannot be added",()=>{
  const row=sample(1);
  const v={year:2025,stage:"actual",side:"expenditure",dimension:"functional",period:"FY",code:"01",currency:"EUR",amount:100};
  const data={country:"FRA",entity_code:row.code,lines:[v,{...v,dimension:"economic"},{...v,year:2024},{...v,stage:"enacted"}]};
  assert.equal(lines(row,"FRA",data,"en").metrics.get("functional/01").total,100);
  data.lines.push(v);assert.throws(()=>lines(row,"FRA",data,"en"));
});
test("MUNIFI reads monetary E1 and R1 exactly once without adding nested COFOG or scaling twice",()=>{
  assert.equal(new Set(Object.values(munifi).flat()).size,25);
  const p=parser("POL","munifi-eu-detail-2024");
  const header="country,code,municipality,region,year,measure,reported,unit_multiplier,decimals,status,currency,amount,cofog".split(",");
  for (const [k,v,code] of [["E1",12,"_T"],["E1",3,"GF05"],["E1",2,"GF0501"],["R1",14,"_T"],["E121",2,"GF05"]])
    p.consume(fields('POL,POL01,"A, ""B""",region,2024,'+k+','+v+',3,1,A,PLN,'+v*1000+','+code),header);
  const [a]=p.finish({count:5,units:1});
  assert.equal(a.name,'A, "B"');assert.equal(a.metrics.get("expenditure").total,12000);
  assert.equal(a.metrics.get("GF05").total,3000);assert.equal(a.metrics.size,4);
  assert.throws(()=>p.finish({count:6}));assert.throws(()=>p.finish({count:5,units:2}));
});
test("Danish CSV split across chunks and quoted newlines, byte checks, current and capital only",async t=>{
  const csv='municipality_code,municipality,function_code,function,dranst,source_side,budget_side,year,amount_dkk_thousands\r\n'+
    ["1","2","3"].map(i=>'101,"Ø, Town",011,"A\nB",'+i+',UE,expenditure,2026,'+i+'\r\n').join("");
  const raw=new TextEncoder().encode(csv);
  const file={url:"/data/international-municipalities/denmark-budk32/2026/hash/test.csv",bytes:raw.length};
  const contract=files({downloads:{adopted_budget_csv:file},coverage:{accepted_rows:3,municipalities:1}},"DNK",native.DNK);
  t.mock.method(globalThis,"fetch",async()=>new Response(new ReadableStream({start(c){
    for(let i=0;i<raw.length;i+=7)c.enqueue(raw.slice(i,i+7));c.close();
  }})));
  const read=()=>readRelease("DNK",native.DNK,contract,new AbortController().signal,()=>{});
  const [r]=await read();
  assert.deepEqual(r.metrics.get("011"),{label:"A\nB",current:1000,capital:3000,total:4000});
  file.bytes++;await assert.rejects(read);file.url="https://example.org/csv";
  assert.throws(()=>files({downloads:{adopted_budget_csv:file},coverage:{accepted_rows:1}},"DNK",native.DNK));
});
test("Poland annual plan, January–September actuals and municipality types stay separate",()=>{
  const h="teryt,name,municipality_type,source_dbf_row,source_report_version,source_filing_date,revenue_plan_pln,revenue_actual_ytd_pln,expenditure_plan_pln,expenditure_actual_ytd_pln,balance_plan_pln,balance_actual_ytd_pln,current_revenue_actual_ytd_pln,capital_revenue_actual_ytd_pln,current_expenditure_actual_ytd_pln,capital_expenditure_actual_ytd_pln".split(",");
  const [plan,ytd]=[false,true].map(actual=>{
    const p=parser("POL",native.POL,actual);
    p.consume("0201011,A,Gmina,30,0,20261021,100,70,120,60,-20,10,37,33,40,20".split(","),h);
    return p.finish({count:1})[0];
  });
  assert.equal(plan.metrics.get("expenditure").total,120);assert.equal(plan.stage,"q3Plan");
  assert.equal(ytd.metrics.get("expenditure").total,60);assert.equal(ytd.metrics.get("expenditure").capital,20);
  assert.equal(ytd.stage,"janSep");assert.equal(ytd.scope,"Gmina");
});
test("all explicit module and stylesheet pins match the authored bytes, hub and profiles link in both languages",()=>{
  for(const [owner,refs] of [
    ["municipal-compare.js",["lib/municipal-comparison.mjs","lib/municipal-releases.mjs","lib/municipal-example.mjs"]],
    ["lib/municipal-releases.mjs",["lib/municipal-comparison.mjs"]],
    ["municipal-compare.html",["municipal-compare.css","municipal-compare.js"]],
    ["municipalities/index.html",["municipalities.js"]]
  ]) for(const file of refs) assert.ok(source(owner).includes(file.split("/").pop()+"?v="+createHash("sha256").update(source(file)).digest("hex")),file);
  for(const lang of ["cs","en"]) {
    const hub=translateMarked(source("municipalities/index.html"),"data-copy",extractCopy(source("municipalities.js"),"C",lang),true);
    assert.ok(hub.includes(lang==="cs"?"Porovnat obce":"Compare municipalities"));
    const html=municipalityPage({route:{country_code:"CZE",entity_name:"Test",entity_code:"00000001",path:"/test/"},profile:{latest:{year:2025},history:[]}},lang);
    assert.ok(html.includes("municipal-compare.html?lang="+lang+"&amp;country=CZE&amp;a=00000001"));
  }
});

test("English councils use a single subclass and convert net GBP thousands, blank is missing",()=>{
  const p=parser("GBR",native.GBR);
  const h="year_ending,ONS_code,LA_LGF_code,LA_name,status,LA_class,LA_subclass,RS_totsx_net_exp,RS_edu_net_exp".split(",");
  p.consume("202603,E01,01,Town A,submitted,Unitary,Unitary Authority,123,0".split(","),h);
  p.consume("202603,E02,02,Town B,submitted,County,Shire County,33,".split(","),h);
  const rows=p.finish({count:2});
  assert.equal(rows[0].metrics.get("RS_totsx_net_exp").total,123000);
  assert.equal(rows[0].metrics.get("RS_edu_net_exp").total,0);
  assert.equal(rows[1].metrics.has("RS_edu_net_exp"),false);
  assert.equal(stats(rows,rows[0],"RS_totsx_net_exp","total",false).eligible,0);
});
test("Irish current budget and Slovenian parent account omit revenue and nested sums",()=>{
  const p=parser("IRL",native.IRL);
  const h="council,year,measure,cell,reported,eur".split(",");
  for(const key of ["gross_expenditure","income_subtotal"]) p.consume(["Council","2026",key,"A1","99.999","100"],h);
  const [irish]=p.finish({count:2});
  assert.equal(irish.metrics.size,1);assert.equal(irish.metrics.get("expenditure").total,100);
  const q=parser("SVN",native.SVN);
  for(const key of ["II.","40","400"])
    q.consume(["001","Občina","2025","expenditure",key,"Label","A1","123","123.00"],
      "code,municipality,year,side,account,label,cell,reported,eur".split(","));
  const [slovene]=q.finish({count:3});
  assert.equal(slovene.metrics.get("expenditure").total,123);
  assert.equal(slovene.metrics.size,3);
});
test("a multipart release with missing second shard is never displayed",async t=>{
  const head="country,code,municipality,region,year,measure,reported,unit_multiplier,decimals,status,currency,amount,cofog\n";
  const first=head+"ITA,ITA01,A,R,2024,E1,12,0,1,A,EUR,12,_T\n";
  const second=head+"ITA,ITA01,A,R,2024,R1,11,0,1,A,EUR,11,_T\n";
  const base="/data/international-municipalities/munifi-eu-detail-2024/id/";
  const contract=files({coverage:{"detail-ita":{accepted_rows:2,distinct_units:1}},downloads:{
    "detail-ita-01.csv":{url:base+"1.csv",bytes:first.length},"detail-ita-02.csv":{url:base+"2.csv",bytes:second.length},
    "detail-nld-01.csv":{url:base+"3.csv",bytes:100}}},"ITA","munifi-eu-detail-2024");
  let missing=true;
  t.mock.method(globalThis,"fetch",async url=>url.endsWith("1.csv")?new Response(first):
    missing?new Response(null,{status:404}):new Response(second));
  const read=()=>readRelease("ITA","munifi-eu-detail-2024",contract,new AbortController().signal,()=>{});
  await assert.rejects(read);missing=false;
  const [row]=await read();
  assert.equal(row.metrics.get("expenditure").total,12);
  assert.equal(row.metrics.get("revenue").total,11);
});

test("both views use identical weights, outlier rules, accounting basis and self exclusion",()=>{
  for (const iso of "CZE FRA ESP BRA ITA GEO PER BOL CHL COL CRI SLV GTM JPN MEX KOR USA DEU DNK POL SWE UKR NLD FIN NOR".split(" ")) {
    for(const population of [100,10000,null]) {
      const stage=iso==="ITA"?"paid":"actual";
      const data={country:{code:iso,stages:[stage==="paid"?"cash":stage]},defaults:{currency:"EUR",years:[2025]},
        entities:Array.from({length:15},(_,i)=>({code:String(i),name:"Town "+i,population:i?100+i:population,
          expenditure:i?100+i:population?100:500,revenue:130,balance:iso==="JPN"?123:null}))};
      const rows=directory(data,iso);
      const subject=rows[0];
      assert.equal(subject.stage,stage);
      const set=comparisonSet({...data.entities[0],country:iso,currency:"EUR",year:2025,basis:stage},data);
      const rule=preferredRule(set);
      const group=selectPeers(set,rule);
      const result=stats(rows,subject,"expenditure","total",!!population,true);
      assert.equal(rule,population===100?"population":population?"nearest":"nearestSpend");
      assert.equal(result.rule,rule);
      assert.equal(result.n,group.length,iso);
      assert.equal(group.some(g=>g.code===subject.code),false);
      assert.equal(result.median,population?1:109.5,iso);
      if(iso==="JPN")assert.equal(subject.metrics.get("balance").total,set.own.balance);
    }
  }
});
