import {populationReference,withPopulation,accountCountries, annualDirectory, accountLabel, accountPath} from "./lib/municipal-peers.mjs?v=c59bfddf3ca5eb5e9ff7286f071cee92dcacbabb52a6ab67116e8184091fe643";
import {allocate, resident, comparable, stats, directory, benchmark, czech, lines} from "./lib/municipal-comparison.mjs?v=5b39ce3d195fd4b26bf95dda800e78913c5ba77d2b6633b6015d00bc73f16c19";
import {cases, paragraphs, sources} from "./lib/municipal-example.mjs?v=6b5ea2f20ccc99c4fe8a2092a2ba7aeae2ad0b6e4a1342712324c55b8a194692";
import {munifi, native, indexURL, files, readRelease} from "./lib/municipal-releases.mjs?v=a4d880cb6cfba95f1db6468ff8f184e30c83b8d39d56e64b3cc26cee73e2ecd1";

const $ = s => document.querySelector(s);
const lang = document.documentElement.lang === "cs" ? "cs" : "en";
const t = (cs,en) => lang==="cs"?cs:en;
const locale = t("cs-CZ","en-GB");
const params = new URLSearchParams(location.search);
const esc = s => String(s ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const fmt = (v, digits=2) => Number.isFinite(v) ? v.toLocaleString(locale,{maximumFractionDigits:digits}) : "—";
const options = (pairs,selected) => pairs.map(([v,label])=>`<option value="${esc(v)}" ${v===selected?"selected":""}>${esc(label)}</option>`).join("");
const select = (id,title,pairs,selected) => `<label>${title}<select data-custom-select="true" id="${id}">${options(pairs,selected)}</select></label>`;
const table = (title,heads,rows) => `<div class="scroll" tabindex="0" role="region" aria-label="${esc(title)}"><table>
  <caption>${esc(title)}</caption><thead><tr>${heads.map(h=>`<th scope="col">${esc(h)}</th>`).join("")}</tr></thead>
  <tbody>${rows.map(([name,...values])=>`<tr><th scope="row">${esc(name)}</th>${values.map(v=>`<td>${esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const cards = entries => `<div class="cards">${entries.map(([name,value,note])=>`<div><dl><dt>${esc(name)}</dt><dd>${fmt(value,0)}</dd></dl><small>${esc(note)}</small></div>`).join("")}</div>`;
const link = (url,name) => `<a href="${esc(url)}" target="_blank" data-keep-href="true" rel="noopener noreferrer">${esc(name)} ↗</a>`;
const stages = {q3Plan:t("Roční plán vykázaný ve 3. čtvrtletí","Annual plan reported in Q3"),
  janSep:t("Skutečnost leden–září","Actual January–September"),actual:t("Skutečnost","Actual"), enacted:t("Schválený rozpočet","Approved budget"),
  committed:t("Závazky","Commitments"),paid:t("Platby","Payments"),revised:t("Upravený plán","Revised budget")};
const parts = {total:t("Celkem","Total"),current:t("Běžné výdaje","Current spending"),capital:t("Kapitálové výdaje","Capital spending")};
const headings = {expenditure:t("Výdaje","Expenditure"),revenue:t("Příjmy","Revenue"),balance:t("Saldo","Balance")};
const feedback = text => $("#feedback").textContent=text;
const output = $("#comparison");
let chart;
function clear() {
  chart?.destroy();
  chart=null;
  output.replaceChildren();
}
const plotContainer = '<div id="comparison-plot" data-psd-chart="municipal-comparison"></div>';
async function plot(title,rows,labels,unit,source) {
  const host=$("#comparison-plot");
  if (!host || !rows.length) return;
  try {
    await window.PSDPlotReady;
    if (!host.isConnected) return;
    const node=document.createElement("div");
    host.append(node);
    chart=window.PSDPlot.render(node,{type:"bar",locale,animate:false,title,rows,unit,format:v=>fmt(v),
      labelTitle:t("Položka","Item"),fields:labels.map((label,i)=>({label,key:"v"+i,color:i?"#65733a":"#253e52"}))});
    window.PSDChart.register({el:host,slug:"municipal-comparison",title,accessor:chart.accessor,exports:[],embeddable:false,source});
  } catch {
    if (host.isConnected) host.textContent=t("Graf není dostupný. Částky najdete v tabulce.","Chart unavailable. See the table for values.");
  }
}

function worked() {
  const selected=$("#period").value, grants=$("#grants").checked, d=cases[selected];
  const [a,b,c]=d.people;
  const unit=t("Kč na obyvatele za rok","CZK per resident per year");
  const names=["Mohelnice","Praha 2",t("Podíl magistrátu","City share"),t("Praha 2 s podílem","Prague 2 incl. share")];
  const serviceNames=paragraphs.map(x=>x[lang==="cs"?1:2]);
  const sum=d.services.reduce((acc,row)=>row.map((v,i)=>acc[i]+Math.round(v*100)),[0,0,0,0]).map(v=>v/100);
  const rows=[...d.services,sum].map(([m,p,h,g],i)=>{
    const part=allocate(p,b,h,grants?0:g,c);
    return {label:serviceNames[i] || t("Šest služeb","Six services"),v0:m/a,v1:part.combined,...part};
  });
  const result=rows.at(-1), title=stages[d.actual?"actual":"enacted"]+" "+d.year;
  const full=plan=>{
    const [[,ma,mb],[,pa,pb]]=plan.budgets;
    const part=allocate(pa+pb,plan.people[1],...plan.city,plan.people[2]);
    return [(ma+mb)/plan.people[0],part.local,part.share,part.combined];
  };
  const old=full(cases.plan25), next=full(cases.plan26);
  const budget=plan=>[...plan.budgets].map(([r,o,k])=>[r,o,k,o+k,r-o-k]);
  const yearBudget=budget(d.actual?cases.plan26:d);
  clear();
  output.innerHTML=`<h2>${title} · ${unit}</h2>
    ${cards([[names[0],result.v0,t("Šest služeb","Six services")],[names[1],result.local,t("Městská část","Borough")],
      [names[2],result.share,t("Odhad","Estimate")],[names[3],result.combined,t("Odhad celkem","Estimated total")]])}
    ${plotContainer}
    ${table(unit,[t("Služba","Service"),...names],rows.map((r,i)=>[(paragraphs[i]?.[0] || "")+" "+r.label,...[r.v0,r.local,r.share,r.combined].map(n=>fmt(n))]))}
    <p>${t("Podíl města na obyvatele","City share per resident")} = (${fmt(sum[2])} − ${fmt(grants?0:sum[3])}) ÷ ${fmt(c)} = <strong>${fmt(result.share)} CZK</strong>.
    ${t("Jde o odhad podle počtu obyvatel. Skutečné výdaje města na území Prahy 2 se mohou lišit.","This is a population-based estimate. Actual city spending within Prague 2 may differ.")}</p>
    <p>${t("Praha jako kraj rozděluje také školské dotace. U Mohelnice výdaje kraje nezahrnujeme. Přepínač se týká jen šesti služeb.","Prague also distributes regional school grants. Regional spending is excluded for Mohelnice. The switch applies only to the six services.")}</p>
    <details><summary>${t("Částky před přepočtem a zdroje","Original figures and sources")}</summary>
    <p>${t("Obyvatelé k 1. lednu","Population on 1 January")} ${d.year} · Mohelnice ${fmt(a)} · Praha 2 ${fmt(b)} · Praha ${fmt(c)}</p>
    ${table(title+" · CZK",["§","Mohelnice","Praha 2","MHMP",t("Z toho dotace","Of which grants")],
      [...d.services,sum].map((r,i)=>[paragraphs[i]?.[0] || parts.total,...r.map(n=>fmt(n))]))}
    <p>${t("Třídy 5 a 6 bez převodů mezi městem a částmi. MHMP v tisících Kč × 1 000. Školské dotace podle účelových znaků","Classes 5 and 6 excluding city-to-borough transfers. City amounts in thousands × 1,000. School grant codes")} 33095, 33155, 33351, 33353.</p>
    <div class="sources">${sources.map(([name,url])=>link(url,name)).join("")}</div></details>
    ${table(t("Šest služeb v obou plánech","Six services in both plans")+" · "+unit,[t("Obec","Municipality"),"2025","2026",t("Změna","Change")],
      [0,1].map(i=>{
        const values=[cases.plan25,cases.plan26].map(p=>p.services.reduce((total,[m,b,h,g])=>
          total+(i?allocate(b,p.people[1],h,grants?0:g,p.people[2]).combined:m/p.people[0]),0));
        return [names[i?3:0],fmt(values[0]),fmt(values[1]),fmt((values[1]/values[0]-1)*100,1)+" %"];
      }))}
    <h2>${t("Celé schválené rozpočty","Full approved budgets")}</h2>
    ${table(stages.enacted+" "+(d.actual?2026:d.year)+" · CZK",[t("Položka","Item"),"Mohelnice","Praha 2"],
      [headings.revenue,parts.current,parts.capital,headings.expenditure,t("Saldo před financováním","Balance before financing")].map((k,i)=>[k,...yearBudget.map(r=>fmt(r[i]))]))}
    ${table(unit,[headings.expenditure,"2025","2026",t("Změna","Change")],names.map((k,i)=>[k,fmt(old[i]),fmt(next[i]),fmt((next[i]/old[i]-1)*100,1)+" %"]))}
    <p>${[cases.plan25,cases.plan26].map(p=>`${p.year} · (${fmt(p.city[0])} − ${fmt(p.city[1])}) ÷ ${fmt(p.people[2])} = ${fmt(full(p)[2])} CZK`).join("<br>")}</p>
    <p>${t("Od výdajů magistrátu odečítáme převody městským částem. Celý rozpočet stále zahrnuje krajské úkoly Prahy. Příjmy ani saldo o odhad neupravujeme.","We deduct transfers to boroughs from city spending. The full budget still includes regional duties. The estimate does not affect revenue or balance.")}</p>`;
  plot(title+" · "+t("Šest služeb","Six services"),rows.slice(0,-1),[names[0],names[3]],unit,{
    name:"MONITOR · MHMP · Praha 2 · ČSÚ",url:sources[d.actual?0:d.year===2025?1:2][1],
    table:"3113, 3745, 3722, 3111, 3314, 3421",edition:title,
    definition:grants?t("Včetně školských dotací","Including school grants"):t("Bez vybraných školských dotací","Excluding selected school grants"),
    caveat:t("Podíl magistrátu je populační odhad.","City allocation is a population estimate."),
  });
}

// The compact directory, native returns and MUNIFI each define a separate comparison population.
const iso2 = {CZE:"CZ",DNK:"DK",NOR:"NO",NLD:"NL",FRA:"FR",POL:"PL",GBR:"GB",SWE:"SE",ESP:"ES",BRA:"BR",ITA:"IT",GEO:"GE",PER:"PE",IRL:"IE",SVN:"SI",
  AUT:"AT",BEL:"BE",BGR:"BG",EST:"EE",HRV:"HR",HUN:"HU",ISL:"IS",LTU:"LT",LVA:"LV",MLT:"MT",PRT:"PT",ROU:"RO",SVK:"SK",DEU:"DE",FIN:"FI",
  BOL:"BO",CHL:"CL",COL:"CO",CRI:"CR",SLV:"SV",GTM:"GT",JPN:"JP",MEX:"MX",KOR:"KR",USA:"US",UKR:"UA"};
const names = new Intl.DisplayNames([locale],{type:"region"});
const nameOf = code => code==="GBR"?t("Anglie","England"):names.of(iso2[code]);
const countries = Object.keys(iso2).map(c=>[c,nameOf(c)]).sort((a,b)=>a[1].localeCompare(b[1],locale));
const special = {POL:"Rb-NDS · 2026",DNK:"BUDK32 · 2026",IRL:"DHLGH · 2026",GBR:"MHCLG · 2025/26",SVN:"OPSI · 2025"};
const benchmarkNames={NOR:"KOSTRA",NLD:"Iv3",FIN:"2015–2020"};
const directoryCountries="CZE FRA ESP BRA ITA GEO PER BOL CHL COL CRI SLV GTM JPN MEX KOR USA DEU DNK POL SWE UKR".split(" ");
const reference = {NOR:"https://www.ssb.no/en/statbank1/table/07459",NLD:"https://www.cbs.nl/en-gb/figures/detail/37259eng",DNK:"https://m.statbank.dk/TableInfo/FOLK1A"};
const scopes = {
  POL:t("Pouze souhrny Rb-NDS. Výdaje podle služeb jsou v samostatném zdroji OECD.","Rb-NDS headlines only. Select the OECD source for service spending."),
  DNK:t("Výdaje UE v DKK. Provoz a investice jsou dranst 1 a 3. Funkce nesčítáme.","UE spending in DKK. Current and capital use dranst 1 and 3. Functions are not added together."),
  IRL:t("Hrubé běžné výdaje před úpravou příspěvků mezi samosprávami.","Gross current expenditure before inter-authority adjustments."),
  GBR:t("Čisté výdaje v GBP. Jen odevzdané výkazy stejného typu samosprávy.","Figures are in pounds and cover only authorities that reported spending. We compare authorities of the same type."),
  SVN:t("Ekonomické třídění. Nadřazené položky a jejich části nesčítáme.","Economic classification. Parent items and their components are separate."),
  NOR:t("Funkce KOSTRA uvádějí hrubé běžné výdaje. Longyearbyen je samostatně.","KOSTRA functions report gross current spending. Longyearbyen is separate."),
  NLD:t("Iv3 podle oblastí. Poslední roky výkazů se liší.","Iv3 task fields. Latest reporting years vary."),
  FIN:t("Archiv souhrnných výkazů.","Archived headline accounts."),
};
const serviceLabels={
  GF01:["Veřejná správa","General public services"],GF02:["Obrana","Defence"],GF03:["Veřejný pořádek a bezpečnost","Public order and safety"],
  GF04:["Ekonomické záležitosti","Economic affairs"],GF05:["Životní prostředí","Environmental protection"],
  GF06:["Bydlení a komunální služby","Housing and community amenities"],GF07:["Zdraví","Health"],
  GF08:["Rekreace, kultura a náboženství","Recreation, culture and religion"],GF09:["Vzdělávání","Education"],GF10:["Sociální ochrana","Social protection"],
  GF0451:["Silniční doprava","Road transport"],GF0501:["Odpady","Waste management"],GF0502:["Odpadní vody","Waste water management"],
  GF0604:["Veřejné osvětlení","Street lighting"],GF0801:["Rekreace a sport","Recreation and sport"],GF0802:["Kultura","Cultural services"],
  GF0901:["Předškolní a základní vzdělávání","Pre-primary and primary education"],
  "201:AGD10":["Mateřské školy","Preschools"],"202:AGD10":["Základní školy","Primary and lower secondary schools"],
  "355:AGD10":["Komunální odpad","Municipal waste"],"370:AGD10":["Knihovny","Libraries"],"335:AGD10":["Veřejná rekreace","Public recreation"],"380:AGD10":["Sport","Sport"],
};
const nl={"7.3":["Odpady","Waste"],"5.7":["Veřejná zeleň","Green spaces"],"4.1":["Veřejné základní školy","Public primary education"],
  "4.2":["Školní budovy","School buildings"],"5.2":["Sportoviště","Sports facilities"],"5.1":["Sportovní politika","Sport policy"]};
const eng={totsx:["Čisté výdaje na služby","Net spending on services"],edu:["Školství","Education"],trans:["Doprava","Transport"],csc:["Péče o děti","Children’s social care"],
  asc:["Péče o dospělé","Adult social care"],phs:["Veřejné zdraví","Public health"],hous:["Bydlení","Housing"],cul:["Kultura","Culture"],env:["Životní prostředí","Environment"],plan:["Plánování","Planning"],cen:["Centrální služby","Central services"]};
function label(key,cell) {
  if (key==="expenditure" && ["SWE","UKR"].includes(iso) && id==="directory") return accountLabel(iso,lang);
  if (key==="balance" && iso==="JPN") return t("Příjmy minus výdaje","Revenue minus expenditure");
  if (Object.hasOwn(headings,key)) return headings[key];
  const pair=serviceLabels[key] || (iso==="NLD" && nl[key]) || (iso==="GBR" && eng[key.split("_")[1]]);
  const group=/^GF[0-9]{4,}$/.test(key) && serviceLabels[key.slice(0,4)];
  const title=Array.isArray(pair)?t(...pair):cell?.label || (group?t(...group)+" · "+t("podskupina","subgroup"):"");
  if (iso==="GBR" && title) return title;
  return title && title!==key ? key+" · "+title : key;
}

// The compact directory and OECD identifiers/periods are independent. Population
// coverage in one source is never inherited by another source for the same country.
function coverage() {
  const populationSources=new Set(["CZE","FRA","ESP","ITA","BRA","USA","SWE","NLD","NOR"]);
  const noFunctions=new Set(["CZE","DEU","FRA","HUN","BGR","PRT"]);
  const items={
    SWE:accountLabel("SWE",lang), UKR:accountLabel("UKR",lang),
    CZE:t("FIN · účty 2025, příklad 2026","FIN · 2025 accounts, 2026 example"),
    DNK:t("BUDK32 · plán 2026","BUDK32 · 2026 budget"),
    POL:t("Rb-NDS · plán a čerpání do září 2026","Rb-NDS · plan and outturn to Sep 2026"),
    GBR:t("Anglie · čisté výdaje 2025/26 podle typu rady","England · 2025/26 net spending by council type"),
    SVN:t("Výkazy 2025 podle účtů","2025 accounts by economic code"),
    IRL:t("Běžný rozpočet 2026","2026 current budget"),
    NOR:t("KOSTRA · běžné výdaje 2025","KOSTRA · 2025 current spending"),
    NLD:t("Iv3 · služby 2024 nebo 2025","Iv3 · 2024 or 2025 services"),
    FRA:t("Funkce u vybraných obcí","Functions for selected municipalities"),
    ESP:t("Souhrny včetně plánů 2026","Headlines including 2026 plans"),
    GEO:t("Plán 2026, položky 2025","2026 plan, 2025 line items"),
    PER:t("Položky 2024","2024 line items"), ITA:t("Platby","Payments"),
    BRA:t("Účetní výkazy","Financial statements"),FIN:t("Archiv 2015–2020","2015–2020 archive"),
  };
  const cell=(code,source,text)=>`<a href="?lang=${lang}&amp;country=${code}&amp;source=${encodeURIComponent(source)}">${esc(text)}</a>`;
  return `<details id="coverage"><summary>${t("Které země a služby lze srovnat?","Which countries and services can I compare?")}</summary>
    <p>${t("Kliknutím na zdroj otevřete příslušný výkaz. Počet obyvatel platí jen pro uvedený národní přehled, pokud jej obec vykazuje. OECD používá vlastní kódy a nemá v těchto výkazech populaci.","Choose a source to open its records. Population applies only to reporting municipalities in the national overview. These OECD returns use their own identifiers and contain no population.")}</p>
    <div class="scroll" tabindex="0"><table><thead><tr>
      <th>${t("Země","Country")}</th><th>${t("Národní přehled","National overview")}</th>
      <th>${t("Obyvatelé","Population")}</th><th>OECD MUNIFI</th></tr></thead><tbody>
    ${countries.map(([code,name])=>{
      const oecd=Object.keys(munifi).find(k=>munifi[k].includes(code));
      const src=native[code] || (benchmarkNames[code]?"benchmark":directoryCountries.includes(code)?"directory":null);
      const kind=noFunctions.has(code)?t("Souhrny","Totals"):t("Funkce","Functions");
      return `<tr><th scope="row">${esc(name)}</th>
        <td>${src?cell(code,src,items[code] || t("Souhrny","Totals")):"—"}</td>
        <td>${populationSources.has(code)?t("Dle obce","Where reported"):t("Doplnit","Enter manually")}</td>
        <td>${oecd?cell(code,oecd,kind+" · "+(code==="ROU"?2023:2024)):"—"}</td></tr>`;
    }).join("")}</tbody></table></div>
    <p>${t("U položkových výkazů záleží na dostupnosti detailu v datovém skladu. Přístup k číselným zdrojům","Line items depend on warehouse availability. Published sources")} ·
    ${link("/data/international-municipalities/index.v1.json",t("Adresář","Directory"))} · ${Object.keys(munifi).map(k=>link(indexURL(k),k)).join(" · ")}</p></details>`;
}

let iso,id,url,rows=[], pair=[], request, sourceNote, referenceData, membership, entered;
const picker=$("#selection");
const q = (name,value) => value ? params.set(name,value) : params.delete(name);
function sync() {
  params.set("lang",lang);
  history.replaceState(null,"","?"+params.toString());
}
function resetResults() {
  request?.abort();
  request=new AbortController();
  feedback("");
  clear();
  return request.signal;
}
async function json(path,signal) {
  const response=await fetch(path,{signal});
  if (!response.ok) throw Error("No publication");
  return response.json();
}
function error(signal) {
  if (!signal.aborted) feedback(t("Tento výkaz se nepodařilo načíst nebo ověřit. Zkuste jiný zdroj nebo načítání zopakujte.","Could not load or verify this return. Try a different source or retry."));
}

function chooseCountry(initial=false) {
  iso=$("#country").value;
  const list=[];
  if (iso==="POL") {
    list.push([native.POL,special.POL+" · "+stages.q3Plan],["poland-ytd",special.POL+" · "+stages.janSep]);
  } else if (special[iso]) list.push([native[iso],special[iso]]);
  if (benchmarkNames[iso]) list.push(["benchmark",benchmarkNames[iso]]);
  if (directoryCountries.includes(iso)) list.push(["directory",accountCountries.includes(iso) ? "2025 · "+accountLabel(iso,lang) : t("Národní přehled PSD","PSD national overview")]);
  for (const [k,v] of Object.entries(munifi)) if (v.includes(iso))
    list.push([k,"OECD MUNIFI · "+(iso==="ROU"?2023:2024)]);
  $("#dataset").innerHTML=options(list,initial?params.get("source"):null);
  chooseSource(initial);
}

async function chooseSource(initial=false) {
  const signal=resetResults();
  $("#controls").replaceChildren();
  $("#fetch").replaceChildren();
  const source=$("#dataset").value;
  id=source==="poland-ytd"?native.POL:source;
  const england=iso==="GBR" && id===native.GBR;
  $("#compare").classList.toggle("english",england);
  $("#country-options").open=!england;
  $("#compare h1").textContent=england?t("Výdaje anglických samospráv","Compare council spending"):heading;
  document.title=$("#compare h1").textContent+" — Public Spending Data";
  if (!initial) for (const k of ["a","b","item","part","unit"]) params.delete(k);
  q("country",iso); q("source",source); sync();
  rows=[];
  referenceData=null;
  const base="/data/international-municipalities/";
  const csv=id!=="directory" && id!=="benchmark";
  url=csv?indexURL(id):id==="directory"?base+iso+".v1.json":"/data/municipal-benchmarks/"+iso.toLowerCase()+".json";
  const retry=()=>{ $("#fetch").innerHTML=`<button id="retry">${t("Načíst znovu","Retry")}</button>`; $("#retry").onclick=()=>chooseSource(true); };
  try {
    feedback(t("Ověřuji zdroj…","Checking source…"));
    let data=await json(url,signal);
    if (signal.aborted) return;
    sourceNote=munifi[id] ? t("OECD v běžných cenách. E1 jsou výdaje, R1 příjmy. Funkce COFOG a součty se překrývají.","OECD at current prices. E1 is expenditure, R1 revenue. COFOG functions and totals overlap.") :
      id==="directory"?data.country["coverage_"+lang]:scopes[iso];
    if (!csv) {
      if (id==="directory" && accountCountries.includes(iso)) {
        url=accountPath(iso);
        const accounts=await json(url,signal);
        if (signal.aborted) return;
        data=annualDirectory(data,accounts);
        sourceNote=accountLabel(iso,lang)+" · FY 2025";
      }
      const refs=await Promise.all((iso==="NLD"?[2025,2024]:[2025]).map(y=>populationReference(iso,y)));
      if (signal.aborted) return;
      referenceData=refs.filter(Boolean);
      data=referenceData.reduce(withPopulation,data);
      rows=id==="directory"?directory(data,iso):benchmark(data,iso);
      return pickRows();
    }
    const contract=files(data,iso,id);
    const size=fmt(contract.list.reduce((s,f)=>s+f.bytes,0)/1e6,2);
    feedback("");
    $("#fetch").innerHTML=`<p>${esc(sourceNote)} ${link(url,t("Verze a pokrytí","Release and coverage"))}</p>
      <button id="download">${t("Načíst","Load")} ${esc(nameOf(iso))} · ${size} MB</button>`;
    $("#download").onclick=async()=>{
      const active=resetResults();
      $("#download").disabled=true;
      $("#fetch").insertAdjacentHTML("beforeend",` <button id="cancel">${t("Zrušit","Cancel")}</button>`);
      $("#cancel").onclick=()=>chooseSource(true);
      const progress=p=>feedback(t("Načítám výkaz","Reading return")+" · "+fmt(p*100,0)+" %");
      progress(0);
      try {
        const batch=await readRelease(iso,id,contract,active,progress,source==="poland-ytd");
        if (active.aborted) return;
        rows=batch;
        $("#fetch").replaceChildren();
        pickRows();
      } catch { if (!active.aborted) { error(active); retry(); } }
    };
    if (england &&
        contract.list.reduce((sum,f)=>sum+f.bytes,0)<3000000) $("#download").click();
  } catch { if (!signal.aborted) { error(signal); retry(); } }
}

const fold=s=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
function scopeLabel(row) {
  if (iso==="GBR") return ({
    "shire district":t("Okresy","District councils"),"shire county":t("Hrabství","County councils"),
    "met district":t("Metropolitní okresy","Metropolitan districts"),"london":t("Londýnské samosprávy","London councils"),
    "unitary authority":t("Jednostupňové samosprávy","Unitary authorities"),gla:"Greater London Authority"
  })[row.scope.toLowerCase()]||row.scope;
  return row.scope==="standalone_municipality · FY" ? t("Samostatná obec","Standalone municipality") :
    row.scope==="municipal_general_budget · FY" ? t("Obecní rozpočet","Municipal budget") : row.scope;
}
const councilName=row=>row.scope.toLowerCase()==="shire county"?row.name.replace(/ CC$/," County Council"):row.name;
function englishPicker(a,missing) {
  const choices=list=>list.map(r=>[r.code,councilName(r)]);
  const placeholder=t("Vyberte samosprávu","Choose a council");
  $("#controls").innerHTML=`<div class="fields">
    ${select("a",t("Samospráva","Council"),[["",placeholder],...choices(rows)],missing?"":a.code)}
    ${select("b",t("Porovnat s","Compare with"),[],null)}
    </div><div id="metrics"></div><div id="scope"></div>`;
  function choose(initial=false) {
    const row=rows.find(r=>r.code===$("#a").value);
    const second=$("#b");
    second.disabled=!row;
    if(!row) {
      resetResults();
      q("a",null); q("b",null); sync();
      second.replaceChildren();
      $("#scope").replaceChildren();
      $("#metrics").replaceChildren();
      feedback(t("Vyberte samosprávu s dostupným výkazem za rok 2025/26.","Choose a council that reported spending in 2025/26."));
      return;
    }
    membership=rows.filter(v=>v.code!==row.code && comparable(row,v));
    const groups=membership.length?[
      ["",t("Podobné výdaje","Similar spending")],
      ["all",t("Všechny stejného typu","All of the same type")]
    ]:[["",t("Bez srovnání","No matching authorities")]];
    second.innerHTML=options([...groups,...choices(membership)],initial?params.get("b"):"");
    second.disabled=!membership.length;
    $("#scope").innerHTML=`<span>${esc(scopeLabel(row))} · ${t("Skutečné čisté výdaje","Actual net spending")} · 2025/26</span>`+
      (/^E(?:06|07|08|09|10)[0-9]{6}$/.test(row.code)?
        `<a href="/municipalities/england/?lang=${lang}&amp;council=${row.code}#payments">${t("Rozpočet a platby","Budget and payments")} →</a>`:"");
    $("#scope").insertAdjacentHTML("beforeend",`<a href="/municipalities/england/?lang=${lang}&amp;view=councils&amp;profile=${encodeURIComponent(row.code)}">${t("Roční výkazy a financování","Annual accounts and funding")} →</a>`);
    selectPair();
  }
  $("#a").onchange=()=>choose();
  $("#b").onchange=()=>selectPair();
  choose(true);
}

function englishSummary(key,national,similar) {
  const [a,b]=pair;
  const narrow=$("#b").value==="";
  const group=narrow?similar:national;
  const pounds=new Intl.NumberFormat(locale,{style:"currency",currency:"GBP",trailingZeroDisplay:"stripIfInteger"});
  const amount=n=>Number.isFinite(n)?pounds.format(n):"—";
  const value=(row,k)=>row.metrics.get(k)?.total;
  const one=value(a,key),two=b?value(b,key):group.median;
  const gap=Number.isFinite(one)&&Number.isFinite(two)?one-two:null;
  const other=b?councilName(b):t("Medián skupiny","Group median");
  const rule=!narrow?t("všechny ostatní samosprávy stejného typu","all other authorities of the same type"):
    group.rule==="nearestSpend"?t("až deset samospráv stejného typu s nejbližšími výdaji","the closest spenders of the same type (up to ten)"):
    t("samosprávy stejného typu s celkovými čistými výdaji v rozmezí ±20 %","authorities of the same type with total net spending within 20% of this council’s");
  const description=b?"":!membership.length?t("V tomto výkazu chybí další samospráva stejného typu.","No other authority of this type reported spending."):
    t("Srovnáváme "+rule+". Údaj vykázalo "+fmt(group.n)+" z "+fmt(group.eligible)+".",
      "We compare "+rule+". "+fmt(group.n)+" of "+fmt(group.eligible)+" reported this figure.");
  const comparisonName=b?councilName(b):"the median";
  const difference=gap===null?"":gap===0?t("Obě částky jsou stejné.","The two amounts are the same."):
    t("Částka za "+councilName(a)+" je o "+amount(Math.abs(gap))+(gap>0?" vyšší.":" nižší."),
      councilName(a)+" reported "+amount(Math.abs(gap))+(gap>0?" more than ":" less than ")+comparisonName+".");
  const columns=[[councilName(a),one],[other,two],[t("Rozdíl","Difference"),gap]];
  const breakdown=Object.keys(eng).map(k=>"RS_"+k+"_net_exp").map(k=>{
    const ref=b?value(b,k):stats(rows,a,k,"total",false,narrow).median;
    return [k,value(a,k),ref];
  });
  return `<div class="uk-comparison">
    <h2>${esc(label(key))}</h2>
    <dl>${columns.map(([name,v],i)=>`<div><dt>${esc(name)}</dt><dd>${i===2 && v>0?"+":""}${amount(v)}</dd></div>`).join("")}</dl>
    <p aria-live="polite">${esc(difference)} ${description} ${!b && membership.length>0 && !Number.isFinite(two)?t("Pro medián potřebujeme alespoň tři údaje.","A median needs at least three reported figures."):""}</p>
    <table><caption>${t("Čisté výdaje podle služeb","Net spending by service")}</caption>
      <thead><tr><th scope="col">${t("Služba","Service")}</th><th scope="col">${esc(councilName(a))}</th><th scope="col">${esc(other)}</th></tr></thead>
      <tbody>${breakdown.map(([k,v,w])=>`<tr class="${k===key?"current":""}"><th scope="row">${esc(label(k))}</th>
        <td>${amount(v)}</td><td>${amount(w)}</td></tr>`).join("")}</tbody>
    </table>
    <small>${t("Pomlčka označuje chybějící údaj. Celková částka zahrnuje i další služby.","A dash means no figure is available. The total includes other services too.")}</small>
  </div>`;
}

function pickRows() {
  if (!rows.length) throw Error("No records");
  feedback("");
  const cmp=new Intl.Collator(locale);
  rows.sort((a,b)=>cmp.compare(a.name,b.name));
  rows.forEach(r=>{r.search=fold(r.name+" "+r.code);});
  const first=params.get("a") || (iso==="CZE" && id==="directory"?"00303038":null);
  const a=rows.find(r=>r.code===first) || rows.find(r=>r.metrics.size) || rows[0];
  const initialMissing=params.has("a") && a.code!==first;
  if (iso==="GBR") return englishPicker(a,initialMissing);
  $("#controls").innerHTML=`<div class="fields">${["a","b"].map((k,i)=>`<div>
    <label>${i?t("Druhá obec","Second municipality"):t("První obec","First municipality")}
      <input id="find-${k}" type="search" placeholder="${t("Hledat název nebo kód","Search by name or code")}"></label>
    <select data-custom-select="true" aria-label="${t("Výběr obce","Select municipality")} ${i+1}" id="${k}"></select></div>`).join("")}</div>
    <small id="scope"></small><div id="metrics"></div>`;
  const show=(k,list,selected)=>{
    const node=$("#"+k), search=fold($("#find-"+k).value.trim());
    const filtered=list.filter(r=>r.search.includes(search));
    const visible=filtered.slice(0,100);
    if (selected && !visible.includes(selected) && filtered.includes(selected)) visible.splice(0,1,selected);
    node.innerHTML=options(visible.map(r=>[r.code,r.name+(r.code!==r.name?" · "+r.code:"")+" · "+r.year]),selected?.code);
    if (!selected || !filtered.includes(selected)) {
      node.insertAdjacentHTML("afterbegin",`<option value="">${filtered.length?t("Vyberte obec","Choose a municipality"):t("Bez shody","No matches")}</option>`);
      node.value="";
    }
    node.title=fmt(filtered.length)+" · "+t("Zobrazeno nejvýše 100 shod. Hledáním výběr zúžíte.","Showing up to 100 matches. Type to narrow results.");
  };
  const changeFirst=(r,initial=false)=>{
    membership=rows.filter(v=>v.code!==r.code && comparable(r,v));
    let second=initial && membership.find(v=>v.code===params.get("b"));
    if (!second && r.people) {
      let delta=Infinity;
      for (const v of membership) if (v.metrics.size && v.people && Math.abs(v.people-r.people)<delta) {
        second=v; delta=Math.abs(v.people-r.people);
      }
    }
    second ||= membership.find(v=>v.metrics.size);
    if (!r.metrics.size || initial && params.get("detail")==="1" && !params.has("b")) second=null;
    $("#find-b").value="";
    show("b",membership,second);
    $("#scope").textContent=[nameOf(iso),r.year,stages[r.stage] || r.stage,
      scopeLabel(r),fmt(membership.length+1)+" "+t("samospráv ve skupině","units in scope"),t("V nabídce je prvních 100 shod. Hledejte v celém souboru.","First 100 matches shown. Search covers all records.")].filter(Boolean).join(" · ");
    return selectPair();
  };
  show("a",rows,a);
  for (const k of ["a","b"]) {
    $("#find-"+k).oninput=()=>{
      const list=k==="a"?rows:membership;
      show(k,list,list.find(r=>r.code===$("#"+k).value));
      if (!$("#"+k).value) {
        resetResults();
        $("#metrics").replaceChildren();
        if (k==="a") { membership=[]; $("#b").replaceChildren(); $("#scope").textContent=""; }
      }
    };
    $("#"+k).onchange=()=>{
      if (!$("#"+k).value) {
        resetResults();
        $("#metrics").replaceChildren();
        if (k==="a") { membership=[]; $("#b").replaceChildren(); $("#scope").textContent=""; }
        return;
      }
      if (k==="a") changeFirst(rows.find(r=>r.code===$("#a").value));
      else selectPair();
    };
  }
  if (initialMissing) {
    show("a",rows,null);
    feedback(t("Tento zdroj používá jiné kódy nebo obec chybí. Vyberte ji podle názvu.","This source uses other codes or the municipality is missing. Search by name."));
  } else changeFirst(a,true);
}

function lineUrl(r) {
  return "/public-data/municipality-lines?country="+iso+"&code="+encodeURIComponent(r.code)+(iso==="CZE"?"&detail=purpose-cost-v1":"");
}
async function selectPair() {
  const signal=resetResults();
  const a=$("#a").value,b=$("#b").value;
  if (!a) return;
  q("a",a); q("b",b); sync();
  $("#metrics").replaceChildren();
  feedback(t("Ověřuji výkazy obcí…","Checking municipal returns…"));
  entered=null;
  const chosen=[rows.find(r=>r.code===a),membership.find(r=>r.code===b)].filter(Boolean);
  const optional=path=>json(path,signal).catch(()=>null);
  try {
    let extra=chosen;
    if (id==="directory" && iso==="CZE") {
      const dict=optional("/data/municipal-budget-codebook.v1.json");
      extra=await Promise.all(chosen.map(async r=>{
        if (!/^\d{8}$/.test(r.code)) return r;
        const paths=["/data/entities/"+r.code+".json","/data/municipal-history/"+r.code+".json"];
        const [entity,history,labels]=await Promise.all([...paths.map(optional),dict]);
        const label=k=>{
          const p=paragraphs.find(x=>x[0]===k);
          return p?p[lang==="cs"?1:2]:labels?.dimensions?.purpose?.[k]?.[lang] || labels?.dimensions?.purpose?.[k]?.cs || "";
        };
        return {...czech(r,entity?.entity,history,label),paths:paths.filter((_,i)=>[entity,history][i])};
      }));
    } else if (id==="directory") {
      extra=await Promise.all(chosen.map(async r=>{
        if (!r.path) return r;
        const path="/public-data/municipality-profile?path="+encodeURIComponent(r.path);
        const data=await optional(path);
        if (!data || data.country!==iso || String(data.code)!==r.code || data.currency!==r.currency || !Array.isArray(data.history)) return r;
        return {...r,history:data.history,paths:[path]};
      }));
    }
    if (signal.aborted) return;
    pair=extra;
    feedback("");
    configure();
  } catch {error(signal);}
}

function configure(detailed=false) {
  const all=new Map();
  for (const row of pair) for (const [k,v] of row.metrics) if (!all.has(k)) all.set(k,v);
  const keys=[...all].map(([key,v])=>[key,label(key,v)]);
  if (!keys.length) {feedback(pair[0].name+" · "+sourceNote+" · "+t("Pro tuto obec nejsou ve zdroji částky.","This return has no amounts for the selected municipality."));return;}
  const defaultKey=["expenditure","RS_totsx_net_exp","202:AGD10","7.3","32201"].find(k=>all.has(k)) || keys[0][0];
  const drill=!detailed && id==="directory" && ["FRA","PER","CZE","GEO","BRA","ITA"].includes(iso);
  $("#metrics").innerHTML=`<div class="fields">${select("metric",iso==="GBR"?t("Služba","Service"):t("Služba nebo ukazatel","Service or metric"),keys,all.has(params.get("item"))?params.get("item"):defaultKey)}
    ${select("part",t("Členění","Component"),[],null)}</div>
    <div class="tools">${select("unit",t("Jednotka","Unit"),[["resident",t("Na obyvatele","Per resident")],["amount",t("Částka","Amount")]],params.get("unit") || (pair.every(r=>r.people)?"resident":"amount"))}
    ${drill?`<button id="detail">${iso==="CZE"?t("Ověřit provoz a investice","Check current and capital"):t("Načíst podrobné položky","Load line items")}</button>`:""}</div>`;
  if(iso==="GBR") {
    $("#part").parentElement.hidden=true;
    $("#unit").closest(".tools").hidden=true;
    $("#unit").value="amount";
  }
  const choose=()=>{
    const k=$("#metric").value;
    const available=Object.entries(parts).filter(([part])=>pair.some(r=>Number.isFinite(r.metrics.get(k)?.[part])));
    $("#part").innerHTML=options(available,params.get("part"));
    calculate();
  };
  $("#metric").onchange=()=>{
    q("part",null);
    choose();
  };
  $("#part").onchange=$("#unit").onchange=()=>calculate();
  if (drill) $("#detail").onclick=async()=>{
    const signal=request.signal;
    $("#detail").disabled=true;
    feedback(t("Ověřuji položky ve skladu…","Checking published line items…"));
    try {
      const dictionary=iso==="CZE" || iso==="FRA" ? null :
        await json("/data/registry/municipal-item-labels.v1.json",signal).catch(()=>null);
      if (signal.aborted) return;
      const extra=await Promise.all(pair.map(async r=>{
        const path=lineUrl(r);
        const data=await json(path,signal);
        const year=iso==="GEO"?2025:r.year;
        const next=lines(r,iso,data,lang,year,iso==="GEO"?"actual":r.stage,dictionary);
        return {...next,paths:[...(r.paths || []),path]};
      }));
      if (signal.aborted) return;
      if (extra.some(r=>!r.metrics.size) || !extra.some((r,i)=>[...r.metrics].some(([k,v])=>pair[i].metrics.get(k)!==v))) throw Error("No compatible lines");
      pair=extra;
      if (iso==="GEO") {
        entered=null;
        $("#scope").textContent="GEO · 2025 · "+stages.actual;
      }
      feedback("");
      configure(true);
    } catch {if (!signal.aborted) {
      $("#detail").disabled=false;
      feedback(t("Podrobné řádky nejsou dostupné nebo nesouhlasí s výkazem. Původní přehled zůstává zobrazený.","Compatible lines unavailable or unreconciled. The overview is still shown."));
    }}
  };
  choose();
}

function manualForm(key) {
  const num=(id,text,step="1")=>`<label>${text}<input id="${id}" type="number" max="9007199254740991" step="${step}" min="${step==="1"?1:0}" required></label>`;
  const spending=!["balance","revenue"].includes(key);
  const missing=pair.some(r=>!r.people);
  if (!spending && !missing) return "";
  return `<details id="manual"><summary>${t("Doplnit obyvatele nebo podíl vyšší samosprávy","Enter population or allocate higher-tier spending")}</summary>
    <p>${t("Jen pro tento výpočet. Údaje zůstávají v prohlížeči a nemění statistiky. Použijte stejný rok, měnu, službu a rozsah jako ve výkazu.","For this calculation only. Inputs stay in the browser and do not change statistics. Use the same year, currency, service and scope as the return.")}</p>
    ${reference[iso]?link(reference[iso],t("Oficiální počty obyvatel","Official population source")):""}
    <form id="adjust">
    <div class="fields">${pair.map((r,i)=>r.people?"":num("people"+i,esc(r.name)+" · "+t("obyvatelé","residents"))).join("")}</div>
    ${spending?`<label class="check"><input type="checkbox" id="include">${t("Přičíst podíl města nebo kraje","Include a city or regional share")}</label>
    <fieldset id="tier" disabled hidden><legend>${t("Odhad podle počtu obyvatel","Population allocation")}</legend>
      ${select("target",t("Příjemce","Beneficiary"),pair.map((r,i)=>[String(i),r.name]),String(pair.length-1))}
      <div class="fields">${num("parentPop",t("Obyvatelé celé oblasti","Total area population"))}
      ${num("parentCost",t("Výdaje vyšší samosprávy","Higher-tier spending"),"any")}
      ${num("excluded",t("Z toho převody a překryvy","Of which transfers and overlaps"),"any")}</div>
      <p>${t("Odečtěte všechny převody započtené níže a částky mimo rozsah. Nulu uveďte jen při ověřeném nulovém překryvu.","Deduct all transfers already included locally and out-of-scope costs. Enter zero only if there is no overlap.")}</p></fieldset>`:""}
    <label>${t("Zdroj a rozhodné datum","Source and reference date")}<input id="citation" maxlength="240" required pattern=".*\\S.*"></label>
    <button>${t("Přepočítat na obyvatele","Recalculate per resident")}</button>
    <button type="button" id="reset">${t("Zrušit úpravy","Reset")}</button><p id="invalid" role="alert"></p></form></details>`;
}
function bindForm(values) {
  if (!$("#adjust")) return;
  if ($("#include")) $("#include").onchange=()=>{
    $("#tier").disabled=$("#tier").hidden=!$("#include").checked;
  };
  $("#reset").onclick=()=>{
    entered=null;
    if (pair.some(r=>!r.people)) $("#unit").value="amount";
    calculate();
  };
  if (entered) {
    pair.forEach((r,i)=>{ if (!r.people) $("#people"+i).value=entered.people[i]; });
    $("#citation").value=entered.citation;
  }
  $("#adjust").onsubmit=e=>{
    e.preventDefault();
    const people=pair.map((r,i)=>r.people || $("#people"+i).valueAsNumber);
    let allocation, target;
    if ($("#include")?.checked) {
      target=Number($("#target").value);
      const n=$("#parentPop").valueAsNumber,cost=$("#parentCost").valueAsNumber,out=$("#excluded").valueAsNumber;
      const result=allocate(values[target],people[target],cost,out,n);
      if (!result) {
        $("#invalid").textContent=t("Ověřte částky i počty obyvatel. Místní výdaj musí být známý a odpočty nesmí přesáhnout výdaj.","Check amounts and populations. Local spending must be known and deductions cannot exceed spending.");
        return;
      }
      allocation={...result,n,cost,out,target};
    }
    $("#unit").value="resident";
    const citation=$("#citation").value;
    if (pair.some(r=>!r.people)) entered={people,citation};
    calculate({people,allocation,citation});
  };
}

function calculate(adjustment=entered) {
  const key=$("#metric").value,part=$("#part").value,per=$("#unit").value==="resident";
  q("item",key); q("part",part); q("unit",adjustment?null:$("#unit").value); sync();
  const values=pair.map(r=>r.metrics.get(key)?.[part]);
  const people=adjustment?.people || pair.map(r=>r.people);
  const allocation=adjustment?.allocation;
  const displayed=pair.map((r,i)=>per?resident(values[i],people[i]):values[i]);
  const a=pair[0];
  const unit=a.currency+(per?t(" na obyvatele"," per resident"):"");
  const title=$("#metric").selectedOptions[0].textContent+(iso==="GBR"?"":" · "+parts[part]);
  const national=stats(rows,a,key,part,per);
  const similar=stats(rows,a,key,part,per,true);
  const peerName={
    population:t("Obyvatelé ±20 %","Population ±20%"),
    nearest:t("Až 10 nejbližších počtem obyvatel","Up to 10 closest by population"),
    expenditure:t("Výdaje ±20 %","Expenditure ±20%"),
    nearestSpend:t("Až 10 nejbližších výdaji","Up to 10 closest by expenditure"),
  }[similar.rule];
  const groupName=id==="directory" && iso==="UKR" ?
    (similar.rule==="nearestSpend"?t("Nejbližší podle částky","Closest by amount"):t("Částka ±20 %","Amount ±20%")) : peerName;
  const countryName=iso==="GBR"?t("Stejný typ samosprávy","Same authority type"):t("Celá skupina","All in scope");
  const cohortLabel=iso==="GBR"?"2025/26":String(a.year);
  const summary=pair.map((r,i)=>[r.name,displayed[i],unit]);
  if (allocation) summary.push([pair[allocation.target].name+" + "+t("odhad","estimate"),allocation.combined,unit]);
  const benchmarks=[[groupName,similar],[countryName,national]];
  const amountRows=pair.map((r,i)=>{
    const cell=r.metrics.get(key);
    return [r.name,fmt(people[i]),fmt(cell?.total),fmt(cell?.current),fmt(cell?.capital),fmt(resident(values[i],people[i]))];
  });
  const series=pair.flatMap(r=>r.history.filter(h=>Number.isFinite(h.expenditure)).map(h=>[
    r.name,h.year,fmt(h.expenditure),fmt(h.current),fmt(h.capital),fmt(h.people),fmt(resident(h.expenditure,h.people))]));
  const sourceUrls=pair.flatMap(r=>(r.paths||[]).map(u=>link(u,r.name+" · "+(u.includes("history")?t("Historie","History"):u.includes("lines")?t("Položky","Lines"):t("Profil","Profile")))));
  const low=t("Spodní desetina","Bottom tenth"),high=t("Horní desetina","Top tenth");
  const tails=[[low,national.low],[high,national.high]];
  const note=t("Medián","Median");
  clear();
  const england=iso==="GBR" && !adjustment;
  output.innerHTML=`${england?englishSummary(key,national,similar):`<h2>${esc(title)}</h2>`}
    ${england?`<details class="uk-methods"><summary>${t("Podrobné srovnání, graf a přepočet na obyvatele","Detailed comparison, chart and per-person estimates")}</summary>`:""}
    ${pair.length===1 && !adjustment ? `<section id="municipal-peers"></section>` : ""}
    <p>${esc([nameOf(iso),cohortLabel,stages[a.stage] || a.stage,scopeLabel(a),unit].filter(Boolean).join(" · "))}</p>
    ${england?"":cards(summary)}
    ${adjustment?`<p>${t("Vlastní vstupy","User inputs")} · ${esc(adjustment.citation)}.
      ${allocation?`${fmt(allocation.local)} + (${fmt(allocation.cost)} − ${fmt(allocation.out)}) ÷ ${fmt(allocation.n)} = ${fmt(allocation.combined)} ${esc(unit)}. ${t("Přidělený podíl","Allocated share")} ${fmt(allocation.assigned)} ${esc(a.currency)}.`:""}</p>`:""}
    ${!england && people.some(n=>!n)?`<p>${t("Bez počtu obyvatel nelze spočítat částku na osobu. Doplňte ho níže nebo zvolte částky.","Per-resident spending requires a population. Enter it below or use amounts.")}</p>`:""}
    ${manualForm(key)}
    ${plotContainer}
    ${table(a.currency+" · "+t("Zdrojové částky a přepočet","Reported amounts and calculation"),
      [t("Obec","Municipality"),t("Obyvatelé","Residents"),parts.total,parts.current,parts.capital,parts[part]+" / "+t("osoba","person")],amountRows)}
    <small>${t("Pomlčka značí chybějící údaj. Nula je vykázaná hodnota.","A dash means unavailable. Zero is a reported amount.")}</small>
    ${national.n ? `${table(t("Mediány","Medians")+" · "+unit,[t("Skupina","Group"),t("S údajem / ve skupině","Reported / eligible"),low,note,high],
      benchmarks.map(([name,r])=>[name,fmt(r.n)+" / "+fmt(r.eligible),fmt(r.bottom),fmt(r.median),fmt(r.top)]))}
      <p>${t("První obec vynecháváme. Při méně než třech obcích v pásmu volíme nejbližší podle poměru velikostí. Bez počtu obyvatel používáme výdaje. Medián vyžaduje tři hodnoty. U deseti a více hodnot uvádíme i mediány dolní a horní desetiny včetně shod na hranici. Každá obec má stejnou váhu.","Both groups exclude the first municipality. With fewer than three peers in the band we use the closest by absolute log ratio. Where population is unavailable we use expenditure. Medians require three values. From ten values we also show medians of the bottom and top tenths, including ties. Each municipality has equal weight.")}</p>
      ${national.low.length?`<details><summary>${t("Obce v krajních desetinách","Municipalities in the outer tenths")}</summary><div id="tails"></div></details>`:""}` :
      `<p>${t("Zdroj neposkytuje tuto položku pro celou skupinu. Medián ani desetiny z vybrané dvojice nepočítáme.","The source does not cover this indicator across the group. No median or deciles are calculated from a pair.")}</p>`}
    ${series.length?`<details><summary>${t("Celkové výdaje v čase","Total spending over time")}</summary>
      ${table(t("Souhrny podle výkazu","Reported headlines")+" · "+a.currency,[t("Obec","Municipality"),t("Rok","Year"),headings.expenditure,parts.current,parts.capital,t("Obyvatelé","Population"),t("Na osobu","Per capita")],series)}
      <p>${t("Historické částky používají jen populaci vykázanou pro příslušný rok. Fáze rozpočtu se v jednotlivých letech mohou lišit.","Historical amounts use only population reported for the corresponding year. Budget stages can vary by year.")}</p></details>`:""}
    ${england?"</details>":""}
    <h3>${t("Zdroj a rozsah","Source and scope")}</h3>
    <p>${esc(sourceNote)} ${t("Údaje s různou působností nejsou plně srovnatelné. Výdaje neměří kvalitu služeb.","Responsibilities may differ. Spending does not measure service quality.")}</p>
    <div class="sources">${link(url,$("#dataset").selectedOptions[0].textContent)}${sourceUrls.join("")}${(referenceData||[]).filter(ref=>ref.year===a.year).map(ref=>link(ref.url,t("Obyvatelé","Population")+" · "+ref.date)).join("")}</div>`;
  const host=output.querySelector("#municipal-peers");
  if (host) {
    const model=r=>({name:r.name,code:r.code,year:r.year,population:r.people,populationSource:r.populationSource,scope:r.scope,stage:r.stage,
      expenditure:r.metrics.get("expenditure")?.total ?? r.metrics.get("RS_totsx_net_exp")?.total,
      revenue:r.metrics.get("revenue")?.total,balance:r.metrics.get("balance")?.total});
    const options={lang,source:url,derived:true,conversion:{factor:1,currency:a.currency},unit:per?"resident":"total",
      periodLabel:cohortLabel,expenditureLabel:iso==="GBR"?t(...eng.totsx):label("expenditure"),
      profile:{...model(a),country:iso,currency:a.currency,basis:a.stage},
      directory:{country:{code:iso,stages:[a.stage]},defaults:{currency:a.currency},entities:rows.filter(r=>comparable(a,r)).map(model)}};
    import("./lib/municipal-peer-panel.mjs?v=7a142da4a7922b9118adc01f6a6d73d35225f8fa99340212a7519a889dc2d542").then(m=>host.isConnected && m.mount(host,options))
      .catch(()=>{host.textContent=t("Srovnání není dostupné.","Comparison unavailable.");});
  }
  bindForm(values);
  const tail=$("#tails");
  if (tail) tail.parentElement.ontoggle=()=>{
    if (!tail.childElementCount) tail.innerHTML=tails.map(([name,list])=>table(name+" · "+countryName,
      [t("Obec","Municipality"),t("Kód","Code"),unit],list.map(({row,value})=>[row.name,row.code,fmt(value)]))).join("");
  };
  const points=[...pair.map((r,i)=>({label:r.name,v0:displayed[i]})),
    ...(allocation?[{label:pair[allocation.target].name+" + "+t("odhad","estimate"),v0:allocation.combined}]:[]),
    ...benchmarks.map(([name,r])=>({label:note+" · "+name,v0:r.median}))].filter(r=>Number.isFinite(r.v0));
  const draw=()=>plot(title+" · "+cohortLabel,points,[title],unit,{
    url,name:$("#dataset").selectedOptions[0].textContent,edition:cohortLabel,table:key,
    definition:title+" · "+unit,caveat:adjustment?t("Vlastní vstupy platí pouze pro vybrané obce.","Custom inputs apply only to the chosen municipalities."):sourceNote,
  });
  if(points.length>1) {
    if(england) {
      const details=output.querySelector(".uk-methods");
      details.ontoggle=()=>{if(details.open && !chart) draw();};
    } else draw();
  }
}

const isWorked=!params.has("country");
const heading=t("Srovnání rozpočtů obcí","Compare municipal budgets");
document.title=heading+" — Public Spending Data";
$("meta[name=description]").content=t("Porovnejte výdaje obcí podle služeb, počtu obyvatel a roku.","Compare municipal spending by service, population and year.");
$("#compare h1").textContent=heading;
$("#compare-nav").innerHTML=`<a href="/municipalities/?lang=${lang}">← ${t("Obce","Municipalities")}</a>
  <a class="england-back" href="/municipalities/england/?lang=${lang}">← ${t("Přehled Anglie","England overview")}</a>
  <a href="?lang=${lang}" ${isWorked?'aria-current="page"':""}>Mohelnice × Praha 2</a>
  <a href="?country=CZE&amp;lang=${lang}" ${!isWorked?'aria-current="page"':""}>${t("Vybrat obce","Choose municipalities")}</a>
  <button id="print">${t("Tisk / PDF","Print / PDF")}</button>`;
$("#print").onclick=()=>window.print();
if (isWorked) {
  picker.innerHTML=`<div class="tools">${select("period",t("Období","Period"),Object.entries(cases).map(([id,d])=>[id,stages[d.actual?"actual":"enacted"]+" "+d.year]),params.get("period"))}
    <label class="check"><input type="checkbox" id="grants" ${params.get("grants")==="1"?"checked":""}>${t("Zahrnout školské dotace magistrátu","Include city school grants")}</label></div>`;
  picker.onchange=()=>{
    q("period",$("#period").value); q("grants",$("#grants").checked?"1":null); sync(); worked();
  };
  worked();
} else {
  picker.innerHTML=`<details id="country-options" open><summary>${t("Změnit zemi nebo zdroj","Change country or source")}</summary>${coverage()}<div class="fields">${select("country",t("Země","Country"),countries,params.get("country"))}
    ${select("dataset",t("Zdroj","Source"),[],null)}</div></details><div id="fetch"></div><div id="controls"></div>`;
  $("#country").onchange=()=>chooseCountry();
  $("#dataset").onchange=()=>chooseSource();
  if (Object.hasOwn(iso2,params.get("country"))) chooseCountry(true);
  else {
    $("#country").value="";
    feedback(t("Pro tuto zemi zatím chybí srovnatelný výkaz. Vyberte jinou zemi.","No comparable return for this country yet. Choose another country."));
  }
}
window.addEventListener("psdlanguagechange",e=>{
  if (e.detail.lang!==lang) {q("lang",e.detail.lang); location.search=params.toString();}
});
window.dispatchEvent(new Event("psdlanguageready"));
