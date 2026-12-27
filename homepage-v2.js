const state={data:null,fx:null,lang:window.PSDLanguage?.current()||(document.documentElement.lang==="en"?"en":"cs"),year:null,metric:"expenditure_pct_gdp",group:"all",benchmark:"CZE",heroPopulation:"g20",heroCompare:"",macroCompare:{}};
const $=s=>document.querySelector(s);
const I={
cs:{navCompare:"Srovnání",navCountries:"Země",navBudget:"Český rozpočet",navMethod:"Metodika",navCzech:"Obce a kraje",eyebrow:"Otevřená fiskální data · od roku 2005",hero1:"Veřejné peníze.",hero2:"V souvislostech.",heroCopy:"Rychlé srovnání na úvodní stránce. Skutečný kontext, vývoj a národní zdroje najdete v detailu každé země.",heroCta:"Porovnat země",heroChart:"Výdaje / % HDP",heroChartNote:"Vybraných 5 zemí ze srovnání",heroSource:"Zdroj: IMF World Economic Outlook · říjen 2026",statCountries:"Země",statYears:"Let dat",statExpense:"Medián výdajů",statDebt:"Medián dluhu",budgetKicker:"Nově / Česko 2001–2045",budgetTitle:"Rozpočet bez krátké paměti.",budgetCopy:"Příjmy, výdaje, struktura a demografický model sociálních systémů na jedné časové ose.",budgetCta:"Otevřít český rozpočet ↗",compareKicker:"01 / Rychlé srovnání",compareTitle:"Veřejné finance vedle sebe.",compareCopy:"Jedna harmonizovaná tabulka sektoru vládních institucí. Národní státní rozpočty a veřejné korporace jsou popsané odděleně v profilu každé země.",scopeLabel:"Rozsah",scopeSmall:"konsolidováno · bez tržních veřejných korporací",year:"Rok",metric:"Ukazatel",group:"Skupina",groupAll:"Všechny země",groupCore:"Základní srovnání",groupBenchmark:"Fiskální benchmark",country:"Země",value:"Hodnota",balance:"Saldo",debt:"Dluh",detail:"Detail →",macroKicker:"03 / Ekonomický kontext",macroTitle:"Deset zemí. Tři pohledy na výkon.",macroCopy:"Měnové srovnání je konsolidované do EUR. Dluh zůstává v % HDP a PPP v mezinárodních dolarech, aby se nemíchaly různé významy jednotek.",gdpPc:"HDP na obyvatele",gdpPcCopy:"Nominální hodnoty převedené ročním kurzem ECB.",debtRatio:"Hrubý dluh k HDP",debtRatioCopy:"Sektor vládních institucí, harmonizovaná definice IMF.",ppp:"HDP na obyvatele v PPP",pppCopy:"Mezinárodní dolar vyjadřuje srovnatelnou kupní sílu.",surplus:"Četnost přebytku",surplusCopy:"Podíl let, kdy saldo vládních institucí bylo kladné.",countriesKicker:"04 / Profily zemí",countriesTitle:"Každá země má svůj detail.",countriesCopy:"Srovnávací metriky, vývoj od roku 2005, specifika rozpočtového systému a odkazy na národní zdroje.",methodKicker:"05 / Metodika",methodTitle:"Srovnatelnost bez falešné jednoduchosti.",method1Title:"Společný sektor",method1Copy:"Všeobecné vládní instituce: ústřední, regionální, místní vlády a sociální fondy.",method2Title:"Společná jednotka",method2Copy:"Příjmy, výdaje, saldo a dluh vyjadřujeme jako podíl HDP; částky v centrálním srovnání převádíme do EUR.",method3Title:"Národní kontext",method3Copy:"Detail země odděluje harmonizované srovnání od jejího vlastního rozpočtového systému.",footerSource:"Zdroj srovnání: IMF World Economic Outlook · kurzy ECB",backTop:"Nahoru ↑",requested:"Srovnávaná země",anchor:"Výchozí země",responsible_benchmark:"Fiskální benchmark",openProfile:"Otevřít profil",metricLabels:{expenditure_pct_gdp:"Výdaje vládních institucí",revenue_pct_gdp:"Příjmy vládních institucí",balance_pct_gdp:"Saldo veřejných financí",primary_balance_pct_gdp:"Primární saldo",gross_debt_pct_gdp:"Hrubý vládní dluh",real_gdp_growth_pct:"Reálný růst HDP"}},
en:{navCompare:"Compare",navCountries:"Countries",navBudget:"Czech budget",navMethod:"Methodology",navCzech:"Cities and regions",eyebrow:"Open fiscal data · since 2005",hero1:"Public money.",hero2:"In context.",heroCopy:"A concise comparison on the homepage. Each country profile provides context, long-term trends and national sources.",heroCta:"Compare countries",heroChart:"Expenditure / % of GDP",heroChartNote:"Selected countries in the comparison",heroSource:"Source: IMF World Economic Outlook · October 2026",statCountries:"Countries",statYears:"Years of data",statExpense:"Median expenditure",statDebt:"Median debt",budgetKicker:"New / Czechia 2001–2045",budgetTitle:"A budget with a long memory.",budgetCopy:"Revenue, expenditure, structure and a demographic model of social systems on one timeline.",budgetCta:"Open the Czech budget ↗",compareKicker:"01 / Quick comparison",compareTitle:"Public finances side by side.",compareCopy:"One harmonised general-government table. National budgets and public corporations are described separately in each country profile.",scopeLabel:"Scope",scopeSmall:"consolidated · excludes market public corporations",year:"Year",metric:"Metric",group:"Group",groupAll:"All countries",groupCore:"Core comparison",groupBenchmark:"Fiscal benchmark",country:"Country",value:"Value",balance:"Balance",debt:"Debt",detail:"Profile →",macroKicker:"03 / Economic context",macroTitle:"Ten countries. Four views of performance.",macroCopy:"Monetary comparisons are converted to EUR. Debt remains a percentage of GDP and PPP remains in international dollars, keeping unlike units separate.",gdpPc:"GDP per capita",gdpPcCopy:"Nominal values converted at the ECB annual exchange rate.",debtRatio:"Gross debt to GDP",debtRatioCopy:"General government under the IMF's harmonised definition.",ppp:"GDP per capita at PPP",pppCopy:"International dollars provide a comparable measure of purchasing power.",surplus:"Surplus frequency",surplusCopy:"Share of years with a positive general-government balance.",countriesKicker:"04 / Country profiles",countriesTitle:"A detailed profile for every country.",countriesCopy:"Comparable metrics, the trend since 2005, national budget-system specifics and links to primary sources.",methodKicker:"05 / Methodology",methodTitle:"Comparability without false simplicity.",method1Title:"Common sector",method1Copy:"General government: central, regional and local government plus social-security funds.",method2Title:"Common unit",method2Copy:"Revenue, expenditure, balance and debt are expressed as a percentage of GDP; central monetary comparisons are converted to EUR.",method3Title:"National context",method3Copy:"Country profiles keep the harmonised comparison separate from each national budget system.",footerSource:"Comparison source: IMF World Economic Outlook · ECB exchange rates",backTop:"Back to top ↑",requested:"Compared country",anchor:"Anchor country",responsible_benchmark:"Fiscal benchmark",openProfile:"Open profile",metricLabels:{expenditure_pct_gdp:"General government expenditure",revenue_pct_gdp:"General government revenue",balance_pct_gdp:"General government balance",primary_balance_pct_gdp:"Primary balance",gross_debt_pct_gdp:"Gross government debt",real_gdp_growth_pct:"Real GDP growth"}}
};
Object.assign(I.cs,{capitalsKicker:"Nově / 27 hlavních měst EU + Londýn",capitalsTitle:"Městské rozpočty do detailu.",capitalsCopy:"Příjmy, výdaje, salda a fiskální struktura evropských hlavních měst v místní měně i eurech.",capitalsCta:"Porovnat evropská hlavní města ↗"});
Object.assign(I.en,{capitalsKicker:"New / 27 EU capitals + London",capitalsTitle:"City budgets in full detail.",capitalsCopy:"Revenue, expenditure, balances and fiscal structure across European capitals in local currency and euros.",capitalsCta:"Compare European capitals ↗"});
Object.assign(I.cs,{cityHeroCta:"Česká města",citiesKicker:"Česko / 6 254 obcí · 27 velkých měst",citiesTitle:"Rozpočty českých měst.",citiesCopy:"Dvacet let příjmů, výdajů, výsledků a stavu účtů. Praha, Brno, Plzeň a dalších 24 velkých měst.",citiesCta:"Otevřít česká města ↗"});
Object.assign(I.en,{cityHeroCta:"Czech cities",citiesKicker:"Czechia / 6,254 municipalities · 27 large cities",citiesTitle:"Budgets of Czech cities.",citiesCopy:"Twenty years of revenue, expenditure, balances and cash. Prague, Brno, Plzeň and 24 more large cities.",citiesCta:"Open Czech cities ↗"});
Object.assign(I.cs,{intlMunicipalKicker:"Nově / 14 000+ obcí · 7 zemí",intlMunicipalTitle:"Obce napříč Evropou.",intlMunicipalCopy:"Roky 2024 a 2025, rozpočtové fáze, rozsah pokrytí a adresář obcí filtrovatelný podle země.",intlMunicipalCta:"Otevřít obecní srovnání ↗"});
Object.assign(I.en,{intlMunicipalKicker:"New / 14,000+ municipalities · 7 countries",intlMunicipalTitle:"Municipalities across Europe.",intlMunicipalCopy:"2024 and 2025, budget stages, coverage scope and a municipality directory filterable by country.",intlMunicipalCta:"Open municipal comparison ↗"});
Object.assign(I.cs,{architectureKicker:"Účetní hranice / všech 10 zemí",architectureTitle:"Jak jsou veřejné účty oddělené.",architectureCopy:"Tabulka popisuje institucionální uspořádání; není to další součet příjmů. Podrobnosti a primární zdroje jsou v profilu země.",nationalBudget:"Národní rozpočet",municipalBudgets:"Obce a regiony",otherAccounts:"Další veřejné účty",stateCompanies:"Veřejné korporace",separateBudgets:"Vlastní rozpočty · oddělené"});
Object.assign(I.en,{architectureKicker:"Accounting boundaries / all 10 countries",architectureTitle:"How public accounts are separated.",architectureCopy:"This table describes institutional architecture; it is not another revenue total. Details and primary sources are in each country profile.",nationalBudget:"National budget",municipalBudgets:"Municipalities and regions",otherAccounts:"Other public accounts",stateCompanies:"Public corporations",separateBudgets:"Own budgets · separate"});
Object.assign(I.cs,{benchmarkCountry:"Benchmark země",benchmarkTitle:"Přehled benchmarku",benchmarkCopy:"Vybraná země vůči mediánu a rozpětí všech zemí s daty.",peerMedian:"Medián",rank:"Pořadí",of:"z",range:"Rozpětí"});
Object.assign(I.en,{benchmarkCountry:"Benchmark country",benchmarkTitle:"Benchmark overview",benchmarkCopy:"Selected country against the median and range of all countries with data.",peerMedian:"Median",rank:"Rank",of:"of",range:"Range"});
Object.assign(I.cs,{compareCoverage:"zemí × let historických dat"});
Object.assign(I.en,{compareCoverage:"countries × historical years"});
Object.assign(I.cs,{heroChartNote:"Všech 10 zemí · poslední rok",unemployment:"Nezaměstnanost",growth:"Růst HDP",inflation:"Inflace",yearShort:"rok",macroTitle:"Deset zemí. Čtyři pohledy na výkon."});
Object.assign(I.en,{heroChartNote:"All 10 countries · latest year",unemployment:"Unemployment",growth:"GDP growth",inflation:"Inflation",yearShort:"year"});
Object.assign(I.cs,{gdpTag:"HDP / OBYV.",debtTag:"DLUH / HDP",pppTag:"PPP / OBYV.",surplusTag:"ROKY S PŘEBYTKEM",imfDateSource:"IMF WEO · říjen 2026",calculationSource:"IMF WEO · výpočet PSD"});
Object.assign(I.en,{gdpTag:"GDP / CAPITA",debtTag:"DEBT / GDP",pppTag:"PPP / CAPITA",surplusTag:"SURPLUS YEARS",imfDateSource:"IMF WEO · October 2026",calculationSource:"IMF WEO · PSD calculation"});
Object.assign(I.cs.metricLabels,{unemployment_pct:"Nezaměstnanost",inflation_pct:"Inflace"});
Object.assign(I.en.metricLabels,{unemployment_pct:"Unemployment",inflation_pct:"Inflation"});
Object.assign(I.cs,{heroCopy:"Rychlý přehled na úvodní stránce. Úplné srovnání, metodiku a národní zdroje najdete v samostatných vrstvách projektu."});
Object.assign(I.en,{heroCopy:"A concise overview on the homepage. The complete comparison, methodology and national sources live in dedicated project layers."});
Object.assign(I.cs,{hero1:"Veřejné rozpočty.",hero2:"Na jednom místě.",heroCopy:"Přehled veřejných financí, obcí a zdrojů pro Česko i další evropské země.",budgetTitle:"Český státní rozpočet",compareTitle:"Srovnání veřejných financí",macroTitle:"Ekonomické ukazatele",countriesTitle:"Profily zemí",methodTitle:"Jak data srovnáváme",capitalsTitle:"Rozpočty evropských hlavních měst",citiesTitle:"Rozpočty českých měst",intlMunicipalTitle:"Rozpočty obcí v Evropě",architectureTitle:"Uspořádání veřejných účtů",benchmarkTitle:"Srovnání vybrané země"});
Object.assign(I.en,{hero1:"Public budgets.",hero2:"In one place.",heroCopy:"Public finance, municipal data and original sources for Czechia and other European countries.",budgetTitle:"Czech state budget",compareTitle:"Public finance comparison",macroTitle:"Economic indicators",countriesTitle:"Country profiles",methodTitle:"How the data is compared",capitalsTitle:"Budgets of European capitals",citiesTitle:"Budgets of Czech cities",intlMunicipalTitle:"Municipal budgets across Europe",architectureTitle:"Public-account structure",benchmarkTitle:"Selected-country comparison"});
Object.assign(I.cs,{municipalCountryProfile:"Obecní fiskální profil",municipalEntities:"Obce",itemizedProfiles:"Položkové profily",publishedPeriod:"Období",nationalModules:"Národní moduly",notLoaded:"nejsou načtené"});
Object.assign(I.en,{municipalCountryProfile:"Municipal fiscal profile",municipalEntities:"Municipalities",itemizedProfiles:"Itemized profiles",publishedPeriod:"Period",nationalModules:"National modules",notLoaded:"not loaded"});
Object.assign(I.cs,{eyebrow:"Veřejné finance s odkazy na zdroje",hero1:"Sledujte veřejné peníze",hero2:"Od státu po obec",heroCopy:"Porovnejte finance zemí, projděte rozpočty obcí a otevřete původní zdroj za každým údajem.",heroMunicipalCta:"Procházet obce →",heroChart:"Výdaje sektoru vládních institucí",heroChartPeriod:"2025 · % HDP",statCountries:"Profily zemí",statYears:"Let harmonizovaných dat",pathsKicker:"Vstup do dat",pathsTitle:"Začněte podle úrovně veřejných financí.",pathCountriesTag:"Národní úroveň",pathCountries:"Profily zemí",pathCountriesCopy:"Řady od roku 2005, fiskální ukazatele a primární zdroje.",pathMunicipalTag:"Místní úroveň",pathMunicipal:"Obce a regiony",pathMunicipalCopy:"Rozpočty obcí v Česku i srovnatelné adresáře dalších zemí.",pathCzechTag:"Česko v detailu",pathCzech:"Český státní rozpočet",pathCzechCopy:"Příjmy, výdaje a dlouhý vývoj na jednom místě.",pathDeepTag:"Témata",pathDeep:"Tematické analýzy",pathDeepCopy:"Zdraví, obrana, migrace, doprava a veřejné podniky.",macroKicker:"Ekonomický kontext",macroTitle:"Ekonomické ukazatele",countriesKicker:"Profily zemí",countriesTitle:"Národní finance a původní zdroje",architectureKicker:"Účetní hranice / pokryté země",heroSelected:"Česko",heroMedian:"Medián",heroRank:"Pořadí",heroHighestFirst:"od nejvyšší hodnoty",heroDistribution:"Rozložení v pokrytých zemích",heroZeroScale:"stupnice od nuly",heroOtherProfiles:"Ostatní profily",heroPpBelow:"p. b. pod mediánem",heroPpAbove:"p. b. nad mediánem",heroCountriesWithData:"zemí s hodnotou za poslední rok",heroScope:"konsolidovaný sektor vládních institucí"});
Object.assign(I.en,{eyebrow:"Source-linked public finance",hero1:"Follow public money",hero2:"From country to city",heroCopy:"Compare national finances, inspect municipal budgets and open the original source behind every figure.",heroMunicipalCta:"Browse municipalities →",heroChart:"General government expenditure",heroChartPeriod:"2025 · % of GDP",statCountries:"Country profiles",statYears:"Years of harmonised data",pathsKicker:"Explore the data",pathsTitle:"Start with the level of public finance you need.",pathCountriesTag:"National level",pathCountries:"Country profiles",pathCountriesCopy:"Series since 2005, fiscal indicators and primary sources.",pathMunicipalTag:"Local level",pathMunicipal:"Municipalities and regions",pathMunicipalCopy:"Czech municipal budgets and comparable directories for other countries.",pathCzechTag:"Czechia in detail",pathCzech:"Czech state budget",pathCzechCopy:"Revenue, expenditure and long-run development in one view.",pathDeepTag:"Topics",pathDeep:"Deep dives",pathDeepCopy:"Health, defence, migration, transport and state-owned enterprises.",macroKicker:"Economic context",macroTitle:"Economic indicators",countriesKicker:"Country profiles",countriesTitle:"National finances and original sources",architectureKicker:"Accounting boundaries / covered countries",heroSelected:"Czechia",heroMedian:"Median",heroRank:"Rank",heroHighestFirst:"highest value first",heroDistribution:"Distribution across covered countries",heroZeroScale:"zero-based scale",heroOtherProfiles:"Other profiles",heroPpBelow:"pp below median",heroPpAbove:"pp above median",heroCountriesWithData:"countries with a value for the latest year",heroScope:"consolidated general government"});
Object.assign(I.cs,{deficitTitle:"Tři ze čtyř vládních rozpočtů od roku 2005 skončily schodkem",deficitTitleShare:"{share} vládních rozpočtů od roku 2005 skončilo schodkem",deficitCompare:"Srovnat všechny země →",deficitUnit:"Jedno pole = jedna vláda · 195 států · šest vybraných let",deficitLegendSurplus:"Přebytek nebo vyrovnaný rozpočet",deficitLegendDeficit:"Schodek do 5 % HDP",deficitLegendDeep:"Schodek přes 5 % HDP",deficitLegendMissing:"Bez dat",deficitInDeficit:"z {n} ve schodku",deficitTagFewest:"Nejméně schodků",deficitTagCrisis:"Finanční krize",deficitTagLow2010s:"Nejméně v 10. letech",deficitTagPandemic:"Pandemie",deficitTagRebound:"Oživení",deficitTagLatest:"Poslední rok",deficitAria:"{year}: {deficits} z {n} vlád hospodařilo se schodkem, z toho {deep} se schodkem přes 5 % HDP; {surplus} s přebytkem nebo vyrovnaně.",deficitNote:"[1] IMF World Economic Outlook, saldo sektoru vládních institucí (čisté půjčky / výpůjčky), % HDP. Velké číslo: počet vlád se schodkem v daném roce. Zobrazeno šest let z období {from}–{to}; celou řadu obsahuje tabulka. Pole jsou seřazená podle výsledku, ne podle země. Výpočet: {deficits} z {total} pozorování země-rok ({share}) vykazuje schodek. Rok {to} není konečný u {open} zemí: MMF ho odhaduje, nebo jeho stav neuvádí.",deficitYear:"Rok",deficitWithData:"Vlády s daty",deficitColSurplus:"Přebytek nebo vyrovnaný",deficitColDeficit:"Schodek do 5 % HDP",deficitColDeep:"Schodek přes 5 % HDP",deficitColMissing:"Bez dat"});
Object.assign(I.en,{deficitTitle:"Three in four government budgets since 2005 ended in deficit",deficitTitleShare:"{share} of government budgets since 2005 ended in deficit",deficitCompare:"Compare all countries →",deficitUnit:"One cell = one government · 195 states · six selected years",deficitLegendSurplus:"Surplus or balanced",deficitLegendDeficit:"Deficit up to 5 % of GDP",deficitLegendDeep:"Deficit over 5 % of GDP",deficitLegendMissing:"No data",deficitInDeficit:"of {n} in deficit",deficitTagFewest:"Fewest deficits",deficitTagCrisis:"Financial crisis",deficitTagLow2010s:"Lowest of the 2010s",deficitTagPandemic:"Pandemic",deficitTagRebound:"Rebound",deficitTagLatest:"Latest year",deficitAria:"{year}: {deficits} of {n} governments ran a deficit, {deep} of them by more than 5 % of GDP; {surplus} ran a surplus or balanced budget.",deficitNote:"[1] IMF World Economic Outlook, general government net lending or borrowing, % of GDP. Big number: governments in deficit that year. Six years from {from} to {to} are shown; the table holds every year. Cells are grouped by result, not by country. Calculation: {deficits} of {total} country-years ({share}) show a deficit. For {open} countries {to} is not final: the IMF estimates it or does not say.",deficitYear:"Year",deficitWithData:"Governments with data",deficitColSurplus:"Surplus or balanced",deficitColDeficit:"Deficit up to 5 % of GDP",deficitColDeep:"Deficit over 5 % of GDP",deficitColMissing:"No data"});
Object.assign(I.cs,{pathsDescription:"Vyberte zemi, obec nebo tematický report.",pathDeep:"Reporty",heroTop15:"Top 15",heroG20:"G20",heroG20Note:"19 členských zemí G20",heroAdded:"Přidaná země",heroLargeCountries:"5 mil. obyvatel a více",heroSmallCountries:"Méně než 5 mil.",heroAllCountries:"Všechny země",heroTopNote:"zemí s nejvyšší hodnotou"});
Object.assign(I.en,{pathsDescription:"Choose a country, municipality or thematic report.",pathDeep:"Reports",heroTop15:"Top 15",heroG20:"G20",heroG20Note:"19 G20 member countries",heroAdded:"Added country",heroLargeCountries:"Population 5m+",heroSmallCountries:"Under 5m",heroAllCountries:"All countries",heroTopNote:"countries with the highest value"});
Object.assign(I.cs,{populationGroup:"Populace"});
Object.assign(I.en,{populationGroup:"Population"});
Object.assign(I.cs,{global_macro_profile:"Globální makrofiskální profil"});
Object.assign(I.en,{global_macro_profile:"Global macro-fiscal profile"});
Object.assign(I.cs,{countriesCopy:"Dvacet nejlidnatějších profilů, seřazených podle velikosti populace. Úplný adresář zůstává ve srovnání zemí."});
Object.assign(I.en,{countriesCopy:"The twenty most populous profiles, ordered by population. The complete directory remains available in country comparison."});
Object.assign(I.cs,{addCountry:"Přidat zemi",noExtraCountry:"Bez další země",top20:"Top 20",outsideTop20:"Přidaná země mimo Top 20",allCountriesCta:"Otevřít všechna srovnání",sources:"Zdroje ↗"});
Object.assign(I.en,{addCountry:"Add a country",noExtraCountry:"No extra country",top20:"Top 20",outsideTop20:"Added outside the Top 20",allCountriesCta:"Open all comparisons",sources:"Sources ↗"});
Object.assign(I.cs,{explorerView:"Pohled",selectedCountries:"Moje země",compareCopy:"Vyberte ukazatel, rok a vlastní sadu zemí. U každého pohledu ukazujeme definici, hranici srovnání a cestu k původnímu zdroji."});
Object.assign(I.en,{explorerView:"View",selectedCountries:"My countries",compareCopy:"Choose a metric, year and your own set of countries. Every view shows its definition, comparison boundary and path back to the original source."});
Object.assign(I.cs,{coverageLimit:"Položkové rozpočty obcí jsou dostupné jen pro některé země."});
Object.assign(I.en,{coverageLimit:"Itemized municipal budgets are published for only some countries."});
Object.assign(I.cs,{heroCta:"Český státní rozpočet",pathPaidTag:"Česko",pathPaid:"Kdo peníze dostal",pathPaidCopy:"Zveřejněné platby, dotace a smlouvy. Smlouvy zatím jen pro Plzeň, ŘSD a Správu železnic. Vrstvy se nesčítají.",homeSearchLabel:"Hledat obec, zemi nebo report",searchEmpty:"Nic neodpovídá.",searchCountry:"Země",searchReport:"Report",searchPlace:"Stránka",searchMunicipality:"Obec"});
Object.assign(I.en,{pathPaidTag:"Czechia",pathPaid:"Who was paid",pathPaidCopy:"Published payments, grants and contracts. Contracts so far cover Plzeň, the Road and Motorway Directorate and the Railway Administration. The layers are not added together.",homeSearchLabel:"Find a municipality, country or report",searchEmpty:"Nothing matches.",searchCountry:"Country",searchReport:"Report",searchPlace:"Page",searchMunicipality:"Municipality"});
Object.assign(I.en, {
  countryGuide: "Countries",
  countryGuideIntro: "Explore national spending, revenue and debt as a share of GDP.",
  worldMap: "World map",
  rankingLink: "Spending rankings",
  townGuide: "Cities & regions",
  townGuideIntro: "Look up a town’s budget and see how it spends local revenue.",
  czechTowns: "Czech municipalities",
  capitalLink: "Capital cities",
  regionLink: "Czech regions",
  reportGuide: "Reports & stories",
  reportGuideIntro: "Explore how countries fund schools, hospitals and other public services.",
  healthLink: "Health",
  educationLink: "Education",
  storiesLink: "Data stories",
  pathPaidIntro: "Find recipients of public payments and grants in Czechia.",
  invoiceLink: "Municipal payments",
  grantLink: "Grants and contracts",
  flowLink: "Czech money flows",
  coverageLink: "Data coverage",
  overviewTitle: "Government finances",
  deficitsLink: "Deficits over time",
  categoriesLink: "Spending by category",
  macroLink: "Economic indicators",
  outcomesLink: "Health system performance",
});
Object.assign(I.cs, {
  countryGuide: "Země",
  countryGuideIntro: "Projděte si výdaje, příjmy a dluh států v poměru k HDP.",
  worldMap: "Mapa světa",
  rankingLink: "Žebříček výdajů",
  townGuide: "Obce a kraje",
  townGuideIntro: "Najděte rozpočet obce a zjistěte, za co utrácí.",
  czechTowns: "České obce",
  capitalLink: "Hlavní města",
  regionLink: "České kraje",
  reportGuide: "Reporty a příběhy",
  reportGuideIntro: "Projděte si analýzy školství, zdravotnictví a dalších služeb.",
  healthLink: "Zdravotnictví",
  educationLink: "Školství",
  storiesLink: "Datové příběhy",
  pathPaidIntro: "Komu v Česku stát a obce platí a kdo dostává dotace?",
  invoiceLink: "Platby obcí",
  grantLink: "Dotace a smlouvy",
  flowLink: "Toky peněz v Česku",
  coverageLink: "Pokrytí dat",
  overviewTitle: "Veřejné finance",
  deficitsLink: "Vývoj schodků",
  categoriesLink: "Výdaje podle kategorií",
  macroLink: "Ekonomické ukazatele",
  outcomesLink: "Výkon zdravotních systémů",
});
const keys=["expenditure_pct_gdp","revenue_pct_gdp","balance_pct_gdp","primary_balance_pct_gdp","gross_debt_pct_gdp","real_gdp_growth_pct","unemployment_pct","inflation_pct"];
const flagCodes={CZE:"cz",DEU:"de",DNK:"dk",FIN:"fi",FRA:"fr",GBR:"gb",POL:"pl",SWE:"se",CHE:"ch",UKR:"ua",USA:"us",BRA:"br",ESP:"es",JPN:"jp",NLD:"nl",NOR:"no",GRC:"gr"};
const meta=code=>state.data.countries.find(x=>x.country_code===code),series=code=>state.data.series.find(x=>x.country_code===code);
const flag=(code,extra="")=>`<span class="country-flag-svg ${extra}"><img src="assets/flags/${flagCodes[code]||meta(code)?.iso2?.toLowerCase()}.svg" alt="" loading="lazy"></span>`;
const compareFiscal = () => document.body.dataset.page === "comparison" ? window.PSDCompareFiscal : null;
const value=(code,key,year=state.year)=>compareFiscal()?.hasYear(key,year)
  ? compareFiscal().row(code,key,year)?.value_pct_gdp??null
  : series(code)?.metrics[key]?.values.find(v=>v.year===year)?.value??null;
