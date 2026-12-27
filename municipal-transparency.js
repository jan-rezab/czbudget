(() => {
  const assetRoot = document.currentScript?.src ? new URL(".", document.currentScript.src).href : "../";
  const root = document.querySelector("#transparency-atlas");
  if (!root) return;
  let registry;
  let geometry;
  const state = { mode:"readiness", sortKey:"index", sortDirection:"desc" };
  const featureKeys = ["enacted","revised","execution","actual","function","economic","api"];
  const copy = {
    en: {
      mode:"Coverage layer", readiness:"PSD composite source readiness", national:"OBS central-government score", municipal:"Municipal item-level lifecycle",
      features:{enacted:"Municipal approved budget",revised:"Municipal revised budget",execution:"Municipal in-year execution",actual:"Municipal final accounts",function:"Municipal functional classification",economic:"Municipal economic classification",api:"Municipal API / bulk data"},
      universe:"states represented · 100% geographic coverage", scored:"countries with a verified score component", complete:"central + municipal evidence", provisional:"scores awaiting municipal review", assessed:"central budgets assessed by OBS", researched:"municipal systems researched", sufficient:"publish enough for informed debate", full:"full municipal lifecycles", scant:"scant or no central-budget information", decentralized:"without one national municipal layer",
      excellent:"Excellent · 81–100", strong:"Strong · 61–80", partial:"Partial · 41–60", weak:"Weak · 21–40", veryWeak:"Very weak · 0–20",
      extensive:"Extensive information · 81–100", substantial:"Substantial · 61–80", limited:"Limited · 41–60", minimal:"Minimal · 21–40", scantBand:"Scant or none · 0–20",
      fullLifecycle:"Full municipal lifecycle", budgetAccounts:"Approved budget + final accounts", accountsOnly:"Final accounts / execution only", decentralizedBand:"No single national item-level layer found",
      available:"Available in researched national layer", unavailable:"Not in researched national layer", verify:"Needs verification", notResearched:"Not researched / no verified score",
      caveat:"The PSD composite source readiness combines the OBS central-government score with up to 20 points for verified municipal depth. Missing municipal research adds no bonus and remains provisional. Dark gray means not researched or not scored—never “publishes nothing.” The tan colour is the middle band.",
      bestTitle:"Governments publishing sufficient central-budget information", worstTitle:"Scant or no central-budget information", municipalTitle:"Municipal item-level findings", tableTitle:"All 195 states · evidence and scoring matrix",
      country:"Country", psdScore:"PSD composite source readiness", obsScore:"OBS central-government score", municipalColumn:"Municipal layer", loadColumn:"PSD country profile", loadedProfile:"Loaded", crawlStarted:"Crawl started", notLoaded:"Not loaded", stages:["Approved","Revised","In-year","Final","Function","Economic","API / bulk"], outside:"Outside the 195-state universe",
      source:"Official municipal source ↗", status:{loaded:"Loaded",loaded_partial:"Partly loaded",upgrading:"Detail upgrade running",crawling:"Crawl started",candidate:"Recommended next",assessed:"Assessed"},
      sources:"Research sources", nationalNote:"OBS 2023 covers 125 countries and central government only. A country profile can contain just national totals.", municipalNote:"Municipal score weights: approved 20, revised 15, in-year 15, final 20, function 10, economic 10, API/bulk 10. PSD adds 20% of that municipal score to OBS, capped at 100.",
      scoreWhy:"Why this score", obs:"OBS central government", municipalCapability:"municipal capability", municipalBonus:"municipal bonus", noObs:"OBS did not assess this country", noMunicipal:"municipal layer not yet researched", completeEvidence:"central and municipal evidence", nationalOnly:"central evidence; municipal review pending", municipalOnly:"municipal evidence; no OBS score", noEvidence:"no verified score component", provisionalNote:"† The index is the OBS central-government score alone: the municipal layer has not been researched, so it adds no bonus. A dash in the score column means no OBS survey exists, not that a government publishes nothing."
    },
    cs: {
      mode:"Vrstva pokrytí", readiness:"Složené hodnocení dostupnosti zdrojů PSD", national:"Skóre OBS pro centrální vládu", municipal:"Položkový životní cyklus obcí",
      features:{enacted:"Schválený obecní rozpočet",revised:"Upravený obecní rozpočet",execution:"Průběžné plnění obcí",actual:"Závěrečné účty obcí",function:"Funkční členění obcí",economic:"Ekonomické členění obcí",api:"Obecní API / hromadná data"},
      universe:"států zobrazeno · 100% geografické pokrytí", scored:"zemí s ověřenou složkou skóre", complete:"státních i obecních důkazů", provisional:"skóre čekajících na obecní průzkum", assessed:"státních rozpočtů posouzených OBS", researched:"prověřených obecních systémů", sufficient:"zveřejňuje dost pro informovanou debatu", full:"úplných obecních životních cyklů", scant:"téměř žádné informace o státním rozpočtu", decentralized:"bez jednotné národní obecní vrstvy",
      excellent:"Výborné · 81–100", strong:"Silné · 61–80", partial:"Částečné · 41–60", weak:"Slabé · 21–40", veryWeak:"Velmi slabé · 0–20",
      extensive:"Rozsáhlé informace · 81–100", substantial:"Dostatečné · 61–80", limited:"Omezené · 41–60", minimal:"Minimální · 21–40", scantBand:"Skrovné nebo žádné · 0–20",
      fullLifecycle:"Úplný obecní životní cyklus", budgetAccounts:"Schválený rozpočet + závěrečné účty", accountsOnly:"Jen skutečnost / plnění", decentralizedBand:"Nenalezena jednotná národní položková vrstva",
      available:"Dostupné v prověřené národní vrstvě", unavailable:"Není v prověřené národní vrstvě", verify:"Nutno ověřit", notResearched:"Neprověřeno / bez ověřeného skóre",
      caveat:"Složené hodnocení dostupnosti zdrojů PSD kombinuje skóre OBS pro centrální vládu s až 20 body za ověřenou hloubku obecních dat. Chybějící obecní průzkum nepřidává bonus a skóre zůstává předběžné. Tmavě šedá znamená neprověřeno či nehodnoceno—nikoli „vláda nic nezveřejňuje“. Béžová barva je prostřední pásmo.",
      bestTitle:"Vlády zveřejňující dostatek informací o centrálním rozpočtu", worstTitle:"Skrovné nebo žádné informace o centrálním rozpočtu", municipalTitle:"Zjištění k položkovým obecním datům", tableTitle:"Všech 195 států · matice důkazů a skóre",
      country:"Země", psdScore:"Složené hodnocení dostupnosti zdrojů PSD", obsScore:"Skóre OBS centrální vlády", municipalColumn:"Obecní vrstva", loadColumn:"Profil země v PSD", loadedProfile:"Načteno", crawlStarted:"Crawl spuštěn", notLoaded:"Nenačteno", stages:["Schválený","Upravený","Během roku","Skutečnost","Funkce","Ekonomika","API / bulk"], outside:"Mimo univerzum 195 států",
      source:"Oficiální obecní zdroj ↗", status:{loaded:"Načteno",loaded_partial:"Částečně načteno",upgrading:"Běží detailní upgrade",crawling:"Crawl spuštěn",candidate:"Doporučený další",assessed:"Posouzeno"},
      sources:"Výzkumné zdroje", nationalNote:"OBS 2023 pokrývá 125 zemí a pouze centrální vládu. Profil země může obsahovat jen celostátní souhrny.", municipalNote:"Váhy obecního skóre: schválený rozpočet 20, upravený 15, průběžné plnění 15, skutečnost 20, funkce 10, ekonomika 10, API/bulk 10. PSD přičte 20 % obecního skóre k OBS, nejvýše do 100.",
      scoreWhy:"Proč má toto skóre", obs:"OBS centrální vláda", municipalCapability:"obecní schopnosti", municipalBonus:"obecní bonus", noObs:"OBS tuto zemi neposuzoval", noMunicipal:"obecní vrstva zatím neprověřena", completeEvidence:"státní i obecní důkazy", nationalOnly:"státní důkazy; obecní průzkum čeká", municipalOnly:"obecní důkazy; bez skóre OBS", noEvidence:"bez ověřené složky skóre", provisionalNote:"† Index je pouze skóre OBS pro ústřední vládu: obecní vrstva nebyla prověřena, a tak nepřidává žádný bonus. Pomlčka ve sloupci skóre znamená, že chybí průzkum OBS, nikoli že vláda nic nezveřejňuje."
    }
  };
  const language = () => document.documentElement.lang === "en" ? "en" : "cs";
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
  const flag = (iso2) => [...iso2.toUpperCase()].map((character) => String.fromCodePoint(127397 + character.charCodeAt(0))).join("");
  const featureCategory = (country,key) => country?.municipal_item_level?.research_status !== "researched" ? "not_researched" : country.municipal_item_level.features[key] === true ? "available" : country.municipal_item_level.features[key] === false ? "unavailable" : "verify";
  const categoryFor = (country) => state.mode === "readiness" ? country?.portal_readiness?.band ?? "not_researched" : state.mode === "national" ? country?.national_budget?.band ?? "not_researched" : state.mode === "municipal" ? country?.municipal_item_level?.category ?? "not_researched" : featureCategory(country,state.mode);
  const municipalLabel = (category,t) => ({full_lifecycle:t.fullLifecycle,budget_and_accounts:t.budgetAccounts,accounts_only:t.accountsOnly,decentralized:t.decentralizedBand,not_researched:t.notResearched})[category];
  const nationalLabel = (category,t) => ({extensive:t.extensive,substantial:t.substantial,limited:t.limited,minimal:t.minimal,scant:t.scantBand,not_researched:t.notResearched})[category];
  const readinessLabel = (category,t) => ({excellent:t.excellent,strong:t.strong,partial:t.partial,weak:t.weak,very_weak:t.veryWeak,not_researched:t.notResearched})[category];
  const categoryLabel = (category,t) => state.mode === "readiness" ? readinessLabel(category,t) : state.mode === "national" ? nationalLabel(category,t) : state.mode === "municipal" ? municipalLabel(category,t) : ({available:t.available,unavailable:t.unavailable,verify:t.verify,not_researched:t.notResearched})[category];
  const symbol = (country,key) => country.municipal_item_level.research_status !== "researched" ? "●" : country.municipal_item_level.features[key] === true ? "✓" : country.municipal_item_level.features[key] === false ? "—" : "?";
  const symbolClass = (country,key) => country.municipal_item_level.research_status !== "researched" ? "not-researched" : featureCategory(country,key);

  function modeOptions(t) {
    return `<option value="readiness">${esc(t.readiness)}</option><option value="national">${esc(t.national)}</option><option value="municipal">${esc(t.municipal)}</option>${featureKeys.map((key) => `<option value="${key}">${esc(t.features[key])}</option>`).join("")}`;
  }
  function legend(t,countries) {
    const orders = state.mode === "readiness" ? ["excellent","strong","partial","weak","very_weak","not_researched"] : state.mode === "national" ? ["extensive","substantial","limited","minimal","scant","not_researched"] : state.mode === "municipal" ? ["full_lifecycle","budget_and_accounts","accounts_only","decentralized","not_researched"] : ["available","unavailable","verify","not_researched"];
    return orders.map((category) => `<li><i class="atlas-${category}"></i><span>${esc(categoryLabel(category,t))}</span><b>${countries.filter((country) => categoryFor(country) === category).length}</b></li>`).join("");
  }
  function summary(t,countries) {
    const assessed = countries.filter((country) => country.national_budget.research_status === "assessed").length;
    const researched = countries.filter((country) => country.municipal_item_level.research_status === "researched").length;
    if (state.mode === "readiness") return [[`${countries.length}/${registry.universe.country_count}`,t.universe],[countries.filter((country) => country.portal_readiness.score !== null).length,t.scored],[countries.filter((country) => country.portal_readiness.evidence_status === "complete").length,t.complete],[countries.filter((country) => country.portal_readiness.evidence_status === "national_only").length,t.provisional]];
    if (state.mode === "national") return [[countries.length,t.universe],[assessed,t.assessed],[countries.filter((country) => country.national_budget.score >= 61).length,t.sufficient],[countries.filter((country) => country.national_budget.band === "scant").length,t.scant]];
    if (state.mode === "municipal") return [[countries.length,t.universe],[researched,t.researched],[countries.filter((country) => country.municipal_item_level.category === "full_lifecycle").length,t.full],[countries.filter((country) => country.municipal_item_level.category === "decentralized").length,t.decentralized]];
    return [[countries.length,t.universe],[researched,t.researched],[countries.filter((country) => featureCategory(country,state.mode) === "available").length,t.available],[countries.filter((country) => featureCategory(country,state.mode) === "unavailable").length,t.unavailable]];
  }
  function nationalLists(t,countries) {
    const sufficient = countries.filter((country) => country.national_budget.score >= 61).sort((a,b) => b.national_budget.score-a.national_budget.score || a.name_en.localeCompare(b.name_en));
    const scant = countries.filter((country) => country.national_budget.band === "scant").sort((a,b) => a.national_budget.score-b.national_budget.score || a.name_en.localeCompare(b.name_en));
    const list = (items) => `<ol class="atlas-score-list">${items.map((country) => `<li><span class="atlas-flag" aria-hidden="true">${flag(country.iso2)}</span><span>${esc(country[`name_${language()}`])}</span><b>${country.national_budget.score}</b></li>`).join("")}</ol>`;
    return `<div class="atlas-rankings"><section><h3>${esc(t.bestTitle)}</h3>${list(sufficient)}</section><section><h3>${esc(t.worstTitle)}</h3>${list(scant)}</section></div>`;
  }
  function municipalFindings(t,countries) {
    const order = ["full_lifecycle","budget_and_accounts","accounts_only","decentralized"];
    const findings = countries.filter((country) => country.municipal_item_level.research_status === "researched").sort((a,b) => order.indexOf(a.municipal_item_level.category)-order.indexOf(b.municipal_item_level.category) || a.name_en.localeCompare(b.name_en));
    return `<h3 class="atlas-subtitle">${esc(t.municipalTitle)}</h3><div class="atlas-targets">${findings.map((country) => `<article class="atlas-target"><header><span class="atlas-flag" aria-hidden="true">${flag(country.iso2)}</span><div><small>${esc(country.iso3 ?? country.iso2.toUpperCase())}</small><h3>${esc(country[`name_${language()}`])}</h3></div>${country.municipal_item_level.pipeline ? `<b class="pipeline-${esc(country.municipal_item_level.pipeline)}">${esc(t.status[country.municipal_item_level.pipeline])}</b>` : ""}</header><p>${esc(country.municipal_item_level[`note_${language()}`])}</p><a href="${esc(country.municipal_item_level.source)}" target="_blank" rel="noopener">${esc(t.source)}</a></article>`).join("")}</div>`;
  }
  function sortValue(country,key) {
    if (key === "country") return country[`name_${language()}`];
    if (key === "index") return country.budget_transparency_index.score;
    if (key === "obs") return country.national_budget.score;
    if (key === "municipal") return ({full_lifecycle:4,budget_and_accounts:3,accounts_only:2,decentralized:1,not_researched:null})[country.municipal_item_level.category];
    if (key === "load") return ({loaded:3,discovery_crawl_started:2,not_queued:1})[country.psd_coverage.ingestion_status];
    if (featureKeys.includes(key)) return country.municipal_item_level.research_status !== "researched" ? null : country.municipal_item_level.features[key] === true ? 2 : country.municipal_item_level.features[key] === null ? 1 : 0;
    return null;
  }
  function sortedCountries(countries) {
    return [...countries].sort((a,b) => {
      const av=sortValue(a,state.sortKey), bv=sortValue(b,state.sortKey);
      if (av === null && bv !== null) return 1;
      if (av !== null && bv === null) return -1;
      if (av === null && bv === null) return a.name_en.localeCompare(b.name_en);
      const comparison=typeof av === "string" ? av.localeCompare(bv,language()) : av-bv;
      return (state.sortDirection === "asc" ? comparison : -comparison) || a.name_en.localeCompare(b.name_en);
    });
  }
  function sortHeader(key,label) {
    const active=state.sortKey === key, direction=active ? state.sortDirection : "none", arrow=active ? (state.sortDirection === "asc" ? "↑" : "↓") : "↕";
    return `<th aria-sort="${direction === "none" ? "none" : direction === "asc" ? "ascending" : "descending"}"><button type="button" class="atlas-sort" data-sort="${key}">${esc(label)} <span aria-hidden="true">${arrow}</span></button></th>`;
  }
  function evidenceTable(t,countries) {
    const rows = sortedCountries(countries).map((country) => {
      const municipal = country.municipal_item_level;
      const municipalText = municipal.research_status === "researched" ? municipalLabel(municipal.category,t) : t.notResearched;
      const loadText=country.psd_coverage.country_profile === "loaded" ? t.loadedProfile : country.psd_coverage.ingestion_status === "discovery_crawl_started" ? t.crawlStarted : t.notLoaded;
      return `<tr id="atlas-row-${country.iso2}"><th><span class="atlas-flag" aria-hidden="true">${flag(country.iso2)}</span><span>${esc(country[`name_${language()}`])}<small>${esc(country.iso2.toUpperCase())}</small></span></th><td class="atlas-score ${country.budget_transparency_index.band} atlas-evidence-${country.budget_transparency_index.evidence_status}" title="${esc(evidenceLabel(country.budget_transparency_index.evidence_status,t))}" aria-label="${esc(`${country.budget_transparency_index.score ?? t.notResearched} — ${evidenceLabel(country.budget_transparency_index.evidence_status,t)}`)}">${country.budget_transparency_index.score ?? "●"}</td><td class="atlas-score ${country.national_budget.band}">${country.national_budget.score ?? "●"}</td><td class="atlas-municipal-status atlas-${municipal.category}">${esc(municipalText)}</td><td class="atlas-load atlas-load-${country.psd_coverage.ingestion_status}">${esc(loadText)}</td>${featureKeys.map((key) => `<td class="${symbolClass(country,key)}" aria-label="${esc(({available:t.available,unavailable:t.unavailable,verify:t.verify,not_researched:t.notResearched})[featureCategory(country,key)])}">${symbol(country,key)}</td>`).join("")}</tr>`;
    }).join("");
    return `<h3 class="atlas-subtitle">${esc(t.tableTitle)}</h3><div class="atlas-table-wrap" tabindex="0"><table class="atlas-table"><thead><tr>${sortHeader("country",t.country)}${sortHeader("index",t.psdScore)}${sortHeader("obs",t.obsScore)}${sortHeader("municipal",t.municipalColumn)}${sortHeader("load",t.loadColumn)}${t.stages.map((label,index) => sortHeader(featureKeys[index],label)).join("")}</tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  function evidenceLabel(status,t) {
    return ({complete:t.completeEvidence,national_only:t.nationalOnly,municipal_only:t.municipalOnly,not_scored:t.noEvidence})[status];
  }
  function tooltipMarkup(country,t,lang) {
    const readiness=country.portal_readiness, name=country[`name_${lang}`];
    let calculation=t.noEvidence;
    if (readiness.obs_component !== null && readiness.municipal_score !== null) calculation=`${readiness.obs_component} ${t.obs} + ${readiness.municipal_bonus} ${t.municipalBonus} (${readiness.municipal_score}/100 ${t.municipalCapability}) = ${readiness.score}`;
    else if (readiness.obs_component !== null) calculation=`${readiness.obs_component} ${t.obs} + 0 ${t.municipalBonus} = ${readiness.score} · ${t.noMunicipal}`;
    else if (readiness.municipal_score !== null) calculation=`${readiness.municipal_score}/100 ${t.municipalCapability} = ${readiness.score} · ${t.noObs}`;
    const selected=`${categoryLabel(categoryFor(country),t)}${state.mode === "readiness" && readiness.score !== null ? ` · ${t.scoreWhy}` : ""}`;
    return `<strong>${flag(country.iso2)} ${esc(name)}</strong><span>${esc(selected)}</span><b>${esc(calculation)}</b><small>${esc(evidenceLabel(readiness.evidence_status,t))}</small>`;
  }
  function render() {
    if (!registry || !geometry) return;
    const lang=language(), t=copy[lang], countries=registry.countries, byIso=new Map(countries.map((country) => [country.iso2,country]));
    const paths=geometry.locations.map((location) => {
      const country=byIso.get(location.id);
      if (!country) return `<path class="atlas-country atlas-outside" d="${location.path}" aria-label="${esc(`${location.name}: ${t.outside}`)}"><title>${esc(`${location.name}: ${t.outside}`)}</title></path>`;
      const category=categoryFor(country), score=state.mode === "readiness" ? country.portal_readiness.score : state.mode === "national" ? country.national_budget.score : null;
      const label=`${country[`name_${lang}`]}: ${categoryLabel(category,t)}${score === null ? "" : `, ${score}/100`}`;
      return `<path class="atlas-country atlas-${category}" d="${location.path}" tabindex="0" data-iso="${location.id}" aria-label="${esc(label)}"><title>${esc(label)}</title></path>`;
    }).join("");
    const kpis=summary(t,countries).map(([value,label]) => `<article><strong>${value}</strong><span>${esc(label)}</span></article>`).join("");
    const detail=state.mode === "readiness" ? "" : state.mode === "national" ? nationalLists(t,countries) : municipalFindings(t,countries);
    const sources=registry.sources.map((source) => `<li><a href="${esc(source.url)}" target="_blank" rel="noopener">${esc(source.title)} ↗</a><span>${esc(source.scope)}</span></li>`).join("");
    root.innerHTML=`<div class="atlas-controls"><label for="atlas-mode">${esc(t.mode)}</label><select id="atlas-mode">${modeOptions(t)}</select></div><div class="atlas-kpis">${kpis}</div><div class="atlas-map-panel"><div class="atlas-map-wrap"><svg class="atlas-map" viewBox="${geometry.viewBox}" role="img" aria-label="${esc(t.mode)}"><defs><pattern id="atlas-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#d2ccc1"></rect><line x1="0" y1="0" x2="0" y2="8" stroke="#8b8d83" stroke-width="2"></line></pattern></defs>${paths}</svg></div><ol class="atlas-legend">${legend(t,countries)}</ol><div class="atlas-tooltip" role="tooltip" aria-hidden="true"></div></div><p class="atlas-caveat">${esc(t.caveat)}</p>${detail}${evidenceTable(t,countries)}<div class="atlas-research-notes"><div><h3>${esc(t.sources)}</h3><ul>${sources}</ul></div><p>${esc(t.nationalNote)}<br>${esc(t.municipalNote)}<br>${esc(t.provisionalNote)}</p></div>`;
    const mode=root.querySelector("#atlas-mode"); mode.value=state.mode; mode.addEventListener("change",() => { state.mode=mode.value; render(); });
    root.querySelectorAll(".atlas-sort").forEach((button) => button.addEventListener("click",() => {
      const key=button.dataset.sort;
      if (state.sortKey === key) state.sortDirection=state.sortDirection === "asc" ? "desc" : "asc";
      else { state.sortKey=key; state.sortDirection=key === "country" ? "asc" : "desc"; }
      render();
    }));
    const panel=root.querySelector(".atlas-map-panel"), tooltip=root.querySelector(".atlas-tooltip");
    const showTooltip=(path,event) => {
      const country=byIso.get(path.dataset.iso); if (!country) return;
      tooltip.innerHTML=tooltipMarkup(country,t,lang); tooltip.setAttribute("aria-hidden","false");
      const panelRect=panel.getBoundingClientRect(), markRect=path.getBoundingClientRect();
      const x=event?.clientX ?? markRect.left + markRect.width/2, y=event?.clientY ?? markRect.top;
      const halfWidth=Math.min(165,(panelRect.width-24)/2), localY=Math.max(12,y-panelRect.top);
      tooltip.style.left=`${Math.max(halfWidth+12,Math.min(panelRect.width-halfWidth-12,x-panelRect.left))}px`;
      tooltip.style.top=`${localY}px`;
      tooltip.style.transform=localY > tooltip.offsetHeight + 24 ? "translate(-50%, calc(-100% - 14px))" : "translate(-50%, 14px)";
    };
    const hideTooltip=() => { tooltip.setAttribute("aria-hidden","true"); };
    root.querySelectorAll(".atlas-country[tabindex='0']").forEach((path) => {
      const activate=() => { const row=root.querySelector(`#atlas-row-${path.dataset.iso}`); row?.scrollIntoView({behavior:"smooth",block:"center"}); row?.classList.add("is-highlighted"); setTimeout(() => row?.classList.remove("is-highlighted"),1800); };
      path.addEventListener("pointerenter",(event) => showTooltip(path,event)); path.addEventListener("pointermove",(event) => showTooltip(path,event)); path.addEventListener("pointerleave",hideTooltip);
      path.addEventListener("focus",() => showTooltip(path)); path.addEventListener("blur",hideTooltip);
      path.addEventListener("click",activate); path.addEventListener("keydown",(event) => { if (event.key === "Enter" || event.key === " ") activate(); });
    });
  }
  const indexRoot = document.getElementById("budget-index");
  const indexCopy = {
    en: {
      intro: "How far can you follow a municipal budget? Each country earns one point for each itemized stage verified at the source. Open a row to compare it with PSD’s records.",
      method: "How the index works", rules: "We check for an approved budget, revisions, in-year execution and final accounts in a common national source with functional or economic codes. Each confirmed stage adds one point. A question mark means at least one stage is unverified. Decentralized and unreviewed sources stay unscored.",
      scope: "PSD counts municipal profiles with budget lines, using a minimum of five distinct classification codes across the country. The two audits may cover different sources. The denominator is the number of municipalities in the publication audit. Periods can vary by profile. A budget line can group many payments. This index does not measure individual invoices, central budget openness or every government transaction.",
      sourceAudit: "Source review", publicationAudit: "PSD itemization audit", country: "Country", source: "Source index", processed: "Processed by PSD", public: "Public itemized profiles",
      all: "All countries", published: "Published items", warehouse: "Warehouse only", totals: "Totals only", unknown: "Processing unverified",
      gap: "Source found, no public items verified", unreviewed: "Source unreviewed", local: "Decentralized", unscored: "Unscored",
      search: "Search countries", placeholder: "Name or ISO code", filter: "Coverage", sort: "Sort by", span: "Longest public period", profiles: "Most public profiles", score: "Most stages verified",
      processedStage: "Processed", confirmed: "Confirmed", absent: "Not found in review", unclear: "Unverified", stage: "Budget stage", atSource: "At source", inPSD: "Public on PSD", missing: "Unverified", withheld: "Unpublished",
      names: {enacted:"Approved budget", revised:"Revised budget", execution:"In-year execution", actual:"Final accounts", cash:"Cash flows", paid:"Paid", proposal:"Proposal"},
      warehouseNote: "Processed profiles in the warehouse", below: "Classification codes below the itemization threshold", partial: "Partial scope", full: "Full audit scope", lines: "Budget lines", codes: "Classification codes",
      link: "Reviewed source", data: "Dataset", browse: "Browse municipalities", example: "Example budget", national: "Central budget documents · OBS 2023", separate: "Separate from the municipal index", centralLink: "Open Budget Survey",
      noResults: "No countries match these filters.", clear: "Reset", more: "Show more", error: "The country index could not be verified. Reload to try again.",
      profileLabel: "profiles", of: "of", reviewCount: "Countries with a source review", scored: "Comparable sources", four: "All four stages verified", publicCount: "Countries with public items", stored: "Countries with warehouse items only"
    },
    cs: {
      intro: "Jak podrobně lze sledovat rozpočet obce? Země získá bod za každou ověřenou fázi s položkami u zdroje. Rozbalením řádku porovnáte zdroj s daty v PSD.",
      method: "Jak index počítáme", rules: "Ve společném celostátním zdroji s funkčními nebo ekonomickými kódy ověřujeme schválený rozpočet, úpravy, průběžné plnění a závěrečný účet. Za každou doloženou fázi přidáváme bod. Otazník znamená, že alespoň jedna fáze zůstává neověřená. Roztříštěné a neprověřené zdroje nebodujeme.",
      scope: "PSD počítá profily obcí s položkami rozpočtu. V celé zemi musí být alespoň pět různých klasifikačních kódů. Oba audity mohou vycházet z různých zdrojů. Jmenovatel udává počet obcí v auditu zveřejněných dat. Období se mohou mezi profily lišit. Jedna položka může zahrnovat mnoho plateb. Index nehodnotí jednotlivé faktury, otevřenost státního rozpočtu ani všechny veřejné transakce.",
      sourceAudit: "Průzkum zdrojů", publicationAudit: "Audit položek PSD", country: "Země", source: "Index zdroje", processed: "Zpracováno v PSD", public: "Veřejné položkové profily",
      all: "Všechny země", published: "Zveřejněné položky", warehouse: "Pouze ve skladu", totals: "Pouze souhrny", unknown: "Zpracování neověřeno",
      gap: "Zdroj nalezen, veřejné položky v PSD nedoloženy", unreviewed: "Zdroj neprověřen", local: "Roztříštěné zdroje", unscored: "Bez skóre",
      search: "Hledat zemi", placeholder: "Název nebo kód ISO", filter: "Pokrytí", sort: "Řadit podle", span: "Nejdelší zveřejněné období", profiles: "Nejvíce veřejných profilů", score: "Nejvíce ověřených fází",
      processedStage: "Zpracováno", confirmed: "Doloženo", absent: "Průzkum nedoložil", unclear: "Neověřeno", stage: "Fáze rozpočtu", atSource: "U zdroje", inPSD: "Veřejné v PSD", missing: "Neověřeno", withheld: "Nezveřejněno",
      names: {enacted:"Schválený rozpočet", revised:"Upravený rozpočet", execution:"Průběžné plnění", actual:"Závěrečný účet", cash:"Peněžní toky", paid:"Zaplaceno", proposal:"Návrh"},
      warehouseNote: "Zpracované profily v datovém skladu", below: "Počet kódů pod hranicí pro položkové členění", partial: "Část rozsahu auditu", full: "Celý rozsah auditu", lines: "Rozpočtové položky", codes: "Klasifikační kódy",
      link: "Prověřený zdroj", data: "Datová sada", browse: "Procházet obce", example: "Ukázkový rozpočet", national: "Dokumenty státního rozpočtu · OBS 2023", separate: "Mimo obecní index", centralLink: "Open Budget Survey",
      noResults: "Filtrům neodpovídá žádná země.", clear: "Zrušit filtry", more: "Zobrazit další", error: "Index zemí se nepodařilo ověřit. Zkuste obnovit stránku.",
      profileLabel: "profilů", of: "z", reviewCount: "Země s prověřeným zdrojem", scored: "Srovnatelné zdroje", four: "Doloženy všechny čtyři fáze", publicCount: "Země s veřejnými položkami", stored: "Země s položkami jen ve skladu"
    }
  };
  const pageSize = 8;
  const normalize = value => String(value).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
  const indexState = {query:"", filter:"all", sort:"span", limit:pageSize, expanded:new Set()};
  let rows, audit;
  const matches = (row, filter) => {
    if (filter === "gap") return row.score > 0 && !row.published;
    if (filter === "unreviewed") return !row.reviewed;
    if (filter === "local") return row.fragmented;
    return filter === "all" || row.status === filter;
  };

  // Routes exercised by the municipal profile suite. Only show examples
  // while the audit records public line items for that country.
  const examples = {
    CZE: "/cz/municipalities/praha/",
    FRA: "/municipalities/france/profile/?code=31555",
    BRA: "/municipalities/brazil/sao-paulo-3550308/",
    DNK: "/municipalities/denmark/aabenraa-580/",
    ESP: "/municipalities/spain/ababuj-44001aa000/",
    JPN: "/municipalities/japan/municipality-242144/",
    GEO: "/municipalities/georgia/municipality-mof-033/",
    BOL: "/municipalities/bolivia/autonomia-del-territorio-indigena-originario-campesino-guarani-chaqueno-de-huacaya-3101/",
    SLV: "/municipalities/el-salvador/acajutla-8301/",
    MEX: "/municipalities/mexico/aguascalientes-01001/",
    GTM: "/municipalities/guatemala/cahabon-12101612/",
    PER: "/municipalities/peru/aramango-300023/",
    CHL: "/municipalities/chile/antofagasta-02101/",
    NOR: "/municipalities/norway/oslo-oslove-0301/",
    NLD: "/municipalities/netherlands/laarbeek-1659/",
    FIN: "/municipalities/finland/saarijarvi-729/"
  };
  function evidence(row, t, lang, fmt) {
    const {country, source, item, published, status} = row;
    const url = (href, label) => /^https?:\/\//i.test(href) ? `<a href="${esc(href)}" target="_blank" rel="noreferrer">${esc(label)} ↗</a>` : "";
    const periods = published ? item.stage_periods || {} : {};
    const stored = status === "warehouse" || published ? item.warehouse?.stages || [] : [];
    const stages = new Set([...PSDCoverage.stages, ...Object.keys(periods), ...stored]);
    const example = published && examples[country.iso3];
    const directory = country.iso3 === "ITA" ? `/municipalities/italy/?lang=${lang}#directory`
      : `/municipalities.html?country=${country.iso3}&lang=${lang}`;
    const lines = [...stages].map(stage => {
      const field = row.reviewed ? source.features?.[stage] : null;
      const verified = field === true ? t.confirmed : field === false ? t.absent : t.unclear;
      return `<tr><th scope="row">${esc(t.names[stage] || stage)}</th><td>${verified}</td><td>${periods[stage] || stored.includes(stage) ? t.confirmed : t.unclear}</td><td>${esc(periods[stage] || (status === "warehouse" || status === "totals" ? t.withheld : t.missing))}</td></tr>`;
    }).join("");
    const facts = [];
    if (published) {
      facts.push(item["detail_kind_"+lang]);
      if (item.line_item_count != null) facts.push(t.lines+" · "+fmt(item.line_item_count));
      if (item.distinct_classification_code_count != null) facts.push(t.codes+" · "+fmt(item.distinct_classification_code_count));
    } else if (status === "warehouse") {
      facts.push(t.warehouseNote+" · "+fmt(item.warehouse_profile_count ?? item.warehouse?.profile_count));
      facts.push(item.warehouse?.["detail_kind_"+lang], item.warehouse?.period);
    } else if (status === "totals") {
      facts.push(t.below+" · "+fmt(item.distinct_classification_code_count)+" / "+fmt(item.minimum_distinct_classification_codes));
    } else if (row.reviewed) facts.push(source["note_"+lang]);
    const obs = country.national_budget?.score;
    const obsSource = registry.sources.find(s => s.id === "obs-2023");
    return `<div class="bi-evidence">
      <table><thead><tr><th scope="col">${t.stage}</th><th scope="col">${t.atSource}</th><th scope="col">${t.processedStage}</th><th scope="col">${t.inPSD}</th></tr></thead><tbody>${lines}</tbody></table>
      <div><strong>${t[status]}</strong>
        <p>${facts.filter(Boolean).map(esc).join(" · ")}</p>
        <div class="bi-links">${url(source?.source,t.link)}
          ${item?.source_url && item.source_url !== source?.source ? url(item.source_url, t.data) : ""}
          ${published ? `<a href="${esc(directory)}">${t.browse} →</a>` : ""}
          ${example ? `<a href="${example}${example.includes("?") ? "&amp;" : "?"}lang=${lang}">${t.example} →</a>` : ""}
        </div>
        <p>${t.national} · <b>${obs == null ? t.unscored : esc(obs)+"/100"}</b><br>${t.separate} · ${url(obsSource?.url,t.centralLink)}</p>
      </div></div>`;
  }
  function renderIndex() {
    if (!rows || !indexRoot) return;
    const lang = language(), t = indexCopy[lang];
    const fmt = value => value == null ? "—" : new Intl.NumberFormat(lang === "en" ? "en-GB" : "cs-CZ").format(value);
    const name = row => row.country["name_"+lang] || row.country.iso3;
    const count = test => fmt(rows.filter(test).length);
    const audits = `<a href="/data/global-budget-transparency.v1.json">${t.sourceAudit} · ${esc(registry.updated)}</a>
      <a href="/data/municipal-itemized-coverage.v1.json">${t.publicationAudit} · ${esc(audit.generated_at)}</a>`;
    const metrics = [
      [count(r => r.reviewed)+" / "+fmt(rows.length), t.reviewCount],
      [count(r => r.score != null), t.scored],
      [count(r => r.score === 4), t.four],
      [count(r => r.published), t.publicCount],
      [count(r => r.status === "warehouse"), t.stored]
    ];
    const select = (key, keys) => `<label>${t[key]}<select id="bi-${key}" aria-label="${t[key]}">${keys.map(k =>
      `<option value="${k}"${indexState[key] === k ? " selected" : ""}>${t[k]}${key === "filter" ? " ("+count(r => matches(r,k))+")" : ""}</option>`).join("")}</select></label>`;
    indexRoot.innerHTML = `<p>${t.intro}</p>
      <div class="bi-meta"><details class="bi-method"><summary>${t.method}</summary><p>${t.rules}</p><p>${t.scope}</p></details>${audits}</div>
      <div class="bi-metrics">${metrics.map(([n,label]) => `<div><b>${n}</b>${label}</div>`).join("")}</div>
      <div class="bi-controls">
        <label>${t.search}<input type="search" id="bi-search" placeholder="${t.placeholder}" value="${esc(indexState.query)}"></label>
        ${select("filter", ["all","published","warehouse","totals","gap","local","unreviewed"])}
        ${select("sort", ["span","score","profiles","country"])}
        <button type="button" id="bi-clear">${t.clear}</button>
      </div>
      <div class="bi-head" aria-hidden="true">${[t.country,t.source,t.processed,t.public].map(label => `<span>${label}</span>`).join("")}</div>
      <div id="bi-rows"></div>
      <div class="bi-footer"><span role="status" id="bi-results"></span><button type="button" id="bi-more">${t.more}</button>
      </div>`;
    const get = id => indexRoot.querySelector("#bi-"+id);
    function draw() {
      const {query,filter,sort,limit,expanded} = indexState;
      const term = normalize(query);
      const rank = r => sort === "score" ? r.score ?? -1 : sort === "profiles" ? r.published ?? -1 : sort === "span" ? r.span : 0;
      const exact = rows.find(r => normalize(r.country.iso3) === term);
      const visible = rows.filter(r => matches(r, filter) && (exact ? r === exact :
        [r.country.name_en, r.country.name_cs, r.country.iso3, r.country.iso2].some(v => normalize(v).includes(term))))
        .sort((a,b) => rank(b)-rank(a) || (sort === "country" ? 0 : (b.published || 0)-(a.published || 0)) || name(a).localeCompare(name(b),lang));
      const cell = (label, text, note) => `<span><small>${label}</small><b>${esc(text)}</b>${note ? `<em>${esc(note)}</em>` : ""}</span>`;
      get("rows").innerHTML = visible.slice(0,limit).map(r => {
        const {country, published, item, status, score} = r;
        const level = score == null ? (r.fragmented ? t.local : r.reviewed ? t.unscored : t.unreviewed) : score+" / 4"+(r.pending ? " ?" : "");
        const number = published ? fmt(published)+" / "+fmt(item.municipal_scope) : status === "unknown" ? t.unclear : "0";
        const detail = published ? item.period : status === "warehouse" ? fmt(item.warehouse_profile_count)+" "+t.profileLabel : "";
        const open = expanded.has(country.iso3);
        return `<details class="bi-row" data-iso3="${esc(country.iso3)}" data-status="${status}"${open ? " open" : ""}>
          <summary><span><b>${esc(name(r))}</b><em>${esc(country.iso3)}</em></span>
            ${cell(t.source,level)}${cell(t.processed,t[status],detail)}${cell(t.public,number,published ? item.status === "full" ? t.full : t.partial : "")}
          </summary>${open ? evidence(r,t,lang,fmt) : ""}</details>`;
      }).join("");
      get("rows").querySelectorAll("details").forEach((el,i) => {
        el.addEventListener("toggle", () => {
          if (!el.isConnected) return;
          const code = el.dataset.iso3;
          if (!el.open) { expanded.delete(code); return; }
          expanded.add(code);
          if (!el.querySelector(".bi-evidence")) el.insertAdjacentHTML("beforeend",evidence(visible[i],t,lang,fmt));
        });
      });
      get("more").hidden = visible.length <= limit;
      get("results").textContent = visible.length ? fmt(Math.min(limit,visible.length))+" "+t.of+" "+fmt(visible.length) : t.noResults;
    }
    get("search").oninput = e => { indexState.query=e.target.value; indexState.limit=pageSize; draw(); };
    for (const key of ["filter","sort"]) get(key).onchange = e => { indexState[key]=e.target.value; indexState.limit=pageSize; draw(); };
    get("clear").onclick = () => {
      Object.assign(indexState,{query:"",filter:"all",sort:"span",limit:pageSize});
      indexState.expanded.clear();
      renderIndex();
      get("search").focus();
    };
    get("more").onclick = () => {
      const start = indexState.limit;
      indexState.limit += pageSize;
      draw();
      get("rows").children[start]?.querySelector("summary").focus();
    };
    draw();
  }

  const registryPromise = window.psdTransparencyDataPromise?.then(([data]) => data) ??
    fetch(`${assetRoot}data/global-budget-transparency.v1.json`, {cache:"no-cache"}).then(response => {
      if (!response.ok) throw new Error("Source review unavailable");
      return response.json();
    });
  const transparencyDataPromise = window.psdTransparencyDataPromise ??= Promise.all([
    registryPromise, fetch(`${assetRoot}data/world-map.v1.json`).then(response => response.json())
  ]);
  transparencyDataPromise.then(([data,map]) => { window.PSDCountryNames?.apply(data.countries); registry=data; geometry=map; render(); }).catch((error) => { console.error(error); root.textContent=language() === "en" ? "Transparency atlas could not be loaded." : "Atlas transparentnosti se nepodařilo načíst."; });
  if (indexRoot) {
    Promise.all([registryPromise, PSDCoverage.itemized()]).then(([data, items]) => {
      registry = data;
      window.PSDCountryNames?.apply(registry.countries);
      audit = items;
      rows = PSDCoverage.budgetIndex(data, audit);
      const code = new URLSearchParams(location.search).get("country")?.toUpperCase();
      if (rows.some(row => row.country.iso3 === code)) {
        indexState.query = code;
        indexState.expanded.add(code);
      }
      document.dispatchEvent(new CustomEvent("psd:budget-index", {detail:rows}));
      renderIndex();
    }).catch(error => {
      console.error(error);
      indexRoot.textContent = indexCopy[language()].error;
    });
    addEventListener("psdlanguagechange", renderIndex);
  }
  document.querySelectorAll("[data-lang]").forEach((button) => button.addEventListener("click",() => setTimeout(render)));
})();
