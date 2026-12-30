(() => {
  const assetRoot = new URL(".", document.currentScript.src).href;
  const params = new URLSearchParams(location.search);
  const state = {data:null, country:params.get("code") || "CZE", year:Number(params.get("year")) || null, sort:"net", direction:-1, unit:["gni","person"].includes(params.get("unit"))?params.get("unit"):"eur", recovery:params.get("recovery")!=="0", historyUnit:params.get("history")==="gni"?"gni":"eur", population:null, populationFailed:false};
  const $ = (selector) => document.querySelector(selector);
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
  const copy = {
    cs: {
      reportTitle: "Peníze mezi zeměmi a EU", country: "Země", year: "Rok",
      findingIn: "V roce {year} utratila EU {place} {in}. Do jejího rozpočtu odtud přišlo {out}.",
      findingOut: "V roce {year} přišlo do rozpočtu EU {from} {out}. EU tam utratila {in}.",
      findingMissing: "V roce {year} přišlo do rozpočtu EU {from} {out}. Kolik tam EU utratila, v datech chybí.",
      spentIn: "Utraceno {place}", paidBy: "Zaplaceno {from}", difference: "Rozdíl",
      recoveryPart: "z toho {amount} na obnovu (NextGenerationEU)",
      administrationPart: "{amount} z toho platí vlastní instituce a zaměstnance EU.",

      navComparison: "27 zemí", navHistory: "Vývoj", navBreakdown: "Kam peníze míří", navLeftOut: "Jak se to počítá", navMethod: "Definice a zdroje",
      comparisonFinding: "V {positive} z {total} zemí utratila EU víc, než kolik země zaplatila",
      unitsLabel: "Jednotka", unitEuro: "mld. €", unitIncome: "% národního důchodu",



      missingSpending: "Pro rok {year} chybí v datech běžné výdaje EU ({countries}).",
      rankAdministration: "{amount} stojí chod EU", rankLabel: "{country}: rozdíl {net}, utraceno {in}, zaplaceno {out}",
      showFigures: "Zobrazit všechna čísla", showYears: "Zobrazit všechny roky",
      spentShort: "Utraceno v zemi", paidShort: "Zaplaceno do EU", ownResources: "Zaplaceno včetně cel, před vyrovnáním",
      historyTitle: "Vývoj od vstupu do EU", historyFinding: "Nejvíc utratila EU {place} v roce {year}: {amount}",
      historyNote: "{country}, členem od roku {since}. Běžné ceny, bez očištění o inflaci; vzdálené roky lze lépe srovnat v % národního důchodu. Od roku 2021 výdaje zahrnují peníze na obnovu. Zdroj: Evropská komise, GŘ pro rozpočet.",
      euroBillions: "mld. €",
      breakdownTitle: "Kam peníze z EU míří", breakdownMost: "Nejvíc peněz EU {place} jde na {heading}: {amount} z {total}", breakdownLargest: "Nejvíc peněz EU {place} jde na {heading}: {amount} z {total}",
      breakdownNote: "Rozklikněte okruh na fondy a programy. Z celkové částky je {amount} na obnovu (NextGenerationEU).",
      breakdownNotePlain: "Rozklikněte okruh na fondy a programy.",
      smallerHeadings: "Menší okruhy",
      programme: "Fond / program", regular: "Běžné výdaje EU", total: "Celkem", share: "Podíl v okruhu", shareOfSpending: "Podíl na utracených penězích",
      detailUnits: "Částky v mil. EUR, běžné ceny",
      detailSource: "Zdroj: Evropská komise, GŘ pro rozpočet", downloadDetail: "Stáhnout programy CSV", workbook: "Zdrojová tabulka ↗",
      detailMethod: "Součty sčítají nejpodrobnější řádky zdroje, takže se nic nepočítá dvakrát. Jde o výdaje, které Komise přiřadila zemi, ne o seznam projektů nebo příjemců.",
      sourceCells: "Buňky ve zdroji", noProgrammes: "Zdroj zde neuvádí podrobnější rozpad.",
      leftOutTitle: "Jak se rozdíl počítá",
      customsTitle: "Cla: nezapočítána",

      bypassTitle: "Státní rozpočet: samostatný účet", bypassCopy: "Kohezní a zemědělské fondy spravují národní úřady a mohou procházet veřejnými rozpočty. Univerzita, firma nebo obec může dostat platbu přímo. Částku utracenou v zemi proto nepřičítejte k příjmům státu.",
      benefitsTitle: "Přínos členství: nezapočítán", benefitsCopy: "Obchod na jednotném trhu ani užitek z projektů v jiných zemích nejsou platby, proto v těchto číslech chybí. Mínus neznamená, že země na členství tratí, a plus neznamená, že na něm vydělává.",
      methodTitle: "Definice a zdroje",
      spentDefinition: "Výdaje rozpočtu EU, které Komise přiřadila příjemcům v zemi, včetně samostatně vykázaného NextGenerationEU.",
      paidDefinition: "Národní příspěvek podle DPH, hrubého národního důchodu a nerecyklovaných plastů, včetně vyrovnání. Bez cel.",
      differenceDefinition: "Náš výpočet: utraceno minus zaplaceno. Není to oficiální provozní rozpočtové saldo Komise ani ocenění členství.",
      pricesTitle: "Ceny a období", pricesDefinition: "Skutečnost za kalendářní rok v běžných cenách, bez očištění o inflaci. Nejde o plán ani přislíbené peníze.",
      primarySource: "Primární zdroj", sourcePublisher: "Evropská komise, GŘ pro rozpočet", sourceName: "EU spending and revenue — Data 2000–2024", openSource: "Otevřít zdroj a XLSX ↗", footer: "Toky rozpočtu EU · Evropská komise",
      loadError: "Data toků rozpočtu EU se nepodařilo načíst.",
      balanceTitle: "Jak to souvisí s celým rozpočtem EU",
      balanceWarning: "Součet rozdílů všech 27 zemí není přebytek rozpočtu EU. Peníze na obnovu jsou ve výdajích započítané, ale půjčky EU na ně nejsou platbou žádné země.",
      attributedSpending: "Utraceno v EU-27", nationalContributionsAll: "Zaplaceno zeměmi EU-27", ngeuIncluded: "Z toho NextGenerationEU", regularDifference: "Rozdíl běžného rozpočtu", ofDifference: "z rozdílu",
      auditedTitle: "Z čeho byl financován rozpočet EU", auditedIntro: "Konsolidovaná účetní závěrka doplňuje zdroje, které v porovnání zemí chybí.",
      nonCustomsOwn: "Národní zdroje bez cel", traditionalOwn: "Celní zdroje", otherRevenue: "Ostatní příjmy", ngeuBorrowing: "Dluhopisy pro NGEU", totalRevenue: "Příjmy celkem", totalPayments: "Platby celkem", budgetResult: "Rozpočtový výsledek", auditedUnits: "modifikované peněžní účetnictví",
      budgetResultNote: "Rozpočtový výsledek není prostý rozdíl příjmů a plateb: auditovaný výpočet zahrnuje přenesené prostředky, kurzové rozdíly a další úpravy.",
      scopeTitle: "Co ještě není v součtu 27 zemí", nonEuSpending: "Výdaje mimo EU", otherGeography: "Ostatní geografické přiřazení", otherEarmarked: "Ostatní účelově vázané výdaje", ngeuOutside: "NGEU mimo sloupce 27 zemí", eu27Collective: "EU-27 společně, bez přiřazení zemi", outsideCountryView: "Mimo porovnání zemí celkem",
      referenceWorkbook: "— zdroj přiřazení zemím a národních příspěvků.", referenceAccounts: "— tabulky rozpočtových příjmů, plateb a výsledku.", referenceEca: "— nezávislé potvrzení skladby příjmů.",
      flowMeaning: "Jde jen o peníze tam a zpět. Přínos členství to neměří.",
      flowMethod: "Jak se rozdíl počítá",
      flowScope: "Zdroj: Evropská komise, GŘ pro rozpočet, {year}, běžné ceny. Rozdíl, částka na osobu a podíl jsou naše výpočty.",
      perPerson: "{amount} na osobu",
      ofIncome: "{amount} národního důchodu",
      comparisonTitle: "Výdaje EU a platby podle zemí",
      comparisonRegular: "Bez peněz na obnovu utratila EU víc, než kolik země zaplatila, v {positive} z {total} zemí",
      comparisonIntro: "Zeleně: EU v zemi utratila víc, než kolik země zaplatila. Červeně: země zaplatila víc. Kliknutím na zemi zobrazíte její čísla na celé stránce.",
      unitPerson: "€ na osobu",
      includeRecovery: "Započítat peníze na obnovu (NextGenerationEU)",
      unitNoteEuro: "Výdaje EU v zemi minus platba země, {year}, běžné ceny.",
      unitNotePerson: "Výdaje EU v zemi minus platba země, {year}, děleno počtem obyvatel. Ten počítáme z údajů MMF: HDP děleno HDP na osobu.",
      unitNoteIncome: "Výdaje EU v zemi minus platba země, {year}, jako podíl hrubého národního důchodu (HND): kolik za rok vydělají obyvatelé a firmy země, obvykle blízko velikosti ekonomiky (HDP).",
      hostsNote: "Belgie a Lucembursko vyčnívají, protože v nich sídlí většina institucí EU. Bez správy EU by jejich rozdíl byl {belgium} a {luxembourg}.",
      personMissing: "Počty obyvatel se nepodařilo načíst, proto částky na osobu chybí. Zvolte jinou jednotku.",
      personLoading: "Načítáme počty obyvatel.",
      shareShort: "% národního důchodu",
      personShort: "Na osobu",
      differenceRegular: "Rozdíl bez peněz na obnovu",
      recoveryShort: "Z toho na obnovu",
      downloadAll: "Stáhnout všechny země a roky (CSV)",
      historyShare: "V podílu na národním důchodu utratila EU {place} nejvíc v roce {year}: {amount}",
      historyIntro: "Přerušovaná čára ukazuje rozdíl mezi tím, co EU utratila, a tím, co země zaplatila.",
      historyPartial: "První rok není celý.",
      programmeCount: "Počet fondů a programů: {count}",
      ofTotal: "{share} z celku",
      customsText: "Za rok {year} je pro zemi {name} vykázáno {amount} na clech a odvodech z cukru. Patří přímo EU a zboží často vstupuje přes jednu zemi a prodá se v jiné. Kdyby se počítala jako zaplacená, rozdíl by byl {net}.",
      recoveryTitle: "Peníze na obnovu: započítány jako utracené",
      recoveryText: "{amount} z peněz utracených {place} v roce {year} je na obnovu. EU si je půjčila, proto nejsou v platbě žádné země. Bez nich by rozdíl byl {net}.",
      recoveryNone: "Za rok {year} nejsou pro zemi {name} žádné peníze na obnovu vykázány. Kde jsou, počítají se jako utracené, ale půjčky EU nejsou v platbě žádné země.",
      administrationTitle: "Správa EU: započítána tam, kde se platí",
      administrationText: "{amount} z peněz utracených {place} v roce {year} šlo na instituce, zaměstnance a důchody EU. Bez nich by rozdíl byl {net}.",
      administrationNone: "Za rok {year} zdroj pro zemi {name} žádné takové výdaje neuvádí. Většina připadá na Belgii a Lucembursko, kde sídlí hlavní instituce.",
      officialTitle: "Oficiální saldo: počítá se jinak",
      officialCopy: "Provozní rozpočtové saldo Komise vynechává správu i cla a upravuje platby tak, aby součet všech zemí byl nula. Součet našich rozdílů nula není, proto obě čísla přímo nesrovnávejte.",
      personDefinition: "Rozdíl dělený počtem obyvatel. Počet obyvatel je náš výpočet: nominální HDP děleno HDP na osobu, obojí v amerických dolarech, MMF, World Economic Outlook, říjen 2026.",
      incomeDefinition: "Rozdíl dělený hrubým národním důchodem (HND) z tabulky Komise. Podle HND EU určuje většinu platby každé země.",
      referenceOfficial: "— definice oficiálního provozního rozpočtového salda.",
      referencePopulation: "— HDP a HDP na osobu, ze kterých počítáme obyvatele."
    },
    en: {
      reportTitle: "Money between countries and the EU", country: "Country", year: "Year",
      findingIn: "The EU spent {in} in {place} in {year}. {name} paid in {out}.",
      findingOut: "{name} paid {out} into the EU budget in {year}. The EU spent {in} there.",
      findingMissing: "{name} paid {out} into the EU budget in {year}. How much the EU spent there is missing from the data.",
      spentIn: "Spent in {place}", paidBy: "Paid in by {place}", difference: "Difference",
      recoveryPart: "of which {amount} is recovery money (NextGenerationEU)",
      administrationPart: "{amount} of this pays for the EU’s own institutions and staff.",

      navComparison: "27 countries", navHistory: "History", navBreakdown: "Where it goes", navLeftOut: "How it is counted", navMethod: "Definitions and sources",
      comparisonFinding: "EU spending was higher than the country’s payment in {positive} of {total} countries",
      unitsLabel: "Unit", unitEuro: "€ bn", unitIncome: "% of national income",



      missingSpending: "Regular EU spending for {year} is missing from the data for {countries}.",
      rankAdministration: "{amount} spent on running the EU", rankLabel: "{country}: difference {net}, spent {in}, paid in {out}",
      showFigures: "Show all figures", showYears: "Show all years",
      spentShort: "Spent in the country", paidShort: "Paid in to the EU", ownResources: "Paid in with customs, before adjustments",
      historyTitle: "Since joining the EU", historyFinding: "EU spending in {place} was highest in {year}, at {amount}",
      historyNote: "{country}, member since {since}. Current prices, not adjusted for inflation; the switch to % of national income makes distant years comparable. From 2021, spending includes recovery money. Source: European Commission, DG Budget.",
      euroBillions: "€ bn",
      breakdownTitle: "Where EU money goes", breakdownMost: "Most EU money in {place} goes to {heading}: {amount} of {total}", breakdownLargest: "The largest part of EU money in {place} goes to {heading}: {amount} of {total}",
      breakdownNote: "Open a heading to see its funds and programmes. {amount} of the total is recovery money (NextGenerationEU).",
      breakdownNotePlain: "Open a heading to see its funds and programmes.",
      smallerHeadings: "Smaller headings",
      programme: "Fund / programme", regular: "Regular EU spending", total: "Total", share: "Share of heading", shareOfSpending: "Share of all spending here",
      detailUnits: "EUR million, current prices",
      detailSource: "Source: European Commission · DG Budget", downloadDetail: "Download programmes CSV", workbook: "Source workbook ↗",
      detailMethod: "Totals add up the most detailed rows in the source, so nothing is counted twice. This is spending the Commission assigns to a country, not a list of projects or recipients.",
      sourceCells: "Source cells", noProgrammes: "The source provides no further breakdown here.",
      leftOutTitle: "How the difference is counted",
      customsTitle: "Customs duties: not counted",

      bypassTitle: "State budget: a separate account", bypassCopy: "National authorities manage cohesion and farm funds, which may pass through public budgets. A university, company or town can be paid directly. So do not add the amount spent in a country to its state revenue.",
      benefitsTitle: "Benefits of membership: not counted", benefitsCopy: "Trade in the single market and gains from projects in other countries are not payments, so they are not in these figures. A minus does not show that a country loses from membership, and a plus does not show that it gains.",
      methodTitle: "Definitions and sources",
      spentDefinition: "EU budget spending that the Commission attributes to recipients in the country, including separately reported NextGenerationEU.",
      paidDefinition: "The national contribution based on VAT, gross national income and non-recycled plastics, including adjustments. Customs are excluded.",
      differenceDefinition: "Our calculation: spent minus paid in. It is not the Commission’s official operating budgetary balance or a valuation of membership.",
      pricesTitle: "Prices and period", pricesDefinition: "Actuals for the calendar year in current prices, not adjusted for inflation. These are not plans or promised funds.",
      primarySource: "Primary source", sourcePublisher: "European Commission, DG Budget", sourceName: "EU spending and revenue — Data 2000–2024", openSource: "Open source and XLSX ↗", footer: "EU budget flows · European Commission",
      loadError: "The EU budget-flow data could not be loaded.",
      balanceTitle: "How this relates to the whole EU budget",
      balanceWarning: "Added up for all 27 countries, the difference is not an EU budget surplus. Recovery money is included in spending, but the EU’s borrowing for it is not a national payment.",
      attributedSpending: "Spent in the EU-27", nationalContributionsAll: "Paid in by the EU-27", ngeuIncluded: "Of which NextGenerationEU", regularDifference: "Regular-budget difference", ofDifference: "of the difference",
      auditedTitle: "How the EU budget was financed", auditedIntro: "The consolidated accounts add the funding sources omitted from the country comparison.",
      nonCustomsOwn: "National resources excluding customs", traditionalOwn: "Customs resources", otherRevenue: "Other revenue", ngeuBorrowing: "NGEU bond proceeds", totalRevenue: "Total revenue", totalPayments: "Total payments", budgetResult: "Budget result", auditedUnits: "modified cash accounting",
      budgetResultNote: "The budget result is not simply revenue minus payments: the audited calculation includes carried-over appropriations, exchange differences and other adjustments.",
      scopeTitle: "What else is outside the 27-country total", nonEuSpending: "Spending outside the EU", otherGeography: "Other geographic attribution", otherEarmarked: "Other assigned expenditure", ngeuOutside: "NGEU outside the 27 country columns", eu27Collective: "EU-27 collectively, not assigned to a country", outsideCountryView: "Total outside country comparison",
      referenceWorkbook: "— source for country attribution and national contributions.", referenceAccounts: "— budget revenue, payments and result tables.", referenceEca: "— independent confirmation of the revenue mix.",
      flowMeaning: "This is only money in and money out. It does not measure what membership is worth.",
      flowMethod: "How the difference is counted",
      flowScope: "Source: European Commission, DG Budget, {year}, current prices. The difference, per person and share are our calculations.",
      perPerson: "{amount} per person",
      ofIncome: "{amount} of national income",
      comparisonTitle: "EU spending and payments by country",
      comparisonRegular: "Without recovery money, EU spending was higher than the country’s payment in {positive} of {total} countries",
      comparisonIntro: "Green: the EU spent more there than the country paid in. Red: the country paid in more. Click a country to see its figures across the page.",
      unitPerson: "€ per person",
      includeRecovery: "Include recovery money (NextGenerationEU)",
      unitNoteEuro: "EU spending minus the country’s payment, {year}, current prices.",
      unitNotePerson: "EU spending minus the country’s payment, {year}, divided by population. We work out population from IMF figures: GDP divided by GDP per person.",
      unitNoteIncome: "EU spending minus the country’s payment, {year}, as a share of gross national income (GNI): what a country’s residents earn in a year, usually close to the size of the economy (GDP).",
      hostsNote: "Belgium and Luxembourg stand out because most EU institutions are there. Without EU administration, their difference would be {belgium} and {luxembourg}.",
      personMissing: "Population data could not be loaded, so per-person amounts are missing. Choose another unit.",
      personLoading: "Loading population data.",
      shareShort: "% of national income",
      personShort: "Per person",
      differenceRegular: "Difference without recovery money",
      recoveryShort: "Of which recovery money",
      downloadAll: "Download all countries and years (CSV)",
      historyShare: "As a share of national income, EU spending in {place} was highest in {year}, at {amount}",
      historyIntro: "The dashed line is the gap between what the EU spent and what the country paid in.",
      historyPartial: "The first year is partial.",
      programmeCount: "{count} funds and programmes",
      ofTotal: "{share} of the total",
      customsText: "{amount} in customs duties and sugar levies was reported for {name} in {year}. They belong to the EU directly, and goods often enter through one country and are sold in another. If they counted as paid in, the difference would be {net}.",
      recoveryTitle: "Recovery money: counted as spent",
      recoveryText: "{amount} of the spending in {place} in {year} is recovery money. The EU borrowed it, so it does not appear in any country’s payment. Without it, the difference would be {net}.",
      recoveryNone: "No recovery money is reported for {name} in {year}. Where it is, it counts as spent, but the EU’s borrowing does not appear in any country’s payment.",
      administrationTitle: "EU administration: counted where it is paid",
      administrationText: "{amount} of the spending in {place} in {year} went on EU institutions, staff and pensions. Without it, the difference would be {net}.",
      administrationNone: "For {year}, the source reports no such spending in {place}. It mostly goes to Belgium and Luxembourg, where the main institutions are.",
      officialTitle: "Official balance: calculated differently",
      officialCopy: "The Commission’s operating budgetary balance leaves out both administration and customs, and adjusts payments so that all countries add up to zero. Our difference does not add up to zero, so do not compare the two directly.",
      personDefinition: "Difference divided by population. Population is our calculation: nominal GDP divided by GDP per person, both in US dollars, IMF World Economic Outlook, October 2026.",
      incomeDefinition: "Difference divided by gross national income (GNI) from the Commission’s workbook. The EU uses GNI to set most of each country’s payment.",
      referenceOfficial: "— definition of the official operating budgetary balance.",
      referencePopulation: "— GDP and GDP per person, used to work out population."
    }
  };
  // Czech needs the locative ("v Česku") and the genitive ("z Česka") for each member.
  const czechPlaces = {
    AUT: ["v Rakousku", "z Rakouska"], BEL: ["v Belgii", "z Belgie"], BGR: ["v Bulharsku", "z Bulharska"], HRV: ["v Chorvatsku", "z Chorvatska"],
    CYP: ["na Kypru", "z Kypru"], CZE: ["v Česku", "z Česka"], DNK: ["v Dánsku", "z Dánska"], EST: ["v Estonsku", "z Estonska"],
    FIN: ["ve Finsku", "z Finska"], FRA: ["ve Francii", "z Francie"], DEU: ["v Německu", "z Německa"], GRC: ["v Řecku", "z Řecka"],
    HUN: ["v Maďarsku", "z Maďarska"], IRL: ["v Irsku", "z Irska"], ITA: ["v Itálii", "z Itálie"], LVA: ["v Lotyšsku", "z Lotyšska"],
    LTU: ["v Litvě", "z Litvy"], LUX: ["v Lucembursku", "z Lucemburska"], MLT: ["na Maltě", "z Malty"], NLD: ["v Nizozemsku", "z Nizozemska"],
    POL: ["v Polsku", "z Polska"], PRT: ["v Portugalsku", "z Portugalska"], ROU: ["v Rumunsku", "z Rumunska"], SVK: ["na Slovensku", "ze Slovenska"],
    SVN: ["ve Slovinsku", "ze Slovinska"], ESP: ["ve Španělsku", "ze Španělska"], SWE: ["ve Švédsku", "ze Švédska"]
  };
  // Plain names for the official headings, in the form the finding sentence needs.
  const headingPhrases = {
    cs: {1: "výzkum, dopravu a jednotný trh", 2: "regiony, zaměstnanost a obnovu", 3: "zemědělství a životní prostředí", 4: "migraci a ochranu hranic", 5: "bezpečnost a obranu", 6: "sousední země a svět", 7: "chod EU", S: "pomoc po katastrofách a otřesech", O: "ostatní výdaje"},
    en: {1: "research, transport and the single market", 2: "regions, jobs and recovery", 3: "farming and the environment", 4: "migration and borders", 5: "security and defence", 6: "neighbouring countries and the world", 7: "running the EU", S: "help after disasters and shocks", O: "other spending"}
  };
  // What each official heading pays for, from the largest programmes the workbook lists under it.
  const headingExamples = {
    cs: {1: "Výzkum (Horizont Evropa), vesmír, dopravní a energetické sítě", 2: "Fondy pro regiony, zaměstnanost, Erasmus+ a většina peněz na obnovu", 3: "Platby zemědělcům, venkov, rybolov a příroda", 4: "Azyl, integrace a ochrana hranic", 5: "Obrana, vnitřní bezpečnost, odstavení jaderných elektráren", 6: "Spolupráce se zeměmi mimo EU", 7: "Instituce EU, jejich zaměstnanci, důchody a evropské školy", S: "Pomoc po katastrofách, brexitu a hromadném propouštění", O: "Výdaje bez jiného okruhu"},
    en: {1: "Research (Horizon Europe), space, transport and energy links", 2: "Funds for regions and jobs, Erasmus+ and most recovery money", 3: "Payments to farmers, rural areas, fisheries and nature", 4: "Asylum, integration and border protection", 5: "Defence, internal security, closing nuclear plants", 6: "Cooperation with countries outside the EU", 7: "EU institutions, their staff, pensions and European schools", S: "Help after disasters, Brexit and mass layoffs", O: "Spending outside the other headings"}
  };
  const ADMINISTRATION = "7";
  const lang = () => document.documentElement.lang === "en" ? "en" : "cs";
  const t = (key) => copy[lang()][key];
  const locale = () => lang() === "en" ? "en-GB" : "cs-CZ";
  const money = (million, signed=false) => {
    if (!Number.isFinite(million)) return "—";
    const value = million / 1000;
    const formatted = new Intl.NumberFormat(locale(), {minimumFractionDigits:Math.abs(value)<10?2:1, maximumFractionDigits:Math.abs(value)<10?2:1}).format(Math.abs(value));
    const sign = million < 0 ? "−" : signed && million > 0 ? "+" : "";
    return lang()==="en" ? `${sign}€${formatted}bn` : `${sign}${formatted} mld. €`;
  };
  const countryName = (country) => country[`name_${lang()}`];
  // Breakdown lines can be tiny: below €0.1bn show millions instead of "€0.00bn".
  const moneyFine = (million) => {
    if (!Number.isFinite(million) || Math.abs(million) >= 100) return money(million);
    if (million === 0) return lang()==="en" ? "€0" : "0 €";
    const tiny = Math.abs(million) < 0.1, value = tiny ? 0.1 : Math.abs(million), digits = value < 10 ? 1 : 0;
    const formatted = new Intl.NumberFormat(locale(), {minimumFractionDigits:digits, maximumFractionDigits:digits}).format(value);
    const text = lang()==="en" ? `€${formatted}m` : `${formatted} mil. €`;
    return tiny ? `${lang()==="en" ? "under" : "pod"} ${text}` : `${million < 0 ? "−" : ""}${text}`;
  };
  const percentOfIncome = (row) => Number.isFinite(row?.accounting_difference_m_eur) && row.gni_m_eur > 0 ? row.accounting_difference_m_eur / row.gni_m_eur * 100 : null;
  const signedPercent = (value, signed=true) => Number.isFinite(value) ? `${value < 0 ? "−" : signed && value > 0 ? "+" : ""}${new Intl.NumberFormat(locale(), {minimumFractionDigits:2, maximumFractionDigits:2}).format(Math.abs(value))}${lang()==="en" ? "%" : " %"}` : "—";
  const fill = (key, values) => t(key).replace(/\{(\w+)\}/g, (_, name) => values[name] ?? "");
  const nowrap = (value) => String(value).replace(/ /g, "\u00a0");
  const placeWords = (item) => {
    const name = countryName(item);
    if (lang()==="cs") return {name, place:czechPlaces[item.iso3]?.[0] || name, from:czechPlaces[item.iso3]?.[1] || name};
    return item.iso3==="NLD" ? {name:`The ${name}`, place:`the ${name}`, from:`the ${name}`} : {name, place:name, from:name};
  };
  const perPersonText = (value, signed=true) => {
    if (!Number.isFinite(value)) return "—";
    const rounded = Math.sign(value) * Math.round(Math.abs(value)), text = new Intl.NumberFormat(locale(), {maximumFractionDigits:0}).format(Math.abs(rounded)), sign = rounded < 0 ? "−" : signed && rounded > 0 ? "+" : "";
    return lang()==="en" ? `${sign}€${text}` : `${sign}${text} €`;
  };
  // Millions of people, implied by two IMF series for the same country and year.
  const population = (item, row) => state.population?.get(item.iso3)?.get(row?.year) ?? null;
  const perPerson = (amount, item, row) => { const people = population(item, row); return Number.isFinite(amount) && people > 0 ? amount / people : null; };
  const regularDifference = (row) => Number.isFinite(row?.mff_spending_m_eur) && Number.isFinite(row.national_contribution_m_eur) ? row.mff_spending_m_eur - row.national_contribution_m_eur : null;
  const administrationHeading = (row) => row?.spending_breakdown?.find((entry) => entry.code===ADMINISTRATION);
  const administrationSpending = (row) => {
    const amount = administrationHeading(row)?.amount_m_eur;
    return amount >= (row?.allocated_spending_m_eur || Infinity) * .25 ? amount : null;
  };
  const country = () => state.data.countries.find((item) => item.iso3 === state.country) || state.data.countries[0];
  const rowFor = (item, year=state.year) => item.series.find((row) => row.year === year);
  const selectedRow = () => rowFor(country());
  const workbookForYear = (year=state.year) => state.data.sourcesByYear?.[year] || state.data.sources;
  const updateUrl = () => {const url=new URL(location.href);url.searchParams.set("code",state.country);url.searchParams.set("year",state.year);url.searchParams.set("lang",lang());for(const [key,value,on] of [["unit",state.unit,state.unit!=="eur"],["recovery","0",!state.recovery],["history","gni",state.historyUnit==="gni"]]){if(on)url.searchParams.set(key,value);else url.searchParams.delete(key)}history.replaceState({},"",url)};

  function translate(){
    document.querySelectorAll("[data-eu-copy]").forEach((node)=>{const value=t(node.dataset.euCopy);if(value)node.textContent=value});
    document.querySelectorAll("[data-eu-label]").forEach((node)=>node.setAttribute("aria-label",t(node.dataset.euLabel)));
    document.title = lang()==="en" ? "Money between countries and the EU — Public Spending Data" : "Peníze mezi zeměmi a EU — Public Spending Data";
  }

  function renderSelectors(){
    const selected=country();
    $("#eu-country").innerHTML=state.data.countries.slice().sort((a,b)=>countryName(a).localeCompare(countryName(b),locale())).map((item)=>`<option value="${item.iso3}" ${item.iso3===selected.iso3?"selected":""}>${esc(countryName(item))}</option>`).join("");
    const years=selected.series.filter((row)=>row.year>=Math.max(2021,selected.member_since)).map((row)=>row.year).sort((a,b)=>b-a);
    if(!years.includes(state.year))state.year=years[0];
    $("#eu-year").innerHTML=years.map((year)=>`<option value="${year}" ${year===state.year?"selected":""}>${year}</option>`).join("");
  }

  function renderHero(){
    const item=country(),row=selectedRow(),words=placeWords(item);
    const spent=row?.allocated_spending_m_eur,paid=row?.national_contribution_m_eur,net=row?.accounting_difference_m_eur;
    const amount=(value,tone)=>`<em class="${tone}">${esc(nowrap(money(value)))}</em>`;
    const sentence=!Number.isFinite(spent)?"findingMissing":spent>=paid?"findingIn":"findingOut";
    $("#eu-finding").innerHTML=fill(sentence,{year:state.year,name:esc(words.name),place:esc(nowrap(words.place)),from:esc(nowrap(words.from)),in:amount(spent,"in"),out:amount(paid,"out")});
    const largest=Math.max(spent||0,paid||0,1),recovery=row?.ngeu_spending_m_eur>0&&Number.isFinite(spent)?row.ngeu_spending_m_eur:0,administration=administrationSpending(row);
    const width=(value)=>`${Math.max(0,value)/largest*100}%`;
    const spentRow=`<div class="eu-flow is-in"><p><span>${esc(fill("spentIn",words))}</span><strong>${esc(money(spent))}</strong></p><div class="eu-flow-track" aria-hidden="true"><i style="width:${width((spent||0)-recovery)}"></i>${recovery?`<i class="recovery" style="width:${width(recovery)}"></i>`:""}</div>${recovery?`<small><i aria-hidden="true"></i>${esc(fill("recoveryPart",{amount:moneyFine(recovery)}))}</small>`:""}${administration?`<small class="plain">${esc(fill("administrationPart",{amount:money(administration)}))}</small>`:""}</div>`;
    const paidRow=`<div class="eu-flow is-out"><p><span>${esc(fill("paidBy",words))}</span><strong>${esc(money(paid))}</strong></p><div class="eu-flow-track" aria-hidden="true"><i style="width:${width(paid||0)}"></i></div></div>`;
    $("#eu-flow-bars").innerHTML=`${sentence==="findingIn"?spentRow+paidRow:paidRow+spentRow}<p class="eu-flow-net"><span>${esc(t("difference"))}</span><strong class="${net<0?"negative":"positive"}">${esc(money(net,true))}</strong></p>`;
    const person=perPerson(net,item,row),share=percentOfIncome(row);
    $("#eu-flow-scale").textContent=[person!==null&&fill("perPerson",{amount:perPersonText(person)}),share!==null&&fill("ofIncome",{amount:signedPercent(share)})].filter(Boolean).join(" · ");
    $("#eu-flow-scope").textContent=fill("flowScope",{year:state.year});
    renderCounting(item,row,words);
  }

  // Each counting choice, with what the selected country's difference would be under the other choice.
  function renderCounting(item,row,words){
    const net=row?.accounting_difference_m_eur,customs=row?.traditional_own_resources_m_eur,recovery=row?.ngeu_spending_m_eur,administration=administrationHeading(row)?.amount_m_eur;
    const values=(amount,result)=>({name:words.name,place:words.place,year:state.year,amount:moneyFine(amount),net:money(result,true)});
    $("#eu-customs-copy").textContent=fill("customsText",values(customs,Number.isFinite(net)?net-customs:NaN));
    $("#eu-recovery-copy").textContent=fill(recovery>0?"recoveryText":"recoveryNone",values(recovery,regularDifference(row)));
    $("#eu-administration-copy").textContent=administration>0?fill("administrationText",values(administration,Number.isFinite(net)?net-administration:NaN)):fill("administrationNone",values());
  }

  function positionTooltip(clientX,clientY){
    const tooltip=$("#eu-chart-tooltip");if(!tooltip)return;
    const gap=15,pad=12,rect=tooltip.getBoundingClientRect();let left=clientX+gap,top=clientY+gap;
    if(left+rect.width>innerWidth-pad)left=clientX-rect.width-gap;
    if(top+rect.height>innerHeight-pad)top=clientY-rect.height-gap;
    tooltip.style.left=`${Math.max(pad,left)}px`;tooltip.style.top=`${Math.max(pad,top)}px`;
  }
  function showTooltip(title,rows,clientX,clientY){
    const tooltip=$("#eu-chart-tooltip");if(!tooltip)return;
    tooltip.innerHTML=`<strong>${esc(title)}</strong>${rows.map(([label,value,tone])=>`<div><span>${esc(label)}</span><b class="${tone||""}">${esc(value)}</b></div>`).join("")}`;
    tooltip.hidden=false;positionTooltip(clientX,clientY);
  }
  function hideTooltip(){const tooltip=$("#eu-chart-tooltip");if(tooltip)tooltip.hidden=true;}
  function showBreakdownTooltip(code,clientX,clientY){
    const row=selectedRow(),item=row?.spending_breakdown?.find((entry)=>entry.code===code);if(!item)return;
    const share=row?.allocated_spending_m_eur?new Intl.NumberFormat(locale(),{style:"percent",maximumFractionDigits:1}).format(item.amount_m_eur/row.allocated_spending_m_eur):"—";
    showTooltip(`${item[`label_${lang()}`]} · ${state.year}`,[[t("regular"),moneyFine(item.mff_spending_m_eur)],["NextGenerationEU",moneyFine(item.ngeu_spending_m_eur)],[t("total"),moneyFine(item.amount_m_eur)],[t("shareOfSpending"),share]],clientX,clientY);
  }

  const unitButtons=(name,options,active)=>options.map(([unit,label])=>`<button type="button" data-${name}="${unit}" aria-pressed="${active===unit}">${esc(t(label))}</button>`).join("");
  let historyVersion=0;
  function renderHistory(){
    const item=country(),words=placeWords(item),rows=item.series.filter((row)=>row.year>=item.member_since&&Number.isFinite(row.national_contribution_m_eur));
    const reported=rows.filter((row)=>Number.isFinite(row.allocated_spending_m_eur));
    const peak=reported.reduce((best,row)=>row.allocated_spending_m_eur>best.allocated_spending_m_eur?row:best,reported[0]);
    const share=state.historyUnit==="gni",shareOf=(row,key)=>Number.isFinite(row[key])&&row.gni_m_eur>0?row[key]/row.gni_m_eur*100:null;
    const sharePeak=reported.reduce((best,row)=>(shareOf(row,"allocated_spending_m_eur")??-1)>(shareOf(best,"allocated_spending_m_eur")??-1)?row:best,reported[0]);
    if(peak)$("#history-title").textContent=share?fill("historyShare",{place:words.place,year:sharePeak.year,amount:signedPercent(shareOf(sharePeak,"allocated_spending_m_eur"),false)}):fill("historyFinding",{place:words.place,year:peak.year,amount:money(peak.allocated_spending_m_eur)});
    $("#eu-history-units").innerHTML=unitButtons("eu-history-unit",[["eur","unitEuro"],["gni","unitIncome"]],state.historyUnit);
    const gaps=rows.filter((row)=>!Number.isFinite(row.allocated_spending_m_eur)).map((row)=>row.year);
    // Accession on 1 May 2004 and 1 July 2013 makes those first years partial.
    $("#history-caption").textContent=[fill("historyNote",{country:countryName(item),since:item.member_since}),[2004,2013].includes(item.member_since)&&t("historyPartial"),gaps.length>0&&fill("missingSpending",{year:gaps.join(", "),countries:countryName(item)})].filter(Boolean).join(" ");
    $("#eu-history-body").innerHTML=rows.slice().reverse().map((row)=>`<tr><td>${row.year}</td><td class="${row.accounting_difference_m_eur<0?"negative":"positive"}"><b>${money(row.accounting_difference_m_eur,true)}</b></td><td>${money(row.allocated_spending_m_eur)}</td><td>${money(row.national_contribution_m_eur)}</td><td>${signedPercent(percentOfIncome(row))}</td></tr>`).join("");
    const plotted=(key)=>(row)=>share?shareOf(row,key):Number.isFinite(row[key])?row[key]/1000:null,shown=(value,signed)=>share?signedPercent(value,signed):money(value*1000,signed),version=++historyVersion;
    globalThis.PSDPlotReady?.then((plot)=>{
      if(version!==historyVersion)return;
      plot.render($("#eu-history-chart"),{
        type:"line",rows,locale:locale(),unit:t(share?"unitIncome":"euroBillions"),title:$("#history-title").textContent,endLabels:true,showPoints:false,height:400,
        labelTitle:t("year"),selectedLabel:state.year<rows.at(-1).year?state.year:undefined,format:(value)=>shown(value,false),axisFormat:(value)=>new Intl.NumberFormat(locale(),{maximumFractionDigits:1}).format(value),
        fields:[
          {key:"spent",label:t("spentShort"),color:"#7d8a22",value:plotted("allocated_spending_m_eur")},
          {key:"paid",label:t("paidShort"),color:"#2155d9",value:plotted("national_contribution_m_eur")},
          {key:"difference",label:t("difference"),color:"#8b8d83",dash:"5 4",value:plotted("accounting_difference_m_eur"),format:(value)=>shown(value,true)}
        ]
      });
    }).catch((error)=>console.error("EU budget history chart",error));
  }

  function renderBreakdown(){
    const row=selectedRow(),items=(row?.spending_breakdown||[]).slice().sort((a,b)=>b.amount_m_eur-a.amount_m_eur);const max=Math.max(...items.map((item)=>item.amount_m_eur),1);
    const number=(value)=>new Intl.NumberFormat(locale(),{maximumFractionDigits:3}).format(value);
    const openCodes=new Set([...document.querySelectorAll(".eu-programme-group[open]")].map((node)=>node.dataset.heading));
    const shareText=(value)=>{const part=value/items.reduce((all,entry)=>all+entry.amount_m_eur,0)*100;return `${part>0&&part<1?"<1":new Intl.NumberFormat(locale(),{maximumFractionDigits:0}).format(part)}${lang()==="en"?"%":" %"}`};
    const drawHeading=(item)=>{
      const programmes=item.programmes||[];
      const heading=`<span>${esc(item[`label_${lang()}`])}<small>${esc(headingExamples[lang()][item.code]||"")}</small></span><div class="breakdown-track" aria-hidden="true"><div class="breakdown-fill" style="width:${Math.max(0,item.amount_m_eur/max*100)}%"></div></div><strong>${moneyFine(item.amount_m_eur)}<small>${esc(fill("ofTotal",{share:shareText(item.amount_m_eur)}))}</small></strong>`;
      if(!programmes.length)return `<div class="breakdown-row" data-eu-breakdown-code="${esc(item.code)}" tabindex="0">${heading}</div>`;
      return `<details class="eu-programme-group" data-heading="${esc(item.code)}"${openCodes.has(item.code)?" open":""}><summary class="breakdown-row" data-eu-breakdown-code="${esc(item.code)}">${heading}</summary><div class="eu-programme-content"><p>${esc(fill("programmeCount",{count:programmes.length}))} · ${esc(t("detailUnits"))} · ${esc(countryName(country()))} · ${state.year}</p><div class="eu-programme-scroll" tabindex="0" role="region" aria-label="${esc(item[`label_${lang()}`])}"><table><caption class="eu-programme-caption">${esc(item[`label_${lang()}`])}</caption><thead><tr><th scope="col">${esc(t("programme"))}</th><th scope="col">${esc(t("regular"))}</th><th scope="col">NextGenerationEU</th><th scope="col">${esc(t("total"))}</th><th scope="col">${esc(t("share"))}</th></tr></thead><tbody>${programmes.map((p)=>`<tr><th scope="row">${esc(p[`label_${lang()}`])}<small>${esc(p.code)} · ${esc(t("sourceCells"))}: ${esc(Object.values(p.source_cells||{}).join(" + "))}</small></th><td>${number(p.mff_spending_m_eur)}</td><td>${number(p.ngeu_spending_m_eur)}</td><td><strong>${number(p.amount_m_eur)}</strong></td><td>${item.amount_m_eur?new Intl.NumberFormat(locale(),{style:"percent",maximumFractionDigits:1}).format(p.amount_m_eur/item.amount_m_eur):"—"}</td></tr>`).join("")}</tbody><tfoot><tr><th scope="row">${esc(t("total"))}</th><td>${number(item.mff_spending_m_eur)}</td><td>${number(item.ngeu_spending_m_eur)}</td><td>${number(item.amount_m_eur)}</td><td>100 %</td></tr></tfoot></table></div></div></details>`;
    };
    const total=row?.allocated_spending_m_eur,sum=items.reduce((all,item)=>all+item.amount_m_eur,0);
    const small=items.filter((item)=>Math.abs(item.amount_m_eur)<sum*.02),main=small.length>1?items.filter((item)=>!small.includes(item)):items;
    const smallOpen=document.querySelector(".eu-small-headings")?.open;
    const smallTotal=small.reduce((all,item)=>all+item.amount_m_eur,0);
    $("#eu-breakdown-bars").innerHTML=items.length?main.map(drawHeading).join("")+(small.length>1?`<details class="eu-small-headings"${smallOpen?" open":""}><summary><span>${esc(t("smallerHeadings"))} (${small.length})</span><strong>${moneyFine(smallTotal)}<small>${esc(fill("ofTotal",{share:shareText(smallTotal)}))}</small></strong></summary>${small.map(drawHeading).join("")}</details>`:""):"";
    const top=items[0];
    $("#breakdown-title").textContent=top&&Number.isFinite(total)?fill(top.amount_m_eur>total/2?"breakdownMost":"breakdownLargest",{place:placeWords(country()).place,heading:headingPhrases[lang()][top.code]||top[`label_${lang()}`],amount:money(top.amount_m_eur),total:money(total)}):t("breakdownTitle");
    $("#breakdown-note").textContent=row?.ngeu_spending_m_eur>0?fill("breakdownNote",{amount:moneyFine(row.ngeu_spending_m_eur)}):t("breakdownNotePlain");
    $("#eu-programme-source").href=workbookForYear().download_url;
    $("#eu-programme-provenance").textContent=`${t("detailSource")} · ${state.year} · ${t("detailUnits")}`;
    $("#eu-programme-download").hidden=!items.some((item)=>item.programmes?.length);
  }

  function saveCSV(rows,name){
    const csv=rows.map((row)=>row.map((cell)=>`"${String(cell??"").replace(/"/g,'""')}"`).join(",")).join("\r\n");
    const url=URL.createObjectURL(new Blob(["\ufeff",csv],{type:"text/csv;charset=utf-8"}));
    const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async function downloadCountries(){
    if(!state.data)return;
    await state.populationReady;
    const fields=["iso3","country","year","spent_m_eur","of_which_recovery_m_eur","of_which_eu_administration_m_eur","paid_in_m_eur","customs_not_counted_m_eur","difference_m_eur","difference_without_recovery_m_eur","gni_m_eur","difference_pct_gni","population_million_implied_imf","difference_eur_per_person","source_url"];
    const rows=state.data.countries.flatMap((item)=>item.series.filter((row)=>row.year>=item.member_since).map((row)=>[item.iso3,countryName(item),row.year,row.allocated_spending_m_eur,row.ngeu_spending_m_eur,administrationHeading(row)?.amount_m_eur,row.national_contribution_m_eur,row.traditional_own_resources_m_eur,row.accounting_difference_m_eur,regularDifference(row),row.gni_m_eur,percentOfIncome(row),population(item,row),perPerson(row.accounting_difference_m_eur,item,row),workbookForYear(row.year).download_url]));
    saveCSV([fields,...rows],"eu-budget-countries-by-year.csv");
  }

  function downloadProgrammes(){
    const fields=["country","year","heading_code","programme_code","programme","regular_m_eur","ngeu_m_eur","total_m_eur","source_cells","source_url"];
    const rows=(selectedRow()?.spending_breakdown||[]).flatMap((h)=>(h.programmes||[]).map((p)=>[state.country,state.year,h.code,p.code,p[`label_${lang()}`],p.mff_spending_m_eur,p.ngeu_spending_m_eur,p.amount_m_eur,Object.values(p.source_cells).join(" + "),workbookForYear().download_url]));
    saveCSV([fields,...rows],`eu-programmes-${state.country}-${state.year}.csv`);
  }

  function comparisonRows(){return state.data.countries.map((item)=>({item,row:rowFor(item)})).filter(({row,item})=>row&&state.year>=item.member_since)}
  function renderComparison(){
    const recovery=state.recovery,netOf=recovery?(row)=>row.accounting_difference_m_eur:regularDifference;
    const rows=comparisonRows(),known=rows.filter(({row})=>Number.isFinite(netOf(row))),missing=rows.filter((entry)=>!known.includes(entry));
    const positive=known.filter(({row})=>netOf(row)>=0).length;
    $("#comparison-title").textContent=fill(recovery?"comparisonFinding":"comparisonRegular",{positive,total:known.length});
    $("#eu-units").innerHTML=unitButtons("eu-unit",[["eur","unitEuro"],["person","unitPerson"],["gni","unitIncome"]],state.unit);
    $("#eu-recovery-toggle").checked=recovery;
    const inUnit=(amount,item,row)=>!Number.isFinite(amount)?null:state.unit==="gni"?(row.gni_m_eur>0?amount/row.gni_m_eur*100:null):state.unit==="person"?perPerson(amount,item,row):amount;
    const measure=({item,row})=>inUnit(netOf(row),item,row),show=state.unit==="gni"?signedPercent:state.unit==="person"?perPersonText:(value)=>money(value,true);
    const ranked=known.map((entry)=>({...entry,value:measure(entry)})).filter(({value})=>Number.isFinite(value)).sort((a,b)=>b.value-a.value);
    const low=Math.min(0,...ranked.map(({value})=>value)),high=Math.max(0,...ranked.map(({value})=>value)),span=high-low||1,zero=-low/span*100;
    $("#eu-ranking").innerHTML=!ranked.length?`<li class="eu-note">${esc(t(state.population||state.populationFailed?"personMissing":"personLoading"))}</li>`:ranked.map(({item,row,value})=>{
      const selected=item.iso3===state.country,administration=administrationSpending(row),size=Math.abs(value)/span*100;
      const label=fill("rankLabel",{country:countryName(item),net:show(value),in:money(row.allocated_spending_m_eur),out:money(row.national_contribution_m_eur)});
      const negative=value<0,note=administration?`<small>${esc(fill("rankAdministration",{amount:money(administration)}))}</small>`:"";
      return `<li><button type="button" data-eu-rank="${item.iso3}" class="${negative?"is-negative":""}${selected?" is-selected":""}" aria-pressed="${selected}" aria-label="${esc(label)}" title="${esc(label)}"><span class="eu-rank-plot" style="--zero:${zero.toFixed(3)}%;--size:${size.toFixed(3)}%"><i></i><b>${esc(countryName(item))}</b><span class="eu-rank-value"><strong>${esc(show(value)).replace(/\s(mld\. €)$/," <span>$1</span>")}</strong>${note}</span></span></button></li>`;
    }).join("");
    const notes=[fill({eur:"unitNoteEuro",person:"unitNotePerson",gni:"unitNoteIncome"}[state.unit],{year:state.year})];
    const withoutAdministration=(code)=>{const entry=ranked.find(({item})=>item.iso3===code),heading=administrationHeading(entry?.row);return heading?inUnit(netOf(entry.row)-(recovery?heading.amount_m_eur:heading.mff_spending_m_eur),entry.item,entry.row):null};
    const belgium=withoutAdministration("BEL"),luxembourg=withoutAdministration("LUX");
    if(belgium!==null&&luxembourg!==null)notes.push(fill("hostsNote",{belgium:show(belgium),luxembourg:show(luxembourg)}));
    if(missing.length)notes.push(fill("missingSpending",{year:state.year,countries:missing.map(({item})=>countryName(item)).join(", ")}));
    $("#comparison-note").textContent=notes.join(" ");
    const value=({item,row})=>state.sort==="name"?countryName(item):state.sort==="person"?perPerson(row.accounting_difference_m_eur,item,row):state.sort==="share"?percentOfIncome(row):state.sort==="regular"?regularDifference(row):state.sort==="recovery"?row.ngeu_spending_m_eur:state.sort==="in"?row.allocated_spending_m_eur:state.sort==="out"?row.national_contribution_m_eur:state.sort==="own"?row.total_own_resources_m_eur:row.accounting_difference_m_eur;
    rows.sort((a,b)=>state.sort==="name"?value(a).localeCompare(value(b),locale())*state.direction:((value(a)??-Infinity)-(value(b)??-Infinity))*state.direction);
    $("#eu-comparison-body").innerHTML=rows.map(({item,row})=>`<tr${item.iso3===state.country?' class="is-selected" aria-current="true"':""}><td><span class="country-cell"><img src="${assetRoot}assets/flags/${item.eu_code==="EL"?"gr":item.eu_code.toLowerCase()}.svg" alt="" loading="lazy" decoding="async"><b>${esc(countryName(item))}</b></span></td><td class="${row.accounting_difference_m_eur<0?"negative":"positive"}"><b>${money(row.accounting_difference_m_eur,true)}</b></td><td>${perPersonText(perPerson(row.accounting_difference_m_eur,item,row))}</td><td>${signedPercent(percentOfIncome(row))}</td><td>${money(regularDifference(row),true)}</td><td>${money(row.allocated_spending_m_eur)}</td><td>${moneyFine(row.ngeu_spending_m_eur)}</td><td>${money(row.national_contribution_m_eur)}</td><td>${money(row.total_own_resources_m_eur)}</td></tr>`).join("");
  }

  function renderReconciliation(){
    const row=state.data.eu_reconciliation?.find((item)=>item.year===state.year)||state.data.eu_reconciliation?.at(-1);if(!row)return;
    const audited=state.data.audited_budget,breakdown=audited.revenue_breakdown;
    const ngeuShare=row.accounting_difference_m_eur?row.ngeu_attributed_spending_m_eur/row.accounting_difference_m_eur:0;
    $("#eu-balance-year").textContent=row.year;
    $("#eu-balance-equation").innerHTML=`<article><span>${esc(t("attributedSpending"))}<a class="eu-source-marker" href="#eu-reference-1" aria-label="Source 1">[1]</a></span><strong>${money(row.attributed_spending_m_eur)}</strong></article><b aria-hidden="true">−</b><article><span>${esc(t("nationalContributionsAll"))}<a class="eu-source-marker" href="#eu-reference-1" aria-label="Source 1">[1]</a></span><strong>${money(row.national_contribution_m_eur)}</strong></article><b aria-hidden="true">=</b><article class="result"><span>${esc(t("difference"))}</span><strong>${money(row.accounting_difference_m_eur,true)}</strong></article>`;
    $("#eu-balance-split").innerHTML=`<article><span>${esc(t("ngeuIncluded"))}</span><strong>${money(row.ngeu_attributed_spending_m_eur)}</strong><small>${new Intl.NumberFormat(locale(),{style:"percent",maximumFractionDigits:1}).format(ngeuShare)} ${esc(t("ofDifference"))}</small></article><article><span>${esc(t("regularDifference"))}</span><strong>${money(row.regular_difference_m_eur,true)}</strong><small>${money(row.regular_attributed_spending_m_eur)} − ${money(row.national_contribution_m_eur)}</small></article>`;

    $("#eu-audited-year").textContent=audited.year;
    const revenueItems=[["non-customs",t("nonCustomsOwn"),breakdown.non_customs_own_resources_m_eur],["customs",t("traditionalOwn"),breakdown.traditional_own_resources_m_eur],["other",t("otherRevenue"),breakdown.other_revenue_m_eur],["borrowing",t("ngeuBorrowing"),breakdown.ngeu_borrowing_proceeds_m_eur]];
    $("#eu-revenue-stack").innerHTML=revenueItems.map(([tone,label,value])=>`<span class="${tone}" style="width:${value/audited.revenue_m_eur*100}%" title="${esc(label)}: ${esc(money(value))}"></span>`).join("");
    $("#eu-revenue-legend").innerHTML=revenueItems.map(([tone,label,value])=>`<article><i class="${tone}"></i><span>${esc(label)}</span><strong>${money(value)}</strong></article>`).join("");
    $("#eu-audited-totals").innerHTML=`<article><span>${esc(t("totalRevenue"))}</span><strong>${money(audited.revenue_m_eur)}</strong></article><article><span>${esc(t("totalPayments"))}</span><strong>${money(audited.payments_m_eur)}</strong></article><article><span>${esc(t("budgetResult"))}</span><strong>${money(audited.budget_result_m_eur,true)}</strong><small>${esc(t("auditedUnits"))}</small></article>`;

    const scope=row.outside_country_view_breakdown;
    $("#eu-scope-breakdown").innerHTML=`<dl><div><dt>${esc(t("nonEuSpending"))}</dt><dd>${money(scope.non_eu_spending_m_eur)}</dd></div><div><dt>${esc(t("otherGeography"))}</dt><dd>${money(scope.other_geographic_spending_m_eur)}</dd></div><div><dt>${esc(t("otherEarmarked"))}</dt><dd>${money(scope.non_ngeu_earmarked_spending_m_eur)}</dd></div><div><dt>${esc(t("ngeuOutside"))}</dt><dd>${money(scope.ngeu_not_attributed_to_eu27_m_eur)}</dd></div>${scope.eu27_collective_allocation_m_eur?`<div><dt>${esc(t("eu27Collective"))}</dt><dd>${money(scope.eu27_collective_allocation_m_eur)}</dd></div>`:""}<div class="total"><dt>${esc(t("outsideCountryView"))}</dt><dd>${money(row.outside_country_view_m_eur)}</dd></div></dl>`;
    $("#eu-balance-workbook-source").href=workbookForYear().download_url;
    $("#eu-annual-accounts-source").href=state.data.sources.annual_accounts_url;
    $("#eu-eca-source").href=state.data.sources.eca_report_url;
  }

  function render(){
    translate();renderSelectors();renderHero();renderHistory();renderBreakdown();renderComparison();renderReconciliation();
    document.querySelectorAll('[data-eu-copy="sourceName"], #eu-balance-workbook-source').forEach((node) => { node.textContent = workbookForYear().title; });
    $("#eu-source-link").href = workbookForYear().page_url;
    updateUrl();
  }
  $("#eu-programme-download").addEventListener("click",downloadProgrammes);
  const selectCountry=(code)=>{state.country=code;state.year=Math.min(state.data.period.last,Math.max(country().member_since,state.year));render()};
  $("#eu-country").addEventListener("change",(event)=>selectCountry(event.target.value));
  $("#eu-ranking").addEventListener("click",(event)=>{const code=event.target.closest("[data-eu-rank]")?.dataset.euRank;if(!code)return;selectCountry(code);$(`[data-eu-rank="${code}"]`)?.focus({preventScroll:true})});
  $("#eu-units").addEventListener("click",(event)=>{const unit=event.target.closest("[data-eu-unit]")?.dataset.euUnit;if(!unit)return;state.unit=unit;renderComparison();updateUrl();$(`[data-eu-unit="${unit}"]`)?.focus({preventScroll:true})});
  $("#eu-recovery-toggle").addEventListener("change",(event)=>{state.recovery=event.target.checked;renderComparison();updateUrl()});
  $("#eu-history-units").addEventListener("click",(event)=>{const unit=event.target.closest("[data-eu-history-unit]")?.dataset.euHistoryUnit;if(!unit)return;state.historyUnit=unit;renderHistory();updateUrl();$(`[data-eu-history-unit="${unit}"]`)?.focus({preventScroll:true})});
  $("#eu-country-download").addEventListener("click",downloadCountries);
  // The full accounts are folded: a link to them must open them.
  const openLinkedAccounts=()=>{if(location.hash==="#reconciliation")$("#reconciliation").open=true};
  addEventListener("hashchange",openLinkedAccounts);openLinkedAccounts();
  $("#eu-year").addEventListener("change",(event)=>{state.year=Number(event.target.value);render()});
  $("#eu-comparison-table").querySelectorAll("th[data-sort]").forEach((th)=>th.addEventListener("click",()=>{const next=th.dataset.sort;if(state.sort===next)state.direction*=-1;else{state.sort=next;state.direction=next==="name"?1:-1}renderComparison()}));
  $("#eu-breakdown-bars").addEventListener("pointermove",(event)=>{const row=event.target.closest("[data-eu-breakdown-code]");if(row)showBreakdownTooltip(row.dataset.euBreakdownCode,event.clientX,event.clientY);else hideTooltip()});
  $("#eu-breakdown-bars").addEventListener("pointerleave",hideTooltip);
  $("#eu-breakdown-bars").addEventListener("focusin",(event)=>{const row=event.target.closest("[data-eu-breakdown-code]");if(!row)return;const rect=row.getBoundingClientRect();showBreakdownTooltip(row.dataset.euBreakdownCode,Math.min(innerWidth-24,rect.right),rect.top)});
  $("#eu-breakdown-bars").addEventListener("focusout",hideTooltip);
  addEventListener("psdlanguagechange",()=>{if(state.data)render()});
  async function load(path) {
    const response = await fetch(assetRoot + path);
    if (!response.ok) throw new Error(response.status);
    return response.json();
  }

  // The IMF file is large and only scales the figures, so it loads after the page is readable.
  function loadPopulation() {
    return load("data/countries/profiles/sovereign-benchmark-slim.v2.json").then(({ series }) => {
      state.population = new Map(series.map(({ country_code, metrics }) => {
        const gdp = new Map((metrics.nominal_gdp_usd_bn?.values || []).map((entry) => [entry.year, entry.value]));
        return [country_code, new Map((metrics.gdp_per_capita_usd?.values || []).filter((entry) => entry.value > 0 && gdp.get(entry.year) > 0).map((entry) => [entry.year, gdp.get(entry.year) * 1000 / entry.value]))];
      }));
    }).catch(() => { state.populationFailed = true; }).then(() => { renderHero(); renderComparison(); });
  }

  Promise.all([
    load("data/eu-budget-flows.v1.json"),
    load("data/economy/eu-budget-flows-2025.v1.json").catch(() => null),
  ]).then(([historical, latest]) => {
    state.data = historical;
    if (latest?.period.first > historical.period.last) {
      const newerCountries = new Map(latest.countries.map((country) => [country.iso3, country]));
      state.data = {
        ...historical,
        period: { ...historical.period, last: latest.period.last },
        countries: historical.countries.map((country) => ({
          ...country, series: [...country.series, ...(newerCountries.get(country.iso3)?.series || [])],
        })),
        eu_reconciliation: [...historical.eu_reconciliation, ...latest.eu_reconciliation],
        sourcesByYear: Object.fromEntries(latest.eu_reconciliation.map((row) => [row.year, latest.sources])),
      };
    }
    // Luxembourg 2022 carries only NextGenerationEU. A partial sum is not its EU spending: leave it missing.
    for (const row of state.data.countries.flatMap((item) => item.series)) {
      if (!Number.isFinite(row.mff_spending_m_eur)) { row.allocated_spending_m_eur = null; row.accounting_difference_m_eur = null; }
    }
    if (!state.data.countries.some((item) => item.iso3 === state.country)) state.country = "CZE";
    state.year = Math.min(state.year ?? state.data.period.last, state.data.period.last);
    render();
    state.populationReady = loadPopulation();
  }).catch((error) => {
    console.error("EU budget flows", error);
    document.querySelector("main").insertAdjacentHTML("afterbegin",`<p class="eu-load-error">${esc(t("loadError"))}</p>`);
  });
})();
