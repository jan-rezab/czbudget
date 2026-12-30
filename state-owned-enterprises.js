(() => {
  const requested = new URLSearchParams(location.search).get("lang");
  const lang = ["cs", "en"].includes(requested) ? requested : document.documentElement.lang === "en" ? "en" : "cs";
  document.documentElement.lang = lang;

  const copy = {
    cs: {
      title:"V deseti zemích jsou největší státní podniky z energetiky, železnice a pošty",
      leadEnergy:"Energetika", leadRail:"Železnice", leadPost:"Pošta", countryFilter:"Země",
      leadTitle:"Deset největších podle výnosů, 2024, mld. €",
      leadMeaning:"Výnosy jsou vše, co podnik za rok utržil, ještě před odečtením nákladů. Nejsou to zisk ani peníze pro stát.",
      leadScope:"Vybíráme z deseti zemí, nejde o světový žebříček.", leadAll:"Všechny podniky a zdroje", leadFold:"Co jednotlivá čísla zahrnují",
      countries:"Podle zemí", map:"Podle odvětví", results:"Česko: zisk a ztráta", catalogue:"Všechny podniky", method:"Jak srovnáváme", sources:"Zdroje",
      countryTitle:"Tři největší v každé zemi", countryIntro:"Délka pruhu je součet výnosů tří největších podniků za rok 2024 v mld. €.",
      countryCaveat:"Větší země mívají větší podniky a některé, například Vattenfall, působí i v zahraničí. Graf proto ukazuje velikost podniků, ne to, kolik toho stát celkem vlastní.",
      companyOnly:"Účetnictví samotné společnosti, bez dceřiných firem. Údaj je proto užší než u ostatních.",
      leadTransport:"Doprava", leadOther:"Ostatní",
      mapTitle:"Třicet podniků podle odvětví", mapIntro:"Větší dlaždice znamená vyšší výnosy. Vyberte dlaždici a pod grafem uvidíte podíl státu, vysvětlení a zdroj.",
      mapSizeBy:"Velikost dlaždice", mapRevenue:"Celé výnosy", mapWeighted:"Část podle podílu státu", mapGroupBy:"Seskupit podle", mapGroupCountry:"Země", mapGroupSector:"Odvětví",
      mapRevenueLabel:"Výnosy", mapOwnershipLabel:"Podíl státu", mapWeightedLabel:"Výnosy × podíl státu", mapTotalRevenue:"Třicet podniků dohromady", mapTotalWeighted:"Dohromady podle podílu státu",
      mapMethodRevenue:"Přepočteno průměrným kurzem roku 2024. Obchody mezi podniky nejsou odečteny.", mapMethodWeighted:"Výnosy vynásobené podílem státu. Pomocné měřítko, ne příjem státu ani hodnota podniku.",
      resultsTitle:"Zisk a ztráta českých státních podniků", resultsIntro:"Rok 2024 v milionech Kč. Jde o 38 podniků, které ministerstvo financí označuje za strategické, ne o všechny státní podniky.",
      resultsSort:"Seřadit podle", resultsBest:"Nejvyšší zisk", resultsWorst:"Nejvyšší ztráta", resultsAssets:"Největší majetek", resultsStaff:"Nejvíc zaměstnanců", resultsNet:"Zisk nebo ztráta", resultsTurnover:"Obrat", resultsHoldings:"Majetek", resultsCash:"Peníze na účtech", resultsEmployees:"Zaměstnanci", resultsAll:"Zobrazit všech 38", resultsLess:"Zobrazit jen deset",
      resultsNote:"Každý podnik je tu sám za sebe, bez dceřiných firem. U ČEZ, OTE a ČEPRO se proto obrat liší od žebříčku výše. Zisk není příjem státního rozpočtu; do něj jde jen to, co podnik státu skutečně odvede. Peníze na účtech mohou patřit klientům nebo krýt závazky.", resultsSource:"Ministerstvo financí: zpráva o strategických podnicích za rok 2024", ownAccounts:"Samotná společnost za rok 2024, mil. Kč", equity:"Vlastní kapitál", cashSource:"Zdroj údaje o penězích",
      catalogueTitle:"Všechny podniky v tabulce", catalogueIntro:"Z Česka jsou v seznamu všechny veřejné podniky, které máme v registru, včetně městských a krajských. Ze Švédska a Švýcarska všechny podniky s většinou státu z vládního přehledu. Z ostatních sedmi zemí jen ty největší. Počty podniků proto mezi zeměmi nesrovnávejte.",
      search:"Hledat", searchPlaceholder:"Podnik nebo odvětví", sectorFilter:"Odvětví", sort:"Řazení", sortRevenue:"Výnosy: nejvyšší", sortCountry:"Země A–Z", scopeFilter:"Zobrazit", scopeCompared:"Tři největší z každé země", scopeRevenue:"Všechny s výnosy za rok 2024", scopeAll:"Všechny, i bez údaje o výnosech",
      reset:"Zrušit filtry", download:"Stáhnout tabulku (CSV)", rank:"#", company:"Podnik", ownership:"Co vlastní stát", reported:"Vykázané výnosy", eur:"Výnosy v €", source:"Zdroj", empty:"Tomuto filtru neodpovídá žádný podnik.", allCountries:"Všechny země", allSectors:"Všechna odvětví", openSource:"Otevřít zdroj", detail:"Co číslo zahrnuje",
      methodTitle:"Jak srovnáváme", methodIntro:"Výnosy jsou nejdostupnější společné měřítko velikosti. Mezi energetikou, železnicí a poštou ale neznamenají úplně totéž.",
      sourceTitle:"Zdroje a kurzy", sourceIntro:"Výroční zprávy, účetní závěrky a dokumenty vlastníků pro třicet srovnávaných podniků. Ostatní podniky mají odkaz na zdroj přímo v tabulce.",
      fxTitle:"Kurzy", fxNote:"Kolik místní měny stálo 1 euro, průměr roku 2024.", footer:"Státní podniky · oficiální firemní a vládní zdroje",
      unavailable:"Nedostupné", noShare:"podíl neuveden", viaGroup:"Prostřednictvím Skupiny ČEZ, v níž má stát 69,78 %", mixedOwner:"Stát nebo jiný veřejný vlastník; přesný podíl zdroj neuvádí", includedIn:"Součást Skupiny ČEZ; do součtů se nepřičítá",
      sectors:{energy:"Energetika",transport:"Doprava",postal:"Pošta a logistika",retail:"Maloobchod",mining:"Těžba",telecom:"Telekomunikace",media:"Média",finance:"Finance",real_estate_tourism:"Nemovitosti a cestovní ruch",public_services:"Veřejné služby",defence:"Obrana",natural_resources:"Přírodní zdroje",agriculture_food:"Zemědělství a potraviny",water:"Vodní hospodářství",health:"Lékárny a léčiva",culture:"Kultura",research:"Výzkum a vesmír",betting:"Loterie a sázky",manufacturing:"Výroba",other:"Odvětví neurčeno"},
      measures:{net_turnover:"čistý obrat",reported_turnover:"vykázaný obrat",net_turnover_prior_definition:"čistý obrat podle definice platné do roku 2023",reported_sales:"vykázané tržby",reported_operating_revenue:"vykázané provozní výnosy",total_income:"výnosy celkem včetně ostatních",total_revenue:"výnosy celkem",revenue_IFRS_standalone:"výnosy podle IFRS, samostatná společnost",net_turnover_as_reported_sum_of_revenue_accounts:"čistý obrat jako součet výnosových účtů",net_turnover_sales_of_products_services_and_goods:"tržby za výrobky, služby a zboží",ifrs_revenue:"výnosy podle IFRS",net_turnover_including_transport_operating_subsidies:"čistý obrat včetně provozních dotací na dopravu"},
      methods:[
        ["Které podniky","Z každé z deseti zemí tři podniky s nejvyššími dostupnými výnosy: Česko, Dánsko, Francie, Německo, Polsko, Spojené království, Spojené státy, Švédsko, Švýcarsko a Ukrajina. U devíti zahraničních výběrů vynecháváme obce, regiony, centrální banky a finanční instituce. Vynecháváme i vysílatele placené z poplatků (BBC) a firmy, které plní program jednoho státního úřadu a ten je také platí (britské AWE a Sellafield). Seznam v tabulce je u Česka, Švédska a Švýcarska širší a zahrnuje i finanční podniky."],
        ["Kdy je podnik státní","Stát drží víc než polovinu kapitálu nebo hlasů, ovládá podnik ze zákona, nebo jde o federální korporaci. ORLEN je výjimka: stát má 49,9 %, ale je kontrolujícím akcionářem. Podniky s menším podílem státu, například Telia (41,1 %), KGHM (31,8 %) nebo Tauron (30,1 %), v seznamu nejsou. La Poste vlastní z 34 % stát a z 66 % veřejná Caisse des Dépôts, proto ji počítáme jako veřejnou ze 100 %."],
        ["Skupina, nebo jedna firma","U zahraničních podniků používáme přednostně výnosy celé skupiny. Naftogaz a Ukrzaliznytsia jsou jen za mateřskou společnost. Výnosy ukrajinské zbrojní skupiny sestavil institut SIPRI. Údaje ČEZ, OTE a ČEPRO pocházejí z konsolidace státu, ostatní české podniky mají samostatnou závěrku. Deutsche Bahn zahrnuje DB Schenker, vykázaný jako ukončovaná činnost."],
        ["Jak počítáme ČEZ","Údaj ČEZ platí za celou skupinu. Třináct jejích dceřiných firem s vlastní závěrkou zůstává v tabulce s poznámkou, ale nemají pořadí a do žádného součtu ani grafu nevstupují. GasNet je součástí skupiny od 1. září 2024; jeho dřívější měsíce započteny nejsou. Pořadí používá 259,2 mld. Kč z konsolidované účetní závěrky státu. Výroční zpráva samotného ČEZ uvádí za rok 2024 provozní výnosy 344,7 mld. Kč (po úpravě). S tímto číslem by byl ČEZ desátý místo patnáctého.","https://www.cez.cz/webpublic/file/edee/ospol/fileexport/investori/vz-2025/vyrocni-financni-zprava-skupina-cez-2025.pdf#page=166","Výroční finanční zpráva Skupiny ČEZ 2025, strana 166 PDF"],
        ["Rok a kurz","Údaje jsou za kalendářní rok 2024, v běžných cenách. Network Rail, DfT OLR a The Royal Mint mají finanční rok 2023/24, americké podniky rok končící 30. září 2024. Na eura převádíme průměrným kurzem roku 2024, i u podniků s jiným finančním rokem."],
        ["Co výnosy neříkají","Výnosy nejsou zisk, hodnota podniku, dotace ani příjem státního rozpočtu. Někdy zahrnují i dotaci na provoz. Chybějící údaj není nula: takový podnik je v tabulce, ale nemá pořadí."]
      ]
    },
    en: {
      title:"In ten countries, the largest state-owned enterprises are in energy, rail and post",
      leadEnergy:"Energy", leadRail:"Rail", leadPost:"Post", countryFilter:"Country",
      leadTitle:"Ten largest by revenue, 2024, € bn",
      leadMeaning:"Revenue is everything an enterprise took in during the year, before its costs. It is not profit, and it is not money for the state.",
      leadScope:"Chosen from ten countries; this is not a world ranking.", leadAll:"All enterprises and sources", leadFold:"What each figure includes",
      countries:"By country", map:"By sector", results:"Czechia: profit and loss", catalogue:"All enterprises", method:"How we compare", sources:"Sources",
      countryTitle:"Three largest in each country", countryIntro:"The length of a bar is the 2024 revenue of the three largest enterprises added together, in € bn.",
      countryCaveat:"Larger countries tend to have larger enterprises, and some, such as Vattenfall, also operate abroad. The chart shows the size of enterprises, not how much each state owns in total.",
      companyOnly:"Accounts of the company alone, without its subsidiaries, so the figure is narrower than the others.",
      leadTransport:"Transport", leadOther:"Other",
      mapTitle:"The thirty enterprises by sector", mapIntro:"A larger tile means higher revenue. Choose a tile to see the state's share, an explanation and the source below the chart.",
      mapSizeBy:"Size of a tile", mapRevenue:"All revenue", mapWeighted:"Part matching the state's share", mapGroupBy:"Group by", mapGroupCountry:"Country", mapGroupSector:"Sector",
      mapRevenueLabel:"Revenue", mapOwnershipLabel:"State share", mapWeightedLabel:"Revenue × state share", mapTotalRevenue:"The thirty together", mapTotalWeighted:"Together, by state share",
      mapMethodRevenue:"Converted at the 2024 average exchange rate. Trade between the enterprises is not deducted.", mapMethodWeighted:"Revenue multiplied by the state's share. A scale for comparison, not income of the state or the value of the enterprise.",
      resultsTitle:"Profit and loss of Czech state enterprises", resultsIntro:"The year 2024 in CZK million. These are the 38 enterprises the Ministry of Finance calls strategic, not all state-owned enterprises.",
      resultsSort:"Sort by", resultsBest:"Highest profit", resultsWorst:"Largest loss", resultsAssets:"Most assets", resultsStaff:"Most employees", resultsNet:"Profit or loss", resultsTurnover:"Turnover", resultsHoldings:"Assets", resultsCash:"Cash", resultsEmployees:"Employees", resultsAll:"Show all 38", resultsLess:"Show only ten",
      resultsNote:"Each enterprise stands on its own here, without its subsidiaries. For ČEZ, OTE and ČEPRO the turnover therefore differs from the ranking above. Profit is not income of the state budget; the budget gets only what an enterprise actually pays to the state. Cash may belong to clients or cover liabilities.", resultsSource:"Czech Ministry of Finance: report on strategic enterprises for 2024 (in Czech)", ownAccounts:"The company alone in 2024, CZK million", equity:"Equity", cashSource:"Source for the cash figure",
      catalogueTitle:"Every enterprise in one table", catalogueIntro:"For Czechia the list has every public enterprise in our register, city and regional ones included. For Sweden and Switzerland it has every majority state-owned enterprise in the government's own list. For the other seven countries it has only the largest. So do not compare the number of enterprises between countries.",
      search:"Search", searchPlaceholder:"Company or sector", sectorFilter:"Sector", sort:"Sort", sortRevenue:"Revenue: highest", sortCountry:"Country A–Z", scopeFilter:"Show", scopeCompared:"Three largest per country", scopeRevenue:"All with 2024 revenue", scopeAll:"All, including those without revenue",
      reset:"Reset filters", download:"Download table (CSV)", rank:"#", company:"Enterprise", ownership:"What the state owns", reported:"Reported revenue", eur:"Revenue in €", source:"Source", empty:"No enterprise matches these filters.", allCountries:"All countries", allSectors:"All sectors", openSource:"Open source", detail:"What the figure includes",
      methodTitle:"How we compare", methodIntro:"Revenue is the most available common measure of size. It still does not mean exactly the same in energy, rail and post.",
      sourceTitle:"Sources and exchange rates", sourceIntro:"Annual reports, financial statements and owner documents for the thirty compared enterprises. The other enterprises have their source link in the table.",
      fxTitle:"Exchange rates", fxNote:"How much local currency bought 1 euro, 2024 average.", footer:"State-owned enterprises · official company and government sources",
      unavailable:"Not available", noShare:"share not given", viaGroup:"Through ČEZ Group, in which the state holds 69.78%", mixedOwner:"State or another public owner; the source gives no exact share", includedIn:"Part of ČEZ Group; not added to totals",
      sectors:{energy:"Energy",transport:"Transport",postal:"Postal & logistics",retail:"Retail",mining:"Mining",telecom:"Telecommunications",media:"Media",finance:"Finance",real_estate_tourism:"Real estate & tourism",public_services:"Public services",defence:"Defence",natural_resources:"Natural resources",agriculture_food:"Agriculture & food",water:"Water",health:"Pharmacies & medicines",culture:"Culture",research:"Research & space",betting:"Lotteries & betting",manufacturing:"Manufacturing",other:"Sector not recorded"},
      measures:{net_turnover:"net turnover",reported_turnover:"turnover as reported",net_turnover_prior_definition:"net turnover, definition used until 2023",reported_sales:"sales as reported",reported_operating_revenue:"operating revenue as reported",total_income:"total income including other income",total_revenue:"total revenue",revenue_IFRS_standalone:"revenue under IFRS, single company",net_turnover_as_reported_sum_of_revenue_accounts:"net turnover, sum of revenue accounts",net_turnover_sales_of_products_services_and_goods:"sales of products, services and goods",ifrs_revenue:"revenue under IFRS",net_turnover_including_transport_operating_subsidies:"net turnover including transport operating subsidies"},
      methods:[
        ["Which enterprises","The three enterprises with the highest available revenue in each of ten countries: Czechia, Denmark, France, Germany, Poland, Sweden, Switzerland, Ukraine, the United Kingdom and the United States. For the nine countries other than Czechia we leave out municipalities, regions, central banks and financial institutions. We also leave out broadcasters paid from a licence fee (the BBC) and companies that run the programme of a single government body, which also pays them (AWE and Sellafield in the UK). For Czechia, Sweden and Switzerland the list in the table is wider and includes financial enterprises."],
        ["When an enterprise counts as state-owned","The state holds more than half of the capital or votes, controls it by law, or it is a federal corporation. ORLEN is an exception: the state holds 49.9% but is the controlling shareholder. Enterprises with a smaller state share, such as Telia (41.1%), KGHM (31.8%) or Tauron (30.1%), are not in the list. La Poste is owned 34% by the state and 66% by the public Caisse des Dépôts, so we count it as 100% public."],
        ["Whole group or single company","For enterprises abroad we prefer the revenue of the whole group. Naftogaz and Ukrzaliznytsia are the parent company only. The revenue of the Ukrainian defence group was compiled by the SIPRI institute. The figures for ČEZ, OTE and ČEPRO come from the state's consolidated accounts; other Czech enterprises use their own single-company accounts. Deutsche Bahn includes DB Schenker, reported as a discontinued operation."],
        ["How ČEZ is counted","The ČEZ figure covers the whole group. Thirteen of its subsidiaries with their own accounts stay in the table with a note, but they have no rank and enter no total or chart. GasNet joined the group on 1 September 2024; its earlier months are not counted. The ranking uses CZK 259.2 bn from the state's consolidated accounts. ČEZ's own annual report gives operating revenue of CZK 344.7 bn for 2024 (restated). With that figure ČEZ would be tenth instead of fifteenth.","https://www.cez.cz/webpublic/file/edee/ospol/fileexport/investori/vz-2025/vyrocni-financni-zprava-skupina-cez-2025.pdf#page=166","ČEZ Group annual financial report 2025 (in Czech), PDF page 166"],
        ["Year and exchange rate","Figures are for calendar 2024, in current prices. Network Rail, DfT OLR and The Royal Mint use the 2023/24 financial year, the US enterprises the year ending 30 September 2024. We convert to euros at the 2024 average rate, also where the financial year differs."],
        ["What revenue does not say","Revenue is not profit, the value of the enterprise, a subsidy or income of the state budget. It sometimes includes an operating subsidy. A missing figure is not zero: the enterprise is in the table but has no rank."]
      ]
    }
  };
  const t = copy[lang];
  const en = lang === "en";
  const flag = {CZE:"cz",DEU:"de",DNK:"dk",FRA:"fr",GBR:"gb",POL:"pl",SWE:"se",CHE:"ch",UKR:"ua",USA:"us"};
  const locale = en ? "en-GB" : "cs-CZ";
  const number = new Intl.NumberFormat(locale, {maximumFractionDigits:1});
  const share = new Intl.NumberFormat(locale, {maximumFractionDigits:2});
  const rate = new Intl.NumberFormat(locale, {maximumFractionDigits:4});
  const amount = new Intl.NumberFormat(locale, {minimumFractionDigits:1,maximumFractionDigits:1});
  const euro = (value, unit) => en ? `${value < 0 ? "-" : ""}€${amount.format(Math.abs(value))} ${unit}` : `${amount.format(value)} ${unit} €`;
  const escape = value => String(value ?? "").replace(/[&<>'"]/g, character => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"})[character]);
  const fold = value => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase(lang);
  const countryName = record => record[en ? "country_en" : "country_cs"];
  const localRevenue = record => record.source_revenue_m === null ? t.unavailable : en ? `${record.currency} ${number.format(record.source_revenue_m)} m` : `${number.format(record.source_revenue_m)} mil. ${record.currency}`;
  const eurBn = record => record.source_revenue_m === null ? null : record.source_revenue_m / record.fx_rate / 1000;
  const formatEur = value => value === null ? t.unavailable : Math.abs(value) > 0 && Math.abs(value) < 0.1 ? euro(value * 1000, en ? "m" : "mil.") : euro(value, en ? "bn" : "mld.");
  const revenueOrder = (a,b) => (a.source_revenue_m === null) - (b.source_revenue_m === null) || eurBn(b)-eurBn(a);
  const ownershipWeightedBn = record => record.ownership_pct === null || eurBn(record) === null ? null : eurBn(record) * record.ownership_pct / 100;
  const formatOwnership = value => value === null ? t.unavailable : en ? `${share.format(value)}%` : `${share.format(value)}\u00a0%`;
  // La Poste is held partly through a public bank, so its 100% is public ownership, not the state's own share.
  const stateShare = record => record.ownership_pct === null ? t.noShare : `${record.id === "FRA-LAPOSTE" ? (en ? "public" : "veřejné") : (en ? "state" : "stát")} ${formatOwnership(record.ownership_pct)}`;
  const measure = value => t.measures[value] || String(value ?? "").replace(/_/g, " ");
  const period = record => en ? record.period : String(record.period).replace(/^FY /,"finanční rok ");
  const metricText = record => measure(record[en ? "metric_en" : "metric_cs"]);
  // Operating revenue for 2024 (restated) in ČEZ Group's annual financial report 2025, PDF page 166, CZK million.
  const CEZ_OWN_REPORT_M = 344709;
  const cezOwnBn = record => CEZ_OWN_REPORT_M / record.fx_rate / 1000;
  const cezOwnRank = record => ranked.filter(item=>item.id !== record.id && eurBn(item) > cezOwnBn(record)).length + 1;
  const cezNote = record => en ? `ČEZ's own annual report gives ${formatEur(cezOwnBn(record))}; that would make it number ${cezOwnRank(record)}.` : `Výroční zpráva ČEZ uvádí ${formatEur(cezOwnBn(record))}; s\u00a0tímto číslem by byl ${cezOwnRank(record)}.`;
  const noteText = record => `${record[en ? "note_en" : "note_cs"]}${record.id === "CZE-CEZ" ? ` ${cezNote(record)}` : ""}`;
  const ownershipText = record => { if (record.included_in) return t.viaGroup; const value = record[en ? "ownership_en" : "ownership_cs"]; return OWNER_CODES.has(value) ? ownerLabel(value) : value; };
  const enterpriseName = record => record.id === "CZE-CEZ" ? (en ? "ČEZ Group" : "Skupina ČEZ") : record.company;
  const companyOnly = record => record.country_code !== "CZE" ? /separate/.test(record.metric_en) : record.source_revenue_m !== null && !/state consolidation/.test(record.metric_en);
  const colour = record => ["energy","transport","postal"].includes(record.sector) ? record.sector : "other";
  const svgNs = "http://www.w3.org/2000/svg";
  const COMPARED = 3, LEAD_COUNT = 10;
  const OWNER_CODES = new Set(["national","local","municipal","regional","central_or_mixed","unknown"]);

  let dataset;
  let records = [];
  let ranked = [];    // every enterprise with 2024 revenue, ČEZ counted once
  let compared = [];  // the three largest per country: the only set used to compare countries
  const additive = rows => window.StateEnterpriseModel.additive(rows);
  const state = {country:"all", sector:"all", query:"", sort:"revenue", scope:"compared", mapValue:"revenue", mapGroup:"sector", selectedId:null, results:"best", resultsAll:false};
  // With no country chosen, Czechia is the reference row, as in the other reports.
  const ownCode = () => state.country === "all" ? "CZE" : state.country;
  let mapWidth = 0;
  const pen = document.createElement("canvas").getContext("2d");
  const textWidth = (text, font) => { pen.font = `${font} Arial, sans-serif`; return pen.measureText(text).width; };

  function translate() {
    document.querySelectorAll("[data-copy]").forEach(node => { const value = t[node.dataset.copy]; if (typeof value === "string") node.textContent = value; });
    document.querySelectorAll("[data-lang]").forEach(button => button.classList.toggle("active", button.dataset.lang === lang));
    document.querySelector("#soe-search").placeholder = t.searchPlaceholder;
    document.title = en ? "Largest state-owned enterprises — Public Spending Data" : "Největší státní podniky — Public Spending Data";
  }

  function setupFilters() {
    const country = document.querySelector("#soe-country");
    const sector = document.querySelector("#soe-sector");
    const countries = [...new Map(records.map(record => [record.country_code, countryName(record)])).entries()].sort((a,b)=>a[1].localeCompare(b[1],lang));
    country.innerHTML = `<option value="all">${t.allCountries}</option>${countries.map(([code,name])=>`<option value="${code}">${escape(name)}</option>`).join("")}`;
    document.querySelector("#soe-map-country").innerHTML = country.innerHTML;
    const sectors = [...new Set(records.map(record => record.sector))].sort((a,b)=>(a==="other")-(b==="other")||t.sectors[a].localeCompare(t.sectors[b],lang));
    sector.innerHTML = `<option value="all">${t.allSectors}</option>${sectors.map(value=>`<option value="${value}">${escape(t.sectors[value])}</option>`).join("")}`;
  }

  function ownerLabel(level) {
    const names = en ? {national:"State",local:"City or municipality",municipal:"City or municipality",regional:"Region"} : {national:"Stát",local:"Město nebo obec",municipal:"Město nebo obec",regional:"Kraj"};
    return names[level] || t.mixedOwner;
  }

  // First screen ---------------------------------------------------------------------------------------------------
  function renderLead() {
    const top = ranked.slice(0,LEAD_COUNT);
    const scale = eurBn(top[0]);
    const code = ownCode();
    const cells = (record,rank) => `<span class="soe-lead-rank">${rank}</span><span class="soe-lead-name"><strong>${escape(enterpriseName(record))}</strong><small>${escape(countryName(record))}</small></span><span class="soe-lead-track" aria-hidden="true"><i class="is-${colour(record)}" style="width:${(eurBn(record)/scale*100).toFixed(2)}%"></i></span><span class="soe-lead-value">${amount.format(eurBn(record))}</span><span class="soe-lead-share">${escape(stateShare(record))}</span>`;
    document.querySelector("#soe-lead-list").innerHTML = top.map((record,index)=>`<li class="soe-lead-row${record.country_code===code?" is-own":""}">${cells(record,index+1)}</li>`).join("");
    const own = ranked.find(record=>record.country_code===code);
    const pinned = own && !top.includes(own) ? own : null;
    document.querySelector("#soe-lead-own").innerHTML = pinned ? `<div class="soe-lead-row is-own">${cells(pinned,ranked.indexOf(pinned)+1)}</div>` : "";
    const times = own ? scale/eurBn(own) : 1;
    const ratio = (times < 10 ? number : new Intl.NumberFormat(locale,{maximumFractionDigits:0})).format(times);
    const scaleLine = !own || own === top[0] ? "" : en ? `${enterpriseName(top[0])} takes in ${ratio} times as much as ${enterpriseName(own)}.` : `${enterpriseName(top[0])} má výnosy ${ratio}krát vyšší než ${enterpriseName(own)}.`;
    document.querySelector("#soe-lead-note").textContent = [scaleLine,own?.id === "CZE-CEZ" ? (en ? `For ČEZ the ranking uses the state's accounts. ${cezNote(own)}` : `U\u00a0ČEZ pořadí vychází z\u00a0účetnictví státu. ${cezNote(own)}`) : "",t.leadScope].filter(Boolean).join(" ");
    document.querySelector("#soe-lead-facts").innerHTML = (pinned ? [...top,pinned] : top).map(record=>`<li><strong>${escape(enterpriseName(record))}</strong> · ${escape(period(record))} · ${escape(ownershipText(record))} · ${escape(metricText(record))}. ${escape(noteText(record))}</li>`).join("");
  }

  // Three largest per country --------------------------------------------------------------------------------------
  function renderCountries() {
    const groups = [...new Set(compared.map(record=>record.country_code))].map(code=>{
      const items = compared.filter(record=>record.country_code===code);
      return {code,name:countryName(items[0]),items,total:items.reduce((sum,record)=>sum+eurBn(record),0)};
    }).sort((a,b)=>b.total-a.total);
    const max = groups[0].total;
    const own = groups.find(group=>group.code===ownCode());
    const mark = record => companyOnly(record) ? "*" : "";
    document.querySelector("#soe-country-list").innerHTML = groups.map(group=>`<li class="soe-country-row${group===own?" is-own":""}" data-code="${group.code}"><h3><img src="../../assets/flags/${flag[group.code]}.svg" alt="">${escape(group.name)}</h3><div class="soe-country-track" aria-hidden="true">${group.items.map(record=>`<i class="is-${colour(record)}" style="width:${(eurBn(record)/max*100).toFixed(2)}%"></i>`).join("")}</div><strong class="soe-country-total">${amount.format(group.total)}</strong><p>${group.items.map(record=>`<span>${escape(enterpriseName(record))}${mark(record)} <b>${amount.format(eurBn(record))}</b></span>`).join("")}</p></li>`).join("");
    const first = groups[0], place = groups.indexOf(own)+1;
    document.querySelector("#soe-country-message").textContent = en
      ? `The three largest in ${first.name} take in ${formatEur(first.total)}, the most of the ten countries.${own!==first?` ${own.name} is number ${place} with ${formatEur(own.total)}.`:""}`
      : `Nejvyšší součet má ${first.name}: ${formatEur(first.total)}.${own!==first?` ${own.name} je na ${place}. místě, součet je ${formatEur(own.total)}.`:""}`;
    document.querySelector("#soe-country-footnote").textContent = compared.some(companyOnly) ? `* ${t.companyOnly}` : "";
  }

  // Tiles ---------------------------------------------------------------------------------------------------------
  function mapRecordValue(record) {
    return state.mapValue === "weighted" ? ownershipWeightedBn(record) : eurBn(record);
  }

  function layoutBinary(items, x, y, width, height) {
    if (!items.length || width <= 0 || height <= 0) return [];
    if (items.length === 1) return [{...items[0], x, y, width, height}];
    const ordered = items.slice().sort((a,b)=>b.value-a.value);
    const total = ordered.reduce((sum,item)=>sum+item.value,0);
    let split = 1;
    let running = ordered[0].value;
    let best = Math.abs(total / 2 - running);
    for (let index = 1; index < ordered.length; index += 1) {
      running += ordered[index].value;
      const distance = Math.abs(total / 2 - running);
      if (distance > best) break;
      best = distance;
      split = index + 1;
    }
    const first = ordered.slice(0, split);
    const second = ordered.slice(split);
    const firstTotal = first.reduce((sum,item)=>sum+item.value,0);
    // Keep small enterprises in narrow/mobile layouts: a fixed gap can consume the entire tile.
    const gap = Math.min(2, Math.min(width, height) * 0.05);
    if (width >= height) {
      const firstWidth = Math.max(0, (width - gap) * firstTotal / total);
      return [...layoutBinary(first,x,y,firstWidth,height),...layoutBinary(second,x+firstWidth+gap,y,Math.max(0,width-firstWidth-gap),height)];
    }
    const firstHeight = Math.max(0, (height - gap) * firstTotal / total);
    return [...layoutBinary(first,x,y,width,firstHeight),...layoutBinary(second,x,y+firstHeight+gap,width,Math.max(0,height-firstHeight-gap))];
  }

  function svgElement(name, attributes = {}) {
    const node = document.createElementNS(svgNs, name);
    Object.entries(attributes).forEach(([key,value])=>node.setAttribute(key,String(value)));
    return node;
  }

  // The whole name if it fits the tile, then the name without its legal form, otherwise no label.
  function companyLabelLines(name, width, height) {
    const maxLines = Math.max(1, Math.min(3, Math.floor((height - 26) / 15)));
    const fits = text => textWidth(text,"700 13px")+14 < width;
    for (const candidate of [name, name.replace(/,? (?:Group|Groupe|Holdings|Holding A\/S|AG|SE|AB|A\/S|a\.s\.)$/, "")]) {
      const lines = [];
      candidate.split(/\s+/).forEach(word=>{
        const joined = lines.length ? `${lines[lines.length-1]} ${word}` : word;
        if (lines.length && fits(joined)) lines[lines.length-1] = joined;
        else lines.push(word);
      });
      if (lines.length <= maxLines && lines.every(fits)) return lines;
    }
    return [];
  }

  function updateMapDetail(record) {
    state.selectedId = record.id;
    document.querySelector("#soe-map-detail-context").textContent = `${countryName(record)} · ${t.sectors[record.sector]} · ${period(record)}`;
    document.querySelector("#soe-map-detail-name").textContent = enterpriseName(record);
    document.querySelector("#soe-map-detail-note").textContent = `${ownershipText(record)}. ${noteText(record)}`;
    document.querySelector("#soe-map-detail-revenue").textContent = formatEur(eurBn(record));
    document.querySelector("#soe-map-detail-ownership").textContent = formatOwnership(record.ownership_pct);
    document.querySelector("#soe-map-detail-weighted").textContent = formatEur(ownershipWeightedBn(record));
    const source = document.querySelector("#soe-map-detail-source");
    source.href = record.source_url;
    source.setAttribute("aria-label",`${t.openSource}: ${record.source_title}`);
    document.querySelectorAll(".map-company-link").forEach(link=>link.classList.toggle("is-selected",link.dataset.id===record.id));
  }

  function positionMapTooltip(clientX, clientY) {
    const tooltip = document.querySelector("#soe-map-tooltip");
    if (!tooltip) return;
    const gap = 15;
    const pad = 12;
    const rect = tooltip.getBoundingClientRect();
    let left = clientX + gap;
    let top = clientY + gap;
    if (left + rect.width > innerWidth - pad) left = clientX - rect.width - gap;
    if (top + rect.height > innerHeight - pad) top = clientY - rect.height - gap;
    tooltip.style.left = `${Math.max(pad, left)}px`;
    tooltip.style.top = `${Math.max(pad, top)}px`;
  }

  function showMapTooltip(record, clientX, clientY) {
    const tooltip = document.querySelector("#soe-map-tooltip");
    tooltip.innerHTML = `<strong>${escape(enterpriseName(record))}</strong><small>${escape(countryName(record))} · ${escape(t.sectors[record.sector])} · ${escape(period(record))}</small><dl><div><dt>${escape(t.mapRevenueLabel)}</dt><dd>${escape(formatEur(eurBn(record)))}</dd></div><div><dt>${escape(t.mapOwnershipLabel)}</dt><dd>${escape(formatOwnership(record.ownership_pct))}</dd></div></dl><p>${escape(noteText(record))}</p>`;
    tooltip.hidden = false;
    positionMapTooltip(clientX, clientY);
  }

  function hideMapTooltip() { document.querySelector("#soe-map-tooltip").hidden = true; }

  function renderPortfolioMap() {
    const svg = document.querySelector("#soe-map");
    const stage = document.querySelector(".soe-map-stage");
    if (!compared.length) return;
    const width = Math.max(300, Math.round(stage.getBoundingClientRect().width));
    const height = Math.max(420, Math.round(stage.getBoundingClientRect().height));
    mapWidth = width;
    svg.setAttribute("viewBox",`0 0 ${width} ${height}`);
    svg.querySelectorAll("g.map-chart").forEach(node=>node.remove());
    const chart = svgElement("g",{class:"map-chart"});
    svg.append(chart);
    const shown = compared.filter(record=>mapRecordValue(record) > 0);
    const byKey = new Map();
    shown.forEach(record=>{
      const key = state.mapGroup === "country" ? record.country_code : record.sector;
      if (!byKey.has(key)) byKey.set(key,[]);
      byKey.get(key).push(record);
    });
    const groups = [...byKey.entries()].map(([key,items])=>({name:state.mapGroup === "country" ? countryName(items[0]) : t.sectors[key],items,value:items.reduce((sum,item)=>sum+mapRecordValue(item),0)}));
    // Choosing a country marks its enterprises; the detail follows it.
    const own = shown.filter(record=>record.country_code===state.country).sort((a,b)=>mapRecordValue(b)-mapRecordValue(a))[0];
    const selected = shown.find(record=>record.id===state.selectedId) || own || shown.slice().sort((a,b)=>mapRecordValue(b)-mapRecordValue(a))[0];
    layoutBinary(groups,0,0,width,height).forEach(group=>{
      chart.append(svgElement("rect",{class:"map-group-frame",x:group.x+.5,y:group.y+.5,width:Math.max(0,group.width-1),height:Math.max(0,group.height-1)}));
      const full = `${group.name} ${formatEur(group.value)}`;
      const label = [full,group.name].find(text=>textWidth(text,"700 13px")+14 < group.width) || "";
      const headerHeight = label && group.height > 48 ? 26 : 0;
      if (headerHeight) {
        const title = svgElement("text",{class:"map-group-title",x:group.x+7,y:group.y+18});
        title.textContent = label;
        chart.append(title);
      }
      layoutBinary(group.items.map(record=>({record,value:mapRecordValue(record)})),group.x+2,group.y+headerHeight+2,Math.max(0,group.width-4),Math.max(0,group.height-headerHeight-4)).forEach(tile=>{
        const record = tile.record;
        const link = svgElement("a",{class:`map-company-link${record.id===selected.id?" is-selected":""}${record.country_code===state.country?" is-own":""}`,href:"#soe-map-detail","data-id":record.id,"aria-label":`${enterpriseName(record)}, ${countryName(record)}, ${formatEur(mapRecordValue(record))}`,"aria-describedby":"soe-map-tooltip"});
        link.append(svgElement("rect",{class:`map-company-cell is-${colour(record)}`,x:tile.x,y:tile.y,width:Math.max(0,tile.width),height:Math.max(0,tile.height)}));
        const lines = companyLabelLines(enterpriseName(record),tile.width,tile.height);
        if (tile.height > 26 && lines.length) {
          const name = svgElement("text",{class:`map-company-name is-${colour(record)}`,x:tile.x+8,y:tile.y+18});
          lines.forEach((line,index)=>{ const span = svgElement("tspan",{x:tile.x+8,dy:index?15:0}); span.textContent = line; name.append(span); });
          link.append(name);
          const metaY = 20 + lines.length * 15;
          const meta = [`${formatEur(mapRecordValue(record))} · ${state.mapGroup === "country" ? t.sectors[record.sector] : countryName(record)}`,formatEur(mapRecordValue(record))].find(value=>textWidth(value,"12px")+12 < tile.width);
          if (meta && tile.height > metaY + 8) {
            const node = svgElement("text",{class:`map-company-meta is-${colour(record)}`,x:tile.x+8,y:tile.y+metaY});
            node.textContent = meta;
            link.append(node);
          }
        }
        link.addEventListener("pointerenter",event=>{if(event.pointerType!=="touch")showMapTooltip(record,event.clientX,event.clientY);});
        link.addEventListener("pointermove",event=>positionMapTooltip(event.clientX,event.clientY));
        link.addEventListener("pointerleave",hideMapTooltip);
        link.addEventListener("blur",hideMapTooltip);
        link.addEventListener("focus",()=>{if(!link.matches(":focus-visible"))return;const box=link.getBoundingClientRect();showMapTooltip(record,box.left+box.width/2,box.top+box.height/2);});
        link.addEventListener("click",event=>{event.preventDefault();updateMapDetail(record);});
        chart.append(link);
      });
    });
    const total = shown.reduce((sum,record)=>sum+mapRecordValue(record),0);
    const left = compared.length-shown.length;
    document.querySelector("#soe-map-total").textContent = formatEur(total);
    document.querySelector("#soe-map-total-label").textContent = state.mapValue === "weighted" ? t.mapTotalWeighted : t.mapTotalRevenue;
    document.querySelector("#soe-map-method").textContent = [state.mapValue === "weighted" ? t.mapMethodWeighted : t.mapMethodRevenue,left?(en?`Left out because the source gives no share: ${left}.`:`Vynecháno, protože zdroj neuvádí podíl: ${left}.`):""].filter(Boolean).join(" ");
    svg.querySelector("title").textContent = t.mapTitle;
    svg.querySelector("desc").textContent = t.mapIntro;
    updateMapDetail(selected);
  }

  function renderMapMessage() {
    const sum = rows => rows.reduce((total,record)=>total+eurBn(record),0);
    const energy = compared.filter(record=>record.sector==="energy"), part = Math.round(sum(energy)/sum(compared)*100);
    document.querySelector("#soe-map-message").textContent = en
      ? `Energy enterprises take in ${part}% of the thirty enterprises' revenue: ${formatEur(sum(energy))} of ${formatEur(sum(compared))}.`
      : `Energetické podniky mají ${part}\u00a0% výnosů celé třicítky: ${formatEur(sum(energy))} z\u00a0celkových ${formatEur(sum(compared))}.`;
  }

  // Czech results: the ministry's cards for single companies, never mixed with the ranking ----------------------------
  const whole = new Intl.NumberFormat(locale, {maximumFractionDigits:0});
  const RESULTS_SHORT = 10;
  const withoutLegalForm = name => name.replace(/,?\s+(?:a\.\s?s\.|s\.\s?p\.|státní podnik|státní organizace|národní podnik)$/u,"");
  const resultOrders = {best:(a,b)=>b.net_result_m-a.net_result_m, worst:(a,b)=>a.net_result_m-b.net_result_m, assets:(a,b)=>b.assets_m-a.assets_m, staff:(a,b)=>b.employees-a.employees};
  function renderResults() {
    const rows = records.filter(record=>record.accounts_2024).map(record=>record.accounts_2024);
    const best = rows.slice().sort(resultOrders.best), first = best[0], last = best[best.length-1];
    const profit = rows.filter(row=>row.net_result_m > 0).length, loss = rows.filter(row=>row.net_result_m < 0).length;
    const billion = value => en ? `CZK ${amount.format(Math.abs(value)/1000)} bn` : `${amount.format(Math.abs(value)/1000)} mld. Kč`;
    document.querySelector("#soe-results-message").textContent = en
      ? `${profit} of the ${rows.length} enterprises made a profit and ${loss} made a loss. ${withoutLegalForm(first.name)} earned the most, ${billion(first.net_result_m)}. ${withoutLegalForm(last.name)} lost the most, ${billion(last.net_result_m)}.`
      : `V zisku skončilo ${profit} z\u00a0${rows.length} podniků, ve ztrátě ${loss}. Nejvyšší zisk má ${withoutLegalForm(first.name)}: ${billion(first.net_result_m)}. Nejvyšší ztrátu má ${withoutLegalForm(last.name)}: ${billion(last.net_result_m)}.`;
    const ordered = rows.slice().sort(resultOrders[state.results]);
    const cell = (label,value,kind="") => `<td data-label="${escape(label)}"${kind}>${whole.format(value)}</td>`;
    document.querySelector("#soe-results-body").innerHTML = (state.resultsAll ? ordered : ordered.slice(0,RESULTS_SHORT)).map(row=>`<tr><th scope="row"><a href="${escape(row.source_url)}" target="_blank" rel="noopener">${escape(withoutLegalForm(row.name))}</a></th>${cell(t.resultsNet,row.net_result_m,row.net_result_m < 0 ? ' class="is-loss"' : "")}${cell(t.resultsTurnover,row.turnover_m)}${cell(t.resultsHoldings,row.assets_m)}${cell(t.resultsCash,row.cash_m)}${cell(t.resultsEmployees,row.employees)}</tr>`).join("");
    const more = document.querySelector("#soe-results-more");
    more.textContent = state.resultsAll ? t.resultsLess : t.resultsAll;
    more.setAttribute("aria-expanded",String(state.resultsAll));
  }

  // Table ---------------------------------------------------------------------------------------------------------
  function filteredRecords() {
    const query = fold(state.query.trim());
    // A search or a sector looks through everything, so nothing seems to be missing from the short list.
    const wide = Boolean(query) || state.sector !== "all";
    const pool = wide || state.scope === "all" ? records : state.scope === "revenue" ? records.filter(record=>record.source_revenue_m !== null) : compared;
    return pool.filter(record => state.country === "all" || record.country_code === state.country)
      .filter(record => state.sector === "all" || record.sector === state.sector)
      .filter(record => !query || fold([enterpriseName(record),record.company,record.ico,countryName(record),t.sectors[record.sector],ownershipText(record)].join(" ")).includes(query))
      .sort((a,b) => state.sort === "country" ? countryName(a).localeCompare(countryName(b),lang) || revenueOrder(a,b) : revenueOrder(a,b));
  }

  function accountsText(record) {
    if (record.source_revenue_m === null) return "";
    if (record.id === "CZE-CEZ") return en ? "whole group" : "celá skupina";
    return companyOnly(record) && !/separate|individual|standalone/i.test(record.metric_en) ? (en ? "single company" : "samostatná společnost") : "";
  }

  function historyDetails(record) {
    const names = en ? {revenue:"Revenue",fare_revenue:"Fares",net_result:"Net result",operating_result:"Operating result",public_service_compensation:"Public-service compensation",operating_grants:"Operating grants",capital_grants:"Capital grants"} : {revenue:"Výnosy",fare_revenue:"Jízdné",net_result:"Čistý výsledek",operating_result:"Provozní výsledek",public_service_compensation:"Kompenzace veřejné služby",operating_grants:"Provozní dotace",capital_grants:"Investiční dotace"};
    const scopeName = scope => scope === "standalone" ? (en ? "Individual accounts" : "Samostatná závěrka") : scope === "consolidated" ? (en ? "Consolidated group" : "Konsolidovaná skupina") : scope;
    const rows = record.financial_history;
    if (!rows?.length) return "";
    const title = en ? "Earlier and later years, CZK million" : "Další roky, mil. Kč";
    const warning = en ? "Grants and compensation may already be part of revenue, so do not add these figures together. A missing figure is not zero." : "Dotace a kompenzace už mohou být součástí výnosů, údaje proto nesčítejte. Chybějící údaj není nula.";
    return `<h4>${title}</h4><p>${warning}</p>${rows.slice().sort((a,b)=>b.year-a.year).map(row=>`<section><h5>${escape(row.year)} · ${escape(scopeName(row.scope))}</h5><dl>${Object.entries(row.observations || {}).filter(([key])=>names[key]).map(([key,item])=>`<div><dt>${escape(names[key])}</dt><dd>${Number.isFinite(Number(item.normalized_value))?number.format(Number(item.normalized_value)):escape(item.normalized_value)}${key==="revenue"?` <small>${escape(measure(item.definition))}</small>`:""}${/^https:\/\//.test(item.source_url)?` <a href="${escape(item.source_url)}" target="_blank" rel="noopener">PDF, ${en?"p.":"s."}\u00a0${escape(item.page)}</a>`:""}</dd></div>`).join("")}</dl></section>`).join("")}`;
  }

  function accountsDetails(record) {
    const line = (label,value) => `<div><dt>${escape(label)}</dt><dd>${whole.format(value)}</dd></div>`;
    const own = record.accounts_2024;
    if (own) return `<h4>${escape(t.ownAccounts)}</h4><dl>${line(t.resultsNet,own.net_result_m)}${line(t.resultsHoldings,own.assets_m)}${line(t.equity,own.equity_m)}${line(t.resultsCash,own.cash_m)}${line(t.resultsEmployees,own.employees)}</dl><p><a href="${escape(own.source_url)}" target="_blank" rel="noopener">${t.openSource}</a> · <a href="${escape(own.cash_source_url)}" target="_blank" rel="noopener">${escape(t.cashSource)}</a></p>`;
    return Number.isFinite(record.employees) ? `<dl>${line(t.resultsEmployees,record.employees)}</dl>` : "";
  }

  function renderTable() {
    const shown = filteredRecords();
    const everyone = records.filter(record=>state.country === "all" || record.country_code === state.country);
    const missing = shown.filter(record=>record.source_revenue_m===null).length;
    document.querySelector("#soe-count").textContent = en
      ? `Showing ${shown.length} of ${everyone.length} enterprises${missing?`, ${missing} without 2024 revenue`:""}`
      : `Zobrazeno ${shown.length} z\u00a0${everyone.length} podniků${missing?`, z\u00a0toho bez výnosů za rok 2024: ${missing}`:""}`;
    document.querySelector("#soe-empty").hidden = shown.length > 0;
    const rank = new Map(ranked.map((record,index)=>[record.id,index+1]));
    document.querySelector("#soe-body").innerHTML = shown.map(record => {
      const snapshot = record.ownership_snapshot;
      const accounts = accountsText(record);
      return `<tr data-country="${record.country_code}"><td class="soe-rank">${rank.get(record.id) || "–"}</td><td class="soe-company"><div><img src="../../assets/flags/${flag[record.country_code]}.svg" alt=""><span><strong>${escape(enterpriseName(record))}</strong><small>${escape(countryName(record))} · ${escape(t.sectors[record.sector])} · ${escape(period(record))}</small>${record.included_in ? `<small class="soe-included">${escape(t.includedIn)}</small>` : ""}</span></div><details><summary>${t.detail}</summary><p>${escape(noteText(record))}</p>${snapshot?`<p>${en?"Ownership as published for":"Vlastnictví podle údaje za"} ${escape(snapshot.period)} · <a href="${escape(snapshot.source_url)}" target="_blank" rel="noopener">${t.openSource}</a></p>`:""}${accountsDetails(record)}<div data-history-slot></div></details></td><td data-label="${t.ownership}"><strong>${record.ownership_pct === null ? t.noShare : formatOwnership(record.ownership_pct)}</strong><small>${escape(ownershipText(record))}</small></td><td data-label="${t.reported}"><strong>${escape(localRevenue(record))}</strong><small>${escape([record.source_revenue_m === null ? "" : metricText(record),accounts].filter(Boolean).join(" · "))}</small></td><td class="soe-eur" data-label="${t.eur}"><strong>${formatEur(eurBn(record))}</strong><small>${record.source_revenue_m === null || record.currency === "EUR" ? "" : `1 € = ${rate.format(record.fx_rate)} ${record.currency}`}</small></td><td data-label="${t.source}"><a class="soe-source-link" href="${escape(record.source_url)}" target="_blank" rel="noopener" aria-label="${escape(`${t.openSource}: ${record.company}`)}">${t.openSource}</a></td></tr>`;
    }).join("");
    document.querySelectorAll("#soe-body details").forEach((details,index) => details.addEventListener("toggle",()=>{
      if (!details.open || details.dataset.historyLoaded) return;
      details.querySelector("[data-history-slot]").innerHTML = historyDetails(shown[index]);
      details.dataset.historyLoaded = "true";
    }));
  }

  function downloadTable() {
    const rank = new Map(ranked.map((record,index)=>[record.id,index+1]));
    const columns = ["rank","country","enterprise","company_id","sector","period","state_share_pct","ownership","revenue_million_local","currency","local_currency_per_eur_2024","revenue_eur_million","measure","part_of_group","employees","single_company_net_result_million_local","single_company_assets_million_local","single_company_equity_million_local","single_company_cash_million_local","source_url"];
    const rows = filteredRecords().map(record=>[rank.get(record.id),countryName(record),enterpriseName(record),record.ico,t.sectors[record.sector],period(record),record.ownership_pct,ownershipText(record),record.source_revenue_m,record.currency,record.fx_rate,record.source_revenue_m===null?null:(eurBn(record)*1000).toFixed(3),record.source_revenue_m===null?"":metricText(record),record.included_in?"ČEZ":"",record.accounts_2024?.employees ?? record.employees,record.accounts_2024?.net_result_m,record.accounts_2024?.assets_m,record.accounts_2024?.equity_m,record.accounts_2024?.cash_m,record.source_url]);
    const quote = value => { const text = String(value ?? ""); return `"${(/^[=+@-]/.test(text) && !Number.isFinite(Number(text)) ? "'" : "") + text.replace(/"/g,'""')}"`; };
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob(["\ufeff"+[columns,...rows].map(row=>row.map(quote).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"}));
    link.download = "state-owned-enterprises-2024.csv";
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  }

  // Method and sources --------------------------------------------------------------------------------------------
  function renderMethods() {
    document.querySelector("#soe-method-grid").innerHTML = t.methods.map(([title,text,url,label])=>`<article><h3>${escape(title)}</h3><p>${escape(text)}</p>${url?`<a href="${url}" target="_blank" rel="noopener">${escape(label)}</a>`:""}</article>`).join("");
  }

  function renderSources() {
    const groups = [...new Set(compared.map(record=>record.country_code))].map(code=>compared.filter(record=>record.country_code===code)).sort((a,b)=>countryName(a[0]).localeCompare(countryName(b[0]),lang));
    document.querySelector("#soe-source-list").innerHTML = groups.map(items=>`<article><h3><img src="../../assets/flags/${flag[items[0].country_code]}.svg" alt="">${escape(countryName(items[0]))}</h3>${items.map(record=>`<a href="${escape(record.source_url)}" target="_blank" rel="noopener"><span>${escape(enterpriseName(record))}</span><small>${escape(record.source_title)}</small></a>`).join("")}</article>`).join("");
    document.querySelector("#soe-rates").innerHTML = Object.entries(dataset.fx.rates).filter(([currency])=>currency!=="EUR").map(([currency,value])=>`<span><b>${currency}</b> ${rate.format(value)}</span>`).join("");
    document.querySelector("#soe-rate-sources").innerHTML = dataset.fx.sources.map(source=>`<a href="${escape(source.url)}" target="_blank" rel="noopener">${escape(source.label)}</a>`).join("");
  }

  // Controls ------------------------------------------------------------------------------------------------------
  function setCountry(value) {
    state.country = value;
    state.selectedId = null;
    document.querySelector("#soe-country").value = value;
    document.querySelector("#soe-map-country").value = value;
    dispatchEvent(new Event("deepfilterchange"));
    renderLead(); renderCountries(); renderPortfolioMap(); renderTable();
  }

  function wireControls() {
    const on = (selector,type,run) => document.querySelector(selector).addEventListener(type,run);
    on("#soe-search","input",event=>{state.query=event.target.value;renderTable();});
    on("#soe-country","change",event=>setCountry(event.target.value));
    on("#soe-map-country","change",event=>setCountry(event.target.value));
    on("#soe-sector","change",event=>{state.sector=event.target.value;renderTable();});
    on("#soe-scope","change",event=>{state.scope=event.target.value;renderTable();});
    on("#soe-sort","change",event=>{state.sort=event.target.value;renderTable();});
    on("#soe-results-sort","change",event=>{state.results=event.target.value;renderResults();});
    on("#soe-results-more","click",()=>{state.resultsAll=!state.resultsAll;renderResults();});
    on("#soe-download","click",downloadTable);
    on("#soe-reset","click",()=>{
      Object.assign(state,{sector:"all",query:"",sort:"revenue",scope:"compared"});
      document.querySelector("#soe-search").value = "";
      for (const [id,value] of [["sector","all"],["sort","revenue"],["scope","compared"]]) document.querySelector(`#soe-${id}`).value = value;
      setCountry("all");
    });
    for (const [attribute,key] of [["mapValue","mapValue"],["mapGroup","mapGroup"]]) {
      const buttons = document.querySelectorAll(attribute === "mapValue" ? "[data-map-value]" : "[data-map-group]");
      buttons.forEach(button=>button.addEventListener("click",()=>{
        state[key] = button.dataset[attribute];
        buttons.forEach(item=>{const active=item===button;item.classList.toggle("active",active);item.setAttribute("aria-pressed",String(active));});
        renderPortfolioMap();
      }));
    }
    document.querySelectorAll("[data-lang]").forEach(button=>button.addEventListener("click",()=>{const url=new URL(location.href);url.searchParams.set("lang",button.dataset.lang);location.href=url.href;}));
  }

  async function init() {
    translate();
    const response = await fetch("../../data/state-owned-enterprises.v1.json?v=20261230-four-countries");
    if (!response.ok) throw new Error(`State-enterprise dataset failed: ${response.status}`);
    dataset = await response.json();
    records = dataset.records.map(record=>({...record,owner_level:"national",fx_rate:dataset.fx.rates[record.currency]}));
    try {
      const directoryResponse=await fetch("/data/public-entity-directory/CZE.v1.json", {cache:"no-cache"});
      if(!directoryResponse.ok) throw new Error(`Directory ${directoryResponse.status}`);
      records=StateEnterpriseModel.merge(dataset,await directoryResponse.json());
    } catch(error) {
      console.error(error);
      const notice=document.createElement("p");notice.setAttribute("role","status");
      notice.textContent=en?"The published Czech register could not be loaded. The table shows an older, shorter Czech list; city and regional enterprises are missing.":"Publikovaný český registr se nepodařilo načíst. Tabulka ukazuje starší a kratší český seznam; městské a krajské podniky chybí.";
      document.querySelector(".soe-table-wrap").before(notice);
    }
    if (!records.length || records.some(record=>!Number.isFinite(record.fx_rate)||!record.source_url)) throw new Error("State-enterprise catalogue is incomplete");
    ranked = additive(records.filter(record=>record.source_revenue_m !== null)).sort(revenueOrder);
    compared = ranked.filter(record=>ranked.filter(item=>item.country_code===record.country_code).indexOf(record)<COMPARED);
    setupFilters(); renderLead(); renderCountries(); renderMapMessage(); renderPortfolioMap(); renderResults(); renderTable(); renderMethods(); renderSources(); wireControls();
    new ResizeObserver(entries=>{const width=Math.round(entries[0].contentRect.width);if(Math.abs(width-mapWidth)>2)renderPortfolioMap();}).observe(document.querySelector(".soe-map-stage"));
  }
  addEventListener("DOMContentLoaded",()=>init().catch(error=>{console.error(error);document.querySelector("#soe-empty").hidden=false;document.querySelector("#soe-lead-own").textContent=en?"The ranking could not be loaded. Please reload the page.":"Pořadí se nepodařilo načíst. Obnovte prosím stránku.";}));
})();
