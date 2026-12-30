(() => {
  const root = document.querySelector("#ageing-bill-root");
  if (!root) return;

  const findingRoot = document.querySelector("#ageing-finding-root"), methodRoot = document.querySelector("#ageing-method-root");
  const params = new URLSearchParams(location.search);
  const FIRST_YEAR = 2025, LAST_YEAR = 2045, FIRST_AGE = 60, LAST_AGE = 75;
  // A shared link keeps the chosen year, age boundary and group; anything else opens the default.
  const fromLink = (key, low, high, fallback) => {
    const value = Number(params.get(key));
    return Number.isInteger(value) && value >= low && value <= high ? value : fallback;
  };
  const state = {
    code: (params.get("code") || "CZE").toUpperCase(),
    lang: document.documentElement.lang === "en" ? "en" : "cs",
    year: fromLink("year", FIRST_YEAR, LAST_YEAR, LAST_YEAR),
    threshold: fromLink("age", FIRST_AGE, LAST_AGE, 65),
    sex: ["male", "female"].includes(params.get("sex")) ? params.get("sex") : "total",
    tableOpen: false,
    data: null,
    detail: null,
    detailCache: new Map(),
  };
  const names = {
    CZE:["Česko","Czechia"], DEU:["Německo","Germany"], DNK:["Dánsko","Denmark"],
    FRA:["Francie","France"], GBR:["Spojené království","United Kingdom"], POL:["Polsko","Poland"],
    FIN:["Finsko","Finland"], ESP:["Španělsko","Spain"], NLD:["Nizozemsko","Netherlands"], NOR:["Norsko","Norway"], GRC:["Řecko","Greece"], BRA:["Brazílie","Brazil"], JPN:["Japonsko","Japan"],
    SWE:["Švédsko","Sweden"], CHE:["Švýcarsko","Switzerland"], UKR:["Ukrajina","Ukraine"], USA:["Spojené státy","United States"],
  };
  // Variant names and dates come from the file in English.
  const variantsEn = {
    "ČSÚ 2023–2100, střední varianta":"Czech Statistical Office projection 2023–2100, middle variant",
    "EUROPOP2023 baseline scenario":"Eurostat, EUROPOP2023 baseline scenario",
    "ONS 2024-based principal projection":"UK Office for National Statistics, 2024-based principal projection",
    "2023 National Population Projections, middle series":"US Census Bureau, 2023 National Population Projections, middle series",
  };
  // Compared by default; the chosen country is added when it is not one of them.
  const compared = ["JPN","ITA","GRC","ESP","FRA","AUT","SVK","CZE","DEU","HUN","POL","DNK","GBR","SWE","USA"];
  const shortNames = {GBR:["Británie","UK"], USA:["USA","USA"]};
  // English names that take an article in a sentence.
  const withArticle = new Set(["ARE","BHS","CAF","COD","COG","COM","DOM","FSM","GBR","GMB","MDV","MHL","NLD","PHL","PSE","SLB","USA"]);
  const variantsCs = {
    "UN World Population Prospects 2024, medium variant":"OSN, World Population Prospects 2024, střední varianta",
    "EUROPOP2023 baseline scenario":"Eurostat, EUROPOP2023, základní scénář",
    "ONS 2024-based principal projection":"Britský statistický úřad ONS, hlavní projekce z roku 2024",
    "2023 National Population Projections, middle series":"Úřad pro sčítání lidu USA, národní populační projekce 2023, střední řada",
  };
  const publishers = {
    "Český statistický úřad":["ČSÚ","Czech Statistical Office"], "Office for National Statistics":["ONS","ONS"], "U.S. Census Bureau":["Census Bureau","Census Bureau"],
    "United Nations, Population Division":["OSN","UN"],
  };
  const datesCs = {"1 July":"1. července", "1 January":"1. ledna", "mid-year":"polovina roku"};
  const copy = {
    cs: {
      projectionKicker:"Oficiální projekce", unKicker:"Projekce OSN", projectionTitle:"Populace podle věku, 2025–2045", projectionCopy:"Posuňte rok a uvidíte, kolik lidí kterého věku projekce čeká. Všechny změny se počítají od roku 2025.",
      totalPopulation:"Celková populace", populationChange:"Změna od roku 2025", workingAge:"Věk 20–64", olderPopulation:"Věk 65+", oldestPopulation:"Věk 80+", dependency:"65+ na 100 lidí 20–64", people:"osob", from2025:"od 2025", selectedYear:"Vybraný rok", indexTitle:"Které věkové skupiny rostou a které se zmenšují", indexCopy:"Čára nad nulou znamená víc lidí než v roce 2025, pod nulou méně.", indexUnit:"Změna od roku 2025 v %", total:"Celkem", age20:"20–64", age65:"65+", age80:"80+", composition:"Kolik ze 100 obyvatel patří do které věkové skupiny", everyone:"Obyvatel celkem", age0:"0–19", projectionVariant:"Varianta projekce",
      calculatorTitle:"Počítat od jiného věku", calculatorCopy:"Od kolika let je člověk „starší“, je věc volby. Posuňte věk a uvidíte, co to udělá s poměrem.", year:"Rok", boundary:"Za starší počítat od věku", boundaryHint:"Mění jen čísla v tomto panelu. Není to věk odchodu do důchodu.", group:"Koho počítat", all:"Všichni", men:"Muži", women:"Ženy", belowBoundary:"Věk 20 až", atBoundary:"Věk", andOlder:"a více", per100:"na 100 osob pod hranicí", peopleBelow:"Osob pod hranicí na jednu osobu nad ní", shareTotal:"Podíl na všech obyvatelích", noFiscal:"Toto není projekce zaměstnanosti, důchodů, zdravotních nákladů, daní ani veřejného dluhu. Výpočet jen sčítá lidi podle věku a pohlaví. Ne každý ve věku 20–64 let pracuje a část lidí nad 65 let pracuje dál.",
      comparisonTitle:"Lidé ve věku 65+ na 100 lidí ve věku 20–64", comparisonCopy:"Delší pruh znamená víc starších lidí na stejný počet lidí ve věku 20–64. Země mají různé projekce a data (1. ledna, nebo polovina roku), takže malé rozdíly v pořadí nic neznamenají.", rank:(name,place,count) => `${name}: ${place}. místo ze ${count} zemí, první má poměr nejvyšší.`, showAll:count => `Zobrazit všech ${count} zemí`, comparisonSource:(un,other) => `OSN, World Population Prospects 2024, střední varianta (${un} zemí); hlavní varianta statistického úřadu nebo Eurostatu (${other} zemí)`, source:"Zdroj", inYear:"v\u00a0roce", per100Label:"lidí ve věku 20–64", older65:"ve věku 65+", dotsUp:"Jedna tečka je jeden člověk na 100 lidí ve věku 20–64, zaokrouhleno. Červené tečky jsou přírůstek od roku 2025.", dotsDown:"Jedna tečka je jeden člověk na 100 lidí ve věku 20–64, zaokrouhleno. Prázdné tečky jsou úbytek od roku 2025.", dotsSame:"Jedna tečka je jeden člověk na 100 lidí ve věku 20–64, zaokrouhleno.", projected:"I rok 2025 je hodnota z projekce, ne sčítání.", country:"Země", change:"Populace vs. 2025", workingChange:"20–64 vs. 2025", share65:"Podíl 65+", share80:"Podíl 80+", ratio:"65+ / 100 lidí 20–64",
      methodTitle:"Zdroje a metodika", methodCopy:"Kde máme projekci statistického úřadu země nebo Eurostatu, používáme její hlavní variantu. Pro ostatní země bereme střední variantu projekce OSN.", referenceDate:"Referenční datum", rows:"řádků", openSource:"Otevřít zdroj", download:"Stáhnout věk × pohlaví × rok", commonMethod:"Jak čísla počítáme", oneVariant:"Ukazujeme jen tuto jednu variantu. Ostatní varianty zdroje, které ukazují, jak je výhled nejistý, zde nejsou.", methodList:["Věk 20–64 zde nazýváme produktivním věkem, 65+ staršími lidmi. Stejné hranice platí pro všechny země a roky. Nejsou to věky odchodu do důchodu.","Poměr = lidé ve věku 65+ ÷ lidé ve věku 20–64 × 100 (index závislosti seniorů). Počet lidí v produktivním věku na jednoho staršího je totéž obráceně: 100 ÷ poměr. Mnoho publikací používá věk 15–64, jejich poměr proto vychází nižší.","Produktivní věk neznamená, že člověk pracuje. Patří sem i studenti a lidé bez práce, a část lidí nad 65 let pracuje.","Jde o počty z projekce obyvatel, ne o předpověď důchodů, práce, nákladů na zdraví, daní ani dluhu."], methodBody:"Každou skupinu sčítáme z jednotlivých let věku. Srovnáváme roky 2025–2045, které mají všechny země. Nejvyšší skupina je 100 let a víc.", loading:"Načítám detailní věková data…", error:"Projekční data se nepodařilo načíst.",
    },
    en: {
      projectionKicker:"Official projection", unKicker:"UN projection", projectionTitle:"Population by age, 2025–2045", projectionCopy:"Move the year to see how many people of each age the projection expects. Every change is counted from 2025.",
      totalPopulation:"Total population", populationChange:"Change since 2025", workingAge:"Ages 20–64", olderPopulation:"Ages 65+", oldestPopulation:"Ages 80+", dependency:"People 65+ per 100 aged 20–64", people:"people", from2025:"since 2025", selectedYear:"Selected year", indexTitle:"Which age groups grow and which shrink", indexCopy:"A line above zero means more people than in 2025, below zero fewer.", indexUnit:"Change since 2025 in %", total:"Total", age20:"20–64", age65:"65+", age80:"80+", composition:"How many of every 100 people are in each age group", everyone:"All people", age0:"0–19", projectionVariant:"Projection variant",
      calculatorTitle:"Count from a different age", calculatorCopy:"Who counts as older is a choice. Move the age to see what it does to the ratio.", year:"Year", boundary:"Count as older from age", boundaryHint:"Changes only the numbers in this box. It is not a retirement age.", group:"Who to count", all:"Everyone", men:"Men", women:"Women", belowBoundary:"Ages 20 to", atBoundary:"Ages", andOlder:"and over", per100:"per 100 people below the boundary", peopleBelow:"People below the boundary per one person above it", shareTotal:"Share of all people", noFiscal:"This is not a forecast of employment, pensions, healthcare costs, taxes or public debt. The calculation only adds up people by age and sex. Not everyone aged 20–64 works, and some people over 65 do.",
      comparisonTitle:"People aged 65+ per 100 aged 20–64", comparisonCopy:"A longer bar means more older people for the same number aged 20–64. Countries use different projections and dates (1 January or mid-year), so small gaps in the order mean little.", rank:(name,place,count) => `${name}: number ${place} of ${count} countries. Number 1 has the highest ratio.`, showAll:count => `Show all ${count} countries`, comparisonSource:(un,other) => `UN World Population Prospects 2024, medium variant (${un} countries); main variant of the statistics office or Eurostat (${other} countries)`, source:"Source", inYear:"in", per100Label:"people aged 20–64", older65:"aged 65+", dotsUp:"One dot is one person per 100 aged 20–64, rounded. Red dots are the increase since 2025.", dotsDown:"One dot is one person per 100 aged 20–64, rounded. Hollow dots are the decrease since 2025.", dotsSame:"One dot is one person per 100 aged 20–64, rounded.", projected:"2025 is a projected year too, not a count.", country:"Country", change:"Population vs 2025", workingChange:"20–64 vs 2025", share65:"Share aged 65+", share80:"Share aged 80+", ratio:"65+ / 100 aged 20–64",
      methodTitle:"Sources and method", methodCopy:"Where we have a projection from the national statistics office or Eurostat, we use its main variant. For other countries we use the UN medium variant.", referenceDate:"Reference date", rows:"rows", openSource:"Open source", download:"Download age × sex × year", commonMethod:"How the numbers are made", oneVariant:"We show only this one variant. The source's other variants, which show how uncertain the outlook is, are not included here.", methodList:["Ages 20–64 are called working age here and 65+ older people. The same limits apply to every country and year. They are not retirement ages.","Ratio = people aged 65+ ÷ people aged 20–64 × 100 (the old-age dependency ratio). People of working age per older person is the same ratio turned over: 100 ÷ ratio. Many publications use ages 15–64, so their ratio comes out lower.","Working age does not mean working. Students and people without a job are included, and some people over 65 work.","These are numbers of people from a population projection, not a forecast of pensions, jobs, health costs, taxes or debt."], methodBody:"Every group is added up from single years of age. We compare 2025–2045, which every country has. The top group is 100 and over.", loading:"Loading detailed age data…", error:"Projection data could not be loaded.",
    },
  };

  const t = () => copy[state.lang];
  const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const locale = () => state.lang === "en" ? "en-GB" : "cs-CZ";
  const integer = value => Number(value).toLocaleString(locale(), {maximumFractionDigits:0});
  const decimal = (value, digits = 1) => Number(value).toLocaleString(locale(), {minimumFractionDigits:digits, maximumFractionDigits:digits});
  const pct = (from, to) => from ? (to / from - 1) * 100 : 0;
  const signed = value => `${value > 0 ? "+" : ""}${decimal(value)} %`.replace(/^-/, "−");
  const classFor = value => value > 0 ? "aging-positive" : value < 0 ? "aging-negative" : "";
  const countryName = code => names[code]?.[state.lang === "en" ? 1 : 0] || window.PSDCountryNames?.name(code, state.lang) || code;
  const variant = country => (state.lang === "cs" ? variantsCs : variantsEn)[country.projection] || country.projection;
  const publisher = country => publishers[country.source.publisher]?.[state.lang === "en" ? 1 : 0] || country.source.publisher;
  const referenceDate = country => state.lang === "cs" && datesCs[country.reference_date] || country.reference_date;
  const fromUn = country => country.coverage.startsWith("un_");
  const profile = () => state.data?.countries[state.code];
  const rowFor = (country, year) => country?.years.find(row => row.year === year);
  const older = row => row.age_65_79 + row.age_80_plus;

  const ratio = row => row.old_age_dependency_per_100_working_age;

  function syncUrl() {
    const url = new URL(location.href);
    for (const [key, value, standard] of [["year", state.year, LAST_YEAR], ["age", state.threshold, 65], ["sex", state.sex, "total"]]) {
      if (value === standard) url.searchParams.delete(key); else url.searchParams.set(key, value);
    }
    history.replaceState(history.state, "", url);
  }

  const inSentence = code => `${state.lang === "en" && withArticle.has(code) ? "the " : ""}${countryName(code)}`;
  // People aged 20–64 for each person aged 65+: the same ratio, turned over.
  function findingText(before, after) {
    const now = decimal(100 / before), then = decimal(100 / after), later = state.year !== FIRST_YEAR;
    if (state.lang === "cs") {
      return `${countryName(state.code)}: v\u00a0roce ${FIRST_YEAR} připadalo ${now} člověka v\u00a0produktivním věku (20–64 let) na každého člověka ve věku 65+.${later ? ` V\u00a0roce ${state.year} to podle projekce bude ${now === then ? "zhruba stejně" : then}.` : ""}`;
    }
    const subject = state.code === "PSE" ? "they are" : "it is";
    return `In ${FIRST_YEAR}, ${inSentence(state.code)} had ${now} people of working age (20–64) for each person aged 65+.${later ? ` By ${state.year} ${subject} projected to have ${now === then ? "about the same" : then}.` : ""}`;
  }
  function findingWhy(now, then) {
    const later = state.year !== FIRST_YEAR;
    return state.lang === "cs"
      ? `Jinak řečeno, lidí ve věku 65+ na 100 lidí ve věku 20–64 let: ${now} v\u00a0roce ${FIRST_YEAR}${later ? `, podle projekce ${then} v\u00a0roce ${state.year}` : ""}. Záleží na tom proto, že většina pracujících je z\u00a0první skupiny a většina starobních důchodů jde druhé.`
      : `Put another way: for every 100 people aged 20–64 there were ${now} aged 65+ in ${FIRST_YEAR}${later ? `, and ${then} are projected for ${state.year}` : ""}. This matters because most people in work are in the first group and most old-age pensions go to the second.`;
  }

  // Age ranges never break at the dash.
  const unbroken = text => esc(text).replace(/20–64|65\+/g, '<span class="aging-range">$&</span>');

  // One dot is one person per 100 people aged 20–64.
  function dots(count, base = count) {
    return Array.from({length:Math.max(count, base)}, (_, index) => `<i class="${index >= count ? "gone" : index >= base ? "more" : ""}"></i>`).join("");
  }
  function updateFinding() {
    const country = profile(), before = ratio(rowFor(country, FIRST_YEAR)), after = ratio(rowFor(country, state.year));
    const now = Math.round(before), then = Math.round(after);
    findingRoot.querySelector("h2").innerHTML = unbroken(findingText(before, after));
    findingRoot.querySelector("[data-finding-why]").innerHTML = unbroken(findingWhy(now, then));
    findingRoot.querySelector("[data-finding-value]").textContent = decimal(after);
    findingRoot.querySelector("[data-finding-year]").textContent = state.year;
    findingRoot.querySelector("[data-finding-dots]").innerHTML = dots(then, now);
    findingRoot.querySelector("[data-finding-note]").textContent = `${then > now ? t().dotsUp : then < now ? t().dotsDown : t().dotsSame} ${t().projected}`;
  }
  function renderFinding(country) {
    if (!findingRoot) return;
    const before = ratio(rowFor(country, FIRST_YEAR));
    findingRoot.innerHTML = `<div class="aging-finding-text"><h2 aria-live="polite"></h2><p class="aging-finding-why" data-finding-why></p>
        <div class="aging-year"><label for="aging-finding-year"><span>${t().year}</span></label><small>${FIRST_YEAR}</small><input id="aging-finding-year" type="range" min="${FIRST_YEAR}" max="${LAST_YEAR}" step="1" value="${state.year}"><small>${LAST_YEAR}</small></div></div>
      <div class="aging-dots">
        <figure><figcaption><b>100</b> ${unbroken(t().per100Label)}</figcaption><div class="aging-dot-grid working" aria-hidden="true">${dots(100)}</div></figure>
        <figure><figcaption><b>${decimal(before)}</b> ${t().older65} ${t().inYear} ${FIRST_YEAR}</figcaption><div class="aging-dot-grid" aria-hidden="true">${dots(Math.round(before))}</div></figure>
        <figure><figcaption><b data-finding-value></b> ${t().older65} ${t().inYear} <span data-finding-year></span></figcaption><div class="aging-dot-grid" data-finding-dots aria-hidden="true"></div></figure>
      </div>
      <p class="aging-finding-note"><span data-finding-note></span> ${t().source}: ${esc(variant(country))}. <a href="#method">${t().methodTitle}</a></p>`;
    updateFinding();
  }

  function drawIndex(country) {
    const host = root.querySelector("[data-aging-index]"), base = country.years[0], selectedYear = state.year;
    if (!host) return;
    const series = [["total", t().total, "#171918", row => row.total], ["working", t().age20, "#2d6c57", row => row.age_20_64], ["older", t().age65, "#3d5d86", older], ["oldest", t().age80, "#9a574b", row => row.age_80_plus]];
    window.PSDPlotReady.then(renderer => {
      if (!host.isConnected) return;
      renderer.render(host, {type:"line", rows:country.years.map(row => ({label:row.year, ...Object.fromEntries(series.map(([key,,,value]) => [key, pct(value(base), value(row))]))})), fields:series.map(([key,label,color]) => ({key, label, color, format:signed})), title:t().indexTitle, unit:t().indexUnit, locale:locale(), height:360, endLabels:true, selectedLabel:selectedYear});
    }).catch(error => { if (host.isConnected) host.textContent = `Chart error: ${error.message}`; });
  }

  function composition(country) {
    const years = [2025,2030,2035,2040,2045];
    return `<div class="aging-composition-legend"><span class="young"><i></i>${t().age0}</span><span class="working"><i></i>${t().age20}</span><span class="older"><i></i>${t().age65.replace("+", "–79")}</span><span class="oldest"><i></i>${t().age80}</span></div><div class="aging-composition"><p class="aging-composition-head">${t().everyone}</p>${years.map(year => {
      const row = rowFor(country, year);
      const part = (key, share) => `<i class="${key}${share < 14 ? " slim" : ""}" style="width:${share}%">${share < 4 ? "" : Math.round(share)}</i>`;
      return `<div class="aging-composition-row"><b>${year}</b><div class="aging-stack">${part("young", row.shares_pct.age_0_19)}${part("working", row.shares_pct.age_20_64)}${part("older", row.shares_pct.age_65_79)}${part("oldest", row.shares_pct.age_80_plus)}</div><strong>${integer(row.total)}</strong></div>`;
    }).join("")}</div>`;
  }

  function detailStats(threshold = state.threshold) {
    if (!state.detail) return null;
    const valueIndex = {male:3,female:4,total:5}[state.sex];
    const rows = state.detail.rows.filter(row => row[0] === state.year);
    const sum = predicate => rows.filter(predicate).reduce((total,row) => total + row[valueIndex], 0);
    const working = sum(row => row[1] >= 20 && row[1] < threshold);
    const above = sum(row => row[1] >= threshold);
    const total = sum(() => true);
    return {working,above,total,per100:working ? above / working * 100 : 0, inverse:above ? working / above : 0, share:total ? above / total * 100 : 0};
  }

  function updateCalculator() {
    const stats = detailStats();
    const outputYear = document.querySelector("#aging-year-output"), outputBoundary = document.querySelector("#aging-boundary-output");
    if (outputYear) outputYear.textContent = state.year;
    if (outputBoundary) outputBoundary.textContent = `${state.threshold}+`;
    if (!stats) return;
    const young = `20–${state.threshold - 1}`, old = `${state.threshold}+`, cs = state.lang === "cs";
    const each = value => value.above ? decimal(value.inverse) : "—";
    const [one, many] = {total:cs ? ["každého člověka", "člověka"] : ["person", "people"], male:cs ? ["každého muže", "muže"] : ["man", "men"], female:cs ? ["každou ženu", "ženy"] : ["woman", "women"]}[state.sex];
    const result = cs
      ? `${countryName(state.code)}, rok ${state.year}: na ${one} ve věku ${old} připadá podle projekce ${each(stats)} ${many} ve věku ${young} let.`
      : `${state.year}: ${inSentence(state.code)} ${state.code === "PSE" ? "are" : "is"} projected to have ${each(stats)} ${many} aged ${young} for each ${one} aged ${old}.`;
    const compare = state.threshold === 65 ? (cs ? "Posuňte věk a uvidíte, jak se to změní." : "Move the age to see how this changes.") : (cs ? `Při počítání od 65 let by to bylo ${each(detailStats(65))}.` : `Counting from 65, it would be ${each(detailStats(65))}.`);
    const ages = value => cs ? `Věk ${value}` : `Ages ${value}`;
    document.querySelector("#aging-calculator-results").innerHTML = `<p class="aging-result">${esc(result)} <em>${esc(compare)}</em></p><article><span>${ages(young)}</span><strong>${integer(stats.working)}</strong><small>${t().people} · ${state.year}</small></article><article><span>${ages(old)}</span><strong>${integer(stats.above)}</strong><small>${t().people} · ${state.year}</small></article><article><span>${cs ? `Věk ${old} na 100 lidí ve věku ${young}` : `Ages ${old} per 100 aged ${young}`}</span><strong>${decimal(stats.per100)}</strong><small>${integer(stats.above)} ÷ ${integer(stats.working)} × 100</small></article><article><span>${t().shareTotal}</span><strong>${decimal(stats.share)} %</strong><small>${ages(old)}</small></article><p class="aging-disclaimer">${t().noFiscal}</p>`;
  }

  function ranking() {
    return Object.entries(state.data.countries).map(([code,country]) => ({code, country, base:rowFor(country, FIRST_YEAR), selected:rowFor(country, state.year), dependency:ratio(rowFor(country, state.year))})).sort((a,b) => b.dependency - a.dependency);
  }
  function updateComparison() {
    const rows = ranking(), place = rows.findIndex(item => item.code === state.code) + 1;
    root.querySelector("[data-comparison-year]").textContent = state.year;
    root.querySelector("[data-comparison-rank]").textContent = t().rank(countryName(state.code), place, rows.length);
    root.querySelector(".aging-table tbody").innerHTML = rows.map((item,index) => {
      const change = pct(item.base.total,item.selected.total), working = pct(item.base.age_20_64,item.selected.age_20_64);
      return `<tr class="${item.code === state.code ? "selected" : ""}"><td><span class="rank">${index+1}</span><button type="button" data-aging-country="${item.code}">${esc(countryName(item.code))}</button><small>${esc(publisher(item.country))}</small></td><td><strong>${decimal(item.dependency)}</strong></td><td>${decimal(older(item.selected) / item.selected.total * 100)} %</td><td>${decimal(item.selected.shares_pct.age_80_plus)} %</td><td class="${classFor(change)}">${signed(change)}</td><td class="${classFor(working)}">${signed(working)}</td></tr>`;
    }).join("");
    const host = root.querySelector("[data-aging-comparison]"), shown = rows.filter(item => item.code === state.code || compared.includes(item.code));
    window.PSDPlotReady.then(renderer => {
      if (!host.isConnected) return;
      renderer.render(host, {type:"bar", rows:shown.map(item => ({label:shortNames[item.code]?.[state.lang === "en" ? 1 : 0] || countryName(item.code), value:item.dependency, selected:item.code === state.code})), fields:[{key:"value", label:t().comparisonTitle, color:"#b9b4a6", format:value => decimal(value)}], rowColor:row => row.selected ? "#c93237" : undefined, valueLabels:true, title:`${t().comparisonTitle}, ${state.year}`, unit:t().comparisonTitle, locale:locale(), height:shown.length * 34 + 90});
    }).catch(error => { if (host.isConnected) host.textContent = `Chart error: ${error.message}`; });
  }

  function updateKpis() {
    const country = profile(), base = rowFor(country, FIRST_YEAR), selected = rowFor(country, state.year);
    root.querySelector(".aging-kpis").innerHTML = [[t().totalPopulation, row => row.total], [t().workingAge, row => row.age_20_64], [t().olderPopulation, older], [t().oldestPopulation, row => row.age_80_plus]].map(([label,value]) => {
      const change = pct(value(base), value(selected));
      return `<article><span>${label}</span><strong>${integer(value(selected))}</strong><small class="${classFor(change)}">${signed(change)} ${t().from2025}</small></article>`;
    }).join("");
  }

  function render() {
    const country = profile();
    if (!country) return;
    const countries = Object.values(state.data.countries), un = countries.filter(fromUn).length;
    const sourceLine = `<p class="aging-source-line">${t().source}: ${esc(variant(country))} · ${t().referenceDate}: ${esc(referenceDate(country))}</p>`;
    renderFinding(country);
    root.innerHTML = `<section class="aging-section" id="comparison"><div class="aging-heading"><h2>${t().comparisonTitle}, <span data-comparison-year></span></h2><p><span data-comparison-rank></span> ${t().comparisonCopy}</p></div>
        <article class="aging-timeline" data-psd-chart="ageing-old-age-ratio-countries"><div data-aging-comparison></div><p class="aging-source-line">${t().source}: ${t().comparisonSource(un, countries.length - un)}</p></article>
        <details class="aging-all" ${state.tableOpen ? "open" : ""}><summary>${t().showAll(countries.length)}</summary><div class="aging-table-wrap" tabindex="0" role="region" aria-label="${esc(t().comparisonTitle)}"><table class="aging-table"><thead><tr><th>${t().country}</th><th>${t().ratio}</th><th>${t().share65}</th><th>${t().share80}</th><th>${t().change}</th><th>${t().workingChange}</th></tr></thead><tbody></tbody></table></div></details></section>
      <section class="aging-section" id="projection"><div class="aging-heading"><div><span class="kicker">${fromUn(country) ? t().unKicker : t().projectionKicker}</span><h2>${t().projectionTitle}</h2></div><p>${t().projectionCopy}</p></div>
        <div class="aging-year aging-year-bar"><label for="aging-year"><span>${t().selectedYear}</span><output id="aging-year-output" for="aging-year">${state.year}</output></label><small>${FIRST_YEAR}</small><input id="aging-year" type="range" min="${FIRST_YEAR}" max="${LAST_YEAR}" step="1" value="${state.year}"><small>${LAST_YEAR}</small></div>
        <div class="aging-kpis"></div>
        <article class="aging-timeline" data-psd-chart="ageing-population-by-age"><h3>${t().indexTitle}</h3><p class="aging-chart-line">${t().indexCopy}</p><div data-aging-index></div><h3>${t().composition}</h3>${composition(country)}${sourceLine}</article>
        <div class="aging-calculator" id="calculator"><div class="aging-controls"><h3>${t().calculatorTitle}</h3><p>${t().calculatorCopy}</p><div class="aging-control"><label for="aging-boundary"><span>${t().boundary}</span><output id="aging-boundary-output" for="aging-boundary">${state.threshold}+</output></label><input id="aging-boundary" type="range" min="${FIRST_AGE}" max="${LAST_AGE}" step="1" value="${state.threshold}"><small>${t().boundaryHint}</small></div><div class="aging-control"><label for="aging-sex"><span>${t().group}</span></label><select id="aging-sex"><option value="total" ${state.sex === "total" ? "selected" : ""}>${t().all}</option><option value="male" ${state.sex === "male" ? "selected" : ""}>${t().men}</option><option value="female" ${state.sex === "female" ? "selected" : ""}>${t().women}</option></select></div></div><div class="aging-calculator-results" id="aging-calculator-results"><p class="aging-disclaimer">${t().loading}</p></div></div></section>`;
    if (methodRoot) methodRoot.innerHTML = `<section class="aging-section" id="method"><div class="aging-heading"><h2>${t().methodTitle}</h2><p>${t().methodCopy}</p></div><div class="aging-method-grid"><article class="aging-source-card"><span>${t().projectionVariant}</span><h3>${esc(variant(country))}</h3><p>${esc(country.source.publisher)} · ${esc(country.source.dataset)}</p><p>${t().oneVariant}</p><p>${esc(country.source.location || country.coverage)} · ${t().referenceDate}: ${esc(referenceDate(country))} · ${esc(country.source.period)}</p><div><a href="${esc(country.source.url)}" target="_blank" rel="noreferrer">${t().openSource} ↗</a><a href="../../${esc(country.detail)}">${t().download} ↗</a><small>${integer(country.detail_row_count)} ${t().rows}</small></div></article><article class="aging-source-card"><h3>${t().commonMethod}</h3><ul>${t().methodList.map(item => `<li>${item}</li>`).join("")}<li>${t().methodBody}</li></ul></article></div></section>`;
    updateKpis();
    updateComparison();
    drawIndex(country);
    registerData(country);
    bind();
    updateCalculator();
  }

  // Table, CSV, picture and citation under both charts.
  function registerData(country) {
    // psd-chart.js is a later deferred script; it is ready by DOMContentLoaded.
    if (!window.PSDChart) { document.addEventListener("DOMContentLoaded", () => window.PSDChart && registerData(state.data.countries[state.code]), {once:true}); return; }
    const en = state.lang === "en", number = (key, label) => ({key, label, numeric:true}), text = (key, label) => ({key, label});
    const counts = [number("total", t().total), number("working", t().workingAge), number("older", t().olderPopulation), number("oldest", t().oldestPopulation)];
    const count = row => ({year:row.year, total:row.total, working:row.age_20_64, older:older(row), oldest:row.age_80_plus});
    const round = value => Math.round(value * 100) / 100;
    const common = {embeddable:false, exports:["csv", "png"]}, definition = t().methodList[1], caveat = t().comparisonCopy, excludes = t().oneVariant;
    window.PSDChart.register({...common, el:root.querySelector("#comparison .aging-timeline"), slug:"ageing-old-age-ratio-countries", title:() => `${t().comparisonTitle}, ${state.year}`,
      rows:() => ranking().map(item => ({country:countryName(item.code), code:item.code, ratio:round(item.dependency), each:round(100 / item.dependency), ...count(item.selected), projection:variant(item.country), date:referenceDate(item.country)})),
      columns:[text("country", t().country), text("code", "ISO3"), number("year", t().year), number("ratio", t().comparisonTitle), number("each", en ? "People aged 20–64 per person aged 65+" : "Lidé ve věku 20–64 na jednoho člověka 65+"), ...counts, text("projection", t().projectionVariant), text("date", t().referenceDate)],
      source:{name:en ? "UN, Eurostat and national statistics offices" : "OSN, Eurostat a národní statistické úřady", table:en ? "Named in every row" : "Uvedeno v každém řádku", vintage:"projection", definition, caveat, excludes}});
    window.PSDChart.register({...common, el:root.querySelector("#projection .aging-timeline"), slug:"ageing-population-by-age", title:`${countryName(state.code)} · ${t().projectionTitle}`,
      rows:() => country.years.map(count), columns:[number("year", t().year), ...counts],
      source:{name:country.source.publisher, url:country.source.url, table:country.source.dataset, vintage:"projection", definition:variant(country), caveat:`${t().referenceDate}: ${referenceDate(country)}`, excludes}});
  }

  // Both year sliders drive the whole page. Charts and the table follow when the handle is released.
  function setYear(value, settled) {
    state.year = Number(value);
    for (const slider of document.querySelectorAll("#aging-year, #aging-finding-year")) if (slider.value !== String(value)) slider.value = value;
    if (findingRoot) updateFinding();
    updateKpis();
    updateCalculator();
    if (!settled) return;
    updateComparison();
    drawIndex(profile());
    syncUrl();
  }

  function bind() {
    for (const slider of document.querySelectorAll("#aging-year, #aging-finding-year")) {
      slider.addEventListener("input", () => setYear(slider.value, false));
      slider.addEventListener("change", () => setYear(slider.value, true));
    }
    const boundary = document.querySelector("#aging-boundary"), sex = document.querySelector("#aging-sex");
    boundary.addEventListener("input", () => { state.threshold = Number(boundary.value); updateCalculator(); });
    boundary.addEventListener("change", syncUrl);
    sex.addEventListener("change", () => { state.sex = sex.value; updateCalculator(); syncUrl(); });
    const all = root.querySelector(".aging-all");
    all.addEventListener("toggle", () => { state.tableOpen = all.open; });
    all.addEventListener("click", event => { const button = event.target.closest("[data-aging-country]"); if (button) chooseCountry(button.dataset.agingCountry); });
  }

  async function loadDetail() {
    const code = state.code;
    const country = profile();
    if (!country) return;
    if (!state.detailCache.has(code)) {
      const response = await fetch(`../../${country.detail}`);
      if (!response.ok) throw new Error(response.status);
      state.detailCache.set(code, await response.json());
    }
    if (code !== state.code) return;
    state.detail = state.detailCache.get(code);
    updateCalculator();
  }

  function chooseCountry(code) {
    if (!state.data?.countries[code]) return;
    state.code = code; state.detail = null;
    const selector = document.querySelector("#deep-dive-country");
    if (selector) selector.value = code;
    const url = new URL(location.href); url.searchParams.set("code", code); url.searchParams.set("lang", state.lang); history.replaceState({}, "", url);
    const title = document.querySelector("#deep-dive-country-name"), link = document.querySelector("#deep-dive-country-profile");
    if (title) title.textContent = countryName(code); if (link) link.href = window.PSDCountryRoutes.href(code,state.lang);
    render(); loadDetail().catch(showError);
    dispatchEvent(new CustomEvent("countryprofilechange", {detail:{code:state.code,lang:state.lang}}));
  }

  function showError(error) {
    console.error("Ageing projection", error);
    const target = document.querySelector("#aging-calculator-results");
    if (target) target.innerHTML = `<p class="aging-disclaimer">${t().error}</p>`;
    else (findingRoot || root).innerHTML = `<p class="aging-loading">${t().error}</p>`;
  }

  // The section bar sticks right below the page header, whose height depends on how its menu wraps.
  const rail = document.querySelector(".aging-page .deep-topic-rail");
  function measureHeader() {
    const header = document.querySelector("psd-site-header header");
    if (header) document.documentElement.style.setProperty("--aging-header", `${Math.round(header.getBoundingClientRect().height)}px`);
  }
  measureHeader();
  addEventListener("load", measureHeader);
  addEventListener("resize", measureHeader);
  // One country picker at a time: the copy in the section bar shows once the first one is off screen.
  const picker = document.querySelector(".aging-country-pick");
  if (picker && rail && "IntersectionObserver" in window) new IntersectionObserver(([entry]) => rail.classList.toggle("aging-picker-in-view", entry.isIntersecting), {rootMargin:"-72px 0px 0px 0px"}).observe(picker);

  addEventListener("countryprofilechange", event => {
    state.lang = event.detail.lang === "en" ? "en" : "cs";
    if (event.detail.code !== state.code) chooseCountry(event.detail.code);
  });
  fetch("../../data/countries/profiles/country-demography.v2.json").then(response => {
    if (!response.ok) throw new Error(response.status);
    return response.json();
  }).then(data => {
    state.data = data;
    // The page filter starts with the countries that have a pension profile; the projections
    // cover many more, so it is filled again from the file.
    const wanted = (params.get("code") || "").toUpperCase(), selector = document.querySelector("#deep-dive-country");
    if (selector) selector.replaceChildren(...Object.keys(data.countries).map(code => [code, countryName(code)]).sort((a, b) => a[1].localeCompare(b[1], locale())).map(([code, label]) => new Option(label, code)));
    if (data.countries[wanted]) chooseCountry(wanted);
    else {
      if (!data.countries[state.code]) state.code = "CZE";
      if (selector) selector.value = state.code;
      render(); loadDetail().catch(showError);
    }
    if (["#comparison", "#projection", "#calculator", "#method"].includes(location.hash)) document.querySelector(location.hash)?.scrollIntoView();
  }).catch(showError);
})();
