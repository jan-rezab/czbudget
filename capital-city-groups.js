/* Shared by the Capital cities report and the city atlas, so both use one budget type and
 * one resident count per city. Types follow what each official budget pays for. */
(() => {
  // A resident count this old, or older, is marked as less comparable with 2024 nights.
  const OLD_POPULATION = 2018;
  const LARGE_CITY = 1000000;
  const types = [
    {id:"wide", cityIds:["berlin-de","vienna-at","helsinki-fi"],
      label:{cs:"Město i úkoly spolkové země nebo zdravotnictví",en:"City plus state duties or health care"},
      short:{cs:"město a země či zdravotnictví",en:"city plus state or health duties"},
      why:{cs:"Berlín a Vídeň jsou zároveň spolkové země. Berlín má v plánu na rok 2026 na policii 2,1 miliardy € a na vysoké školy 2,3 miliardy €. Helsinky jako jediná finská obec samy zajišťují zdravotní, sociální a záchranné služby.",
        en:"Berlin and Vienna are federal states as well as cities. Berlin's 2026 plan has €2.1 billion for police and €2.3 billion for universities. Helsinki is the only Finnish municipality that runs health care, social services and rescue services itself."},
      sources:[{name:{cs:"Berlín, plán 2026/27, s. 54 a 56",en:"Berlin, 2026/27 plan, pp. 54 and 56"},url:"https://www.berlin.de/sen/finanzen/haushalt/downloads/haushaltsplan-2026-27/band01_2026_2027_hge_uebersichten.pdf"},{name:{cs:"Helsinky, účetní závěrka 2025",en:"Helsinki, 2025 accounts"},url:"https://www.hel.fi/en/news/city-of-helsinki-financial-statements-2025-municipal-helsinki-finances-better-than-expected"},{name:{cs:"Vídeň, rozpočet",en:"Vienna, budget"},url:"https://www.wien.gv.at/politik/voranschlag-budget"}]},
    {id:"region", cityIds:["paris-fr","prague-cz","warsaw-pl","zagreb-hr"],
      label:{cs:"Město a kraj v jednom rozpočtu",en:"City and region in one budget"},
      short:{cs:"město a kraj",en:"city and region"},
      why:{cs:"Praha je obec i kraj, Paříž obec i departement, Varšava obec i okres, Záhřeb město i župa. Jejich rozpočty platí úkoly obou úrovní.",
        en:"Prague is both a municipality and a region, Paris a commune and a department, Warsaw a municipality and a county, and Zagreb a city and a county. Their budgets pay for the duties of both levels."},
      sources:[{name:{cs:"Praha, ČSÚ",en:"Prague, Czech Statistical Office"},url:"https://csu.gov.cz/produkty-archiv/f20044953f"},{name:{cs:"Varšava, zákon o městě",en:"Warsaw, city act"},url:"https://eli.gov.pl/api/acts/DU/2018/1817/text.html"},{name:{cs:"Záhřeb, zákon o městě",en:"Zagreb, city act"},url:"https://narodne-novine.nn.hr/clanci/sluzbeni/2001_07_62_1001.html"},{name:{cs:"Paříž, rozpočet",en:"Paris, budget"},url:"https://www.paris.fr/pages/budgets-de-la-ville-retrouvez-toutes-les-infos-27792"}]},
    {id:"upper", cityIds:["bratislava-sk","bucharest-ro","budapest-hu","london-gb"],
      label:{cs:"Jen celoměstská úroveň, městské části zvlášť",en:"City-wide level only, districts separate"},
      short:{cs:"bez městských částí",en:"districts separate"},
      why:{cs:"Městské části tu mají vlastní rozpočty, které v částce nejsou, takže část místních služeb chybí. V Londýně jde o skupinu Greater London Authority, kam patří doprava, policie a hasiči.",
        en:"Districts here have their own budgets, which the total leaves out, so some local services are missing. London's covers the Greater London Authority group, which includes transport, police and the fire service."},
      sources:[{name:{cs:"Londýn, rozpočet GLA",en:"London, GLA budget"},url:"https://www.london.gov.uk/2026-27-gla-budget-0"},{name:{cs:"Budapešť, rozpočet",en:"Budapest, budget"},url:"https://einfoszab.budapest.hu/"},{name:{cs:"Bukurešť, rozpočet",en:"Bucharest, budget"},url:"https://www.pmb.ro/interes-public/arhiva/get-press-releases-menu/2026/1994"},{name:{cs:"Bratislava, zákon o městě",en:"Bratislava, city act"},url:"https://static.slov-lex.sk/pdf/SK/ZZ/1990/377/ZZ_1990_377_20260720.pdf"}]},
    {id:"city", cityIds:["amsterdam-nl","athens-gr","brussels-be","copenhagen-dk","dublin-ie","lisbon-pt","ljubljana-si","luxembourg-lu","madrid-es","nicosia-cy","riga-lv","rome-it","sofia-bg","stockholm-se","tallinn-ee","valletta-mt","vilnius-lt"],
      label:{cs:"Jen rozpočet města",en:"The city's own budget only"},
      short:{cs:"jen město",en:"city only"},
      why:{cs:"Zdroje tyto částky popisují jako rozpočet samotného města. Ani tady není srovnání přesné: Madrid zahrnuje i městské firmy, Dublin jen provozní výdaje, a co musí město platit, určují zákony každé země.",
        en:"The sources describe these totals as the city's own budget. Even here the comparison is rough: Madrid includes city-owned companies, Dublin only running costs, and each country's laws decide what a city must pay for."},
      sources:[{name:{cs:"Madrid, konsolidované výdaje",en:"Madrid, consolidated spending"},url:"https://www.madrid.es/UnidadWeb/Contenidos/EspecialInformativo/PortalContribuyente/InfoFinanciera/SectPublicMun/2026/Gastos/TotalConsolidadoGastos2026.pdf"},{name:{cs:"Dublin, provozní rozpočet",en:"Dublin, revenue budget"},url:"https://www.dublincity.ie/sites/default/files/2025-11/dublin-city-council-adopted-revenue-budget-2026.pdf"}]}
  ];
  const typeOf = (city) => types.find((type) => type.cityIds.includes(city.city_id));
  // The count that matches the budget area wins, so guests and spending share one denominator.
  const matched = (city) => city.benchmarks.core_municipality_population?.value ? city.benchmarks.core_municipality_population : null;
  const residents = (city) => matched(city) || city.benchmarks.population;
  const isLarge = (city) => city.benchmarks.population.value >= LARGE_CITY;
  window.PSDCapitalGroups = {
    types, typeOf, matched, residents, isLarge,
    isOldPopulation:(city) => residents(city).reference_year <= OLD_POPULATION,
    nightsPerResident:(city) => city.benchmarks.tourism.nights_total / residents(city).value,
    // Seventeen city-only budgets are too many for one chart, so size splits them.
    isSimilar:(a, b) => typeOf(a) === typeOf(b) && (typeOf(a).id !== "city" || isLarge(a) === isLarge(b)),
    // Share of the total that is day-to-day spending, where the source gives it.
    currentShare:(city) => (city.fiscal_details.components || []).find((item) => ["current_expenditure","operating_expenditure"].includes(item.component_code))?.share_of_headline_pct ?? null
  };
})();
