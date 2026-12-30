import { countries, sources as institutionalSources, tr } from './funding-systems.mjs';
export { countries, tr };
export const reviewed = '2026-09-20';
export const sources = {
  ...institutionalSources,
  czVat: {title:'Finanční správa · RUD 2026',url:'https://financnisprava.gov.cz/assets/cs/prilohy/d-kraje-a-obce/Schema_rozpoctoveho_urceni_dani_2026.pdf',vintage:'2026 statutory allocation'},
  czPension: {title:'ČSSZ · 2024 accounts',url:'https://www.cssz.cz/documents/20143/99686/Z%C3%A1vazn%C3%A9%2Bukazatele%2B%C4%8CSSZ_2024.pdf/7d118629-b25c-9b92-efc7-53d5571342fa',vintage:'2024 outturn'},
  usPension: {title:'SSA · Social Security trust funds',url:'https://www.ssa.gov/news/en/press/what-are-the-trust-funds.html',vintage:'Institutional guidance'},
  frPension: {title:'CNAV · financial statements',url:'https://www.lassuranceretraite.fr/portail-info/files/live/sites/pub/files/PDF/etat-financier-2025.pdf',vintage:'2025'},
  frRsa: {title:'CAF · RSA and the département',url:'https://www.caf.fr/allocataires/caf-des-bouches-du-rhone/offre-de-service/vie-professionnelle/le-revenu-de-solidarite-active-rsa',vintage:'Institutional guidance'},
  ruSocial: {title:'Social Fund of Russia · institutional history',url:'https://sfr.gov.ru/en/about/history/',vintage:'Merger effective January 2023'},
  uaPension: {title:'PFU · pension fund budget',url:'https://www.pfu.gov.ua/2174363-uryad-zatverdyv-byudzhet-pensijnogo-fondu-ukrayiny-na-2025-rik/',vintage:'2025 budget'},
  wofiCZE: {title:'OECD/UCLG · Czechia',url:'https://www.sng-wofi.org/country_profiles/czech_republic.html',vintage:'2022 profile · overall 2020 / functions 2019'},
  wofiUSA: {title:'OECD/UCLG · United States',url:'https://www.sng-wofi.org/country_profiles/united_states_of_america.html',vintage:'2022 profile · overall 2020 / functions 2019'},
  wofiFRA: {title:'OECD/UCLG · France',url:'https://www.sng-wofi.org/country_profiles/france.html',vintage:'2022 profile · overall 2020 / functions 2019'},
  wofiUKR: {title:'OECD/UCLG · Ukraine',url:'https://www.sng-wofi.org/country_profiles/ukraine.html',vintage:'2022 profile · 2020, before full-scale invasion'},
  levels: {title:'OECD · Government expenditure by function, Table 11',url:'https://data-explorer.oecd.org/vis?df%5Bds%5D=DisseminateFinalDMZ&df%5Bid%5D=DSD_NASEC10%40DF_TABLE11&df%5Bag%5D=OECD.SDD.NAD&df%5Bvs%5D=1.1',vintage:'Edition 1.1 · 2024'},
  eurostatLevels: {title:'Eurostat · gov_10a_exp',url:'https://ec.europa.eu/eurostat/databrowser/view/gov_10a_exp/default/table',vintage:'2024'},
  healthSchemes: {title:'OECD · Health at a Glance 2025, financing schemes',url:'https://www.oecd.org/en/publications/health-at-a-glance-2025_8f9e3f98-en/full-report/health-expenditure-by-financing-scheme_074bead0.html',vintage:'2025 edition'},
  pensionSize: {title:'OECD · Pensions at a Glance 2025, Table 8.2',url:'https://www.oecd.org/en/publications/pensions-at-a-glance-2025_e40274c1-en/full-report/public-expenditure-on-pensions_ddc9a2dd.html',vintage:'2020 column · public old-age and survivor cash benefits'},
};
export const vat = [
  {label:tr('State budget','Státní rozpočet'),value:63.84},
  {label:tr('Regions','Kraje'),value:10.23},
  {label:tr('Municipalities','Obce'),value:25.93},
];
const route=(id,label,nodes,note,sourceIds,partial=false)=>({id,label,nodes,note,sources:sourceIds,partial});
export const socialRoutes={
  CZE:{
    pensions:[route('pension',tr('A national pension, paid locally','Celostátní důchod, místní pobočka'),[tr('Pension contributions + state budget','Důchodové pojistné + státní rozpočet'),tr('ČSSZ · national administration','ČSSZ · státní správa'),tr('Pensioner’s account','Účet důchodce')],tr('Local ČSSZ offices administer a national system. Their location does not turn the pension into municipal spending. Main civilian scheme shown.','Místní pracoviště ČSSZ spravují celostátní systém. Jejich adresa nedělá z důchodu obecní výdaj. Zobrazen hlavní civilní systém.'),['czPension'])],
    social:[route('benefits',tr('Cash benefits and social services','Peněžní dávky a sociální služby'),[tr('National resources + local co-funding','Státní zdroje + místní spolufinancování'),tr('National benefit agencies / local service providers','Státní dávkové úřady / místní poskytovatelé služeb'),tr('Households and service users','Domácnosti a uživatelé služeb')],tr('Cash benefits and locally delivered services have different payment routes. National transfers also help fund regional and municipal social services.','Peněžní dávky a místní služby mají různé platební cesty. Státní transfery spolufinancují i krajské a obecní sociální služby.'),['wofiCZE','czPension'])],
  },
  USA:{
    pensions:[route('pension',tr('Federal Social Security','Federální Social Security'),[tr('Payroll tax + other trust-fund income','Odvody ze mzdy + další příjmy fondů'),tr('OASI trust fund → SSA','Fond OASI → SSA'),tr('Retirees and survivors','Důchodci a pozůstalí')],tr('The federal retirement programme runs through national trust funds and SSA. Separate state and local public-employee pension schemes also exist.','Federální důchodový program prochází celostátními fondy a SSA. Existují také samostatné penzijní systémy zaměstnanců států a samospráv.'),['usPension','wofiUSA'])],
    social:[route('benefits',tr('Shared funding, state administration','Společné financování, správa států'),[tr('Federal + state resources','Federální + státní zdroje'),tr('State / local benefit agencies','Dávkové úřady států a samospráv'),tr('Households / service providers','Domácnosti / poskytovatelé služeb')],tr('The mix varies by programme. A US state is below the federal government; it is not the national government.','Poměr závisí na programu. Americký stát je úrovní pod federací; není celostátní vládou.'),['wofiUSA'])],
  },
  FRA:{
    pensions:[route('pension',tr('Pension schemes, not municipal budgets','Důchodové systémy, nikoli obecní rozpočty'),[tr('Contributions + assigned resources','Pojistné + přidělené zdroje'),tr('CNAV / CARSAT and other schemes','CNAV / CARSAT a další systémy'),tr('Retiree’s account','Účet důchodce')],tr('Basic and complementary pensions follow different schemes. A regional pension office is not an elected regional government.','Základní a doplňkové důchody mají různé systémy. Regionální důchodová pokladna není volenou krajskou samosprávou.'),['frPension'])],
    social:[route('benefits',tr('RSA: the payer and the funder differ','RSA: plátce a financující úroveň se liší'),[tr('Département budget','Rozpočet departementu'),tr('CAF / MSA pays on its behalf','CAF / MSA platí jeho jménem'),tr('Eligible household','Oprávněná domácnost')],tr('This is the standard RSA route, with territorial exceptions. Other family and social benefits have other national financing arrangements.','Jde o standardní cestu RSA s územními výjimkami. Ostatní rodinné a sociální dávky mají jiné celostátní financování.'),['frRsa','wofiFRA'])],
  },
  RUS:{
    pensions:[route('pension',tr('The national Social Fund','Celostátní Sociální fond'),[tr('Contributions + federal transfers','Pojistné + federální transfery'),tr('Social Fund of Russia · SFR','Sociální fond Ruska · SFR'),tr('Pensioner’s account','Účet důchodce')],tr('SFR combined the pension and social-insurance funds in 2023. Territorial branches administer national programmes; current execution is only partially verified.','SFR spojil důchodový fond a fond sociálního pojištění v roce 2023. Územní pobočky spravují celostátní programy; současné provádění je ověřeno jen částečně.'),['ruSocial'],true)],
    social:[route('benefits',tr('Federal benefits and regional additions','Federální dávky a regionální podpora'),[tr('Federal resources / regional budgets','Federální zdroje / regionální rozpočty'),tr('SFR / regional social authorities','SFR / regionální sociální úřady'),tr('Households / social services','Domácnosti / sociální služby')],tr('The intermediary depends on the programme. No current cross-country percentage is inferred from this institutional map.','Mezičlánek závisí na programu. Z této institucionální mapy neodvozujeme aktuální procenta pro srovnání zemí.'),['ruSocial'],true)],
  },
  UKR:{
    pensions:[route('pension',tr('National pension financing','Celostátní financování důchodů'),[tr('Social contribution + state transfers','Sociální pojistné + státní transfery'),tr('Pension Fund of Ukraine · PFU','Penzijní fond Ukrajiny · PFU'),tr('Pensioner’s account','Účet důchodce')],tr('Territorial PFU offices belong to the national fund. This structural route does not allocate wartime foreign support to individual pensions.','Územní pracoviště PFU patří celostátnímu fondu. Tato strukturální cesta nepřiřazuje válečnou zahraniční podporu konkrétním důchodům.'),['uaPension'])],
    social:[route('benefits',tr('Benefits and community services','Dávky a komunitní služby'),[tr('National resources + local budgets','Celostátní zdroje + místní rozpočty'),tr('PFU / other administrators / local providers','PFU / další správci / místní poskytovatelé'),tr('Households and service users','Domácnosti a uživatelé služeb')],tr('PFU administers several social payments alongside pensions. Local authorities fund community services. Wartime arrangements are simplified here.','PFU vedle důchodů spravuje i řadu sociálních plateb. Samosprávy financují komunitní služby. Válečné uspořádání je zde zjednodušeno.'),['uaPension','wofiUKR'])],
  },
};
// Spending by regions and towns over all government spending, OECD Table 11 edition 1.1, 2024, millions of national currency.
// The all-government total is consolidated: grants from one level to another are counted once.
const level=(cz,us,fr)=>countries.map(c=>{const pair={CZE:cz,USA:us,FRA:fr}[c.code];return pair?{code:c.code,value:Math.round(pair[0]/pair[1]*1000)/10,local:pair[0],total:pair[1],year:2024,provisional:c.code==='FRA',source:'levels'}:{code:c.code,value:null,year:null,source:null};});
const gdp=numbers=>countries.map((c,i)=>numbers[i]===null?{code:c.code,value:null,year:null,source:null}:{code:c.code,value:numbers[i],year:2020,source:'pensionSize'});
export const benchmarks=[
  {id:'all',title:tr('Public spending that goes through regions and towns','Veřejné výdaje, které jdou přes kraje a obce'),denominator:'government_category',rows:level([974100,3453578],[5392916.831,11707231.286],[329745.6,1671793.8])},
  {id:'education',title:tr('Education spending that goes through regions and towns','Výdaje na vzdělávání, které jdou přes kraje a obce'),denominator:'government_category',rows:level([288322,365755],[1595354.076,1674152.147],[45962.7,148639.6])},
  {id:'health',title:tr('Government health spending that goes through regions and towns','Veřejné výdaje na zdraví, které jdou přes kraje a obce'),denominator:'government_category',rows:level([140526,727675],[1462642.068,3012318.488],[2445.9,261156.3])},
  {id:'social',title:tr('Social spending that goes through regions and towns, pensions included','Sociální výdaje včetně důchodů, které jdou přes kraje a obce'),denominator:'government_category',rows:level([77794,1065382],[259477.856,2289698.389],[59355.9,693028.8])},
  {id:'pensions',title:tr('Public pensions as a share of the economy (GDP)','Veřejné důchody jako podíl na ekonomice (HDP)'),denominator:'gdp',rows:gdp([8.6,7.4,14.4,null,null])},
];
// Chapter headings say what the diagram below them shows; the numbers are checked against the ledgers in the unit tests.
export const chapters={
  CZE:{
    school:tr('Education: the ministry pays 81 of every 100 Kč. Regions and towns spend 80.','Vzdělávání: ministerstvo platí 81 z každých 100 Kč. Kraje a obce utratí 80.'),
    schoolLead:tr('The state pays for teaching. The town or region that runs the school keeps it going.','Stát platí výuku. Obec nebo kraj, které školu zřizují, hradí její provoz.'),
    health:tr('Healthcare: seven health insurers pay hospitals and doctors.','Zdravotnictví: nemocnicím a lékařům platí sedm zdravotních pojišťoven.'),
    pension:tr('Pensions: contributions cover 93 of every 100 Kč paid out.','Důchody: pojistné pokryje 93 z každých 100 vyplacených korun.'),
    social:tr('Sickness benefits: one national office pays out 47.6 billion Kč a year.','Nemocenské dávky: jeden státní úřad vyplatí 47,6 miliardy Kč ročně.'),
  },
  USA:{
    school:tr('Schools: states pay 45 of every 100 dollars, local sources 43 and Washington 12.','Školy: státy USA platí 45 z každých 100 dolarů, místní zdroje 43 a Washington 12.'),
    schoolLead:tr('The local school district pools the money and runs the schools.','Peníze sdružuje místní školský obvod, který školy také provozuje.'),
    health:tr('Healthcare: households pay 11 of every 100 dollars directly.','Zdravotnictví: domácnosti platí přímo 11 z každých 100 dolarů.'),
    pension:tr('Pensions: payroll contributions bring in 83 of every 100 dollars. Reserves cover 8.','Důchody: odvody ze mzdy přinesou 83 z každých 100 dolarů. Rezervy pokryjí 8.'),
    social:tr('Low-income support (SSI): Washington pays 95 of every 100 dollars.','Sociální dávka SSI: Washington platí 95 z každých 100 dolarů.'),
  },
  FRA:{
    school:tr('Primary schools: the state pays the teachers, towns pay for the buildings.','Primární školy: stát platí učitele, obce budovy.'),
    schoolLead:tr('The amounts below cover the state part only.','Částky níže zahrnují jen státní část.'),
    health:tr('Healthcare: households pay 10 of every 100 euros directly.','Zdravotnictví: domácnosti platí přímo 10 z každých 100 eur.'),
    pension:tr('Pensions: the general scheme alone costs 160.9 billion euros a year.','Důchody: jen všeobecný režim stojí 160,9 miliardy eur ročně.'),
    social:tr('Minimum income (RSA): départements usually fund it, benefit offices pay it out.','Minimální příjem (RSA): obvykle ho financují departementy, vyplácejí ho pokladny dávek.'),
  },
  RUS:{
    school:tr('Schools: regions fund teaching through grants to municipalities.','Školy: výuku financují regiony dotacemi obcím.'),
    schoolLead:tr('Local budgets pay for the buildings. We found no amounts we could verify.','Budovy hradí místní rozpočty. Ověřitelné částky jsme nenašli.'),
    health:tr('Healthcare: compulsory insurance funds pay for standard care.','Zdravotnictví: standardní péči hradí fondy povinného pojištění.'),
    pension:tr('Pensions: one national Social Fund pays them.','Důchody: vyplácí je jeden celostátní Sociální fond.'),
    social:tr('Social support: federal benefits, with regional additions.','Sociální podpora: federální dávky a regionální příspěvky.'),
  },
  UKR:{
    school:tr('Schools: the state sends 103.2 billion hryvnias for teacher pay through local budgets.','Školy: stát posílá na platy učitelů 103,2 miliardy hřiven přes místní rozpočty.'),
    schoolLead:tr('This is the 2025 plan. Actual payments are missing.','Jde o plán na rok 2025. Skutečné platby chybí.'),
    health:tr('Healthcare: one national service buys care from hospitals and doctors.','Zdravotnictví: péči od nemocnic a lékařů nakupuje jedna celostátní služba.'),
    pension:tr('Pension Fund: insurance revenue brings in 84 of every 100 hryvnias in the 2025 plan.','Penzijní fond: příjmy pojištění tvoří v plánu na rok 2025 84 z každých 100 hřiven.'),
    social:tr('Social payments: 117.3 billion hryvnias go through the Pension Fund in the 2025 plan.','Sociální platby: přes Penzijní fond jde v plánu na rok 2025 117,3 miliardy hřiven.'),
  },
};
export function deltaFromCzech(row,baseline){
  if(!Number.isFinite(row.value)||!Number.isFinite(baseline.value)||row.year!==baseline.year)return null;
  return Math.round((row.value-baseline.value)*10)/10;
}
export function countryCode(search){const p=new URLSearchParams(search);const code=p.get('code')||p.get('country');return countries.some(c=>c.code===code)?code:'CZE';}
