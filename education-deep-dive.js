(() => {
  const lang = document.documentElement.lang === "en" ? "en" : "cs";
  const copy = {
    cs:{
      together:"dohromady",
      schoolChartTitle:"Výdaje krajů a obcí na školství podle typu školy",
      regionChartTitle:"Výdaje krajů na školství podle typu školy",
      chartTableTitle:"Počet žáků na učitele podle země a stupně",
      benchmarkCountry:"Země",
      levelNote_tertiary:"Vysoké a vyšší odborné školy (ISCED 5–8)",
      levelNote_upper_secondary:"Střední školy (ISCED 3)",
      levelNote_lower_secondary:"V Česku 6. až 9. třída a nižší ročníky víceletých gymnázií (ISCED 2)",
      levelNote_primary:"V Česku 1. až 5. třída (ISCED 1)",
      levelNote_preprimary:"Mateřské školy (ISCED 02)",
      benchmarkSelection:"Jde o šest zemí, pro které má tento report úplná data, ne o pořadí celé EU.",
      regionMethodTitle:"Jak počítáme výdaje na žáka",
      regionLearnersColumn:"Počet žáků 2025/26",
      regionTable:"Kraj",
      regionAverage:"Průměr 13 krajů",
      tierPrague:"Praha",
      tierRegions:"13 krajů",
      tierMunicipalities:"Obce",
      tierIntro:"Státní peníze pro obecní školy procházejí účty krajů, proto je sloupec krajů nejvyšší.",
      tierTitle:"Kdo peníze vydal",
      hintHigher:"ministerstvo je platí přímo",
      hintInstitutional:"např. dětské domovy",
      hintServices:"např. školní jídelny, družiny a domovy mládeže",
      schoolsNote:"Součet typů škol je před odečtením transferů mezi kraji a obcemi, proto je o něco vyšší než v grafu nahoře.",
      flowShareColumn:"Podíl na fázi (%)",
      flowShare:"podíl v rámci fáze",
      scopeStatus:"Celkový součet je náš výpočet z účetních výkazů, ne jedno oficiálně zveřejněné číslo.",
      scopeIncluded:"Zahrnuje výdaje ministerstva školství, krajů a obcí na vzdělávání (paragrafy 31 a 32) v běžných cenách roku 2025. Peníze, které si úřady jen přeposílají, počítáme jednou. Nezahrnuje výzkum, výdaje jiných ministerstev ani to, co platí rodiny.",
      title:"Školství v Česku: čtyři z pěti korun utratí kraje a obce",
      leadStatic:"Asi tři čtvrtiny peněz, které kraje a obce na školství vydaly v roce 2025, jim poslalo ministerstvo.",
      currencyControl:"Měna",
      flowNav:"Tok peněz",
      schoolsNav:"Typy škol",
      regionsNav:"Kraje",
      capacityNav:"Žáci na učitele",
      methodNav:"Metodika",
      flowChartTitle:"Kdo platí školství, kdo peníze utratí a kde skončí",
      stagePays:"Kdo platí",
      stageSpends:"Kdo utrácí",
      stageEnds:"Kde peníze skončí",
      flowMinistry:"Ministerstvo školství",
      flowOwn:"Vlastní a další zdroje",
      flowLocal:"Kraje a obce",
      flowDirect:"Ministerstvo přímo",
      flowPrimary:"Základní školy",
      flowSecondary:"Střední školy",
      flowPreschool:"Mateřské školy",
      flowOtherSchools:"Ostatní školy a služby",
      flowUniversities:"Vysoké školy",
      flowOtherDirect:"Ostatní výdaje ministerstva",
      flowOwnMeta:"dopočet: čisté výdaje krajů a obcí minus transfer ministerstva",
      flowLocalMeta:"po odečtení transferů mezi kraji a obcemi",
      flowGrossMeta:"před odečtením transferů mezi kraji a obcemi",
      flowHint:"Najeďte na sloupec nebo ho vyberte a uvidíte jeho toky",
      flowNote:"Rok 2025, skutečnost, zaokrouhleno.",
      flowColumn:"Fáze",
      flowItem:"Položka",
      flowError:"Graf se nepodařilo načíst. Částky jsou v tabulce níže.",
      flowDefinition:"Konsolidované veřejné výdaje na vzdělávání (paragrafy 31 a 32) za rok 2025.",
      flowExcludes:"Výzkum ve vzdělávání a výdaje jiných ministerstev.",
      flowCaveat:"Rozpad podle typu školy je před odečtením transferů mezi kraji a obcemi. Vlastní a další zdroje jsou dopočet, neměří místní daňové příjmy.",
      systemTitle:"Co je v součtu a proč se jinde uvádějí jiné částky",
      systemIntro:"Rozpočet ministerstva není totéž co všechny veřejné výdaje na školství. Každé z těchto čísel měří něco jiného.",
      regionRoute:"Kam kraje peníze účtují",
      schoolsTitle:"Polovina peněz krajů a obcí na školství jde základním školám",
      schoolsIntro:"Skutečné výdaje krajů a obcí včetně Prahy v roce 2025. Vysoké školy tu téměř nejsou, protože je platí ministerstvo přímo.",
      regionsTitlePerLearner:"Výdaje 13 krajů na žáka se liší nejvýše o 16 %",
      regionsTitleTotal:"Nejvíc celkem vydávají kraje s nejvíce žáky",
      regionsIntro:"Praha je uvedena zvlášť, protože platí i to, co jinde platí obce.",
      coverageTitle:"Které další země zveřejňují účty školství",
      coverageIntro:"Celý tok peněz zatím ukazujeme jen pro Česko. Seznam uvádí, jaké oficiální zdroje nabízejí další země.",
      countryHead:"Země",
      statusHead:"Stav",
      detailHead:"Co máme / co chybí",
      sourceHead:"Zdroj",
      methodTitle:"Jak jsme k číslům došli",
      methodIntro:"Výdaje jsou skutečnost roku 2025 z účetních výkazů, v běžných cenách.",
      stateApproved:"Schválené státní financování",
      chapterActual:"Skutečné výdaje kapitoly MŠMT",
      consolidated:"Celé veřejné vzdělávání",
      withResearch:"Včetně výzkumu ve vzdělávání",
      approvedNote:"plán · jen státní zdroje",
      chapterNote:"včetně výzkumu, mládeže a dalších činností",
      consolidatedNote:"stát + obce + kraje, transfery jen jednou",
      researchNote:"širší výzkumný okruh",
      reconcileLead:"Nesčítat",
      reconcileMiddle:"V obou částkách je stejných",
      reconcileTail:"transferů. Po jejich odstranění vychází",
      nonOwned:"Organizace jiných zřizovatelů",
      ownedTransfers:"Vlastní organizace, přeposlané dotace",
      ownedContributions:"Vlastní organizace, příspěvek kraje",
      otherRouting:"Ostatní výdaje a investice",
      tier:"Typ školy",
      total:"Celkem",
      ready:"Použitelné teď",
      download:"Oficiálně ke stažení",
      online:"Online, ale roztříštěné",
      all:"Vše",
      source:"Zdroj",
      method1:"Co počítáme jako školství",
      method1p:"Paragrafy 31 a 32 české rozpočtové skladby. Výzkum je uveden zvlášť.",
      method2:"Kraje a obce dohromady",
      method2p:"Městské části Prahy nepočítáme podruhé. Transfery mezi samosprávami odstraňujeme jednou.",
      method3:"Stát, kraje a obce dohromady",
      method3p:"Konečné výdaje obcí a krajů plus přímé výdaje MŠMT bez transferů samosprávám.",
      loadError:"Data vzdělávacího reportu se nepodařilo načíst.",
      capacityTitle:"Česko 2025/26: žáci, školy a učitelé podle druhu školy",
      capacityCategory:"Kategorie",
      capacityPeriod:"Období",
      capacityLearners:"Žáci / studenti",
      capacityUnits:"Školy / instituce",
      capacityFte:"Učitelé, přepočtení na plné úvazky",
      capacityRatio:"Žáků na učitele",
      capacityBoundary:"Škola s více typy výuky se počítá v každém z nich, nejde o počet budov. Žák zapsaný ve dvou typech škol je započítán dvakrát. U státních vysokých škol nemáme srovnatelný počet učitelů.",
      benchmarkTitle:"Český učitel na 1. stupni má víc žáků než učitelé v pěti dalších zemích",
      benchmarkIntro:"Kolik žáků připadá na jednoho učitele přepočteného na plný úvazek (Eurostat, 2024). Není to počet dětí ve třídě.",
      benchmarkBoundary:"První stupeň je v Česku 1. až 5. třída. Česká tabulka níže počítá celé základní školy, oba stupně, ve školním roce 2025/26, proto uvádí 13,1 žáka na učitele. Kde Eurostat poměr nevykazuje (Švýcarsko), počítáme jej ze stejných oficiálních údajů o úvazcích.",
      enrolments:"žáků a studentů",
      teachingFte:"učitelů a akademiků, přepočteno na plné úvazky",
      categoryUnits:"škol a institucí podle typu",
      notAvailable:"nevykázáno",
      peerMedian:"prostřední hodnota (medián) ostatních pěti zemí:",
      leaner:"Víc žáků na učitele než jinde",
      denser:"Méně žáků na učitele než jinde",
      middle:"Blízko středu ostatních zemí",
      highest:"má nejvyšší poměr ze šesti zemí.",
      lowest:"má nejnižší poměr ze šesti zemí.",
      above:"víc než",
      below:"méně než",
      pupilsPerTeacher:"žáků na učitele na plný úvazek",
      benchmarkSource:"Eurostat UOE",
      countryControl:"Zvýrazněná země",
      countryLoadKicker:"počty žáků, učitelů a škol",
      countryLoadBoundary:"Studenti a personál jsou harmonizované ukazatele Eurostatu. Počty institucí pocházejí z oficiálních registrů zemí; období, vymezení a vícenásobné započtení přes stupně uvádíme níže.",
      studentHeadcount:"Studenti",
      studentFte:"Studenti, přepočtení na denní studium",
      loadedLearners:"stupňů s počtem studentů",
      loadedTeachers:"s počtem učitelů",
      loadedInstitutions:"s počtem institucí",
      nationalPending:"zatím chybí",
      derivedRatio:"odvozeno z oficiálních údajů Eurostatu o úvazcích",
      institutionPeriod:"Období institucí",
      ratesNote:"Přepočet referenčním kurzem 2024, IMF WEO.",
      missingBenchmark:"Pro tuto zemi a stupeň není vykázán srovnatelný poměr.",
      perLearner:"Na žáka",
      regionView:"Zobrazení výdajů",
      regionLearners:"dětí, žáků a studentů",
      perLearnerUnit:"na žáka / rok",
      regionScopeLead:"U 13 krajů chybějí vlastní výdaje obcí, dohromady",
      regionScopeTail:"Praha je obec i kraj, její sloupec je proto zahrnuje a s ostatními se nedá přímo srovnat.",
      regionPerLearnerNote:"Celé výdaje kraje dělíme počtem dětí a studentů mateřských, základních, středních a vyšších odborných škol a konzervatoří v kraji (všichni zřizovatelé a formy studia, bez vysokých škol). Každá barva má stejný jmenovatel. Průměr je součet výdajů 13 krajů dělený součtem jejich žáků. Výdaje jsou za kalendářní rok 2025, počty za školní rok 2025/26. Nejde o úplné náklady na žáka ani o žebříček efektivity."
    },
    en:{
      together:"together",
      schoolChartTitle:"Regional and municipal education spending by school type",
      regionChartTitle:"Regional education spending by school type",
      chartTableTitle:"Pupils per teacher by country and level",
      benchmarkCountry:"Country",
      levelNote_tertiary:"Universities and higher vocational schools (ISCED 5–8)",
      levelNote_upper_secondary:"Upper secondary schools (ISCED 3)",
      levelNote_lower_secondary:"Grades 6 to 9 in Czechia, including lower years of long grammar schools (ISCED 2)",
      levelNote_primary:"Grades 1 to 5 in Czechia (ISCED 1)",
      levelNote_preprimary:"Kindergartens (ISCED 02)",
      benchmarkSelection:"These are the six countries with complete data in this report, not a ranking of the whole EU.",
      regionMethodTitle:"How spending per learner is calculated",
      regionLearnersColumn:"Learners 2025/26",
      regionTable:"Region",
      regionAverage:"Average of 13 regions",
      tierPrague:"Prague",
      tierRegions:"13 regions",
      tierMunicipalities:"Municipalities",
      tierIntro:"State money for municipal schools passes through the regions’ accounts, so the regions’ column is the largest.",
      tierTitle:"Who spent the money",
      hintHigher:"paid directly by the ministry",
      hintInstitutional:"such as children’s homes",
      hintServices:"such as school canteens, after-school clubs and dormitories",
      schoolsNote:"School types are added up before removing transfers between regions and municipalities, so their total is slightly higher than in the chart above.",
      flowShareColumn:"Share of stage (%)",
      flowShare:"share of this stage",
      scopeStatus:"The total is our own calculation from the accounts, not a single officially published figure.",
      scopeIncluded:"It includes what the Ministry of Education, regions and municipalities spent on education (budget paragraphs 31 and 32) in current 2025 prices. Money that offices only pass on to each other is counted once. It excludes research, other ministries and what families pay.",
      title:"Education in Czechia: regions and municipalities spend four of every five koruna",
      leadStatic:"About three quarters of what regions and municipalities spent on education in 2025 was sent to them by the ministry.",
      currencyControl:"Currency",
      flowNav:"Money flow",
      schoolsNav:"School types",
      regionsNav:"Regions",
      capacityNav:"Pupils per teacher",
      methodNav:"Method",
      flowChartTitle:"Who pays for education, who spends the money and where it ends up",
      stagePays:"Who pays",
      stageSpends:"Who spends it",
      stageEnds:"Where it ends up",
      flowMinistry:"Ministry of Education",
      flowOwn:"Own and other sources",
      flowLocal:"Regions and municipalities",
      flowDirect:"Ministry directly",
      flowPrimary:"Primary schools",
      flowSecondary:"Secondary schools",
      flowPreschool:"Preschools",
      flowOtherSchools:"Other schools and services",
      flowUniversities:"Universities",
      flowOtherDirect:"Other ministry spending",
      flowOwnMeta:"calculated: net regional and municipal spending minus the ministry transfer",
      flowLocalMeta:"after removing transfers between regions and municipalities",
      flowGrossMeta:"before removing transfers between regions and municipalities",
      flowHint:"Hover over or select a bar to see its flows",
      flowNote:"2025 actual spending, rounded.",
      flowColumn:"Stage",
      flowItem:"Item",
      flowError:"The chart could not be loaded. The amounts are in the table below.",
      flowDefinition:"Consolidated public spending on education (budget paragraphs 31 and 32), 2025.",
      flowExcludes:"Education research and spending by other ministries.",
      flowCaveat:"School types are shown before removing transfers between regions and municipalities. Own and other sources are a calculated remainder, not a measure of local tax revenue.",
      systemTitle:"What the total includes, and why other totals differ",
      systemIntro:"The ministry budget is not the same as all public spending on education. Each of these figures measures something different.",
      regionRoute:"How regions account for the money",
      schoolsTitle:"Primary schools take half of what regions and municipalities spend on education",
      schoolsIntro:"Actual 2025 spending by regions and municipalities, including Prague. Universities are almost absent here because the ministry pays them directly.",
      regionsTitlePerLearner:"What the 13 regions spend per learner differs by at most 16%",
      regionsTitleTotal:"Regions with the most learners spend the most in total",
      regionsIntro:"Prague is shown apart because it also pays what municipalities pay elsewhere.",
      coverageTitle:"Which other countries publish education accounts",
      coverageIntro:"The full money flow is shown for Czechia only so far. This list shows which official sources other countries offer.",
      countryHead:"Country",
      statusHead:"Status",
      detailHead:"What exists / what is missing",
      sourceHead:"Source",
      methodTitle:"How we arrived at the figures",
      methodIntro:"Spending is the actual 2025 outcome from the accounts, in current prices.",
      stateApproved:"Approved state funding",
      chapterActual:"Actual Ministry chapter spending",
      consolidated:"All public education",
      withResearch:"Including education R&D",
      approvedNote:"plan · state sources only",
      chapterNote:"includes research, youth and other functions",
      consolidatedNote:"central + local, each transfer counted once",
      researchNote:"broader research perimeter",
      reconcileLead:"Do not add",
      reconcileMiddle:"Both contain the same",
      reconcileTail:"in transfers. Removing them produces",
      nonOwned:"Organisations founded by others",
      ownedTransfers:"Own organisations, grants passed on",
      ownedContributions:"Own organisations, regional contribution",
      otherRouting:"Other spending and investment",
      tier:"School type",
      total:"Total",
      ready:"Usable now",
      download:"Official download",
      online:"Online but fragmented",
      all:"All",
      source:"Source",
      method1:"What counts as education",
      method1p:"Czech budget paragraphs 31 and 32. Education R&D is shown separately.",
      method2:"Regions and municipalities together",
      method2p:"Prague city districts are not counted twice. Transfers within local government are removed once.",
      method3:"State, regions and municipalities together",
      method3p:"Final municipal and regional expenditure plus direct Ministry spending net of transfers to local government.",
      loadError:"Education report data could not be loaded.",
      capacityTitle:"Czechia 2025/26: learners, schools and teachers by school type",
      capacityCategory:"Category",
      capacityPeriod:"Period",
      capacityLearners:"Pupils / students",
      capacityUnits:"Schools / institutions",
      capacityFte:"Teachers, full-time equivalent",
      capacityRatio:"Learners per teacher",
      capacityBoundary:"A school offering several types is counted in each, so this is not a count of buildings. A learner enrolled in two types is counted twice. For state universities we have no comparable staff figure.",
      benchmarkTitle:"Czech primary teachers have more pupils each than those in five other countries",
      benchmarkIntro:"How many pupils there are for each teacher, counted as full-time (Eurostat, 2024). This is not the number of children in a class.",
      benchmarkBoundary:"Primary covers grades 1 to 5 in Czechia. The Czech table below counts whole primary schools, both stages, in 2025/26, which is why it shows 13.1 learners per teacher. Where Eurostat withholds a ratio (Switzerland), we derive it from the same official full-time-equivalent figures.",
      enrolments:"pupils and students",
      teachingFte:"teachers and academics, full-time equivalent",
      categoryUnits:"schools and institutions by type",
      notAvailable:"not reported",
      peerMedian:"the middle value (median) of the other five countries,",
      leaner:"More pupils per teacher than elsewhere",
      denser:"Fewer pupils per teacher than elsewhere",
      middle:"Close to the middle of the other countries",
      highest:"has the highest ratio of the six countries.",
      lowest:"has the lowest ratio of the six countries.",
      above:"more than",
      below:"fewer than",
      pupilsPerTeacher:"pupils per full-time teacher",
      benchmarkSource:"Eurostat UOE",
      countryControl:"Highlighted country",
      countryLoadKicker:"pupils, teachers and schools",
      countryLoadBoundary:"Learners and personnel are harmonised Eurostat indicators. Institution counts come from official country registers; period, scope and cross-level double-counting are preserved below.",
      studentHeadcount:"Students",
      studentFte:"Students, full-time equivalent",
      loadedLearners:"levels with student counts",
      loadedTeachers:"with teachers",
      loadedInstitutions:"with institution counts",
      nationalPending:"not available yet",
      derivedRatio:"derived from official Eurostat FTE observations",
      institutionPeriod:"Institution period",
      ratesNote:"Converted at 2024 reference rates, IMF WEO.",
      missingBenchmark:"No comparable ratio is reported for this country and level.",
      perLearner:"Per learner",
      regionView:"Spending view",
      regionLearners:"learners",
      perLearnerUnit:"per learner / year",
      regionScopeLead:"The 13 regions exclude what municipalities spend themselves, together",
      regionScopeTail:"Prague is both a municipality and a region, so its bar includes that spending and is not directly comparable.",
      regionPerLearnerNote:"All regional spending is divided by the number of children and students in kindergartens, primary and secondary schools, conservatories and higher vocational schools in the region (all founders and study forms, no universities). Each colour uses the same denominator. The average is the spending of the 13 regions divided by all their learners. Spending is for calendar year 2025, enrolment for school year 2025/26. This is not the full cost per learner or an efficiency ranking."
    }
  }[lang];
  // Czech wording of the national register definitions; the data file carries English.
  const institutionCs={
    CZE:"Jedinečné identifikátory vzdělávacích služeb s uvedeným stupněm ISCED; služba s více stupni se započítá v každém z nich.",
    CHE:"Národní součty veřejných i soukromých institucí; škola s více stupni se započítá v každém z nich. Primární stupeň 1–2 řadíme do předškolního vzdělávání, primární stupeň 3–8 do primárního.",
    SWE:"Identifikátory služeb GISCO podle stupně ISCED až po vyšší sekundární; terciární stupeň tvoří 50 poskytovatelů ze seznamu švédského úřadu pro vysoké školství. Služba s více stupni může být ve více řádcích.",
    DNK:"Identifikátory služeb GISCO pro ISCED 1–3; předškolní stupeň tvoří zařízení denní péče a sdílené režimy v roce 2024, terciární devět univerzit z tabulky INST20 dánského statistického úřadu.",
    FIN:"Národní typy institucí přiřazené ke stupňům ISCED. Základní školy uvádíme u předškolního, primárního i nižšího sekundárního stupně, protože je registr vede jako jeden typ; předškolní výuka jen v zařízeních denní péče v registru není.",
    NOR:"Identifikátory služeb GISCO pro ISCED 1–3; předškolní stupeň tvoří všechny veřejné a soukromé mateřské školy v roce 2024. Terciární stupeň je 21 státních univerzit a vysokých škol z klíčových údajů HK-dir za rok 2024; soukromí poskytovatelé v počtu nejsou."
  };
  // Czech titles and scopes for data.sources, in the same order.
  const sourcesCs=[
    ["FIN 1-12 OSS 2025","Skutečné výdaje kapitoly 333, Ministerstvo školství"],
    ["FIN 2-12 M 2025","Skutečné výdaje obcí a krajů"],
    ["Státní rozpočet v kontextu výkonnosti","Schválené státní financování školství"],
    ["OECD Education Finance","Pokrytí mezinárodního srovnání"],
    ["ČSÚ / MŠMT, Školy a školská zařízení 2025/26","Žáci, školy a učitelské úvazky od mateřských po vyšší odborné školy"],
    ["ČSÚ, Vysoké školy 2025","Studenti a instituce vysokých škol"],
    ["ČSÚ, Pracovníci a mzdy ve vzdělávání","Akademičtí pracovníci vysokých škol, přepočtené úvazky"],
    ["Eurostat, počet žáků a studentů na učitele","Harmonizované poměry za rok 2024 a výchozí úvazky podle stupně ISCED"]
  ];
  document.querySelectorAll("[data-edu-copy]").forEach(node=>{const value=copy[node.dataset.eduCopy];if(value)node.textContent=value});
  window.psdLanguageReady?.();
  const $=selector=>document.querySelector(selector);
  const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const n=(value,digits=1)=>new Intl.NumberFormat(lang==="en"?"en-US":"cs-CZ",{minimumFractionDigits:digits,maximumFractionDigits:digits}).format(value);
  const currencyRates={CZK:1,EUR:0.924167762909/23.2168040498,USD:1/23.2168040498};
  const storedCurrency=(()=>{try{return localStorage.getItem("psd-municipal-currency")}catch{return null}})();
  const requestedCountry=new URLSearchParams(location.search).get("code")?.toUpperCase();
  let data,state={regionMode:new URLSearchParams(location.search).get("regionMetric")==="total"?"total":"per-learner",coverage:"all",capacityLevel:"primary",capacityCountry:requestedCountry||"CZE",currency:currencyRates[storedCurrency]?storedCurrency:"CZK"};
  const amountLabel=()=>lang==="en"?`${state.currency} bn`:`mld. ${state.currency==="CZK"?"Kč":state.currency}`;
  const money=value=>n(value*currencyRates[state.currency],1);
  // IMF WEO October 2026, Czechia 2025: NGDPD 391.788868 bn USD / NGDPDPC 36,287.519408 USD.
  const RESIDENTS={value:391.788868e9/36287.519408,url:"https://data.imf.org/en/Datasets/WEO"};
  const unitName=()=>state.currency==="CZK"&&lang==="cs"?"Kč":state.currency;
  const pct=(value,digits=1)=>`${n(value,digits)}${lang==="en"?"%":" %"}`;
  const rails=new Map();
  // One table/CSV/source rail per chart; columns stay the same objects so units can change.
  function rail(slug,el,title,columns,rows,source){
    if(rails.has(slug)){rails.get(slug).refresh();return}
    if(window.PSDChart)rails.set(slug,PSDChart.register({slug,el,title,accessor:()=>({columns,rows}),exports:["csv"],embeddable:false,source}));
  }
  const amountText=value=>(lang==="en"?`${state.currency} ${money(value)}bn`:`${money(value)} ${amountLabel()}`).replaceAll(" ","\u00a0");
  const label=row=>row[lang==="en"?"label_en":"label_cs"];
  // Everyday names for the Eurostat levels; the ISCED code stays in the note under the buttons.
  const levelNames={preprimary:["Kindergarten","Mateřská škola"],primary:["Primary","1. stupeň základní školy"],lower_secondary:["Lower secondary","2. stupeň základní školy"],upper_secondary:["Upper secondary","Střední škola"],tertiary:["Higher education","Vysoké a vyšší odborné školy"]};
  const levelName=level=>levelNames[level.id]?.[lang==="en"?0:1]||label(level);
  const name=row=>row[lang==="en"?"name_en":"name_cs"];
  const bn=value=>`${money(value)} <small>${amountLabel()}</small>`;

  function kpi(label,value,note,primary=false){return `<article class="${primary?"primary":""}"><span>${label}</span><strong>${bn(value)}</strong><small>${note}</small></article>`}
  function renderSystem(){
    const h=data.headline,m=data.ministry,l=data.local;
    const totalText=`<span id="hero-total">${amountText(h.consolidated_education_czk_bn)}</span>`,localText=amountText(l.net_czk_bn);
const share=m.education_local_transfers_czk_bn/l.net_czk_bn,transferText=amountText(m.education_local_transfers_czk_bn);
    // Residents implied by one IMF release (see RESIDENTS); shown to two digits only.
    const perResident=new Intl.NumberFormat(lang==="en"?"en-US":"cs-CZ",{maximumSignificantDigits:2}).format(h.consolidated_education_czk_bn*1e9/RESIDENTS.value*currencyRates[state.currency]);
    const resident=(lang==="en"?`${state.currency} ${perResident}`:`${perResident} ${unitName()}`).replaceAll(" ","\u00a0");
    $("#education-lead").innerHTML=lang==="en"
      ?`They spent ${localText} of ${totalText} in ${data.period.year}. The ministry sent them ${transferText} of it, or ${n(share*100,0)}%. All public spending on education comes to about ${resident} per resident.`
      :`V roce ${data.period.year} vydaly ${localText} z celkových ${totalText}. Ministerstvo jim z toho poslalo ${transferText}, tedy ${n(share*100,0)} %. Všechny veřejné výdaje na školství vycházejí asi na ${resident} na obyvatele.`;
    $("#education-scope").innerHTML=`<p>${copy.scopeIncluded} <strong>${copy.scopeStatus}</strong></p><p>${lang==="en"?`Per resident: the total divided by ${n(RESIDENTS.value/1e6,2)} million people in 2025, which is nominal GDP divided by GDP per person in the`:`Na obyvatele: součet dělený ${n(RESIDENTS.value/1e6,2)} milionu lidí v roce 2025, tedy nominální HDP dělený HDP na osobu z databáze`} <a href="${RESIDENTS.url}" target="_blank" rel="noopener">IMF World Economic Outlook, ${lang==="en"?"October":"říjen"} 2026 ↗</a>.</p>`;
    $("#education-kpis").innerHTML=kpi(copy.stateApproved,h.approved_state_education_czk_bn,copy.approvedNote)+kpi(copy.chapterActual,m.chapter_actual_czk_bn,copy.chapterNote)+kpi(copy.consolidated,h.consolidated_education_czk_bn,copy.consolidatedNote,true)+kpi(copy.withResearch,h.consolidated_including_research_czk_bn,copy.researchNote);
    $("#education-reconcile").innerHTML=`${copy.reconcileLead} <strong>${bn(m.chapter_actual_czk_bn)}</strong> + <strong>${bn(l.net_czk_bn)}</strong>. ${copy.reconcileMiddle} <strong>${bn(m.education_local_transfers_czk_bn)}</strong> ${copy.reconcileTail} <strong>${bn(h.consolidated_education_czk_bn)}</strong>.`;
  }
  // One adapter model feeds the chart, its table and the CSV. The local remainder is
  // net local spending minus the ministry transfer, never a tax-revenue observation.
  function flowModel(){
    const m=data.ministry,l=data.local,transfer=m.education_local_transfers_czk_bn,direct=m.education_actual_czk_bn-transfer;
    const byLevel=Object.fromEntries(l.levels.map(row=>[row.id,row.amount_czk_bn])),main=["primary","secondary","preschool"];
    const otherSchools=l.levels.filter(row=>!main.includes(row.id)).reduce((sum,row)=>sum+row.amount_czk_bn,0),netShare=l.net_czk_bn/l.gross_czk_bn;
    const rate=currencyRates[state.currency],node=(id,labelText,value,color,extra={})=>({id,label:labelText,amount:value*rate,color,...extra});
    const green="#a8b63f",dark="#5f6a2a",grey="#8b8d83";
    const stages=[
      {label:copy.stagePays,nodes:[node("ministry",copy.flowMinistry,m.education_actual_czk_bn,dark),node("own",copy.flowOwn,l.net_czk_bn-transfer,grey,{meta:copy.flowOwnMeta})]},
      {label:copy.stageSpends,nodes:[node("local",copy.flowLocal,l.net_czk_bn,green,{meta:copy.flowLocalMeta}),node("direct",copy.flowDirect,direct,dark)]},
      {label:copy.stageEnds,nodes:[
        node("primary",copy.flowPrimary,byLevel.primary,green,{meta:copy.flowGrossMeta}),
        node("secondary",copy.flowSecondary,byLevel.secondary,green,{meta:copy.flowGrossMeta,stripColor:"#171918"}),
        node("preschool",copy.flowPreschool,byLevel.preschool,green,{meta:copy.flowGrossMeta,stripColor:"#cdd58f"}),
        node("other-schools",copy.flowOtherSchools,otherSchools,green,{meta:copy.flowGrossMeta,stripColor:grey}),
        node("universities",copy.flowUniversities,m.higher_education_direct_czk_bn,dark),
        node("other-direct",copy.flowOtherDirect,m.other_direct_education_czk_bn,dark,{stripColor:"#d2ccc1"})]}
    ];
    for(const stage of stages){const total=stage.nodes.reduce((sum,row)=>sum+row.amount,0);for(const row of stage.nodes){row.share=row.amount/total*100;row.meta=[`${pct(row.share,0)} ${copy.flowShare}`,row.meta].filter(Boolean).join(" · ");}}
    const link=(from,to,value,fromValue=value)=>({from,to,value:value*rate,fromValue:fromValue*rate});
    const links=[link("ministry","local",transfer),link("ministry","direct",direct),link("own","local",l.net_czk_bn-transfer),
      ...[["primary",byLevel.primary],["secondary",byLevel.secondary],["preschool",byLevel.preschool],["other-schools",otherSchools]].map(([id,value])=>link("local",id,value,value*netShare)),
      link("direct","universities",m.higher_education_direct_czk_bn),link("direct","other-direct",m.other_direct_education_czk_bn)];
    return {stages,links};
  }
  // The table and CSV keep the columns they were registered with, so the unit is
  // updated on this same object whenever the currency changes.
  const flowColumns=[{key:"stage",label:copy.flowColumn},{key:"item",label:copy.flowItem},{key:"amount",label:"",numeric:true},{key:"share",label:copy.flowShareColumn,numeric:true}];
  const flowRows=()=>flowModel().stages.flatMap(stage=>stage.nodes.map(node=>({stage:stage.label,item:node.label,amount:n(node.amount,1),share:n(node.share,1)})));
  let flowRail;
  async function renderFlow(){
    const {stages,links}=flowModel(),l=data.local,h=data.headline,m=data.ministry,direct=m.education_actual_czk_bn-m.education_local_transfers_czk_bn;
    const host=$("#education-flow"),gross=amountText(l.gross_czk_bn),transfers=(l.gross_czk_bn-l.net_czk_bn)*currencyRates[state.currency],digits=transfers<.1?2:1;
    const internal=lang==="en"?`${state.currency} ${n(transfers,digits)}bn`:`${n(transfers,digits)} ${amountLabel()}`,rounded=value=>Math.round(value*currencyRates[state.currency]*10);
    const gap=rounded(l.net_czk_bn)+rounded(direct)!==rounded(h.consolidated_education_czk_bn);
    flowColumns[2].label=amountLabel();
    $("#education-flow-note").textContent=(lang==="en"
      ?`${data.period.year} actual spending in ${amountLabel()}, current prices, rounded${gap?`, so ${money(l.net_czk_bn)} and ${money(direct)} add up to ${money(h.consolidated_education_czk_bn)}`:""}. Own and other sources are what is left after the ministry transfer, not a measure of local taxes. School types add up to ${gross}, before ${internal} of transfers between regions and municipalities is removed. ${copy.scopeStatus}`
      :`Skutečné výdaje ${data.period.year} v ${amountLabel()}, běžné ceny, zaokrouhleno${gap?`, proto ${money(l.net_czk_bn)} a ${money(direct)} dává ${money(h.consolidated_education_czk_bn)}`:""}. Vlastní a další zdroje jsou zbytek po odečtení transferu ministerstva, neměří místní daně. Typy škol dávají dohromady ${gross}, před odečtením ${internal} transferů mezi kraji a obcemi. ${copy.scopeStatus}`)+(state.currency==="CZK"?"":` ${copy.ratesNote}`);
    try{
      const plot=await window.PSDPlotReady;
      plot.render(host,{type:"funding-flow",stages,links,title:copy.flowChartTitle,unit:amountLabel(),locale:lang==="en"?"en-US":"cs-CZ",hint:copy.flowHint,tableColumns:flowColumns,rows:flowRows()});
    }catch(error){console.error("education flow",error);host.innerHTML=`<p class="education-flow-error">${copy.flowError}</p>`}
    if(!flowRail&&window.PSDChart)flowRail=PSDChart.register({slug:"education-money-flow",el:$("#flow"),title:copy.flowChartTitle,accessor:()=>({columns:flowColumns,rows:flowRows}),exports:["csv","png"],embeddable:false,
      source:{name:"FIN 1-12 OSS + FIN 2-12 M",url:data.sources[0].url,definition:copy.flowDefinition,excludes:copy.flowExcludes,caveat:copy.flowCaveat,vintage:"outturn",edition:String(data.period.year)}});
    else flowRail?.refresh();
  }
  function routeRows(rows){const max=Math.max(...rows.map(row=>row.value));return rows.map(row=>`<div class="route-row"><span>${row.label}</span><span class="track"><i style="width:${row.value/max*100}%"></i></span><strong>${money(row.value)}</strong></div>`).join("")}
  function renderRouting(){
    const r=data.local.regional_routing,regionTotal=data.local.government_tiers.find(row=>row.id==="regions").total_czk_bn+data.local.government_tiers.find(row=>row.id==="prague").total_czk_bn;
        const owned=r.transfers_to_owned_organisations_czk_bn+r.contributions_to_owned_organisations_czk_bn;
    $("#regional-routing").innerHTML=routeRows([{label:copy.nonOwned,value:r.to_non_owned_organisations_czk_bn},{label:copy.ownedTransfers,value:r.transfers_to_owned_organisations_czk_bn},{label:copy.ownedContributions,value:r.contributions_to_owned_organisations_czk_bn},{label:copy.otherRouting,value:Math.max(0,regionTotal-r.to_non_owned_organisations_czk_bn-owned)}])+`<p class="chart-source"><span>${copy.source}:</span> FIN 2-12 M · ${data.period.year} · ${amountLabel()}</p>`;
  }
  const levelColumns=[{key:"type",label:copy.tier},{key:"municipalities",label:copy.tierMunicipalities,numeric:true},{key:"regions",label:copy.tierRegions,numeric:true},{key:"prague",label:copy.tierPrague,numeric:true},{key:"total",label:"",numeric:true},{key:"share",label:"%",numeric:true}];
  const levelRows=()=>{
    const l=data.local,tier=id=>l.government_tiers.find(row=>row.id===id),tiers=["municipalities","regions","prague"];
    const rows=[...l.levels].sort((a,b)=>b.amount_czk_bn-a.amount_czk_bn).map(row=>({type:label(row),...Object.fromEntries(tiers.map(id=>[id,money(tier(id).levels[row.id]||0)])),total:money(row.amount_czk_bn),share:n(row.share_pct,1)}));
    return [...rows,{type:copy.total,...Object.fromEntries(tiers.map(id=>[id,money(tier(id).total_czk_bn)])),total:money(l.gross_czk_bn),share:n(100,1)}];
  };
  function renderLevels(){
    const rows=[...data.local.levels].sort((a,b)=>b.amount_czk_bn-a.amount_czk_bn),max=rows[0].amount_czk_bn;
    const hints={services:copy.hintServices,institutional:copy.hintInstitutional,higher:copy.hintHigher};
    $("#education-level-chart").innerHTML=rows.map(row=>`<div class="education-level-row"><span>${esc(label(row))}<small>${pct(row.share_pct)}${hints[row.id]?` · ${hints[row.id]}`:""}</small></span><span class="track"><i style="width:${row.amount_czk_bn/max*100}%"></i></span><strong>${money(row.amount_czk_bn)}</strong></div>`).join("")+`<p class="chart-source"><span>${copy.source}:</span> FIN 2-12 M · ${data.period.year} · ${amountLabel()}</p>`;
    levelColumns[4].label=`${copy.total}, ${amountLabel()}`;
    const cells=levelColumns.slice(0,5);
    $("#education-tier-table").innerHTML=`<h3>${copy.tierTitle}</h3><p>${copy.tierIntro}</p><table><thead><tr>${cells.map((column,i)=>`<th scope="col">${i===4?copy.total:column.label}</th>`).join("")}</tr></thead><tbody>${levelRows().map(row=>`<tr>${cells.map(column=>`<td>${esc(row[column.key])}</td>`).join("")}</tr>`).join("")}</tbody></table><p class="chart-source"><span>${copy.source}:</span> FIN 2-12 M · ${data.period.year} · ${amountLabel()}</p>`;
    rail("education-school-types",$("#school-types-figure"),copy.schoolChartTitle,levelColumns,levelRows,{name:"FIN 2-12 M",url:data.sources[1].url,definition:copy.schoolsIntro,caveat:copy.schoolsNote,vintage:"outturn",edition:String(data.period.year)});
  }
  function renderCapacity(){
    const c=data.capacity;
    $("#capacity-kpis").innerHTML=`<article><strong>${n(c.headline_enrolments,0)}</strong><span>${copy.enrolments}</span></article><article><strong>${n(c.measured_teaching_fte,0)}</strong><span>${copy.teachingFte}</span></article><article><strong>${n(c.category_units,0)}</strong><span>${copy.categoryUnits}</span></article>`;
    $("#capacity-body").innerHTML=c.categories.map(row=>`<tr><td><strong>${esc(row[lang==="en"?"label_en":"label_cs"])}</strong></td><td>${esc(row.period)}</td><td>${n(row.learners,0)}</td><td>${n(row.schools_or_institutions,0)}</td><td>${row.teaching_fte==null?`<span class="capacity-na">${copy.notAvailable}</span>`:n(row.teaching_fte,1)}</td><td>${row.learners_per_teaching_fte==null?"—":n(row.learners_per_teaching_fte,1)}</td></tr>`).join("");
    const levels=c.benchmark.levels;
    $("#capacity-toolbar").innerHTML=levels.map(level=>`<button type="button" class="${state.capacityLevel===level.id?"active":""}" data-capacity-level="${level.id}" aria-pressed="${state.capacityLevel===level.id}">${esc(levelName(level))}</button>`).join("");
    $("#capacity-toolbar").querySelectorAll("button").forEach(button=>button.addEventListener("click",()=>{state.capacityLevel=button.dataset.capacityLevel;renderCapacityBenchmark()}));
    renderCapacityBenchmark();
    renderCapacityCountry();
    renderBenchmarkSummary();
  }
  // The heading is about one level, so the text beside it states where Czechia stands at the others.
  function renderBenchmarkSummary(){
    const levels=data.capacity.benchmark.levels,stand=levels.map(level=>{const values=level.observations.map(row=>row.value),value=level.observations.find(row=>row.code==="CZE").value;return {id:level.id,value,rank:1+values.filter(other=>other>value).length,count:values.length};});
    const upper=stand.find(row=>row.id==="upper_secondary"),fromBottom=upper.count-upper.rank+1;
    $("#benchmark-other-levels").textContent=lang==="en"
      ?`It is not the same at every level: in upper secondary schools Czechia has ${n(upper.value,1)}, the ${fromBottom===1?"lowest":fromBottom===2?"second lowest":`${upper.rank}th highest`} of the six.`
      :`Neplatí to na všech stupních: na středních školách má Česko ${n(upper.value,1)}, ${fromBottom===1?"nejméně":fromBottom===2?"druhou nejnižší hodnotu":`${upper.rank}. nejvyšší hodnotu`} ze šesti zemí.`;
    const countries=levels[0].observations,columns=[{key:"country",label:copy.benchmarkCountry},...levels.map(level=>({key:level.id,label:levelName(level),numeric:true}))];
    rail("education-pupils-per-teacher",$("#capacity-benchmark-figure"),copy.chartTableTitle,columns,()=>countries.map(country=>({country:name(country),...Object.fromEntries(levels.map(level=>{const value=level.observations.find(row=>row.code===country.code)?.value;return [level.id,value==null?copy.notAvailable:n(value,1)];}))})),{name:"Eurostat UOE",url:data.capacity.benchmark.source_url,definition:copy.benchmarkIntro,caveat:`${copy.benchmarkSelection} ${copy.benchmarkBoundary}`,edition:String(data.capacity.benchmark.period)});
  }
  function median(values){const ordered=[...values].sort((a,b)=>a-b),mid=Math.floor(ordered.length/2);return ordered.length%2?ordered[mid]:(ordered[mid-1]+ordered[mid])/2}
  function renderCapacityBenchmark(){
    const level=data.capacity.benchmark.levels.find(item=>item.id===state.capacityLevel)||data.capacity.benchmark.levels[0],reported=level.observations.filter(row=>row.value!=null),selected=level.observations.find(row=>row.code===state.capacityCountry)||level.observations[0],max=Math.max(...reported.map(row=>row.value))*1.08;
    $("#capacity-toolbar").querySelectorAll("button").forEach(button=>{const active=button.dataset.capacityLevel===level.id;button.classList.toggle("active",active);button.setAttribute("aria-pressed",String(active))});
    $("#capacity-level-note").textContent=copy[`levelNote_${level.id}`];
    const heading=`<span>${esc(name(selected))} · ${esc(levelName(level))}</span>`;
    if(selected.value==null)$("#capacity-insight").innerHTML=`${heading}<strong>${copy.notAvailable}</strong><p>${copy.missingBenchmark}</p>`;
    else{
      const values=reported.map(row=>row.value),peerMedian=median(reported.filter(row=>row.code!==selected.code).map(row=>row.value)),diff=selected.value-peerMedian;
      const verdict=Math.abs(diff/peerMedian)<.1?copy.middle:(diff>0?copy.leaner:copy.denser);
      const rank=selected.value===Math.max(...values)?copy.highest:selected.value===Math.min(...values)?copy.lowest:"";
      $("#capacity-insight").innerHTML=`${heading}<strong>${verdict}</strong><div><b>${n(selected.value,1)}</b><small>${copy.pupilsPerTeacher}</small></div><p>${lang==="en"?`${n(Math.abs(diff),1)} ${diff>=0?copy.above:copy.below} ${copy.peerMedian} ${n(peerMedian,1)}.`:`O ${n(Math.abs(diff),1)} ${diff>=0?copy.above:copy.below} ${copy.peerMedian} ${n(peerMedian,1)}.`} ${rank?`${esc(name(selected))} ${rank}`:""}</p>`;
    }
    $("#capacity-benchmark-chart").innerHTML=level.observations.map(row=>`<button type="button" class="capacity-benchmark-row ${row.code==="CZE"?"czech":""} ${row.value==null?"missing":""} ${row.code===state.capacityCountry?"selected":""}" data-capacity-country="${row.code}" aria-pressed="${row.code===state.capacityCountry}"><span>${esc(name(row))}</span><span class="capacity-track">${row.value==null?"":`<i style="width:${row.value/max*100}%"></i>`}</span><strong>${row.value==null?copy.notAvailable:n(row.value,1)}</strong></button>`).join("")+`<p class="chart-source"><span>${copy.source}:</span> <a href="${esc(data.capacity.benchmark.source_url)}" target="_blank" rel="noopener">${copy.benchmarkSource} · ${esc(data.capacity.benchmark.period)} ↗</a></p>`;
    $("#capacity-benchmark-chart").querySelectorAll("[data-capacity-country]").forEach(button=>button.addEventListener("click",()=>selectCountry(button.dataset.capacityCountry)));
  }
  function renderCapacityCountry(){
    const international=data.capacity.international,country=international.countries.find(row=>row.code===state.capacityCountry)||international.countries[0],coverage=country.coverage;
    $("#capacity-country-title").textContent=`${name(country)} · ${country.period}`;
$("#capacity-country-summary").textContent=[[coverage.learners_headcount,copy.loadedLearners],[coverage.teaching_fte,copy.loadedTeachers],[coverage.schools_or_institutions,copy.loadedInstitutions]].map(([count,text])=>`${count}/${international.level_count} ${text}`).join(" · ");
    $("#capacity-country-body").innerHTML=country.levels.map(row=>`<tr><td><strong>${esc(levelName(row))}</strong><small>${esc(row.isced)}</small></td><td>${row.learners_headcount==null?"—":n(row.learners_headcount,0)}</td><td>${row.learners_fte==null?"—":n(row.learners_fte,0)}</td><td>${row.teaching_fte==null?"—":n(row.teaching_fte,0)}</td><td>${row.schools_or_institutions==null?`<span class="capacity-na">${copy.nationalPending}</span>`:n(row.schools_or_institutions,0)}</td><td>${row.learners_per_teaching_fte==null?`<span class="capacity-na">${copy.notAvailable}</span>`:`<span title="${row.ratio_provenance==="derived_from_eurostat_fte"?esc(copy.derivedRatio):""}">${n(row.learners_per_teaching_fte,1)}${row.ratio_provenance==="derived_from_eurostat_fte"?"*":""}</span>`}</td></tr>`).join("");
    const source=country.institution_source,sourceNote=document.querySelector('[data-edu-copy="countryLoadBoundary"]');
    sourceNote.innerHTML=`${copy.countryLoadBoundary} <strong>${copy.institutionPeriod}: ${esc(lang==="cs"?source.period.replace(/^(\d{4}) register$/,"registr $1"):source.period)}.</strong> <a href="${esc(source.source_url)}" target="_blank" rel="noopener">${esc(source.source_title)} ↗</a> ${esc(lang==="cs"&&institutionCs[country.code]||source.definition)}`;
  }
  function selectCountry(code){
    const countries=data.capacity.international.countries;
    state.capacityCountry=countries.some(row=>row.code===code)?code:countries[0].code;
    $("#education-country").value=state.capacityCountry;
    const url=new URL(location.href);url.searchParams.set("code",state.capacityCountry);history.replaceState({},"",url);
    renderCapacityBenchmark();renderCapacityCountry();
  }
  function setupControls(){
    const countries=data.capacity.international.countries,countrySelect=$("#education-country"),currencySelect=$("#education-currency");
    if(!countries.some(row=>row.code===state.capacityCountry))state.capacityCountry=countries[0].code;
    countrySelect.innerHTML=countries.map(row=>`<option value="${row.code}">${esc(name(row))}</option>`).join("");
    countrySelect.value=state.capacityCountry;currencySelect.value=state.currency;
    countrySelect.addEventListener("change",()=>selectCountry(countrySelect.value));
    currencySelect.addEventListener("change",()=>{state.currency=currencySelect.value;try{localStorage.setItem("psd-municipal-currency",state.currency)}catch{}renderSystem();renderFlow();renderRouting();renderLevels();renderRegions()});
  }
  function setupRegionTabs(){
    const tabs=$("#education-region-tabs");
    tabs.setAttribute("aria-label",copy.regionView);
    const buttons=[...tabs.querySelectorAll("button")];
    const select=button=>{
      state.regionMode=button.dataset.regionMode;
      const url=new URL(location.href);
      if(state.regionMode==="per-learner")url.searchParams.delete("regionMetric");
      else url.searchParams.set("regionMetric",state.regionMode);
      history.replaceState(null,"",url);
      renderRegions();
    };
    buttons.forEach((button,index)=>{
      button.addEventListener("click",()=>select(button));
      button.addEventListener("keydown",event=>{
        const next=event.key==="Home"?0:event.key==="End"?buttons.length-1:event.key==="ArrowRight"?(index+1)%buttons.length:event.key==="ArrowLeft"?(index+buttons.length-1)%buttons.length:null;
        if(next===null)return;
        event.preventDefault();buttons[next].focus();select(buttons[next]);
      });
    });
  }
  const regionColumns=[];
  function setupRegionTable(){
    regionColumns.push({key:"region",label:copy.regionTable},{key:"learners",label:copy.regionLearnersColumn,numeric:true},{key:"perLearner",name:copy.total,amount:true,perLearner:true,numeric:true},{key:"total",name:copy.total,amount:true,numeric:true},...data.local.levels.map(row=>({key:row.id,name:label(row),amount:true,numeric:true})));
  }
  const regionRows=()=>data.local.regions.map(row=>{const count=data.regionalLearners.regions.find(item=>item.id===row.id)?.learners;
    return {region:name(row),learners:count?n(count,0):"—",perLearner:count?n(row.total_czk_bn*1e9/count*currencyRates[state.currency],0):"—",total:n(row.total_czk_bn*currencyRates[state.currency],2),...Object.fromEntries(data.local.levels.map(level=>[level.id,n((row.levels[level.id]||0)*currencyRates[state.currency],2)]))};});
  function renderRegions(){
    const perLearner=state.regionMode==="per-learner";
    const learners=new Map(data.regionalLearners.regions.map(row=>[row.id,row.learners]));
    const value=row=>perLearner?(learners.get(row.id)>0?row.total_czk_bn*1e9/learners.get(row.id):null):row.total_czk_bn;
    const formatted=amount=>amount===null?"—":perLearner?n(amount*currencyRates[state.currency],0):money(amount);
    const unit=perLearner?`${state.currency==="CZK"&&lang==="cs"?"Kč":state.currency} ${copy.perLearnerUnit}`:amountLabel();
    $("#education-region-tabs").querySelectorAll("button").forEach(button=>{
      const active=button.dataset.regionMode===state.regionMode;
      button.setAttribute("aria-selected",String(active));button.tabIndex=active?0:-1;
    });
    $("#education-region-panel").setAttribute("aria-labelledby",perLearner?"region-tab-per-learner":"region-tab-total");
    $("#education-region-unit").textContent=`${unit} · ${data.period.year}${perLearner?` · ${lang==="en"?"enrolment":"počty žáků"} ${data.regionalLearners.period}`:""}`;
    const municipal=data.local.government_tiers.find(row=>row.id==="municipalities").total_czk_bn,prague=row=>row.id==="00064581";
    const others=data.local.regions.filter(row=>!prague(row)).sort((a,b)=>value(b)-value(a)),top=others[0],low=others.at(-1),capital=data.local.regions.find(prague);
    const spread=Math.round((value(top)/value(low)-1)*100),shown=amount=>perLearner?(lang==="en"?`${state.currency} ${formatted(amount)}`:`${formatted(amount)} ${unitName()}`):amountText(amount);
    $("#education-regions-title").textContent=perLearner?(lang==="en"?`What the 13 regions spend per learner differs by at most ${spread}%`:`Výdaje 13 krajů na žáka se liší nejvýše o ${spread} %`):copy.regionsTitleTotal;
    $("#education-regions-intro").textContent=lang==="en"
      ?`From ${shown(value(low))} in ${name(low)} to ${shown(value(top))} in ${name(top)}${perLearner?" per child, pupil or student a year":""}. ${copy.regionsIntro}`
      :`Od ${shown(value(low))} (${name(low)}) po ${shown(value(top))} (${name(top)})${perLearner?" na dítě, žáka nebo studenta za rok":""}. ${copy.regionsIntro}`;
    $("#education-region-note").innerHTML=`<strong>${copy.regionScopeLead} ${amountText(municipal)}. ${copy.regionScopeTail}</strong>`;
    const keys=["primary","secondary","preschool","services"],labelMap=Object.fromEntries(data.local.levels.map(row=>[row.id,row[lang==="en"?"label_en":"label_cs"]]));
    $("#region-legend").innerHTML=keys.map(key=>`<span><i class="seg-${key}"></i>${esc(labelMap[key])}</span>`).join("")+`<span><i class="seg-other"></i>${esc(labelMap.other)}</span>`;
    const rows=[...data.local.regions].sort((a,b)=>prague(a)-prague(b)||(value(b)??-1)-(value(a)??-1)),max=Math.max(0,...rows.map(row=>value(row)??0));
    const average=perLearner?{id:"average",name_en:copy.regionAverage,name_cs:copy.regionAverage,total_czk_bn:others.reduce((sum,row)=>sum+row.total_czk_bn,0),levels:Object.fromEntries(keys.map(key=>[key,others.reduce((sum,row)=>sum+(row.levels[key]||0),0)]))}:null;
    if(average){learners.set("average",others.reduce((sum,row)=>sum+learners.get(row.id),0));rows.splice(13,0,average);}
    $("#education-region-chart").innerHTML=rows.map(row=>{
      const amount=value(row),count=learners.get(row.id),used=keys.reduce((sum,key)=>sum+(row.levels[key]||0),0),other=Math.max(0,row.total_czk_bn-used);
      const width=part=>amount===null||!max||!row.total_czk_bn?0:part/row.total_czk_bn*amount/max*100;
      const segment=(key,part)=>`<i class="seg-${key}" style="width:${width(part)}%" title="${esc(labelMap[key])}: ${formatted(perLearner?(count>0?part*1e9/count:null):part)} ${esc(unit)}"></i>`;
      const segments=keys.map(key=>segment(key,row.levels[key]||0)).join("")+segment("other",other);
      return `<div class="${row===average?"region-row region-row-average":`region-row${prague(row)?" region-row-prague":""}`}" data-region-id="${esc(row.id)}"><span>${esc(row[lang==="en"?"name_en":"name_cs"])}${perLearner?`<small>${row===average?`${copy.together} `:""}${count>0?n(count,0):"—"} ${copy.regionLearners}</small>`:""}</span><span class="region-stack" aria-hidden="true">${segments}</span><strong aria-label="${formatted(amount)} ${esc(unit)}">${formatted(amount)}</strong></div>`;
    }).join("")+`<p class="chart-source"><span>${copy.source}:</span> FIN 2-12 M · ${unit}${perLearner?` · <a href="${esc(data.regionalLearners.source_url)}" target="_blank" rel="noopener">ČSÚ / MŠMT ${esc(data.regionalLearners.period)}</a>`:""}</p>`;
    regionColumns.forEach(column=>{if(column.amount)column.label=`${column.name}, ${column.perLearner?`${unitName()} ${copy.perLearnerUnit}`:amountLabel()}`});
    rail("education-regions",$("#education-region-panel"),copy.regionChartTitle,regionColumns,regionRows,{name:"FIN 2-12 M; ČSÚ / MŠMT",url:data.sources[1].url,definition:copy.regionPerLearnerNote,caveat:`${copy.regionScopeLead} ${amountText(municipal)}. ${copy.regionScopeTail}`,vintage:"outturn",edition:String(data.period.year)});
  }
  const statusLabel=status=>copy[status];
  function renderCoverage(){
    const c=data.coverage;
    const filters=["all","ready","download","online"];
    $("#coverage-toolbar").innerHTML=filters.map(key=>`<button type="button" class="${state.coverage===key?"active":""}" data-coverage="${key}">${statusLabel(key)}</button>`).join("");
    $("#coverage-toolbar").querySelectorAll("button").forEach(button=>button.addEventListener("click",()=>{state.coverage=button.dataset.coverage;renderCoverage()}));
    const rows=c.countries.filter(row=>state.coverage==="all"||row.status===state.coverage);
    $("#coverage-body").innerHTML=rows.map(row=>`<tr><td>${esc(row[lang==="en"?"name_en":"name_cs"])}</td><td><span class="coverage-status ${row.status}">${statusLabel(row.status)}</span></td><td>${esc(row[lang==="en"?"note_en":"note_cs"])}</td><td><a href="${esc(row.source_url)}" target="_blank" rel="noopener">↗</a></td></tr>`).join("");
  }
  function renderMethod(){
$("#education-method-grid").innerHTML=[[copy.method1,copy.method1p],[copy.method2,copy.method2p],[copy.method3,`${copy.method3p} ${copy.scopeStatus}`]].map(([title,text])=>`<article><h3>${title}</h3><p>${text}</p></article>`).join("");
    if(data.schoolFunding2026) {
      const f=data.schoolFunding2026;
      $("#education-method-grid").insertAdjacentHTML("beforeend",`<article><h3>${lang==="en"?"School allocations for 2026":"Rozpis prostředků školám na rok 2026"}</h3><p>${new Intl.NumberFormat(lang).format(f.entity_count)} ${lang==="en"?"legal school entities":"školských právnických osob"} · ${new Intl.NumberFormat(lang,{maximumFractionDigits:2}).format(f.allocation_czk/1e9)} ${lang==="en"?"CZK bn allocated. Pedagogical work and specified vocational preparation; excludes further regional allocations. This is an allocation, not expenditure. The scope changed in 2026.":"mld. Kč v rozpisu. Pedagogická práce a vymezená odborná příprava; bez dalších prostředků stanovených kraji. Jde o rozpis, nikoli skutečné výdaje. Rozsah se v roce 2026 změnil."}</p><a href="../../data/cze-school-funding-2026.v1.json">${lang==="en"?"Download all native fields":"Stáhnout všechna původní pole"}</a></article>`);
    }
$("#education-sources").innerHTML=data.sources.map((source,index)=>{const [title,scope]=lang==="cs"&&sourcesCs[index]||[source.title,source.scope];return `<p><a href="${esc(source.url)}" target="_blank" rel="noopener">${esc(title)} ↗</a><small>${esc(scope)}</small></p>`;}).join("");
  }
  const loadJson=url=>PSDData.loadJson(url);
  Promise.all([loadJson("../../data/education-deep-dive.v1.json?v=20260902-global-controls"),loadJson("../../data/education-capacity-international.v1.json?v=20260902-global-controls"),loadJson("../../data/education-regional-learners.v1.json"),loadJson("../../data/cze-school-funding-2026-summary.v1.json")]).then(([payload,international,regionalLearners,funding])=>{data=payload;data.regionalLearners=regionalLearners;data.schoolFunding2026=funding;setupRegionTabs();setupRegionTable();data.capacity.international=international;setupControls();renderSystem();renderFlow();renderRouting();renderLevels();renderCapacity();renderRegions();renderCoverage();renderMethod()}).catch(error=>{console.error("education deep dive",error);$("main").insertAdjacentHTML("afterbegin",`<p class="education-load-error">${copy.loadError}</p>`);PSDData.retryButton($(".education-load-error"),lang)});
})();
