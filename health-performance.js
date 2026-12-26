(() => {
  const ROOT=document.querySelector("#health-performance");
  if(!ROOT)return;
  const assetRoot=document.currentScript?.src?new URL(".",document.currentScript.src).href:"";
  const COPY={
    cs:{
      kicker:"Lidé, provoz a výsledky",title:"Kapacita, aktivita a výsledky",intro:"{n} zemí porovnáváme podle personálu, využití nemocnic a výsledků. Každá hodnota uvádí vlastní rok; chybějící pozorování není nula.",
      countries:"{n} zemí",commonSpine:"společná datová páteř",latestAvailable:"poslední dostupný rok",selected:"Vybraná země",rank:"pořadí",of:"z",median:"medián skupiny",year:"rok",missing:"není dostupné",
      life:"Naděje dožití",doctorsNurses:"Lékaři / sestry",stay:"Průměrná hospitalizace",treatable:"Léčitelná úmrtnost",ncd:"Riziko předčasného úmrtí",years:"let",days:"dne",perThousand:"na 1 000",per100k:"na 100 tis.",percent:"%",
      compare:"Porovnání zemí",showAll:"Zobrazit všechny země",showFewer:"Zobrazit méně",shown:"{n} z {m} zemí",missingCount:"Bez údaje: {n} zemí",notOnMap:"V grafu tato země není: nemáme pro ni výdaje na obyvatele ze stejného zdroje.",compareCopy:"Přepněte ukazatel. Pořadí vždy respektuje jeho směr: u kapacity vyšší znamená více zdrojů, u úmrtnosti a délky pobytu pouze vyšší hodnotu — ne automaticky horší kvalitu.",
      physicians:"Praktikující lékaři",nurses:"Praktikující sestry",discharges:"Propuštění z nemocnic",occupancy:"Využití akutních lůžek",preventable:"Preventabilní úmrtnost",suicide:"Úmrtnost sebevraždou",under5:"Úmrtnost do 5 let",spendPerson:"Výdaje na obyvatele",household:"Přímé platby domácností",beds:"Nemocniční lůžka",
      outcomeMap:"Peníze versus předčasná úmrtnost",outcomeMapCopy:"Vodorovně jsou běžné výdaje na obyvatele v paritě kupní síly. Svisle je pravděpodobnost úmrtí mezi 30 a 70 lety na čtyři hlavní nepřenosná onemocnění; výše znamená nižší riziko. Oba údaje máme pro {n} zemí.",lowerRisk:"nižší riziko ↑",moreSpend:"vyšší výdaje →",
      countryReading:"Čtení země",spendRank:"ve výdajích na obyvatele",lifeRank:"v naději dožití",ncdRank:"v předčasné úmrtnosti",workforceRank:"v počtu sester",storyJoin:"a",
      scorecard:"Všechny země v tabulce",scorecardCopy:"U každé hodnoty je její rok, pomlčka znamená chybějící údaj. Léčitelnou úmrtnost má {n} z {m} zemí.",country:"Země",doctors:"Lékaři",tableNurses:"Sestry",tableStay:"Pobyt",tableLife:"Dožití",tableNcd:"NCD riziko",tableTreatable:"Léčitelná úmrtnost",sources:"Metodika a primární zdroje",
      caveat:"Srovnání je popisné. Výsledky ovlivňuje věk populace, nemocnost, životní podmínky, válka, prevence i vykazování; nelze je připsat samotným výdajům.",worldBank:"Světová banka · harmonizované zdravotní ukazatele",oecdUse:"OECD · využití nemocnic",oecdMortality:"OECD · odvratitelná úmrtnost"
    },
    en:{
      kicker:"People, activity and outcomes",title:"Capacity, activity and outcomes",intro:"We compare {n} countries by workforce, hospital use and outcomes. Every value carries its own reference year; missing observations are not zero.",
      countries:"{n} countries",commonSpine:"common data spine",latestAvailable:"latest available year",selected:"Selected country",rank:"rank",of:"of",median:"cohort median",year:"year",missing:"not available",
      life:"Life expectancy",doctorsNurses:"Doctors / nurses",stay:"Average hospital stay",treatable:"Treatable mortality",ncd:"Premature mortality risk",years:"years",days:"days",perThousand:"per 1,000",per100k:"per 100k",percent:"%",
      compare:"Compare countries",showAll:"Show all countries",showFewer:"Show fewer",shown:"{n} of {m} countries",missingCount:"No figure for {n} countries",notOnMap:"This country is not on the chart: we do not have its spending per person from the same source.",compareCopy:"Switch the measure. Ordering respects its direction: for capacity, higher means more resources; for mortality and length of stay it only means a higher value — not automatically lower quality.",
      physicians:"Practising physicians",nurses:"Practising nurses",discharges:"Hospital discharges",occupancy:"Curative-bed occupancy",preventable:"Preventable mortality",suicide:"Suicide mortality",under5:"Under-five mortality",spendPerson:"Spending per person",household:"Household payments",beds:"Hospital beds",
      outcomeMap:"Money versus premature mortality",outcomeMapCopy:"Current health spending per person at purchasing-power parity runs horizontally. The vertical measure is the probability of dying between ages 30 and 70 from four major non-communicable diseases; higher means lower risk. Both figures are available for {n} countries.",lowerRisk:"lower risk ↑",moreSpend:"higher spending →",
      countryReading:"Country reading",spendRank:"for spending per person",lifeRank:"for life expectancy",ncdRank:"for premature mortality",workforceRank:"for nurse density",storyJoin:"and",
      scorecard:"All countries in one table",scorecardCopy:"Each value shows its year; a dash means the figure is missing. Treatable mortality is available for {n} of {m} countries.",country:"Country",doctors:"Doctors",tableNurses:"Nurses",tableStay:"Stay",tableLife:"Life",tableNcd:"NCD risk",tableTreatable:"Treatable mortality",sources:"Method and primary sources",
      caveat:"The comparison is descriptive. Outcomes reflect population age, disease burden, living conditions, war, prevention and reporting as well as healthcare; they cannot be attributed to spending alone.",worldBank:"World Bank · harmonised health indicators",oecdUse:"OECD · hospital utilisation",oecdMortality:"OECD · avoidable mortality"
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
  const fmt=(obs,digits=1,unit="")=>finite(obs)?`${number(obs.value,digits)}${unit?` ${unit}`:""}`:"—";
  const year=obs=>finite(obs)?String(obs.year):t("missing");

  function chooseCountry(code){const selector=document.querySelector("#deep-dive-country");if(!selector||selector.value===code)return;selector.value=code;selector.dispatchEvent(new Event("change",{bubbles:true}));}

  function renderRanking(rows){
    const config=configs()[state.metric], available=rows.filter(row=>finite(observation(row,config.path)));
    const sorted=[...available].sort((a,b)=>config.better==="low"?observation(a,config.path).value-observation(b,config.path).value:observation(b,config.path).value-observation(a,config.path).value);
    const ranked=sorted.map((row,index)=>({row,position:index+1})),shown=state.all?ranked:ranked.filter(({row})=>core.has(row.code)||row.code===state.code),missing=rows.filter(row=>!finite(observation(row,config.path)));
    const values=shown.map(({row})=>observation(row,config.path).value),min=Math.min(...values),max=Math.max(...values),span=max-min||1;
    return `<div class="health-performance-ranking">${shown.map(({row,position})=>{const obs=observation(row,config.path),width=14+(obs.value-min)/span*86;return `<button type="button" class="${row.code===state.code?"selected":""}" data-performance-country="${row.code}"><span>${String(position).padStart(2,"0")} · ${esc(name(row.code))}</span><i><b style="width:${width}%"></b></i><strong>${fmt(obs,config.digits,config.unit)}</strong><small>${obs.year}</small></button>`;}).join("")}${available.length>shown.length||state.all?`<p class="health-peer-more"><span>${t("shown",shown.length,available.length)}</span><button type="button" data-performance-all aria-expanded="${state.all}">${state.all?t("showFewer"):t("showAll")}</button></p>`:""}${missing.length?`<p title="${esc(missing.map(row=>name(row.code)).join(", "))}">${missing.length>6?t("missingCount",missing.length):`${missing.map(row=>esc(name(row.code))).join(", ")} · ${t("missing")}`}</p>`:""}</div>`;
  }

  function render(){
    const profile=state.data?.countries[state.code];if(!profile){ROOT.hidden=true;return;}ROOT.hidden=false;
    const rows=Object.entries(state.data.countries).map(([code,value])=>({code,...value})),countryName=name(state.code);
    const life=profile.outcomes.life_expectancy_years,doctors=profile.workforce.physicians_per_1000,nurses=profile.workforce.nurses_per_1000,stay=profile.utilisation.average_length_of_stay_days,treatable=profile.outcomes.treatable_mortality_per_100k,ncd=profile.outcomes.premature_ncd_mortality_pct;
    const spend=profile.spending.per_capita_ppp,oop=profile.spending.out_of_pocket_pct,beds=profile.capacity.beds_per_1000,under5=profile.outcomes.under5_mortality_per_1000;
    const withValue=path=>rows.filter(row=>finite(observation(row,path))).length;
    const position=(path,better)=>finite(observation(profile,path))?`${t("rank")} ${rankFor(rows,path,state.code,better)}/${withValue(path)}`:"";
    // The sentence names only the ranks this country really has.
    const reading=[["spending.per_capita_ppp","high","spendRank"],["outcomes.life_expectancy_years","high","lifeRank"],["outcomes.premature_ncd_mortality_pct","low","ncdRank"],["workforce.nurses_per_1000","high","workforceRank"]].map(([path,better,key])=>{const place=position(path,better);return place?`${place} ${t(key)}`:"";}).filter(Boolean);
    const story=reading.length>1?`${reading.slice(0,-1).join(", ")} ${t("storyJoin")} ${reading.at(-1)}`:reading[0]||"";
    const mapped=rows.filter(row=>finite(observation(row,"spending.per_capita_ppp"))&&finite(observation(row,"outcomes.premature_ncd_mortality_pct"))),onMap=mapped.some(row=>row.code===state.code);
    const xValues=mapped.map(row=>row.spending.per_capita_ppp.value),yValues=mapped.map(row=>row.outcomes.premature_ncd_mortality_pct.value),xMin=Math.min(...xValues)*.9,xMax=Math.max(...xValues)*1.05,yMin=Math.min(...yValues)*.9,yMax=Math.max(...yValues)*1.05;
    const x=value=>(value-xMin)/(xMax-xMin)*100,y=value=>(yMax-value)/(yMax-yMin)*100;
    const cell=(obs,digits,suffix="")=>finite(obs)?`<td data-sort-value="${obs.value}">${number(obs.value,digits)}${suffix}<small>${obs.year}</small></td>`:`<td>—</td>`;
    ROOT.innerHTML=`
      <div class="detail-heading"><div><span class="kicker">${t("kicker")}</span><h2>${t("title")}</h2></div><p>${t("intro",rows.length)}</p></div>
      <div class="health-performance-contract"><strong>${t("countries",rows.length)}</strong><span>World Bank / WHO</span><span>OECD Health Statistics</span><small>${t("latestAvailable")}</small></div>
      <div class="health-performance-kpis"><article><span>${t("life")}</span><strong>${fmt(life,1,t("years"))}</strong><small>${year(life)}${finite(life)?` · ${position("outcomes.life_expectancy_years","high")}`:""}</small></article><article><span>${t("doctorsNurses")}</span><strong>${fmt(doctors,1)} / ${fmt(nurses,1)}</strong><small>${finite(doctors)||finite(nurses)?`${t("perThousand")} · ${[doctors,nurses].filter(finite).map(item=>item.year).join("/")}`:t("missing")}</small></article><article><span>${t("stay")}</span><strong>${fmt(stay,1,t("days"))}</strong><small>${year(stay)} · OECD</small></article><article><span>${finite(treatable)?t("treatable"):t("ncd")}</span><strong>${finite(treatable)?fmt(treatable,0,t("per100k")):fmt(ncd,1,"%")}</strong><small>${finite(treatable)?`${treatable.year} · OECD`:finite(ncd)?`${ncd.year} · WHO`:t("missing")}</small></article></div>
      <div class="health-performance-story"><span>${t("countryReading")}</span><p><strong>${esc(countryName)}</strong>: ${story}.</p></div>
      <div class="health-performance-compare"><header><div><span>07 / ${t("compare")}</span><h3>${t("compare")}</h3></div><p>${t("compareCopy")}</p></header><div class="health-performance-modes">${Object.entries(configs()).map(([key,config])=>`<button type="button" data-performance-metric="${key}" aria-pressed="${key===state.metric}">${config.label}</button>`).join("")}</div>${renderRanking(rows)}</div>
      <div class="health-outcome-heading"><div><span>08 / ${t("outcomeMap")}</span><h3>${t("outcomeMap")}</h3></div><p>${t("outcomeMapCopy",mapped.length)}</p></div>
      <div class="health-outcome-layout"><div class="health-outcome-map" role="group" aria-label="${esc(t("outcomeMap"))}">${mapped.map(row=>`<button type="button" class="health-outcome-dot${row.code===state.code?" selected":""}" data-performance-country="${row.code}" style="left:${x(row.spending.per_capita_ppp.value)}%;bottom:${y(row.outcomes.premature_ncd_mortality_pct.value)}%" title="${esc(name(row.code))}" aria-label="${esc(name(row.code))}"><i></i><b>${row.code}</b></button>`).join("")}<span class="outcome-y">${t("lowerRisk")}</span><span class="outcome-x">${t("moreSpend")}</span></div><aside><span>${t("selected")}</span><strong>${esc(countryName)}</strong><div><span>${t("spendPerson")}</span><b>${finite(spend)?`intl$ ${number(spend.value,0)}`:"—"}</b><small>${year(spend)}</small></div><div><span>${t("household")}</span><b>${fmt(oop,1,"%")}</b><small>${year(oop)}</small></div><div><span>${t("beds")}</span><b>${fmt(beds,2)}</b><small>${year(beds)}</small></div><div><span>${t("under5")}</span><b>${fmt(under5,1,"‰")}</b><small>${year(under5)}</small></div>${onMap?"":`<p>${t("notOnMap")}</p>`}</aside></div>
      <div class="health-scorecard-heading"><div><span>09 / ${t("scorecard")}</span><h3>${t("scorecard")}</h3></div><p>${t("scorecardCopy",withValue("outcomes.treatable_mortality_per_100k"),rows.length)}</p></div>
      <div class="health-scorecard-table"><table><thead><tr><th>${t("country")}</th><th>${t("doctors")}</th><th>${t("tableNurses")}</th><th>${t("tableStay")}</th><th>${t("tableLife")}</th><th>${t("tableNcd")}</th><th>${t("tableTreatable")}</th></tr></thead><tbody>${[...rows].sort((a,b)=>name(a.code).localeCompare(name(b.code),locale())).map(row=>{const d=row.workforce.physicians_per_1000,n=row.workforce.nurses_per_1000,s=row.utilisation.average_length_of_stay_days,l=row.outcomes.life_expectancy_years,nc=row.outcomes.premature_ncd_mortality_pct,tr=row.outcomes.treatable_mortality_per_100k;return `<tr class="${row.code===state.code?"selected":""}"><td data-sort-value="${esc(name(row.code))}"><b>${esc(name(row.code))}</b><small>${row.code}</small></td>${cell(d,2)}${cell(n,1)}${cell(s,1)}${cell(l,1)}${cell(nc,1," %")}${cell(tr,0)}</tr>`;}).join("")}</tbody></table></div>
      <details class="health-performance-sources" id="health-performance-sources"><summary>${t("sources")}</summary><p>${esc(state.data.methodology[state.lang])}</p><p>${t("caveat")}</p><div><a href="https://data.worldbank.org/topic/health" target="_blank" rel="noreferrer">${t("worldBank")} ↗</a><a href="https://data-explorer.oecd.org/" target="_blank" rel="noreferrer">${t("oecdUse")} ↗</a><a href="https://data-explorer.oecd.org/" target="_blank" rel="noreferrer">${t("oecdMortality")} ↗</a></div></details>`;
    ROOT.querySelectorAll("[data-performance-metric]").forEach(button=>button.addEventListener("click",()=>{state.metric=button.dataset.performanceMetric;render();}));
    ROOT.querySelector("[data-performance-all]")?.addEventListener("click",()=>{state.all=!state.all;render();ROOT.querySelector("[data-performance-all]")?.focus({preventScroll:true});});
    ROOT.querySelectorAll("[data-performance-country]").forEach(button=>button.addEventListener("click",()=>chooseCountry(button.dataset.performanceCountry)));
  }
  addEventListener("countryprofilechange",event=>{state.code=event.detail.code;state.lang=event.detail.lang==="en"?"en":"cs";render();});
  fetch(`${assetRoot}data/countries/profiles/country-health-performance.v2.json`).then(response=>{if(!response.ok)throw new Error(response.status);return response.json();}).then(data=>{state.data=data;render();}).catch(error=>{console.error("health performance",error);ROOT.hidden=true;});
})();
