(() => {
  const root = document.querySelector("#product-intelligence");
  if (!root) return;

  const params = new URLSearchParams(location.search);
  const lang = params.get("lang") === "en" || document.documentElement.lang === "en" ? "en" : "cs";
  const copy = {
    cs: {
      nav: "Produktové trhy", headline: "Čína vede v telefonech a bateriích, Tchaj-⁠wan v čipech, Evropa v autech a lécích", headlineWithoutChips: "Čína vede v telefonech a bateriích, Evropa v autech a lécích", headlineNeutral: "Odkud se dováží pět sledovaných produktů",
      shareTitle: "Odkud se zboží dováží: podíl na hodnotě dovozu", shareMarkets: "dovážejících zemí", pickHint: "Kliknutím na produkt zobrazíte podrobnosti.", china: "Čína", euShort: "EU", detailTitle: "Vybraný produkt",
      importsCounted: "započtený dovoz", largestBuyers: "Největší kupující mezi těmito zeměmi", euMembers: "členové EU",
      intraNote: "Podíly EU zahrnují obchod mezi členskými státy.", partialEuNote: "Mezi kupujícími jsou jen ty členské státy EU, které máme v datech.", taiwanNote: "Tchaj-wan není mezi zeměmi původu čipů uveden samostatně.",
      withoutIntra: "Podíl EU bez obchodu mezi členskými státy", taiwanMark: "* Dovoz čipů z Tchaj-wanu jsme doplnili přímo z databáze OSN.", taiwanWhy: "Proč a jak", taiwanTitle: "Tchaj-wan u čipů",
      taiwanNotice: (value, share, china) => `* Tchaj-wan jsme doplnili: ${value} podle hlášení osmi největších kupujících čipů. Nákupy ostatních zemí chybí, takže jeho skutečný podíl bude spíš vyšší než ${share} a podíl Číny nižší než ${china}.`,
      taiwanMethod: (value, base) => `OSN vede Tchaj-wan jako „Ostatní Asie, jinde neuvedeno“ (kód 490) a naše datové vydání tuto skupinu vynechává. K ${base} z vydání jsme proto přičetli ${value}, které za rok 2025 vykázalo osm největších kupujících čipů na této stránce. Do kódu 490 může výjimečně spadnout i jiné území Asie.`,
      taiwanMissing: "OSN vede Tchaj-wan jako „Ostatní Asie, jinde neuvedeno“ (kód 490).", taiwanData: "Údaje OSN, čteno 30. 12. 2026 ↗", taiwanRule: "Vysvětlení OSN ↗",
      inRelease: "z vydání", fromTaiwan: "z Tchaj-wanu*", tableTitle: "Všechny trasy v tabulce", tableValue: "Hodnota (mil. US$)", tableShare: "Podíl", download: "Stáhnout CSV",
      pageTitle: "Globální produktové trhy — Public Spending Data", pageDescription: "Globální obchodní toky podle produktů HS6: odkud se zboží dováží a kdo ho kupuje.",
      overviewNav: "Přehled", positionsNav: "Původ a kupující", flowNav: "Trasy", historyNav: "Vývoj", methodNav: "Metodika",
      geographyLabel: "Země EU", periodLabel: "Rok", euOption: "Dohromady jako EU", countryOption: "Každá zvlášť",
      originsTitle: "Odkud se dováží", marketsTitle: "Kdo kupuje",
      flowTitle: "Odkud a kam zboží míří", comesFrom: "Země původu", goesTo: "Kupující země", flowHint: "Najeďte na trasu nebo na ni klikněte a uvidíte její hodnotu.",
      flowFrom: (product, code, name) => `Kam míří ${product.toLowerCase()} ${({ CHN:"z Číny", EU27:"z EU", DEU:"z Německa", KOR:"z Jižní Koreje", JPN:"z Japonska", USA:"z USA", MYS:"z Malajsie", IND:"z Indie", VNM:"z Vietnamu", CHE:"ze Švýcarska", S19:"z Tchaj-wanu", TWN:"z Tchaj-wanu" })[code] || `(původ: ${name})`}`,
      historyTitle: "Započtený dovoz podle let", euNote: "Podíly EU zahrnují i obchod mezi členskými státy.", coverageNote: "Součty zahrnují jen dovážející země v našich datech, nejde o celý svět.",
      observedValue: "Započtený dovoz", observedCoverage: "Dovážející země", productDefinition: "Celní kód", routes: "tras mezi zeměmi", originCountries: "zemí původu", completeMarkets: "s úplnými daty", partialMarkets: "s částečnými",
      importerReported: "běžné ceny, hlásí dovážející země", annualPoints: "roky v datech", share: "podíl", otherOrigins: "Ostatní země původu", otherMarkets: "Ostatní kupující", eu27: "Evropská unie (EU-27)", euBuyers: "Členové EU v datech", loading: "Načítám data o produktech…", loadError: "Data o produktech se nepodařilo načíst.",
      methodTitle: "Původ není totéž co výrobce", methodIntro: "Čísla hlásí země, které zboží dovážejí. Země původu říká, odkud zboží přišlo, ne kde sídlí značka nebo kdo ho vyrobil.", methodProductTitle: "Co je jeden produkt", methodProductCopy: "Každý produkt je skupina zboží pod jedním celním kódem mezinárodního Harmonizovaného systému (HS 2022). Co do něj patří, najdete u kódu nad žebříčky.", methodCountriesTitle: "Které země se počítají", methodCountriesCopy: "Jen dovážející země v tomto datovém vydání.", methodValueTitle: "Co znamenají dolary", methodValueCopy: "Hodnota zboží na hranici v běžných cenách, bez očištění o inflaci. Dovoz obvykle zahrnuje i dopravu a pojištění.", methodEuTitle: "Obchod uvnitř EU", methodEuCopy: "Zboží, které si členské státy prodají mezi sebou, se počítá jako dovoz. EU proto vychází větší než jen podle prodeje do světa. Podíl bez vnitřního obchodu uvádíme u každého produktu v prvním grafu.", methodCoverageTitle: "Co v součtech chybí", methodCoverageCopy: "Nejsou to světové součty. Vynechán je i původ, který zdroj neuvádí jako konkrétní zemi. U deseti dalších dvojic produktu a kupující země jsme součty porovnali s databází OSN: naše byly nižší o 0 až 6 %. Země navíc mohou zboží vyvézt dál, dovoz tedy není konečná spotřeba.", sourceLabel: "Zdroj",
      countriesCounted: (count, names, others) => `Dovoz hlásí ${count} zemí. Mezi největšími kupujícími se objevují: ${names}. ${others ? `Dalších ${others} je jen v součtech. ` : ""}`, chinaNotBuyer: "Čína mezi uvedenými kupujícími není.",
      areas: { SMARTPHONES:"Chytré telefony", PASSENGER_VEHICLES:"Osobní auta", MEDICAMENTS:"Léky", INTEGRATED_CIRCUITS:"Čipy", ELECTRIC_BATTERIES:"Baterie" },
      definitions: { SMARTPHONES:"Telefony s aplikacemi a internetem. Obyčejné mobily mají jiný kód.", PASSENGER_VEHICLES:"Auta nejvýš pro devět lidí, nová i ojetá, s jakýmkoli pohonem.", MEDICAMENTS:"Léky v dávkách nebo balení pro prodej. Vakcíny a krevní přípravky mají jiný kód (HS 3002).", INTEGRATED_CIRCUITS:"Integrované obvody: procesory, paměti a další čipy prodávané samostatně, ne uvnitř hotových přístrojů.", ELECTRIC_BATTERIES:"Dobíjecí baterie včetně autobaterií. Jednorázové mají jiný kód." },
      countries: { S19:"Tchaj-wan", TWN:"Tchaj-wan", CHN:"Čína", IND:"Indie", VNM:"Vietnam", NLD:"Nizozemsko", KOR:"Jižní Korea", CZE:"Česko", ARE:"Spojené arabské emiráty", IRL:"Irsko", DEU:"Německo", JPN:"Japonsko", MEX:"Mexiko", USA:"USA", ESP:"Španělsko", ITA:"Itálie", SVN:"Slovinsko", CHE:"Švýcarsko", BEL:"Belgie", MYS:"Malajsie", ISR:"Izrael", PHL:"Filipíny", SGP:"Singapur", HUN:"Maďarsko", POL:"Polsko", GBR:"Spojené království", SAU:"Saúdská Arábie", CAN:"Kanada", TUR:"Turecko", AUS:"Austrálie", BRA:"Brazílie", FRA:"Francie" },
    },
    en: {
      nav: "Product markets", headline: "China leads in phones and batteries, Taiwan in chips, Europe in cars and medicines", headlineWithoutChips: "China leads in phones and batteries, Europe in cars and medicines", headlineNeutral: "Where five traded products come from",
      shareTitle: "Where imports come from: share of their value", shareMarkets: "importing countries", pickHint: "Click a product for details.", china: "China", euShort: "EU", detailTitle: "Selected product",
      importsCounted: "imports counted", largestBuyers: "Largest buyers among these countries", euMembers: "EU members",
      intraNote: "EU shares include trade between member states.", partialEuNote: "Among buyers, the EU covers only the member states we have data for.", taiwanNote: "Taiwan is not shown separately as an origin of chips.",
      withoutIntra: "EU share without trade between its members", taiwanMark: "* We added chip imports from Taiwan directly from the UN database.", taiwanWhy: "Why and how", taiwanTitle: "Taiwan and chips",
      taiwanNotice: (value, share, china) => `* We added Taiwan: ${value} as reported by the eight largest chip buyers. Other countries’ purchases are missing, so its true share is probably higher than ${share} and China’s lower than ${china}.`,
      taiwanMethod: (value, base) => `The UN lists Taiwan as “Other Asia, not elsewhere specified” (code 490), and our data release leaves that group out. To the ${base} in the release we therefore added the ${value} that the eight largest chip buyers on this page reported for 2025. Another Asian territory can occasionally fall under code 490 too.`,
      taiwanMissing: "The UN lists Taiwan as “Other Asia, not elsewhere specified” (code 490).", taiwanData: "UN figures, read 30 December 2026 ↗", taiwanRule: "UN explanation ↗",
      inRelease: "in the release", fromTaiwan: "from Taiwan*", tableTitle: "All routes in a table", tableValue: "Value (US$ million)", tableShare: "Share", download: "Download CSV",
      pageTitle: "Global product markets — Public Spending Data", pageDescription: "Global trade by product (HS6): where goods are imported from and which countries buy them.",
      overviewNav: "Overview", positionsNav: "Origins and buyers", flowNav: "Routes", historyNav: "History", methodNav: "Method",
      geographyLabel: "EU countries", periodLabel: "Year", euOption: "Together as the EU", countryOption: "Each on its own",
      originsTitle: "Where it comes from", marketsTitle: "Who buys it",
      flowTitle: "Where the goods come from and go", comesFrom: "Comes from", goesTo: "Goes to", flowHint: "Hover over a route or click it to see its value.",
      flowFrom: (product, code, name) => `Where ${product.toLowerCase()} from ${({ CHN:"China", S19:"Taiwan", TWN:"Taiwan", EU27:"the EU", USA:"the USA", GBR:"the United Kingdom", NLD:"the Netherlands", PHL:"the Philippines", ARE:"the United Arab Emirates" })[code] || name} go`,
      historyTitle: "Imports counted by year", euNote: "EU shares include trade between member states.", coverageNote: "Totals cover only the importing countries in our data, not the whole world.",
      observedValue: "Imports counted", observedCoverage: "Importing countries", productDefinition: "Customs code", routes: "country-to-country routes", originCountries: "countries of origin", completeMarkets: "with complete data", partialMarkets: "with partial data",
      importerReported: "current prices, reported by importers", annualPoints: "years in the data", share: "share", otherOrigins: "Other origins", otherMarkets: "Other buyers", eu27: "European Union (EU-27)", euBuyers: "EU members in the data", loading: "Loading product data…", loadError: "Product data could not be loaded.",
      methodTitle: "Origin is not the same as manufacturer", methodIntro: "The figures are reported by the countries that import the goods. Country of origin says where the goods came from, not where a brand is based or who made them.", methodProductTitle: "What counts as one product", methodProductCopy: "Each product is a group of goods under one customs code of the international Harmonized System (HS 2022). What it includes is written next to the code above the rankings.", methodCountriesTitle: "Which countries are counted", methodCountriesCopy: "Only the importing countries in this data release.", methodValueTitle: "What the dollars mean", methodValueCopy: "The value of the goods at the border in current prices, not adjusted for inflation. Imports usually include freight and insurance.", methodEuTitle: "Trade inside the EU", methodEuCopy: "Goods that member states sell to each other count as imports, so the EU looks larger than it would by its sales to the rest of the world alone. The first chart gives the share without this internal trade for each product.", methodCoverageTitle: "What the totals leave out", methodCoverageCopy: "These are not world totals. Origins the source does not name as a specific country are left out too. We compared ten other pairs of product and buying country with the UN database: ours were 0 to 6% lower. Countries can also ship goods on, so imports are not final use.", sourceLabel: "Source",
      countriesCounted: (count, names, others) => `${count} countries report their imports. These appear among the largest buyers: ${names}. ${others ? `Another ${others} are only in the totals. ` : ""}`, chinaNotBuyer: "China is not among the named buyers.",
      areas: { SMARTPHONES:"Smartphones", PASSENGER_VEHICLES:"Passenger cars", MEDICAMENTS:"Medicines", INTEGRATED_CIRCUITS:"Chips", ELECTRIC_BATTERIES:"Batteries" },
      definitions: { SMARTPHONES:"Phones with apps and internet. Basic mobile phones have a different code.", PASSENGER_VEHICLES:"Cars for up to nine people, new and used, with any kind of engine.", MEDICAMENTS:"Medicines in doses or packed for sale. Vaccines and blood products have a different code (HS 3002).", INTEGRATED_CIRCUITS:"Integrated circuits: processors, memory and other chips sold on their own, not inside finished devices.", ELECTRIC_BATTERIES:"Rechargeable batteries, including car batteries. Single-use ones have a different code." },
      countries: { S19:"Taiwan", TWN:"Taiwan", KOR:"South Korea", VNM:"Vietnam" },
    },
  }[lang];

  if (document.documentElement.lang === "en") document.querySelectorAll("main [data-en]").forEach((node) => { node.textContent = node.dataset.en; });
  root.querySelectorAll("[data-product-copy]").forEach((node) => {
    const value = copy[node.dataset.productCopy];
    if (typeof value === "string") node.textContent = value;
  });
  if (document.body.classList.contains("product-markets-page")) {
    document.title = copy.pageTitle;
    document.querySelector('meta[name="description"]')?.setAttribute("content", copy.pageDescription);
    window.psdLanguageReady?.();
    document.addEventListener("click", (event) => {
      const control = event.target.closest("[data-lang],[data-deep-lang],[data-budget-lang]");
      const nextLanguage = control?.dataset.lang || control?.dataset.deepLang || control?.dataset.budgetLang;
      if (!nextLanguage || nextLanguage === lang) return;
      try { localStorage.setItem("psd-lang", nextLanguage); } catch {}
      const url = new URL(location.href);
      url.searchParams.set("lang", nextLanguage);
      location.href = url.href;
    });
  }

  const headline = root.querySelector("#product-headline");
  const shareScope = root.querySelector("#product-share-scope");
  const shareRows = root.querySelector("#product-share-rows");
  const shareDetail = root.querySelector("#product-share-detail");
  const shareNote = root.querySelector("#product-share-note");
  const selectedTitle = root.querySelector("#product-selected-title");
  const geographySelect = root.querySelector("#product-geography");
  const periodSelect = root.querySelector("#product-period");
  const status = root.querySelector("#product-intelligence-status");
  const kpis = root.querySelector("#product-intelligence-kpis");
  const origins = root.querySelector("#product-origins");
  const markets = root.querySelector("#product-markets");
  const flow = root.querySelector("#product-flow");
  const flowContext = root.querySelector("#product-flow-context");
  const flowDetail = root.querySelector("#product-flow-detail");
  const flowTitle = root.querySelector("#product-flow-title");
  const routeList = root.querySelector("#product-routes");
  const methodCountries = root.querySelector("#product-method-countries");
  const taiwanNotice = root.querySelector("#product-taiwan-notice");
  const taiwanMethod = root.querySelector("#product-taiwan-method");
  const routeTable = root.querySelector("#product-route-table");
  const csvLink = root.querySelector("#product-route-csv");
  const historyReport = root.querySelector("#history");
  const historyLink = root.querySelector('.deep-topic-rail a[href="#history"]');
  const periodControl = root.querySelector("#product-period-control");
  const historyChart = root.querySelector("#product-history");
  const historyContext = root.querySelector("#product-history-context");
  const money = new Intl.NumberFormat(lang === "cs" ? "cs-CZ" : "en-US", { style:"currency", currency:"USD", notation:"compact", maximumFractionDigits:1 });
  const percent = new Intl.NumberFormat(lang === "cs" ? "cs-CZ" : "en-US", { style:"percent", maximumFractionDigits:1 });
  const integer = new Intl.NumberFormat(lang === "cs" ? "cs-CZ" : "en-US");
  const escapeHTML = (value) => String(value ?? "").replace(/[&<>'"]/g, (character) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", "'":"&#39;", '"':"&quot;" }[character]));
  const svgNS = "http://www.w3.org/2000/svg";
  const state = { data:null, area:null, period:null, geography: params.get("geo") === "COUNTRY" ? "COUNTRY" : "EU27_AGGREGATED" };

  function translatedName(code, name, role = "origin") {
    if (code === "OTHER_ORIGINS") return copy.otherOrigins;
    if (code === "OTHER_MARKETS") return copy.otherMarkets;
    if (code === "EU27") return role === "market" ? copy.euBuyers : copy.eu27;
    return `${copy.countries[code] || name || code}${starred(code)}`;
  }

  // UN Comtrade files Taiwan under partner 490, "Other Asia, nes" (S19), which the
  // crawler's country list skips. Until a data release carries it, the chips view adds
  // the 2025 HS 8542 imports reported by its eight named buyers and marks them with *.
  const taiwanChips = {
    area:"INTEGRATED_CIRCUITS", period:"2025",
    source:"https://comtradeapi.un.org/public/v1/preview/C/A/HS?reporterCode=842,702,410,484,699,276,392,372&period=2025&cmdCode=8542&flowCode=M&partnerCode=490&partner2Code=0&customsCode=C00&motCode=0",
    rule:"https://uncomtrade.org/docs/taiwan-province-of-china-trade-data/",
    usd:{ SGP:54275017892, KOR:24307492141, JPN:14511185077, USA:12991486605, IND:8046184380, MEX:6386487958, DEU:4714192418, IRL:144275515 },
    euMembers:["DEU", "IRL"],
  };
  function addTaiwanChips(data) {
    const period = data.business_areas.find((area) => area.code === taiwanChips.area)?.periods.find((row) => row.period === taiwanChips.period);
    if (!period) return;
    const views = Object.entries(period.geographies);
    if (views.some(([, view]) => [...view.origins.map((row) => row.code), ...view.flows.map((edge) => edge.origin_code)].some((code) => ["S19", "TWN"].includes(code)))) return;
    // Every buyer needs a node of its own, or the addition would land on the wrong country.
    if (!Object.keys(taiwanChips.usd).every((code) => period.geographies.COUNTRY.markets.some((row) => row.code === code))) return;
    const added = Object.values(taiwanChips.usd).reduce((sum, value) => sum + value, 0);
    period.release_value_usd = period.primary_value_usd;
    period.taiwan_value_usd = added;
    period.primary_value_usd += added;
    views.forEach(([rollup, view]) => {
      const byMarket = new Map();
      Object.entries(taiwanChips.usd).forEach(([code, value]) => {
        const market = rollup === "EU27_AGGREGATED" && taiwanChips.euMembers.includes(code) ? "EU27" : code;
        byMarket.set(market, (byMarket.get(market) || 0) + value);
      });
      byMarket.forEach((value, code) => {
        const market = view.markets.find((row) => row.code === code);
        market.primary_value_usd += value;
        view.flows.push({ origin_code:"S19", origin_name:"Other Asia, nes", market_code:code, market_name:market.name, primary_value_usd:value });
      });
      view.origins.push({ code:"S19", name:"Other Asia, nes", primary_value_usd:added });
      [view.origins, view.markets].forEach((rows) => {
        rows.forEach((row) => { row.observed_value_share = row.primary_value_usd / period.primary_value_usd; });
        rows.sort((a, b) => b.primary_value_usd - a.primary_value_usd);
      });
    });
  }
  const starred = (code) => code === "S19" && state.data?.taiwanAdded ? "*" : "";

  function selectedArea() { return state.data?.business_areas.find((area) => area.code === state.area); }
  function selectedPeriod() { return selectedArea()?.periods.find((period) => period.period === state.period); }
  function selectedGeography() { return selectedPeriod()?.geographies[state.geography]; }

  function updateURL() {
    const url = new URL(location.href);
    url.searchParams.set("area", state.area);
    url.searchParams.set("geo", state.geography);
    url.searchParams.set("product_period", state.period);
    history.replaceState(null, "", url);
  }

  function renderRankings(container, rows, kind) {
    container.classList.toggle("product-markets", kind === "markets");
    const max = Math.max(...rows.map((row) => row.primary_value_usd), 1);
    container.innerHTML = rows.slice(0, 6).map((row, index) => `
      <div class="product-rank-row">
        <span><b>${index + 1}</b><strong>${escapeHTML(translatedName(row.code, row.name, kind === "markets" ? "market" : "origin"))}</strong></span>
        <i aria-hidden="true"><em style="width:${Math.max(1, row.primary_value_usd / max * 100).toFixed(2)}%"></em></i>
        <small>${escapeHTML(money.format(row.primary_value_usd))}<span>${escapeHTML(percent.format(row.observed_value_share))}</span></small>
      </div>`).join("");
  }

  // Highest China share first, so the bars step down as the EU share steps up.
  const shareOrder = ["SMARTPHONES", "ELECTRIC_BATTERIES", "INTEGRATED_CIRCUITS", "PASSENGER_VEHICLES", "MEDICAMENTS"];
  const sharePercent = new Intl.NumberFormat(lang === "cs" ? "cs-CZ" : "en-US", { style:"percent", minimumFractionDigits:1, maximumFractionDigits:1 });

  function originTotals(period, withIntraEu = true) {
    const totals = new Map();
    period.geographies.EU27_AGGREGATED.flows.forEach((edge) => {
      if (!withIntraEu && edge.origin_code === "EU27" && edge.market_code === "EU27") return;
      const row = totals.get(edge.origin_code) || { code:edge.origin_code, name:edge.origin_name, value:0 };
      row.value += edge.primary_value_usd;
      totals.set(edge.origin_code, row);
    });
    return [...totals.values()].sort((a, b) => b.value - a.value);
  }

  // The headline is a claim about the data, and the snapshot is refreshed separately.
  function headlineFor(areas) {
    const leads = (code, leaders) => {
      const period = areas.find((area) => area.code === code)?.periods.find((row) => row.period === state.period);
      return period && [true, false].every((intra) => leaders.includes(originTotals(period, intra).find((row) => row.code !== "OTHER_ORIGINS")?.code));
    };
    const core = leads("SMARTPHONES", ["CHN"]) && leads("ELECTRIC_BATTERIES", ["CHN"]) && leads("PASSENGER_VEHICLES", ["EU27"]) && leads("MEDICAMENTS", ["EU27"]);
    if (!core) return copy.headlineNeutral;
    return leads("INTEGRATED_CIRCUITS", ["S19", "TWN"]) ? copy.headline : copy.headlineWithoutChips;
  }

  function renderMethodCountries(areas) {
    const periods = areas.flatMap((area) => area.periods.filter((row) => row.period === state.period));
    const named = new Map();
    periods.forEach((period) => {
      [...period.geographies.COUNTRY.markets, ...period.geographies.EU27_AGGREGATED.markets].forEach((row) => {
        if (row.code !== "EU27") named.set(row.code, translatedName(row.code, row.name));
      });
    });
    const count = Math.max(...periods.map((period) => period.observed_market_count));
    const names = [...named.values()].sort((a, b) => a.localeCompare(b, lang)).join(", ");
    methodCountries.textContent = `${copy.countriesCounted(integer.format(count), names, Math.max(0, count - named.size))}${named.has("CHN") ? "" : copy.chinaNotBuyer}`.trim();
  }

  function shareNotes(areas) {
    const notes = [copy.intraNote];
    const periods = areas.flatMap((area) => area.periods.filter((row) => row.period === state.period));
    const outsideEu = new Set(periods.flatMap((period) => period.geographies.EU27_AGGREGATED.markets.map((row) => row.code)).filter((code) => code !== "EU27"));
    const marketCount = Math.max(...periods.map((period) => period.observed_market_count));
    if (marketCount - outsideEu.size < 27) notes.push(copy.partialEuNote);
    const chips = areas.find((area) => area.code === "INTEGRATED_CIRCUITS")?.periods.find((row) => row.period === state.period);
    const listed = chips?.geographies.COUNTRY.origins.some((row) => ["TWN", "S19"].includes(row.code));
    if (chips && !listed) notes.push(copy.taiwanNote);
    const text = escapeHTML(notes.join(" "));
    return chips?.taiwan_value_usd ? `<b>${escapeHTML(copy.taiwanMark)}</b> <a href="#product-taiwan">${escapeHTML(copy.taiwanWhy)}</a>. ${text}` : text;
  }

  function renderShares() {
    const areas = state.data.business_areas;
    headline.textContent = headlineFor(areas);
    shareNote.innerHTML = shareNotes(areas);
    const focused = shareRows.contains(document.activeElement) ? document.activeElement.dataset.area : null;
    const listed = shareOrder.map((code) => areas.find((area) => area.code === code)).filter(Boolean);
    shareRows.innerHTML = listed.map((area) => {
      const period = area.periods.find((row) => row.period === state.period);
      if (!period) return "";
      const rows = originTotals(period);
      const total = rows.reduce((sum, row) => sum + row.value, 0);
      const share = (code) => (rows.find((row) => row.code === code)?.value || 0) / total;
      const china = share("CHN");
      const eu = share("EU27");
      const named = rows.filter((row) => !["CHN", "EU27", "OTHER_ORIGINS"].includes(row.code)).slice(0, 2)
        .map((row) => ({ label:translatedName(row.code, row.name), share:row.value / total }));
      const rest = Math.max(0, 1 - china - eu - named.reduce((sum, row) => sum + row.share, 0));
      const spoken = [[copy.china, china], ...named.map((row) => [row.label, row.share]), [copy.otherOrigins, rest], [copy.eu27, eu]]
        .map(([label, value]) => `${label} ${sharePercent.format(value)}`).join(", ");
      const star = period.taiwan_value_usd ? "*" : "";
      const segment = (kind, value, label = "") => `<i class="${kind}" style="flex-grow:${(value * 100).toFixed(3)}"${label ? ` title="${escapeHTML(`${label} ${sharePercent.format(value)}`)}"` : ""}>${label && kind.startsWith("share-rest") ? `<span>${escapeHTML(label)}</span>` : ""}</i>`;
      return `<button type="button" class="product-share-row" data-area="${escapeHTML(area.code)}" aria-pressed="${area.code === state.area}" aria-label="${escapeHTML(`${copy.areas[area.code]}: ${spoken}`)}">
        <strong>${escapeHTML(copy.areas[area.code] || area.label)}</strong><b>${escapeHTML(sharePercent.format(china))}${star}</b>
        <span class="product-share-bar">${segment("share-china", china, copy.china)}${named.map((row) => segment(row.label.endsWith("*") ? "share-rest share-added" : "share-rest", row.share, row.label)).join("")}${segment("share-rest", rest)}${segment("share-eu", eu, copy.eu27)}</span>
        <b>${escapeHTML(sharePercent.format(eu))}${star}</b></button>`;
    }).join("");
    if (focused) shareRows.querySelector(`[data-area="${focused}"]`)?.focus();
    fitShareLabels();
  }

  function fitShareLabels() {
    shareRows.querySelectorAll(".product-share-bar i > span").forEach((label) => {
      label.hidden = false;
      label.hidden = label.scrollWidth + 10 > label.parentElement.clientWidth;
    });
  }

  function renderShareDetail(area, period) {
    const buyers = period.geographies.EU27_AGGREGATED.markets.slice(0, 3)
      .map((row) => `${row.code === "EU27" ? copy.euMembers : translatedName(row.code, row.name)} ${money.format(row.primary_value_usd)}`).join(", ");
    shareScope.textContent = `${copy.shareTitle}, ${integer.format(period.observed_market_count)} ${copy.shareMarkets}, ${period.period}`;
    const outside = originTotals(period, false);
    const outsideShare = (outside.find((row) => row.code === "EU27")?.value || 0) / outside.reduce((sum, row) => sum + row.value, 0);
    shareDetail.innerHTML = `<strong>${escapeHTML(copy.areas[area.code])}: ${escapeHTML(copy.importsCounted)} ${escapeHTML(money.format(period.primary_value_usd))}${period.taiwan_value_usd ? "*" : ""}</strong><span>${escapeHTML(copy.largestBuyers)}: ${escapeHTML(buyers)}</span><span>${escapeHTML(copy.withoutIntra)}: ${escapeHTML(sharePercent.format(outsideShare))}</span>`;
    selectedTitle.textContent = copy.areas[area.code];
  }

  function renderTaiwan(period) {
    const chips = state.data.business_areas.find((area) => area.code === taiwanChips.area)?.periods.find((row) => row.period === state.period);
    const links = `<a href="${escapeHTML(taiwanChips.source)}" target="_blank" rel="noopener">${escapeHTML(copy.taiwanData)}</a> · <a href="${taiwanChips.rule}" target="_blank" rel="noopener">${escapeHTML(copy.taiwanRule)}</a>`;
    const added = chips?.taiwan_value_usd;
    taiwanMethod.innerHTML = added ? `${escapeHTML(copy.taiwanMethod(money.format(added), money.format(chips.release_value_usd)))} ${links}` : `${escapeHTML(copy.taiwanMissing)} <a href="${taiwanChips.rule}" target="_blank" rel="noopener">${escapeHTML(copy.taiwanRule)}</a>`;
    taiwanNotice.hidden = !period.taiwan_value_usd;
    if (taiwanNotice.hidden) return;
    const china = period.geographies.COUNTRY.origins.find((row) => row.code === "CHN")?.primary_value_usd || 0;
    taiwanNotice.innerHTML = `${escapeHTML(copy.taiwanNotice(money.format(added), sharePercent.format(added / period.primary_value_usd), sharePercent.format(china / period.primary_value_usd)))} <a href="#product-taiwan">${escapeHTML(copy.taiwanWhy)}</a>`;
  }

  // Exact values behind the flow drawing, for readers who want to check or reuse them.
  function renderTable(area, period, geography) {
    const million = new Intl.NumberFormat(lang === "cs" ? "cs-CZ" : "en-US", { minimumFractionDigits:1, maximumFractionDigits:1 });
    const rows = [...geography.flows].sort((a, b) => b.primary_value_usd - a.primary_value_usd)
      .map((edge) => [translatedName(edge.origin_code, edge.origin_name), translatedName(edge.market_code, edge.market_name, "market"), edge.primary_value_usd]);
    routeTable.innerHTML = `<thead><tr><th scope="col">${escapeHTML(copy.comesFrom)}</th><th scope="col">${escapeHTML(copy.goesTo)}</th><th scope="col">${escapeHTML(copy.tableValue)}</th><th scope="col">${escapeHTML(copy.tableShare)}</th></tr></thead><tbody>${rows
      .map(([from, to, value]) => `<tr><td>${escapeHTML(from)}</td><td>${escapeHTML(to)}</td><td>${escapeHTML(million.format(value / 1e6))}</td><td>${escapeHTML(sharePercent.format(value / period.primary_value_usd))}</td></tr>`).join("")}</tbody>`;
    const quote = (value) => `"${String(value).replaceAll('"', '""')}"`;
    const lines = [["origin", "buyer", "hs_code", "year", "import_value_usd"], ...rows.map(([from, to, value]) => [from, to, area.hs, period.period, value.toFixed(0)])];
    if (period.taiwan_value_usd) lines.push([copy.taiwanMark, taiwanChips.source, "", "", ""]);
    csvLink.href = `data:text/csv;charset=utf-8,${encodeURIComponent(`\ufeff${lines.map((line) => line.map(quote).join(",")).join("\r\n")}\r\n`)}`;
    csvLink.download = `product-markets-hs${area.hs}-${period.period}.csv`;
  }

  function svgElement(name, attributes = {}) {
    const element = document.createElementNS(svgNS, name);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
    return element;
  }

  function drawFlow() {
    const area = selectedArea();
    const period = selectedPeriod();
    const geography = selectedGeography();
    if (!area || !period || !geography) return;
    const width = Math.max(flow.clientWidth, 720);
    const height = 520;
    const top = 20;
    const bottom = 20;
    const leftX = 206;
    const rightX = width - 246;
    const nodeWidth = 14;
    const nodePadding = 10;
    const total = period.primary_value_usd;
    const originMap = new Map();
    const marketMap = new Map();
    geography.flows.forEach((edge) => {
      const origin = originMap.get(edge.origin_code) || { code:edge.origin_code, name:edge.origin_name, value:0, links:[] };
      const market = marketMap.get(edge.market_code) || { code:edge.market_code, name:edge.market_name, value:0, links:[] };
      origin.value += edge.primary_value_usd;
      market.value += edge.primary_value_usd;
      originMap.set(edge.origin_code, origin);
      marketMap.set(edge.market_code, market);
    });
    const sortNodes = (a, b) => {
      if (a.code.startsWith("OTHER")) return 1;
      if (b.code.startsWith("OTHER")) return -1;
      return b.value - a.value;
    };
    const originNodes = [...originMap.values()].sort(sortNodes);
    const marketNodes = [...marketMap.values()].sort(sortNodes);
    const maxCount = Math.max(originNodes.length, marketNodes.length);
    const scale = (height - top - bottom - nodePadding * (maxCount - 1)) / total;
    const placeNodes = (nodes, x) => {
      const used = nodes.reduce((sum, node) => sum + node.value * scale, 0) + nodePadding * (nodes.length - 1);
      let y = top + Math.max(0, (height - top - bottom - used) / 2);
      nodes.forEach((node, index) => {
        node.index = index;
        node.x = x;
        node.y0 = y;
        node.y1 = y + node.value * scale;
        node.offset = 0;
        y = node.y1 + nodePadding;
      });
    };
    placeNodes(originNodes, leftX);
    placeNodes(marketNodes, rightX);
    const originIndex = new Map(originNodes.map((node) => [node.code, node]));
    const marketIndex = new Map(marketNodes.map((node) => [node.code, node]));
    const edges = geography.flows.map((edge) => ({ ...edge, source:originIndex.get(edge.origin_code), target:marketIndex.get(edge.market_code) }))
      .sort((a, b) => a.source.index - b.source.index || a.target.index - b.target.index || b.primary_value_usd - a.primary_value_usd);
    const targetOffsets = new Map(marketNodes.map((node) => [node.code, 0]));
    edges.forEach((edge) => {
      edge.width = Math.max(.7, edge.primary_value_usd * scale);
      edge.sy = edge.source.y0 + edge.source.offset + edge.width / 2;
      edge.source.offset += edge.width;
    });
    edges.sort((a, b) => a.target.index - b.target.index || a.source.index - b.source.index || b.primary_value_usd - a.primary_value_usd)
      .forEach((edge) => {
        const offset = targetOffsets.get(edge.target.code);
        edge.ty = edge.target.y0 + offset + edge.width / 2;
        targetOffsets.set(edge.target.code, offset + edge.width);
      });

    const leader = originNodes.find((node) => !node.code.startsWith("OTHER"));
    const title = copy.flowFrom(copy.areas[area.code], leader.code, translatedName(leader.code, leader.name));
    flowTitle.textContent = title;
    renderRoutes(geography.flows.filter((edge) => edge.origin_code === leader.code), leader.value);

    const svg = svgElement("svg", { viewBox:`0 0 ${width} ${height}`, role:"group", "aria-label":`${title}, ${period.period}` });
    const linksGroup = svgElement("g");
    edges.sort((a, b) => b.width - a.width).forEach((edge) => {
      const middle = (leftX + nodeWidth + rightX) / 2;
      const path = svgElement("path", {
        class:edge.origin_code === leader.code ? "flow-link leading" : "flow-link",
        d:`M ${leftX + nodeWidth} ${edge.sy} C ${middle} ${edge.sy}, ${middle} ${edge.ty}, ${rightX} ${edge.ty}`,
        "stroke-width":edge.width,
        tabindex:"0",
        role:"button",
        "aria-label":`${translatedName(edge.origin_code, edge.origin_name)} → ${translatedName(edge.market_code, edge.market_name, "market")}: ${money.format(edge.primary_value_usd)}`,
      });
      const show = () => {
        svg.querySelectorAll(".flow-link.selected").forEach((node) => node.classList.remove("selected"));
        path.classList.add("selected");
        flowDetail.innerHTML = `<strong>${escapeHTML(translatedName(edge.origin_code, edge.origin_name))} → ${escapeHTML(translatedName(edge.market_code, edge.market_name, "market"))}</strong> · ${escapeHTML(money.format(edge.primary_value_usd))} · ${escapeHTML(percent.format(edge.primary_value_usd / total))} ${escapeHTML(copy.share)}`;
      };
      path.addEventListener("mouseenter", show);
      path.addEventListener("focus", show);
      path.addEventListener("click", show);
      linksGroup.append(path);
    });
    svg.append(linksGroup);

    // One line per node, moved apart where thin nodes would print over each other.
    const labelRows = (nodes) => {
      const gap = 17;
      const rows = nodes.map((node) => (node.y0 + node.y1) / 2 + 4);
      for (let index = 1; index < rows.length; index += 1) rows[index] = Math.max(rows[index], rows[index - 1] + gap);
      rows[rows.length - 1] = Math.min(rows.at(-1), height - 6);
      for (let index = rows.length - 2; index >= 0; index -= 1) rows[index] = Math.min(rows[index], rows[index + 1] - gap);
      return rows;
    };
    const drawNodes = (nodes, kind) => {
      const group = svgElement("g");
      const rows = labelRows(nodes);
      nodes.forEach((node, index) => {
        group.append(svgElement("rect", { x:node.x, y:node.y0, width:nodeWidth, height:Math.max(1, node.y1 - node.y0), rx:"2", class:kind === "origin" ? "flow-origin-node" : "flow-market-node" }));
        const x = kind === "origin" ? node.x - 8 : node.x + nodeWidth + 8;
        const label = svgElement("text", { x, y:rows[index], "text-anchor":kind === "origin" ? "end" : "start", class:"flow-label" });
        label.append(`${node.code === "EU27" && kind === "origin" ? "EU-27" : translatedName(node.code, node.name, kind)} `);
        const value = svgElement("tspan", { class:"flow-value" });
        value.textContent = money.format(node.value);
        label.append(value);
        group.append(label);
      });
      svg.append(group);
    };
    drawNodes(originNodes, "origin");
    drawNodes(marketNodes, "market");
    flow.replaceChildren(svg);
  }

  // Replaces the flow drawing on narrow screens.
  function renderRoutes(edges, total) {
    const ranked = [...edges].sort((a, b) => a.market_code.startsWith("OTHER") - b.market_code.startsWith("OTHER") || b.primary_value_usd - a.primary_value_usd);
    const max = Math.max(...ranked.map((edge) => edge.primary_value_usd), 1);
    routeList.innerHTML = ranked.map((edge) => `<li><strong>${escapeHTML(translatedName(edge.market_code, edge.market_name, "market"))}</strong><span>${escapeHTML(money.format(edge.primary_value_usd))} · ${escapeHTML(percent.format(edge.primary_value_usd / total))}</span><i aria-hidden="true"><em style="width:${Math.max(1, edge.primary_value_usd / max * 100).toFixed(2)}%"></em></i></li>`).join("");
  }

  // One year is not a trend: the section, its tab and the year picker appear with the second year.
  function drawHistory() {
    const area = selectedArea();
    if (!area) return;
    const hasHistory = area.periods.length > 1;
    historyReport.hidden = !hasHistory;
    if (historyLink) historyLink.hidden = !hasHistory;
    if (!hasHistory) { historyChart.replaceChildren(); return; }
    const rows = area.periods.map((period) => ({ year:Number(period.period.slice(0, 4)), value:period.primary_value_usd, period:period.period }));
    const width = Math.max(historyChart.clientWidth, 340);
    const height = 250;
    const margin = { top:30, right:28, bottom:42, left:74 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    const max = Math.max(...rows.map((row) => row.value), 1) * 1.15;
    const x = (year) => rows.length === 1 ? margin.left + plotWidth / 2 : margin.left + (year - rows[0].year) / (rows.at(-1).year - rows[0].year) * plotWidth;
    const y = (value) => margin.top + plotHeight - value / max * plotHeight;
    const svg = svgElement("svg", { viewBox:`0 0 ${width} ${height}`, role:"img", "aria-label":`${copy.areas[area.code]}: ${copy.historyTitle}` });
    svg.append(svgElement("rect", { x:margin.left, y:margin.top, width:plotWidth, height:plotHeight, class:"history-frame" }));
    [0, .5, 1].forEach((fraction) => {
      const value = max * fraction;
      const lineY = y(value);
      svg.append(svgElement("line", { x1:margin.left, x2:width - margin.right, y1:lineY, y2:lineY, class:"history-grid" }));
      const label = svgElement("text", { x:margin.left - 8, y:lineY + 4, "text-anchor":"end", class:"history-axis" });
      label.textContent = money.format(value);
      svg.append(label);
    });
    if (rows.length > 1) {
      const path = rows.map((row, index) => `${index ? "L" : "M"} ${x(row.year)} ${y(row.value)}`).join(" ");
      svg.append(svgElement("path", { d:path, class:"history-line" }));
    }
    rows.forEach((row) => {
      const point = svgElement("circle", { cx:x(row.year), cy:y(row.value), r:"6", class:"history-point", tabindex:"0", "aria-label":`${row.period}: ${money.format(row.value)}` });
      const year = svgElement("text", { x:x(row.year), y:height - 16, "text-anchor":"middle", class:"history-axis" });
      year.textContent = row.period;
      const value = svgElement("text", { x:x(row.year), y:y(row.value) - 13, "text-anchor":"middle", class:"history-value" });
      value.textContent = money.format(row.value);
      point.addEventListener("click", () => { state.period = row.period; periodSelect.value = row.period; updateURL(); render(); });
      svg.append(point, year, value);
    });
    historyChart.replaceChildren(svg);
    historyContext.textContent = `${rows.length} ${copy.annualPoints}`;
  }

  function render() {
    const area = selectedArea();
    const period = selectedPeriod();
    const geography = selectedGeography();
    if (!area || !period || !geography) return;
    renderShares();
    renderShareDetail(area, period);
    renderMethodCountries(state.data.business_areas);
    renderTaiwan(period);
    renderTable(area, period, geography);
    const coverage = state.data.scope.coverage.find((row) => row.period === period.period);
    const coverageDetail = coverage ? `${coverage.loaded_market_count} ${copy.completeMarkets}, ${coverage.partial_market_count} ${copy.partialMarkets}` : "";
    kpis.innerHTML = `
      <article><span>${escapeHTML(copy.observedValue)}</span><strong>${escapeHTML(money.format(period.primary_value_usd))}${period.taiwan_value_usd ? "*" : ""}</strong><small>${escapeHTML([period.taiwan_value_usd ? `${money.format(period.release_value_usd)} ${copy.inRelease} + ${money.format(period.taiwan_value_usd)} ${copy.fromTaiwan}` : "", period.period, copy.importerReported].filter(Boolean).join(" · "))}</small></article>
      <article><span>${escapeHTML(copy.observedCoverage)}</span><strong>${integer.format(period.observed_market_count)}</strong><small>${escapeHTML([coverageDetail, `${integer.format(period.observed_origin_count)} ${copy.originCountries}`].filter(Boolean).join(" · "))}</small></article>
      <article><span>${escapeHTML(copy.productDefinition)}</span><strong>HS ${escapeHTML(area.hs)}</strong><small>${escapeHTML(copy.definitions[area.code] || "")}</small></article>`;
    renderRankings(origins, geography.origins, "origins");
    renderRankings(markets, geography.markets, "markets");
    flowContext.textContent = `HS ${area.hs} · ${period.period} · ${copy.importerReported}`;
    flowDetail.innerHTML = `<span>${escapeHTML(copy.flowHint)}</span>`;
    drawFlow();
    drawHistory();
  }

  function populate() {
    const requestedArea = params.get("area");
    state.area = state.data.business_areas.some((area) => area.code === requestedArea) ? requestedArea : "SMARTPHONES";
    geographySelect.value = state.geography;
    const availablePeriods = state.data.scope.available_periods;
    periodSelect.innerHTML = [...availablePeriods].reverse().map((period) => `<option value="${escapeHTML(period)}">${escapeHTML(period)}</option>`).join("");
    const requestedPeriod = params.get("product_period");
    state.period = availablePeriods.includes(requestedPeriod) ? requestedPeriod : availablePeriods.at(-1);
    periodSelect.value = state.period;
    periodControl.hidden = availablePeriods.length < 2;
  }

  shareRows.addEventListener("click", (event) => {
    const row = event.target.closest("[data-area]");
    if (!row) return;
    state.area = row.dataset.area;
    const periods = selectedArea().periods.map((row) => row.period);
    if (!periods.includes(state.period)) state.period = periods.at(-1);
    periodSelect.value = state.period;
    updateURL(); render();
  });
  geographySelect.addEventListener("change", () => { state.geography = geographySelect.value; updateURL(); render(); });
  periodSelect.addEventListener("change", () => { state.period = periodSelect.value; updateURL(); render(); });

  status.hidden = false;
  status.textContent = copy.loading;
  fetch("/data/trade/product-intelligence.v1.json?v=20260902-product-intelligence")
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then((data) => {
      if (data.contract !== "trade-product-intelligence.v1" || !data.business_areas?.length) throw new Error("Invalid product-intelligence contract");
      addTaiwanChips(data);
      data.taiwanAdded = data.business_areas.some((area) => area.periods.some((row) => row.taiwan_value_usd));
      state.data = data;
      populate();
      status.hidden = true;
      render();
      let frame;
      new ResizeObserver(() => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => { fitShareLabels(); drawFlow(); drawHistory(); }); }).observe(root);
    })
    .catch((error) => {
      console.error(error);
      status.textContent = copy.loadError;
    });
})();
