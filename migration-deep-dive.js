(() => {
  const assetRoot = new URL(".", document.currentScript.src).href;
  const params = new URLSearchParams(location.search);
  const state = {
    data: null,
    geometry: null,
    country: params.get("code") || "EU27",
    wantedYear: Number(params.get("year")) || null,
    year: null,
    metric: "net",
    unit: "absolute",
  };
  const copy = {
    cs: {
      title:"Evropská migrace: v EU bylo v roce 2024 o 2,6 milionu více příchodů než odchodů",
      titleNet:(place,year,amount,more,rate)=>`Evropská migrace: ${place} bylo v roce ${year} o ${amount} ${more ? "více" : "méně"} příchodů než odchodů${rate ? " na 1 000 obyvatel" : ""}`,
      titleNone:(name)=>`Evropská migrace: ${name} nemá údaj o odchodech, saldo proto nelze spočítat`,
      million:"milionu",country:"Země",year:"Rok",unit:"Jednotka",people:"Osoby",perThousand:"Na 1 000 obyvatel",
      navMap:"Země",navTrend:"Vývoj",navProtection:"Ochrana",navMethod:"Metodika",
      blocksTitle:"Příchody minus odchody v jednotlivých letech",blockPeople:(n)=>`1 čtverec = ${n} lidí`,blockRate:(n)=>`1 čtverec = ${n} na 1 000 obyvatel`,blockNegative:"více odchodů",
      yearInstead:(wanted,name,year)=>`${name}: saldo za rok ${wanted} chybí, zobrazujeme rok ${year}.`,
      noBalance:"Eurostat pro tuto zemi neuvádí odchody, saldo proto nelze spočítat. Příchody jsou níže.",
      heroSource:"Součet EU zveřejňuje přímo Eurostat, u všech let jde o odhad nebo předběžný údaj. Zdroj: Eurostat migr_imm8, migr_emi2 a demo_gind.",
      countrySource:"Zdroj: Eurostat migr_imm8, migr_emi2 a demo_gind.",flagNone:"Žádná",
      largest:(year)=>`Kde příchody nejvíc převýšily odchody, ${year}`,largestRate:(year)=>`Kde příchody nejvíc převýšily odchody na 1 000 obyvatel, ${year} (země nad 1 milion obyvatel)`,
      countryIn:(name,year)=>`${name} v roce ${year}`,rank:"Pořadí podle salda na 1 000 obyvatel",rankOf:(n,total)=>`${n}. z ${total}`,flagged:"Poznámka Eurostatu",
      arrivals:"Příchody",departures:"Odchody",balance:"Saldo",metric:"Ukazatel",
      mapTitle:"Příchody minus odchody podle zemí, 2024",headNet:"Příchody minus odchody podle zemí",headImmigration:"Příchody podle zemí",headEmigration:"Odchody podle zemí",headRate:"na 1 000 obyvatel",
      mapUnit:"barva: na 1 000 obyvatel",mapSource:"Zdroj: Eurostat migr_imm8, migr_emi2 a demo_gind.",rateShort:"na 1 000",
      small:"Země do 1 milionu obyvatel",missing:(year,names)=>`Bez údaje za rok ${year}: ${names}.`,complete:(year)=>`Všechny země mají údaj za rok ${year}.`,
      tableOpen:"Zobrazit všech 33 zemí v tabulce",netRate:"Saldo / 1 000",quality:"Poznámka Eurostatu",
      trendTitle:"Příchody a odchody od roku 2013",trendSince:(year)=>`Příchody a odchody od roku ${year}`,
      trendSource:"Mezery znamenají chybějící data, ne nulu. Zdroj: Eurostat migr_imm8, migr_emi2.",
      protectionTitle:"Kolik lidí získalo azyl nebo jinou ochranu",protectionGranted:"lidí získalo rozhodnutím azyl nebo jinou ochranu během roku",protectionFlow:"Úspěšné žádosti za celý rok. Počet žadatelů to není a dočasná ochrana lidí z Ukrajiny v tom není.",
      temporaryLabel:(date)=>`lidí, kteří uprchli z Ukrajiny, mělo ${date} dočasnou ochranu`,temporaryMost:(list)=>`Nejvíc jich je v zemích ${list}.`,temporaryDiffers:"Tato země počítá podle vlastní definice.",temporaryStock:"Uděluje se celé skupině bez posuzování jednotlivých žádostí o azyl.",temporaryMissing:(name)=>`${name}: údaj zde není.`,
      protectionTrend:"Lidé, jejichž žádost uspěla, podle druhu ochrany",refugeeStatus:"Status uprchlíka",subsidiaryStatus:"Doplňková ochrana",humanitarianStatus:"Humanitární status",
      protectionSource:"Kladná rozhodnutí v prvním stupni a po odvolání, bez dočasné ochrany. Zdroj: Eurostat migr_asydcfsta a migr_asydcfina.",openProtection:"Otevřít data ↗",openProtectionFinal:"Konečná rozhodnutí o ochraně ↗",
      methodTitle:"Co přesně čísla měří",methodFlowTitle:"Příchody a odchody",methodFlow:"Příchod znamená, že si člověk v zemi zřídí obvyklé bydliště nejméně na 12 měsíců, skutečně nebo podle záměru. Odchod je opak. Norsko počítá od 6 měsíců, Finsko a Švédsko používají jinou hranici u části odchodů. Jeden člověk se může za roky započítat vícekrát.",
      methodNetTitle:"Saldo",methodNet:"Příchody minus odchody. Může se lišit od čisté migrace dopočtené ze změny počtu obyvatel. Nevypovídá o občanství ani o důvodu přesunu.",
      methodAggregateTitle:"Součet EU",methodAggregate:"Přesun mezi dvěma státy EU je příchodem do jedné země a odchodem z druhé. V saldu EU by se měl vyrušit, evidence obou zemí se ale neshodují úplně. Nejde o počet překročení vnější hranice.",
      methodRateTitle:"Na 1 000 obyvatel",methodRate:"Příchody, odchody nebo saldo dělené průměrnou roční populací z demo_gind a násobené 1 000.",
      methodProtectionTitle:"Uprchlíci v číslech o příchodech",methodProtection:"Lidi z Ukrajiny s dočasnou ochranou započítávají mezi příchody všechny země EU kromě Polska a Slovenska, Finsko jen zčásti. Slovensko vynechává i ostatní uprchlíky. Žadatele o azyl nezapočítává 12 zemí EU, mimo jiné Česko, Polsko, Maďarsko a Švédsko.",
      methodQualityTitle:"Revize",methodQuality:"Eurostat označuje zlomy v řadě, odhady, předběžná čísla a hodnoty s metodickou poznámkou. Údaje může zpětně upravit.",
      openImmigration:"Otevřít přistěhování v Eurostatu ↗",openEmigration:"Otevřít vystěhování v Eurostatu ↗",openMetadata:"Metodika Eurostatu ↗",footer:"Evropská migrace · Eurostat",
      navCounts:"Co se počítá",navWho:"Kdo přichází",whoTitle:(name,year)=>`Občanství lidí, kteří se přistěhovali v roce ${year}: ${name}`,whoKey:"1 čtverec = 1 % příchozích",whoOwn:"Občané země, do které se stěhovali",whoEu:(member)=>`Občané ${member ? "jiných zemí" : "zemí"} EU`,whoNonEu:"Občané zemí mimo EU",whoUnknown:"Občanství není známé",whoSource:"Zdroj: Eurostat migr_imm1ctz.",
      grantedKey:(year)=>`1 čtverec = 1 % lidí, kteří ochranu získali v roce ${year}`,
      plainEu:(year,arrivals,departures,net,rate)=>`V roce ${year} se do některé země EU přistěhovalo ${arrivals} lidí a z některé se jich vystěhovalo ${departures}. Rozdíl ${net} odpovídá ${rate} na 1 000 obyvatel.`,
      plainCountry:(year,arrivals,departures,net,rate)=>`V roce ${year} se přistěhovalo ${arrivals} lidí a vystěhovalo ${departures}. Rozdíl ${net} odpovídá ${rate} na 1 000 obyvatel.`,
      whoCounts:"Počítají se přesuny nejméně na rok, včetně návratů vlastních občanů a stěhování mezi zeměmi EU.",
      edition:(date)=>`Vydání dat z ${date}.`,
      revisedPrt:"Eurostat 28. 11. 2026 zvýšil údaje Portugalska za roky 2021 až 2023 a doplnil rok 2024. Starší roky nezměnil, proto srovnání roku 2020 s rokem 2021 berte opatrně.",
      ukraineGap:"* Polsko a Slovensko nezapočítávají lidi z Ukrajiny s dočasnou ochranou, ostatní země EU ano (Finsko zčásti). Čísla od roku 2022 proto nejsou plně srovnatelná.",
      mapLead:"Barva ukazuje počet na 1 000 obyvatel, aby šly porovnat malé i velké země. Kliknutím na zemi otevřete její čísla na celé stránce.",
      trendLead:"Černá čára jsou lidé, kteří se přistěhovali, šedá ti, kteří se vystěhovali. Sloupce ukazují rozdíl. Přesná čísla se objeví po najetí nebo klepnutí na rok.",
      breaks:(years)=>`Změna způsobu počítání (▲ v grafu): ${years}. Čísla před ní a po ní porovnávejte opatrně.`,estimates:(years)=>`Odhad nebo předběžný údaj: ${years}.`,
      protectionLead:"Žádost o azyl může skončit třemi druhy ochrany. Sloupce počítají lidi, jejichž žádost v daném roce uspěla. Zamítnuté žádosti v grafu nejsou. Přesná čísla roku se objeví po najetí nebo klepnutí na sloupec.",
      refugeeNote:"hrozí jim pronásledování",subsidiaryNote:"hrozí jim vážná újma, například ve válce",humanitarianNote:"podle zákonů dané země",
      countsTitle:"Čtyři počty, které se snadno pletou",countsYear:"Za celý rok",countsDay:"K jednomu dni",
      arrivedLabel:"lidí se přistěhovalo v roce",arrivedNote:"Z kterékoli země a s jakýmkoli občanstvím, včetně vlastních občanů, kteří se vracejí.",
      residentLabel:(date)=>`lidí s cizím občanstvím tu žilo ${date}`,residentNote:(outside,inside,share,total,member)=>`${outside} občanů zemí mimo EU a ${inside} občanů ${member ? "jiných zemí" : "zemí"} EU, celkem ${share} % z ${total} obyvatel. Patří sem i lidé, kteří přišli v minulých letech.`,isEstimate:"Odhad.",isProvisional:"Předběžný údaj.",residentPol:"Lidé z Ukrajiny s dočasnou ochranou v něm nejsou.",
      perResidents:(rate)=>`${rate} na 1 000 obyvatel`,
      countsOverlap:"Počty se překrývají, proto je nelze sčítat. Kdo získal ochranu, může být zároveň mezi příchozími i mezi obyvateli.",
      methodSplitTitle:"Občanství příchozích",methodSplit:"Občanství neříká, odkud člověk přijel ani kde se narodil. Skupina bez zjištěného občanství je rozdíl mezi celkem a třemi známými skupinami. Příchozí jsou z tabulky migr_imm1ctz, obyvatelé s cizím občanstvím z migr_pop1ctz.",
      methodPer:"U ochrany dělíme počet lidí průměrným počtem obyvatel ve stejném roce, u novějších let posledním dostupným rokem. Je to náš výpočet.",
      csv:"Stáhnout všechny země a roky (CSV)",tableLabel:"Tabulka evropské migrace",navLabel:"Části stránky",
      eu27:"Evropská unie",noData:"Pro tento rok není srovnatelná hodnota.",ofPopulation:"na 1 000 obyvatel",flag_b:"zlom řady",flag_d:"jiná definice",flag_e:"odhad",flag_i:"viz metodika",flag_p:"předběžné",loadError:"Migrační data se nepodařilo načíst."
    },
    en: {
      title:"European migration: 2.6 million more arrivals than departures in the EU in 2024",
      titleNet:(place,year,amount,more,rate)=>`European migration: ${amount} ${more ? "more" : "fewer"} arrivals than departures ${rate ? "per 1,000 residents " : ""}in ${place} in ${year}`,
      titleNone:(name)=>`European migration: no departures reported for ${name}, so no balance can be shown`,
      million:"million",country:"Country",year:"Year",unit:"Unit",people:"People",perThousand:"Per 1,000 residents",
      navMap:"Countries",navTrend:"History",navProtection:"Protection",navMethod:"Method",
      blocksTitle:"Arrivals minus departures per year",blockPeople:(n)=>`1 block = ${n} people`,blockRate:(n)=>`1 block = ${n} per 1,000 residents`,blockNegative:"more departures",
      yearInstead:(wanted,name,year)=>`No ${wanted} balance for ${name}. Showing ${year} instead.`,
      noBalance:"Eurostat has no departures for this country, so no balance can be calculated. Arrivals are shown below.",
      heroSource:"Eurostat publishes the EU total itself, and every year is an estimate or provisional. Source: Eurostat migr_imm8, migr_emi2 and demo_gind.",
      countrySource:"Source: Eurostat migr_imm8, migr_emi2 and demo_gind.",flagNone:"None",
      largest:(year)=>`Where arrivals exceeded departures most, ${year}`,largestRate:(year)=>`Where arrivals exceeded departures most per 1,000 residents, ${year} (countries over 1 million residents)`,
      countryIn:(name,year)=>`${name} in ${year}`,rank:"Rank by balance per 1,000 residents",rankOf:(n,total)=>`${n} of ${total}`,flagged:"Eurostat note",
      arrivals:"Arrivals",departures:"Departures",balance:"Balance",metric:"Measure",
      mapTitle:"Arrivals minus departures by country, 2024",headNet:"Arrivals minus departures by country",headImmigration:"Arrivals by country",headEmigration:"Departures by country",headRate:"per 1,000 residents",
      mapUnit:"colour: per 1,000 residents",mapSource:"Source: Eurostat migr_imm8, migr_emi2 and demo_gind.",rateShort:"per 1,000",
      small:"Countries under 1 million residents",missing:(year,names)=>`No ${year} figure: ${names}.`,complete:(year)=>`Every country has a ${year} figure.`,
      tableOpen:"Show all 33 countries in a table",netRate:"Balance / 1,000",quality:"Eurostat note",
      trendTitle:"Arrivals and departures since 2013",trendSince:(year)=>`Arrivals and departures since ${year}`,
      trendSource:"Gaps mean missing data, not zero. Source: Eurostat migr_imm8, migr_emi2.",
      protectionTitle:"How many people were granted asylum or other protection",protectionGranted:"people were granted asylum or other protection by a decision during",protectionFlow:"Successful applications over a full year. This is not the number of applicants, and it leaves out temporary protection for people from Ukraine.",
      temporaryLabel:(date)=>`people who fled Ukraine had temporary protection on ${date}`,temporaryMost:(list)=>`Most of them are in ${list}.`,temporaryDiffers:"This country counts by its own definition.",temporaryStock:"It is given to the whole group, without examining individual asylum applications.",temporaryMissing:(name)=>`${name}: no figure here.`,
      protectionTrend:"People whose application succeeded, by type of protection",refugeeStatus:"Refugee status",subsidiaryStatus:"Subsidiary protection",humanitarianStatus:"Humanitarian status",
      protectionSource:"Positive first-instance decisions and decisions after appeal, without temporary protection. Source: Eurostat migr_asydcfsta and migr_asydcfina.",openProtection:"Open data ↗",openProtectionFinal:"Final protection decisions ↗",
      methodTitle:"What the numbers measure",methodFlowTitle:"Arrivals and departures",methodFlow:"An arrival is a person who sets up their usual home in a country for at least 12 months, actual or intended. A departure is the reverse. Norway counts from 6 months, and Finland and Sweden use another limit for some departures. One person can be counted more than once over the years.",
      methodNetTitle:"Balance",methodNet:"Arrivals minus departures. It can differ from net migration derived from population change, and it says nothing about citizenship or the reason for moving.",
      methodAggregateTitle:"EU total",methodAggregate:"A move between two EU states is an arrival in one country and a departure from the other. In the EU balance the two should cancel out, but the two countries' records do not match exactly. The total is not a count of external-border crossings.",
      methodRateTitle:"Per 1,000 residents",methodRate:"Arrivals, departures or balance divided by average annual population from demo_gind and multiplied by 1,000.",
      methodProtectionTitle:"Refugees in the arrivals figures",methodProtection:"Every EU country except Poland and Slovakia counts people from Ukraine with temporary protection as arrivals, Finland only in part. Slovakia leaves out other refugees too. Twelve EU countries, including Czechia, Poland, Hungary and Sweden, leave out asylum seekers.",
      methodQualityTitle:"Revisions",methodQuality:"Eurostat flags breaks in series, estimates, provisional figures and values with methodological notes. It can revise figures later.",
      openImmigration:"Open immigration in Eurostat ↗",openEmigration:"Open emigration in Eurostat ↗",openMetadata:"Eurostat methodology ↗",footer:"European migration · Eurostat",
      navCounts:"What is counted",navWho:"Who arrives",whoTitle:(name,year)=>`Citizenship of people who moved in during ${year}: ${name}`,whoKey:"1 block = 1% of arrivals",whoOwn:"Citizens of the country they moved to",whoEu:(member)=>`Citizens of ${member ? "other EU" : "EU"} countries`,whoNonEu:"Citizens of non-EU countries",whoUnknown:"Citizenship not known",whoSource:"Source: Eurostat migr_imm1ctz.",
      grantedKey:(year)=>`1 block = 1% of people granted protection in ${year}`,
      plainEu:(year,arrivals,departures,net,rate)=>`In ${year}, ${arrivals} people moved to an EU country and ${departures} moved away from one. The difference, ${net}, equals ${rate} per 1,000 residents.`,
      plainCountry:(year,arrivals,departures,net,rate)=>`In ${year}, ${arrivals} people moved in and ${departures} moved out. The difference, ${net}, equals ${rate} per 1,000 residents.`,
      whoCounts:"Moves of at least a year count, including people returning to their own country and moves between EU countries.",
      edition:(date)=>`Data edition: ${date}.`,
      revisedPrt:"On 28 November 2026 Eurostat raised Portugal's figures for 2021 to 2023 and added 2024. It left earlier years unchanged, so compare 2020 with 2021 with care.",
      ukraineGap:"* Poland and Slovakia leave out people from Ukraine with temporary protection. The other EU countries count them (Finland in part), so figures from 2022 on are not fully comparable.",
      mapLead:"The colour shows the number per 1,000 residents, so small and large countries can be compared. Click a country to see its figures across the page.",
      trendLead:"The black line is people who moved in, the grey line people who moved out. The columns show the difference. Hover over or tap a year for exact numbers.",
      breaks:(years)=>`Change in how moves are counted (▲ in the chart): ${years}. Compare figures before and after it with care.`,estimates:(years)=>`Estimated or provisional: ${years}.`,
      protectionLead:"An asylum application can lead to three kinds of protection. The columns count people whose application succeeded that year. Rejected applications are not shown. Hover over or tap a column for that year's numbers.",
      refugeeNote:"they face persecution",subsidiaryNote:"they face serious harm, for example in a war",humanitarianNote:"under the country's own law",
      countsTitle:"Four counts that are easy to mix up",countsYear:"Over a whole year",countsDay:"On one day",
      arrivedLabel:"people moved in during",arrivedNote:"From any country and with any citizenship, including the country's own citizens coming back.",
      residentLabel:(date)=>`people with foreign citizenship lived there on ${date}`,residentNote:(outside,inside,share,total,member)=>`${outside} citizens of non-EU countries and ${inside} citizens of ${member ? "other EU" : "EU"} countries, together ${share}% of ${total} residents. This includes people who arrived in earlier years.`,isEstimate:"An estimate.",isProvisional:"Provisional.",residentPol:"It leaves out people from Ukraine with temporary protection.",
      perResidents:(rate)=>`${rate} per 1,000 residents`,
      countsOverlap:"The counts overlap, so they cannot be added up. Someone granted protection can also be among the arrivals and among the residents.",
      methodSplitTitle:"Citizenship of arrivals",methodSplit:"Citizenship does not say where a person travelled from or was born. The group with no known citizenship is the total minus the three known groups. Arrivals are from table migr_imm1ctz, residents with foreign citizenship from migr_pop1ctz.",
      methodPer:"For protection we divide the number of people by the average population of the same year, or of the latest year available. This is our own calculation.",
      csv:"Download all countries and years (CSV)",tableLabel:"European migration table",navLabel:"Page sections",
      eu27:"European Union",noData:"No comparable value is available for this year.",ofPopulation:"per 1,000 residents",flag_b:"break in series",flag_d:"definition differs",flag_e:"estimated",flag_i:"see metadata",flag_p:"provisional",loadError:"Migration data could not be loaded."
    }
  };
  // Czech needs the locative ("v Česku"), English the article ("the Netherlands").
  const tidy = (text) => lang() === "en" ? text : text.replace(/(^|\s)([vszkuoai]) /gi, "$1$2\u00a0").replace(/(\d) (?=\d{3})/g, "$1\u00a0");
  const placeCs = {EU27:"v EU",AUT:"v Rakousku",BEL:"v Belgii",BGR:"v Bulharsku",HRV:"v Chorvatsku",CYP:"na Kypru",CZE:"v Česku",DNK:"v Dánsku",EST:"v Estonsku",FIN:"ve Finsku",FRA:"ve Francii",DEU:"v Německu",GRC:"v Řecku",HUN:"v Maďarsku",IRL:"v Irsku",ITA:"v Itálii",LVA:"v Lotyšsku",LTU:"v Litvě",LUX:"v Lucembursku",MLT:"na Maltě",NLD:"v Nizozemsku",POL:"v Polsku",PRT:"v Portugalsku",ROU:"v Rumunsku",SVK:"na Slovensku",SVN:"ve Slovinsku",ESP:"ve Španělsku",SWE:"ve Švédsku",CHE:"ve Švýcarsku",GBR:"ve Spojeném království",ISL:"na Islandu",LIE:"v Lichtenštejnsku",MNE:"v Černé Hoře",NOR:"v Norsku"};
  const placeEn = {EU27:"the EU",NLD:"the Netherlands",GBR:"the United Kingdom"};
  const withoutUkraine = new Set(["POL", "SVK"]);
  const longDate = (value) => new Intl.DateTimeFormat(locale(), { day:"numeric", month:lang() === "en" ? "long" : "numeric", year:"numeric", timeZone:"UTC" }).format(value);
  const editionDate = () => longDate(new Date(state.data.sources.immigration.updated.slice(0, 10)));
  // Eurostat counts temporary protection on the last day of the month.
  const monthEnd = (month) => longDate(new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)), 0)));
  const millions = (value, digits) => value >= 1e6 ? `${number(value / 1e6, digits)} ${lang() === "en" ? "million" : "milionu"}` : number(value);
  const percent = (value) => `${number(value, 1)}${lang() === "en" ? "%" : " %"}`;
  // [2013, 2014, 2015, 2019] reads as "2013–2015, 2019".
  const yearList = (years) => years.reduce((runs, year) => { const run = runs.at(-1); if (run && run[1] === year - 1) run[1] = year; else runs.push([year, year]); return runs; }, []).map(([from, to]) => from === to ? from : `${from}–${to}`).join(", ");

  const lang = () => document.documentElement.lang === "en" ? "en" : "cs";
  const t = (key) => copy[lang()][key];
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
  const locale = () => lang() === "en" ? "en-GB" : "cs-CZ";
  const minus = (text) => text.replace("-", "−");
  const number = (value, digits = 0) => value == null ? "—" : minus(new Intl.NumberFormat(locale(), { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value));
  const compact = (value, digits = 1) => value == null ? "—" : minus(new Intl.NumberFormat(locale(), { notation:"compact", maximumFractionDigits:digits }).format(value));
  const signed = (value, digits = 0) => value == null ? "—" : `${value > 0 ? "+" : ""}${number(value, digits)}`;
  const metricKey = (metric, unit = state.unit) => unit === "rate" ? `${metric}_per_1000` : metric;
  const finite = Number.isFinite;
  const country = (code = state.country) => state.data.countries.find((item) => item.iso3 === code);
  const countryName = (item) => lang() === "en" ? item.name_en : item.name_cs;
  const rows = (code = state.country) => code === "EU27" ? state.data.eu27 : country(code)?.rows || [];
  const protectionRows = (code = state.country) => code === "EU27" ? state.data.eu27_protection || [] : country(code)?.protection_rows || [];
  // The same shape for the EU total and for a country.
  const place = (code = state.country) => code === "EU27" ? { citizenship_rows:state.data.eu27_citizenship, residents:state.data.eu27_residents, temporary_protection:state.data.eu27_temporary_protection, latest_population:state.data.eu27_latest_population } : country(code) || {};
  const isMember = (code = state.country) => code === "EU27" || country(code)?.eu_member;
  const rowAt = (code, year = state.year) => rows(code).find((row) => row.year === year);
  const selectedName = () => state.country === "EU27" ? t("eu27") : countryName(country());
  const inPlace = () => lang() === "en" ? placeEn[state.country] || countryName(country()) : placeCs[state.country];
  const metricName = (metric = state.metric) => t(metric === "immigration" ? "arrivals" : metric === "emigration" ? "departures" : "balance");
  const show = (metric, value, unit = state.unit) => {
    const digits = unit === "rate" ? 1 : 0;
    return metric === "net" ? signed(value, digits) : number(value, digits);
  };
  // Tower labels sit in a narrow column, so thousands lose their decimals.
  const towerLabel = (value) => state.unit === "rate" ? number(value, 1) : minus(new Intl.NumberFormat(locale(), { notation:"compact", ...(Math.abs(value) < 1e3 ? {} : Math.abs(value) >= 1e4 && Math.abs(value) < 1e6 ? { maximumFractionDigits:0 } : { minimumFractionDigits:1, maximumFractionDigits:1 }) }).format(value));
  const titleAmount = (value) => {
    if (state.unit === "rate") return number(value, 1);
    return value >= 1e6 ? `${number(value / 1e6, 1)} ${t("million")}` : number(value);
  };

  function translate() {
    $$("[data-migration-copy]").forEach((node) => {
      const value = t(node.dataset.migrationCopy);
      if (typeof value === "string") node.textContent = value;
    });
    $(".migration-table-wrap").setAttribute("aria-label", t("tableLabel"));
    $(".migration-bar nav").setAttribute("aria-label", t("navLabel"));
    document.title = lang() === "en" ? "European migration over time — Public Spending Data" : "Evropská migrace v čase — Public Spending Data";
    $('meta[name="description"]').content = lang() === "en" ? "Immigration, emigration and protection-status decisions across 33 European countries, based on Eurostat." : "Přistěhování, vystěhování a rozhodnutí o statusu ochrany ve 33 evropských zemích podle Eurostatu.";
  }

  function statusLabels(flags) {
    const codes = [...new Set(Object.values(flags || {}).filter(Boolean).join("").replace(/[^bdeip]/g, "").split(""))].filter(Boolean);
    return codes.map((code) => t(`flag_${code}`));
  }

  function downloadCsv() {
    const head = ["country", "iso3", "year", "immigration", "emigration", "balance", "average_population", "immigration_per_1000", "emigration_per_1000", "balance_per_1000", "immigration_flag", "emigration_flag", "refugee_status", "subsidiary_protection", "humanitarian_status", "protection_total", "arrivals_own_citizens", "arrivals_eu_citizens", "arrivals_non_eu_citizens", "arrivals_unknown_citizenship"];
    const lines = [["EU27", "European Union"], ...state.data.countries.map((item) => [item.iso3, item.name_en])].flatMap(([code, name]) => {
      const years = [...new Set([...rows(code), ...protectionRows(code)].map((row) => row.year))].sort();
      return years.map((year) => {
        const row = rowAt(code, year) || {}, granted = protectionRows(code).find((entry) => entry.year === year) || {}, split = (place(code).citizenship_rows || []).find((entry) => entry.year === year) || {};
        return [name, code, year, row.immigration, row.emigration, row.net, row.population, row.immigration_per_1000, row.emigration_per_1000, row.net_per_1000, row.flags?.immigration, row.flags?.emigration, granted.refugee, granted.subsidiary, granted.humanitarian, granted.total, split.own, split.eu, split.non_eu, split.unknown].map((value) => value ?? "").join(",");
      });
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([[head.join(","), ...lines].join("\n")], { type:"text/csv" }));
    link.download = "european-migration-eurostat.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  function updateUrl() {
    const url = new URL(location.href);
    if (state.country === "EU27") url.searchParams.delete("code"); else url.searchParams.set("code", state.country);
    url.searchParams.set("year", state.year);
    url.searchParams.set("lang", lang());
    history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }

  // Only years with a balance are offered. A country without the wanted year opens on
  // its closest earlier year, and the next country goes back to the wanted year.
  function resolveYear() {
    const balance = rows().filter((row) => finite(row.net)).map((row) => row.year);
    const years = balance.length ? balance : rows().filter((row) => finite(row.immigration)).map((row) => row.year);
    const wanted = state.wantedYear ?? state.data.scope.last_year;
    state.year = years.filter((year) => year <= wanted).at(-1) ?? years[0] ?? wanted;
    const select = $("#migration-year");
    select.innerHTML = [...years].reverse().map((year) => `<option value="${year}">${year}</option>`).join("");
    select.value = state.year;
    const note = $("#migration-year-note");
    note.hidden = !balance.length || state.year === wanted;
    note.textContent = note.hidden ? "" : t("yearInstead")(wanted, lang() === "en" ? placeEn[state.country] || selectedName() : selectedName(), state.year);
  }

  function renderTitle() {
    const value = rowAt(state.country)?.[metricKey("net")];
    $("#migration-title").textContent = tidy(finite(value)
      ? t("titleNet")(inPlace(), state.year, titleAmount(Math.abs(value)), value >= 0, state.unit === "rate")
      : t("titleNone")(countryName(country())));
    const eu = state.country === "EU27", row = rowAt(state.country);
    $("#migration-plain").textContent = tidy([
      finite(row?.net) && t(eu ? "plainEu" : "plainCountry")(state.year, eu ? millions(row.immigration, 2) : number(row.immigration), eu ? millions(row.emigration, 2) : number(row.emigration), eu ? `${row.net > 0 ? "+" : "−"}${millions(Math.abs(row.net), 2)}` : signed(row.net), signed(row.net_per_1000, 1)),
      t("whoCounts"),
    ].filter(Boolean).join(" "));
    $("#migration-hero-source").textContent = tidy([
      withoutUkraine.has(state.country) && state.year >= 2022 && t("ukraineGap").slice(2),
      t(eu ? "heroSource" : "countrySource"), t("edition")(editionDate()),
      state.country === "PRT" && t("revisedPrt"),
    ].filter(Boolean).join(" "));
  }

  function blockUnit(up, down) {
    const start = state.unit === "rate" ? 0.1 : 1;
    for (let power = 1; ; power *= 10) for (const step of [1, 2, 5]) {
      const unit = Number((start * step * power).toPrecision(1));
      if (Math.ceil(up / unit / 3) + Math.ceil(down / unit / 3) <= 16) return unit;
    }
  }

  const blockLabel = (unit) => state.unit === "rate" ? t("blockRate")(number(unit, unit % 1 ? 1 : 0)) : t("blockPeople")(number(unit));
  // The round unit that keeps the longest row of a list at ten blocks or fewer.
  const stripUnit = (max) => { const power = 10 ** Math.floor(Math.log10(max / 10)); return Number(([1, 2, 5, 10].find((step) => max / (step * power) <= 10) * power).toPrecision(1)); };

  function renderTowers() {
    const host = $("#migration-towers");
    const key = metricKey("net");
    const known = rows().filter((row) => finite(row[key]));
    $("#migration-block-scale").innerHTML = "";
    if (!known.length) { host.innerHTML = `<p class="migration-empty">${esc(t("noBalance"))}</p>`; return; }
    // On a phone only as many years fit as leave the blocks readable; the line chart below keeps them all.
    const all = rows().filter((row) => row.year >= known[0].year && row.year <= known.at(-1).year);
    const fit = Math.max(8, Math.min(all.length, Math.floor(host.clientWidth / 27)));
    const from = Math.min(all.length - fit, Math.max(0, all.findIndex((row) => row.year === state.year)));
    const span = all.slice(from, from + fit);
    const shown = span.filter((row) => finite(row[key]));
    const up = Math.max(0, ...shown.map((row) => row[key])), down = Math.max(0, ...shown.map((row) => -row[key]));
    const unit = blockUnit(up, down);
    const peak = shown.reduce((best, row) => Math.abs(row[key]) > Math.abs(best[key]) ? row : best);
    const column = host.clientWidth / span.length;
    const gap = column >= 34 ? 2 : 1;
    const size = Math.max(2, Math.min(14, Math.floor((column - 4 - gap * 2) / 3)));
    const area = (value) => Math.ceil(value / unit / 3) * (size + gap);
    host.style.setProperty("--size", `${size}px`);
    host.style.setProperty("--gap", `${gap}px`);
    host.style.setProperty("--up", `${area(up) + 26}px`);
    host.style.setProperty("--down", `${down ? area(down) + 24 : 0}px`);
    host.classList.toggle("tight", column < 40);
    host.setAttribute("aria-label", `${selectedName()}: ${t("blocksTitle")}`);
    host.innerHTML = span.map((row, index) => {
      const value = row[key];
      // On a phone a label is wider than its tower: lift it above taller neighbours, or drop it beside the peak's own label.
      const beside = [span[index - 1], span[index + 1]].filter((other) => finite(other?.[key]));
      const quiet = column < 40 && row.year !== peak.year && beside.some((other) => other.year === peak.year);
      const lift = value > 0 ? Math.max(0, ...beside.map((other) => area(Math.max(0, other[key])) - area(value))) : 0;
      const marks = [row.year === state.year && "selected", (row.year === state.year || row.year === peak.year) && "key", row === span[0] && "edge", quiet && "quiet", value < 0 && "minus"].filter(Boolean).join(" ");
      if (!finite(value)) return `<div class="migration-tower missing"><span class="up"><b>—</b></span><span class="down"></span><span class="year">${row.year}</span></div>`;
      const count = Math.abs(value) / unit;
      const blocks = Array.from({ length:Math.ceil(count) }, (_, index) => `<i style="--fill:${Math.round(Math.min(1, count - index) * 100)}%"></i>`).join("");
      const tower = `<b>${esc(towerLabel(value))}</b><span class="blocks">${blocks}</span>`;
      return `<button type="button" class="migration-tower ${marks}" style="--lift:${lift}px" data-year="${row.year}" aria-pressed="${row.year === state.year}" aria-label="${row.year}: ${esc(show("net", value))} ${esc(state.unit === "rate" ? t("ofPopulation") : "")}"><span class="up">${value >= 0 ? tower : ""}</span><span class="down">${value < 0 ? tower : ""}</span><span class="year">${row.year}</span></button>`;
    }).join("");
    $("#migration-block-scale").innerHTML = `<i></i>${esc(blockLabel(unit))}${down ? `<i class="negative"></i>${esc(t("blockNegative"))}` : ""}`;
  }

  function renderStrip() {
    const host = $("#migration-strip");
    if (state.country === "EU27") {
      const key = metricKey("net");
      const entries = state.data.countries.map((item) => ({ item, row:rowAt(item.iso3) }))
        .filter(({ row }) => finite(row?.[key]) && (state.unit === "absolute" || row.population >= 1e6))
        .sort((a, b) => b.row[key] - a.row[key]).slice(0, 5);
      const unit = stripUnit(entries[0]?.row[key] || 1);
      const strip = (value) => Array.from({ length:Math.ceil(Math.max(0, value) / unit) }, (_, index) => `<i style="--fill:${Math.round(Math.min(1, value / unit - index) * 100)}%"></i>`).join("");
      host.innerHTML = `<h2>${esc(t(state.unit === "rate" ? "largestRate" : "largest")(state.year))}<small><i></i>${esc(blockLabel(unit))}</small></h2><div class="migration-strip-grid">${entries.map(({ item, row }) => `<button type="button" data-country="${item.iso3}"><span>${esc(countryName(item))}</span><strong>${esc(show("net", row[key]))}</strong><small>${esc(state.unit === "rate" ? `${signed(row.net)} ${t("people").toLowerCase()}` : `${signed(row.net_per_1000, 1)} ${t("ofPopulation")}`)}</small><span class="migration-strip-blocks" aria-hidden="true">${strip(row[key])}</span></button>`).join("")}</div>`;
    } else {
      const row = rowAt(state.country);
      const ranked = state.data.countries.map((item) => ({ code:item.iso3, value:rowAt(item.iso3)?.net_per_1000 })).filter((entry) => finite(entry.value)).sort((a, b) => b.value - a.value);
      const place = ranked.findIndex((entry) => entry.code === state.country) + 1;
      const flags = statusLabels(row?.flags);
      const cells = [
        ...["immigration", "emigration", "net"].map((metric) => [metricName(metric), show(metric, row?.[metric], "absolute"), "", finite(row?.[metric]) ? t("perResidents")(show(metric, row[`${metric}_per_1000`], "rate")) : ""]),
        [t("rank"), place ? t("rankOf")(place, ranked.length) : "—"],
        [t("flagged"), flags.join(", ") || t("flagNone"), "text"],
      ];
      host.innerHTML = `<h2>${esc(t("countryIn")(selectedName(), state.year))}</h2><div class="migration-strip-grid">${cells.map(([label, value, kind, extra]) => `<div class="${kind || ""}"><span>${esc(tidy(label))}</span><strong>${esc(value)}</strong>${extra ? `<small>${esc(extra)}</small>` : ""}</div>`).join("")}</div>`;
    }
  }

  function interpolate(a, b, amount) {
    const parse = (hex) => [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16));
    const start = parse(a), end = parse(b);
    return `#${start.map((value, index) => Math.round(value + (end[index] - value) * amount).toString(16).padStart(2, "0")).join("")}`;
  }

  // Colour always follows the rate: a map coloured by people would only show country size.
  function renderMap() {
    const rate = (item) => rowAt(item.iso3)?.[`${state.metric}_per_1000`];
    const values = state.data.countries.map(rate).filter(finite);
    const magnitudes = values.map(Math.abs).sort((a, b) => a - b);
    const max = Math.max(1, magnitudes[Math.floor((magnitudes.length - 1) * .9)] || 1);
    const fill = (value) => finite(value) ? interpolate("#ece7db", value < 0 ? "#c93237" : "#a8b63f", Math.min(1, Math.abs(value) / max)) : "url(#missing-data)";
    const geometry = new Map(state.geometry.locations.map((location) => [location.id, location]));
    // The selected outline is drawn last so that neighbours do not cover it.
    const ordered = [...state.data.countries].sort((a, b) => (a.iso3 === state.country) - (b.iso3 === state.country));
    const paths = ordered.map((item) => {
      const location = geometry.get(item.map_id);
      if (!location) return "";
      const value = rate(item);
      const label = `${countryName(item)}: ${finite(value) ? `${show(state.metric, value, "rate")} ${t("ofPopulation")}` : t("noData")}`;
      return `<path class="migration-country-shape ${item.iso3 === state.country ? "selected" : ""}" data-country="${item.iso3}" d="${location.path}" style="fill:${fill(value)}" role="button" tabindex="0" aria-label="${esc(label)}"><title>${esc(label)}</title></path>`;
    }).join("");
    $("#migration-map").innerHTML = `<svg viewBox="443,172,131,192" role="group" aria-label="${esc($("#migration-map-title").textContent)}"><defs><pattern id="missing-data" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#ddd8ce"></rect><path d="M0 4L4 0" stroke="#b5b0a6" stroke-width=".7"></path></pattern></defs>${paths}</svg>`;
    const lowest = Math.min(0, ...values);
    const low = state.metric === "net" && lowest < 0 ? Math.max(lowest, -max) : 0;
    $("#map-scale-low").textContent = low ? `${lowest < -max ? "≤ " : ""}${number(low, 1)}` : "0";
    $("#map-scale-high").textContent = `≥ ${show(state.metric, max, "rate")}`;
    const zero = -low / (max - low) * 100;
    $(".migration-map-figure figcaption i").style.background = low ? `linear-gradient(90deg,${interpolate("#ece7db", "#c93237", -low / max)},#ece7db ${zero}%,#a8b63f)` : "linear-gradient(90deg,#ece7db,#a8b63f)";
    renderMapReadout();
  }

  function renderMapReadout() {
    const row = rowAt(state.country);
    const value = row?.[state.metric];
    $("#migration-map-readout").innerHTML = `<h3>${esc(selectedName())}</h3><p>${state.year} · ${esc(metricName())} ${finite(value) ? `<strong>${esc(show(state.metric, value, "absolute"))}</strong> · ${esc(show(state.metric, row[`${state.metric}_per_1000`], "rate"))} ${esc(t("ofPopulation"))}` : esc(t("noData"))}</p>`;
  }

  function renderRanking() {
    const key = metricKey(state.metric);
    const heading = t(state.metric === "net" ? "headNet" : state.metric === "immigration" ? "headImmigration" : "headEmigration");
    $("#migration-map-title").textContent = `${heading}${state.unit === "rate" ? ` ${t("headRate")}` : ""}, ${state.year}`;
    const entries = state.data.countries.map((item) => ({ item, row:rowAt(item.iso3), value:rowAt(item.iso3)?.[key] }));
    const missing = entries.filter((entry) => !finite(entry.value)).map((entry) => countryName(entry.item));
    $("#ranking-coverage").textContent = missing.length ? t("missing")(state.year, missing.join(", ")) : t("complete")(state.year);
    $("#ranking-note").textContent = [state.year >= 2022 && t("ukraineGap"), t("mapSource"), t("edition")(editionDate())].filter(Boolean).join(" ");
    const known = entries.filter((entry) => finite(entry.value)).sort((a, b) => b.value - a.value);
    if (!known.length) { $("#migration-ranking").innerHTML = `<p class="migration-empty">${esc(t("noData"))}</p>`; return; }
    const top = Math.max(0, ...known.map((entry) => entry.value)), bottom = Math.min(0, ...known.map((entry) => entry.value));
    const range = top - bottom || 1, zero = -bottom / range * 100;
    const line = ({ item, row, value }) => {
      const width = Math.abs(value) / range * 100;
      return `<button type="button" class="migration-rank-row ${item.iso3 === state.country ? "selected" : ""}" data-country="${item.iso3}"><span>${esc(countryName(item))}${state.year >= 2022 && withoutUkraine.has(item.iso3) ? "*" : ""}</span><span class="migration-rank-track" style="--zero:${zero}%"><i class="${value < 0 ? "negative" : "positive"}" style="left:${value < 0 ? zero - width : zero}%;width:${width}%"></i></span><strong class="${state.unit === "absolute" ? "lead" : ""}">${esc(show(state.metric, row[state.metric], "absolute"))}</strong><strong class="${state.unit === "rate" ? "lead" : ""}">${esc(show(state.metric, row[`${state.metric}_per_1000`], "rate"))}</strong></button>`;
    };
    const large = known.filter((entry) => entry.row.population >= 1e6), small = known.filter((entry) => !(entry.row.population >= 1e6));
    $("#migration-ranking").innerHTML = `<div class="migration-rank-head"><span>${esc(t("country"))}</span><span></span><span>${esc(t("people"))}</span><span>${esc(tidy(t("rateShort")))}</span></div>${large.map(line).join("")}${small.length ? `<h3>${esc(t("small"))}</h3>${small.map(line).join("")}` : ""}`;
  }

  function renderTable() {
    const entries = state.data.countries.map((item) => ({ item, row:rowAt(item.iso3) })).sort((a, b) => (b.row?.[metricKey("net")] ?? -Infinity) - (a.row?.[metricKey("net")] ?? -Infinity));
    const tone = (value) => value < 0 ? "negative" : value > 0 ? "positive" : "";
    $("#migration-table-body").innerHTML = entries.map(({ item, row }) => `<tr class="${item.iso3 === state.country ? "selected" : ""}"><td><button type="button" data-country="${item.iso3}">${esc(countryName(item))}</button></td><td>${number(row?.immigration)}</td><td>${number(row?.emigration)}</td><td class="${tone(row?.net)}">${signed(row?.net)}</td><td class="${tone(row?.net_per_1000)}">${signed(row?.net_per_1000, 1)}</td><td class="migration-quality">${esc(statusLabels(row?.flags).join(" · ") || "—")}</td></tr>`).join("");
  }

  function axis(low, high, count = 4) {
    const rough = (high - low || 1) / count, power = 10 ** Math.floor(Math.log10(rough));
    const step = [1, 2, 2.5, 5, 10].map((factor) => factor * power).find((value) => value >= rough);
    const first = Math.floor(low / step), last = Math.ceil(high / step);
    return Array.from({ length:last - first + 1 }, (_, index) => (first + index) * step);
  }
  const axisLabel = (value) => state.unit === "rate" ? number(value, value % 1 ? 1 : 0) : compact(value);

  function linePath(points, x, y) {
    let open = false;
    return points.map((point) => {
      if (!finite(point.value)) { open = false; return ""; }
      const command = `${open ? "L" : "M"}${x(point.year).toFixed(1)},${y(point.value).toFixed(1)}`;
      open = true;
      return command;
    }).join("");
  }

  // Drawn at the real pixel width, so the labels keep their size on a phone.
  function renderTrend() {
    const host = $("#migration-line-chart");
    const used = rows().filter((row) => finite(row.immigration) || finite(row.emigration));
    if (!used.length) { host.innerHTML = `<p class="migration-empty">${esc(t("noData"))}</p>`; $("#migration-line-detail").innerHTML = ""; $("#migration-trend-quality").textContent = ""; return; }
    const minYear = used[0].year, maxYear = used.at(-1).year;
    const dataRows = rows().filter((row) => row.year >= minYear && row.year <= maxYear);
    $("#migration-trend-title").textContent = t("trendSince")(minYear);
    const W = Math.max(280, host.clientWidth), narrow = W < 600, H = narrow ? 300 : 400;
    const left = narrow ? 44 : 60, right = narrow ? 82 : 110, top = 14, bottom = 30;
    const points = (metric) => dataRows.map((row) => ({ year:row.year, value:row[metricKey(metric)] }));
    const values = ["immigration", "emigration", "net"].flatMap((metric) => points(metric).map((point) => point.value)).filter(finite);
    const ticks = axis(Math.min(0, ...values), Math.max(0, ...values));
    const low = ticks[0], high = ticks.at(-1);
    const slot = (W - left - right) / dataRows.length;
    const x = (year) => left + (year - minYear + .5) * slot;
    const y = (value) => top + (high - value) / (high - low) * (H - top - bottom);
    const grid = ticks.map((tick) => `<line class="${tick === 0 ? "migration-zero-line" : "migration-grid-line"}" x1="${left}" x2="${W - right}" y1="${y(tick)}" y2="${y(tick)}"></line><text class="migration-axis-label" x="${left - 8}" y="${y(tick) + 4}" text-anchor="end">${esc(axisLabel(tick))}</text>`).join("");
    const every = Math.ceil(36 / slot);
    const xTicks = dataRows.filter((row) => (maxYear - row.year) % every === 0).map((row) => `<text class="migration-axis-label" x="${x(row.year)}" y="${H - 7}" text-anchor="middle">${row.year}</text>`).join("");
    const flagged = (codes) => dataRows.filter((row) => ["immigration", "emigration"].some((metric) => [...codes].some((code) => (row.flags?.[metric] || "").includes(code)))).map((row) => row.year);
    const breaks = flagged("b"), estimated = flagged("ep");
    const marks = breaks.map((year) => `<path class="migration-break" d="M${x(year)},${H - bottom - 1}l4.5,8h-9z"></path>`).join("");
    $("#migration-trend-quality").textContent = [breaks.length && t("breaks")(yearList(breaks)), estimated.length && t("estimates")(yearList(estimated))].filter(Boolean).join(" ");
    const bars = points("net").filter((point) => finite(point.value)).map((point) => `<rect class="migration-net-bar ${point.value < 0 ? "negative" : ""} ${point.year === state.year ? "selected" : ""}" x="${x(point.year) - slot * .31}" y="${Math.min(y(0), y(point.value))}" width="${slot * .62}" height="${Math.abs(y(point.value) - y(0))}"></rect>`).join("");
    const lines = ["emigration", "immigration"].map((metric) => `<path class="migration-line ${metric}" d="${linePath(points(metric), x, y)}"></path>`).join("");
    const labels = ["immigration", "emigration", "net"].map((metric) => {
      const last = points(metric).filter((point) => finite(point.value)).at(-1);
      return last && { metric, value:last.value, y:y(last.value) };
    }).filter(Boolean).sort((a, b) => a.y - b.y);
    labels.forEach((label, index) => { if (index) label.y = Math.max(label.y, labels[index - 1].y + 32); });
    const overflow = Math.max(0, (labels.at(-1)?.y ?? 0) + 14 - (H - bottom));
    labels.reverse().forEach((label, index, all) => { label.y = Math.min(label.y - (index ? 0 : overflow), index ? all[index - 1].y - 32 : Infinity); });
    const ends = labels.map((label) => `<text class="migration-end-label ${label.metric} ${label.metric === "net" && label.value < 0 ? "negative" : ""}" x="${W - right + 8}" y="${label.y}">${esc(metricName(label.metric))}<tspan x="${W - right + 8}" dy="15">${esc(state.unit === "rate" ? show(label.metric, label.value) : `${label.metric === "net" && label.value > 0 ? "+" : ""}${compact(label.value)}`)}</tspan></text>`).join("");
    host.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(`${selectedName()}: ${t("trendSince")(minYear)}`)}">${grid}${xTicks}${bars}${lines}${marks}${ends}<line id="migration-focus-line" class="migration-focus-line" y1="${top}" y2="${H - bottom}"></line><rect class="migration-hit" x="${left}" y="${top}" width="${W - left - right}" height="${H - top - bottom}"></rect></svg>`;
    const detail = (year) => {
      const row = dataRows.find((candidate) => candidate.year === year) || dataRows.at(-1);
      $("#migration-line-detail").innerHTML = `<strong>${row.year}</strong>${["immigration", "emigration", "net"].map((metric) => `<span>${esc(metricName(metric))}: ${esc(show(metric, row[metricKey(metric)]))}</span>`).join("")}<span>${esc(state.unit === "rate" ? t("ofPopulation") : t("people").toLowerCase())}</span>`;
      const focus = $("#migration-focus-line");
      focus.setAttribute("x1", x(row.year)); focus.setAttribute("x2", x(row.year));
    };
    detail(state.year);
    const svg = host.querySelector("svg"), hit = svg.querySelector(".migration-hit");
    for (const type of ["pointermove", "pointerdown"]) hit.addEventListener(type, (event) => {
      const rect = svg.getBoundingClientRect();
      const index = Math.floor(((event.clientX - rect.left) / rect.width * W - left) / slot);
      detail(minYear + Math.max(0, Math.min(dataRows.length - 1, index)));
    });
    hit.addEventListener("pointerleave", (event) => { if (event.pointerType === "mouse") detail(state.year); });
  }

  // Protection counts are newer than the population series, so the closest earlier year is used.
  const perResident = (value, year, code = state.country) => {
    const latest = place(code).latest_population;
    const population = latest && year >= latest.year ? latest.value : rows(code).filter((row) => row.year <= year && row.year >= year - 2 && finite(row.population)).at(-1)?.population;
    return population && finite(value) ? t("perResidents")(number(value / population * 1000, value / population < 1e-4 ? 2 : 1)) : "";
  };

  function renderCounts() {
    const row = rowAt(state.country), eu = state.country === "EU27";
    $("#arrived-total").textContent = eu ? millions(row?.immigration, 2) : number(row?.immigration);
    $("#arrived-year").textContent = state.year;
    $("#arrived-rate").textContent = finite(row?.immigration_per_1000) ? t("perResidents")(number(row.immigration_per_1000, 1)) : "";
    $("#arrived-country-name").textContent = selectedName();
    $("#arrived-note").textContent = t("arrivedNote");

    const scope = state.data.scope, home = place().residents ? state.country : "EU27", { non_eu:outside, eu:inside, total:all, flag } = place(home).residents;
    const size = (value) => home === "EU27" ? millions(value, 1) : number(value);
    $("#resident-country-name").textContent = home === "EU27" ? t("eu27") : selectedName();
    $("#resident-total").textContent = size(outside + inside);
    $("#resident-label").textContent = t("residentLabel")(longDate(new Date(scope.residents_date)));
    $("#resident-rate").textContent = t("perResidents")(number((outside + inside) / all * 1000, 1));
    $("#resident-note").textContent = [t("residentNote")(size(outside), size(inside), number((outside + inside) / all * 100, 1), size(all), isMember(home)), /e/.test(flag) ? t("isEstimate") : /p/.test(flag) && t("isProvisional"), home === "POL" && t("residentPol"), home !== state.country && t("temporaryMissing")(selectedName())].filter(Boolean).join(" ");

    const own = place().temporary_protection, where = own ? state.country : "EU27", stock = place(where).temporary_protection;
    $("#temporary-total").textContent = where === "EU27" ? millions(stock.value, 2) : number(stock.value);
    $("#temporary-label").textContent = t("temporaryLabel")(monthEnd(scope.temporary_protection_month));
    $("#temporary-rate").textContent = perResident(stock.value, Number(scope.temporary_protection_month.slice(0, 4)), where);
    $("#temporary-country-name").textContent = where === "EU27" ? t("eu27") : selectedName();
    const most = state.data.countries.filter((item) => item.temporary_protection).sort((a, b) => b.temporary_protection.value - a.temporary_protection.value).slice(0, 3).map((item) => `${countryName(item)} (${number(item.temporary_protection.value)})`).join(", ");
    $("#temporary-others").textContent = [/d/.test(stock.flag) && t("temporaryDiffers"), where === "EU27" ? t("temporaryMost")(most) : `${t("eu27")}: ${millions(state.data.eu27_temporary_protection.value, 2)}.`, !own && t("temporaryMissing")(selectedName())].filter(Boolean).join(" ");
  }

  // Citizenship of the arrivals as one hundred squares, for the chosen year or the closest earlier one with a split.
  function renderWho() {
    const split = (place().citizenship_rows || []).filter((row) => row.year <= state.year).at(-1);
    $("#who").hidden = !split;
    if (!split) return;
    const parts = [["non_eu", t("whoNonEu")], ["eu", t("whoEu")(isMember())], ["own", t("whoOwn")], ["unknown", t("whoUnknown")]].filter(([key]) => split[key] > 0).map(([key, label]) => ({ key, label, value:split[key], share:split[key] / split.total * 100 }));
    $("#who-title").textContent = t("whoTitle")(selectedName(), split.year);
    $("#who-square").innerHTML = `${PSDSquares.draw(parts.map(({ key, share }) => [share, key]))}<figcaption>${esc(t("whoKey"))}</figcaption>`;
    $("#who-key").innerHTML = parts.map(({ key, label, value, share }) => `<li><i class="${key}"></i><span>${esc(label)}</span><small>${number(value)}</small><b>${percent(share)}</b></li>`).join("");
  }

  function renderProtection() {
    renderCounts();
    const host = $("#migration-protection-chart");
    const dataRows = protectionRows().filter((row) => finite(row.total));
    const latest = dataRows.at(-1);
    $("#protection-country-name").textContent = selectedName();
    if (!latest) {
      $("#protection-total").textContent = "—";
      $("#protection-year").textContent = "";
      $("#protection-rate").textContent = "";
      $("#protection-square").innerHTML = "";
      $("#protection-types").innerHTML = `<p class="migration-empty">${esc(t("noData"))}</p>`;
      host.innerHTML = "";
      return;
    }
    $("#protection-total").textContent = number(latest.total);
    $("#protection-year").textContent = latest.year;
    $("#protection-rate").textContent = perResident(latest.total, latest.year);
    const types = ["refugee", "subsidiary", "humanitarian"].map((key) => ({ key, label:t(`${key}Status`) }));
    // The square and its legend double as the readout: they show the year under the pointer or the last tapped one.
    const legend = (row) => {
      $("#protection-square").innerHTML = `${PSDSquares.draw(types.map(({ key }) => [row.total ? (row[key] || 0) / row.total * 100 : 0, key]))}<figcaption>${esc(t("grantedKey")(row.year))}</figcaption>`;
      $("#protection-types").innerHTML = types.map(({ key, label }) => {
        const value = row[key];
        const share = finite(value) && row.total ? ` · ${percent(value / row.total * 100)}` : "";
        return `<article class="${key}"><i></i><span>${esc(label)}, ${esc(t(`${key}Note`))}</span><b>${row.year}: ${number(value)}${share}</b></article>`;
      }).join("");
    };
    legend(latest);

    const W = Math.max(280, host.clientWidth), H = W < 600 ? 280 : 340, left = W < 600 ? 56 : 60, right = W < 600 ? 18 : 8, top = 24, bottom = 30;
    const ticks = axis(0, Math.max(1, ...dataRows.map((row) => row.total)));
    const high = ticks.at(-1);
    const slot = (W - left - right) / dataRows.length, barWidth = Math.min(38, slot * .68);
    const y = (value) => top + (high - value) / high * (H - top - bottom);
    const grid = ticks.map((tick) => `<line class="${tick ? "migration-grid-line" : "migration-zero-line"}" x1="${left}" x2="${W - right}" y1="${y(tick)}" y2="${y(tick)}"></line><text class="migration-axis-label" x="${left - 8}" y="${y(tick) + 4}" text-anchor="end">${esc(compact(tick))}</text>`).join("");
    const peak = dataRows.reduce((best, row) => row.total > best.total ? row : best);
    const every = Math.ceil(36 / slot);
    const bars = dataRows.map((row, index) => {
      const middle = left + slot * (index + .5);
      let sum = 0;
      const rects = types.map(({ key, label }) => {
        const value = finite(row[key]) ? row[key] : 0;
        sum += value;
        return `<rect class="migration-protection-bar ${key}" x="${middle - barWidth / 2}" y="${y(sum)}" width="${barWidth}" height="${y(sum - value) - y(sum)}"><title>${row.year} · ${esc(label)}: ${number(value)}</title></rect>`;
      }).join("");
      const total = row === peak || row === latest ? `<text class="migration-bar-total" x="${middle}" y="${y(W < 600 && row === latest ? Math.max(row.total, dataRows.at(-2)?.total || 0) : row.total) - 7}" text-anchor="middle">${esc(compact(row.total, 0))}</text>` : "";
      const year = (dataRows.length - 1 - index) % every ? "" : `<text class="migration-axis-label" x="${middle}" y="${H - 9}" text-anchor="middle">${row.year}</text>`;
      return `${rects}${total}${year}`;
    }).join("");
    host.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(`${selectedName()}: ${t("protectionTrend")}`)}">${grid}${bars}</svg>`;
    const chart = host.querySelector("svg");
    for (const type of ["pointermove", "pointerdown"]) chart.addEventListener(type, (event) => {
      const box = chart.getBoundingClientRect();
      const index = Math.floor(((event.clientX - box.left) / box.width * W - left) / slot);
      legend(dataRows[Math.max(0, Math.min(dataRows.length - 1, index))]);
    });
    chart.addEventListener("pointerleave", (event) => { if (event.pointerType === "mouse") legend(latest); });
  }

  function render() {
    resolveYear(); renderTitle(); renderTowers(); renderStrip(); renderRanking(); renderMap(); renderTable(); renderTrend(); renderProtection(); renderWho();
  }

  function selectCountry(code) {
    state.country = country(code) ? code : "EU27";
    const select = $("#migration-country");
    if (select.value !== state.country) { select.value = state.country; select.dispatchEvent(new Event("change", { bubbles:true })); return; }
    render(); updateUrl();
  }

  function selectYear(year) {
    state.wantedYear = year;
    render(); updateUrl();
  }

  function press(selector, active) {
    $$(selector).forEach((item) => { item.classList.toggle("active", item === active); item.setAttribute("aria-pressed", item === active); });
  }

  function fillCountries() {
    const select = $("#migration-country");
    select.innerHTML = `<option value="EU27">${esc(t("eu27"))}</option>${[...state.data.countries].sort((a, b) => countryName(a).localeCompare(countryName(b), locale())).map((item) => `<option value="${item.iso3}">${esc(countryName(item))}</option>`).join("")}`;
    select.value = state.country;
  }

  function bindControls() {
    $("#migration-country").addEventListener("change", (event) => selectCountry(event.target.value));
    $("#migration-year").addEventListener("change", (event) => selectYear(Number(event.target.value)));
    $("#migration-towers").addEventListener("click", (event) => {
      const tower = event.target.closest("[data-year]");
      if (!tower) return;
      selectYear(Number(tower.dataset.year));
      $(`#migration-towers [data-year="${state.year}"]`)?.focus({ preventScroll:true });
    });
    for (const id of ["migration-strip", "migration-map", "migration-ranking", "migration-table-body"]) {
      const host = $(`#${id}`);
      const pick = (event) => {
        const target = event.target.closest("[data-country]");
        if (!target) return;
        event.preventDefault();
        const code = target.dataset.country;
        selectCountry(code);
        host.querySelector(`[data-country="${code}"]`)?.focus({ preventScroll:true });
      };
      host.addEventListener("click", pick);
      if (id === "migration-map") host.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") pick(event); });
    }
    $$("[data-map-metric]").forEach((button) => button.addEventListener("click", () => { state.metric = button.dataset.mapMetric; press("[data-map-metric]", button); renderRanking(); renderMap(); }));
    $$("[data-unit]").forEach((button) => button.addEventListener("click", () => { state.unit = button.dataset.unit; press("[data-unit]", button); render(); }));
    $("#migration-csv").addEventListener("click", downloadCsv);
    $("#source-immigration").href = state.data.sources.immigration.browser_url;
    $("#source-emigration").href = state.data.sources.emigration.browser_url;
    $("#source-protection-first").href = state.data.sources.protection_first_instance.browser_url;
    $("#source-protection-final").href = state.data.sources.protection_final.browser_url;
    $("#source-metadata").href = state.data.sources.metadata_url;

    // Charts are drawn in real pixels, so they are redrawn when their width changes.
    const widths = new Map();
    const charts = new ResizeObserver((entries) => entries.forEach(({ target }) => {
      if (widths.get(target) === target.clientWidth) return;
      widths.set(target, target.clientWidth);
      ({ "migration-towers":renderTowers, "migration-line-chart":renderTrend, "migration-protection-chart":renderProtection })[target.id]();
    }));
    for (const id of ["migration-towers", "migration-line-chart", "migration-protection-chart"]) {
      widths.set($(`#${id}`), $(`#${id}`).clientWidth);
      charts.observe($(`#${id}`));
    }
  }

  Promise.all([fetch(`${assetRoot}data/countries/profiles/eu-migration-2026-11.v1.json`).then((response)=>{if(!response.ok)throw new Error(response.status);return response.json()}),fetch(`${assetRoot}data/world-map.v1.json`).then((response)=>{if(!response.ok)throw new Error(response.status);return response.json()})]).then(([data,geometry])=>{
    state.data=data;state.geometry=geometry;
    if(state.country!=="EU27"&&!country(state.country))state.country="EU27";
    translate();fillCountries();render();bindControls();
  }).catch((error)=>{console.error("migration deep dive",error);$("#migration-map").innerHTML=`<p class="migration-empty">${esc(t("loadError"))}</p>`});
  addEventListener("psdlanguagechange",()=>{if(!state.data)return;translate();fillCountries();render()});
})();
