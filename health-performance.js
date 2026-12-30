(() => {
  const ROOT=document.querySelector("#health-performance");
  if(!ROOT)return;
  const assetRoot=document.currentScript?.src?new URL(".",document.currentScript.src).href:"";
  const COPY={
    cs:{
      title:"Lékaři, nemocnice a výsledky",intro:"{n} zemí vedle sebe: kolik mají lékařů a sester, jak využívají nemocnice a jak zdraví jejich lidé jsou. U každého údaje je rok, chybějící údaj je pomlčka.",
      missing:"údaj chybí",life:"Naděje dožití",doctorsNurses:"Lékaři a sestry",stay:"Průměrná hospitalizace",treatable:"Úmrtí, kterým mohla péče zabránit",ncd:"Riziko předčasného úmrtí",years:"roku",days:"dne",perThousand:"na 1 000 obyvatel",per100k:"na 100 tis. obyvatel",percent:"%",pct:" %",
      compare:"Porovnat země",showAll:"Zobrazit všechny země",showFewer:"Zobrazit méně",shown:"{n} z {m} zemí",missingCount:"Bez údaje: {n} zemí",notOnMap:"V grafu tato země není: nemáme pro ni výdaje na osobu z OECD.",
      compareCopy:"Vyberte ukazatel, kliknutím na zemi ji zvolíte pro celou stránku. Pruhy začínají na nule.",highFirst:"Nahoře je nejvyšší hodnota.",lowFirst:"Nahoře je nejnižší hodnota, tedy nejlepší výsledek.",neutral:"Nahoře je nejvyšší hodnota. Vyšší ani nižší číslo samo neznamená lepší péči.",medianLine:"Medián {m} zemí: {n}.",
      physicians:"Lékaři",nurses:"Sestry",discharges:"Propuštění z nemocnic",occupancy:"Obsazenost akutních lůžek",preventable:"Úmrtí, kterým mohla zabránit prevence",under5:"Úmrtnost dětí do 5 let",spendPerson:"Výdaje na osobu",household:"Přímé platby domácností",beds:"Nemocniční lůžka na 1 000 obyvatel",
      mapLower:"Kde se vydává víc, bývá nižší riziko předčasného úmrtí",mapNeutral:"Výdaje na osobu a riziko předčasného úmrtí",mapCopy:"V té polovině z {n} zemí, která vydává na osobu víc, je medián rizika {high}; ve druhé polovině {low}. Jde o souvislost, ne o důkaz: bohatší země se liší i příjmy, stravou a kouřením.",riskDefinition:"Riziko je pravděpodobnost, že člověk mezi 30. a 70. rokem zemře na nemoc srdce a cév, rakovinu, cukrovku nebo chronickou nemoc plic.",
      placeTitle:"Pořadí",spendRank:"výdaje na osobu",lifeRank:"naděje dožití",ncdRank:"nízké riziko předčasného úmrtí",workforceRank:"počet sester na obyvatele",placeNote:"První místo má nejvyšší hodnotu, u rizika úmrtí nejnižší.",
      scorecard:"Tabulka všech {n} zemí",scorecardCopy:"Pod každou hodnotou je její rok, pomlčka znamená chybějící údaj. Kliknutím na záhlaví tabulku seřadíte.",country:"Země",doctors:"Lékaři na 1 000",tableNurses:"Sestry na 1 000",tableStay:"Hospitalizace, dny",tableLife:"Naděje dožití, roky",tableNcd:"Riziko předčasného úmrtí",tableTreatable:"Úmrtí, kterým mohla péče zabránit, na 100 tis.",sources:"Metodika a zdroje",
      oecdSpending:"Výdaje na osobu a přímé platby domácností jsou z OECD, stejně jako v horní části stránky. Kde je OECD nemá, uvádíme u vybrané země údaj Světové banky, ale do pořadí ani do grafu ho nepočítáme. Lůžka jsou z OECD, jinde ze Světové banky.",caveat:"Srovnání je popisné. Výsledky ovlivňuje věk populace, nemocnost, životní podmínky, válka, prevence i vykazování; nelze je připsat samotným výdajům.",worldBank:"Světová banka · harmonizované zdravotní ukazatele",oecdUse:"OECD · využití nemocnic",oecdMortality:"OECD · odvratitelná úmrtnost",data:"Data (JSON)"
    },
    en:{
      title:"Doctors, hospitals and results",intro:"{n} countries side by side: how many doctors and nurses they have, how they use hospitals and how healthy their people are. Every figure carries its year; a missing figure is a dash.",
      missing:"no figure",life:"Life expectancy",doctorsNurses:"Doctors and nurses",stay:"Average hospital stay",treatable:"Deaths that care could have prevented",ncd:"Risk of early death",years:"years",days:"days",perThousand:"per 1,000 people",per100k:"per 100,000 people",percent:"%",pct:"%",
      compare:"Compare countries",showAll:"Show all countries",showFewer:"Show fewer",shown:"{n} of {m} countries",missingCount:"No figure for {n} countries",notOnMap:"This country is not on the chart: OECD has no spending per person for it.",
      compareCopy:"Pick a measure; click a country to choose it for the whole page. Bars start at zero.",highFirst:"The highest value is at the top.",lowFirst:"The lowest value, which is the best result, is at the top.",neutral:"The highest value is at the top. Neither a higher nor a lower figure means better care by itself.",medianLine:"Median of {m} countries: {n}.",
      physicians:"Doctors",nurses:"Nurses",discharges:"Hospital discharges",occupancy:"Acute beds in use",preventable:"Deaths that prevention could have avoided",under5:"Deaths of children under five",spendPerson:"Spending per person",household:"Paid directly by households",beds:"Hospital beds per 1,000 people",
      mapLower:"Where more is spent, the risk of early death tends to be lower",mapNeutral:"Spending per person and the risk of early death",mapCopy:"In the half of the {n} countries that spends more per person, the median risk is {high}; in the other half it is {low}. This is a link, not proof: richer countries also differ in income, diet and smoking.",riskDefinition:"The risk is the chance that a person dies between the ages of 30 and 70 from heart and vascular disease, cancer, diabetes or chronic lung disease.",
      placeTitle:"Place",spendRank:"spending per person",lifeRank:"life expectancy",ncdRank:"low risk of early death",workforceRank:"nurses per person",placeNote:"First place has the highest value; for the risk of death, the lowest.",
      scorecard:"Table of all {n} countries",scorecardCopy:"Each value has its year below it; a dash means the figure is missing. Click a column heading to sort.",country:"Country",doctors:"Doctors per 1,000",tableNurses:"Nurses per 1,000",tableStay:"Hospital stay, days",tableLife:"Life expectancy, years",tableNcd:"Risk of early death",tableTreatable:"Deaths care could have prevented, per 100,000",sources:"Method and sources",
      oecdSpending:"Spending per person and household payments come from OECD, as at the top of this page. Where OECD has none, the selected country shows the World Bank figure, but it is left out of the ranks and the chart. Hospital beds are from OECD, otherwise from the World Bank.",caveat:"The comparison is descriptive. Outcomes reflect population age, disease burden, living conditions, war, prevention and reporting as well as healthcare; they cannot be attributed to spending alone.",worldBank:"World Bank · harmonised health indicators",oecdUse:"OECD · hospital utilisation",oecdMortality:"OECD · avoidable mortality",data:"Data (JSON)"
    }
  };
  const state={data:null,code:new URLSearchParams(location.search).get("code")||"CZE",lang:document.documentElement.lang==="en"?"en":"cs",metric:"life",all:false};
  // The ranking opens with the countries that have a full profile plus the selected one.
  const core=new Set(Object.keys(window.PSDCountryRoutes?.slugs||{}));
  const t=(key,n,m)=>(COPY[state.lang][key]||key).replace("{n}",n).replace("{m}",m);
  const locale=()=>state.lang==="en"?"en-GB":"cs-CZ";
  const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const number=(value,digits=1)=>Number(value).toLocaleString(locale(),{minimumFractionDigits:digits,maximumFractionDigits:digits});
  const name=code=>window.PSDCountryNames?.name(code,state.lang)||state.data?.countries?.[code]?.[`name_${state.lang}`]||code;
  const valueAt=(row,path)=>path.split(".").reduce((value,key)=>value?.[key],row);
  const observation=(row,path)=>valueAt(row,path);
  const finite=observation=>Number.isFinite(observation?.value);
  const median=values=>{const sorted=values.filter(Number.isFinite).sort((a,b)=>a-b),middle=Math.floor(sorted.length/2);return sorted.length%2?sorted[middle]:(sorted[middle-1]+sorted[middle])/2;};
  const configs=()=>({
    life:{label:t("life"),path:"outcomes.life_expectancy_years",unit:t("years"),digits:1,better:"high"},
    physicians:{label:t("physicians"),path:"workforce.physicians_per_1000",unit:t("perThousand"),digits:2,better:"high"},
    nurses:{label:t("nurses"),path:"workforce.nurses_per_1000",unit:t("perThousand"),digits:1,better:"high"},
    discharges:{label:t("discharges"),path:"utilisation.discharges_per_100k",unit:t("per100k"),digits:0,better:"neutral"},
    stay:{label:t("stay"),path:"utilisation.average_length_of_stay_days",unit:t("days"),digits:1,better:"neutral"},
    occupancy:{label:t("occupancy"),path:"utilisation.curative_bed_occupancy_pct",unit:"%",digits:1,better:"neutral"},
    treatable:{label:t("treatable"),path:"outcomes.treatable_mortality_per_100k",unit:t("per100k"),digits:0,better:"low"},
    preventable:{label:t("preventable"),path:"outcomes.preventable_mortality_per_100k",unit:t("per100k"),digits:0,better:"low"},
    ncd:{label:t("ncd"),path:"outcomes.premature_ncd_mortality_pct",unit:"%",digits:1,better:"low"}
  });
  const rankFor=(rows,path,code,better="high")=>rows.filter(row=>finite(observation(row,path))).sort((a,b)=>{const av=observation(a,path).value,bv=observation(b,path).value;return better==="low"?av-bv:bv-av;}).findIndex(row=>row.code===code)+1;
  const fmt=(obs,digits=1,unit="")=>finite(obs)?`${number(obs.value,digits)}${unit==="%"?t("pct"):unit?` ${unit}`:""}`:"—";
  const year=obs=>finite(obs)?`${obs.year}${obs.source?` · ${obs.source==="OECD"?"OECD":state.lang==="en"?"World Bank":"Světová banka"}`:""}`:t("missing");

  // OECD and World Bank count spending differently (Czechia 2024: 4,115 and 4,674 per person), so one page
  // must not mix them. OECD is used wherever it exists; a World Bank figure is only shown, never ranked.
  function useOecd(countries,system){
    for(const [code,row] of Object.entries(countries)){
      const own=system[code]||{},spending=row.spending||{};
      const pick=(value,year)=>Number.isFinite(value)?{value,year,source:"OECD"}:null;
      const other=item=>finite(item)?{...item,source:"World Bank"}:null;
      row.shown={spend:pick(own.per_capita_ppp,own.year)||other(spending.per_capita_ppp),household:pick(own.financing?.out_of_pocket,own.year)||other(spending.out_of_pocket_pct),beds:pick(own.beds_per_1000,own.bed_year)||other(row.capacity?.beds_per_1000)};
      row.spending={...spending,per_capita_ppp:pick(own.per_capita_ppp,own.year),out_of_pocket_pct:pick(own.financing?.out_of_pocket,own.year)};
    }
    return countries;
  }

  function chooseCountry(code){const selector=document.querySelector("#deep-dive-country");if(!selector||selector.value===code)return;selector.value=code;selector.dispatchEvent(new Event("change",{bubbles:true}));}

  function renderRanking(rows){
    const config=configs()[state.metric], available=rows.filter(row=>finite(observation(row,config.path)));
    const sorted=[...available].sort((a,b)=>config.better==="low"?observation(a,config.path).value-observation(b,config.path).value:observation(b,config.path).value-observation(a,config.path).value);
    const ranked=sorted.map((row,index)=>({row,position:index+1})),shown=state.all?ranked:ranked.filter(({row})=>core.has(row.code)||row.code===state.code),missing=rows.filter(row=>!finite(observation(row,config.path)));
    const values=available.map(row=>observation(row,config.path).value),max=Math.max(...values);
    const order=t(config.better==="low"?"lowFirst":config.better==="neutral"?"neutral":"highFirst"),middle=`${t("medianLine",number(median(values),config.digits)+(config.unit==="%"?t("pct"):` ${config.unit}`),available.length)}`;
    return `<div class="health-performance-ranking"><p class="health-ranking-note">${order} ${middle}</p>${shown.map(({row,position})=>{const obs=observation(row,config.path),width=obs.value/max*100;return `<button type="button" class="${row.code===state.code?"selected":""}" data-performance-country="${row.code}"><span>${position}. ${esc(name(row.code))}</span><i><b style="width:${width}%"></b></i><strong>${fmt(obs,config.digits,config.unit)}</strong><small>${obs.year}</small></button>`;}).join("")}${available.length>shown.length||state.all?`<p class="health-peer-more"><span>${t("shown",shown.length,available.length)}</span><button type="button" data-performance-all aria-expanded="${state.all}">${state.all?t("showFewer"):t("showAll")}</button></p>`:""}${missing.length?`<p title="${esc(missing.map(row=>name(row.code)).join(", "))}">${missing.length>6?t("missingCount",missing.length):`${missing.map(row=>esc(name(row.code))).join(", ")} · ${t("missing")}`}</p>`:""}</div>`;
  }

  function render(){
    const profile=state.data?.countries[state.code];if(!profile){ROOT.hidden=true;return;}ROOT.hidden=false;
    const rows=Object.entries(state.data.countries).map(([code,value])=>({code,...value})),countryName=name(state.code);
    const life=profile.outcomes.life_expectancy_years,doctors=profile.workforce.physicians_per_1000,nurses=profile.workforce.nurses_per_1000,stay=profile.utilisation.average_length_of_stay_days,treatable=profile.outcomes.treatable_mortality_per_100k,ncd=profile.outcomes.premature_ncd_mortality_pct;
    const {spend,household:oop,beds}=profile.shown,under5=profile.outcomes.under5_mortality_per_1000;
    const withValue=path=>rows.filter(row=>finite(observation(row,path))).length;
    const position=(path,better)=>finite(observation(profile,path))?(state.lang==="en"?`${rankFor(rows,path,state.code,better)} of ${withValue(path)}`:`${rankFor(rows,path,state.code,better)}. z ${withValue(path)}`):"";
    // The sentence names only the places this country really has.
    const places=[["spending.per_capita_ppp","high","spendRank"],["outcomes.life_expectancy_years","high","lifeRank"],["outcomes.premature_ncd_mortality_pct","low","ncdRank"],["workforce.nurses_per_1000","high","workforceRank"]].map(([path,better,key])=>{const place=position(path,better);return place?`${t(key)} ${place}`:"";}).filter(Boolean).join(", ");
    const mapped=rows.filter(row=>finite(observation(row,"spending.per_capita_ppp"))&&finite(observation(row,"outcomes.premature_ncd_mortality_pct"))).map(row=>({code:row.code,x:row.spending.per_capita_ppp.value,y:row.outcomes.premature_ncd_mortality_pct.value,xYear:row.spending.per_capita_ppp.year,yYear:row.outcomes.premature_ncd_mortality_pct.year})),onMap=mapped.some(row=>row.code===state.code);
    // Half of the countries spend more per person, half less: the middle risk in each half.
    const bySpend=[...mapped].sort((a,b)=>a.x-b.x),half=Math.floor(bySpend.length/2),lowHalf=median(bySpend.slice(0,half).map(row=>row.y)),highHalf=median(bySpend.slice(-half).map(row=>row.y));
    const chartTitle=t(highHalf<lowHalf?"mapLower":"mapNeutral"),pct=value=>`${number(value)}${t("pct")}`;
    const cell=(obs,digits,suffix="")=>finite(obs)?`<td data-sort-value="${obs.value}">${number(obs.value,digits)}${suffix}<small>${obs.year}</small></td>`:`<td>—</td>`;
    const tile=(label,value,note)=>`<article><span>${label}</span><strong>${value}</strong><small>${note}</small></article>`;
    const tableOpen=ROOT.querySelector(".health-scorecard")?.open;
    ROOT.innerHTML=`
      <div class="detail-heading"><h2>${t("title")}</h2><p>${t("intro",rows.length)}</p></div>
      <div class="health-performance-kpis">${tile(t("life"),fmt(life,1,t("years")),finite(life)?`${life.year} · ${position("outcomes.life_expectancy_years","high")}`:t("missing"))}${tile(t("doctorsNurses"),`${fmt(doctors,1)} / ${fmt(nurses,1)}`,finite(doctors)||finite(nurses)?`${t("perThousand")} · ${[...new Set([doctors,nurses].filter(finite).map(item=>item.year))].join("/")}`:t("missing"))}${tile(t("stay"),fmt(stay,1,t("days")),finite(stay)?`${stay.year} · OECD`:t("missing"))}${finite(treatable)?tile(t("treatable"),fmt(treatable,0),`${t("per100k")} · ${treatable.year} · OECD`):tile(t("ncd"),finite(ncd)?pct(ncd.value):"—",finite(ncd)?`${ncd.year} · WHO`:t("missing"))}</div>
      <p class="health-insight-summary"><strong>${esc(countryName)}:</strong> ${places}. ${t("placeNote")}</p>
      <div class="health-performance-compare"><header><h3>${t("compare")}</h3><p>${t("compareCopy")}</p></header><div class="health-performance-modes">${Object.entries(configs()).map(([key,config])=>`<button type="button" data-performance-metric="${key}" aria-pressed="${key===state.metric}">${config.label}</button>`).join("")}</div>${renderRanking(rows)}</div>
      <div class="health-outcome-layout"><figure class="health-opening-figure health-lower-figure"><h3>${chartTitle}</h3><p>${t("mapCopy",mapped.length).replace("{high}",pct(highHalf)).replace("{low}",pct(lowHalf))}${onMap?"":` ${t("notOnMap")}`}</p><div data-health-chart></div><p>${t("riskDefinition")}</p></figure><aside><h3>${esc(countryName)}</h3><div><span>${t("spendPerson")}</span><b>${finite(spend)?`intl$ ${number(spend.value,0)}`:"—"}</b><small>${year(spend)}</small></div><div><span>${t("household")}</span><b>${finite(oop)?pct(oop.value):"—"}</b><small>${year(oop)}</small></div><div><span>${t("beds")}</span><b>${fmt(beds,2)}</b><small>${year(beds)}</small></div><div><span>${t("under5")}</span><b>${finite(under5)?`${number(under5.value,1)} ${state.lang==="en"?"per 1,000 births":"na 1 000 narozených"}`:"—"}</b><small>${year(under5)}</small></div></aside></div>
      <details class="health-scorecard"${tableOpen?" open":""}><summary>${t("scorecard",rows.length)}</summary><p>${t("scorecardCopy")}</p>
      <div class="health-scorecard-table"><table><thead><tr><th>${t("country")}</th><th>${t("doctors")}</th><th>${t("tableNurses")}</th><th>${t("tableStay")}</th><th>${t("tableLife")}</th><th>${t("tableNcd")}</th><th>${t("tableTreatable")}</th></tr></thead><tbody>${[...rows].sort((a,b)=>name(a.code).localeCompare(name(b.code),locale())).map(row=>{const d=row.workforce.physicians_per_1000,n=row.workforce.nurses_per_1000,s=row.utilisation.average_length_of_stay_days,l=row.outcomes.life_expectancy_years,nc=row.outcomes.premature_ncd_mortality_pct,tr=row.outcomes.treatable_mortality_per_100k;return `<tr class="${row.code===state.code?"selected":""}"><td data-sort-value="${esc(name(row.code))}"><b>${esc(name(row.code))}</b></td>${cell(d,2)}${cell(n,1)}${cell(s,1)}${cell(l,1)}${cell(nc,1,t("pct"))}${cell(tr,0)}</tr>`;}).join("")}</tbody></table></div></details>
      <details class="health-performance-sources" id="health-performance-sources"><summary>${t("sources")}</summary><p>${esc(state.data.methodology[state.lang])}</p><p>${t("oecdSpending")}</p><p>${t("caveat")}</p><div><a href="https://data.worldbank.org/topic/health" target="_blank" rel="noreferrer">${t("worldBank")} ↗</a><a href="https://data-explorer.oecd.org/" target="_blank" rel="noreferrer">${t("oecdUse")} ↗</a><a href="https://data-explorer.oecd.org/" target="_blank" rel="noreferrer">${t("oecdMortality")} ↗</a><a href="/data/countries/profiles/country-health-performance.v2.json">${t("data")}</a></div></details>`;
    const spends=mapped.map(row=>row.x),risks=mapped.map(row=>row.y),top=Math.ceil(Math.max(...risks)/5)*5;
    window.PSDHealthScatter?.(ROOT.querySelector(".health-lower-figure"),{slug:"health-spending-early-death",code:state.code,title:chartTitle,rows:mapped,
      x:{log:true,label:`${t("spendPerson")}, intl$`,axis:state.lang==="en"?"Health spending per person, international dollars (each mark doubles)":"Výdaje na zdravotnictví na osobu, mezinárodní dolary (každá značka je dvojnásobek)",short:state.lang==="en"?"Spending per person, intl$ (doubling scale)":"Výdaje na osobu, intl$ (zdvojnásobení)",format:value=>`intl$ ${number(value,0)}`,domain:{min:Math.min(...spends)*.85,max:Math.max(...spends)*1.15},ticks:[500,1000,2000,4000,8000]},
      y:{label:t("ncd"),axis:state.lang==="en"?"Risk of early death, % (lower is better)":"Riziko předčasného úmrtí, % (níže je lépe)",format:pct,domain:{min:0,max:top,ticks:Array.from({length:top/5+1},(_,index)=>index*5)}},
      source:{name:state.lang==="en"?"OECD System of Health Accounts; WHO through the World Bank, premature mortality":"OECD System of Health Accounts; WHO prostřednictvím Světové banky, předčasná úmrtnost",definition:t("riskDefinition"),caveat:t("caveat")}});
    ROOT.querySelectorAll("[data-performance-metric]").forEach(button=>button.addEventListener("click",()=>{state.metric=button.dataset.performanceMetric;render();}));
    ROOT.querySelector("[data-performance-all]")?.addEventListener("click",()=>{state.all=!state.all;render();ROOT.querySelector("[data-performance-all]")?.focus({preventScroll:true});});
    ROOT.querySelectorAll("[data-performance-country]").forEach(button=>button.addEventListener("click",()=>chooseCountry(button.dataset.performanceCountry)));
  }
  addEventListener("countryprofilechange",event=>{state.code=event.detail.code;state.lang=event.detail.lang==="en"?"en":"cs";render();});
  const read=file=>fetch(`${assetRoot}data/countries/profiles/${file}.v2.json`).then(response=>{if(!response.ok)throw new Error(`${file} ${response.status}`);return response.json();});
  Promise.all([read("country-health-performance"),read("country-health")]).then(([data,system])=>{useOecd(data.countries,system.countries);state.data=data;render();}).catch(error=>{console.error("health performance",error);ROOT.hidden=true;});
})();
