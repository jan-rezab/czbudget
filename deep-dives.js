(() => {
  const params=new URLSearchParams(location.search);
  const requestedLanguage=params.get("lang");
  const lang=["cs","en"].includes(requestedLanguage)?requestedLanguage:(document.documentElement.lang==="en"?"en":"cs");
  document.documentElement.lang=lang;
  const countries=[
    ["CZE","Česko","Czechia"],["DEU","Německo","Germany"],["DNK","Dánsko","Denmark"],
    ["FIN","Finsko","Finland"],["FRA","Francie","France"],["GBR","Spojené království","United Kingdom"],["POL","Polsko","Poland"],
    ["SWE","Švédsko","Sweden"],["CHE","Švýcarsko","Switzerland"],["UKR","Ukrajina","Ukraine"],
    ["USA","Spojené státy","United States"],["BRA","Brazílie","Brazil"],["ESP","Španělsko","Spain"],
    ["JPN","Japonsko","Japan"],["NLD","Nizozemsko","Netherlands"],["NOR","Norsko","Norway"],["GRC","Řecko","Greece"],
    ["ALB","Albánie","Albania"],["BEL","Belgie","Belgium"],["BGR","Bulharsko","Bulgaria"],["CAN","Kanada","Canada"],
    ["CHN","Čína","China"],["EST","Estonsko","Estonia"],["HRV","Chorvatsko","Croatia"],["HUN","Maďarsko","Hungary"],
    ["ISL","Island","Iceland"],["ITA","Itálie","Italy"],["LTU","Litva","Lithuania"],["LUX","Lucembursko","Luxembourg"],
    ["LVA","Lotyšsko","Latvia"],["MKD","Severní Makedonie","North Macedonia"],["MNE","Černá Hora","Montenegro"],
    ["PRT","Portugalsko","Portugal"],["ROU","Rumunsko","Romania"],["RUS","Rusko","Russia"],["SVK","Slovensko","Slovakia"],
    ["SVN","Slovinsko","Slovenia"],["TUR","Turecko","Türkiye"]
  ];
  const copy={
    cs:{
      indexEyebrow:"Hloubkové profily / napříč zeměmi",indexTitle:"Rozpočty podle témat",indexIntro:"Každý report sleduje jedno téma napříč zeměmi: kolik se vydává, co za to je a odkud čísla pocházejí. Filtr země funguje ve všech reportech stejně.",available:"Dostupné nyní",transport:"Doprava",transportCopy:"Výdaje, délka silniční a dálniční sítě, desetiletý vývoj a čistá meziroční změna.",open:"Otevřít profil",next:"Další profil",health:"Zdraví",healthCopy:"Financování, zdroje plateb, poskytovatelé, lůžka a kapacita systému.",preparing:"Připravujeme",contract:"Společná struktura",contractTitle:"Co v každém reportu najdete",contractCopy:"Výdaje země, kapacitu a výsledky systému, vývoj v čase a srovnání se stejnou skupinou zemí. Pořadí sekcí je ve všech reportech stejné.",topic:"Téma",country:"Vybraná země",history:"Historie",comparison:"Srovnání",method:"Metodika",transportEyebrow:"Report / Doprava",transportTitle:"Výdaje na dopravu a dopravní síť",transportIntro:"Vyberte zemi. Celý profil se přepočítá, zatímco srovnávací tabulka zachová všech deset zemí.",healthEyebrow:"Report / Zdraví",healthTitle:"Financování a kapacita zdravotnictví",healthIntro:"Devět zemí sdílí harmonizovaný profil financování, poskytovatelů a lůžek. Srovnání veřejných výdajů zachovává všech deset zemí.",selectCountry:"Filtrovat podle země",countryProfile:"Otevřít celý profil země",overview:"Přehled",analysis:"Analýza",spending:"Výdaje",system:"Tok systému",benchmark:"Benchmark",allCountries:"10 zemí",healthCountries:"9 zemí",sources:"Zdroje"
    },
    en:{
      indexEyebrow:"Deep dives / across countries",indexTitle:"Budgets by topic",indexIntro:"Each report follows one topic across countries: what is spent, what it buys and where the figures come from. The country filter works the same way in every report.",available:"Available now",transport:"Transportation",transportCopy:"Spending, road and motorway scale, ten-year history and annual net change.",open:"Open deep dive",next:"Next deep dive",health:"Health",healthCopy:"Funding, financing sources, providers, beds and system capacity.",preparing:"In preparation",contract:"Shared structure",contractTitle:"What every report covers",contractCopy:"Country spending, system capacity and outcomes, change over time, and a comparison against the same group of countries, in the same order in every report.",topic:"Topic",country:"Selected country",history:"History",comparison:"Comparison",method:"Method",transportEyebrow:"Report / Transportation",transportTitle:"Transport spending and the road network",transportIntro:"Choose a country. The entire profile updates while the comparison table keeps all ten countries visible.",healthEyebrow:"Report / Health",healthTitle:"Health-care funding and capacity",healthIntro:"Nine countries share a harmonised profile of financing, providers and beds. The public-spending comparison retains all ten countries.",selectCountry:"Filter by country",countryProfile:"Open full country profile",overview:"Overview",analysis:"Analysis",spending:"Spending",system:"System flow",benchmark:"Benchmark",allCountries:"10 countries",healthCountries:"9 countries",sources:"Sources"
    }
  };
  Object.assign(copy.cs,{transportCopy:"Rozsah sítě, údržba, využití a vykázaná změna — s účetní skladbou výdajů až jako vysvětlující vrstvou.",transportTitle:"Co veřejné peníze v dopravě udržují a budují",transportIntro:"Kilometry silnic a železnic, jejich údržba, využití a změna sítě — teprve potom účetní členění výdajů.",budget:"Účetní členění",answers:"Co peníze zajišťují",upkeep:"Síť a údržba",insights:"Insighty",performance:"Výkon",healthCopy:"Výdaje, pracovní síla, využití nemocnic a zdravotní výsledky.",healthIntro:"Kolik země vydávají na zdravotnictví, kolik mají lékařů, sester a lůžek a jaké mají výsledky."});
  Object.assign(copy.en,{transportCopy:"Network extent, upkeep, use and reported change—with the accounting split kept as an explanatory layer.",transportTitle:"What public transport money maintains and builds",transportIntro:"Road and rail kilometres, upkeep, use and network change first—then the accounting breakdown of spending.",budget:"Accounting split",answers:"What the money supports",upkeep:"Network & upkeep",insights:"Insights",performance:"Performance",healthCopy:"Spending, workforce, hospital use and health outcomes.",healthIntro:"What countries spend on health, how many doctors, nurses and beds they have, and what the outcomes are."});
  Object.assign(copy.cs,{ageing:"Stárnutí populace",ageingCopy:"Vyplácené důchody, mezinárodní srovnání příjmů seniorů a oficiální populační projekce.",ageingEyebrow:"Report / Stárnutí",ageingTitle:"Stárnutí populace",ageingIntro:"Vyplácené důchody a příjmy seniorů dnes, oficiální populační projekce do budoucna. Náklady ani daně nepředpovídáme.",projectionStats:"Projekce",calculator:"Kalkulačka"});
  Object.assign(copy.en,{ageing:"Population ageing",ageingCopy:"Observed pensions, international comparisons of older people’s income and official population projections.",ageingEyebrow:"Report / Ageing",ageingTitle:"Population ageing",ageingIntro:"Pension payments and older people’s income today, official population projections for the future. We do not forecast costs or taxes.",projectionStats:"Projection",calculator:"Calculator"});
  Object.assign(copy.cs,{migration:"Evropská migrace",migrationCopy:"Migrační toky a rozhodnutí o ochraně ve 33 evropských zemích.",indexCoverage:"až 33 zemí"});
  Object.assign(copy.en,{migration:"European migration",migrationCopy:"Migration flows and protection decisions across 33 European countries.",indexCoverage:"up to 33 countries"});
  Object.assign(copy.cs,{pensionToday:"Důchody dnes",pensionBenchmark:"Důchodový benchmark",taxBurden:"Daňové zatížení",taxBurdenCopy:"Zdanění práce, firem a uhlíku a daňová pravomoc obcí podle definic OECD.",redistribution:"Přerozdělení a výsledky",redistributionCopy:"Nerovnost před transfery a po nich, sociální výdaje a důchody."});
  Object.assign(copy.en,{pensionToday:"Pensions today",pensionBenchmark:"Pension benchmark",taxBurden:"Tax burden",taxBurdenCopy:"Taxes on labour, business and carbon, plus municipal taxing power, under OECD definitions.",redistribution:"Redistribution and outcomes",redistributionCopy:"Inequality before and after transfers, social spending and pensions."});
  Object.assign(copy.cs,{money:"Kam šly peníze?",moneyCopy:"Peněžní zásoba, kupní síla a zásahy ČNB a Fedu ve dvou samostatných národních reportech."});
  Object.assign(copy.en,{money:"Where did the money go?",moneyCopy:"Money supply, purchasing power and CNB and Fed interventions in two separate national reports."});
  Object.assign(copy.cs,{czechBudget:"Český státní rozpočet",budgetPlanner:"Plánovač rozpočtu 2027",budgetPlannerCopy:"Projděte návrh podle funkcí, změňte výdaje nebo příjmy a sledujte dopad na schodek."});
  Object.assign(copy.en,{czechBudget:"Czech state budget",budgetPlanner:"2027 budget planner",budgetPlannerCopy:"Explore the proposal by function, change expenditure or revenue and see the effect on the deficit."});
  Object.assign(copy.cs,{special:"Datový speciál",municipalSpecials:"Městské příběhy",municipalSpecialsCopy:"Jednorázové pohledy, které jdou hlouběji než standardní profil města.",plzenContracts:"Plzeň: smlouvy a skutečné platby",plzenContractsCopy:"Od podpisu a zveřejnění smlouvy až ke skutečně uhrazeným částkám investičních akcí po fiskálních letech."});
  Object.assign(copy.en,{special:"Data special",municipalSpecials:"City stories",municipalSpecialsCopy:"Focused views that go deeper than the standard city profile.",plzenContracts:"Plzeň: contracts and actual payments",plzenContractsCopy:"From contract signature and publication to actual investment-project cash payments by fiscal year."});
  Object.assign(copy.cs,{scenarioModels:"Scénářové modely",digitalSpillover:"Kdo si ponechá digitální ekonomiku?",digitalSpilloverCopy:"Deset ekonomik pod stejnými předpoklady: modelovaný únik, domácí reinvestice a citlivost bez falešné přesnosti."});
  Object.assign(copy.en,{scenarioModels:"Scenario models",digitalSpillover:"Who keeps the digital economy?",digitalSpilloverCopy:"Ten economies under the same assumptions: modelled leakage, domestic reinvestment and sensitivity without false precision."});
  Object.assign(copy.cs,{education:"Školství",educationCopy:"Celý tok od ministerstva přes kraje a obce až k typům škol, bez dvojího započtení transferů.",indexCoverage:"až 48 zemí"});
  Object.assign(copy.en,{education:"Education",educationCopy:"The full flow from ministry through regions and municipalities to school types, without double-counting transfers.",indexCoverage:"up to 48 countries"});
  Object.assign(copy.cs,{indexEyebrow:"Reporty napříč zeměmi",open:"Otevřít report",next:"Další report",contractTitle:"Co v každém reportu najdete"});
  Object.assign(copy.en,{indexEyebrow:"Reports across countries",open:"Open report",next:"Next report",contractTitle:"What every report covers"});
  Object.assign(copy.cs,{publicSector:"Český veřejný sektor",publicEmployment:"Veřejná zaměstnanost",publicEmploymentCopy:"Úplná institucionální hranice, desetiletá řada a oddělené zdrojové vrstvy bez dvojího započtení."});
  Object.assign(copy.en,{publicSector:"Czech public sector",publicEmployment:"Public employment",publicEmploymentCopy:"The complete institutional boundary, a ten-year series and source layers kept separate to prevent double counting."});
/* BEGIN GENERATED REPORT COPY */
  Object.assign(copy.cs,{indexEyebrow:"Reporty",indexTitle:"Rozpočty podle témat",indexIntro:"Odkud přicházejí. Kam směřují. Co přinášejí. Prozkoumejte data za veřejnými rozpočty — od srovnání zemí až po detail jednoho města.",open:"Otevřít report",contract:"Společná struktura",contractTitle:"Co v každém srovnání zemí najdete",contractCopy:"Výdaje země, kapacitu a výsledky systému, vývoj v čase a srovnání se stejnou skupinou zemí. Pořadí sekcí je ve všech reportech stejné. Regionální reporty tento kontrakt nesdílejí, protože jdou do detailu jednoho rozpočtu.",topic:"Téma",country:"Vybraná země",history:"Historie",comparison:"Srovnání",method:"Metodika",heroNote:"Srovnání zemí sdílejí jednu strukturu. Regionální reporty jdou hlouběji do jednoho rozpočtu.",browseReports:"Prozkoumat reporty",featuredReport:"Začněte zde",reportLibrary:"reportů k prozkoumání",searchReports:"Najít report",noReports:"Žádné reporty nenalezeny. Zkuste jiné téma nebo zdroj.",searchResults:"Nalezené reporty:",headlinePreview:"Náhled hlavního grafu",previewUnavailable:"Náhled grafu zatím není dostupný",previewSnapshot:"Snímek",shelfCompareKicker:"Napříč zeměmi",shelfCompareTitle:"Srovnání zemí",shelfCompareIntro:"Sledujte téma napříč zeměmi. Původní zdroje a rozsah dat najdete v každém reportu.",clusterSpendTitle:"Kam peníze jdou",clusterSpendIntro:"Velké výdajové oblasti státu: kolik stojí, co za to je a jak se to mění.",clusterRaiseTitle:"Odkud peníze jsou",clusterRaiseIntro:"Daně, úrovně vlády a peníze, které přitékají z Evropské unie a odtékají do ní.",clusterEconomyTitle:"Ekonomika, průmysl a obchod",clusterEconomyIntro:"Základna, ze které se veřejné rozpočty platí: výkon ekonomiky, výroba a zboží překračující hranice.",clusterSocietyTitle:"Společnost a stát",clusterSocietyIntro:"Kdo v zemi žije, kdo jí vládne a co stát přímo vlastní nebo spravuje.",shelfRegionalKicker:"Jedna země, jedno město",shelfRegionalTitle:"Regionální reporty",shelfRegionalIntro:"Bližší pohled na jednu zemi nebo město — až k detailům jejich rozpočtů.",clusterCzTitle:"Česko",clusterCzIntro:"Státní rozpočet a veřejný sektor v detailu.",clusterUsTitle:"Spojené státy",clusterUsIntro:"Stejná struktura jako český report o penězích, jiná centrální banka.",funding:"Jak peníze dorazí ke službám",fundingCopy:"Částky vstupující do rozpočtů a cesty přes prostředníky ke školám, péči, důchodům a dávkám.",sourceFunding:"MF ČR · Census · SSA · OECD · národní účty",waterResilience:"Voda v krajině",waterResilienceCopy:"Peníze, dokončené projekty a měřené výsledky obnovy řek a mokřadů, s evropským srovnáním.",sourceWaterResilience:"MF ČR · AOPK · MŽP · evropské úřady",education:"Školství",educationCopy:"Celý tok od ministerstva přes kraje a obce až k typům škol, bez dvojího započtení transferů.",sourceEducation:"MŠMT · Eurostat · OECD",health:"Zdraví",healthCopy:"Výdaje, pracovní síla, využití nemocnic a zdravotní výsledky.",sourceHealth:"OECD",transport:"Doprava",transportCopy:"Výdaje, jejich investiční a provozní skladba, úrovně vlády, síť a desetiletý vývoj.",sourceTransport:"OECD COFOG",defense:"Výdaje na obranu",defenseCopy:"Výdaje vůči HDP, závazek NATO a nejpodrobnější dostupné řádky národních rozpočtů.",sourceDefense:"NATO · SIPRI",redistribution:"Daně, transfery a příjmová nerovnost",redistributionCopy:"Příjmová nerovnost před daněmi a transfery a po nich; chudoba a sociální výdaje zvlášť.",sourceRedistribution:"OECD",revenue:"Odkud stát bere peníze",revenueCopy:"Daňový mix, úrovně vlády, vývoj v krizích a cesta k obecním transferům.",sourceRevenue:"OECD · Eurostat",taxBurden:"Daňové zatížení",taxBurdenCopy:"Zdanění práce, firem a uhlíku a daňová pravomoc obcí podle definic OECD.",sourceTaxBurden:"OECD",euBudget:"Peníze mezi zeměmi a EU",euBudgetCopy:"Přiřazené výdaje, národní příspěvky a vysvětlení, proč nejde o jeden řádek státního rozpočtu.",sourceEuBudget:"Evropská komise",deficits:"Schodky vlád od roku 1950",deficitsCopy:"Jak často vlády hospodaří se schodkem, na kolik se schodky sečtou a co o nich zjistily hlavní ekonomické studie, ověřeno na datech až 197 zemí.",sourceDeficits:"MMF · Světová banka",jobMarket:"Kde lidé pracují a kdo je zaměstnává",jobMarketCopy:"Tři odvětví, všech 45 druhů služeb, veřejní zaměstnavatelé a lidé mimo pracovní sílu.",sourceJobMarket:"ILOSTAT · World Bank WDI · ČSÚ · Destatis",economy:"Ekonomika v kontextu",economyCopy:"Globální dlouhé řady, hospodářský cyklus, pokrytí a datový kontrakt pro další ekonometrické reporty.",sourceEconomy:"World Bank · IMF · OECD",industry:"Průmysl měsíc po měsíci",industryCopy:"Která odvětví rostou a která klesají. Měsíce, roční souhrny a dohledatelné národní i evropské zdroje.",sourceIndustry:"Eurostat · národní statistiky",industrialDiagnostics:"Uvnitř průmyslu",industrialDiagnosticsCopy:"Firemní přebytek a investice, kapacity, výrobní objemy a konkrétní výrobky. Data Eurostatu od roku 2010.",sourceIndustrialDiagnostics:"Eurostat",trade:"Zahraniční obchod",tradeCopy:"Dovoz, vývoz, obchodní bilance, partneři a zboží v interaktivním průzkumníku UN Comtrade.",sourceTrade:"UN Comtrade",energyTrade:"Světový obchod s ropou a plynem",energyTradeCopy:"Mapa dovozu surové ropy, LNG a zemního plynu od vykázaného původu k trhu, ročně i měsíčně.",sourceEnergyTrade:"UN Comtrade",russiaTrade:"Obchod kolem Ruska",russiaTradeCopy:"Všichni dodavatelé Kazachstánu a Kyrgyzstánu. Roční a měsíční obchod, výrobkové vazby a vývoz do Ruska.",sourceRussiaTrade:"UN Comtrade",automotive:"Automobilový průmysl",automotiveCopy:"USA, EU, Čína a zbytek světa. Měsíční obchod s osobními a lehkými vozidly, těžkými nákladními vozidly a autodíly.",sourceAutomotive:"UN Comtrade",productMarkets:"Globální produktové trhy",productMarketsCopy:"Sledujte chytré telefony, vozidla, léčiva, čipy a baterie od vykázaného původu až po dovozní trh.",sourceProductMarkets:"UN Comtrade",digitalSpillover:"Kdo si ponechá digitální ekonomiku?",digitalSpilloverCopy:"Deset ekonomik pod stejnými předpoklady: modelovaný únik, domácí reinvestice a citlivost bez falešné přesnosti.",sourceDigitalSpillover:"Scénářový model · World Bank · IMF",ageing:"Stárnutí populace",ageingCopy:"Oficiální populační projekce, věková struktura a demografická kalkulačka; fiskální předpovědi neděláme.",sourceAgeing:"ČSÚ · ČSSZ · MF",migration:"Evropská migrace",migrationCopy:"Migrační toky a rozhodnutí o ochraně ve 33 evropských zemích.",sourceMigration:"Eurostat",politics:"Evropská politika",politicsCopy:"Kdo vládl, co slíbil a jak se vyvíjelo HDP a dluh v původním benchmarku deseti zemí.",sourcePolitics:"Vládní programy · IMF WEO",stateCompanies:"Státní podniky",stateCompaniesCopy:"Katalog třiceti největších celostátně ovládaných podniků, s výnosy přepočtenými na eura.",sourceStateCompanies:"Výkazy podniků a ministerstev",capitalCities:"Hlavní města",capitalCitiesCopy:"Rozpočtové plány hlavních měst, návštěvnost a srovnání ve skupinách podobných měst.",sourceCapitalCities:"Oficiální rozpočty měst · Eurostat",budgetPlanner:"Plánovač rozpočtu 2027",budgetPlannerCopy:"Projděte návrh podle funkcí, změňte výdaje nebo příjmy a sledujte dopad na schodek.",sourceBudgetPlanner:"Ministerstvo financí ČR",publicEmployment:"Veřejná zaměstnanost",publicEmploymentCopy:"Úplná institucionální hranice, desetiletá řada a oddělené zdrojové vrstvy bez dvojího započtení.",sourcePublicEmployment:"ČSÚ · MŠMT · OECD",moneyCze:"Kam šly peníze? Česko",moneyCzeCopy:"Peněžní zásoba, kupní síla a zásahy České národní banky v jednom příběhu.",sourceMoneyCze:"ČNB ARAD",plzenContracts:"Plzeň: smlouvy a skutečné platby",plzenContractsCopy:"Od podpisu a zveřejnění smlouvy až ke skutečně uhrazeným částkám investičních akcí po fiskálních letech.",sourcePlzenContracts:"Hlídač státu · město Plzeň",placePlzenContracts:"Plzeň",moneyUsa:"Kam šly peníze? Spojené státy",moneyUsaCopy:"Peněžní zásoba, kupní síla a zásahy Fedu ve stejné struktuře jako český report.",sourceMoneyUsa:"Federal Reserve · FRED",rosling:"Pocta Hansi Roslingovi",roslingCopy:"Sedm vzdělávacích pohledů na zdraví, prosperitu, výdaje, rozdělení, populaci a běžný život.",sourceRosling:"IMF · World Bank · OSN · OECD · ČSSZ",economicFlows:"Roční peněžní toky Česka",economicFlowsCopy:"Sledujte obchod, důchody, finance a peníze v české ekonomice s jasnými účetními hranicemi.",sourceEconomicFlows:"ČSÚ · ČNB · Eurostat",allTypes:"Všechny typy",typeComparison:"Srovnání",typeFlows:"Finanční toky",typeTrends:"Časové řady",typeExplorer:"Datové průzkumníky",typeAnalysis:"Analýzy",typeModel:"Interaktivní modely"});
  Object.assign(copy.en,{indexEyebrow:"Reports",indexTitle:"Budgets by topic",indexIntro:"Where it comes from. Where it goes. What it delivers. Explore the data behind public budgets, from country comparisons to the detail of a single city.",open:"Open report",contract:"Shared structure",contractTitle:"What every country comparison covers",contractCopy:"Country spending, system capacity and outcomes, change over time, and a comparison against the same group of countries, in the same order in every report. Regional deep dives do not share this contract, because they go into the detail of a single budget.",topic:"Topic",country:"Selected country",history:"History",comparison:"Comparison",method:"Method",heroNote:"Country comparisons share one structure. Regional deep dives go deeper into a single budget.",browseReports:"Explore the reports",featuredReport:"Start here",reportLibrary:"reports to explore",searchReports:"Find a report",noReports:"No reports found. Try another topic or source.",searchResults:"Reports found:",headlinePreview:"Headline chart preview",previewUnavailable:"Chart preview currently unavailable",previewSnapshot:"Snapshot",shelfCompareKicker:"Across countries",shelfCompareTitle:"Compare countries",shelfCompareIntro:"Follow a topic across borders, with original sources and coverage explained in each report.",clusterSpendTitle:"Where the money goes",clusterSpendIntro:"The state's large spending areas: what they cost, what they buy and how they change.",clusterRaiseTitle:"Where the money comes from",clusterRaiseIntro:"Taxes, levels of government, and the money that flows to and from the European Union.",clusterEconomyTitle:"Economy, industry and trade",clusterEconomyIntro:"The base that public budgets are paid from: economic performance, production and goods crossing borders.",clusterSocietyTitle:"Society and the state",clusterSocietyIntro:"Who lives in a country, who governs it, and what the state directly owns or runs.",shelfRegionalKicker:"One country, one city",shelfRegionalTitle:"Regional deep dives",shelfRegionalIntro:"A closer look at one country or city, down to the details behind its budget.",clusterCzTitle:"Czechia",clusterCzIntro:"The state budget and public sector in detail.",clusterUsTitle:"United States",clusterUsIntro:"The same structure as the Czech money report, a different central bank.",funding:"How money reaches services",fundingCopy:"Amounts entering budgets and the intermediaries connecting schools, care, pensions and benefits.",sourceFunding:"MF ČR · Census · SSA · OECD · national accounts",waterResilience:"Water in the landscape",waterResilienceCopy:"Money, completed projects and measured results for river and wetland restoration, with European comparisons.",sourceWaterResilience:"Czech MF · AOPK · MŽP · European agencies",education:"Education",educationCopy:"The full flow from ministry through regions and municipalities to school types, without double-counting transfers.",sourceEducation:"MŠMT · Eurostat · OECD",health:"Health",healthCopy:"Spending, workforce, hospital use and health outcomes.",sourceHealth:"OECD",transport:"Transportation",transportCopy:"Spending, its investment and operating mix, government levels, network scale and ten-year history.",sourceTransport:"OECD COFOG",defense:"Defense spending",defenseCopy:"Spending against GDP, the NATO commitment and the most detailed national budget lines available.",sourceDefense:"NATO · SIPRI",redistribution:"Taxes, transfers and income inequality",redistributionCopy:"Income inequality before and after taxes and transfers, with poverty and spending shown separately.",sourceRedistribution:"OECD",revenue:"Where the state gets its money",revenueCopy:"The tax mix, government levels, behaviour in downturns and the path to municipal transfers.",sourceRevenue:"OECD · Eurostat",taxBurden:"Tax burden",taxBurdenCopy:"Taxes on labour, business and carbon, plus municipal taxing power, under OECD definitions.",sourceTaxBurden:"OECD",euBudget:"Money between countries and the EU",euBudgetCopy:"Attributed spending, national contributions and why they are not a single national-budget line.",sourceEuBudget:"European Commission",deficits:"Government deficits since 1950",deficitsCopy:"How often governments run deficits, what the deficits add up to and what the main economic studies found, checked on up to 197 countries.",sourceDeficits:"IMF · World Bank",jobMarket:"Where people work and who employs them",jobMarketCopy:"Three sectors, all 45 service divisions, public employers and people outside the labour force.",sourceJobMarket:"ILOSTAT · World Bank WDI · CZSO · Destatis",economy:"Economy in context",economyCopy:"Global long-run series, the economic cycle, coverage and a reusable contract for econometric reporting.",sourceEconomy:"World Bank · IMF · OECD",industry:"Industry month by month",industryCopy:"Which sectors grow and which contract. Monthly trends, annual summaries, and traceable national and European sources.",sourceIndustry:"Eurostat · national statistics",industrialDiagnostics:"Inside industry",industrialDiagnosticsCopy:"Business earnings and investment, factory capacity, real output and individual products. Eurostat data since 2010.",sourceIndustrialDiagnostics:"Eurostat",trade:"Foreign trade",tradeCopy:"Imports, exports, the trade balance, partners and goods in an interactive UN Comtrade explorer.",sourceTrade:"UN Comtrade",energyTrade:"World oil and gas trade",energyTradeCopy:"A map of crude petroleum, LNG and natural-gas imports from reported origin to market, annually and monthly.",sourceEnergyTrade:"UN Comtrade",russiaTrade:"Trade around Russia",russiaTradeCopy:"All suppliers to Kazakhstan and Kyrgyzstan. Annual and monthly trade, product dependencies and exports to Russia.",sourceRussiaTrade:"UN Comtrade",automotive:"Automotive",automotiveCopy:"US, EU, China and rest of world. Monthly trade in passenger and light vehicles, heavy trucks and auto parts.",sourceAutomotive:"UN Comtrade",productMarkets:"Global product markets",productMarketsCopy:"Follow smartphones, vehicles, medicines, chips and batteries from reported origin to importing market.",sourceProductMarkets:"UN Comtrade",digitalSpillover:"Who keeps the digital economy?",digitalSpilloverCopy:"Ten economies under the same assumptions: modelled leakage, domestic reinvestment and sensitivity without false precision.",sourceDigitalSpillover:"Scenario model · World Bank · IMF",ageing:"Population ageing",ageingCopy:"Official population projections, age structure and a demographic calculator; we do not forecast fiscal outcomes.",sourceAgeing:"ČSÚ · ČSSZ · Czech Ministry of Finance",migration:"European migration",migrationCopy:"Migration flows and protection decisions across 33 European countries.",sourceMigration:"Eurostat",politics:"European politics",politicsCopy:"Who governed, what they promised and how GDP and debt evolved across the original ten-country benchmark.",sourcePolitics:"Government programmes · IMF WEO",stateCompanies:"State-owned enterprises",stateCompaniesCopy:"A catalogue of the thirty largest nationally controlled enterprises, with revenue converted to euros.",sourceStateCompanies:"Company and ministry filings",capitalCities:"Capital cities",capitalCitiesCopy:"Capital-city budget plans, visitor numbers and comparisons within groups of similar cities.",sourceCapitalCities:"Official city budgets · Eurostat",budgetPlanner:"2027 budget planner",budgetPlannerCopy:"Explore the proposal by function, change expenditure or revenue and see the effect on the deficit.",sourceBudgetPlanner:"Czech Ministry of Finance",publicEmployment:"Public employment",publicEmploymentCopy:"The complete institutional boundary, a ten-year series and source layers kept separate to prevent double counting.",sourcePublicEmployment:"ČSÚ · MŠMT · OECD",moneyCze:"Where did the money go? Czechia",moneyCzeCopy:"Money supply, purchasing power and Czech National Bank interventions in one story.",sourceMoneyCze:"Czech National Bank ARAD",plzenContracts:"Plzeň: contracts and actual payments",plzenContractsCopy:"From contract signature and publication to actual investment-project cash payments by fiscal year.",sourcePlzenContracts:"Hlídač státu · City of Plzeň",placePlzenContracts:"Plzeň",moneyUsa:"Where did the money go? United States",moneyUsaCopy:"Money supply, purchasing power and Federal Reserve interventions, in the same structure as the Czech report.",sourceMoneyUsa:"Federal Reserve · FRED",rosling:"A tribute to Hans Rosling",roslingCopy:"Seven educational views of health, prosperity, spending, distributions, population and everyday life.",sourceRosling:"IMF · World Bank · UN · OECD · ČSSZ",economicFlows:"Czech annual money flows",economicFlowsCopy:"Follow trade, income, finance and money through the Czech economy, with every accounting boundary visible.",sourceEconomicFlows:"ČSÚ · ČNB · Eurostat",allTypes:"All types",typeComparison:"Comparisons",typeFlows:"Money flows",typeTrends:"Time series",typeExplorer:"Data explorers",typeAnalysis:"Analysis",typeModel:"Interactive models"});
/* END GENERATED REPORT COPY */
  const t=copy[lang];
  const sourceNames={};
  const name=(code)=>{const row=countries.find(item=>item[0]===code);return row?.[lang==="en"?2:1]??(window.PSDCountryNames?.name(code,lang)||sourceNames[code]||code)};
  function translate(){
    document.querySelectorAll("[data-deep-copy]").forEach(node=>{const value=t[node.dataset.deepCopy];if(value)node.textContent=value});
    document.querySelectorAll("[data-report-preview]").forEach(image=>{image.src=image.dataset[lang==="en"?"previewEn":"previewCs"];image.alt=`${t[image.dataset.reportPreview]} — ${t.headlinePreview}`});
    document.querySelectorAll("[data-deep-lang]").forEach(button=>button.classList.toggle("active",button.dataset.deepLang===lang));
    document.querySelectorAll("[data-deep-link]").forEach(link=>{const url=new URL(link.getAttribute("href"),location.href);url.searchParams.set("lang",lang);link.href=url.href});
  }
  function setCountry(code){
    const selector=document.querySelector("#deep-dive-country");
    const available=selector?[...selector.options].map(option=>option.value):countries.map(item=>item[0]);
    const selected=available.includes(code)?code:"CZE";
    if(selector)selector.value=selected;
    const title=document.querySelector("#deep-dive-country-name");if(title)title.textContent=name(selected);
    const badge=document.querySelector("#deep-dive-country-code");if(badge)badge.textContent=selected;
    const profile=document.querySelector("#deep-dive-country-profile");if(profile)profile.href=window.PSDCountryRoutes.href(selected,lang);
    dispatchEvent(new CustomEvent("countryprofilechange",{detail:{code:selected,lang}}));
  }
  function setupReportSearch(){
    const input=document.querySelector("#report-search");
    if(!input)return;
    const cards=[...document.querySelectorAll(".reports-catalogue .deep-card")];
    const normalize=value=>value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
    const entries=cards.map(card=>({card,text:normalize(card.textContent)}));
    const status=document.querySelector(".reports-search-status");
    const topics=document.querySelector(".reports-topics");
    topics.setAttribute("aria-label",t.browseReports);
    input.closest("label").hidden=false;
    input.placeholder=lang==="en"?"Topic, keyword or source…":"Téma, klíčové slovo nebo zdroj…";
    const filter=document.querySelector(".report-types");
    const buttons=[...filter.querySelectorAll("button")];
    let type=buttons.find(b=>b.dataset.type===params.get("type"))?.dataset.type || "";
    filter.hidden=false;
    const apply=()=>{
      const words=normalize(input.value.trim()).split(/\s+/).filter(Boolean);
      let count=0;
      const counts=new Map();
      for(const {card,text} of entries) {
        const kind=card.dataset.reportType;
        const matches=words.every(word=>text.includes(word));
        if(matches) for(const key of ["",kind]) counts.set(key,(counts.get(key)||0)+1);
        card.hidden=!matches || Boolean(type && type!==kind);
        if(!card.hidden)count++;
      }
      for(const b of buttons) {
        b.setAttribute("aria-pressed",String(type===b.dataset.type));
        b.querySelector("b").textContent=counts.get(b.dataset.type)||0;
      }
      document.querySelectorAll(".reports-catalogue .deep-cluster").forEach(cluster=>{cluster.hidden=![...cluster.querySelectorAll(".deep-card")].some(card=>!card.hidden)});
      document.querySelectorAll(".reports-catalogue .deep-shelf").forEach(shelf=>{shelf.hidden=![...shelf.querySelectorAll(".deep-cluster")].some(cluster=>!cluster.hidden)});
      document.querySelector(".reports-catalogue .deep-contract").hidden=Boolean(words.length || type);
      topics.hidden=Boolean(words.length || type);
      document.querySelector(".reports-empty").hidden=count>0;
      status.textContent=words.length || type ? `${t.searchResults} ${count}`:"";
    };
    input.addEventListener("input",apply);
    for(const b of buttons) b.onclick=()=>{
      type=b.dataset.type;
      const url=new URL(location.href);
      if(type)url.searchParams.set("type",type);else url.searchParams.delete("type");
      history.replaceState(history.state,"",url);
      for(const link of document.querySelectorAll(".report-type-links a,.reports-menu-all")) {
        if ((link.dataset.reportKind || "")===type) link.setAttribute("aria-current","page");
        else link.removeAttribute("aria-current");
      }
      apply();
    };
    apply();
  }
  function setupStickyFilter(){
    const rail=document.querySelector(".deep-topic-rail[data-sticky-filter]");
    if(!rail)return;
    const source=document.querySelector(rail.dataset.stickyFilter);
    if(!source)return;
    const kind=rail.dataset.stickyFilterKind==="city"?"city":"country";
    const label=document.createElement("label");
    label.className="deep-sticky-filter";
    const labelText=document.createElement("span");
    labelText.textContent=kind==="city"?(lang==="en"?"City":"Město"):(lang==="en"?"Country":"Země");
    const select=document.createElement("select");
    select.setAttribute("aria-label",kind==="city"?(lang==="en"?"Compare another city":"Porovnat jiné město"):(lang==="en"?"Compare another country":"Porovnat jinou zemi"));
    label.append(labelText,select);
    const links=document.createElement("div");
    links.className="deep-topic-links";
    [...rail.children].forEach(node=>links.append(node));
    rail.append(links,label);
    rail.classList.add("has-sticky-filter");
    let optionsSignature="";
    const sync=()=>{
      const nextSignature=[...source.options].map(option=>`${option.value}:${option.textContent}`).join("|");
      if(nextSignature!==optionsSignature){
        select.replaceChildren(...[...source.options].map(option=>option.cloneNode(true)));
        optionsSignature=nextSignature;
      }
      select.value=source.value;
      select.disabled=source.disabled;
      label.hidden=source.options.length===0;
    };
    select.addEventListener("change",()=>{
      source.value=select.value;
      source.dispatchEvent(new Event("change",{bubbles:true}));
      sync();
    });
    source.addEventListener("change",sync);
    addEventListener("deepfilterchange",sync);
    new MutationObserver(sync).observe(source,{attributes:true,childList:true,subtree:true});
    sync();
  }
  addEventListener("DOMContentLoaded",()=>{
    translate();
    setupReportSearch();
    const selector=document.querySelector("#deep-dive-country");
    if(selector){
      const allowed=(selector.dataset.countryCodes||countries.map(item=>item[0]).join(",")).split(",");
      const fill=codes=>{selector.innerHTML=codes.map(code=>`<option value="${code}">${name(code)}</option>`).join("")};
      const inOrder=codes=>countries.map(item=>item[0]).filter(code=>codes.includes(code)).concat(codes.filter(code=>!countries.some(item=>item[0]===code)));
      const wanted=(params.get("code")||"CZE").toUpperCase();
      fill(inOrder(allowed));
      // A report can name the dataset it draws: every country in it is offered, so new data
      // needs no edit here. The list in the page is what works before, and without, the dataset.
      const source=selector.dataset.countrySource;
      if(source){
        if(allowed.includes(wanted))setCountry(wanted);
        fetch(source).then(response=>{if(!response.ok)throw new Error(`Countries ${response.status}`);return response.json()}).then(data=>{
          for(const [code,item] of Object.entries(data.countries))sourceNames[code]=item[`name_${lang}`];
          const picked=allowed.includes(wanted)?selector.value:wanted;
          fill([...new Set([...allowed,...Object.keys(data.countries)])].sort((a,b)=>name(a).localeCompare(name(b),lang)));
          if([...selector.options].some(option=>option.value===picked)&&allowed.includes(wanted))selector.value=picked;else setCountry(picked);
        }).catch(error=>{console.error("Report countries",error);if(!allowed.includes(wanted))setCountry(wanted)});
      }else setCountry(wanted);
      selector.addEventListener("change",()=>{const url=new URL(location.href);url.searchParams.set("code",selector.value);url.searchParams.set("lang",lang);history.replaceState({},"",url);setCountry(selector.value)});
    }
    setupStickyFilter();
    // The shared header replaces its buttons when navigation data arrives.
    document.addEventListener("click",event=>{const button=event.target.closest("[data-deep-lang]");if(!button)return;const url=new URL(location.href);url.searchParams.set("lang",button.dataset.deepLang);location.href=url.href});
  });
})();
