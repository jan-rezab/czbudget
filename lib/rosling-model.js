/* Educational adapters over published releases. Never ingest or impute observations. */
(function(root){
  'use strict';
  const finite=v=>typeof v==='number'&&Number.isFinite(v);
  const at=(series,year)=>series?.find(row=>row.year===Number(year)&&finite(row.value)) || null;
  const health=(data,code,group,key,year)=>at(data.countries[code]?.[group]?.[key]?.series,year);
  const years=rows=>[...new Set(rows.filter(r=>finite(r.value)).map(r=>r.year))].sort((a,b)=>a-b);
  function journeyYears(b,h,w){return years(b.series.flatMap(s=>s.metrics.gdp_per_capita_ppp?.values||[])).filter(y=>journey(b,h,w,y).some(r=>finite(r.x)&&finite(r.y)&&finite(r.population)));}
  function spendingYears(h){return years(Object.values(h.countries).flatMap(c=>c.spending?.per_capita_ppp?.series||[]));}
  function populationSummary(detail,year){
    const rows=detail.rows.filter(r=>r[0]===Number(year));if(!rows.length)return null;
    let total=0,working=0,old=0,exact=true;
    for(const [,lo,hi,m,f] of rows){
      if(!finite(m)||!finite(f))throw new Error('Incomplete age/sex projection');
      const n=m+f;total+=n;
      if(lo>=20&&hi!==null&&hi<=64)working+=n;
      else if(lo>=65)old+=n;
      else if((lo<20&&(hi===null||hi>=20))||(lo<65&&(hi===null||hi>=65)))exact=false;
    }
    return {total,old_age_dependency_per_100_working_age:exact&&working>0?old/working*100:null};
  }
  function journey(sovereign,performance,pressure,year){
    return sovereign.countries.map(country=>{
      const code=country.country_code;
      const gdp=at(sovereign.series.find(s=>s.country_code===code)?.metrics.gdp_per_capita_ppp?.values,year);
      const life=health(performance,code,'outcomes','life_expectancy_years',year);
      const pop=pressure.countries[code]?.wpp.find(r=>r.year===Number(year));
      return {code,year:Number(year),x:gdp?.value??null,y:life?.value??null,population:finite(pop?.source_population_persons)?pop.source_population_persons:finite(pop?.population_thousands)?pop.population_thousands*1000:null,gdpStatus:gdp?.status??'missing',populationStatus:pop?.kind??'missing',lifeStatus:life?'reported':'missing'};
    });
  }
  function spending(performance,year,metric='life_expectancy_years'){
    return Object.keys(performance.countries).map(code=>({code,year:Number(year),x:health(performance,code,'spending','per_capita_ppp',year)?.value??null,y:health(performance,code,'outcomes',metric,year)?.value??null}));
  }
  function pensionRows(national,sex='total',kind='all'){
    const d=national.distribution[sex]?.[kind];if(!d)return [];
    return d.bands.map(b=>({lower:b.lower,upper:b.upper,count:b.count,share:d.count>0?b.count/d.count*100:null,denominator:d.count,date:national.date,unit:'CZK/month',geography:'CZE'}));
  }
  function ageBands(detail,year){
    // Preserve the source-native oldest-age tail; never split a grouped band.
    const bands=new Map();
    for(const row of detail.rows.filter(r=>r[0]===Number(year))){
      const [,start,end,male,female]=row;
      const nativeGrouped=end===null || end>start;
      const low=nativeGrouped?start:Math.floor(start/5)*5, high=nativeGrouped?end:low+4;
      const key=`${low}:${high}`;
      const band=bands.get(key)||{lower:low,upper:high,male:0,female:0,year:Number(year)};
      if(!finite(male)||!finite(female))throw new Error('Incomplete age/sex projection');
      band.male+=male;band.female+=female;bands.set(key,band);
    }
    return [...bands.values()].sort((a,b)=>b.lower-a.lower).map(b=>({...b,label:b.upper===null?`${b.lower}+`:b.lower===b.upper?String(b.lower):`${b.lower}–${b.upper}`}));
  }
  function change(series){
    const rows=(series||[]).filter(r=>finite(r.value)).sort((a,b)=>a.year-b.year);
    if(rows.length<2)return null;
    const first=rows[0],last=rows.at(-1);return {first,last,delta:last.value-first.value};
  }
  // The story window: the first and last year in which every country in the
  // selection has all three measures. Falls back to the best-covered years.
  function storyWindow(history){
    const counts=new Map();
    for(const r of history)if(finite(r.x)&&finite(r.y)&&finite(r.population))counts.set(r.year,(counts.get(r.year)||0)+1);
    const full=Math.max(0,...counts.values()),complete=[...counts].filter(([,n])=>n===full).map(([year])=>year).sort((a,b)=>a-b);
    return complete.length>1?{start:complete[0],end:complete.at(-1),countries:full}:null;
  }
  // Calculated from two reported life expectancies; nothing in between is implied.
  function lifeGains(history,{start,end}){
    const value=(code,year)=>history.find(r=>r.code===code&&r.year===year&&finite(r.y))?.y;
    return [...new Set(history.map(r=>r.code))].map(code=>({code,from:value(code,start),to:value(code,end)})).filter(r=>finite(r.from)&&finite(r.to)).map(r=>({...r,gain:r.to-r.from})).sort((a,b)=>b.gain-a.gain);
  }
  // Who has the longer life expectancy at the end, and since which year without a break.
  function leadership(history,a,b,{start,end}){
    const pairs=[];
    for(let year=start;year<=end;year++){
      const pick=code=>history.find(r=>r.code===code&&r.year===year&&finite(r.y))?.y,x=pick(a),y=pick(b);
      if(finite(x)&&finite(y))pairs.push({year,gap:x-y});
    }
    const last=pairs.at(-1);if(!last||last.year!==end||last.gap===0)return null;
    const sign=Math.sign(last.gap);let since=end;
    for(const p of pairs.toReversed()){if(Math.sign(p.gap)!==sign)break;since=p.year;}
    return {leader:sign>0?a:b,gap:Math.abs(last.gap),since,always:since===start};
  }
  // The latest year that is nearly as well covered as the best one.
  function coveredYear(years,count){
    const best=Math.max(0,...years.map(count));
    return years.filter(y=>count(y)>=best*.8).at(-1)??years.at(-1);
  }
  // The biggest health spender per person, and how many others do better on the outcome.
  function spendingLeader(rows,lowIsBetter=false){
    const valid=rows.filter(r=>finite(r.x)&&finite(r.y));if(valid.length<2)return null;
    const top=valid.reduce((a,b)=>b.x>a.x?b:a);
    return {code:top.code,others:valid.length-1,better:valid.filter(r=>lowIsBetter?r.y<top.y:r.y>top.y).length};
  }
  // Share of recipients under a round amount. Null when a source band straddles it.
  function shareBelow(distribution,limit){
    const {bands,count}=distribution||{};if(!bands?.length||!(count>0))return null;
    if(bands.some(b=>b.lower<limit&&(b.upper===null||b.upper>=limit)))return null;
    return bands.filter(b=>b.lower<limit).reduce((sum,b)=>sum+b.count,0)/count*100;
  }
  // Largest fall between two consecutive reported years; a gap in the series is not a fall.
  function largestFall(series){
    const rows=(series||[]).filter(r=>finite(r.value)).sort((a,b)=>a.year-b.year);
    return rows.slice(1).map((r,i)=>({year:r.year,delta:r.value-rows[i].value,next:r.year===rows[i].year+1})).filter(r=>r.next&&r.delta<0).sort((a,b)=>a.delta-b.delta)[0]||null;
  }
  // Lowest and highest published value, with the years they are taken from.
  function spread(items){
    const rows=items.filter(r=>finite(r.value)).sort((a,b)=>a.value-b.value);if(rows.length<2)return null;
    const used=rows.map(r=>r.year);return {low:rows[0],high:rows.at(-1),count:rows.length,years:[Math.min(...used),Math.max(...used)]};
  }
  // Classroom thought experiments: explicitly hypothetical, never source observations.
  function generations(step){
    const cohorts=[[2,2,2],[4,2,2],[4,4,2],[4,4,4]][Math.max(0,Math.min(3,Math.trunc(step)))];
    return cohorts.map((blocks,i)=>({group:i,blocks,scenario:true}));
  }
  function timeFreed(manual,machine,loads){
    return Math.max(0,manual-machine)*loads/60;
  }
  const api={finite,at,health,years,journeyYears,spendingYears,populationSummary,journey,spending,pensionRows,ageBands,change,storyWindow,lifeGains,leadership,coveredYear,spendingLeader,shareBelow,largestFall,spread,generations,timeFreed};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PSDRoslingModel=api;
})(typeof window==='undefined'?globalThis:window);
