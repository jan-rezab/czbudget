import test from 'node:test';
import assert from 'node:assert/strict';
import model from '../../lib/rosling-model.js';
import plots from '../../lib/chart-renderer.js';

test('journey joins exact years, preserves estimates and never carries population forward',()=>{
  const b={countries:[{country_code:'CZE'}],series:[{country_code:'CZE',metrics:{gdp_per_capita_ppp:{values:[{year:2023,value:50000,status:'estimate'}]}}}]};
  const h={countries:{CZE:{outcomes:{life_expectancy_years:{series:[{year:2023,value:79.1}]}}}}};
  const w={countries:{CZE:{wpp:[{year:2022,population_thousands:10000,kind:'estimate'}]}}};
  const row=model.journey(b,h,w,2023)[0];
  assert.equal(row.x,50000);assert.equal(row.y,79.1);assert.equal(row.population,null);assert.equal(row.gdpStatus,'estimate');
  assert.equal(model.journey(b,h,w,2022)[0].population,10000000);
  assert.equal(model.journey(b,h,w,2022)[0].x,null);
});
test('spending comparisons exclude unmatched years instead of joining latest observations',()=>{
  const h={countries:{CZE:{spending:{per_capita_ppp:{series:[{year:2024,value:5000}]}},outcomes:{life_expectancy_years:{series:[{year:2023,value:80}]}}}}};
  assert.deepEqual(model.spending(h,2024)[0],{code:'CZE',year:2024,x:5000,y:null});
});
test('payment shares reconcile to source counts, preserve unequal bands and open tail',()=>{
  const n={date:'2025-12-31',distribution:{total:{all:{count:100,bands:[{lower:1,upper:4999,count:30},{lower:5000,upper:null,count:70}]}}}};
  const rows=model.pensionRows(n);assert.equal(rows.reduce((sum,r)=>sum+r.share,0),100);assert.equal(rows[1].upper,null);assert.equal(rows[0].denominator,100);assert.equal(rows[0].geography,'CZE');
});
test('pyramid aggregates exact sex counts and retains grouped oldest ages',()=>{
  const d={rows:[[2025,0,0,10,20,30],[2025,1,1,30,40,70],[2025,100,null,5,6,11],[2026,0,0,999,999,1998]]};
  assert.deepEqual(model.ageBands(d,2025),[{lower:100,upper:null,male:5,female:6,year:2025,label:'100+'},{lower:0,upper:4,male:40,female:60,year:2025,label:'0–4'}]);
  assert.throws(()=>model.ageBands({rows:[[2025,0,0,null,10,10]]},2025),/Incomplete/);
});
test('change calculations skip missing endpoints but retain negative and zero observations',()=>{
  assert.equal(model.change([{year:2015,value:3},{year:2016,value:null},{year:2024,value:0}]).delta,-3);
  assert.equal(model.change([{year:2015,value:3}]),null);
});
test('spatial chart tables preserve positive sex counts and null axes',()=>{
  const pyramid=plots.model({type:'pyramid',rows:[{label:'0–4',male:100,female:110}],fields:[{key:'male'},{key:'female'}]});
  assert.deepEqual(pyramid.accessor.rows(),[{label:'0–4',male:100,female:110}]);
  const scatter=plots.model({type:'scatter',rows:[{label:'Missing',x:null,y:80}],fields:[{key:'x'},{key:'y'}]});
  assert.deepEqual(scatter.rows[0].values,[null,80]);
});

test('fictional block generations preserve four entering units and show momentum',()=>{
  const totals=Array.from({length:4},(_,i)=>model.generations(i).reduce((a,r)=>a+r.blocks,0));
  assert.deepEqual(totals,[6,8,10,12]);
  for(let i=1;i<4;i++){
    const now=model.generations(i),before=model.generations(i-1);
    assert.equal(now[0].blocks,4);assert.equal(now[1].blocks,before[0].blocks);assert.equal(now[2].blocks,before[1].blocks);
    assert.ok(now.every(r=>r.scenario));
  }
});
test('washing-machine scenario measures active time, never negative savings',()=>{
  assert.equal(model.timeFreed(60,10,4),10/3);
  assert.equal(model.timeFreed(10,60,4),0);
  assert.equal(model.timeFreed(60,10,0),0);
});

test('population totals use all source rows beyond the manifest window and do not split age boundaries',()=>{
  assert.deepEqual(model.populationSummary({rows:[[2100,20,64,20,30,50],[2100,65,null,10,5,15]]},2100),{total:65,old_age_dependency_per_100_working_age:30});
  assert.equal(model.populationSummary({rows:[[2100,60,69,20,30,50]]},2100).old_age_dependency_per_100_working_age,null);
  assert.equal(model.populationSummary({rows:[]},2100),null);
});
test('published ranges ignore null values and retain earlier dates',()=>{
  assert.deepEqual(model.years([{year:1980,value:2},{year:1980,value:3},{year:1970,value:null},{year:2024,value:4}]),[1980,2024]);
  assert.deepEqual(model.spendingYears({countries:{CZE:{spending:{per_capita_ppp:{series:[{year:2000,value:2}]}}}}}),[2000]);
});