const fiscal=window.PSDFiscalValues;
const latest=()=>fiscal.latestYear(state.data);
const statusOf=(code,key,year=state.year)=>{const point=series(code)?.metrics[key]?.values.find(v=>v.year===year);return Number.isFinite(point?.value)?point.status:null};
const fiscalStatus = (code,key) => {
  const row = compareFiscal()?.row(code,key,state.year);
  const status = Number.isFinite(row?.value_pct_gdp) ? {imf_estimate:"estimate",source_status_unresolved:"unresolved"}[row.status] : statusOf(code,key);
  const note = fiscal.note(status,state.lang);
  return note ? ` · ${note}` : "";
};
const summary=code=>state.data.summaries.find(x=>x.country_code===code),name=c=>state.lang==="en"?c.name_en:c.name_cs,loc=()=>state.lang==="en"?"en-GB":"cs-CZ";
const fmt=(v,signed=false)=>Number.isFinite(v)?`${signed&&v>0?"+":""}${v.toLocaleString(loc(),{minimumFractionDigits:1,maximumFractionDigits:1})} %`:"—";
const median=a=>{a=a.filter(Number.isFinite).sort((x,y)=>x-y);const m=Math.floor(a.length/2);return a.length%2?a[m]:(a[m-1]+a[m])/2};
const countries=()=>state.data.countries.filter(c=>state.group==="all"||(state.group==="requested"?c.role!=="responsible_benchmark":c.role==="anchor"||c.role==="responsible_benchmark"));
const link=code=>window.PSDCountryRoutes.href(code,state.lang);
function translate(){
  document.documentElement.lang=state.lang;document.querySelectorAll("[data-i18n]").forEach(n=>{if(I[state.lang][n.dataset.i18n])n.textContent=I[state.lang][n.dataset.i18n]});document.querySelectorAll("[data-lang]").forEach(b=>b.classList.toggle("active",b.dataset.lang===state.lang));
  const comparisonPage=document.body.dataset.page==="comparison";
  document.title=comparisonPage?(state.lang==="en"?"Compare public budgets — Public Spending Data":"Srovnání veřejných rozpočtů — Public Spending Data"):(state.lang==="en"?"Public Spending Data — public budgets in context":"Public Spending Data — veřejné rozpočty v souvislostech");
  const countryCount=state.data?.countries?.length||0;
  document.querySelector('meta[name="description"]')?.setAttribute("content",comparisonPage?(state.lang==="en"?`Compare harmonised public-finance indicators since 2005 across ${countryCount} countries.`:`Porovnejte harmonizované ukazatele veřejných financí ${countryCount} zemí od roku 2005.`):(state.lang==="en"?"Compare national finances, inspect municipal budgets and open the original sources.":"Porovnejte finance zemí, projděte rozpočty obcí a otevřete původní zdroje."));
  document.querySelector('meta[property="og:description"]')?.setAttribute("content",state.lang==="en"?"Public budgets in context.":"Veřejné rozpočty v souvislostech.");
  if($("#metric-select")){$("#metric-select").innerHTML=keys.map(k=>`<option value="${k}">${I[state.lang].metricLabels[k]}</option>`).join("");$("#metric-select").value=state.metric}
  if(state.data&&$("#benchmark-country")){$("#benchmark-country").innerHTML=countries().map(c=>`<option value="${c.country_code}">${name(c)}</option>`).join("");$("#benchmark-country").value=state.benchmark}
  // Preserve report parameters, nested paths and section anchors in both languages.
  document.querySelectorAll('.directory a[href*="lang="], .home-deficits-heading a, .home-macro-panel a[href^="methodology.html"]').forEach(anchor=>{
    const url=new URL(anchor.href);
    if(url.origin!==location.origin)return;
    url.searchParams.set("lang",state.lang);
    anchor.setAttribute("href",url.pathname+url.search+url.hash);
  });
  const primary=$("#hero-primary");
  if(primary)primary.href=state.lang==="cs"?`cesky-rozpocet.html?lang=cs`:`comparison.html?lang=en`;
  const searchInput=$("#home-search-input");
  if(searchInput){
    searchInput.placeholder=I[state.lang].homeSearchLabel;
    if(document.activeElement===searchInput && searchInput.value.trim().length>=2)runSearch(searchInput.value);
  }
}
const populationMillions=code=>{const gdp=value(code,"nominal_gdp_usd_bn",latest()),perCapita=value(code,"gdp_per_capita_usd",latest());return Number.isFinite(gdp)&&Number.isFinite(perCapita)&&perCapita>0?gdp*1000/perCapita:null};
// The 19 countries among the G20 members. The other two members, the European Union and the
// African Union, are not countries. Source: https://www.mfa.gov.tr/g-20-en.en.mfa (read 2026-12-26).
const G20=new Set(["ARG","AUS","BRA","CAN","CHN","DEU","FRA","GBR","IDN","IND","ITA","JPN","KOR","MEX","RUS","SAU","TUR","USA","ZAF"]);
const heroGroups={g20:row=>G20.has(row.c.country_code),large:row=>row.population>=5,small:row=>row.population<5,all:()=>true};
function hero(){
  const root=$("#hero-bars");if(!root)return;
  const t=I[state.lang],allRows=state.data.countries.map(c=>({c,v:value(c.country_code,"expenditure_pct_gdp",latest()),status:statusOf(c.country_code,"expenditure_pct_gdp",latest()),population:populationMillions(c.country_code)})).filter(row=>Number.isFinite(row.v)),values=allRows.map(row=>row.v),med=median(values);
  const eligible=allRows.filter(heroGroups[state.heroPopulation]);
  const ranked=eligible.sort((a,b)=>b.v-a.v),topRows=ranked.slice(0,20),extra=state.heroCompare&&!topRows.some(row=>row.c.country_code===state.heroCompare)?allRows.find(row=>row.c.country_code===state.heroCompare):null,rows=extra?[...topRows,{...extra,isExtra:true}]:topRows,max=Math.max(...rows.map(row=>row.v),1);
  const legend=fiscal.legend(rows.map(row=>row.status),state.lang),marked=row=>[fmt(row.v),legend.mark(row.status)].filter(Boolean).join(" ");
  const tabs=[["g20",t.heroG20],["large",t.heroLargeCountries],["small",t.heroSmallCountries],["all",t.heroAllCountries]];
  const compareOptions=allRows.sort((a,b)=>name(a.c).localeCompare(name(b.c),loc())).map(row=>`<option value="${name(row.c)}">${row.c.country_code}</option>`).join("");
  root.innerHTML=`<label class="chart-country-search hero-country-search"><span>${t.addCountry}</span><input id="hero-compare-country" type="search" list="hero-country-options" value="${state.heroCompare?name(meta(state.heroCompare)):""}" placeholder="${t.addCountry}…" autocomplete="off"><datalist id="hero-country-options">${compareOptions}</datalist></label><div class="hero-filter-tabs" role="group" aria-label="${t.heroChart}">${tabs.map(([key,label])=>`<button type="button" data-hero-population="${key}" aria-pressed="${state.heroPopulation===key}">${label}</button>`).join("")}</div><div class="hero-top-list">${rows.map((row,index)=>`<a class="hero-bar ${row.isExtra?"extra-country":""}" href="${link(row.c.country_code)}"><span class="hero-position">${row.isExtra?"+":String(index+1).padStart(2,"0")}</span>${flag(row.c.country_code)}<strong>${name(row.c)}${row.isExtra?`<small>${state.heroPopulation==="g20"?t.heroAdded:t.outsideTop20}</small>`:""}</strong><i><b style="width:${row.v/max*100}%"></b></i><em>${marked(row)}</em></a>`).join("")}</div>`;
  root.querySelectorAll("[data-hero-population]").forEach(button=>button.addEventListener("click",()=>{state.heroPopulation=button.dataset.heroPopulation;hero()}));
  const compareInput=root.querySelector("#hero-compare-country"),setComparedCountry=()=>{const query=compareInput.value.trim().toLocaleLowerCase(loc()),match=allRows.find(row=>name(row.c).toLocaleLowerCase(loc())===query||row.c.country_code.toLowerCase()===query)||allRows.find(row=>window.PSDCountryNames?.isExactly(row.c.country_code,query));if(!query||match){state.heroCompare=match?.c.country_code||"";hero()}};compareInput.addEventListener("change",setComparedCountry);compareInput.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();setComparedCountry()}});
  const period=state.data.period;
  $("#hero-chart-note").textContent=`${[state.heroPopulation==="g20"?t.heroG20Note:t.top20,t.heroScope,legend.text].filter(Boolean).join(" · ")}`;document.querySelectorAll('[data-i18n="heroChartPeriod"]').forEach(node=>node.textContent=t.heroChartPeriod.replace(/^\d{4}/,latest()));$("#country-count").textContent=state.data.countries.length;$("#year-count").textContent=period?.year_count??(Number.isFinite(period?.start_year)&&Number.isFinite(period?.end_year)?period.end_year-period.start_year+1:"—");$("#median-expense").textContent=fmt(med);$("#median-debt").textContent=fmt(median(state.data.countries.map(c=>value(c.country_code,"gross_debt_pct_gdp",2024))));
}
function benchmark(){if(!$("#benchmark-overview"))return;const t=I[state.lang],visible=countries(),metrics=["expenditure_pct_gdp","revenue_pct_gdp","balance_pct_gdp","gross_debt_pct_gdp"],selected=meta(state.benchmark);$("#benchmark-overview").innerHTML=`<header><a class="benchmark-country-link" href="${link(selected.country_code)}">${flag(selected.country_code,"large")}<div><span>${t.benchmarkTitle}</span><strong>${name(selected)} · ${state.year}</strong></div></a><p>${t.benchmarkCopy}${compareFiscal()?.hasYear("expenditure_pct_gdp",state.year)?" · IMF WEO · 2026-10":""}</p></header><div class="benchmark-mini-grid">${metrics.map(key=>{const rows=visible.map(c=>({c,v:value(c.country_code,key)})).filter(x=>Number.isFinite(x.v)).sort((a,b)=>b.v-a.v),vals=rows.map(x=>x.v),v=value(selected.country_code,key),known=Number.isFinite(v),min=Math.min(...vals),max=Math.max(...vals),med=median(vals),span=Math.max(max-min,1),marker=(v-min)/span*100,medianMarker=(med-min)/span*100,position=known?rows.findIndex(x=>x.c.country_code===selected.country_code)+1:0,signed=["balance_pct_gdp"].includes(key);return `<article><div><span>${t.metricLabels[key]}${fiscalStatus(selected.country_code,key)}</span><strong>${fmt(v,signed)}</strong></div><div class="benchmark-track"><i style="left:${medianMarker}%" title="${t.peerMedian}: ${fmt(med,signed)}"></i>${known?`<b style="left:${marker}%"></b>`:""}</div><footer><span>${t.range}: ${fmt(min,signed)}—${fmt(max,signed)}</span><strong>${position?`${t.rank} ${position} ${t.of} ${rows.length}`:"—"}</strong></footer></article>`}).join("")}</div>`}
// A missing value is never a zero: it ranks last instead of mid-table, carries no
// surplus/deficit colour and sorts as an empty cell rather than as "null".
const rankValue=(a,b,key)=>{const x=value(a,key),y=value(b,key);return Number.isFinite(y)-Number.isFinite(x)||y-x};
const balanceClass=v=>Number.isFinite(v)?(v>=0?"positive":"negative"):"";
const sortValue=v=>Number.isFinite(v)?v:"—";
function compare(){if(!$("#compare-table"))return;const signed=["balance_pct_gdp","primary_balance_pct_gdp","real_gdp_growth_pct"].includes(state.metric),list=[...countries()].sort((a,b)=>rankValue(a.country_code,b.country_code,state.metric));$("#compare-table").innerHTML=list.map((c,i)=>{const bal=value(c.country_code,"balance_pct_gdp"),debt=value(c.country_code,"gross_debt_pct_gdp");return `<tr data-href="${link(c.country_code)}"><td>${String(i+1).padStart(2,"0")}</td><td>${flag(c.country_code)}<strong>${name(c)}</strong><small>${I[state.lang][c.role]}</small></td><td><strong>${fmt(value(c.country_code,state.metric),signed)}</strong><small>${I[state.lang].metricLabels[state.metric]} · ${state.year}</small></td><td class="${balanceClass(bal)}" data-sort-value="${sortValue(bal)}">${fmt(bal,true)} · ${state.year}</td><td data-sort-value="${sortValue(debt)}">${fmt(debt)} · ${state.year}</td><td><a href="${link(c.country_code)}">${I[state.lang].detail}</a></td></tr>`}).join("");document.querySelectorAll("#compare-table tr").forEach(r=>r.onclick=e=>{if(e.target.tagName!=="A")location.href=r.dataset.href})}
function architectureTable(){if(!$("#fiscal-architecture-body"))return;const suffix=state.lang==="en"?"en":"cs";$("#fiscal-architecture-body").innerHTML=state.data.countries.map(c=>{const a=c.fiscal_architecture;return `<tr><td>${flag(c.country_code)}<strong>${name(c)}</strong></td><td>${a[`national_budget_label_${suffix}`]}</td><td><span class="scope-status">${I[state.lang].separateBudgets}</span></td><td>${a[`architecture_${suffix}`]}</td><td>${a[`corporation_note_${suffix}`]}</td><td><a href="${link(c.country_code)}">${I[state.lang].detail}</a></td></tr>`}).join("")}
function macroRows(id,rows,formatter){const t=I[state.lang],available=rows.filter(([,v])=>Number.isFinite(v)).sort((a,b)=>b[1]-a[1]),topRows=available.slice(0,20),selected=state.macroCompare[id],extra=selected&&!topRows.some(([code])=>code===selected)?available.find(([code])=>code===selected):null,visible=extra?[...topRows,extra]:topRows,legend=fiscal.legend(visible.map(([,,status])=>status),state.lang),max=Math.max(...visible.map(([,v])=>v),0),options=available.slice().sort((a,b)=>name(meta(a[0])).localeCompare(name(meta(b[0])),loc())).map(([code])=>`<option value="${name(meta(code))}">${code}</option>`).join("");$("#"+id).innerHTML=`<label class="chart-country-search macro-country-picker"><span>${t.addCountry}</span><input type="search" list="${id}-country-options" value="${selected?name(meta(selected)):""}" placeholder="${t.addCountry}…" autocomplete="off"><datalist id="${id}-country-options">${options}</datalist></label><div class="macro-top-list">${visible.map((row,index)=>{const [code,v,status]=row,isExtra=row===extra;return `<a class="macro-row ${isExtra?"extra-country":""}" style="grid-template-columns:20px 36px minmax(40px,1fr) 80px" href="${link(code)}" aria-label="${I[state.lang].openProfile}: ${name(meta(code))}"><span>${isExtra?"+":String(index+1).padStart(2,"0")}</span>${flag(code)}<i><b style="width:${max>0?Math.max(1,v/max*100):0}%"></b></i><strong>${[formatter(v),legend.mark(status)].filter(Boolean).join(" ")}</strong></a>`}).join("")}</div>${legend.text?`<small class="value-legend" style="display:block;margin-top:10px">${legend.text}</small>`:""}`;const input=$("#"+id).querySelector("input"),apply=()=>{const query=input.value.trim().toLocaleLowerCase(loc()),match=available.find(([code])=>name(meta(code)).toLocaleLowerCase(loc())===query||code.toLowerCase()===query);if(!query||match){state.macroCompare[id]=match?.[0]||"";macro()}};input.addEventListener("change",apply);input.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();apply()}})}
function macro(){if(!$("#home-gdp-chart"))return;const rate=fiscal.usdPerEur(state.fx,state.data,state.year),rateSource=fiscal.rateSource(state.fx,[state.year],state.lang);document.querySelectorAll('[data-i18n="gdpPcCopy"]').forEach(node=>node.textContent=I[state.lang].gdpPcCopy.replace("ECB",rateSource));document.querySelectorAll('.home-macro-panel a[href*="ecb.europa.eu"]').forEach(link=>link.hidden=rateSource!=="ECB");const span=$("#surplus-period");if(span)span.textContent=`${state.data.period.start_year}–${String(latest()).slice(2)}`;const perCapitaEur=code=>{const usd=value(code,"gdp_per_capita_usd");return Number.isFinite(usd)&&Number.isFinite(rate)?usd/rate:null};const surplus=code=>{const share=summary(code)?.surplus_year_share;return Number.isFinite(share)?share*100:null};macroRows("home-gdp-chart",state.data.countries.map(c=>[c.country_code,perCapitaEur(c.country_code),statusOf(c.country_code,"gdp_per_capita_usd")]),v=>new Intl.NumberFormat(loc(),{style:"currency",currency:"EUR",maximumFractionDigits:0,notation:"compact"}).format(v));macroRows("home-debt-chart",state.data.countries.map(c=>[c.country_code,value(c.country_code,"gross_debt_pct_gdp"),statusOf(c.country_code,"gross_debt_pct_gdp")]),v=>fmt(v));macroRows("home-ppp-chart",state.data.countries.map(c=>[c.country_code,value(c.country_code,"gdp_per_capita_ppp"),statusOf(c.country_code,"gdp_per_capita_ppp")]),v=>`${Math.round(v/1000)}k`);macroRows("home-surplus-chart",state.data.countries.map(c=>[c.country_code,surplus(c.country_code)]),v=>`${Math.round(v)} %`)}
function cards(){if(!$("#country-cards"))return;const t=I[state.lang],top=state.data.countries.map(c=>({c,v:populationMillions(c.country_code)})).filter(row=>Number.isFinite(row.v)).sort((a,b)=>b.v-a.v).slice(0,20);const legendKeys=["balance_pct_gdp","gross_debt_pct_gdp","unemployment_pct","real_gdp_growth_pct"];const legend=fiscal.legend(top.flatMap(({c})=>legendKeys.map(key=>statusOf(c.country_code,key,latest()))),state.lang);$("#country-cards").innerHTML=top.map(({c})=>{const bal=value(c.country_code,"balance_pct_gdp",latest()),show=(key,signed)=>[fmt(value(c.country_code,key,latest()),signed),legend.mark(statusOf(c.country_code,key,latest()))].filter(Boolean).join(" ");return `<a class="country-card-link" href="${link(c.country_code)}"><div>${flag(c.country_code,"large")}<small>${I[state.lang][c.role]||t.global_macro_profile}</small></div><h3>${name(c)}</h3><dl><div><dt>${I[state.lang].balance}</dt><dd class="${balanceClass(bal)}">${show("balance_pct_gdp",true)}</dd></div><div><dt>${I[state.lang].debt}</dt><dd>${show("gross_debt_pct_gdp")}</dd></div><div><dt>${I[state.lang].unemployment}</dt><dd>${show("unemployment_pct")}</dd></div><div><dt>${I[state.lang].growth}</dt><dd>${show("real_gdp_growth_pct",true)}</dd></div></dl><small class="country-card-year">${latest()} · IMF WEO</small><b>${I[state.lang].openProfile} ↗</b></a>`}).join("")+`<a class="country-card-link country-card-more" href="comparison.html?lang=${state.lang}"><span>${t.top20}</span><h3>${t.allCountriesCta}</h3><b>↗</b></a>${legend.text?`<small style="grid-column:1/-1;margin-top:6px">${legend.text}</small>`:""}`}
// Everything below the translation layer needs the dataset; translate() alone does not.
function render(){translate();if(!state.data)return;const coverage=$("#comparison-coverage-count");if(coverage){const period=state.data.period;coverage.textContent=`${state.data.countries.length} × ${period.year_count}`}hero();benchmark();compare();architectureTable();macro();deficits();cards()}
function bindLanguage(){document.querySelectorAll("[data-lang]").forEach(b=>b.onclick=()=>{state.lang=b.dataset.lang;if(window.PSDLanguage)window.PSDLanguage.set(state.lang,{persist:true});else{document.documentElement.lang=state.lang;localStorage.setItem("psd-lang",state.lang);dispatchEvent(new CustomEvent("psdlanguagechange",{detail:{lang:state.lang}}))}history.replaceState(null,"",`?lang=${state.lang}`);render()})}
/* ---------- A1 — the homepage charts as addressable objects ----------
   Every chart here is registered with a permanent slug and inherits the affordance rail
   (table, CSV, cite, source drawer) from psd-chart.js. rows() is an accessor rather than a
   reference to an artifact shape, so when the fact store lands what sits behind it changes
   and nothing in the rail moves. Drawer content is series-level provenance read from the
   artifact itself, which is the interim path recorded in CHART_SYSTEM.md. */
