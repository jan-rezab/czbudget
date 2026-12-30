(() => {
  const sharedComponents = window.PSDSharedComponents ||= {};
  if (sharedComponents.navigation?.refresh) {
    sharedComponents.navigation.refresh();
    return;
  }
  const scriptUrl = document.currentScript?.src || location.href;
  const assetRoot = new URL(".", scriptUrl).href;
  function ensureSharedFooter() {
    const existing = document.querySelector("body > footer[data-global-footer]");
    if (existing) return existing;
    const legacyFooters = [...document.querySelectorAll("body > footer:not([data-global-footer])")];
    const footer = document.createElement("footer");
    footer.setAttribute("data-global-footer", "");
    legacyFooters.forEach((legacy) => {
      legacy.hidden = true;
      legacy.dataset.sharedComponentLegacy = "footer";
    });
    const anchor = legacyFooters.at(-1);
    if (anchor) anchor.insertAdjacentElement("afterend", footer);
    else document.body.append(footer);
    return footer;
  }
  const globalFooter = ensureSharedFooter();
  globalFooter.dataset.sharedComponent = "footer";
  const compactFooterStyles = `${assetRoot}global-footer.css?v=0edd058e6247880034518544ef958021831600db0e20d4128f9244ea853d1f0a`;
  const stylesheet = url => [...document.querySelectorAll("link[rel=stylesheet][href]")].find(
    link => new URL(link.href).pathname === new URL(url).pathname);
  const existingFooterStyles = stylesheet(compactFooterStyles);
  if (existingFooterStyles) existingFooterStyles.href = compactFooterStyles;
  else {
    const footerStyles = document.createElement("link");
    footerStyles.rel = "stylesheet";
    footerStyles.href = compactFooterStyles;
    document.head.append(footerStyles);
  }
  const loadCompactFooter = () => {
    if (sharedComponents.footer?.render) {
      sharedComponents.footer.render();
      return;
    }
    const url = `${assetRoot}global-footer.js?v=69c1f7d93a786365ff26d8699d47e2c7afcee77e0cd1f8ef1442e9ce9ce21a5c`;
    if ([...document.scripts].some(s=>s.src && new URL(s.src).pathname===new URL(url).pathname)) return;
    const footerScript = document.createElement("script");
    footerScript.src = url;
    footerScript.dataset.sharedComponentLoader = "footer";
    document.head.append(footerScript);
  };
  loadCompactFooter();
  const portalStylesHref = `${assetRoot}portal-ui.css?v=20260824-logo-120`;
  const existingPortalStyles = document.querySelector("link[data-portal-ui]");
  if (existingPortalStyles) { if (new URL(existingPortalStyles.getAttribute("href"), location.href).href !== new URL(portalStylesHref, location.href).href) existingPortalStyles.href = portalStylesHref; }
  else { const styles = document.createElement("link"); styles.rel = "stylesheet"; styles.href = portalStylesHref; styles.dataset.portalUi = "true"; document.head.append(styles); }
  // Install the country controls before the generic select enhancement.
  if (!document.querySelector('script[data-country-picker]')) {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = `${assetRoot}site-country-picker.css?v=b19e887387d60fbfdef8703c2945bdaf2c9b3db6e4cf049db713c58633e4378f`;
    const picker = document.createElement('script');
    picker.src = `${assetRoot}site-country-picker.js?v=4aeba0962b10e12a91f134ea2602b3401f614ee54b2af5537e8e16d68b830240`;
    picker.async = false;
    picker.dataset.countryPicker = 'true';
    document.head.append(css,picker);
  }
  if (!document.querySelector("script[data-portal-ui]")) { const script = document.createElement("script"); script.src = `${assetRoot}portal-ui.js?v=20260823`; script.async = false; script.dataset.portalUi = "true"; document.head.append(script); }
  if (!document.querySelector("link[data-ux-refinements]")) { const styles = document.createElement("link"); styles.rel = "stylesheet"; styles.href = `${assetRoot}ux-refinements.css?v=20260827`; styles.dataset.uxRefinements = "true"; document.head.append(styles); }
  const HEADER_TAG = "psd-site-header";
  let countries = [
    ["CZE", "Česko", "Czechia", "cz"], ["DEU", "Německo", "Germany", "de"],
    ["DNK", "Dánsko", "Denmark", "dk"], ["FIN", "Finsko", "Finland", "fi"], ["FRA", "Francie", "France", "fr"],
    ["GBR", "Spojené království", "United Kingdom", "gb"], ["POL", "Polsko", "Poland", "pl"],
    ["SWE", "Švédsko", "Sweden", "se"], ["CHE", "Švýcarsko", "Switzerland", "ch"],
    ["UKR", "Ukrajina", "Ukraine", "ua"], ["USA", "Spojené státy", "United States", "us"],
    ["BRA", "Brazílie", "Brazil", "br"], ["ESP", "Španělsko", "Spain", "es"],
    ["JPN", "Japonsko", "Japan", "jp"], ["NLD", "Nizozemsko", "Netherlands", "nl"],
    ["NOR", "Norsko", "Norway", "no"], ["GRC", "Řecko", "Greece", "gr"]
  ];
  const municipalityCountries = [
    ["BOL", "Bolívie", "Bolivia", "bo", "bolivia"], ["BRA", "Brazílie", "Brazil", "br", "brazil"],
    ["CHL", "Chile", "Chile", "cl", "chile"], ["COL", "Kolumbie", "Colombia", "co", "colombia"],
    ["CRI", "Kostarika", "Costa Rica", "cr", "costa-rica"], ["CZE", "Česko", "Czechia", "cz", "czechia"],
    ["DNK", "Dánsko", "Denmark", "dk", "denmark"], ["SLV", "Salvador", "El Salvador", "sv", "el-salvador"],
    ["GBR", "Anglie", "England", "gb", "england"], ["FIN", "Finsko", "Finland", "fi", "finland"],
    ["FRA", "Francie", "France", "fr", "france"], ["GEO", "Gruzie", "Georgia", "ge", "georgia"],
    ["DEU", "Německo", "Germany", "de", "germany"], ["GTM", "Guatemala", "Guatemala", "gt", "guatemala"],
    ["ITA", "Itálie", "Italy", "it", "italy"], ["JPN", "Japonsko", "Japan", "jp", "japan"],
    ["MEX", "Mexiko", "Mexico", "mx", "mexico"], ["NLD", "Nizozemsko", "Netherlands", "nl", "netherlands"],
    ["NOR", "Norsko", "Norway", "no", "norway"], ["PER", "Peru", "Peru", "pe", "peru"],
    ["POL", "Polsko", "Poland", "pl", "poland"], ["KOR", "Jižní Korea", "South Korea", "kr", "south-korea"],
    ["ESP", "Španělsko", "Spain", "es", "spain"], ["SWE", "Švédsko", "Sweden", "se", "sweden"],
    ["CHE", "Švýcarsko", "Switzerland", "ch", ""], ["UKR", "Ukrajina", "Ukraine", "ua", "ukraine"],
    ["USA", "Spojené státy", "United States", "us", ""]
  ];
  // Group by stable ISO codes so both directories share boundaries, even before
  // the full country list loads. New profiles stay reachable under Other.
  const continents = [
    {id:"europe", title:{cs:"Evropa", en:"Europe"}, codes:"ALB AND AUT BLR BEL BIH BGR HRV CZE DNK EST FIN FRA DEU GRC VAT HUN ISL IRL ITA LVA LIE LTU LUX MLT MDA MCO MNE NLD MKD NOR POL PRT ROU RUS SMR SRB SVK SVN ESP SWE CHE UKR GBR"},
    {id:"north", title:{cs:"Severní Amerika", en:"North America"}, codes:"USA ATG BHS BRB BLZ CAN CRI CUB DMA DOM SLV GRD GTM HTI HND JAM MEX NIC PAN KNA LCA VCT TTO"},
    {id:"south", title:{cs:"Jižní Amerika", en:"South America"}, codes:"ARG BOL BRA CHL COL ECU GUY PRY PER SUR URY VEN"},
    {id:"asia", title:{cs:"Asie", en:"Asia"}, codes:"AFG ARM AZE BHR BGD BTN BRN KHM CHN CYP GEO IND IDN IRN IRQ ISR JPN JOR KAZ KWT KGZ LAO LBN MYS MDV MNG MMR NPL PRK OMN PAK PSE PHL QAT SAU SGP KOR LKA SYR TJK THA TLS TUR TKM ARE UZB VNM YEM"},
    {id:"africa", title:{cs:"Afrika", en:"Africa"}, codes:"DZA AGO BEN BWA BFA BDI CPV CMR CAF TCD COM COG CIV COD DJI EGY GNQ ERI SWZ ETH GAB GMB GHA GIN GNB KEN LSO LBR LBY MDG MWI MLI MRT MUS MAR MOZ NAM NER NGA RWA STP SEN SYC SLE SOM ZAF SSD SDN TZA TGO TUN UGA ZMB ZWE"},
    {id:"oceania", title:{cs:"Oceánie", en:"Oceania"}, codes:"AUS FJI KIR MHL FSM NRU NZL PLW PNG WSM SLB TON TUV VUT"},
    {id:"other", title:{cs:"Ostatní", en:"Other"}, codes:""}
  ];
  const continentByCode = new Map(continents.flatMap(({id, codes}) => codes.split(" ").filter(Boolean).map(code => [code, id])));
  const countrySlugs = {CZE:"czechia",DEU:"germany",DNK:"denmark",FIN:"finland",FRA:"france",GBR:"united-kingdom",POL:"poland",SWE:"sweden",CHE:"switzerland",UKR:"ukraine",USA:"united-states",BRA:"brazil",ESP:"spain",JPN:"japan",NLD:"netherlands",NOR:"norway",GRC:"greece"};
  const copy = {
    cs: { home:"Domů", compare:"Srovnání", map:"Mapa", cities:"Obce a města", country:"Země", deepDives:"Reporty", stories:"Příběhy", method:"Pokrytí", about:"O projektu", all:"Všechny profily", allMunicipalities:"Všechny obce", allDeepDives:"Všechny reporty",                                 czechBudget:"Český státní rozpočet", navigation:"Hlavní navigace", language:"Jazyk", searchCountry:"Hledat zemi", searchMunicipality:"Hledat zemi v přehledu obcí", searchCountryPlaceholder:"Název země…", countryMatches:"profilů", municipalityMatches:"zemí", noCountryMatches:"Žádná země neodpovídá." },
    en: { home:"Home", compare:"Compare", map:"Map", cities:"Municipalities", country:"Country", deepDives:"Reports", stories:"Stories", method:"Coverage", about:"About", all:"All profiles", allMunicipalities:"All municipalities", allDeepDives:"All reports",                                 czechBudget:"Czech state budget", navigation:"Primary navigation", language:"Language", searchCountry:"Search countries", searchMunicipality:"Search municipality countries", searchCountryPlaceholder:"Country name…", countryMatches:"profiles", municipalityMatches:"countries", noCountryMatches:"No countries match." }
  };
  Object.assign(copy.cs,{coverageDepth:"Hloubka dat",depthDirectory:"Adresář",depthHeadline:"Souhrnné finance",depthItemized:"Položkový rozpočet"});
  Object.assign(copy.en,{coverageDepth:"Data depth",depthDirectory:"Directory",depthHeadline:"Headline finance",depthItemized:"Itemized budget"});
  Object.assign(copy.cs,{search:"Hledat",reportsCount:(n,g)=>`${n} reportů · ${g} témat`,startHere:"Začněte zde",czechFocus:"Zaměřeno na Česko",followMoney:"Sledujte tok peněz"});
  Object.assign(copy.en,{search:"Search",reportsCount:(n,g)=>`${n} reports · ${g} topics`,startHere:"Start here",czechFocus:"Focus on Czechia",followMoney:"Follow the money"});
  /* BEGIN GENERATED REPORT MENU */
  const reportStart = [{"slug":"health","path":"deep-dives/health/?code=CZE","title":{"cs":"Zdraví","en":"Health"}},{"slug":"deficits","path":"deep-dives/deficits/","title":{"cs":"Schodky vlád od roku 1950","en":"Government deficits since 1950"}},{"slug":"job-market","path":"deep-dives/job-market/?country=USA","title":{"cs":"Kde lidé pracují a kdo je zaměstnává","en":"Where people work and who employs them"}}];
  const reportIconsPath = "assets/psd-icons.svg?v=dab93be52a8bc73cac9eb364f2b79921312e2039470d61dbe9e8573a3915fdca";
  const reportIconOverrides = {};
  const reportMenuGroups = [{"id":"services","title":{"cs":"Veřejné služby","en":"Public services"},"reports":[{"slug":"health","path":"deep-dives/health/?code=CZE","title":{"cs":"Zdraví","en":"Health"}},{"slug":"education","path":"deep-dives/education/","title":{"cs":"Školství","en":"Education"}},{"slug":"transportation","path":"deep-dives/transportation/?code=CZE","title":{"cs":"Doprava","en":"Transportation"}},{"slug":"defense","path":"deep-dives/defense/?code=USA","title":{"cs":"Výdaje na obranu","en":"Defense spending"}},{"slug":"funding","path":"deep-dives/funding/","title":{"cs":"Jak peníze dorazí ke službám","en":"How money reaches services"}},{"slug":"water-resilience","path":"deep-dives/water-resilience/","title":{"cs":"Voda v krajině","en":"Water in the landscape"},"country":"CZE"}]},{"id":"budgets","title":{"cs":"Rozpočty, daně a vláda","en":"Budgets, taxes and government"},"reports":[{"slug":"revenue","path":"deep-dives/revenue/?code=CZE","title":{"cs":"Odkud stát bere peníze","en":"Where the state gets its money"}},{"slug":"tax-burden","path":"deep-dives/tax-burden/?code=CZE","title":{"cs":"Daňové zatížení","en":"Tax burden"}},{"slug":"deficits","path":"deep-dives/deficits/","title":{"cs":"Schodky vlád od roku 1950","en":"Government deficits since 1950"}},{"slug":"eu-budget","path":"deep-dives/eu-budget/?code=CZE","title":{"cs":"Peníze mezi zeměmi a EU","en":"Money between countries and the EU"}},{"slug":"capital-cities","path":"deep-dives/capital-cities/?city=prague-cz","title":{"cs":"Hlavní města","en":"Capital cities"}},{"slug":"european-politics","path":"deep-dives/european-politics/?code=CZE","title":{"cs":"Sliby vlád a veřejný dluh","en":"Government promises and public debt"}},{"slug":"budget-planner","path":"deep-dives/budget-planner/","title":{"cs":"Plánovač rozpočtu 2027","en":"2027 budget planner"},"country":"CZE"}]},{"id":"people","title":{"cs":"Lidé a práce","en":"People and work"},"reports":[{"slug":"job-market","path":"deep-dives/job-market/?country=USA","title":{"cs":"Kde lidé pracují a kdo je zaměstnává","en":"Where people work and who employs them"}},{"slug":"public-employment","path":"deep-dives/public-employment/","title":{"cs":"Veřejná zaměstnanost","en":"Public employment"},"country":"CZE"},{"slug":"redistribution","path":"deep-dives/redistribution/?code=CZE","title":{"cs":"Daně, transfery a příjmová nerovnost","en":"Taxes, transfers and income inequality"}},{"slug":"ageing","path":"deep-dives/ageing/?code=CZE","title":{"cs":"Stárnutí populace","en":"Population ageing"}},{"slug":"migration","path":"deep-dives/migration/","title":{"cs":"Evropská migrace","en":"European migration"}},{"slug":"rosling","path":"deep-dives/rosling/","title":{"cs":"Zdraví a bohatství: pocta Hansi Roslingovi","en":"Health and wealth: a tribute to Hans Rosling"}}]},{"id":"economy","title":{"cs":"Ekonomika a průmysl","en":"Economy and industry"},"reports":[{"slug":"economy","path":"deep-dives/economy/?code=CZE","title":{"cs":"Ekonomika a rozpočet","en":"Economy and the budget"}},{"slug":"industry","path":"deep-dives/industry/?code=CZE&channel=eurostat","title":{"cs":"Průmysl měsíc po měsíci","en":"Industry month by month"}},{"slug":"industrial-diagnostics","path":"deep-dives/industry/diagnostics/","title":{"cs":"Co brzdí továrny","en":"What holds factories back"}},{"slug":"state-owned-enterprises","path":"deep-dives/state-owned-enterprises/","title":{"cs":"Státní podniky","en":"State-owned enterprises"}},{"slug":"economic-flows","path":"deep-dives/economic-flows/","title":{"cs":"Peněžní toky Česka","en":"Czech money flows"},"country":"CZE"}]},{"id":"trade","title":{"cs":"Obchod","en":"Trade"},"reports":[{"slug":"trade","path":"deep-dives/trade/?code=DEU","title":{"cs":"Zahraniční obchod","en":"Foreign trade"}},{"slug":"product-markets","path":"deep-dives/product-markets/","title":{"cs":"Globální produktové trhy","en":"Global product markets"}},{"slug":"energy-trade","path":"deep-dives/energy-trade/","title":{"cs":"Světový obchod s ropou a plynem","en":"World oil and gas trade"}},{"slug":"automotive","path":"deep-dives/automotive/","title":{"cs":"Obchod s auty a nákladními vozy","en":"Car and truck trade"}},{"slug":"russia-trade","path":"deep-dives/russia-trade/","title":{"cs":"Obchod kolem Ruska","en":"Trade around Russia"}}]}];
  const storyReportPaths = ["/deep-dives/digital-spillover/","/deep-dives/money/cze/","/deep-dives/money/usa/"];
/* END GENERATED REPORT MENU */
  const language = () => document.documentElement.lang === "en" ? "en" : "cs";
  const href = (path, lang = language()) => `${assetRoot}${path}${path.includes("?") ? "&" : "?"}lang=${lang}`;
  const countryHref = (code, lang = language()) => window.PSDCountryRoutes?.href
    ? window.PSDCountryRoutes.href(code, lang)
    : `/countries/${countrySlugs[code] || String(code).toLowerCase()}?lang=${lang}`;
  // These levels mirror the published municipal contracts: a searchable directory,
  // municipality-level headline finance, and native itemized budget lines.
  const itemizedMunicipalities = new Set(["BOL","BRA","CHL","CZE","DNK","SLV","FIN","FRA","GEO","GTM","ITA","JPN","MEX","NLD","NOR","PER","ESP"]);
  const headlineMunicipalities = new Set(["COL","CRI","DEU","KOR","USA"]);
  const municipalityDepth = (code) => itemizedMunicipalities.has(code) ? 3 : headlineMunicipalities.has(code) ? 2 : 1;
  const depthIcon = (depth, t, legend = false) => {
    const labels = [t.depthDirectory, t.depthHeadline, t.depthItemized];
    return `<span class="municipal-depth municipal-depth-${depth}${legend ? " municipal-depth-legend" : ""}" aria-label="${labels[depth - 1]}" title="${labels[depth - 1]}"><i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i>${legend ? `<em>${labels[depth - 1]}</em>` : ""}</span>`;
  };

  // country-names.js holds the current names and the former ones people still search for.
  // The menu works without it, so a failed load never blocks the country list.
  const loadCountryNames = () => window.PSDCountryNames ? Promise.resolve() : new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = `${assetRoot}country-names.js?v=20261226-weo-2025`;
    script.onload = script.onerror = () => resolve();
    document.head.append(script);
  });

  let coverageLoaded = false;
  // The coverage contract is 765 KB and only fills the country dropdown, so it loads once
  // the menu is first opened rather than on every page view, and stays cacheable.
  function loadCoverage() {
    if (coverageLoaded) return;
    coverageLoaded = true;
    Promise.all([
      fetch(`${assetRoot}data/countries/profiles/country-parity.v2.json`).then((response) => {
        if (!response.ok) throw new Error(`Country coverage ${response.status}`);
        return response.json();
      }),
      loadCountryNames(),
    ])
      .then(([coverage]) => {
        if (!Array.isArray(coverage.countries) || !coverage.countries.length) return;
        window.PSDCountryNames?.apply(coverage.countries);
        countries = coverage.countries.map((country) => [country.country_code, country.name_cs, country.name_en, (country.iso2 || "").toLowerCase()]);
        const menu = document.querySelector(`${HEADER_TAG} .country-menu:not(.municipality-menu)`);
        const open = Boolean(menu?.open), query = menu?.querySelector(".country-menu-search input")?.value || "";
        refresh();
        if (!open) return;
        const reopened = document.querySelector(`${HEADER_TAG} .country-menu:not(.municipality-menu)`);
        if (!reopened) return;
        reopened.open = true;
        const search = reopened.querySelector(".country-menu-search input");
        if (!search) return;
        search.value = query;
        if (query) search.dispatchEvent(new Event("input"));
        search.focus();
      })
      .catch(() => { coverageLoaded = false; });
  }

  function activeSection(host) {
    if (host.dataset.section) return host.dataset.section;
    const path = location.pathname;
    const page = path.split("/").pop() || "index.html";
    if (path.includes("/stories/") || storyReportPaths.includes(path.replace(/index\.html$/, ""))) return "stories";
    if (path.includes("/deep-dives/")) return "deep-dives";
    if (path.includes("/municipalities/") || path.includes("/cz/mesta/") || path.includes("/cz/municipalities/") || path.includes("/cz/kraje/") || ["municipalities.html", "eu-capitals.html", "cz-obce.html"].includes(page)) return "cities";
    if (path.includes("/countries/") || ["country.html", "cesky-rozpocet.html", "money-flow.html", "cesko.html"].includes(page)) return "country";
    if (page === "comparison.html") return "compare";
    if (page === "map.html") return "map";
    if (page === "methodology.html") return "method";
    if (page === "about.html") return "about";
    return "home";
  }

  class PsdSiteHeader extends HTMLElement {
    connectedCallback() {
      if (this.dataset.ready) return;
      this.dataset.ready = "true";
      this.renderShell();
      this.renderNavigation();
    }

    renderShell() {
      const municipal = document.body.classList.contains("cz-budget-page");
      const budget = location.pathname.endsWith("/cesky-rozpocet.html");
      this.innerHTML = `<header class="site-header compact-header has-global-nav${municipal ? " cz-header" : ""}">
        <a class="brand" id="${budget ? "budget-home-link" : "home-link"}" href="${href("")}" aria-label="Public Spending Data"><img class="brand-logo" src="${assetRoot}assets/logo-lockup.svg?v=20260824-archivo-lockup" width="190" height="48" alt="" aria-hidden="true"></a>
        <nav class="global-nav" aria-label=""></nav>
        <a class="header-search" href="${href("")}#home-search" aria-label=""></a>
        <div class="lang-switch municipality-lang-switch municipal-lang-switch" role="group" aria-label=""><button type="button" data-lang="cs" data-budget-lang="cs" data-deep-lang="cs" aria-pressed="false">CS</button><span aria-hidden="true">/</span><button type="button" data-lang="en" data-budget-lang="en" data-deep-lang="en" aria-pressed="false">EN</button></div>
      </header>`;
      this.querySelector(".header-search")?.addEventListener("click", (event) => {
        // On the homepage the search field is on this page: focus it instead of reloading.
        const input = document.getElementById("home-search-input");
        if (!input) return;
        event.preventDefault();
        input.scrollIntoView({ block: "center" });
        input.focus({ preventScroll: true });
      });
      this.addEventListener("keydown", (event) => {
        if (event.key !== "Escape" || event.defaultPrevented) return;
        const menu = this.querySelector(".global-nav > details[open]");
        if (!menu) return;
        event.preventDefault();
        menu.open = false;
        menu.querySelector("summary")?.focus();
      });
    }

    renderNavigation() {
      const lang = language();
      const t = copy[lang];
      const nav = this.querySelector(".global-nav");
      if (!nav) return;
      const municipalityLegend = `<div class="municipal-depth-key"><strong>${t.coverageDepth}</strong>${depthIcon(1,t,true)}${depthIcon(2,t,true)}${depthIcon(3,t,true)}</div>`;
      const escapeText = value => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
      // The tag stays with the last word, so it never wraps onto a line of its own.
      const withCountryTag = title => { const words = title.split(" "), last = words.pop(); return `${escapeText(words.join(" "))} <span class="report-country-end">${escapeText(last)} <abbr class="report-country-tag" title="${t.czechFocus}">CZ</abbr></span>`; };
      const reportGroups = reportMenuGroups.map(group => `<details class="report-menu-group" data-report-topic="${group.id}" open><summary><span>${escapeText(group.title[lang])}</span><span class="report-topic-count">${group.reports.length}</span><span class="menu-chevron" aria-hidden="true">⌄</span></summary><ul>${group.reports.map(report => `<li><a data-report-slug="${report.slug}" href="${href(report.path, lang)}"><img alt="" width="21" height="21" aria-hidden="true" focusable="false" src="${assetRoot}${reportIconOverrides[report.slug] || reportIconsPath+"#"+report.slug}"><span>${report.country ? withCountryTag(report.title[lang]) : escapeText(report.title[lang])}</span></a></li>`).join("")}</ul></details>`).join("");
      const startLinks = `<div class="report-start-links"><strong>${t.startHere}</strong>${reportStart.map(report => `<a data-report-start="${report.slug}" href="${href(report.path, lang)}">${escapeText(report.title[lang])}<span aria-hidden="true">→</span></a>`).join("")}</div>`;
      const reportsMenu = `<details class="reports-menu" data-global-nav="deep-dives"><summary><span class="menu-label">${t.deepDives}</span><span class="menu-chevron" aria-hidden="true">⌄</span></summary><div class="reports-menu-panel menu-sheet"><div class="reports-menu-head menu-side"><div class="menu-side-inner"><span class="menu-side-title">${t.deepDives}</span><span class="menu-side-meta">${t.reportsCount(reportMenuGroups.reduce((sum, group) => sum + group.reports.length, 0), reportMenuGroups.length)}</span><a class="reports-menu-all" href="${href("deep-dives/", lang)}">${t.allDeepDives}<span aria-hidden="true">→</span></a>${startLinks}</div></div><div class="reports-menu-groups">${reportGroups}</div></div></details>`;
      const contextCountry = String(document.body.dataset.countryCode || "").toUpperCase();
      const methodologyHref = contextCountry
        ? `${href("methodology.html", lang)}&country=${encodeURIComponent(contextCountry)}#sources`
        : href("methodology.html", lang);
      nav.setAttribute("aria-label", t.navigation);
      const directory = (municipal) => {
        const rows = municipal ? municipalityCountries : countries;
        const title = municipal ? t.cities : t.country;
        const label = municipal ? t.municipalityMatches : t.countryMatches;
        const searchLabel = municipal ? t.searchMunicipality : t.searchCountry;
        const side = municipal ? municipalityLegend : `<div class="menu-side-links">
          <a class="capital-menu-feature" href="${href("cesky-rozpocet.html", lang)}"><b>CZ+</b><span>${t.czechBudget}</span></a>
          <a class="capital-menu-feature" href="${href("money-flow.html", lang)}"><b>↗</b><span>${t.followMoney}</span></a>
        </div>`;
        return `<summary><span class="menu-label">${title}</span><span class="menu-chevron" aria-hidden="true">⌄</span></summary>
          <div class="country-menu-panel menu-sheet">
            <div class="menu-side"><div class="menu-side-inner"><div class="country-menu-head">
              <span class="menu-side-title">${title}</span><span class="menu-side-meta">${rows.length} ${label}</span>
              <a class="menu-side-cta" href="${municipal ? href("municipalities/", lang) : assetRoot + "?lang=" + lang + "#countries"}">${municipal ? t.allMunicipalities : t.all}<span aria-hidden="true">→</span></a>
            </div>${side}</div></div>
            <div class="country-menu-body">
              <label class="country-menu-search">
                <input type="search" aria-label="${searchLabel}" autocomplete="off" spellcheck="false" placeholder="${t.searchCountryPlaceholder}">
                <output aria-live="polite">${rows.length} ${label}</output>
              </label>
              <p class="country-menu-empty" hidden>${t.noCountryMatches}</p>
              <div class="country-groups"></div>
            </div>
          </div>`;
      };
      nav.innerHTML = `<details class="country-menu" data-global-nav="country">${directory(false)}</details>
        <details class="country-menu municipality-menu" data-global-nav="cities">${directory(true)}</details>
        <a href="${href("comparison.html", lang)}" data-global-nav="compare">${t.compare}</a><a href="${href("map.html", lang)}" data-global-nav="map">${t.map}</a>${reportsMenu}<a href="${href("stories/", lang)}" data-global-nav="stories">${t.stories}</a><a href="${methodologyHref}" data-global-nav="method">${t.method}</a><a href="${href("about.html", lang)}" data-global-nav="about">${t.about}</a>`;
      const active = activeSection(this);
      const activeItem = nav.querySelector(`[data-global-nav="${active}"]`);
      activeItem?.classList.add("active");
      if (activeItem?.matches("a")) activeItem.setAttribute("aria-current", "page");
      if (active === "country") nav.querySelector(".country-menu")?.classList.add("active");
      if (active === "cities") nav.querySelector(".municipality-menu")?.classList.add("active");
      const fold = value => value.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase(lang);
      const collator = new Intl.Collator(lang);
      nav.querySelectorAll(".country-menu").forEach(menu => {
        const municipal = menu.classList.contains("municipality-menu");
        const search = menu.querySelector(".country-menu-search input");
        const output = menu.querySelector(".country-menu-search output");
        const empty = menu.querySelector(".country-menu-empty");
        const groups = menu.querySelector(".country-groups");
        const units = lang === "en" ? (municipal ? ["country","countries","countries"] : ["profile","profiles","profiles"])
          : (municipal ? ["země","země","zemí"] : ["profil","profily","profilů"]);
        const name = row => row[lang === "en" ? 2 : 1];
        const rows = [...(municipal ? municipalityCountries : countries)].sort((a,b) => collator.compare(name(a), name(b)));
        const link = row => {
          const [code, , , flag, slug] = row;
          const destination = !municipal ? countryHref(code, lang) : slug
            ? `${assetRoot}municipalities/${slug}/?lang=${lang}`
            : `${assetRoot}municipalities/?lang=${lang}&country=${code}#directory`;
          const image = flag ? `<img src="${assetRoot}assets/flags/${flag}.svg" alt="" loading="lazy" decoding="async">` : "";
          return `<a href="${destination}" data-country-code="${code}">${image}<span>${escapeText(name(row))}</span>${municipal ? depthIcon(municipalityDepth(code), t) : ""}</a>`;
        };
        const grouped = continents.map(({id, title}) => {
          const members = rows.filter(([code]) => (continentByCode.get(code) || "other") === id);
          if (!members.length) return "";
          if (id === "north") members.sort(([a],[b]) => Number(b === "USA") - Number(a === "USA"));
          return `<div class="country-group" data-continent="${id}">
            <h3>${title[lang]}<span>${members.length}</span></h3>
            <div class="continent-links" style="--half:${Math.ceil(members.length / 2)}">${members.map(link).join("")}</div>
          </div>`;
        }).join("");
        groups.innerHTML = grouped;
        const filter = () => {
          const query = fold(search.value);
          const matches = query ? rows.filter(row => fold(name(row)).includes(query) ||
            row[0].toLowerCase() === query || window.PSDCountryNames?.matches(row[0], query)) : rows;
          groups.classList.toggle("searching", Boolean(query));
          groups.innerHTML = query ? matches.map(link).join("") : grouped;
          const n = matches.length;
          output.textContent = `${n} ${units[n === 1 ? 0 : n >= 2 && n <= 4 ? 1 : 2]}`;
          empty.hidden = matches.length !== 0;
          // Keep the search in view even after scrolling through a long continent.
          const panel = menu.querySelector(".country-menu-panel");
          panel.scrollTop = Math.min(panel.scrollTop, groups.parentElement.offsetTop);
        };
        search.addEventListener("input", filter);
        search.addEventListener("keydown", event => {
          if (event.key === "Enter") {
            const links = groups.querySelectorAll("a");
            if (links.length === 1) { event.preventDefault(); links[0].click(); }
          } else if (event.key === "Escape") {
            event.preventDefault();
            if (search.value) { search.value = ""; filter(); }
            else { menu.open = false; menu.querySelector("summary").focus(); }
          }
        });
      });
      // Topic accordions keep a small-screen menu short; the desktop menu shows all links.
      this.reportMedia?.removeEventListener("change", this.syncReportTopics);
      this.reportMedia = matchMedia("(max-width: 600px)");
      this.syncReportTopics = () => nav.querySelectorAll(".report-menu-group").forEach(group => { group.open = !this.reportMedia.matches; });
      this.syncReportTopics();
      this.reportMedia.addEventListener("change", this.syncReportTopics);
      const currentPath = location.pathname.replace(/index\.html$/, "");
      nav.querySelectorAll(".reports-menu-panel a").forEach(link => {
        if (new URL(link.href).pathname.replace(/index\.html$/, "") !== currentPath) return;
        if (!["type", "country"].some(key => new URLSearchParams(location.search).get(key))) link.setAttribute("aria-current", "page");
      });
      this.querySelector(".lang-switch")?.setAttribute("aria-label", t.language);
      const searchLink = this.querySelector(".header-search");
      if (searchLink) {
        searchLink.setAttribute("aria-label", t.search);
        searchLink.setAttribute("title", t.search);
        searchLink.setAttribute("href", `${href("", lang)}#home-search`);
      }
      const languagePending = document.documentElement.hasAttribute("data-language-pending");
      this.querySelectorAll("[data-lang]").forEach((button) => {
        const selected = button.dataset.lang === lang;
        // The paint guard treats an active language control as proof that the
        // page translator has finished. Do not claim readiness on its behalf.
        button.classList.toggle("active", selected && !languagePending);
        button.setAttribute("aria-pressed", String(selected));
      });
      this.querySelector(".brand")?.setAttribute("href", href("", lang));
      nav.querySelectorAll(":scope > details").forEach((details) => details.addEventListener("toggle", () => {
        if (!details.open) return;
        if (details.matches(".country-menu:not(.municipality-menu)")) loadCoverage();
        nav.querySelectorAll(":scope > details[open]").forEach((other) => { if (other !== details) other.open = false; });
        const close = (event) => { if (!details.contains(event.target)) { details.open = false; document.removeEventListener("pointerdown", close); } };
        setTimeout(() => document.addEventListener("pointerdown", close), 0);
      }));
      document.dispatchEvent(new CustomEvent("psd:shared-header-ready", { detail: { host: this } }));
    }
  }

  const headerStylesHref = `${assetRoot}site-header.css?v=31ddb640aef7d57218f9c549e31ff06fd435c234b66a613765ae06223bd16e95`;
  const existingHeaderStyles = document.querySelector("link[data-psd-site-header]") || stylesheet(headerStylesHref);
  if (existingHeaderStyles) {
    existingHeaderStyles.dataset.psdSiteHeader = "true";
    if (existingHeaderStyles.href !== headerStylesHref) existingHeaderStyles.href = headerStylesHref;
  } else {
    const styles = document.createElement("link");
    styles.rel = "stylesheet";
    styles.href = headerStylesHref;
    styles.dataset.psdSiteHeader = "true";
    document.head.append(styles);
  }
  if (!customElements.get(HEADER_TAG)) customElements.define(HEADER_TAG, PsdSiteHeader);

  function ensureSharedHeader() {
    const existing = document.querySelector(HEADER_TAG);
    if (existing) return existing;
    const legacy = document.querySelector("body > header.site-header.has-global-nav, body > header.site-header.cz-header");
    const host = document.createElement(HEADER_TAG);
    if (legacy) {
      legacy.hidden = true;
      legacy.dataset.sharedComponentLegacy = "header";
      legacy.insertAdjacentElement("beforebegin", host);
    } else {
      const main = document.querySelector("body > main");
      if (main) main.insertAdjacentElement("beforebegin", host);
      else document.body.prepend(host);
    }
    return host;
  }
  ensureSharedHeader();
  const refresh = () => {
    ensureSharedFooter();
    ensureSharedHeader();
    document.querySelectorAll(HEADER_TAG).forEach((host) => host.renderNavigation());
    sharedComponents.footer?.render?.();
  };
  document.addEventListener("click", (event) => {
    const languageControl = event.target.closest("[data-lang],[data-budget-lang],[data-deep-lang]");
    if (!languageControl) return;
    if (location.pathname.startsWith("/cz/") && languageControl.dataset.lang) {
      try { localStorage.setItem("psd-lang", languageControl.dataset.lang); } catch {}
      const next = new URL(location.href);
      next.searchParams.set("lang", languageControl.dataset.lang);
      location.href = `${next.pathname}${next.search}${next.hash}`;
      return;
    }
    setTimeout(() => {
      const requested = languageControl.dataset.lang || languageControl.dataset.budgetLang || languageControl.dataset.deepLang;
      // Older pages translate in their own click handlers. Pages that only listen
      // for language events still need a working toggle: load their translated
      // page while retaining its selected country, filters and section.
      if (["cs", "en"].includes(requested) && language() !== requested) {
        try { localStorage.setItem("psd-lang", requested); } catch {}
        const next = new URL(location.href);
        next.searchParams.set("lang", requested);
        location.href = `${next.pathname}${next.search}${next.hash}`;
        return;
      }
      document.querySelectorAll(HEADER_TAG).forEach((host) => host.renderNavigation());
    }, 0);
  });
  const languageObserver = new MutationObserver(() => {
    if (document.documentElement.lang === document.documentElement.dataset.navLang) return;
    document.documentElement.dataset.navLang = document.documentElement.lang;
    document.querySelectorAll(HEADER_TAG).forEach((host) => host.renderNavigation());
  });
  languageObserver.observe(document.documentElement, { attributes:true, attributeFilter:["lang"] });
  document.documentElement.dataset.navLang = document.documentElement.lang;
  sharedComponents.navigation = { refresh, observer: languageObserver, loadCoverage };

  const contextRail = document.querySelector(".context-rail");
  if (contextRail) {
    // The country dashboard replaces the rail markup after this script runs, so the
    // spy re-binds whenever the rail is regenerated and marks the active link with the
    // aria-current value the stylesheet matches.
    let targets = [];
    const updateRail = () => {
      const current = [...targets].reverse().find(({ section }) => section.getBoundingClientRect().top <= 150) || targets[0];
      targets.forEach(({ link, section }) => {
        if (section === current?.section) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    };
    const bindRail = () => {
      targets = [...contextRail.querySelectorAll("a")]
        .map((link) => ({ link, section: link.hash ? document.getElementById(link.hash.slice(1)) : null }))
        .filter(({ section }) => section);
      updateRail();
    };
    bindRail();
    new MutationObserver(bindRail).observe(contextRail, { childList:true });
    addEventListener("scroll", updateRail, { passive:true });
  }
})();
