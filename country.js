// The profile is served at /countries/<slug>, so the page carries no <base> tag —
// a root <base> resolved every in-page anchor against "/" and navigated away. Every
// module on this page now publishes root-absolute payload and asset paths of its own.
const P = new URLSearchParams(location.search);
const state = { code:window.PSDCountryRoutes.codeFromLocation(), lang:window.PSDLanguage?.current()||P.get("lang")||"cs", year:null, chartView:"ratio", currency:"local", data:null, catalog:null, fx:null, ministries:null, yearPicked:false };
const $ = selector => document.querySelector(selector);
const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const T = {
  cs:{back:"← Všechny země",navTrend:"Vývoj",navMacro:"Makro",navSpecifics:"Specifika",navSources:"Zdroje",profileEyebrow:"Detail země · veřejné finance",switchCountry:"Změnit zemi",switchYear:"Rok profilu",currencyView:"Měna",localCurrency:"Místní",fiscalSnapshot:"Fiskální snapshot",scopeKicker:"Fiskální perimeter / účetní hranice",scopeTitle:"Co čísla zahrnují — a co ne.",scopeCopy:"Státní rozpočet, sektor vládních institucí a veřejný sektor jsou tři různé účetní hranice. Profil je drží viditelně oddělené.",comparisonScope:"Srovnávací řada",countryArchitecture:"Uspořádání veřejných účtů",publicCorporations:"Veřejné korporace",includes:"Zahrnuje",excludes:"Nezahrnuje",trendKicker:"Vývoj od roku 2005",trendTitle:"Veřejné finance v čase.",trendCopy:"Příjmy, výdaje, saldo a dluh v harmonizované definici IMF pro sektor vládních institucí.",balance:"Saldo",debt:"Dluh",expense:"Výdaje",revenue:"Příjmy",display:"Zobrazení",ratioView:"% HDP",nominalView:"Nominálně",realView:"Očištěno o inflaci",basePrices:"ceny roku",billions:"mld.",calculation:"výpočet PSD",gdpPcTitle:"HDP na obyvatele",macroKicker:"Makro kontext",macroTitle:"Výkon, dluh a kupní síla.",macroCopy:"Měnové částky se na detailu zobrazují v místní měně; přepínač je přepočítá na EUR. PPP zůstává v mezinárodních dolarech.",debtRatioTitle:"Hrubý dluh k HDP",pppTitle:"HDP na obyvatele v paritě kupní síly",specificKicker:"Národní specifika",specificTitle:"Jak země hlídá rozpočet.",specificCopy:"Institucionální pravidla a četnost přebytku za celé období, nejen za vybraný rok.",sourcesKicker:"Zdroje",sourcesTitle:"Od srovnání k rozpočtovým kapitolám",sourcesCopy:"Originální národní soubory tvoří reprodukovatelný základ detailu výdajů výše; zde jsou odkazy na celé zdrojové publikace.",footerSource:"Srovnávací řady: IMF WEO · kurzy: ECB · národní zdroje jsou uvedené výše",backTop:"Nahoru ↑",primary:"Primární saldo",growth:"Růst HDP",inflation:"Inflace",unemployment:"Nezaměstnanost",governmentScope:"Rozsah národního rozpočtu",fiscalRule:"Fiskální pravidlo",surplusRecord:"Roky s přebytkem",openSource:"Otevřít originál ↗",ministryData:"Detail ministerstev",downloaded:"staženo a ověřeno",mappingReady:"připraveno k mapování",noRule:"Pro tuto zemi zatím zobrazujeme empirický výsledek; právní rámec doplníme z primárního zdroje.",sourcePurpose:"Primární národní zdroj rozpočtu a jeho plnění.",czechLocalTitle:"Česká územní vrstva",czechLocalCta:"Otevřít obce a kraje →"},
  en:{back:"← All countries",navTrend:"Trend",navMacro:"Macro",navSpecifics:"Specifics",navSources:"Sources",profileEyebrow:"Country detail · public finance",switchCountry:"Change country",switchYear:"Profile year",currencyView:"Currency",localCurrency:"Local",fiscalSnapshot:"Fiscal snapshot",scopeKicker:"Fiscal perimeter / accounting boundary",scopeTitle:"What the figures include — and exclude.",scopeCopy:"The state budget, general government and the public sector are three different accounting boundaries. This profile keeps them visibly separate.",comparisonScope:"Comparison series",countryArchitecture:"Public-account architecture",publicCorporations:"Public corporations",includes:"Includes",excludes:"Excludes",trendKicker:"Trend since 2005",trendTitle:"Public finances over time.",trendCopy:"Revenue, expenditure, balance and debt under the IMF's harmonised general-government definition.",balance:"Balance",debt:"Debt",expense:"Expenditure",revenue:"Revenue",display:"Display",ratioView:"% GDP",nominalView:"Nominal",realView:"Adjusted for inflation",basePrices:"prices",billions:"bn",calculation:"PSD calculation",gdpPcTitle:"GDP per capita",macroKicker:"Macro context",macroTitle:"Output, debt and purchasing power.",macroCopy:"Country details show monetary amounts in local currency by default; the toggle converts them to EUR. PPP stays in international dollars.",debtRatioTitle:"Gross debt to GDP",pppTitle:"GDP per capita at purchasing-power parity",specificKicker:"National specifics",specificTitle:"How the country disciplines its budget.",specificCopy:"Institutional rules and the frequency of surpluses across the full period, not just a single year.",sourcesKicker:"Sources",sourcesTitle:"From comparison to budget chapters",sourcesCopy:"Original national files provide the reproducible basis for the spending detail above; this section links the complete source publications.",footerSource:"Comparable series: IMF WEO · exchange rates: ECB · national sources above",backTop:"Back to top ↑",primary:"Primary balance",growth:"GDP growth",inflation:"Inflation",unemployment:"Unemployment",governmentScope:"National budget scope",fiscalRule:"Fiscal rule",surplusRecord:"Years in surplus",openSource:"Open original ↗",ministryData:"Ministry detail",downloaded:"downloaded and verified",mappingReady:"ready for mapping",noRule:"For this country the page currently shows the empirical record; the legal framework will be added from a primary source.",sourcePurpose:"Primary national source for the budget and its execution.",czechLocalTitle:"Czech territorial layer",czechLocalCta:"Open cities and regions →"}
};
T.cs.sourcesKicker="10 / Primární zdroje";
T.en.sourcesKicker="10 / Primary sources";
Object.assign(T.cs,{czechBudgetTitle:"Český státní rozpočet",czechBudgetCta:"Otevřít rozpočet 2001–2045 →",czechViews:"České pohledy"});
Object.assign(T.en,{czechBudgetTitle:"Czech state budget",czechBudgetCta:"Open the 2001–2045 budget →",czechViews:"Czech views"});
Object.assign(T.cs,{navOverview:"Přehled",navScope:"Rozsah",navCashIn:"Příjmy",navSpending:"Výdaje",navHealthcare:"Zdraví",navSocial:"Sociální",navTransport:"Doprava"});
Object.assign(T.en,{navOverview:"Overview",navScope:"Scope",navCashIn:"Revenue",navSpending:"Spending",navHealthcare:"Health",navSocial:"Social",navTransport:"Transport"});
Object.assign(T.cs,{navData:"Data"});
Object.assign(T.en,{navData:"Data"});
Object.assign(T.cs,{gdpTag:"HDP / OBYV.",debtTag:"DLUH / HDP",pppTag:"PPP / OBYV."});
Object.assign(T.en,{gdpTag:"GDP / CAPITA",debtTag:"DEBT / GDP",pppTag:"PPP / CAPITA"});
Object.assign(T.cs,{scopeTitle:"Co data zahrnují",trendTitle:"Vývoj veřejných financí",macroTitle:"Ekonomický kontext",specificTitle:"Rozpočtová pravidla země",sourcesTitle:"Primární zdroje"});
Object.assign(T.en,{scopeTitle:"What the data includes",trendTitle:"Public finance over time",macroTitle:"Economic context",specificTitle:"National budget rules",sourcesTitle:"Primary sources"});
Object.assign(T.cs,{notFound:"Zemi jsme nenašli",notFoundCopy:"Tento identifikátor neodpovídá žádné zemi v datech. Zkontrolujte adresu, nebo vyberte profil ze seznamu zemí.",notFoundRequested:"Požadováno",notFoundCta:"Všechny profily zemí →"});
Object.assign(T.en,{notFound:"Country not found",notFoundCopy:"This identifier does not match any country in the data. Check the address or pick a profile from the country list.",notFoundRequested:"Requested",notFoundCta:"All country profiles →"});
const flagCodes={CZE:"cz",DEU:"de",DNK:"dk",FIN:"fi",FRA:"fr",GBR:"gb",POL:"pl",SWE:"se",CHE:"ch",UKR:"ua",USA:"us",BRA:"br",ESP:"es",JPN:"jp",NLD:"nl",NOR:"no",GRC:"gr"};
const flagEmoji=iso2=>String(iso2||"").toUpperCase().replace(/[A-Z]/g,letter=>String.fromCodePoint(127397+letter.charCodeAt(0)));
const scope={state_budget:{cs:"Státní rozpočet",en:"State budget"},state_and_consolidated_budget:{cs:"Státní a konsolidovaný rozpočet",en:"State and consolidated budget"},federal_budget:{cs:"Federální rozpočet",en:"Federal budget"},public_sector_and_central_government:{cs:"Veřejný sektor a centrální vláda",en:"Public sector and central government"},confederation_and_general_government:{cs:"Konfederace a vládní instituce",en:"Confederation and general government"},central_and_general_government:{cs:"Centrální vláda a vládní instituce",en:"Central and general government"}};
const loc=()=>state.lang==="en"?"en-GB":"cs-CZ";
const SITE_ORIGIN="https://publicspendingdata.org";
const meta=()=>state.data?.countries.find(c=>c.country_code===state.code);
const series=()=>state.data.series.find(c=>c.country_code===state.code);
const catalog=()=>state.catalog.countries.find(c=>c.country_code===state.code);
const summary=()=>state.data.summaries.find(c=>c.country_code===state.code);
const point=(key,year=state.year)=>series()?.metrics[key]?.values.find(v=>v.year===year);
const value=(key,year=state.year)=>point(key,year)?.value??null;
// country-names.js carries the same name_cs / name_en the payload does, so the shell
// can name the country a second before the eight-megabyte dataset can possibly answer.
const shellName=()=>window.PSDCountryNames?.name(state.code,state.lang)||"";
const name=()=>{const country=meta();return country?(state.lang==="en"?country.name_en:country.name_cs):shellName()};
const fmt=(v,unit="",signed=false,digits=1)=>Number.isFinite(v)?`${signed&&v>0?"+":""}${v.toLocaleString(loc(),{minimumFractionDigits:digits,maximumFractionDigits:digits})}${unit?` ${unit}`:""}`:"—";
const fiscal=window.PSDFiscalValues;
const fxRate=year=>fiscal.usdPerEur(state.fx,state.data,year);
// "LCU" is the IMF's placeholder, not a currency: show the ISO code, or the currency's name
// where the series is not in the currency the current code stands for.
const localCurrency=()=>{const c=meta();return c.currency_code!=="LCU"?c.currency_code:window.PSDCountryNames?.currency(state.code)||c.currency_name||""};
const moneyCode=()=>state.currency==="eur"?"EUR":localCurrency();
const money=(v,code=moneyCode())=>Number.isFinite(v)?(!/^[A-Z]{3}$/.test(code||"")?`${new Intl.NumberFormat(loc(),{maximumFractionDigits:0,notation:Math.abs(v)>999999?"compact":"standard"}).format(v)} ${code||""}`:new Intl.NumberFormat(loc(),{style:"currency",currency:code,maximumFractionDigits:0,notation:Math.abs(v)>999999?"compact":"standard"}).format(v)):"—";
const monetaryValue=(localKey,usdKey,year=state.year)=>state.currency==="local"?value(localKey,year):toEur(value(usdKey,year),year);
const toEur=(usd,year)=>Number.isFinite(usd)?usd/fxRate(year):null;
// The price base of the "adjusted for inflation" view. The unit label is written from it.
const FISCAL_BASE_YEAR=2024;
const availability=()=>window.PSDCountryProfile.availability(meta(),series());
const isFull=()=>availability().tier==="full";

