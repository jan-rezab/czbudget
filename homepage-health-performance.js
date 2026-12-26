(() => {
  const root=document.querySelector("#homepage-health-performance-root");
  if(!root)return;
  const metrics={
    health_gdp_pct:{group:"spending",cs:"Výdaje na zdraví / HDP",en:"Health spending / GDP",unit:"%",digits:1},per_capita_ppp:{group:"spending",cs:"Výdaje na obyvatele",en:"Spending per person",unit:"intl$",digits:0},out_of_pocket_pct:{group:"spending",cs:"Přímé platby domácností",en:"Out-of-pocket spending",unit:"%",digits:1},physicians_per_1000:{group:"workforce",cs:"Lékaři na 1 000 obyvatel",en:"Physicians per 1,000",unit:"/ 1 000",digits:2},nurses_per_1000:{group:"workforce",cs:"Sestry na 1 000 obyvatel",en:"Nurses per 1,000",unit:"/ 1 000",digits:2},beds_per_1000:{group:"capacity",cs:"Lůžka na 1 000 obyvatel",en:"Beds per 1,000",unit:"/ 1 000",digits:2},discharges_per_100k:{group:"utilisation",cs:"Propuštění z nemocnic",en:"Hospital discharges",unit:"/ 100 000",digits:0},average_length_of_stay_days:{group:"utilisation",cs:"Průměrná délka pobytu",en:"Average length of stay",unit:"dní",unitEn:"days",digits:1},curative_bed_occupancy_pct:{group:"utilisation",cs:"Využití akutních lůžek",en:"Curative-bed occupancy",unit:"%",digits:1},life_expectancy_years:{group:"outcomes",cs:"Naděje dožití",en:"Life expectancy",unit:"let",unitEn:"years",digits:1},premature_ncd_mortality_pct:{group:"outcomes",cs:"Riziko předčasného úmrtí na NCD",en:"Premature NCD mortality risk",unit:"%",digits:1},suicide_rate_per_100k:{group:"outcomes",cs:"Úmrtnost sebevraždou",en:"Suicide mortality",unit:"/ 100 000",digits:1},under5_mortality_per_1000:{group:"outcomes",cs:"Úmrtnost do pěti let",en:"Under-five mortality",unit:"/ 1 000",digits:1},treatable_mortality_per_100k:{group:"outcomes",cs:"Léčitelná úmrtnost",en:"Treatable mortality",unit:"/ 100 000",digits:0},preventable_mortality_per_100k:{group:"outcomes",cs:"Preventabilní úmrtnost",en:"Preventable mortality",unit:"/ 100 000",digits:0}
  };
  const groups=["spending","workforce","capacity","utilisation","outcomes"];
  const names={CZE:["Česko","Czechia"],DEU:["Německo","Germany"],DNK:["Dánsko","Denmark"],FIN:["Finsko","Finland"],FRA:["Francie","France"],GBR:["Spojené království","United Kingdom"],POL:["Polsko","Poland"],SWE:["Švédsko","Sweden"],CHE:["Švýcarsko","Switzerland"],USA:["Spojené státy","United States"],UKR:["Ukrajina","Ukraine"],BRA:["Brazílie","Brazil"],ESP:["Španělsko","Spain"],JPN:["Japonsko","Japan"],NLD:["Nizozemsko","Netherlands"],NOR:["Norsko","Norway"],GRC:["Řecko","Greece"]};
  const flags={CZE:"cz",DEU:"de",DNK:"dk",FIN:"fi",FRA:"fr",GBR:"gb",POL:"pl",SWE:"se",CHE:"ch",USA:"us",UKR:"ua",BRA:"br",ESP:"es",JPN:"jp",NLD:"nl",NOR:"no",GRC:"gr"};
  const copy={
    cs:{kicker:"Výkon zdravotních systémů",title:"Výdaje na zdraví, kapacita a výsledky.",intro:"Každý pohled je omezený na Top 20 dostupných hodnot. Přidejte vlastní zemi v levém horním rohu a zůstane zvýrazněná.",groups:{spending:"Výdaje",workforce:"Personál",capacity:"Kapacita",utilisation:"Využití",outcomes:"Výsledky"},metric:"Ukazatel",anchor:"Přidat zemi",sort:"Řazení",highLow:"Od nejvyšší hodnoty",selected:"Vybraná země",median:"Medián zemí",coverage:"Pokrytí",countries:"zemí",profile:"Detail země",method:"Jak srovnání číst",methodCopy:"Pořadí není celkové skóre: u úmrtnosti nebo délky pobytu může být nižší hodnota příznivější. Různé referenční roky nedopočítáváme ani nenahrazujeme nulou.",latest:"poslední dostupný rok",noData:"Bez dat",loading:"Načítám zdravotní ukazatele…",source:"Zdroje",top20:"Top 20"},
    en:{kicker:"Health-system performance",title:"Health spending, capacity and outcomes.",intro:"Every view is limited to the Top 20 available values. Add your own country in the upper-left and it stays highlighted.",groups:{spending:"Spending",workforce:"Workforce",capacity:"Capacity",utilisation:"Utilisation",outcomes:"Outcomes"},metric:"Metric",anchor:"Add a country",sort:"Sort",highLow:"Highest value first",selected:"Selected country",median:"Country median",coverage:"Coverage",countries:"countries",profile:"Country profile",method:"How to read the comparison",methodCopy:"The ranking is not an overall score: for mortality or length of stay, a lower value may be preferable. Different reference years are neither imputed nor treated as zero.",latest:"latest available year",noData:"No data",loading:"Loading health indicators…",source:"Sources",top20:"Top 20"}
  };
  const state={data:null,lang:window.PSDLanguage?.current()||(document.documentElement.lang==="en"?"en":"cs"),group:"outcomes",metric:"life_expectancy_years",anchor:"CZE"};
  const esc=value=>String(value??"").replace(/[&<>'"]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[char]));
  const locale=()=>state.lang==="en"?"en-GB":"cs-CZ",label=key=>metrics[key]?.[state.lang]||key,unit=key=>state.lang==="en"&&metrics[key]?.unitEn?metrics[key].unitEn:metrics[key]?.unit,countryName=code=>names[code]?.[state.lang==="en"?1:0]||code;
  const countryCodes=()=>Object.keys(state.data?.countries||{}),entry=(code,key)=>state.data?.countries?.[code]?.[metrics[key].group]?.[key],finiteEntry=item=>Number.isFinite(Number(item?.value));
  const number=(value,digits)=>new Intl.NumberFormat(locale(),{minimumFractionDigits:digits,maximumFractionDigits:digits}).format(Number(value)),valueLabel=(item,key)=>finiteEntry(item)?`${number(item.value,metrics[key].digits)} ${unit(key)}`:"—";
  const flag=code=>`<span class="health-compare-flag"><img src="assets/flags/${flags[code]}.svg" alt="" loading="lazy"><b>${code}</b></span>`,profileUrl=code=>window.PSDCountryRoutes.href(code,state.lang,"health-performance");
  const median=values=>{const sorted=[...values].sort((a,b)=>a-b),middle=Math.floor(sorted.length/2);return sorted.length%2?sorted[middle]:(sorted[middle-1]+sorted[middle])/2;};
  const rankingRows=key=>countryCodes().map(code=>({code,item:entry(code,key)})).filter(row=>finiteEntry(row.item)).sort((a,b)=>Number(b.item.value)-Number(a.item.value));

  function render(){
    if(!state.data)return;
    const t=copy[state.lang],groupMetrics=Object.keys(metrics).filter(key=>metrics[key].group===state.group);if(!groupMetrics.includes(state.metric))state.metric=groupMetrics[0];
    const rows=rankingRows(state.metric),topRows=rows.slice(0,20),extra=state.anchor&&!topRows.some(row=>row.code===state.anchor)?rows.find(row=>row.code===state.anchor):null,visibleRows=extra?[...topRows,{...extra,isExtra:true}]:topRows,max=Math.max(...visibleRows.map(row=>Number(row.item.value)),1),anchor=entry(state.anchor,state.metric),middle=rows.length?median(rows.map(row=>Number(row.item.value))):null;
    const metricOptions=groupMetrics.map(key=>`<option value="${key}" ${key===state.metric?"selected":""}>${esc(label(key))}</option>`).join(""),countryOptions=countryCodes().sort((a,b)=>countryName(a).localeCompare(countryName(b),locale())).map(code=>`<option value="${esc(countryName(code))}">${code}</option>`).join("");
    const sourceLinks=(state.data.sources||[]).map(source=>`<a href="${esc(source.url)}" target="_blank" rel="noreferrer">${esc(source.title)} ↗</a>`).join("");
    root.innerHTML=`<header class="health-compare-heading"><div><span class="kicker">${t.kicker}</span><h2>${t.title}</h2></div><p>${t.intro}</p></header>
      <div class="health-compare-tabs" role="tablist" aria-label="${esc(t.kicker)}">${groups.map(group=>`<button type="button" role="tab" data-home-health-group="${group}" aria-selected="${group===state.group}">${t.groups[group]}</button>`).join("")}</div>
      <div class="health-compare-cards">${groupMetrics.map(key=>{const item=entry(state.anchor,key);return `<button type="button" data-home-health-metric="${key}" class="${key===state.metric?"selected":""}"><span>${esc(label(key))}</span><strong>${finiteEntry(item)?number(item.value,metrics[key].digits):"—"} <small>${esc(unit(key))}</small></strong><b>${finiteEntry(item)?item.year:t.noData}</b></button>`;}).join("")}</div>
      <div class="health-compare-controls"><label><span>${t.metric}</span><select id="home-health-metric">${metricOptions}</select></label><div><span>${t.sort}</span><strong>${t.highLow}</strong><small>${t.top20} · ${esc(unit(state.metric))}</small></div></div>
      <div class="health-compare-summary"><article><span>${t.selected}</span><strong>${esc(valueLabel(anchor,state.metric))}</strong><a href="${profileUrl(state.anchor)}">${esc(countryName(state.anchor))} · ${finiteEntry(anchor)?anchor.year:t.noData} ↗</a></article><article><span>${t.median}</span><strong>${middle===null?"—":esc(`${number(middle,metrics[state.metric].digits)} ${unit(state.metric)}`)}</strong><small>${esc(label(state.metric))}</small></article><article><span>${t.coverage}</span><strong>${rows.length} / ${countryCodes().length}</strong><small>${t.top20} · ${t.latest}</small></article></div>
      <div class="health-chart chart-with-source" data-psd-chart="home-health-performance"><label class="chart-country-search"><span>${t.anchor}</span><input id="home-health-anchor" type="search" list="health-country-options" value="${esc(countryName(state.anchor))}" placeholder="${t.anchor}…" autocomplete="off"><datalist id="health-country-options">${countryOptions}</datalist></label><div class="chart-source-hover"><button type="button" aria-label="${t.source}">${t.source} ↗</button><div>${sourceLinks}</div></div><div class="health-compare-ranking" aria-label="${esc(label(state.metric))}">${visibleRows.map((row,index)=>`<a class="health-compare-rank-row ${row.code===state.anchor?"selected":""} ${row.isExtra?"extra-country":""}" href="${profileUrl(row.code)}"><span class="health-compare-rank">${row.isExtra?"+":String(index+1).padStart(2,"0")}</span><span class="health-compare-country">${flag(row.code)}<strong>${esc(countryName(row.code))}</strong><small>${row.item.year} · ${t.latest}</small></span><i><b style="width:${Math.max(2,Number(row.item.value)/max*100)}%"></b></i><span class="health-compare-value"><strong>${esc(valueLabel(row.item,state.metric))}</strong><small>${row.code===state.anchor?t.selected:t.profile}</small></span><span class="health-compare-open">${t.profile} ↗</span></a>`).join("")}</div></div>
      <footer class="health-compare-method"><span>${t.method}</span><p>${t.methodCopy}</p><small>${t.top20} · ${t.latest}</small></footer>`;
    root.querySelectorAll("[data-home-health-group]").forEach(button=>button.addEventListener("click",()=>{state.group=button.dataset.homeHealthGroup;state.metric=Object.keys(metrics).find(key=>metrics[key].group===state.group);render();}));
    root.querySelectorAll("[data-home-health-metric]").forEach(button=>button.addEventListener("click",()=>{state.metric=button.dataset.homeHealthMetric;render();}));
    root.querySelector("#home-health-metric").addEventListener("change",event=>{state.metric=event.target.value;render();});const countryInput=root.querySelector("#home-health-anchor"),applyCountry=()=>{const query=countryInput.value.trim().toLocaleLowerCase(locale()),match=countryCodes().find(code=>countryName(code).toLocaleLowerCase(locale())===query||code.toLowerCase()===query);if(match){state.anchor=match;render()}};countryInput.addEventListener("change",applyCountry);countryInput.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();applyCountry()}});
    registerChart(rows);
  }

  /* A1 — re-registered per render; the host element is replaced each time. */
  function registerChart(currentRows){
    const host=root.querySelector('[data-psd-chart="home-health-performance"]');
    if(!host||!window.PSDChart||!Array.isArray(currentRows))return;
    const en=state.lang==="en";
    window.PSDChart.register({
      slug:"home-health-performance",el:host,
      title:()=>copy[state.lang].title,
      columns:[
        {key:"code",label:"ISO"},
        {key:"country",label:en?"Country":"Země"},
        {key:"value",label:unit(state.metric),numeric:true},
        {key:"year",label:en?"Year":"Rok",numeric:true},
      ],
      rows:()=>currentRows.map(row=>{
        const value=Number(row.item?.value);
        return{
          code:row.code,
          country:countryName(row.code),
          value:Number.isFinite(value)?value:null,
          year:row.item?.year??null,
        };
      }),
      source:{name:state.data?.source?.provider||null,url:state.data?.source?.url||null,
        edition:state.data?.source?.dataset||null,
        extracted:(state.data?.generated_at||"").slice(0,10)||null},
    });
  }
  root.innerHTML=`<p class="health-compare-loading">${copy[state.lang].loading}</p>`;fetch("data/countries/profiles/country-health-performance.v2.json").then(response=>{if(!response.ok)throw new Error(`Health comparison HTTP ${response.status}`);return response.json();}).then(data=>{state.data=data;render();}).catch(error=>{console.error(error);root.innerHTML="<p class=\"health-compare-loading\">Data could not be loaded.</p>";});addEventListener("psdlanguagechange",event=>{state.lang=event.detail?.lang==="en"?"en":"cs";render();});
})();
