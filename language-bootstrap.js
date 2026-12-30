(() => {
  if (window.__psdLanguageBootstrap) return;
  window.__psdLanguageBootstrap = true;

  const assetRoot = document.currentScript?.src ? new URL(".", document.currentScript.src).href : "/";
  if (!document.querySelector('link[data-portal-ui]')) {
    const portalStyles = document.createElement("link");
    portalStyles.rel = "stylesheet";
    portalStyles.href = `${assetRoot}portal-ui.css?v=20260824-logo-120`;
    portalStyles.dataset.portalUi = "true";
    document.head.append(portalStyles);
  }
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
  if (!document.querySelector('script[data-portal-ui]')) {
    const portalScript = document.createElement("script");
    portalScript.src = `${assetRoot}portal-ui.js?v=20260823`;
    portalScript.async = false;
    portalScript.dataset.portalUi = "true";
    document.head.append(portalScript);
  }

  const supported = new Set(["cs", "en"]);
  const requested = new URLSearchParams(location.search).get("lang");
  let stored = null;
  try { stored = localStorage.getItem("psd-lang"); } catch {}

  const initial = document.documentElement.lang || "cs";
  const isHomepage = location.pathname === "/" || location.pathname === "/index.html";
  const defaultLanguage = isHomepage ? "en" : (supported.has(initial) ? initial : "cs");
  const language = supported.has(requested) ? requested : (supported.has(stored) ? stored : defaultLanguage);
  document.documentElement.lang = language;

  // This is the single language authority for independently rendered modules.
  // Page scripts should read the resolved document language instead of
  // re-resolving URL, storage and fallback rules on their own.
  const current = () => document.documentElement.lang === "en" ? "en" : "cs";
  const set = (next, { persist = false } = {}) => {
    if (!supported.has(next)) return current();
    document.documentElement.lang = next;
    if (persist) {
      try { localStorage.setItem("psd-lang", next); } catch {}
    }
    dispatchEvent(new CustomEvent("psdlanguagechange", { detail: { lang: next } }));
    return next;
  };
  window.PSDLanguage = Object.freeze({ current, set, defaultLanguage });

  // Keep the document metadata bilingual as well as the visible page. Most of
  // the site is static HTML enhanced by page-specific translators, so without
  // this layer the English UI could still publish a Czech title/description
  // and vice versa. Social cards deliberately use language-neutral artwork.
  const metadata = {
    "/": {
      cs: ["Public Spending Data — veřejné rozpočty v souvislostech", "Porovnejte finance zemí, projděte rozpočty obcí a otevřete původní zdroje."],
      en: ["Public Spending Data — public budgets in context", "Compare national finances, inspect municipal budgets and open the original sources."],
    },
    "/index.html": {
      cs: ["Public Spending Data — veřejné rozpočty v souvislostech", "Porovnejte finance zemí, projděte rozpočty obcí a otevřete původní zdroje."],
      en: ["Public Spending Data — public budgets in context", "Compare national finances, inspect municipal budgets and open the original sources."],
    },
    "/comparison.html": {
      cs: ["Srovnání veřejných rozpočtů — Public Spending Data", "Porovnejte harmonizované ukazatele veřejných financí mezi zeměmi od roku 2005."],
      en: ["Compare public budgets — Public Spending Data", "Compare harmonised public-finance indicators across countries since 2005."],
    },
    "/map.html": {
      cs: ["Mapa veřejných výdajů — Public Spending Data", "Porovnejte obranu, školství, zdravotnictví a další veřejné výdaje přímo na mapě světa."],
      en: ["Public spending map — Public Spending Data", "Compare defence, education, health and other public spending directly on a world map."],
    },
    // Keep this in step with the statusCopy pageTitle/pageIntro in site-pages.js.
    // coverage-map.js deliberately no longer writes document.title itself: the
    // observer below would revert it and the two writers would fight.
    "/methodology.html": {
      cs: ["Pokrytí — Public Spending Data", "Co publikujeme podle země, sekce, období a primárního zdroje."],
      en: ["Coverage — Public Spending Data", "What we publish by country, section, period and primary source."],
    },
    "/about.html": {
      cs: ["O projektu — Public Spending Data", "O projektu Public Spending Data a neziskové organizaci Hlidac statu, z.u."],
      en: ["About — Public Spending Data", "About Public Spending Data and the nonprofit organisation Hlidac statu, z.u."],
    },
    "/country.html": {
      cs: [null, "Detailní fiskální profil země, makroekonomické ukazatele a primární rozpočtové zdroje."],
      en: [null, "A detailed country fiscal profile, macroeconomic indicators and primary budget sources."],
    },
    "/eu-capitals.html": {
      cs: ["Evropská hlavní města — rozpočty, obyvatelé a cestovní ruch", "Rozpočty 27 hlavních měst EU a Londýna v eurech i místních měnách, doplněné o počet obyvatel a statistiky cestovního ruchu."],
      en: ["European capitals — budgets, population and tourism", "Budgets of the 27 EU capitals and London in euros and local currencies, with population and tourism statistics."],
    },
    "/municipalities/": {
      cs: ["Rozpočty obcí podle zemí — Public Spending Data", "Najděte obec v Evropě, Asii nebo Americe, zkontrolujte dostupné roky a otevřete její rozpočet."],
      en: ["Municipal budgets by country — Public Spending Data", "Find a municipality in Europe, Asia or the Americas, check which years are available and open its budget."],
    },
    "/municipalities/czechia/": {
      cs: ["České obce — Public Spending Data", "Přehledy, dlouhé rozpočtové řady měst a úplný adresář všech 6 254 českých obcí."],
      en: ["Czech municipalities — Public Spending Data", "Insights, long-run city budgets and a complete directory of all 6,254 Czech municipalities."],
    },
    "/deep-dives/": {
      cs: ["Reporty | Public Spending Data", "Tematické reporty propojují veřejné rozpočty s infrastrukturou a kapacitou veřejných služeb."],
      en: ["Reports | Public Spending Data", "Cross-country reports connect public budgets with infrastructure and public-service capacity."],
    },
    "/deep-dives/transportation/": {
      cs: ["Výdaje na dopravu — Public Spending Data", "Srovnání výdajů na dopravu, silnic, dálnic a růstu sítě podle zemí."],
      en: ["Transport spending — Public Spending Data", "Compare transportation spending, roads, motorways and network growth by country."],
    },
    "/deep-dives/health/": {
      cs: ["Financování zdravotnictví — Public Spending Data", "Srovnání výdajů na zdraví, financování, poskytovatelů, lůžek a kapacity systému podle zemí."],
      en: ["Health-care funding — Public Spending Data", "Compare health spending, financing, providers, hospital beds and system capacity by country."],
    },
    "/deep-dives/state-owned-enterprises/": {
      cs: ["Největší státní podniky — Public Spending Data", "Zdrojovaný katalog největších státem ovládaných podniků v deseti zemích s výnosy za rok 2024 v eurech."],
      en: ["Largest state-owned enterprises — Public Spending Data", "A sourced catalogue of the largest state-controlled companies across ten countries, with 2024 revenue converted to euros."],
    },
    "/deep-dives/ageing/": {
      cs: ["Stárnutí populace — Public Spending Data", "Oficiální populační projekce a kalkulačka demografické závislosti pro 195 zemí; fiskální prognózy neděláme."],
      en: ["Population ageing — Public Spending Data", "Official population projections and a demographic dependency calculator for 195 countries; we do not forecast fiscal outcomes."],
    },
    "/deep-dives/capital-cities/": {
      cs: ["Hlavní města: rozpočty a hosté na noc — Public Spending Data", "Kolik hostů na noc a kolik plánovaných výdajů připadá na obyvatele ve 27 hlavních městech EU a v Londýně."],
      en: ["Capital cities: budgets and overnight guests — Public Spending Data", "Overnight guests and planned spending per resident in the 27 EU capitals and London."],
    },
    "/deep-dives/revenue/": {
      cs: ["Odkud stát bere peníze — Public Spending Data", "Daňový mix, první příjemce každé daně a cesta k obecním rozpočtům v 64 zemích podle OECD."],
      en: ["Where the state gets its money — Public Spending Data", "The tax mix, the first recipient of each tax and the path to municipal budgets across 64 countries, based on OECD data."],
    },
    "/deep-dives/migration/": {
      cs: ["Evropská migrace v čase — Public Spending Data", "Přistěhování, vystěhování a rozhodnutí o statusu ochrany ve 33 evropských zemích podle Eurostatu."],
      en: ["European migration over time — Public Spending Data", "Immigration, emigration and protection-status decisions across 33 European countries, based on Eurostat."],
    },
    "/deep-dives/industry/": {
      cs: ["Průmysl měsíc po měsíci — Public Spending Data", "Odvětvový vývoj průmyslu v jednotlivých zemích. Měsíční a roční statistiky z národních úřadů i Eurostatu."],
      en: ["Industry month by month — Public Spending Data", "Industrial production by country and sector. Monthly and annual statistics from national sources and Eurostat."],
    },
    "/deep-dives/job-market/": {
      cs: ["Struktura práce v roce 2024 — Public Spending Data", "Šest zemí, všech 45 druhů služeb, veřejní zaměstnavatelé a postavení lidí na trhu práce."],
      en: ["The 2024 job market — Public Spending Data", "Six countries, all 45 service divisions, public employers and labour-force status."],
    },
    "/deep-dives/economy/": {
      cs: ["Ekonomika a rozpočet — Public Spending Data", "Jak se v 17 zemích pohybovaly rozpočty s ekonomikou: růst, saldo, dluh, inflace a nezaměstnanost, s porovnáním krizí 2009 a 2020."],
      en: ["Economy and the budget — Public Spending Data", "How budgets moved with the economy in 17 countries: growth, balance, debt, inflation and unemployment, with the 2009 and 2020 downturns compared."],
    },
    "/deep-dives/digital-spillover/": {
      cs: ["Digitální hodnota: co zůstává doma — Public Spending Data", "Scénářový model digitální hodnoty pro deset ekonomik, který odděluje zdrojová data od otevřených předpokladů."],
      en: ["Digital value: what stays at home — Public Spending Data", "A ten-economy digital-value scenario that separates sourced data from open assumptions."],
    },
    "/deep-dives/money/cze/": {
      cs: ["Kam šly peníze? Česko — Public Spending Data", "Česká peněžní zásoba, kupní síla a zásahy České národní banky v jednom zdrojovaném reportu."],
      en: ["Where did the money go? Czechia — Public Spending Data", "Czech money supply, purchasing power and Czech National Bank interventions in one sourced report."],
    },
    "/deep-dives/money/usa/": {
      cs: ["Kam šly peníze? Spojené státy — Public Spending Data", "Americká peněžní zásoba, kupní síla a zásahy Federálního rezervního systému v jednom zdrojovaném reportu."],
      en: ["Where did the money go? United States — Public Spending Data", "US money supply, purchasing power and Federal Reserve interventions in one sourced report."],
    },
    "/deep-dives/defense/": {
      cs: ["Výdaje na obranu v zemích NATO 1990–2026 — Public Spending Data", "Kolik na obranu vydává každý z 32 členů NATO, rok po roku od roku 1990, vedle Ruska, Číny a Ukrajiny: v dolarech, v podílu na HDP a v podílu na celém NATO."],
      en: ["NATO defense spending by country, 1990–2026 — Public Spending Data", "How much each of the 32 NATO members spends on defense, year by year since 1990, next to Russia, China and Ukraine: in dollars, as a share of GDP and as a share of NATO."],
    },
    "/deep-dives/tax-burden/": {
      cs: ["Daňové zatížení — Public Spending Data", "Daňový klín domácností, firemní sazby, cena uhlíku a místní daňová pravomoc podle OECD."],
      en: ["Tax burden — Public Spending Data", "OECD household tax wedges, corporate rates, carbon pricing and local tax authority."],
    },
    "/deep-dives/redistribution/": {
      cs: ["Daně, transfery a příjmová nerovnost — Public Spending Data", "Srovnání příjmové nerovnosti před daněmi a transfery a po nich; chudoba a sociální výdaje jako oddělený kontext."],
      en: ["Taxes, transfers and income inequality — Public Spending Data", "Income inequality before and after taxes and transfers, with poverty and social spending shown as separate context."],
    },
    "/deep-dives/trade/": {
      cs: ["Zahraniční obchod — Public Spending Data", "Dovoz, vývoz, obchodní bilance, partneři a zboží v interaktivním průzkumníku UN Comtrade."],
      en: ["Foreign trade — Public Spending Data", "Imports, exports, the trade balance, partners and goods in an interactive UN Comtrade explorer."],
    },
    "/deep-dives/product-markets/": {
      cs: ["Globální produktové trhy — Public Spending Data", "Globální obchodní toky podle produktů HS6: kdo dodává, které trhy nakupují a jak se obchod mění v čase."],
      en: ["Global product markets — Public Spending Data", "Global HS6 product flows: who supplies, which markets buy, and how observed trade changes over time."],
    },
    "/deep-dives/budget-planner/": {
      cs: ["Plánovač státního rozpočtu 2027 — Public Spending Data", "Prozkoumejte návrh státního rozpočtu ČR na rok 2027, upravte výdaje a příjmy a sledujte dopad na schodek."],
      en: ["Czech state budget planner 2027 — Public Spending Data", "Explore the proposed 2027 Czech state budget, adjust expenditure and revenue, and see the effect on the deficit."],
    },
    "/cesky-rozpocet.html": {
      cs: ["Public Spending Data — český rozpočet v čase", "Státní rozpočet ČR 2001–2026, tok peněz ve zdravotnictví, benchmark nemocnic, účelové oblasti, kapitoly a demografický tlak do roku 2045."],
      en: ["Public Spending Data — Czech budget over time", "The Czech state budget for 2001–2026, health-system money flows, hospital benchmarks, spending purposes, budget chapters and demographic pressure to 2045."],
    },
    "/cesko.html": {
      cs: ["Stát jako vlastník — Public Spending Data", "Nejziskovější a nejztrátovější státní firmy v Česku a jejich skutečné odvody do státního rozpočtu."],
      en: ["The state as owner — Public Spending Data", "Czech state-owned companies, their financial results and the payments they actually make to the state budget."],
    },
    "/cz/obce/": {
      cs: ["Rozpočty obcí a krajů ČR — Public Spending Data", "Historický vývoj příjmů, výdajů, výsledku hospodaření, stavu účtů a výdajů na obyvatele všech 6 254 obcí."],
      en: ["Czech municipal and regional budgets — Public Spending Data", "Historical revenue, expenditure, fiscal balance, cash and per-capita spending for all 6,254 Czech municipalities."],
    },
    "/cz/municipalities/": {
      cs: ["Rozpočty obcí a krajů ČR — Public Spending Data", "Historický vývoj příjmů, výdajů, výsledku hospodaření, stavu účtů a výdajů na obyvatele všech 6 254 obcí."],
      en: ["Czech municipal and regional budgets — Public Spending Data", "Historical revenue, expenditure, fiscal balance, cash and per-capita spending for all 6,254 Czech municipalities."],
    },
    "/cz/mesta/": {
      cs: ["Rozpočty velkých měst 2006–2025 — Public Spending Data", "Dvacetiletý trend příjmů, výdajů, výsledku hospodaření a stavu účtů 27 velkých českých měst."],
      en: ["Large Czech city budgets, 2006–2025 — Public Spending Data", "Twenty-year revenue, expenditure, fiscal-balance and cash trends for 27 large Czech cities."],
    },
  };
  const socialImage = location.pathname.endsWith("/cesky-rozpocet.html")
    ? "https://publicspendingdata.org/assets/og-budget.png"
    : (location.pathname.endsWith("/cesko.html") || location.pathname.includes("/state-owned-enterprises/"))
      ? "https://publicspendingdata.org/assets/og-cesko.png"
      : location.pathname === "/deep-dives/defense/" ? "https://publicspendingdata.org/assets/og-defense.png"
      : "https://publicspendingdata.org/assets/og.png";
  const ensureMeta = (selector, attributes) => {
    let node = document.head.querySelector(selector);
    if (!node) {
      node = document.createElement("meta");
      Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
      document.head.append(node);
    }
    return node;
  };
  const descriptionNode = () => ensureMeta('meta[name="description"]', { name: "description" });
  const setContent = (node, value) => { if (node.content !== value) node.content = value; };
  const applyMetadata = () => {
    const lang = document.documentElement.lang === "en" ? "en" : "cs";
    const page = metadata[location.pathname];
    if (page) {
      const [title, description] = page[lang];
      if (title && document.title !== title) document.title = title;
      setContent(descriptionNode(), description);
    }
    const description = descriptionNode().content;
    setContent(ensureMeta('meta[property="og:type"]', { property: "og:type" }), "website");
    setContent(ensureMeta('meta[property="og:site_name"]', { property: "og:site_name" }), "Public Spending Data");
    setContent(ensureMeta('meta[property="og:locale"]', { property: "og:locale" }), lang === "en" ? "en_GB" : "cs_CZ");
    setContent(ensureMeta('meta[property="og:title"]', { property: "og:title" }), document.title);
    setContent(ensureMeta('meta[property="og:description"]', { property: "og:description" }), description);
    setContent(ensureMeta('meta[property="og:image"]', { property: "og:image" }), socialImage);
    setContent(ensureMeta('meta[property="og:image:width"]', { property: "og:image:width" }), "1200");
    setContent(ensureMeta('meta[property="og:image:height"]', { property: "og:image:height" }), "630");
    setContent(ensureMeta('meta[property="og:image:alt"]', { property: "og:image:alt" }), lang === "en" ? "Public Spending Data editorial data visualisation" : "Datová vizualizace Public Spending Data");
    setContent(ensureMeta('meta[name="twitter:card"]', { name: "twitter:card" }), "summary_large_image");
    setContent(ensureMeta('meta[name="twitter:title"]', { name: "twitter:title" }), document.title);
    setContent(ensureMeta('meta[name="twitter:description"]', { name: "twitter:description" }), description);
    setContent(ensureMeta('meta[name="twitter:image"]', { name: "twitter:image" }), socialImage);
  };
  let metadataQueued = false;
  const queueMetadata = () => {
    if (metadataQueued) return;
    metadataQueued = true;
    queueMicrotask(() => { metadataQueued = false; applyMetadata(); });
  };
  const startMetadataSync = () => {
    applyMetadata();
    new MutationObserver(queueMetadata).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    new MutationObserver(queueMetadata).observe(document.head, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["content"] });
    addEventListener("budgetlanguagechange", queueMetadata);
    addEventListener("psdlanguagechange", queueMetadata);
  };
  // Some generated pages load this bootstrap as the first child of <head>.
  // Wait until the parser has seen their authored metadata; creating fallback
  // tags earlier would leave a duplicate, empty description before the real one.
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", startMetadataSync, { once: true });
  else startMetadataSync();

  // The static HTML is Czech. When English is preferred, keep it out of the
  // first paint until the page-specific translator marks EN as active.
  // A page also declares data-shell-pending when its static shell is authored for
  // one country and the route may ask for another: the country profile ships as the
  // Czech profile of Czechia, so /countries/ukraine carries the wrong headline and
  // the wrong title in either language until that page rebuilds its own shell.
  const shellPending = document.documentElement.hasAttribute("data-shell-pending");
  if (language === initial && !shellPending) return;
  document.documentElement.dataset.languagePending = language;

  const style = document.createElement("style");
  style.id = "language-paint-guard";
  style.textContent = "html[data-language-pending] { visibility: hidden; }";
  document.head.append(style);

  let observer;
  let timeout;
  const reveal = () => {
    if (!document.documentElement.hasAttribute("data-language-pending")) return;
    document.documentElement.removeAttribute("data-language-pending");
    style.remove();
    observer?.disconnect();
    clearTimeout(timeout);
    // The shared header leaves its language switch unmarked while the page is hidden.
    document.querySelectorAll("psd-site-header .lang-switch [data-lang]").forEach(button =>
      button.classList.toggle("active", button.dataset.lang === language));
  };

  window.psdLanguageReady = reveal;
  addEventListener("psdlanguageready", reveal);
  timeout = setTimeout(reveal, 5000);

  // A shell page calls psdLanguageReady() itself, the moment the URL-derived shell
  // is on screen. The readiness heuristic below would let go far too early there:
  // the page marks its language toggle active while the headline still reads Česko.
  if (shellPending) return;

  // A page whose script never reports that it is ready must not stay blank until the
  // timeout: once everything has loaded, half a second is enough for its translator.
  addEventListener("load", () => setTimeout(reveal, 500), { once: true });

  const activeSelector = [
    `[data-lang="${language}"].active`,
    `[data-budget-lang="${language}"].active`,
    `[data-deep-lang="${language}"].active`,
    `[href*="lang=${language}"][aria-current="true"]`,
  ].join(",");
  const revealWhenReady = () => {
    if (document.documentElement.lang === language && document.querySelector(activeSelector)) reveal();
  };

  observer = new MutationObserver(revealWhenReady);
  observer.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "aria-current", "aria-pressed"] });
  queueMicrotask(revealWhenReady);
})();