test('native population people take precedence over a converted thousands field',()=>{
  const b={countries:[{country_code:'CZE'}],series:[]},h={countries:{}},w={countries:{CZE:{wpp:[{year:1980,population_thousands:12345.6789,source_population_persons:12345679,kind:'estimate'}]}}};
  assert.equal(model.journey(b,h,w,1980)[0].population,12345679);
});

const row=(code,year,y,extra={})=>({code,year,x:1000,y,population:10,...extra});
test('the story window covers only years in which the most countries have all three measures',()=>{
  const history=[row('CZE',1980,70,{x:null}),row('USA',1980,74),row('CZE',1995,73),row('USA',1995,75),row('CZE',2024,80),row('USA',2024,79),row('USA',2025,79)];
  assert.deepEqual(model.storyWindow(history),{start:1995,end:2024,countries:2});
  assert.equal(model.storyWindow([]),null);
  assert.equal(model.storyWindow([row('CZE',1995,73)]),null);
});
test('life gains use both endpoints, keep losses and skip countries missing one',()=>{
  const history=[row('CZE',1995,73),row('CZE',2024,80),row('USA',1995,75),row('USA',2024,74),row('BRA',1995,68)];
  assert.deepEqual(model.lifeGains(history,{start:1995,end:2024}),[{code:'CZE',from:73,to:80,gain:7},{code:'USA',from:75,to:74,gain:-1}]);
});
test('leadership dates the last uninterrupted lead and admits ties and gaps at the end',()=>{
  const span={start:2014,end:2017},of=(a,b)=>a.flatMap((v,i)=>[row('CZE',2014+i,v),row('USA',2014+i,b[i])]);
  const crossing=of([77,79,78,80],[78,78,79,79]);
  assert.deepEqual(model.leadership(crossing,'CZE','USA',span),{leader:'CZE',gap:1,since:2017,always:false});
  assert.equal(model.leadership(crossing,'USA','CZE',span).leader,'CZE');
  const always=model.leadership(of([80,80,80,80],[79,79,79,79]),'CZE','USA',span);
  assert.equal(always.always,true);assert.equal(always.since,2014);
  assert.equal(model.leadership(of([80,80,80,80],[79,79,79,80]),'CZE','USA',span),null);
  assert.equal(model.leadership(of([80,80,80,null],[79,79,79,79]),'CZE','USA',span),null);
});
test('a half-reported latest year is not the default',()=>{
  const counts={2022:17,2023:16,2024:8};
  assert.equal(model.coveredYear([2022,2023,2024],y=>counts[y]),2023);
  assert.equal(model.coveredYear([2022],()=>0),2022);
});

test('the biggest spender is compared with every other country that has both measures',()=>{
  const rows=[{code:'USA',x:13000,y:78},{code:'CHE',x:10000,y:84},{code:'POL',x:3000,y:78},{code:'BRA',x:2000,y:75},{code:'UKR',x:null,y:74}];
  assert.deepEqual(model.spendingLeader(rows),{code:'USA',others:3,better:1});
  assert.deepEqual(model.spendingLeader(rows,true),{code:'USA',others:3,better:1});
  assert.equal(model.spendingLeader(rows.slice(4)),null);
});

test('a share under a round amount is refused when a source band straddles it',()=>{
  const d={count:100,bands:[{lower:1,upper:4999,count:10},{lower:5000,upper:9999,count:20},{lower:10000,upper:null,count:70}]};
  assert.equal(model.shareBelow(d,10000),30);assert.equal(model.shareBelow(d,7000),null);assert.equal(model.shareBelow(d,15000),null);assert.equal(model.shareBelow(null,1),null);
});

test('the largest fall ignores gaps between reported years',()=>{
  assert.deepEqual(model.largestFall([{year:2018,value:79},{year:2019,value:79.5},{year:2020,value:78.5},{year:2021,value:null},{year:2022,value:70}]),{year:2020,delta:-1,next:true});
  assert.equal(model.largestFall([{year:2018,value:1},{year:2019,value:2}]),null);
});

test('a range names its ends, its coverage and the years used',()=>{
  const r=model.spread([{code:'A',value:3,year:2022},{code:'B',value:1,year:2024},{code:'C'},{code:'D',value:null,year:2020}]);
  assert.equal(r.low.code,'B');assert.equal(r.high.code,'A');assert.equal(r.count,2);assert.deepEqual(r.years,[2022,2024]);
  assert.equal(model.spread([{value:1,year:2020}]),null);
});