/* ---------- Deficit years: one cell is one government ----------
   Counts come from the IMF balance series already loaded for the homepage. A year shows
   every state in the universe: governments without a reported balance stay visible as
   empty cells instead of being dropped, so the denominator is never silently smaller. */
// Five years picked for what happened in them, and the latest one.
const deficitYears=()=>[2007,2009,2018,2020,2022,latest()];
function deficitCounts(){
  const data=state.data;if(!data)return[];
  const total=data.countries.length,byYear=new Map();
  fiscal.years(data).forEach(y=>byYear.set(y,{year:y,surplus:0,deficit:0,deep:0,n:0,open:0}));
  data.series.forEach(entry=>(entry.metrics?.balance_pct_gdp?.values||[]).forEach(point=>{const row=byYear.get(point.year),v=point.value;if(!row||!Number.isFinite(v))return;row.n++;if(point.status!=="actual")row.open++;if(v>=0)row.surplus++;else if(v<-5)row.deep++;else row.deficit++;}));
  return [...byYear.values()].map(row=>({...row,missing:total-row.n,deficits:row.deficit+row.deep}));
}
function deficitTags(rows){
  const t=I[state.lang],by=new Map(rows.map(r=>[r.year,r])),min=list=>Math.min(...list.map(r=>r.deficits));
  const tags={2009:t.deficitTagCrisis,2020:t.deficitTagPandemic,2022:t.deficitTagRebound,[latest()]:t.deficitTagLatest};
  // Superlatives are checked against the data rather than asserted.
  if(by.get(2007)&&by.get(2007).deficits===min(rows))tags[2007]=t.deficitTagFewest;
  const tens=rows.filter(r=>r.year>=2010&&r.year<=2019);
  if(by.get(2018)&&tens.length&&by.get(2018).deficits===min(tens))tags[2018]=t.deficitTagLow2010s;
  return tags;
}
function deficits(){
  const host=$("#home-deficit-years");if(!host||!state.data)return;
  const t=I[state.lang],rows=deficitCounts(),fmt=v=>new Intl.NumberFormat(state.lang==="en"?"en-GB":"cs-CZ").format(v),fill=(s,map)=>s.replace(/\{(\w+)\}/g,(m,k)=>map[k]??m);
  const tags=deficitTags(rows),crisis=new Set([2009,2020]);
  host.innerHTML=deficitYears().map(year=>rows.find(r=>r.year===year)).filter(Boolean).map(r=>{
    const cells="<i class=\"is-missing\"></i>".repeat(r.missing)+"<i class=\"is-deep\"></i>".repeat(r.deep)+"<i class=\"is-deficit\"></i>".repeat(r.deficit)+"<i class=\"is-surplus\"></i>".repeat(r.surplus);
    const label=fill(t.deficitAria,{year:r.year,deficits:fmt(r.deficits),n:fmt(r.n),deep:fmt(r.deep),surplus:fmt(r.surplus)});
    return `<figure class="home-deficit-year${crisis.has(r.year)?" is-crisis":""}"><figcaption>${tags[r.year]||""}</figcaption><div class="home-deficit-grid" role="img" tabindex="0" aria-label="${label}" title="${label}">${cells}</div><span class="home-deficit-label">${r.year}</span><strong>${fmt(r.deficits)}</strong><small>${fill(t.deficitInDeficit,{n:fmt(r.n)})}</small></figure>`;
  }).join("");
  const all=rows.reduce((a,r)=>({d:a.d+r.deficits,n:a.n+r.n}),{d:0,n:0}),share=all.n?all.d/all.n:0;
  const pct=new Intl.NumberFormat(state.lang==="en"?"en-GB":"cs-CZ",{style:"percent",minimumFractionDigits:1,maximumFractionDigits:1}).format(share);
  const title=$("#home-deficits-title");
  // "Three in four" is only printed while the data still rounds to three quarters.
  if(title)title.textContent=share>=0.7&&share<0.8?t.deficitTitle:fill(t.deficitTitleShare,{share:new Intl.NumberFormat(state.lang==="en"?"en-GB":"cs-CZ",{style:"percent",maximumFractionDigits:0}).format(share)});
  const note=$("#home-deficit-note");if(note)note.textContent=fill(t.deficitNote,{from:rows[0].year,to:rows.at(-1).year,open:fmt(rows.at(-1).open),deficits:fmt(all.d),total:fmt(all.n),share:pct});
}
function chartUnitLabel(unit){const en=state.lang==="en";return unit==="pct_gdp"?(en?"% of GDP":"% HDP"):unit==="eur"?"EUR":unit==="ppp"?(en?"international $":"mezinárodní $"):"%"}
function chartSource(metricCode){
  const src=state.data?.source||{},scope=state.data?.scope||{},en=state.lang==="en";
  const metric=(state.data?.metrics||[]).find(m=>m.metric_code===metricCode);
  return {
    name:src.provider||null,
    url:src.download_page||src.url||null,
    table:metric?.imf_indicator||null,
    edition:src.dataset||null,
    extracted:(state.data?.generated_at||"").slice(0,10)||null,
    definition:metric?(en?metric.label_en||metric.label_cs:metric.label_cs):null,
    excludes:scope.institutional_sector==="general_government"?(en?"Central and local government plus social security funds. Market public corporations stay outside.":"Ústřední a místní vláda a fondy sociálního zabezpečení. Tržní veřejné korporace zůstávají mimo."):null,
    caveat:scope.accounting_note||null,
  };
}
function chartRows(compute,status=()=>null){
  return()=>{
    if(!state.data)return[];
    return state.data.countries
      .map(c=>({code:c.country_code,country:name(c),value:compute(c.country_code),note:fiscal.note(status(c.country_code),state.lang)}))
      .filter(row=>Number.isFinite(row.value))
      .sort((a,b)=>b.value-a.value)
      .map(row=>({...row,value:Math.round(row.value*100)/100}));
  };
}
function registerHomeCharts(){
  if(!window.PSDChart||registerHomeCharts.done)return;
  const en=state.lang==="en",rate=()=>fiscal.usdPerEur(state.fx,state.data,state.year);
  const cols=unit=>[
    {key:"code",label:"ISO"},
    {key:"country",label:en?"Country":"Země"},
    {key:"value",label:chartUnitLabel(unit),numeric:true},
    ...(unit==="pct"?[]:[{key:"note",label:en?"Note":"Poznámka"}]),
  ];
  const charts=[
    ["home-government-expenditure-gdp","expenditure_pct_gdp","pct_gdp",code=>value(code,"expenditure_pct_gdp",latest())],
    ["home-gdp-per-capita","gdp_per_capita_usd","eur",code=>{const usd=value(code,"gdp_per_capita_usd"),r=rate();return Number.isFinite(usd)&&Number.isFinite(r)?usd/r:null}],
    ["home-gross-debt-gdp","gross_debt_pct_gdp","pct_gdp",code=>value(code,"gross_debt_pct_gdp")],
    ["home-gdp-per-capita-ppp","gdp_per_capita_ppp","ppp",code=>value(code,"gdp_per_capita_ppp")],
    ["home-surplus-frequency",null,"pct",code=>{const share=summary(code)?.surplus_year_share;return Number.isFinite(share)?share*100:null}],
  ];
  charts.forEach(([slug,metricCode,unit,compute])=>{
    const host=document.querySelector(`[data-psd-chart="${slug}"]`);
    if(!host)return;
    window.PSDChart.register({
      slug,el:host,
      title:()=>host.querySelector("h3,.visual-head span")?.textContent?.trim()||slug,
      unit:chartUnitLabel(unit),
      columns:cols(unit),
      rows:chartRows(compute,metricCode?code=>statusOf(code,metricCode):undefined),
      source:chartSource(metricCode),
    });
  });
  const deficitHost=document.querySelector('[data-psd-chart="home-deficit-years"]');
  if(deficitHost)window.PSDChart.register({
    slug:"home-deficit-years",el:deficitHost,
    title:()=>$("#home-deficits-title")?.textContent?.trim()||"home-deficit-years",
    unit:state.lang==="en"?"governments":"vlády",
    columns:(()=>{const t=I[state.lang];return[{key:"year",label:t.deficitYear},{key:"n",label:t.deficitWithData,numeric:true},{key:"surplus",label:t.deficitColSurplus,numeric:true},{key:"deficit",label:t.deficitColDeficit,numeric:true},{key:"deep",label:t.deficitColDeep,numeric:true},{key:"missing",label:t.deficitColMissing,numeric:true}]})(),
    rows:()=>deficitCounts().map(r=>({year:r.year,n:r.n,surplus:r.surplus,deficit:r.deficit,deep:r.deep,missing:r.missing})),
    source:chartSource("balance_pct_gdp"),
  });
  registerHomeCharts.done=true;
}
function init(){const year=$("#year-select"),metric=$("#metric-select"),group=$("#group-select"),benchmarkCountry=$("#benchmark-country");if(year){const selected=year.value;for(const y of fiscal.years(state.data).reverse())if(!Array.from(year.options).some(option=>option.value===String(y)))year.add(new Option(String(y),String(y)));if(selected)year.value=selected;state.year=Number(year.value);year.onchange=e=>{state.year=+e.target.value;benchmark();compare();macro()}}if(metric)metric.onchange=e=>{state.metric=e.target.value;compare()};if(group)group.onchange=e=>{state.group=e.target.value;if(!countries().some(c=>c.country_code===state.benchmark))state.benchmark=countries()[0].country_code;benchmarkCountry.innerHTML=countries().map(c=>`<option value="${c.country_code}">${name(c)}</option>`).join("");benchmarkCountry.value=state.benchmark;benchmark();compare()};if(benchmarkCountry)benchmarkCountry.onchange=e=>{state.benchmark=e.target.value;benchmark()};render();registerHomeCharts()}
// language-bootstrap.js keeps the page at visibility:hidden for an English visitor until a
// translator marks the toggle active. Bind and translate before the request goes out, so a
// slow or failed fetch can never blank the page and the toggle works without any data.
const searchState={reports:null,request:0,selected:-1};
function searchPlaces(){
  const lang=state.lang,cs=lang!=="en";
  return [
    {kind:cs?"Česko":"Czechia",title:cs?"Český státní rozpočet":"Czech state budget",href:`cesky-rozpocet.html?lang=${lang}`,hay:"cesky rozpocet czech state budget statni"},
    {kind:cs?"Platby":"Payments",title:cs?"Kdo peníze dostal":"Who was paid",href:`czech-sources.html?lang=${lang}`,hay:"dotace smlouvy grants contracts payments cityvizor kdo penize"},
    {kind:"CityVizor",title:cs?"Platby obcí ve CityVizoru":"Municipal payments in CityVizor",href:`cityvizor/?lang=${lang}`,hay:"cityvizor faktury invoices payments"},
    {kind:cs?"Obce":"Municipalities",title:cs?"Adresář obcí":"Municipality directory",href:`municipalities/?lang=${lang}`,hay:"obce municipality cities towns"},
    {kind:cs?"Srovnání":"Compare",title:cs?"Srovnání zemí":"Compare countries",href:`comparison.html?lang=${lang}`,hay:"compare comparison srovnani countries zeme"},
    {kind:cs?"Pokrytí":"Coverage",title:cs?"Pokrytí a metodika":"Coverage and method",href:`methodology.html?lang=${lang}`,hay:"coverage methodology pokryti method sources"},
  ];
}
function withLang(href){return `${href}${href.includes("?")?"&":"?"}lang=${state.lang}`;}
function searchHref(item){
  const lang=state.lang;
  if(item.url)return withLang(item.url.startsWith("/")?item.url:new URL(item.url,location.origin).pathname);
  if(item.country==="CZE"&&/^\d{8}$/.test(String(item.code||"")))return `municipal-budget.html?ico=${item.code}&lang=${lang}`;
  if(item.country==="DEU"&&item.code)return `municipalities/germany/profile/?code=${encodeURIComponent(item.code)}&lang=${lang}`;
  return "";
}
function renderSearchResults(groups){
  const box=$("#home-search-results"),t=I[state.lang];
  if(!box)return;
  const flat=groups.flatMap(group=>group.items.map(item=>({...item,kind:group.kind})));
  // A slower municipal lookup appends results after local matches. Keep the keyboard choice.
  searchState.selected=flat.length?Math.max(0,Math.min(searchState.selected,flat.length-1)):-1;
  const input=$("#home-search-input");
  input.setAttribute("aria-expanded","true");
  input.removeAttribute("aria-activedescendant");
  if(!flat.length){box.hidden=false;box.innerHTML=`<p>${t.searchEmpty}</p>`;return;}
  box.hidden=false;
  input.setAttribute("aria-activedescendant",`home-option-${searchState.selected}`);
  box.innerHTML=flat.map((item,index)=>`<a id="home-option-${index}" role="option" href="${item.href}" aria-selected="${index===searchState.selected}"><small>${item.kind}</small><strong>${item.title}</strong></a>`).join("");
}
async function runSearch(query){
  const t=I[state.lang];
  const needle=query.trim().toLocaleLowerCase(loc());
  if(needle.length<2)return;
  const request=++searchState.request;
  const countries=(state.data?.countries||[]).filter(country=>`${name(country)} ${country.country_code}`.toLocaleLowerCase(loc()).includes(needle)||window.PSDCountryNames?.matches(country.country_code,needle)).slice(0,3).map(country=>({title:name(country),href:link(country.country_code)}));
  if(!searchState.reports){
    try{const response=await fetch("deep-dives/reports.json");const payload=response.ok?await response.json():{reports:[]};searchState.reports=(payload.reports||[]).filter(report=>report.listing!=="hidden"&&report.title);}
    catch{searchState.reports=[];}
  }
  if(request!==searchState.request)return;
  const reports=searchState.reports.filter(report=>{const title=report.title[state.lang]||report.title.en||"",card=report.card?.[state.lang]||report.card?.en||"";return `${title} ${card} ${report.slug}`.toLocaleLowerCase(loc()).includes(needle);}).slice(0,3).map(report=>({title:report.title[state.lang]||report.title.en,href:withLang(`deep-dives/${report.href}`)}));
  const places=searchPlaces().filter(place=>`${place.title} ${place.hay}`.toLocaleLowerCase(loc()).includes(needle)).slice(0,2);
  const local=[
    {kind:t.searchCountry,items:countries},
    {kind:t.searchReport,items:reports},
    {kind:t.searchPlace,items:places},
  ].filter(group=>group.items.length);
  if(local.length)renderSearchResults(local);
  let municipalities=[];
  try{
    const response=await fetch(`/api/v1/municipalities?q=${encodeURIComponent(query.trim())}&limit=4`);
    if(response.ok){const payload=await response.json();const municipalQuery={prague:"Praha",pilsen:"Plzeň",plzen:"Plzeň"}[needle]||query.trim();if(municipalQuery!==query.trim()){const alias=await fetch(`/api/v1/municipalities?q=${encodeURIComponent(municipalQuery)}&limit=4`);if(alias.ok){const extra=await alias.json();payload.data=[...(extra.data||[]),...(payload.data||[])];}}municipalities=(payload.data||[]).map(item=>({title:item.name,href:searchHref(item)})).filter(item=>item.href).slice(0,4);}
  }catch{/* countries and reports stay visible */ }
  if(request!==searchState.request)return;
  renderSearchResults(municipalities.length?[...local,{kind:t.searchMunicipality,items:municipalities}]:local);
}
function bindSearch(){
  const form=$("#home-search"),input=$("#home-search-input");
  if(!form||!input||form.dataset.bound)return;
  form.dataset.bound="true";
  const box=$("#home-search-results");
  let timer=0;
  function dismiss(){
    clearTimeout(timer);
    searchState.request++;
    searchState.selected=-1;
    box.hidden=true;
    box.replaceChildren();
    input.setAttribute("aria-expanded","false");
    input.removeAttribute("aria-activedescendant");
  }
  form.addEventListener("submit",event=>{
    event.preventDefault();
    const chosen=form.querySelector("[aria-selected='true']");
    if(chosen)location.href=chosen.href;
  });
  input.addEventListener("focus",()=>{if(input.value.trim().length>=2)runSearch(input.value);});
  input.addEventListener("input",()=>{
    dismiss();
    if(input.value.trim().length>=2)timer=setTimeout(()=>runSearch(input.value),180);
  });
  input.addEventListener("keydown",event=>{
    const options=[...form.querySelectorAll("[role='option']")];
    if(event.key==="Escape"){dismiss();return;}
    if(!options.length||(event.key!=="ArrowDown"&&event.key!=="ArrowUp"))return;
    event.preventDefault();
    searchState.selected=event.key==="ArrowDown"?Math.min(options.length-1,searchState.selected+1):Math.max(0,searchState.selected-1);
    options.forEach((option,index)=>option.setAttribute("aria-selected",index===searchState.selected));
    input.setAttribute("aria-activedescendant",options[searchState.selected].id);
    options[searchState.selected]?.scrollIntoView({block:"nearest"});
  });
  form.addEventListener("focusout",event=>{if(!form.contains(event.relatedTarget))dismiss();});
  document.addEventListener("click",event=>{if(!form.contains(event.target)&&document.activeElement!==input)dismiss();});
}
bindLanguage();render();bindSearch();
// The slim slice carries the ten metrics these pages plot; the full twenty-year, fifteen-metric
// payload stays with the country profile that actually reads it.
Promise.all(["data/countries/profiles/sovereign-benchmark-slim.v2.json","data/fx-eur-annual.v1.json"].map(url=>window.PSDData?PSDData.loadJson(url):fetch(url).then(r=>r.json()))).then(([data,fx])=>{window.PSDCountryNames?.apply(data.countries);state.data=data;state.fx=fx;state.year=latest();init()}).catch(error=>{console.error(error);document.body.classList.add("data-error")});