function inflationIndex(){
  const rates=series()?.metrics.inflation_pct?.values||[], index={};
  let level=100;
  [...rates].sort((a,b)=>a.year-b.year).forEach(point=>{
    // Prices cannot be chained across a year without a rate, so the years before it stay empty.
    if(!isFull()&&!Number.isFinite(point.value)){Object.keys(index).forEach(year=>delete index[year]);level=100;index[point.year]=level;return}
    level*=1+point.value/100;index[point.year]=level;
  });
  return index;
}
function fiscalAmount(key,year,view=state.chartView){
  const pct=value(key,year), localGdp=value("nominal_gdp_local_bn",year), usdGdp=value("nominal_gdp_usd_bn",year);
  if(!Number.isFinite(pct))return null;
  if(view==="ratio")return pct;
  if(view==="nominal"&&state.currency==="eur")return Number.isFinite(usdGdp)&&Number.isFinite(fxRate(year))?pct*usdGdp/fxRate(year)/100:null;
  if(!Number.isFinite(localGdp))return null;
  let amount=pct*localGdp/100;
  if(view==="real"){
    const index=inflationIndex();
    if(!Number.isFinite(index[year])||!Number.isFinite(index[FISCAL_BASE_YEAR]))return null;
    amount*=index[FISCAL_BASE_YEAR]/index[year];
    if(state.currency==="eur"){
      const baseLocal=value("nominal_gdp_local_bn",FISCAL_BASE_YEAR), baseUsd=value("nominal_gdp_usd_bn",FISCAL_BASE_YEAR), baseFx=fxRate(FISCAL_BASE_YEAR);
      const baseEur=Number.isFinite(baseUsd)&&Number.isFinite(baseFx)?baseUsd/baseFx:null;
      if(!Number.isFinite(baseLocal)||!Number.isFinite(baseEur)||baseEur===0)return null;
      amount/=baseLocal/baseEur;
    }
  }
  return amount;
}
function fiscalSeries(key){
  return (series()?.metrics[key]?.values||[]).map(point=>({year:point.year,value:fiscalAmount(key,point.year),status:point.status}));
}
function fiscalUnit(){
  if(state.chartView==="ratio")return state.lang==="en"?"% GDP":"% HDP";
  const amountUnit=`${T[state.lang].billions} ${moneyCode()}`;
  return state.chartView==="real"?`${amountUnit} · ${state.lang==="en"?`${FISCAL_BASE_YEAR} ${T.en.basePrices}`:`${T.cs.basePrices} ${FISCAL_BASE_YEAR}`}`:amountUnit;
}
function fiscalFormat(v){
  return state.chartView==="ratio"?fmt(v,"%",false,0):fmt(v,"",false,Math.abs(v)<10?1:0);
}

