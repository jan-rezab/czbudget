(() => {
  const lang=document.documentElement.lang==="en"?"en":"cs";
  const root=document.body.dataset.moneyCountry||"cze";
  const assetRoot=document.body.dataset.assetRoot||"../../../";
  const copy={
    cs:{eyebrow:"Report / Peníze",titleLead:"Kam šly",titleEm:"peníze?",intro:"Peněžní zásoba, kupní síla a zásahy centrální banky v jednom příběhu. Růst peněz měříme odděleně od inflace—souvislost není automaticky příčina.",latest:"Nejnovější stav",openPeer:"Otevřít druhou zemi",overview:"Co počítáme jako peníze",overviewTitle:"Hotovost je jen nejmenší vrstva",overviewIntro:"Měnové agregáty skládají peníze podle likvidity. Každý širší agregát obsahuje ten předchozí; definice se mezi zeměmi liší.",cash:"Oběživo",moneyStock:"Peněžní zásoba",broadGrowth:"Meziroční růst",cashShare:"Podíl hotovosti",moneyTitle:"Kolik peněz existuje",moneyIntro:"Stavy ukazují velikost jednotlivých agregátů. Růst ukazuje tempo změny, nikoli automatický dopad na ceny.",levels:"Stavy agregátů",growth:"Růst nejširšího agregátu",purchasing:"Kupní síla",purchasingTitle:"Kolik zůstalo ze stovky",purchasingIntro:"Cenová hladina převádí nominální bankovku na to, co si za ni lze koupit. To je přímější měřítko chudnutí hotovostního zůstatku než samotné M1 nebo M2.",purchasingCallout:"Kupní síla 100 jednotek měny z roku 2000 v cenách posledního dostupného roku.",purchasingChart:"Kupní síla 100",depthChart:"Široké peníze vůči HDP",causalLabel:"Co graf nedokazuje",causalCopy:"Společný růst peněz a cen sám neurčuje směr příčiny. Působí také výkon ekonomiky, rychlost oběhu, úvěry, kurz, nabídkové šoky a očekávání.",interventions:"Zásahy centrální banky",interventionsTitle:"Sazby, rozvaha a krizové nástroje",interventionsIntro:"Intervence mění cenu úvěru, likviditu nebo kurz. Značky ukazují rozhodnutí, nikoli tvrzení, že každé následné cenové hnutí způsobilo právě ono.",policyRate:"Měnověpolitická sazba",assets:"Aktiva centrální banky",source:"Primární zdroj",mechanism:"Jak číst přenos",mechanismTitle:"Od rozhodnutí k životní úrovni",mechanismIntro:"Mezi rozhodnutím centrální banky a domácím rozpočtem je několik kroků. Proto report odděluje nástroj, peníze, ceny aktiv a spotřebitelské ceny.",method:"Metodika a zdroje",methodTitle:"Srovnatelná kostra, národní definice",methodIntro:"Obě stránky používají stejný datový kontrakt. Nikdy ale nepředstírají, že americké M2 a české M3 jsou totožné.",step1:"Nástroj",step1copy:"Sazba, nákup aktiv, nouzový úvěr nebo devizová intervence.",step2:"Finanční systém",step2copy:"Mění rezervy, cenu financování, úvěry, vklady a kurz.",step3:"Poptávka a aktiva",step3copy:"Dopad se může objevit nejprve v úvěrech, bydlení, akciích nebo kurzu.",step4:"Reálný výsledek",step4copy:"Rozhodují reálné mzdy, příjmy, nájmy, splátky a kupní síla—ne samotná peněžní zásoba.",methodCopy:"Stavy nejsou toky a peněžní agregáty nejsou rozvaha centrální banky. Poslední pozorování může být předběžné. Časové řady se neinterpolují; americká změna definice M1 v květnu 2020 je výslovně označena.",loadError:"Data reportu se nepodařilo načíst."},
    en:{eyebrow:"Report / Money",titleLead:"Where did the",titleEm:"money go?",intro:"Money supply, purchasing power and central-bank interventions in one account. Money growth is shown separately from inflation—the association is not automatically causal.",latest:"Latest stock",openPeer:"Open the other country",overview:"What counts as money",overviewTitle:"Cash is only the smallest layer",overviewIntro:"Monetary aggregates stack money by liquidity. Each broader aggregate contains the previous one; definitions differ across countries.",cash:"Currency",moneyStock:"Money stock",broadGrowth:"Year-on-year growth",cashShare:"Cash share",moneyTitle:"How much money exists",moneyIntro:"Stocks show the size of each aggregate. Growth shows the pace of change, not an automatic effect on prices.",levels:"Aggregate stocks",growth:"Broadest-aggregate growth",purchasing:"Purchasing power",purchasingTitle:"What remains of one hundred",purchasingIntro:"The price level translates a nominal note into what it can buy. This measures the erosion of a cash balance more directly than M1 or M2 alone.",purchasingCallout:"Purchasing power of 100 currency units from 2000, expressed in the latest available year's prices.",purchasingChart:"Purchasing power of 100",depthChart:"Broad money relative to GDP",causalLabel:"What the chart does not prove",causalCopy:"Money and prices rising together does not identify the direction of causation. Output, velocity, credit, exchange rates, supply shocks and expectations also matter.",interventions:"Central-bank interventions",interventionsTitle:"Rates, balance sheets and crisis tools",interventionsIntro:"Interventions change the price of credit, liquidity or the exchange rate. Markers identify decisions; they do not claim that each later price move was caused by that decision.",policyRate:"Policy rate",assets:"Central-bank assets",source:"Primary source",mechanism:"How transmission works",mechanismTitle:"From a decision to living standards",mechanismIntro:"Several steps sit between a central-bank decision and a household budget. The report therefore separates the tool, money, asset prices and consumer prices.",method:"Method and sources",methodTitle:"Comparable structure, national definitions",methodIntro:"Both pages use the same data contract without pretending that US M2 and Czech M3 are identical.",step1:"Instrument",step1copy:"A policy rate, asset purchase, emergency loan or foreign-exchange intervention.",step2:"Financial system",step2copy:"Changes reserves, funding costs, credit, deposits and exchange rates.",step3:"Demand and assets",step3copy:"Effects may first appear in credit, housing, equities or the exchange rate.",step4:"Real outcome",step4copy:"Real wages, incomes, rents, repayments and purchasing power matter—not the money stock alone.",methodCopy:"Stocks are not flows, and monetary aggregates are not the central-bank balance sheet. The latest observation may be provisional. Series are not interpolated; the May 2020 US M1 definition change is explicitly marked.",loadError:"The report data could not be loaded."}
  }[lang];
  document.querySelectorAll("[data-money-copy]").forEach(node=>{const value=copy[node.dataset.moneyCopy];if(value)node.textContent=value});
  window.psdLanguageReady?.();
  const fmt=(value,digits=1)=>new Intl.NumberFormat(lang==="en"?"en-GB":"cs-CZ",{maximumFractionDigits:digits}).format(value);
  const latest=values=>values?.at(-1)||["—",0];
  const colors=["#315a72","#8ca3a6","#b78a38","#c93237"];
  const label=(event,key)=>event[`${key}_${lang}`]||event[`${key}_en`];
  const seriesName=(code,data)=>code==="cash"?copy.cash:code==="broad"?data.definitions.broadest:code.toUpperCase();

  function lineChart(target,series,{events=[],percent=false,start=null}={}){
    const node=document.querySelector(target);if(!node)return;
    let prepared=series.map(item=>({...item,values:item.values.filter(row=>(!start||row[0]>=start)&&Number.isFinite(row[1]))})).filter(item=>item.values.length>1);
    if(!prepared.length){node.innerHTML=`<div class="money-empty">${copy.loadError}</div>`;return}
    const width=940,height=300,pad={l:58,r:68,t:24,b:36};
    const periods=[...new Set(prepared.flatMap(item=>item.values.map(row=>row[0])))].sort();
    const xIndex=new Map(periods.map((value,index)=>[value,index]));
    const values=prepared.flatMap(item=>item.values.map(row=>row[1]));let min=Math.min(...values),max=Math.max(...values);
    if(min>0)min=0;const extra=(max-min)*.08||1;max+=extra;
    const x=period=>pad.l+(xIndex.get(period)||0)*(width-pad.l-pad.r)/Math.max(1,periods.length-1);
    const y=value=>pad.t+(max-value)*(height-pad.t-pad.b)/(max-min||1);
    const ticks=[0,.25,.5,.75,1].map(t=>min+(max-min)*t);
    const grid=ticks.map(v=>`<line class="grid" x1="${pad.l}" x2="${width-pad.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${pad.l-8}" y="${y(v)+4}" text-anchor="end">${fmt(v,percent?1:2)}</text>`).join("");
    const paths=prepared.map((item,index)=>{const d=item.values.map((row,i)=>`${i?"L":"M"}${x(row[0]).toFixed(1)},${y(row[1]).toFixed(1)}`).join(" ");const end=item.values.at(-1);return `<path class="line" d="${d}" stroke="${item.color||colors[index%colors.length]}"/><text x="${Math.min(width-4,x(end[0])+7)}" y="${y(end[1])+4}" font-weight="700">${item.name}</text>`}).join("");
    const eventMarks=events.filter(event=>event.date>=periods[0]&&event.date<=periods.at(-1)).map((event,index)=>{let period=periods.reduce((best,p)=>Math.abs(new Date(`${p}-01`)-new Date(`${event.date}-01`))<Math.abs(new Date(`${best}-01`)-new Date(`${event.date}-01`))?p:best,periods[0]);const xp=x(period);return `<line class="event-line" x1="${xp}" x2="${xp}" y1="${pad.t}" y2="${height-pad.b}"/><circle class="event-dot" cx="${xp}" cy="${pad.t+10+(index%3)*12}" r="4"/>`}).join("");
    const axisPeriods=[periods[0],periods[Math.floor((periods.length-1)/2)],periods.at(-1)];
    const axis=axisPeriods.map(period=>`<text x="${x(period)}" y="${height-9}" text-anchor="middle">${period.slice(0,4)}</text>`).join("");
    node.innerHTML=`<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${prepared.map(item=>item.name).join(", ")}">${grid}${eventMarks}${paths}${axis}</svg>`;
  }

  function render(data){
    const country=data.country,unit=lang==="en"?country.currency_unit_en:country.currency_unit_cs;
    document.querySelector("#money-country-code").textContent=country.code;
    document.querySelector("#money-country-name").textContent=country[lang==="en"?"name_en":"name_cs"];
    document.querySelector("#money-bank-name").textContent=country[lang==="en"?"central_bank_en":"central_bank_cs"];
    const peer=document.querySelector("#money-peer-link");peer.href=`../${country.peer.slug}/?lang=${lang}`;peer.textContent=`${copy.openPeer}: ${country.peer[lang==="en"?"name_en":"name_cs"]} →`;
    const broad=latest(data.series.broad),cash=latest(data.series.cash),m1=latest(data.series.m1),m2=latest(data.series.m2),growth=latest(data.series.broad_yoy);
    document.querySelector("#money-latest-value").textContent=`${fmt(broad[1],2)} ${unit}`;document.querySelector("#money-latest-period").textContent=broad[0];
    document.querySelector("#money-kpis").innerHTML=`<article><span>${copy.moneyStock} · ${data.definitions.broadest}</span><strong>${fmt(broad[1],2)}</strong><small>${unit} · ${broad[0]}</small></article><article><span>${copy.broadGrowth}</span><strong>${fmt(growth[1],1)} %</strong><small>${growth[0]}</small></article><article><span>${copy.cashShare}</span><strong>${fmt(cash[1]/broad[1]*100,1)} %</strong><small>${copy.cash} / ${data.definitions.broadest}</small></article><article><span>${copy.policyRate}</span><strong>${fmt(latest(data.series.policy_rate)[1],2)} %</strong><small>${latest(data.series.policy_rate)[0]}</small></article>`;
    const ladder=[{code:"broad",value:broad[1]},{code:"m2",value:m2[1]},{code:"m1",value:m1[1]},{code:"cash",value:cash[1]}];
    document.querySelector("#money-ladder").innerHTML=ladder.map(item=>`<div class="money-ladder-row"><span>${seriesName(item.code,data)}</span><div><i style="width:${Math.max(2,item.value/broad[1]*100)}%"></i></div><strong>${fmt(item.value,2)} ${unit}</strong></div>`).join("");
    document.querySelector("#money-m1-definition").textContent=data.definitions[lang==="en"?"m1_en":"m1_cs"];
    document.querySelector("#money-broad-label").textContent=data.definitions.broadest;
    document.querySelector("#money-broad-definition").textContent=data.definitions[lang==="en"?"broad_en":"broad_cs"];
    document.querySelector("#money-break").textContent=data.definitions[lang==="en"?"break_note_en":"break_note_cs"];
    document.querySelector("#money-level-unit").textContent=unit;
    lineChart("#money-level-chart",[{name:data.definitions.broadest,values:data.series.broad,color:colors[0]},{name:"M2",values:data.series.m2,color:colors[1]},{name:"M1",values:data.series.m1,color:colors[2]},{name:copy.cash,values:data.series.cash,color:colors[3]}],{start:country.code==="USA"?"2000-01":null});
    lineChart("#money-growth-chart",[{name:data.definitions.broadest,values:data.series.broad_yoy,color:colors[0]}],{percent:true,start:country.code==="USA"?"2001-01":null});
    const purchasing=data.series.price_index.map(row=>[row[0],10000/row[1]]);
    const latestPurchase=latest(purchasing);document.querySelector("#purchasing-value").textContent=fmt(latestPurchase[1],1);
    lineChart("#purchasing-chart",[{name:lang==="en"?"Purchasing power":"Kupní síla",values:purchasing,color:colors[3]}],{start:"2000"});
    lineChart("#money-depth-chart",[{name:"% GDP",values:data.series.broad_to_gdp.filter(row=>row[0]>=2000),color:colors[0]}],{percent:true});
    document.querySelector("#intervention-bank").textContent=country[lang==="en"?"central_bank_en":"central_bank_cs"];
    lineChart("#policy-chart",[{name:"%",values:data.series.policy_rate,color:colors[0]}],{events:data.interventions,percent:true,start:country.code==="USA"?"2000-01":"2000-01"});
    const assetsCard=document.querySelector("#assets-card");
    if(data.series.central_bank_assets){assetsCard.hidden=false;lineChart("#assets-chart",[{name:lang==="en"?"USD bn":"mld. USD",values:data.series.central_bank_assets,color:colors[2]}],{events:data.interventions,start:"2006-01"})}else assetsCard.hidden=true;
    const typeName={rate:lang==="en"?"Interest rate":"Úroková sazba",asset:lang==="en"?"Asset purchases / balance sheet":"Nákupy aktiv / rozvaha",fx:lang==="en"?"Foreign exchange":"Devizový kurz",emergency:lang==="en"?"Emergency liquidity":"Nouzová likvidita"};
    document.querySelector("#intervention-overview").innerHTML=data.interventions.map(event=>`<article class="intervention-card"><time datetime="${event.date}">${event.date}</time><div><span>${typeName[event.type]}</span><h3>${label(event,"title")}</h3><p>${label(event,"detail")}</p><a href="${event.source}" target="_blank" rel="noopener">${copy.source} ↗</a></div></article>`).join("");
    document.querySelector("#money-sources").innerHTML=data.sources.map(source=>`<a href="${source.url}" target="_blank" rel="noopener"><strong>${source.name}</strong><span>${source[`note_${lang}`]||source.note_en} ↗</span></a>`).join("");
  }
  const updatePath = "data/economy/money-stock-policy-rates-2026-10.v1.json";

  function applyMonthlyUpdate(data, update) {
    const czech = data.country.code === "CZE";
    const seriesKeys = { currency: ["cash"], m1: ["m1"], m2: czech ? ["m2"] : ["m2", "broad"], m3: ["broad"], policy_rate: ["policy_rate"] };
    const updates = new Map();
    for (const row of update?.rows || []) {
      if (row.country !== data.country.code || !Number.isFinite(row.value)) continue;
      const divisor = { CZK_million: 1e6, USD_billion: 1e3, percent: 1 }[row.unit];
      if (!divisor) continue;
      for (const key of seriesKeys[row.measure] || []) {
        if (!updates.has(key)) updates.set(key, new Map(data.series[key]));
        updates.get(key).set(row.period, row.value / divisor);
      }
    }
    for (const [key, values] of updates) data.series[key] = [...values].sort(([a],[b]) => a.localeCompare(b));
    if (updates.size) data.sources.push({
      name: lang === "en" ? "Monthly money stocks and policy rates · latest release" : "Měsíční peněžní zásoba a sazby · nejnovější vydání",
      url: `${assetRoot}${updatePath}`,
      note_en: "Monthly stock and rate observations. Growth and the price series retain their own source periods.",
      note_cs: "Měsíční stavy a sazby. Tempa růstu a cenové řady mají vlastní období podle zdroje.",
    });
    return data;
  }

  async function load(path) {
    const response = await fetch(assetRoot + path);
    if (!response.ok) throw new Error(response.status);
    return response.json();
  }
  Promise.all([
    load(`data/money-reports/${root}.v1.json`),
    load(updatePath).catch(() => null),
  ]).then(([data, update]) => render(applyMonthlyUpdate(data, update))).catch(error=>{document.querySelector("#money-kpis").innerHTML=`<div class="money-empty">${copy.loadError} ${error.message}</div>`});
})();
