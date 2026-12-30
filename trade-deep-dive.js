(() => {
  const params = new URLSearchParams(location.search);
  const lang = params.get("lang") === "en" || document.documentElement.lang === "en" ? "en" : "cs";
  document.documentElement.lang = lang;

  const copy = {
    cs: {
      pageTitle: "Zahraniční obchod — Public Spending Data", pageDescription: "Dovoz, vývoz, obchodní bilance, partneři a zboží v interaktivním průzkumníku UN Comtrade.",
      title: "Zahraniční obchod se zbožím", countryLabel: "Země",
      pulseNav: "Bilance", compositionNav: "Partneři a zboží", trendNav: "Vývoj", matrixNav: "Mapa zboží", methodNav: "Metodika",
      exports: "Vývoz", imports: "Dovoz", balance: "Bilance", surplus: "Přebytek", deficit: "Schodek", balanced: "Vyrovnané",
      goodsOnly: "Jen zboží, bez služeb. Běžné USD, bez očištění o inflaci. Hlásí sama země. Dovoz obvykle zahrnuje dopravu a pojištění, vývoz ne.",
      pulseHeading: "Kde vzniká přebytek a schodek", partnersBalance: "Bilance podle partnerů", goodsBalance: "Bilance podle zboží",
      balanceNote: "Částky jsou v USD. Zelená: země tam víc prodává, než kupuje. Červená: víc kupuje. Oba grafy mají stejné měřítko. Výběrem řádku otevřete detail.",
      minimumNote: "„min.“ znamená, že jeden směr není mezi 20 největšími, takže skutečný rozdíl je nejméně takový.",
      compositionTitle: "Partneři a zboží", partnersTitle: "Partneři", productsTitle: "Zboží", partnerColumn: "Země", productColumn: "Zboží",
      tableNote: "Výběrem záhlaví sloupce tabulku seřadíte, výběrem řádku otevřete detail. Partneři jsou země, které patří mezi 20 největších aspoň v jednom směru. Pomlčka znamená, že druhý směr mezi 20 největších nepatří nebo není hlášen.",
      showAll: "Zobrazit vše", showLess: "Zobrazit méně", billions: "mld. USD", millions: "mil. USD", dollars: "USD",
      trendTitle: "Vývoj vývozu a dovozu", trendAnnual: "Vývoz a dovoz", trendMonthly: "Vývoz a dovoz po měsících", annual: "Ročně", monthly: "Měsíčně", exploreChart: "Prozkoumat graf ↗",
      chartNote: "Plocha mezi čarami je bilance: zelená přebytek, červená schodek. Běžné USD: část změny může být inflace nebo kurz, ne větší obchod. Mezera v čáře znamená chybějící údaj, ne nulu.", chartKeys: "Rok nebo měsíc vyberete v grafu nebo šipkami vlevo a vpravo.",
      matrixTitle: "S čím země obchoduje", matrixFor: "Mapa zboží", sizeBy: "Velikost podle", turnover: "Vývoz + dovoz", allSectors: "Všechny skupiny zboží", backAll: "Zpět na všechny skupiny", openSector: "Otevřít skupinu", chapters: "druhů zboží",
      matrixNote: "Čím větší dlaždice, tím větší obchod. Zelená: země toho víc prodává do zahraničí, než kupuje. Červená: víc kupuje. Plná barva značí rozdíl aspoň 42 % obchodu s daným zbožím. Výběrem dlaždice otevřete detail.",
      methodTitle: "Jak se bilance počítá", methodIntro: "Bilance je vývoz minus dovoz. Země obvykle hlásí dovoz včetně dopravy a pojištění (CIF) a vývoz bez nich (FOB). Schodek proto vychází o něco větší a přebytek o něco menší než při stejném ocenění obou směrů.",
      sourceTitle: "Vlastní hlášení země", sourceCopy: "Údaje jsou z hlášení vybrané země do databáze UN Comtrade. Chybějící hodnoty nedoplňujeme z hlášení partnerů.", grainTitle: "Součty bez dvojího započtení", grainCopy: "Země hlásí období, směr, partnera a celní kód zboží. Součty používají vždy jen jednu úroveň podrobnosti. Celní kódy se každých pár let mění, proto rozdělení podle zboží ukazujeme jen za jeden rok.", coverageTitle: "Chybějící údaj není nula", coverageCopy: "Nezveřejněný rok, měsíc nebo partner zůstává prázdný.", sourceLabel: "Zdroj",
      meaningTitle: "Co přebytek a schodek říká a co ne", meaningDeficit: "Schodek znamená, že lidé a firmy koupili v zahraničí víc zboží, než tam země prodala. Není to ztráta ani dluh sám o sobě. Rozdíl se platí třeba z příjmů za služby a z investic, půjčkou nebo prodejem majetku.", meaningSurplus: "Přebytek znamená, že země prodala do zahraničí víc zboží, než tam koupila. Může za ním být silný vývoz, ale i slabá poptávka doma.", meaningPartner: "Schodek s jednou zemí je běžný: od někoho země hlavně nakupuje, jinému hlavně prodává.", meaningServices: "Služby, třeba cestovní ruch nebo software, tu započtené nejsou. Mají vlastní část níže.", mirrorLink: "Proč partner hlásí jiné číslo",
      mirrorTitle: "Proč dvě země hlásí různá čísla", mirrorCopy: "Vývoz jedné země se málokdy rovná dovozu, který hlásí její partner. Dovozce obvykle připočítá dopravu a pojištění a zapíše zemi původu. Vývozce zapíše poslední známý cíl. Zboží, které jen projíždí velkým přístavem, se tak může objevit u jiné země. Liší se i termíny a kurzy.",
      topPlus: "Největší přebytek", topMinus: "Největší schodek", topGroup: "největší skupina", yearsPlus: "Let s přebytkem", monthsPlus: "Měsíců s přebytkem", outOf: "z", download: "Stáhnout CSV", apiLink: "Všechny údaje této země (JSON) ↗",
      value: "Hodnota", share: "Podíl", exportShare: "Podíl na vývozu", importShare: "Podíl na dovozu", partnerDetail: "Obchodní partner", productDetail: "Druh zboží", customsCode: "Celní kód HS", countryCode: "Kód ISO", officialName: "Úplný název v databázi (anglicky)", leadingPartners: "Největší partneři", close: "Zavřít detail", noPartners: "Pro tento směr nejsou partneři hlášeni.", partnerError: "Partnery se nepodařilo načíst. Zkuste to za chvíli.", minimumDetail: "Jeden směr není mezi 20 největšími. Bilance je proto nejmenší možný rozdíl.", unknownBalance: "Jeden směr není mezi 20 největšími, bilanci proto nelze určit.",
      noData: "Pro tuto zemi nejsou zveřejněny měsíční údaje.", noAnnual: "Pro tuto zemi nejsou zveřejněny roční údaje.", noRanking: "Pro tuto zemi tu rozdělení zatím není zveřejněno.", loading: "Načítám údaje…", loadError: "Údaje se teď nepodařilo načíst. Zkuste to za chvíli znovu.", sourceLine: "Zdroj: UN Comtrade",
    },
    en: {
      pageTitle: "Foreign trade — Public Spending Data", pageDescription: "Imports, exports, the trade balance, partners and goods in an interactive UN Comtrade explorer.",
      title: "Foreign trade in goods", countryLabel: "Country",
      pulseNav: "Balance", compositionNav: "Partners and goods", trendNav: "Trend", matrixNav: "Goods map", methodNav: "Method",
      exports: "Exports", imports: "Imports", balance: "Balance", surplus: "Surplus", deficit: "Deficit", balanced: "Balanced",
      goodsOnly: "Goods only, without services. Current US dollars, not adjusted for inflation. Reported by the country itself. Imports usually include freight and insurance; exports do not.",
      pulseHeading: "Where the surplus and deficit arise", partnersBalance: "Balance by partner", goodsBalance: "Balance by goods",
      balanceNote: "Green: the country sells more there than it buys. Red: it buys more. Both charts use the same scale. Select a row for its detail.",
      minimumNote: "“min.” means one direction is outside the 20 largest, so the real gap is at least this big.",
      compositionTitle: "Partners and goods", partnersTitle: "Partners", productsTitle: "Goods", partnerColumn: "Country", productColumn: "Goods",
      tableNote: "Select a column heading to sort, or a row for its detail. Partners are the countries among the 20 largest in at least one direction. A dash means the other direction is outside the 20 largest or not reported.",
      showAll: "Show all", showLess: "Show fewer", billions: "USD billion", millions: "USD million", dollars: "USD",
      trendTitle: "Exports and imports over time", trendAnnual: "Exports and imports", trendMonthly: "Exports and imports by month", annual: "Annual", monthly: "Monthly", exploreChart: "Explore chart ↗",
      chartNote: "The area between the lines is the balance: green for a surplus, red for a deficit. Current US dollars: part of a change can be inflation or the exchange rate, not more trade. A gap in a line is a missing figure, not zero.", chartKeys: "Choose a year or month in the chart, or with the left and right arrow keys.",
      matrixTitle: "What the country trades", matrixFor: "Goods map", sizeBy: "Size by", turnover: "Exports + imports", allSectors: "All groups of goods", backAll: "Back to all groups", openSector: "Open group", chapters: "types of goods",
      matrixNote: "The bigger the tile, the bigger the trade. Green: the country sells more of it abroad than it buys. Red: it buys more. Full color means a gap of at least 42% of the trade in those goods. Select a tile for its detail.",
      methodTitle: "How the balance is calculated", methodIntro: "The balance is exports minus imports. Countries usually report imports including freight and insurance (CIF), and exports without them (FOB). A deficit therefore looks slightly larger, and a surplus slightly smaller, than if both were valued the same way.",
      sourceTitle: "The country’s own reports", sourceCopy: "Figures come from the selected country’s reports to the UN Comtrade database. Missing values are not filled in from partners’ reports.", grainTitle: "No double counting", grainCopy: "Countries report the period, direction, partner and customs code of the goods. Totals always add up a single level of detail. Customs codes are revised every few years, so the split by goods is shown for one year only.", coverageTitle: "A missing figure is not zero", coverageCopy: "A year, month or partner that was not published stays blank.", sourceLabel: "Source",
      meaningTitle: "What a surplus or deficit does and does not tell you", meaningDeficit: "A deficit means people and firms bought more goods abroad than the country sold there. It is not a loss, and not a debt in itself. The gap is paid for in other ways, such as income from services and investments, borrowing or selling assets.", meaningSurplus: "A surplus means the country sold more goods abroad than it bought there. Strong exports can be behind it, but so can weak demand at home.", meaningPartner: "A deficit with one country is normal: a country mainly buys from some partners and mainly sells to others.", meaningServices: "Services, such as tourism or software, are not counted here. They have their own section below.", mirrorLink: "Why a partner reports a different figure",
      mirrorTitle: "Why two countries report different figures", mirrorCopy: "One country’s exports rarely equal the imports its partner reports. The importer usually adds freight and insurance and records the country of origin. The exporter records the last known destination. Goods that only pass through a large port can therefore appear under another country. Timing and exchange rates differ too.",
      topPlus: "Largest surplus", topMinus: "Largest deficit", topGroup: "largest group", yearsPlus: "Years with a surplus", monthsPlus: "Months with a surplus", outOf: "of", download: "Download CSV", apiLink: "All figures for this country (JSON) ↗",
      value: "Value", share: "Share", exportShare: "Share of exports", importShare: "Share of imports", partnerDetail: "Trading partner", productDetail: "Type of goods", customsCode: "HS customs code", countryCode: "ISO code", officialName: "Full name in the database", leadingPartners: "Largest partners", close: "Close detail", noPartners: "No partners are reported in this direction.", partnerError: "Partners could not be loaded. Try again in a moment.", minimumDetail: "One direction is outside the 20 largest, so the balance is the smallest possible gap.", unknownBalance: "One direction is outside the 20 largest, so the balance cannot be determined.",
      noData: "No monthly figures are published for this country.", noAnnual: "No annual figures are published for this country.", noRanking: "This split is not published here for this country yet.", loading: "Loading figures…", loadError: "The figures could not be loaded. Try again in a moment.", sourceLine: "Source: UN Comtrade",
    },
  }[lang];

  document.title = copy.pageTitle;
  const description = document.querySelector('meta[name="description"]');
  if (description) description.content = copy.pageDescription;

  const groups = [
    ["animals", 1, 5, "Živočišné výrobky", "Animal products"], ["vegetable", 6, 15, "Rostlinné výrobky", "Vegetable products"],
    ["food", 16, 24, "Potraviny, nápoje a tabák", "Food, drinks and tobacco"], ["energy", 25, 27, "Nerosty a energie", "Minerals and energy"],
    ["chemicals", 28, 38, "Chemie a léčiva", "Chemicals and medicines"], ["plastics", 39, 40, "Plasty a pryž", "Plastics and rubber"],
    ["leather", 41, 43, "Kůže a kožešiny", "Leather and furs"], ["wood", 44, 49, "Dřevo, papír a tisk", "Wood, paper and print"],
    ["textiles", 50, 63, "Textil a oděvy", "Textiles and clothing"], ["footwear", 64, 67, "Obuv a doplňky", "Footwear and accessories"],
    ["stone", 68, 71, "Sklo, kámen a drahé kovy", "Glass, stone and precious metals"], ["metals", 72, 83, "Kovy", "Metals"],
    ["machinery", 84, 85, "Stroje a elektronika", "Machinery and electronics"], ["transport", 86, 89, "Dopravní prostředky", "Transport equipment"],
    ["precision", 90, 92, "Přístroje a optika", "Instruments and optics"], ["arms", 93, 93, "Zbraně", "Arms"],
    ["manufacturing", 94, 96, "Ostatní výrobky", "Other manufactured goods"], ["special", 97, 99, "Umění a nezařazené zboží", "Art and unspecified goods"],
  ].map(([id, min, max, cs, en]) => ({ id, min, max, name: lang === "cs" ? cs : en }));

  // Short everyday names for the two-digit customs chapters. The database's own wording
  // stays available in the detail panel.
  const productNames = Object.fromEntries(`
01|Živá zvířata|Live animals
02|Maso|Meat
03|Ryby a mořské plody|Fish and seafood
04|Mléko, vejce a med|Dairy, eggs and honey
05|Ostatní živočišné výrobky|Other animal products
06|Květiny a sazenice|Flowers and plants
07|Zelenina|Vegetables
08|Ovoce a ořechy|Fruit and nuts
09|Káva, čaj a koření|Coffee, tea and spices
10|Obiloviny|Cereals
11|Mouka, slad a škrob|Flour, malt and starch
12|Olejnatá semena|Oil seeds
13|Pryskyřice a rostlinné šťávy|Resins and plant extracts
14|Pletací materiály rostlinné|Plant plaiting materials
15|Tuky a oleje|Fats and oils
16|Masné a rybí výrobky|Prepared meat and fish
17|Cukr a cukrovinky|Sugar and sweets
18|Kakao a čokoláda|Cocoa and chocolate
19|Pečivo a těstoviny|Bakery goods and pasta
20|Zpracovaná zelenina a ovoce|Processed fruit and vegetables
21|Ostatní potraviny|Other food products
22|Nápoje|Beverages
23|Krmiva|Animal feed
24|Tabák|Tobacco
25|Sůl, kámen a cement|Salt, stone and cement
26|Rudy|Metal ores
27|Ropa, plyn a paliva|Oil, gas and fuels
28|Anorganické chemikálie|Inorganic chemicals
29|Organické chemikálie|Organic chemicals
30|Léčiva|Pharmaceuticals
31|Hnojiva|Fertilizers
32|Barvy a laky|Dyes and paints
33|Kosmetika a parfémy|Cosmetics and perfumes
34|Mýdla a čisticí prostředky|Soaps and detergents
35|Škroby, lepidla a enzymy|Starches, glues and enzymes
36|Výbušniny a zápalky|Explosives and matches
37|Fotografické potřeby|Photographic goods
38|Ostatní chemické výrobky|Other chemical products
39|Plasty|Plastics
40|Pryž a kaučuk|Rubber
41|Surové kůže|Hides and leather
42|Kožené zboží a kabelky|Leather goods and bags
43|Kožešiny|Furs
44|Dřevo|Wood
45|Korek|Cork
46|Košíkářské výrobky|Basketware
47|Buničina a sběrový papír|Wood pulp and waste paper
48|Papír a lepenka|Paper and cardboard
49|Knihy a tiskoviny|Books and printed matter
50|Hedvábí|Silk
51|Vlna|Wool
52|Bavlna|Cotton
53|Ostatní rostlinná vlákna|Other plant fibres
54|Syntetická vlákna nekonečná|Synthetic filament yarn
55|Syntetická vlákna stříž|Synthetic staple fibres
56|Vata, plsť a provazy|Felt, wadding and ropes
57|Koberce|Carpets
58|Krajky a speciální tkaniny|Lace and special fabrics
59|Technické textilie|Technical textiles
60|Pletené látky|Knitted fabrics
61|Pletené oděvy|Knitted clothing
62|Tkané oděvy|Woven clothing
63|Ostatní textilní výrobky|Other textile products
64|Obuv|Footwear
65|Klobouky a čepice|Hats and caps
66|Deštníky a hole|Umbrellas and canes
67|Peří a umělé květiny|Feathers and artificial flowers
68|Výrobky z kamene a cementu|Stone and cement products
69|Keramika|Ceramics
70|Sklo|Glass
71|Drahé kovy a šperky|Precious metals and jewellery
72|Železo a ocel|Iron and steel
73|Výrobky z oceli|Steel products
74|Měď|Copper
75|Nikl|Nickel
76|Hliník|Aluminium
78|Olovo|Lead
79|Zinek|Zinc
80|Cín|Tin
81|Ostatní kovy|Other metals
82|Nářadí a příbory|Tools and cutlery
83|Drobné kovové výrobky|Small metal goods
84|Stroje a počítače|Machinery and computers
85|Elektrické zboží|Electrical goods
86|Železniční technika|Railway equipment
87|Vozidla|Vehicles
88|Letadla|Aircraft
89|Lodě|Ships and boats
90|Lékařské a optické přístroje|Medical and optical devices
91|Hodinky a hodiny|Watches and clocks
92|Hudební nástroje|Musical instruments
93|Zbraně a střelivo|Arms and ammunition
94|Nábytek a svítidla|Furniture and lighting
95|Hračky a sportovní potřeby|Toys and sports goods
96|Ostatní drobné zboží|Other small goods
97|Umělecká díla|Works of art
99|Nezařazené zboží|Unspecified goods`.trim().split("\n").map((line) => { const [code, cs, en] = line.split("|"); return [code, lang === "cs" ? cs : en]; }));

  // Areas that report or receive trade but are not in the shared country list.
  const areaNames = {
    HKG: ["Hongkong", "Hong Kong"], MAC: ["Macao", "Macao"], ABW: ["Aruba", "Aruba"], BMU: ["Bermudy", "Bermuda"], CYM: ["Kajmanské ostrovy", "Cayman Islands"],
    CUW: ["Curaçao", "Curaçao"], EUR: ["Evropská unie", "European Union"], FRO: ["Faerské ostrovy", "Faroe Islands"], PYF: ["Francouzská Polynésie", "French Polynesia"],
    MSR: ["Montserrat", "Montserrat"], TCA: ["Turks a Caicos", "Turks and Caicos Islands"], VGB: ["Britské Panenské ostrovy", "British Virgin Islands"], AIA: ["Anguilla", "Anguilla"],
    ASM: ["Americká Samoa", "American Samoa"], WLF: ["Wallis a Futuna", "Wallis and Futuna"], COK: ["Cookovy ostrovy", "Cook Islands"], GIB: ["Gibraltar", "Gibraltar"],
    GRL: ["Grónsko", "Greenland"], NCL: ["Nová Kaledonie", "New Caledonia"], GUM: ["Guam", "Guam"], S19: ["Ostatní Asie (nerozlišeno)", "Other Asia (not specified)"],
    E19: ["Ostatní Evropa (nerozlišeno)", "Other Europe (not specified)"], A79: ["Latinská Amerika (nerozlišeno)", "Latin America (not specified)"], A59: ["Severní a Střední Amerika (nerozlišeno)", "North and Central America (not specified)"],
    _X: ["Neurčené země", "Not specified"], X1: ["Zásoby lodí a letadel", "Ship and aircraft supplies"], X2: ["Svobodná pásma", "Free zones"], XX: ["Zvláštní kategorie", "Special categories"],
  };
  const notACountry = /^(?:_X|X\d|XX|[EA]\d\d)$/;
  const placeName = (code, fallback) => {
    const key = String(code || "").trim();
    return window.PSDCountryNames?.name(key, lang) || areaNames[key]?.[lang === "cs" ? 0 : 1] || fallback || key;
  };
  window.PSDTradePlaceName = placeName;
  const productLabel = (item) => productNames[item.code] || String(item.name || item.code).split(";")[0].trim();
  // English sentences need the article these names take in running text.
  const withArticle = new Set(["USA", "GBR", "NLD", "ARE", "PHL", "BHS", "GMB", "MDV", "MHL", "SLB", "DOM", "CAF", "COD", "COG", "COM", "EUR", "CYM", "FRO", "FSM"]);

  if (document.documentElement.lang === "en") document.querySelectorAll("main [data-en]").forEach((node) => { node.textContent = node.dataset.en; });
  document.querySelectorAll("[data-trade-copy]").forEach((node) => {
    const value = copy[node.dataset.tradeCopy];
    if (value) node.textContent = value;
  });
  // The page copy is now in the chosen language: lift the language paint guard
  // rather than leaving the report blank for its five-second fallback.
  window.psdLanguageReady?.();

  const $ = (selector) => document.querySelector(selector);
  const isFlow = (value) => value === "import" || value === "export";
  const state = {
    country: (params.get("code") || "DEU").toUpperCase(), frequency: params.get("freq") === "M" ? "M" : "A", period: params.get("period") || null,
    size: ["export", "import"].includes(params.get("size")) ? params.get("size") : "turnover",
    sector: groups.some((group) => group.id === params.get("sector")) ? params.get("sector") : null,
    product: /^\d{2}$/.test(params.get("product") || "") ? params.get("product") : null,
    partner: /^[A-Z0-9_]{2,3}$/.test((params.get("partner") || "").toUpperCase()) ? params.get("partner").toUpperCase() : null,
    drawerFlow: isFlow(params.get("flow")) ? params.get("flow") : "export",
    sort: { partner: { key: "export", dir: -1 }, product: { key: "export", dir: -1 } }, expanded: { partner: false, product: false },
    profile: null, history: null, partnerCache: new Map(), request: 0, opener: null,
  };

  const locale = lang === "cs" ? "cs-CZ" : "en-US";
  const minus = (text) => text.replace(/^-/, "−");
  const dollars = { notation: "compact", maximumSignificantDigits: 3, style: "currency", currency: "USD", currencyDisplay: lang === "cs" ? "code" : "symbol" };
  const axisMoney = new Intl.NumberFormat(locale, dollars);
  const money = new Intl.NumberFormat(locale, { ...dollars, minimumSignificantDigits: 3 });
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 });
  const escapeHTML = (value) => String(value ?? "").replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[character]));
  const known = Number.isFinite;
  const fmt = (value) => known(value) ? minus(money.format(value)) : "—";
  const signed = (value) => known(value) ? `${value > 0 ? "+" : ""}${minus(money.format(value))}` : "—";
  // Czech puts the currency after the amount; dense rows and axes state it once in the note.
  const short = (text) => text.replace(/\s?USD$/, "");
  const balanceText = (row) => known(row.balance) ? signed(row.balance) : known(row.bound) ? `min. ${signed(row.bound)}` : "—";
  const tone = (value) => !known(value) || value === 0 ? "neutral" : value > 0 ? "positive" : "negative";
  const monthName = new Intl.DateTimeFormat(locale, { month: "short", year: "numeric", timeZone: "UTC" });
  const periodLabel = (period) => period?.length === 6 ? monthName.format(new Date(Date.UTC(Number(period.slice(0, 4)), Number(period.slice(4)) - 1, 1))) : period || "—";
  const loadingBlock = (text, className = "") => `<div class="trade-loading ${className}">${escapeHTML(text)}</div>`;

  const updateURL = () => {
    const url = new URL(location.href);
    const set = (key, value) => value ? url.searchParams.set(key, value) : url.searchParams.delete(key);
    set("code", state.country); set("freq", state.frequency); set("size", state.size); set("lang", lang);
    set("period", state.period); set("sector", state.sector); set("product", state.product); set("partner", state.partner);
    set("flow", state.product ? state.drawerFlow : null);
    history.replaceState(null, "", url);
  };

  function pairRows(rows) {
    const map = new Map();
    rows.forEach((row) => {
      const entry = map.get(row.period) || { period: row.period, import: null, export: null };
      entry[row.flow] = row.value_usd;
      map.set(row.period, entry);
    });
    return [...map.values()].sort((a, b) => a.period.localeCompare(b.period));
  }

  // Annual totals: the long history, with the profile's own totals on top because partners
  // and goods are published for exactly that release.
  function annualRows() {
    const map = new Map((state.history || []).map((row) => [row.period, { ...row }]));
    pairRows((state.profile?.totals || []).filter((row) => row.frequency === "A")).forEach((row) => {
      const entry = map.get(row.period) || { period: row.period, import: null, export: null };
      ["import", "export"].forEach((flow) => { if (known(row[flow])) entry[flow] = row[flow]; });
      map.set(row.period, entry);
    });
    return [...map.values()].filter((row) => known(row.import) || known(row.export)).sort((a, b) => a.period.localeCompare(b.period));
  }
  const monthlyRows = () => pairRows((state.profile?.totals || []).filter((row) => row.frequency === "M"));

  // The headline and every split on the page describe one year.
  function headlineRow() {
    const rows = annualRows();
    const splitYear = state.profile?.partners?.[0]?.year || state.profile?.products?.[0]?.year;
    return rows.find((row) => row.period === String(splitYear)) || rows.at(-1) || null;
  }

  function combine(rows) {
    const map = new Map();
    rows.forEach((row) => {
      const code = String(row.code || "").trim();
      const entry = map.get(code) || { code, name: row.name, year: row.year, import: null, export: null };
      entry[row.flow] = row.value_usd;
      map.set(code, entry);
    });
    return [...map.values()].map((row) => {
      const balance = known(row.export) && known(row.import) ? row.export - row.import : null;
      const turnover = (known(row.export) ? row.export : 0) + (known(row.import) ? row.import : 0);
      return { ...row, balance, turnover, ratio: known(balance) && turnover > 0 ? balance / turnover : null, bound: null };
    }).filter((row) => row.turnover > 0);
  }
  const productRows = () => combine(state.profile?.products || []).map((row) => ({ ...row, kind: "product", label: productLabel(row), group: groups.find((group) => Number(row.code) >= group.min && Number(row.code) <= group.max) })).filter((row) => row.group);

  // Only the 20 largest partners per direction are published. A partner missing from one
  // list traded less than the smallest one on it, which still bounds the balance.
  function partnerRows() {
    const rows = combine(state.profile?.partners || []);
    const floor = Object.fromEntries(["import", "export"].map((flow) => [flow, Math.min(...rows.map((row) => row[flow]).filter(known))]));
    return rows.map((row) => {
      let bound = null;
      if (row.export === null && known(floor.export) && row.import > floor.export) bound = floor.export - row.import;
      if (row.import === null && known(floor.import) && row.export > floor.import) bound = row.export - floor.import;
      return { ...row, kind: "partner", label: placeName(row.code, row.name), bound };
    });
  }

  /* ---------- Headline ---------- */

  function renderHeadline(row) {
    const name = placeName(state.country);
    if (!row) { $("#trade-title").textContent = `${copy.title}: ${name}`; $("#trade-kpis").innerHTML = ""; return; }
    const balance = known(row.export) && known(row.import) ? row.export - row.import : null;
    const gap = known(balance) ? fmt(Math.abs(balance)) : null;
    let title;
    if (lang === "cs") {
      title = known(balance) ? (balance >= 0 ? `${name}: vývoz zboží v roce ${row.period} převýšil dovoz o ${gap}` : `${name}: dovoz zboží v roce ${row.period} převýšil vývoz o ${gap}`)
        : `${name}: ${known(row.export) ? "vývoz" : "dovoz"} zboží v roce ${row.period} činil ${fmt(row.export ?? row.import)}`;
    } else {
      const subject = withArticle.has(state.country) ? `The ${name}` : name;
      title = known(balance) ? (balance >= 0 ? `${subject} exported ${gap} more goods than it imported in ${row.period}` : `${subject} imported ${gap} more goods than it exported in ${row.period}`)
        : `${subject} ${known(row.export) ? "exported" : "imported"} ${fmt(row.export ?? row.import)} of goods in ${row.period}`;
    }
    $("#trade-title").textContent = title;
    const max = Math.max(row.export || 0, row.import || 0, 1);
    const bars = [[copy.exports, row.export, "export", 0, row.export], [copy.imports, row.import, "import", 0, row.import]];
    if (known(balance)) bars.push([balance >= 0 ? copy.surplus : copy.deficit, balance, balance >= 0 ? "surplus" : "deficit", Math.min(row.export, row.import), Math.abs(balance)]);
    $("#trade-kpis").innerHTML = bars.map(([label, value, className, start, length]) => `<div class="trade-total ${className}"><span>${escapeHTML(label)}</span><i>${known(value) ? `<b style="left:${(start / max * 100).toFixed(2)}%;width:${(length / max * 100).toFixed(2)}%"></b>` : ""}</i><strong>${escapeHTML(className === "export" || className === "import" ? fmt(value) : signed(value))}</strong></div>`).join("");
  }

  // One everyday sentence under the bars, the reporting facts, and services next to goods.
  function renderMeaning(row) {
    const both = known(row?.export) && known(row?.import) && row.import > 0; const lead = $("#trade-lead"); const surplus = both && row.export >= row.import;
    lead.hidden = !both; $("#trade-meaning").hidden = !both;
    if (both) {
      const ratio = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(row.export / row.import * 100);
      lead.textContent = lang === "cs"
        ? `Na každých 100 USD dovezeného zboží připadlo vyvezené zboží za ${ratio} USD. ${surplus ? "Přebytek není automaticky dobrá zpráva a neznamená zisk." : "Schodek není automaticky špatná zpráva a neznamená ztrátu."}`
        : `For every $100 of goods it imported, it exported $${ratio} worth. ${surplus ? "A surplus is not automatically good, and it is not a profit." : "A deficit is not automatically bad, and it is not a loss."}`;
    }
    const released = (state.profile?.totals || []).filter((item) => item.frequency === "A" && item.period === row?.period).map((item) => item.source_last_released).filter(Boolean).sort().at(-1);
    const date = released && new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(released));
    $("#trade-released").textContent = date ? (lang === "cs" ? `Zdroj: UN Comtrade, údaje zveřejněné ${date}.` : `Source: UN Comtrade, figures released ${date}.`) : `${copy.sourceLine}.`;
    renderServicesLine();
  }

  // Services end a year or more before goods, so both balances are given for the services year.
  function renderServicesLine() {
    const link = $("#trade-services-headline"); const { year, balance } = link.dataset; link.hidden = !year; if (!year) return;
    const goods = annualRows().find((row) => row.period === year); const gap = known(goods?.export) && known(goods?.import) ? goods.export - goods.import : null;
    const services = signed(Number(balance));
    link.textContent = known(gap) ? (lang === "cs" ? `Pro srovnání rok ${year}: zboží ${signed(gap)}, služby ${services}.` : `For comparison, ${year}: goods ${signed(gap)}, services ${services}.`)
      : (lang === "cs" ? `Bilance služeb v roce ${year}: ${services}.` : `Services balance in ${year}: ${services}.`);
  }
  window.PSDTradeServicesLine = renderServicesLine;

  /* ---------- Balance bars ---------- */

  const gapOf = (row) => known(row.balance) ? row.balance : row.bound;
  function pickExtremes(rows, count = 9) {
    const ranked = rows.filter((row) => known(gapOf(row)) && gapOf(row) !== 0).sort((a, b) => gapOf(b) - gapOf(a));
    const plus = ranked.filter((row) => gapOf(row) > 0); const minusRows = ranked.filter((row) => gapOf(row) < 0).reverse();
    const negatives = Math.min(minusRows.length, Math.max(4, count - plus.length));
    return [...plus.slice(0, count - negatives), ...minusRows.slice(0, negatives).reverse()];
  }

  function renderBalances() {
    const partners = pickExtremes(partnerRows().filter((row) => !notACountry.test(row.code))); const products = pickExtremes(productRows());
    [["#trade-partners-finding", partners], ["#trade-products-finding", products]].forEach(([selector, rows]) => {
      const most = rows[0]; const least = rows.at(-1); const parts = [];
      if (most && gapOf(most) > 0) parts.push(`${copy.topPlus}: ${most.label} (${balanceText(most)}).`);
      if (least && gapOf(least) < 0) parts.push(`${copy.topMinus}: ${least.label} (${balanceText(least)}).`);
      $(selector).textContent = parts.join(" ");
    });
    const values = [...partners, ...products].map(gapOf); const low = Math.min(0, ...values); const high = Math.max(0, ...values); const span = high - low || 1; const zero = -low / span * 100;
    [["#trade-balance-partners", partners], ["#trade-balance-products", products]].forEach(([selector, rows]) => {
      $(selector).innerHTML = rows.length ? rows.map((row) => {
        const value = gapOf(row); const width = Math.abs(value) / span * 100;
        return `<button type="button" class="trade-balance-row" data-open="${row.kind}" data-code="${escapeHTML(row.code)}"><span>${escapeHTML(row.label)}</span><i style="--zero:${zero.toFixed(2)}%"><b class="${tone(value)}" style="left:${(value < 0 ? zero - width : zero).toFixed(2)}%;width:${width.toFixed(2)}%"></b></i><strong>${escapeHTML(short(balanceText(row)))}</strong></button>`;
      }).join("") : `<p class="trade-empty">${escapeHTML(copy.noRanking)}</p>`;
    });
    $("#trade-minimum-note").hidden = !partners.some((row) => !known(row.balance));
    renderCoverage();
  }

  // How much of all trade the published partner lists hold.
  function renderCoverage() {
    const rows = state.profile?.partners || []; const year = rows[0]?.year;
    const [out, into] = ["export", "import"].map((flow) => {
      const total = (state.profile?.totals || []).find((row) => row.frequency === "A" && row.year === year && row.flow === flow)?.value_usd;
      const listed = rows.filter((row) => row.flow === flow).reduce((sum, row) => sum + row.value_usd, 0);
      return total > 0 && listed > 0 && listed <= total ? new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(listed / total) : null;
    });
    const node = $("#trade-coverage"); node.hidden = !out || !into;
    if (out && into) node.textContent = lang === "cs" ? `Největší partneři v každém směru pokrývají ${out} vývozu a ${into} dovozu; ostatní země tu chybějí.` : `The largest partners in each direction cover ${out} of exports and ${into} of imports; other countries are not listed.`;
  }

  // Exact dollars as published, with the smallest possible balance kept apart from a known one.
  function downloadTable(kind) {
    const rows = kind === "partner" ? partnerRows() : productRows(); const quote = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const head = ["reporter", "year", "code", "name", "exports_usd", "imports_usd", "balance_usd", "balance_at_least_usd", "source"];
    const lines = rows.map((row) => [state.country, row.year, row.code, row.label, row.export, row.import, row.balance, row.bound, "UN Comtrade"].map(quote).join(","));
    const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob([`\ufeff${[head.join(","), ...lines].join("\n")}\n`], { type: "text/csv;charset=utf-8" }));
    link.download = `trade-${state.country}-${rows[0]?.year || ""}-${kind === "partner" ? "partners" : "goods"}.csv`; link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  /* ---------- Sortable tables ---------- */

  function tableUnit(rows) {
    const max = Math.max(...rows.flatMap((row) => [row.export, row.import]).filter(known), 0);
    if (max >= 1e9) return [1e9, copy.billions];
    if (max >= 1e6) return [1e6, copy.millions];
    return [1, copy.dollars];
  }

  function renderTable(kind) {
    const host = $(kind === "partner" ? "#trade-partners" : "#trade-products"); const rows = kind === "partner" ? partnerRows() : productRows();
    if (!rows.length) { host.innerHTML = `<p class="trade-empty">${escapeHTML(copy.noRanking)}</p>`; return; }
    const { key, dir } = state.sort[kind]; const [divisor, unit] = tableUnit(rows);
    const number = new Intl.NumberFormat(locale, { minimumFractionDigits: divisor === 1 ? 0 : 1, maximumFractionDigits: divisor === 1 ? 0 : 1 });
    const cell = (value, sign = false) => {
      if (!known(value)) return "—";
      const scaled = value / divisor;
      if (value !== 0 && Math.abs(scaled) < 0.05 && divisor !== 1) return sign ? "≈ 0" : `<${number.format(0.1)}`;
      return `${sign && value > 0 ? "+" : ""}${minus(number.format(scaled))}`;
    };
    const sortValue = (row) => key === "label" ? row.label : key === "balance" ? gapOf(row) : row[key];
    const sorted = [...rows].sort((a, b) => {
      const x = sortValue(a); const y = sortValue(b);
      if (key === "label") return dir * x.localeCompare(y, lang);
      if (!known(x) || !known(y)) return known(x) ? -1 : known(y) ? 1 : 0;
      return dir * (x - y);
    });
    const visible = state.expanded[kind] ? sorted : sorted.slice(0, 12);
    const columns = [["label", kind === "partner" ? copy.partnerColumn : copy.productColumn], ["export", copy.exports], ["import", copy.imports], ["balance", copy.balance]];
    host.innerHTML = `<table><caption>${escapeHTML(`${unit}, ${rows[0].year}`)}</caption><thead><tr>${columns.map(([id, label]) => `<th scope="col" aria-sort="${id === key ? (dir < 0 ? "descending" : "ascending") : "none"}"><button type="button" data-sort="${id}">${escapeHTML(label)}</button></th>`).join("")}</tr></thead><tbody>${visible.map((row) => `<tr data-open="${kind}" data-code="${escapeHTML(row.code)}"><th scope="row"><button type="button">${escapeHTML(row.label)}</button></th><td>${escapeHTML(cell(row.export))}</td><td>${escapeHTML(cell(row.import))}</td><td class="${tone(gapOf(row))}">${known(row.balance) || row.bound === null ? "" : "<small>min.</small> "}${escapeHTML(cell(gapOf(row), true))}</td></tr>`).join("")}</tbody></table><div class="trade-table-actions">${rows.length > 12 ? `<button type="button" class="trade-more" data-more="${kind}" aria-expanded="${state.expanded[kind]}">${escapeHTML(state.expanded[kind] ? copy.showLess : `${copy.showAll} (${rows.length})`)}</button>` : ""}<button type="button" class="trade-more" data-csv="${kind}">${escapeHTML(copy.download)}</button></div>`;
  }

  /* ---------- Goods map ---------- */

  function binaryTreemap(items, rectangle) {
    const output = [];
    const place = (nodes, rect) => {
      if (!nodes.length || rect.w <= 0 || rect.h <= 0) return;
      if (nodes.length === 1) { output.push({ ...nodes[0], rect }); return; }
      const total = nodes.reduce((sum, item) => sum + item.weight, 0);
      let split = 1; let running = nodes[0].weight; let best = Math.abs(total / 2 - running);
      for (let index = 2; index < nodes.length; index += 1) {
        running += nodes[index - 1].weight;
        const distance = Math.abs(total / 2 - running);
        if (distance < best) { best = distance; split = index; }
      }
      const first = nodes.slice(0, split); const second = nodes.slice(split);
      const ratio = first.reduce((sum, item) => sum + item.weight, 0) / total;
      if (rect.w >= rect.h) {
        place(first, { ...rect, w: rect.w * ratio }); place(second, { ...rect, x: rect.x + rect.w * ratio, w: rect.w * (1 - ratio) });
      } else {
        place(first, { ...rect, h: rect.h * ratio }); place(second, { ...rect, y: rect.y + rect.h * ratio, h: rect.h * (1 - ratio) });
      }
    };
    place([...items].sort((a, b) => b.weight - a.weight), rectangle);
    return output;
  }

  function tileColor(ratio) {
    const neutral = [92, 96, 98]; const target = ratio >= 0 ? [168, 182, 63] : [201, 50, 55];
    const amount = known(ratio) ? Math.min(1, Math.abs(ratio) * 2.4) : 0;
    const rgb = neutral.map((value, index) => Math.round(value + (target[index] - value) * amount));
    const light = rgb.map((value) => { const c = value / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
    const luminance = 0.2126 * light[0] + 0.7152 * light[1] + 0.0722 * light[2];
    return { background: `rgb(${rgb.join(",")})`, ink: luminance > 0.179 ? "#000000" : "#ffffff" };
  }

  // A name is drawn whole or not at all: never cut off inside a tile.
  const ruler = document.createElement("canvas").getContext("2d");
  function fitLabel(text, amount, width, height) {
    const w = width - 14; const h = height - 10;
    for (const size of [19, 16, 14, 12, 11]) {
      ruler.font = `700 ${size}px Arial, sans-serif`;
      const lines = [""];
      let fits = true;
      text.split(" ").forEach((word) => {
        if (ruler.measureText(word).width > w) fits = false;
        const joined = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
        if (ruler.measureText(joined).width <= w) lines[lines.length - 1] = joined; else lines.push(word);
      });
      if (!fits || lines.length > 3) continue;
      const nameHeight = lines.length * size * 1.12; const amountSize = Math.max(11, Math.round(size * 0.82));
      ruler.font = `700 ${amountSize}px Arial, sans-serif`;
      const withAmount = nameHeight + amountSize * 1.3 + 3 <= h && ruler.measureText(amount).width <= w;
      if (withAmount) return { size, amountSize };
      if (nameHeight <= h && size <= 14) return { size, amountSize: 0 };
    }
    return null;
  }

  function renderMatrix() {
    const host = $("#trade-matrix"); const rows = productRows().map((row) => ({ ...row, weight: state.size === "turnover" ? row.turnover : row[state.size] || 0 })).filter((row) => row.weight > 0);
    document.querySelectorAll("#trade-size-metric button").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.size === state.size)));
    if (!rows.length) { host.innerHTML = loadingBlock(copy.noRanking); return; }
    const width = host.parentElement.clientWidth || 1120; const narrow = width < 700;
    const selected = groups.find((group) => group.id === state.sector && rows.some((row) => row.group.id === group.id)); const height = narrow ? 560 : selected ? 560 : 680;
    host.style.height = `${height}px`;
    const grouped = (selected ? [selected] : groups).map((group) => {
      const items = rows.filter((row) => row.group.id === group.id); const sum = (key) => items.reduce((total, item) => total + (item[key] || 0), 0);
      const exports = sum("export"); const imports = sum("import");
      return { ...group, items, weight: sum("weight"), export: exports, import: imports, balance: exports - imports, ratio: exports + imports > 0 ? (exports - imports) / (exports + imports) : null };
    }).filter((group) => group.items.length);
    const everything = grouped.reduce((total, group) => total + group.weight, 0); const top = grouped.reduce((best, group) => group.weight > best.weight ? group : best);
    $("#trade-matrix-title").textContent = selected?.name || copy.allSectors;
    $("#trade-matrix-meta").textContent = `${rows[0].year} · ${selected ? `${grouped[0].items.length} ${copy.chapters} · ` : ""}${fmt(everything)}${selected ? "" : ` · ${copy.topGroup}: ${top.name}, ${percent.format(top.weight / everything)}`}`;
    $("#trade-matrix-back").hidden = !selected; $("#trade-matrix-back").setAttribute("aria-label", copy.backAll);
    const tile = (item, rect, name, attributes) => {
      // Too thin to see or press; the goods table still lists it.
      if (rect.w < 2 || rect.h < 2) return "";
      const color = tileColor(item.ratio); const amount = fmt(item.weight); const fit = fitLabel(name, amount, rect.w, rect.h);
      const label = `${name}. ${copy.exports} ${fmt(item.export)}, ${copy.imports} ${fmt(item.import)}, ${copy.balance} ${signed(item.balance)}`;
      return `<button type="button" class="trade-matrix-tile" ${attributes} data-tip="${escapeHTML(label)}" aria-label="${escapeHTML(label)}" style="left:${rect.x.toFixed(2)}px;top:${rect.y.toFixed(2)}px;width:${rect.w.toFixed(2)}px;height:${rect.h.toFixed(2)}px;background:${color.background};color:${color.ink}">${fit ? `<b style="font-size:${fit.size}px">${escapeHTML(name)}</b>${fit.amountSize ? `<strong style="font-size:${fit.amountSize}px">${escapeHTML(amount)}</strong>` : ""}` : ""}</button>`;
    };
    // A phone cannot hold 97 legible tiles: it starts with the 18 groups.
    if (narrow && !selected) {
      host.innerHTML = binaryTreemap(grouped, { x: 0, y: 0, w: width, h: height }).map((group) => tile(group, group.rect, group.name, `data-sector="${group.id}"`)).join("");
      return;
    }
    host.innerHTML = binaryTreemap(grouped, { x: 0, y: 0, w: width, h: height }).map((group) => {
      const { x, y, w, h } = group.rect; if (w < 2 || h < 2) return ""; ruler.font = "700 11px Arial, sans-serif";
      const header = !selected && h >= 60 && ruler.measureText(group.name).width + 18 <= w ? 24 : 0;
      const items = binaryTreemap(group.items, { x: 0, y: header, w: Math.max(1, w - 3), h: Math.max(1, h - header - 3) });
      return `<section class="trade-matrix-group" style="left:${(x + 1.5).toFixed(2)}px;top:${(y + 1.5).toFixed(2)}px;width:${Math.max(1, w - 3).toFixed(2)}px;height:${Math.max(1, h - 3).toFixed(2)}px">${header ? `<button type="button" class="trade-matrix-group-title" data-sector="${group.id}" aria-label="${escapeHTML(`${copy.openSector}: ${group.name}`)}">${escapeHTML(group.name)}</button>` : ""}${items.map((item) => tile(item, item.rect, item.label, `data-product="${escapeHTML(item.code)}"`)).join("")}</section>`;
    }).join("");
  }

  function moveTooltip(event) {
    const tooltip = $("#trade-market-tooltip"); const tile = event.target.closest?.("[data-tip]");
    if (!tile) { tooltip.hidden = true; return; }
    const shell = tooltip.parentElement.getBoundingClientRect(); const box = tile.getBoundingClientRect();
    const x = event.clientX || box.left + box.width / 2; const y = event.clientY || box.top + box.height / 2;
    tooltip.textContent = tile.dataset.tip; tooltip.hidden = false;
    tooltip.style.left = `${Math.max(8, Math.min(shell.width - tooltip.offsetWidth - 8, x - shell.left + 14))}px`; tooltip.style.top = `${Math.max(8, Math.min(shell.height - tooltip.offsetHeight - 8, y - shell.top + 14))}px`;
  }

  /* ---------- Trend ---------- */

  function niceTicks(max) {
    const rough = max / 4 || 1; const power = 10 ** Math.floor(Math.log10(rough)); const step = [1, 2, 2.5, 5, 10].find((value) => value >= rough / power) * power;
    return Array.from({ length: Math.ceil(max / step) + 1 }, (_, index) => index * step);
  }

  function renderTrend() {
    // Without monthly reports the switch would only lead to an empty chart.
    const hasMonths = monthlyRows().length > 0; $("#trade-frequency").hidden = !hasMonths; if (!hasMonths) state.frequency = "A";
    const monthly = state.frequency === "M"; const source = monthly ? monthlyRows() : annualRows(); const host = $("#trade-chart");
    document.querySelectorAll("#trade-frequency button").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.frequency === state.frequency)));
    if (!source.length) { $("#trade-trend-title").textContent = copy.trendTitle; host.innerHTML = loadingBlock(monthly ? copy.noData : copy.noAnnual); $("#trade-selected-period").innerHTML = ""; $("#trade-trend-finding").textContent = ""; state.period = null; return; }
    const complete = source.filter((row) => known(row.export) && known(row.import));
    $("#trade-trend-finding").textContent = complete.length ? `${monthly ? copy.monthsPlus : copy.yearsPlus}: ${complete.filter((row) => row.export > row.import).length} ${copy.outOf} ${complete.length}.` : "";
    const rows = fillPeriods(source, monthly); const first = periodLabel(rows[0].period); const last = periodLabel(rows.at(-1).period);
    $("#trade-trend-title").textContent = `${monthly ? copy.trendMonthly : copy.trendAnnual}, ${first === last ? first : `${first}–${last}`}`;
    if (!rows.some((row) => row.period === state.period)) state.period = rows.at(-1).period;
    renderChart(rows); renderSelected(rows.find((row) => row.period === state.period));
  }

  // Periods nobody reported stay in the sequence, so the lines break there.
  function fillPeriods(rows, monthly) {
    const byPeriod = new Map(rows.map((row) => [row.period, row])); const output = []; const last = rows.at(-1).period;
    let year = Number(rows[0].period.slice(0, 4)); let month = monthly ? Number(rows[0].period.slice(4)) : 0;
    for (let guard = 0; guard < 2000; guard += 1) {
      const period = monthly ? `${year}${String(month).padStart(2, "0")}` : String(year);
      output.push(byPeriod.get(period) || { period, import: null, export: null });
      if (period >= last) break;
      if (monthly && month < 12) month += 1; else { year += 1; month = monthly ? 1 : 0; }
    }
    return output;
  }

  function renderSelected(row) {
    const balance = known(row?.export) && known(row?.import) ? row.export - row.import : null;
    $("#trade-selected-period").innerHTML = `<b>${escapeHTML(periodLabel(row?.period))}</b><span>${escapeHTML(copy.exports)}<strong>${escapeHTML(fmt(row?.export))}</strong></span><span>${escapeHTML(copy.imports)}<strong>${escapeHTML(fmt(row?.import))}</strong></span><span>${escapeHTML(copy.balance)}<strong class="${tone(balance)}">${escapeHTML(signed(balance))}</strong></span>`;
  }

  function renderChart(rows) {
    const host = $("#trade-chart"); const width = Math.max(300, host.clientWidth - 24); const narrow = width < 640; const height = narrow ? 330 : 420;
    const margin = { top: 20, right: narrow ? 82 : 128, bottom: 34, left: narrow ? 58 : 82 }; const plotW = width - margin.left - margin.right; const plotH = height - margin.top - margin.bottom;
    const ticks = niceTicks(Math.max(...rows.flatMap((row) => [row.import, row.export]).filter(known), 1)); const yMax = ticks.at(-1);
    const x = (index) => margin.left + (rows.length === 1 ? plotW / 2 : index / (rows.length - 1) * plotW); const y = (value) => margin.top + plotH - value / yMax * plotH;
    const point = (index, value) => `${x(index).toFixed(1)},${y(value).toFixed(1)}`;
    const line = (flow) => rows.map((row, index) => known(row[flow]) ? `${index && known(rows[index - 1][flow]) ? "L" : "M"}${point(index, row[flow])}` : "").join(" ");
    const lonely = ["export", "import"].flatMap((flow) => rows.map((row, index) => known(row[flow]) && !known(rows[index - 1]?.[flow]) && !known(rows[index + 1]?.[flow]) ? `<circle class="point ${flow}" cx="${x(index).toFixed(1)}" cy="${y(row[flow]).toFixed(1)}" r="4"/>` : "")).join("");
    const areas = { surplus: "", deficit: "" };
    rows.slice(1).forEach((b, i) => {
      const a = rows[i]; if (![a.export, a.import, b.export, b.import].every(known)) return;
      const da = a.export - a.import; const db = b.export - b.import;
      const add = (gap, points) => { areas[gap >= 0 ? "surplus" : "deficit"] += `M${points.join(" L")}Z`; };
      if (da * db >= 0) { add(da || db, [point(i, a.export), point(i + 1, b.export), point(i + 1, b.import), point(i, a.import)]); return; }
      const t = da / (da - db); const cross = point(i + t, a.export + (b.export - a.export) * t);
      add(da, [point(i, a.export), cross, point(i, a.import)]); add(db, [cross, point(i + 1, b.export), point(i + 1, b.import)]);
    });
    const every = Math.max(1, Math.ceil(rows.length / Math.max(2, Math.floor(plotW / (rows[0].period.length === 6 ? 84 : 48)))));
    const xLabels = rows.map((row, index) => (rows.length - 1 - index) % every === 0 ? `<text class="axis-label" x="${x(index).toFixed(1)}" y="${height - 9}" text-anchor="middle">${escapeHTML(periodLabel(row.period))}</text>` : "").join("");
    const grid = ticks.map((value) => `<line class="grid" x1="${margin.left}" y1="${y(value).toFixed(1)}" x2="${width - margin.right}" y2="${y(value).toFixed(1)}"/><text class="axis-label" x="${margin.left - 8}" y="${(y(value) + 4).toFixed(1)}" text-anchor="end">${escapeHTML(value ? short(axisMoney.format(value)) : "0")}</text>`).join("");
    const ends = ["export", "import"].map((flow) => { const index = rows.findLastIndex((row) => known(row[flow])); return index < 0 ? null : { flow, index, value: rows[index][flow], at: y(rows[index][flow]) }; }).filter(Boolean).sort((a, b) => a.at - b.at);
    if (ends.length === 2 && ends[1].at - ends[0].at < 34) { const middle = Math.min(height - margin.bottom - 24, Math.max(margin.top + 20, (ends[0].at + ends[1].at) / 2)); ends[0].at = middle - 17; ends[1].at = middle + 17; }
    const endLabels = ends.map((end) => `<g class="end-label ${end.flow}"><text x="${width - margin.right + 10}" y="${(end.at - 1).toFixed(1)}">${escapeHTML(end.flow === "export" ? copy.exports : copy.imports)}</text><text class="amount" x="${width - margin.right + 10}" y="${(end.at + 14).toFixed(1)}">${escapeHTML(short(fmt(end.value)))}</text></g>`).join("");
    host.innerHTML = `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" aria-hidden="true">${grid}<path class="gap surplus" d="${areas.surplus}"/><path class="gap deficit" d="${areas.deficit}"/><path class="series import" d="${line("import")}"/><path class="series export" d="${line("export")}"/>${lonely}${xLabels}${endLabels}<line class="crosshair" y1="${margin.top}" y2="${margin.top + plotH}"/></svg>`;
    host.tabIndex = 0; host.setAttribute("role", "slider"); host.setAttribute("aria-label", $("#trade-trend-title").textContent); host.setAttribute("aria-valuemin", "0"); host.setAttribute("aria-valuemax", String(rows.length - 1));
    const select = (index, commit) => {
      const row = rows[Math.max(0, Math.min(rows.length - 1, index))]; const at = rows.indexOf(row);
      const crosshair = host.querySelector(".crosshair"); crosshair.setAttribute("x1", x(at)); crosshair.setAttribute("x2", x(at));
      host.setAttribute("aria-valuenow", String(at)); host.setAttribute("aria-valuetext", `${periodLabel(row.period)}: ${copy.exports} ${fmt(row.export)}, ${copy.imports} ${fmt(row.import)}`);
      renderSelected(row); if (commit) { state.period = row.period; updateURL(); }
    };
    const current = () => rows.findIndex((row) => row.period === state.period);
    const fromPointer = (event) => Math.round(((event.clientX - host.querySelector("svg").getBoundingClientRect().left) - margin.left) / plotW * (rows.length - 1));
    host.onpointermove = (event) => select(fromPointer(event), false); host.onclick = (event) => select(fromPointer(event), true); host.onpointerleave = () => select(current(), false);
    host.onkeydown = (event) => {
      const next = { ArrowLeft: current() - 1, ArrowRight: current() + 1, Home: 0, End: rows.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault(); select(next, true);
    };
    select(current(), false);
  }

  /* ---------- Detail panel ---------- */

  function openDetail(kind, code, opener) {
    if (opener) state.opener = opener;
    state.product = kind === "product" ? code : null; state.partner = kind === "partner" ? code : null;
    $("#trade-market-tooltip").hidden = true; renderDrawer(); updateURL();
    if (opener) $("#trade-market-drawer [data-close]")?.focus({ preventScroll: true });
    if (kind === "product") loadProductPartners(code);
  }

  function closeDetail() {
    if (!state.product && !state.partner) return;
    state.product = null; state.partner = null; renderDrawer(); updateURL();
    const opener = state.opener; state.opener = null; if (opener?.isConnected) opener.focus({ preventScroll: true });
  }

  async function loadProductPartners(code) {
    const country = state.country; const key = `${country}:${code}`; if (state.partnerCache.has(key)) return;
    let data;
    try {
      const response = await fetch(`/api/v1/trade/product-partners?country=${encodeURIComponent(country)}&product=${encodeURIComponent(code)}`);
      if (!response.ok) throw new Error(`partners ${response.status}`);
      data = (await response.json()).data; state.partnerCache.set(key, data);
    } catch (error) { console.error(error); data = { error: true }; }
    if (state.country === country && state.product === code) renderDrawer(data);
  }

  function renderDrawer(loaded) {
    const drawer = $("#trade-market-drawer"); const kind = state.product ? "product" : "partner";
    const item = (state.product || state.partner) && (kind === "product" ? productRows() : partnerRows()).find((row) => row.code === (state.product || state.partner));
    if (!item) { drawer.hidden = true; drawer.innerHTML = ""; return; }
    const total = (flow) => (state.profile.totals || []).find((row) => row.frequency === "A" && row.year === item.year && row.flow === flow)?.value_usd;
    const share = (flow) => known(item[flow]) && total(flow) > 0 ? percent.format(item[flow] / total(flow)) : "—";
    const metric = (label, value, className = "") => `<div class="${className}"><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>`;
    let extra = "";
    if (kind === "product") {
      const data = loaded || state.partnerCache.get(`${state.country}:${item.code}`);
      const rows = (data?.partners || []).filter((row) => row.flow === state.drawerFlow).slice(0, 12); const max = Math.max(...rows.map((row) => row.value_usd), 1);
      const list = !data ? copy.loading : data.error ? copy.partnerError : !rows.length ? copy.noPartners : null;
      extra = `<div class="trade-drawer-tabs"><h4>${escapeHTML(copy.leadingPartners)}</h4><div>${["export", "import"].map((flow) => `<button type="button" data-drawer-flow="${flow}" aria-pressed="${state.drawerFlow === flow}">${escapeHTML(flow === "export" ? copy.exports : copy.imports)}</button>`).join("")}</div></div>${list ? `<p class="trade-drawer-message">${escapeHTML(list)}</p>` : `<ol class="trade-drawer-partners">${rows.map((row) => `<li><span>${escapeHTML(placeName(row.code, row.name))}</span><i><em style="width:${Math.max(1, row.value_usd / max * 100).toFixed(1)}%"></em></i><strong>${escapeHTML(fmt(row.value_usd))}</strong></li>`).join("")}</ol>`}<p class="trade-drawer-codes">${escapeHTML(copy.customsCode)}: ${escapeHTML(item.code)}<br>${escapeHTML(copy.officialName)}: ${escapeHTML(item.name)}</p>`;
    } else {
      const note = known(item.balance) ? "" : known(item.bound) ? copy.minimumDetail : copy.unknownBalance;
      extra = `${note ? `<p class="trade-drawer-message">${escapeHTML(note)}</p>` : ""}${notACountry.test(item.code) ? "" : `<p class="trade-drawer-codes">${escapeHTML(copy.countryCode)}: ${escapeHTML(item.code)}</p>`}`;
    }
    drawer.hidden = false; drawer.setAttribute("aria-label", item.label);
    drawer.innerHTML = `<header><small>${escapeHTML(`${kind === "product" ? copy.productDetail : copy.partnerDetail}, ${item.year}`)}</small><h3>${escapeHTML(item.label)}</h3><button type="button" data-close aria-label="${escapeHTML(copy.close)}">×</button></header><dl>${metric(copy.exports, fmt(item.export))}${metric(copy.imports, fmt(item.import))}${metric(copy.balance, balanceText(item), `wide ${tone(gapOf(item))}`)}${metric(copy.exportShare, share("export"))}${metric(copy.importShare, share("import"))}</dl>${extra}`;
  }

  /* ---------- Page ---------- */

  function render() {
    const row = headlineRow(); const split = Boolean(state.profile?.partners?.length || state.profile?.products?.length);
    renderHeadline(row); renderMeaning(row);
    ["pulse", "composition", "matrix"].forEach((id) => {
      document.getElementById(id).hidden = !split;
      document.querySelectorAll(`.deep-topic-rail a[href="#${id}"]`).forEach((link) => { link.hidden = !split; });
    });
    if (split) {
      $("#trade-matrix-heading").textContent = lang === "cs" ? `${copy.matrixTitle}: ${placeName(state.country)}` : `What ${withArticle.has(state.country) ? "the " : ""}${placeName(state.country)} trades`;
      renderBalances(); renderTable("partner"); renderTable("product"); renderMatrix();
    }
    document.querySelectorAll("[data-trade-source]").forEach((node) => { node.textContent = `${copy.sourceLine}, ${row?.period || "—"}. `; });
    renderTrend(); renderDrawer(); updateURL();
  }

  function setStatus(text) { const status = $("#trade-status"); status.hidden = !text; status.textContent = text || ""; }

  async function getJSON(url) {
    const response = await fetch(url);
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`${url} ${response.status}`);
    return (await response.json()).data;
  }

  async function loadProfile() {
    const country = state.country; const serial = ++state.request; const name = placeName(country);
    $("#trade-country-api").href = `/api/v1/trade?country=${encodeURIComponent(country)}`; $("#trade-lead").hidden = true; $("#trade-meaning").hidden = true;
    $("#trade-explore-link").href = `/explore/trade/?countries=${encodeURIComponent(country)}`;
    state.profile = null; state.history = null; setStatus("");
    renderHeadline(null); $("#trade-kpis").innerHTML = loadingBlock(copy.loading, "compact");
    ["#trade-chart", "#trade-matrix"].forEach((selector) => { $(selector).innerHTML = loadingBlock(copy.loading); });
    ["#trade-balance-partners", "#trade-balance-products", "#trade-partners", "#trade-products"].forEach((selector) => { $(selector).innerHTML = loadingBlock(copy.loading); });
    $("#trade-selected-period").innerHTML = "";
    const [profile, history] = await Promise.allSettled([getJSON(`/api/v1/trade?country=${encodeURIComponent(country)}`), getJSON(`/api/v1/trade/explorer?countries=${encodeURIComponent(country)}`)]);
    if (serial !== state.request) return;
    [profile, history].forEach((result) => { if (result.status === "rejected") console.error(result.reason); });
    state.profile = profile.value || null;
    const metrics = history.value?.series?.find((item) => item.country_code === country)?.metrics;
    if (metrics) state.history = pairRows([["export", "exports_usd"], ["import", "imports_usd"]].flatMap(([flow, key]) => (metrics[key]?.values || []).filter((item) => known(item.value)).map((item) => ({ period: String(item.year), flow, value_usd: item.value }))));
    render();
    const split = Boolean(state.profile?.partners?.length || state.profile?.products?.length); const headline = headlineRow();
    if (profile.status === "rejected") setStatus(copy.loadError);
    else if (!headline) setStatus(history.status === "rejected" ? copy.loadError : lang === "cs" ? `${name}: roční údaje o obchodu se zbožím tu zatím nejsou zveřejněny. Vyberte jinou zemi.` : `${name}: annual figures for trade in goods are not published here yet. Choose another country.`);
    else if (!split) setStatus(lang === "cs" ? `${name}: tady jsou jen celkový vývoz a dovoz. S kým a s čím země obchoduje, tu zatím ukázat neumíme.` : `${name}: only total exports and imports are available here. We cannot yet show which partners and goods they consist of.`);
    if (state.product) loadProductPartners(state.product);
  }

  function bindEvents() {
    document.addEventListener("click", (event) => {
      const control = event.target.closest("[data-lang],[data-deep-lang],[data-budget-lang]");
      const next = control?.dataset.lang || control?.dataset.deepLang || control?.dataset.budgetLang;
      if (!control || !["cs", "en"].includes(next) || next === lang) return;
      try { localStorage.setItem("psd-lang", next); } catch {}
      const url = new URL(location.href); url.searchParams.set("lang", next); location.href = url.href;
    });
    $("#trade-country").addEventListener("change", () => { state.country = $("#trade-country").value; state.period = null; state.sector = null; state.product = null; state.partner = null; loadProfile(); });
    document.querySelectorAll("#trade-frequency button").forEach((button) => button.addEventListener("click", () => { state.frequency = button.dataset.frequency; state.period = null; renderTrend(); updateURL(); }));
    document.querySelectorAll("#trade-size-metric button").forEach((button) => button.addEventListener("click", () => { state.size = button.dataset.size; renderMatrix(); updateURL(); }));
    $("#trade-matrix-back").addEventListener("click", () => { state.sector = null; renderMatrix(); updateURL(); });
    $("main").addEventListener("click", (event) => {
      const sort = event.target.closest("[data-sort]"); const more = event.target.closest("[data-more]"); const csv = event.target.closest("[data-csv]"); const open = event.target.closest("[data-open]"); const sector = event.target.closest("[data-sector]"); const product = event.target.closest("[data-product]");
      if (csv) downloadTable(csv.dataset.csv);
      else if (sort) {
        const kind = sort.closest("#trade-partners") ? "partner" : "product"; const current = state.sort[kind]; const key = sort.dataset.sort;
        state.sort[kind] = { key, dir: current.key === key ? -current.dir : key === "label" ? 1 : -1 }; renderTable(kind);
        $(`${kind === "partner" ? "#trade-partners" : "#trade-products"} [data-sort="${key}"]`).focus({ preventScroll: true });
      } else if (more) { const kind = more.dataset.more; state.expanded[kind] = !state.expanded[kind]; renderTable(kind); $(`[data-more="${kind}"]`).focus({ preventScroll: !state.expanded[kind] ? false : true }); }
      else if (open) openDetail(open.dataset.open, open.dataset.code, open.matches("button") ? open : open.querySelector("button"));
      else if (sector) { state.sector = sector.dataset.sector; $("#trade-market-tooltip").hidden = true; renderMatrix(); updateURL(); $("#trade-matrix-back").focus({ preventScroll: true }); }
      else if (product) openDetail("product", product.dataset.product, product);
    });
    $("#trade-market-drawer").addEventListener("click", (event) => {
      if (event.target.closest("[data-close]")) { closeDetail(); return; }
      const flow = event.target.closest("[data-drawer-flow]")?.dataset.drawerFlow;
      if (flow) { state.drawerFlow = flow; renderDrawer(); updateURL(); $(`#trade-market-drawer [data-drawer-flow="${flow}"]`).focus({ preventScroll: true }); }
    });
    document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeDetail(); });
    const matrix = $("#trade-matrix"); matrix.addEventListener("pointermove", moveTooltip); matrix.addEventListener("focusin", moveTooltip); ["pointerleave", "focusout"].forEach((name) => matrix.addEventListener(name, () => { $("#trade-market-tooltip").hidden = true; }));
    let resizeTimer; let lastWidth = innerWidth;
    addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { if (innerWidth === lastWidth || (!state.profile && !state.history)) return; lastWidth = innerWidth; if (state.profile) renderMatrix(); renderTrend(); }, 120); });
  }

  async function init() {
    bindEvents();
    $("#trade-kpis").innerHTML = loadingBlock(copy.loading, "compact");
    try {
      const catalog = await getJSON("/api/v1/trade/countries");
      // Regional groups such as ASEAN have no report of their own.
      const countries = (catalog?.countries || []).filter((country) => /^[A-Z]{3}$/.test(country.code)).map((country) => ({ code: country.code, label: placeName(country.code, country.name) })).sort((a, b) => a.label.localeCompare(b.label, lang));
      if (!countries.length) throw new Error("catalog");
      if (!countries.some((country) => country.code === state.country)) state.country = countries.some((country) => country.code === "DEU") ? "DEU" : countries[0].code;
      $("#trade-country").innerHTML = countries.map((country) => `<option value="${country.code}"${country.code === state.country ? " selected" : ""}>${escapeHTML(country.label)}</option>`).join("");
      $("#trade-country").value = state.country;
    } catch (error) {
      console.error(error); setStatus(copy.loadError); $("#trade-kpis").innerHTML = "";
      ["pulse", "composition", "matrix"].forEach((id) => { document.getElementById(id).hidden = true; }); $("#trade-chart").innerHTML = loadingBlock(copy.loadError);
      return;
    }
    await loadProfile();
  }

  init();
})();