function translate(){
  document.documentElement.lang=state.lang;
  document.querySelectorAll("[data-i18n]").forEach(n=>{if(T[state.lang][n.dataset.i18n])n.textContent=T[state.lang][n.dataset.i18n]});
  document.querySelectorAll("[data-lang]").forEach(b=>b.classList.toggle("active",b.dataset.lang===state.lang));
  document.querySelectorAll("[data-currency]").forEach(b=>b.classList.toggle("active",b.dataset.currency===state.currency));
  const back=$("#back-link"); if(back) back.href=`/?lang=${state.lang}#countries`;
  document.title=`${name()} — Public Spending Data`;
  const canonical=links();
  const period=state.data.period;
  if(!availability().metrics.length&&!isFull()){$("#country-jsonld").textContent=JSON.stringify({"@context":"https://schema.org","@type":"WebPage",name:name(),url:canonical,inLanguage:state.lang,about:{"@type":"Country",name:name(),identifier:state.code}});return}
  $("#country-jsonld").textContent=JSON.stringify({"@context":"https://schema.org","@type":"Dataset",name:`${name()} — ${state.lang==="en"?"public finance profile":"profil veřejných financí"} ${period.start_year}–${period.end_year}`,description:state.lang==="en"?`Harmonised general-government revenue, expenditure, balance and debt for ${name()}, with macro context and links to national primary sources.`:`Harmonizované příjmy, výdaje, saldo a dluh sektoru vládních institucí pro ${name()}, makroekonomický kontext a odkazy na národní primární zdroje.`,url:canonical,inLanguage:["cs","en"],temporalCoverage:`${period.start_year}/${period.end_year}`,spatialCoverage:{"@type":"Country",name:name(),identifier:state.code},creator:{"@type":"Organization",name:"Public Spending Data"},isBasedOn:{"@type":"Dataset",name:`${state.data.source?.provider??"IMF"} · ${state.data.source?.dataset??"World Economic Outlook"}`},distribution:[{"@type":"DataDownload",encodingFormat:"application/json",contentUrl:`${SITE_ORIGIN}/data/countries/profiles/sovereign-benchmark.v2.json`},{"@type":"DataDownload",encodingFormat:"application/json",contentUrl:`${SITE_ORIGIN}/data/countries/profiles/country-parity.v2.json`}]});
}
// The canonical, hreflang and og:url tags name the country too, so the shell publishes
// them from the route rather than leaving Czechia's in place until the payload lands.
function links(){
  const canonical=`${SITE_ORIGIN}${window.PSDCountryRoutes.href(state.code)}`;
  const localised=lang=>`${SITE_ORIGIN}${window.PSDCountryRoutes.href(state.code,lang)}`;
  // A ?lang= URL is its own canonical, so the hreflang pair does not canonicalise away;
  // the bare path stays the x-default that language detection lands on.
  $("#canonical-url").href=new URLSearchParams(location.search).has("lang")?localised(state.lang):canonical;
  $("#alternate-cs").href=localised("cs");
  $("#alternate-en").href=localised("en");
  $("#alternate-default").href=canonical;
  $("#og-url").content=canonical;
  return canonical;
}
// The hero identity is derived from the route rather than the payload, so the page is
// never briefly the Czech profile it is authored as.
function identity(){
  const iso2=meta()?.iso2||window.PSDCountryNames?.iso2(state.code)||"";
  const flag=flagCodes[state.code]?`<img src="/assets/flags/${flagCodes[state.code]}.svg" alt="">`:(iso2?`<span class="country-flag-emoji" aria-hidden="true">${flagEmoji(iso2)}</span>`:"");
  $("#country-code").innerHTML=`${flag}<b>${esc(state.code)}</b>`; $("#country-name").textContent=name();
}
function header(){
  identity();
  const currency=localCurrency(), period=`${state.data.period.start_year}–${state.data.period.end_year}`;
  $("#country-subtitle").textContent=state.lang==="en"?`${currency} · General government / harmonised scope · IMF WEO ${period} · ${state.currency==="local"?"local-currency view":"EUR view"}`:`${currency} · Sektor vládních institucí / harmonizované vymezení · IMF WEO ${period} · ${state.currency==="local"?"zobrazení v místní měně":"zobrazení v EUR"}`;
  const label=x=>state.lang==="en"?x.name_en:x.name_cs;
  $("#country-switch").innerHTML=[...state.data.countries].sort((a,b)=>label(a).localeCompare(label(b),loc())).map(x=>`<option value="${x.country_code}">${label(x)}</option>`).join(""); $("#country-switch").value=state.code;
  const {tier,years}=availability(), listed=tier==="full"?fiscal.years(state.data).reverse():[...years].reverse();
  $("#year-switch").innerHTML=listed.map(year=>`<option>${year}</option>`).join(""); $("#year-switch").value=state.year;
}
function amountFromPct(key){
  const pct=value(key), gdp=monetaryValue("nominal_gdp_local_bn","nominal_gdp_usd_bn");
  return Number.isFinite(pct)&&Number.isFinite(gdp)?pct*gdp/100:null;
}
// The billions rest on two IMF series, so the note covers the weaker of the two.
// The long wording for an open status would repeat four times, so it is an asterisk with one line below.
function amountStatus(key){
  const own=point(key)?.status;
  return fiscal.note(own,state.lang)||!Number.isFinite(value(key))?own:point("nominal_gdp_usd_bn")?.status;
}
const amountNote=key=>({estimate:` · ${fiscal.note("estimate",state.lang)}`,unresolved:" *"}[amountStatus(key)]||"");
function snapshot(){
  const rows=[[T[state.lang].revenue,"revenue_pct_gdp"],[T[state.lang].expense,"expenditure_pct_gdp"],[T[state.lang].balance,"balance_pct_gdp"],[T[state.lang].debt,"gross_debt_pct_gdp"]];
  const {tier,metrics}=availability(), published=([,key])=>tier==="full"||metrics.includes(key);
  $("#snapshot").innerHTML=rows.filter(published).map(([label,key])=>`<div><span>${label} · ${state.year}</span><strong class="${key==="balance_pct_gdp"&&Number.isFinite(value(key))?(value(key)>=0?"positive":"negative"):""}">${fmt(value(key),state.lang==="en"?"% GDP":"% HDP",key==="balance_pct_gdp")}</strong><small>${fmt(amountFromPct(key),`${T[state.lang].billions} ${moneyCode()}`,key==="balance_pct_gdp")} · ${state.year}${amountNote(key)}</small></div>`).join("")+(rows.filter(published).some(([,key])=>amountStatus(key)==="unresolved")?`<small class="snapshot-note">* ${fiscal.note("unresolved",state.lang)}</small>`:"");
  const kpis=[[T[state.lang].primary,"primary_balance_pct_gdp",state.lang==="en"?"% GDP":"% HDP",true],[T[state.lang].growth,"real_gdp_growth_pct","%",true],[T[state.lang].inflation,"inflation_pct","%",false],[T[state.lang].unemployment,"unemployment_pct","%",false]];
  $("#country-kpis").innerHTML=kpis.filter(published).map(([label,key,unit,signed])=>`<article><span>${label}</span><strong>${fmt(value(key),unit,signed)}</strong><small>${[state.year,fiscal.note(point(key)?.status,state.lang)].filter(Boolean).join(" · ")}</small></article>`).join("");
}
function scopeProfile(){
  const architecture=meta().fiscal_architecture, registry=state.data.fiscal_perimeters, lang=state.lang, suffix=lang==="en"?"en":"cs";
  $("#scope-perimeter-grid").innerHTML=registry.perimeters.map((perimeter,index)=>{
    const active=perimeter.perimeter_code===registry.comparison_scope;
    const label=perimeter.perimeter_code==="national_budget"?architecture[`national_budget_label_${suffix}`]:perimeter[`label_${suffix}`];
    return `<article class="scope-perimeter-card${active?" active":""}"><header><span>0${index+1}</span>${active?`<b>${T[lang].comparisonScope}</b>`:""}</header><h3>${label}</h3><p>${perimeter[`definition_${suffix}`]}</p><dl><div><dt>${T[lang].includes}</dt><dd>${perimeter[`includes_${suffix}`]}</dd></div><div><dt>${T[lang].excludes}</dt><dd>${perimeter[`excludes_${suffix}`]}</dd></div></dl></article>`;
  }).join("");
  const links=(architecture.sources||[]).map(source=>`<a href="${source.source_url}" target="_blank" rel="noreferrer">${source.source_name} ↗</a>`).join("");
  $("#country-scope-facts").innerHTML=`<article><span>${T[lang].countryArchitecture}</span><h3>${architecture[`national_budget_label_${suffix}`]}</h3><p>${architecture[`architecture_${suffix}`]}</p><div class="scope-source-links">${links}</div></article><article><span>${T[lang].publicCorporations}</span><h3>${lang==="en"?"Owner flows, not company turnover":"Toky vlastníka, nikoli obrat podniku"}</h3><p>${architecture[`corporation_note_${suffix}`]}</p></article>`;
  $("#scope-nonadditivity").innerHTML=`<b>${lang==="en"?"Do not add the perimeters:":"Rozsahy nesčítejte:"}</b> ${registry[`non_additivity_rule_${suffix}`]} ${registry[`market_test_note_${suffix}`]}`;
}
function niceAxis(domainMin,domainMax,targetSteps=4){
  if(domainMin===domainMax){const pad=Math.abs(domainMin)*.1||1;domainMin-=pad;domainMax+=pad}
  const roughStep=Math.abs(domainMax-domainMin)/targetSteps,power=10**Math.floor(Math.log10(roughStep)),fraction=roughStep/power,multiplier=[1,2,5,10].find(candidate=>candidate>=fraction)||10,step=multiplier*power;
  const min=Math.floor(domainMin/step)*step,max=Math.ceil(domainMax/step)*step,count=Math.round((max-min)/step);
  return{min,max,ticks:Array.from({length:count+1},(_,index)=>Number((min+index*step).toPrecision(12)))};
}
function lineChart(id, values, {format=v=>fmt(v,"",false,0),source=weoSource(),zero=false,color="#0b5d4a",seriesLabel=""}={}){
  const target=$("#"+id), W=760,H=280,m={t:24,r:94,b:34,l:56};
  // Every year keeps its place on the axis, so a year without a value reads as a gap.
  const clean=values.map((v,slot)=>({...v,slot})).filter(v=>Number.isFinite(v.value));
  if(!clean.length){target.innerHTML="—";return}
  let rawLo=Math.min(...clean.map(v=>v.value)),rawHi=Math.max(...clean.map(v=>v.value)); const pad=Math.max((rawHi-rawLo)*.08,Math.abs(rawHi)*.03,1);rawLo-=pad;rawHi+=pad;if(zero){rawLo=Math.min(0,rawLo);rawHi=Math.max(0,rawHi)}
  const axis=niceAxis(rawLo,rawHi),lo=axis.min,hi=axis.max,plotWidth=W-m.l-m.r,at=slot=>m.l+(slot+.5)*plotWidth/values.length,x=i=>at(clean[i].slot),y=v=>m.t+(hi-v)/(hi-lo)*(H-m.t-m.b),joined=i=>i>0&&clean[i-1].slot===clean[i].slot-1,path=clean.map((p,i)=>`${joined(i)?"L":"M"}${x(i)},${y(p.value)}`).join(" "),last=clean.at(-1);
  const alone=clean.filter((p,i)=>!joined(i)&&!(i<clean.length-1&&joined(i+1))&&p!==last), legend=fiscal.legend(clean.map(p=>p.status),state.lang);
  target.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${id.replaceAll("-", " ")}">${axis.ticks.slice().reverse().map(tick=>`<line x1="${m.l}" x2="${W-m.r}" y1="${y(tick)}" y2="${y(tick)}" class="grid-line"/><text x="${m.l-8}" y="${y(tick)+4}" text-anchor="end" class="axis-label">${format(tick)}</text>`).join("")}${zero&&lo<0&&hi>0?`<line x1="${m.l}" x2="${W-m.r}" y1="${y(0)}" y2="${y(0)}" class="zero-line"/>`:""}<path d="${path}" fill="none" stroke="${color}" stroke-width="3"/>${values.map((p,slot)=>slot%5===0||slot===values.length-1?`<text x="${at(slot)}" y="${H-10}" text-anchor="middle" class="axis-label">${p.year}</text>`:"").join("")}${alone.map(p=>`<circle cx="${at(p.slot)}" cy="${y(p.value)}" r="2.5" fill="${color}"/>`).join("")}<circle cx="${x(clean.length-1)}" cy="${y(last.value)}" r="4" fill="${color}"/><text x="${x(clean.length-1)+10}" y="${y(last.value)+4}" class="chart-end-label">${[format(last.value),legend.mark(last.status)].filter(Boolean).join(" ")}</text>${clean.map((p,i)=>`<circle class="country-chart-hit" cx="${x(i)}" cy="${y(p.value)}" r="12" tabindex="0" role="img" data-index="${i}" aria-label="${[`${p.year}: ${format(p.value)}`,fiscal.note(p.status,state.lang)].filter(Boolean).join(", ")}"/>`).join("")}</svg><div class="country-chart-tooltip" role="status" aria-live="polite"></div><div class="chart-source">${state.lang==="en"?"Source":"Zdroj"}: ${source}${legend.text?`<br>${legend.text}`:""}</div>`;
  const tooltip=target.querySelector(".country-chart-tooltip");
  const showPoint=(index,hit)=>{const p=clean[index];target.querySelectorAll(".country-chart-hit").forEach(node=>node.classList.toggle("active",node===hit));tooltip.innerHTML=`<strong>${p.year}</strong><span>${seriesLabel}</span><b>${format(p.value)}</b>${fiscal.note(p.status,state.lang)?`<span>${fiscal.note(p.status,state.lang)}</span>`:""}`;tooltip.style.left=`${x(index)/W*100}%`;tooltip.style.top=`${y(p.value)/H*100}%`;tooltip.classList.add("visible")};
  const hidePoint=()=>{target.querySelectorAll(".country-chart-hit").forEach(node=>node.classList.remove("active"));tooltip.classList.remove("visible")};
  target.querySelectorAll(".country-chart-hit").forEach(hit=>{hit.addEventListener("pointerenter",()=>showPoint(+hit.dataset.index,hit));hit.addEventListener("pointerleave",hidePoint);hit.addEventListener("focus",()=>showPoint(+hit.dataset.index,hit));hit.addEventListener("blur",hidePoint)});
}
const weoSource=()=>`IMF World Economic Outlook · ${fiscal.edition(state.data,state.lang)}`;
function charts(){
  const fiscalLabels={balance_pct_gdp:T[state.lang].balance,expenditure_pct_gdp:T[state.lang].expense,revenue_pct_gdp:T[state.lang].revenue};
  const source=state.chartView==="ratio"?weoSource():`${weoSource()}${state.currency==="eur"?` · ${fiscal.rateSource(state.fx,fiscal.years(state.data),state.lang)}`:""}${state.chartView==="real"?` · ${T[state.lang].calculation}`:""}`;
  document.querySelectorAll(".fiscal-unit-label").forEach(label=>label.textContent=fiscalUnit());
  [["balance-chart","balance-chart-title","balance_pct_gdp","#b13a33"],["revenue-chart","revenue-chart-title","revenue_pct_gdp","#0b5d4a"],["expenditure-chart","expenditure-chart-title","expenditure_pct_gdp","#b13a33"]].forEach(([id,titleId,key,color])=>{
    $("#"+titleId).textContent=`${fiscalLabels[key]} / ${fiscalUnit()}`;
    lineChart(id,fiscalSeries(key),{format:fiscalFormat,source,zero:key==="balance_pct_gdp",color,seriesLabel:fiscalLabels[key]});
  });
  const gdpKey=state.currency==="local"?"gdp_per_capita_local":"gdp_per_capita_usd";
  const gdp=series().metrics[gdpKey].values.map(p=>({year:p.year,value:state.currency==="local"?p.value:toEur(p.value,p.year),status:p.status}));
  // A basic profile drops the panels whose series has no value in any year.
  const {tier,metrics}=availability();
  [["balance-chart","balance_pct_gdp"],["revenue-chart","revenue_pct_gdp"],["expenditure-chart","expenditure_pct_gdp"],["gdp-per-capita-chart",gdpKey],["debt-ratio-chart","gross_debt_pct_gdp"],["ppp-chart","gdp_per_capita_ppp"]].forEach(([id,key])=>{$("#"+id).closest(".country-chart-panel").hidden=tier!=="full"&&!metrics.includes(key)});
  $("#gdp-unit-label").textContent=moneyCode(); lineChart("gdp-per-capita-chart",gdp,{format:v=>money(v),color:"#0b5d4a",source:`${weoSource()}${state.currency==="eur"?` · ${fiscal.rateSource(state.fx,fiscal.years(state.data),state.lang)}`:""}`,seriesLabel:T[state.lang].gdpPcTitle});
  lineChart("debt-ratio-chart",series().metrics.gross_debt_pct_gdp.values,{format:v=>fmt(v,"%",false,0),color:"#b13a33",seriesLabel:T[state.lang].debtRatioTitle});
  lineChart("ppp-chart",series().metrics.gdp_per_capita_ppp.values,{format:v=>`${Math.round(v/1000)}k`,color:"#9a7d20",seriesLabel:T[state.lang].pppTitle});
}
function specifics(){
  const c=meta(), s=summary(), framework=state.ministries.fiscal_frameworks.find(x=>x.code===state.code);
  const frameworkText=framework?(state.lang==="en"?framework.summary_en:framework.summary_cs):T[state.lang].noRule;
  const architecture=c.fiscal_architecture, suffix=state.lang==="en"?"en":"cs";
  $("#specific-grid").innerHTML=`<article><span>01</span><h3>${T[state.lang].governmentScope}</h3><strong>${architecture[`national_budget_label_${suffix}`]||scope[c.national_scope]?.[state.lang]||c.national_scope}</strong><p>${state.lang==="en"?"This national legal budget is shown separately from the harmonised general-government comparison.":"Tento národní právní rozpočet zobrazujeme odděleně od harmonizovaného srovnání sektoru vládních institucí."}</p></article><article><span>02</span><h3>${T[state.lang].fiscalRule}</h3><strong>${framework?(state.lang==="en"?framework.label_en:framework.label_cs):"—"}</strong><p>${frameworkText}</p>${framework?`<a href="${framework.source_url}" target="_blank" rel="noreferrer">${T[state.lang].openSource}</a>`:""}</article><article><span>03</span><h3>${T[state.lang].surplusRecord}</h3><strong>${fmt(Number.isFinite(s.surplus_year_share)?s.surplus_year_share*100:null,"%",false,0)}</strong><p>${state.lang==="en"?`Share of years with a general-government surplus in ${state.data.period.start_year}–${state.data.period.end_year}. Median balance: ${fmt(s.median_balance_pct_gdp,"% GDP",true)}.`:`Podíl let s přebytkem vládních institucí v období ${state.data.period.start_year}–${state.data.period.end_year}. Medián salda: ${fmt(s.median_balance_pct_gdp,"% HDP",true)}.`}</p></article>`;
}
function recoveryStory(){
  const section=$("#recovery"),nav=$("#recovery-nav");
  const visible=state.code==="GRC";
  section.hidden=!visible;
  if(nav)nav.hidden=!visible;
  if(!visible)return;
  const metric=(key,year)=>series().metrics[key].values.find(point=>point.year===year)?.value;
  const deficit2009=metric("balance_pct_gdp",2009),balance2024=metric("balance_pct_gdp",2024);
  const debt2020=metric("gross_debt_pct_gdp",2020),debt2024=metric("gross_debt_pct_gdp",2024);
  const unemployment2013=metric("unemployment_pct",2013),unemployment2024=metric("unemployment_pct",2024);
  const income2013=metric("gdp_per_capita_local",2013),income2024=metric("gdp_per_capita_local",2024);
  const t=state.lang==="en"?{
    nav:"Recovery",kicker:"Greece / crisis to recovery",title:"The adjustment is visible. So is the unfinished work.",copy:"A sovereign crisis, a decade of consolidation and a pandemic shock appear in the same harmonised series. The recovery is real, but a debt of 155% of GDP in 2024 means it is not a victory lap.",
    balance:"Fiscal swing",balanceNote:"general-government balance · 2009 → 2024",debt:"Debt reduction",debtNote:"from the pandemic peak · 2020 → 2024",jobs:"Unemployment fall",jobsNote:"2013 peak → 2024",income:"Income recovery",incomeNote:"nominal EUR per capita · 2013 → 2024",
    timeline:"Four turning points",y2009:"Sovereign crisis",y2013:"Labour-market trough",y2020:"Pandemic debt peak",y2024:"Primary surplus restored",caveat:"Interpretation: balance, debt and unemployment are comparable outcomes—not proof that living standards, investment or public-service capacity have fully recovered.",source:"Source: IMF World Economic Outlook, October 2026. Fiscal framework: Greek Medium-Term Fiscal-Structural Plan 2025–2028."
  }:{
    nav:"Obnova",kicker:"Řecko / od krize k obnově",title:"Korekce je vidět. Nedokončená práce také.",copy:"Dluhová krize, desetiletí konsolidace a pandemický šok jsou v jedné harmonizované řadě. Obnova je skutečná, ale dluh 155 % HDP v roce 2024 znamená, že nejde o vítězné kolečko.",
    balance:"Fiskální obrat",balanceNote:"saldo vládních institucí · 2009 → 2024",debt:"Pokles dluhu",debtNote:"od pandemického vrcholu · 2020 → 2024",jobs:"Pokles nezaměstnanosti",jobsNote:"vrchol 2013 → 2024",income:"Obnova příjmů",incomeNote:"nominální EUR na obyvatele · 2013 → 2024",
    timeline:"Čtyři body obratu",y2009:"Dluhová krize",y2013:"Dno trhu práce",y2020:"Pandemický vrchol dluhu",y2024:"Obnovený primární přebytek",caveat:"Interpretace: saldo, dluh a nezaměstnanost jsou srovnatelné výsledky — nikoli důkaz, že se plně obnovila životní úroveň, investice nebo kapacita veřejných služeb.",source:"Zdroj: IMF World Economic Outlook, říjen 2026. Fiskální rámec: řecký střednědobý fiskálně-strukturální plán 2025–2028."
  };
  if(nav)nav.textContent=t.nav;
  const incomeChange=(income2024/income2013-1)*100;
  const pointUnit=state.lang==="en"?"pp":"p. b.";
  const ratioUnit=state.lang==="en"?"% GDP":"% HDP";
  $("#recovery-root").innerHTML=`<div class="detail-heading"><div><span class="kicker">${t.kicker}</span><h2 id="recovery-title">${t.title}</h2></div><p>${t.copy}</p></div><div class="recovery-kpis"><article><span>${t.balance}</span><strong>${fmt(balance2024-deficit2009,pointUnit,true)}</strong><small>${t.balanceNote}</small></article><article><span>${t.debt}</span><strong>${fmt(debt2024-debt2020,pointUnit,true)}</strong><small>${t.debtNote}</small></article><article><span>${t.jobs}</span><strong>${fmt(unemployment2024-unemployment2013,pointUnit,true)}</strong><small>${t.jobsNote}</small></article><article><span>${t.income}</span><strong>${fmt(incomeChange,"%",true)}</strong><small>${t.incomeNote}</small></article></div><div class="recovery-timeline"><h3>${t.timeline}</h3><ol><li><b>2009</b><span>${t.y2009}</span><strong>${fmt(deficit2009,ratioUnit,true)}</strong></li><li><b>2013</b><span>${t.y2013}</span><strong>${fmt(unemployment2013,"%",false)}</strong></li><li><b>2020</b><span>${t.y2020}</span><strong>${fmt(debt2020,ratioUnit,false)}</strong></li><li><b>2024</b><span>${t.y2024}</span><strong>${fmt(metric("primary_balance_pct_gdp",2024),ratioUnit,true)}</strong></li></ol></div><p class="recovery-caveat">${t.caveat}</p><p class="recovery-source">${t.source}</p>`;
}
function sources(){
  const list=catalog()?.sources?.length?catalog().sources:[{source_name:`${state.data.source.provider} · ${state.data.source.dataset}`,source_url:state.data.source.download_page,formats:["XLSX"],coverage:`${state.data.period.start_year}–${state.data.period.end_year}`,purpose:"Harmonizovaná makrofiskální řada sektoru vládních institucí.",purpose_en:"Harmonised fiscal and macroeconomic series for general government."}];
  $("#source-cards").innerHTML=list.map((s,i)=>`<article><span>${String(i+1).padStart(2,"0")} / ${(s.formats||[]).join(" · ")}</span><h3>${s.source_name}</h3><p>${state.lang==="en"?s.purpose_en||T[state.lang].sourcePurpose:s.purpose}</p><small>${s.coverage}</small><a href="${s.source_url}" target="_blank" rel="noreferrer">${T[state.lang].openSource}</a></article>`).join("");
  const raw=state.ministries.countries.find(x=>x.code===state.code);
  $("#ministry-source").innerHTML=raw?`<a class="ministry-source-card" href="${raw.source_url}" target="_blank" rel="noreferrer"><div><span>RAW / ${raw.code} / ${raw.year}</span><h3>${T[state.lang].ministryData}</h3><p>${raw.dimension} · ${raw.stage} · ${(raw.bytes/1024/1024).toLocaleString(loc(),{maximumFractionDigits:1})} MB</p></div><strong>${raw.available?T[state.lang].downloaded:T[state.lang].mappingReady} ↗</strong></a>`:"";
  $("#czech-local-link").innerHTML=state.code==="CZE"?`<div class="czech-view-heading"><span>${T[state.lang].czechViews}</span></div><div class="czech-view-grid"><a class="czech-local-card" href="/cesky-rozpocet.html?lang=${state.lang}"><div><span>CZ / NATIONAL</span><h3>${T[state.lang].czechBudgetTitle}</h3></div><b>${T[state.lang].czechBudgetCta}</b></a><a class="czech-local-card territorial" href="/cz/municipalities/?lang=${state.lang}"><div><span>CZ / LOCAL</span><h3>${T[state.lang].czechLocalTitle}</h3></div><b>${T[state.lang].czechLocalCta}</b></a></div>`:"";
}
const routeSlug=location.pathname.match(/^\/countries\/([^/]+)\/?$/i)?.[1]?.toLowerCase()||"";
const knownCountry=()=>Boolean(meta())&&(!routeSlug||Boolean(window.PSDCountryRoutes.codes[routeSlug])||/^[a-z]{3}$/.test(routeSlug));
function notFound(){
  const t=T[state.lang], requested=routeSlug||P.get("code")||state.code;
  document.documentElement.lang=state.lang;
  document.body.classList.add("country-not-found");
  document.title=`${t.notFound} — Public Spending Data`;
  document.querySelectorAll("[data-lang]").forEach(b=>b.classList.toggle("active",b.dataset.lang===state.lang));
  document.querySelector('meta[name="description"]')?.setAttribute("content",t.notFoundCopy);
  if(!$("#country-noindex"))document.head.insertAdjacentHTML("beforeend",'<meta id="country-noindex" name="robots" content="noindex,follow">');
  const rail=document.querySelector(".country-context-rail"); if(rail){rail.innerHTML="";rail.style.display="none"}
  document.querySelectorAll("main > section").forEach(section=>{if(section.id!=="country-not-found")section.hidden=true});
  let panel=$("#country-not-found");
  if(!panel){panel=document.createElement("section");panel.id="country-not-found";panel.className="country-section";document.querySelector("main").prepend(panel)}
  panel.innerHTML=`<div class="detail-heading"><div><span class="kicker">${t.notFoundRequested} · ${esc(requested)}</span><h2>${t.notFound}</h2></div><p>${t.notFoundCopy}</p></div><p class="country-not-found-actions"><a href="/?lang=${state.lang}#countries">${t.notFoundCta}</a></p>`;
}
// Open on the latest year of the file, or on the last one this country has.
function settleYear(){
  const {tier,years}=availability();
  if(state.yearPicked&&(tier==="full"||years.includes(state.year)))return;
  state.yearPicked=false;state.year=tier==="full"||!years.length?fiscal.latestYear(state.data):years.at(-1);
}
// A short series can end before the price base year. Its real view would be all dashes, so it is not offered.
function settleChartView(){
  const views=[...document.querySelectorAll("[data-chart-view]")], thin=!isFull();
  const usable=view=>!thin||view==="ratio"||["balance_pct_gdp","revenue_pct_gdp","expenditure_pct_gdp"].some(key=>(series()?.metrics[key]?.values||[]).some(point=>Number.isFinite(fiscalAmount(key,point.year,view))));
  views.forEach(button=>{button.hidden=!usable(button.dataset.chartView)});
  if(views.some(button=>button.hidden&&button.dataset.chartView===state.chartView))state.chartView="ratio";
  views.forEach(button=>{const on=button.dataset.chartView===state.chartView;button.classList.toggle("active",on);button.setAttribute("aria-pressed",on)});
}
function render(){if(!knownCountry()){notFound();return}settleYear();translate();settleChartView();header();snapshot();scopeProfile();charts();recoveryStory();specifics();sources();dispatchEvent(new CustomEvent("countryprofilechange",{detail:{code:state.code,lang:state.lang,year:state.year,currency:state.currency,availability:availability()}}))}
// country.html is a single static file authored as the Czech profile of Czechia, and
// the dataset that corrects it is eight megabytes. language-bootstrap.js therefore holds
// the first paint for this page (data-shell-pending) until the pass below has rebuilt the
// shell from the URL alone: without it /countries/ukraine?lang=en showed "Česko" under
// Czech labels for the whole request. The boot always releases the guard afterwards, so a
// slow or failed fetch still leaves a readable page with a working language toggle.
const shellKnown=()=>(!routeSlug||Boolean(window.PSDCountryRoutes.codes[routeSlug])||/^[a-z]{3}$/.test(routeSlug))&&Boolean(shellName());
function shell(){
  const t=T[state.lang];
  document.documentElement.lang=state.lang;
  document.querySelectorAll("[data-i18n]").forEach(node=>{if(t[node.dataset.i18n])node.textContent=t[node.dataset.i18n]});
  document.querySelectorAll("[data-lang]").forEach(b=>{const active=b.dataset.lang===state.lang;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active))});
  document.querySelectorAll("[data-currency]").forEach(b=>b.classList.toggle("active",b.dataset.currency===state.currency));
  const back=$("#back-link"); if(back) back.href=`/?lang=${state.lang}#countries`;
  // The chart headings and the % GDP unit are language-only. The currency beside GDP per
  // capita is not, so it stays blank until the country's own currency code arrives.
  document.querySelectorAll(".fiscal-unit-label").forEach(label=>label.textContent=fiscalUnit());
  [["balance-chart-title",t.balance],["revenue-chart-title",t.revenue],["expenditure-chart-title",t.expense]].forEach(([id,label])=>{$("#"+id).textContent=`${label} / ${fiscalUnit()}`});
  if(!state.data)$("#gdp-unit-label").textContent="";
  if(shellKnown()){identity();document.title=`${name()} — Public Spending Data`;links();return}
  // An unroutable slug resolves to no country at all; notFound() fills the page in once
  // the payload confirms it. Until then the hero stays empty rather than wrong.
  $("#country-code").textContent=""; $("#country-name").textContent=""; document.title=`${t.notFound} — Public Spending Data`;
}
function bindLanguage(){document.querySelectorAll("[data-lang]").forEach(b=>b.onclick=()=>{state.lang=window.PSDLanguage?.set(b.dataset.lang,{persist:true})||b.dataset.lang;if(state.data){if(knownCountry())history.replaceState(null,"",window.PSDCountryRoutes.href(state.code,state.lang,location.hash));render()}else{shell();if(document.body.classList.contains("data-error"))loadFailed()}})}
function init(){
  document.querySelectorAll("[data-currency]").forEach(b=>b.onclick=()=>{state.currency=b.dataset.currency;render()});
  $("#country-switch").onchange=e=>{state.code=e.target.value;state.currency="local";history.replaceState(null,"",window.PSDCountryRoutes.href(state.code,state.lang,location.hash));render()};
  $("#year-switch").onchange=e=>{state.year=+e.target.value;state.yearPicked=true;render()};
  document.querySelectorAll("[data-chart-view]").forEach(b=>b.onclick=()=>{state.chartView=b.dataset.chartView;document.querySelectorAll("[data-chart-view]").forEach(x=>{x.classList.toggle("active",x===b);x.setAttribute("aria-pressed",x===b)});charts()});
  render();
}
// A failed request says so. It must never look like a country without data.
function loadFailed(){
  const en=state.lang==="en";
  document.body.classList.add("data-error");
  let panel=$("#country-load-error");
  if(!panel){panel=document.createElement("section");panel.id="country-load-error";panel.className="country-load-error";panel.setAttribute("role","alert");$("#top").after(panel)}
  panel.innerHTML=`<p>${en?"The country data could not be loaded. Check your connection and try again.":"Data o zemi se nepodařilo načíst. Zkontrolujte připojení a zkuste to znovu."}</p><button type="button">${en?"Try again":"Načíst znovu"}</button>`;
  panel.querySelector("button").onclick=()=>location.reload();
}
const getJSON=url=>fetch(url).then(response=>{if(!response.ok)throw new Error(`${url} HTTP ${response.status}`);return response.json()});
bindLanguage();
try{shell()}catch(error){console.error(error)}finally{window.psdLanguageReady?.()}
Promise.all([
  getJSON("/data/countries/profiles/sovereign-benchmark.v2.json"),
  getJSON("/data/catalog.v1.json"),
  getJSON("/data/fx-eur-annual.v1.json"),
  getJSON("/data/ministry-budget-sources.v1.json")
]).then(([data,catalog,fx,ministries])=>{window.PSDCountryNames?.apply(data.countries);state.data=data;state.catalog=catalog;state.fx=fx;state.ministries=ministries;init()}).catch(error=>{console.error(error);loadFailed()});
