// Editorial worked example. Amounts in CZK, classes 5 and 6. The four numbers per
// paragraph are Mohelnice, Prague 2, the city excluding transfers, and earmarked grants.
// Population at the start of each year. See the linked source tables below.
export const cases = {
  plan26: {
    year:2026, people:[9886,51511,1407084],
    services:[
      [44159663.60,279798300,9255901000,9180249000],
      [21420000,236266000,538495800,0],
      [22912100,12230000,958130200,0],
      [13717000,87105250,2583331000,2583331000],
      [4887000,7165000,466763400,0],
      [300000,42591000,65946000,0],
    ],
    // Revenue, current and capital expenditure. City: total expenditure, transfers to boroughs.
    budgets:[[352535010,291857769.87,153324663.60],[998445350,875470350,494867000]],
    city:[119054085500,11599109000],
  },
  plan25: {
    year:2025, people:[9782,51388,1397880],
    services:[
      [26962672,163239000,10171506000,9957854000],
      [16515000,176869000,429134600,0],
      [19849000,14780000,876340200,0],
      [4401000,61637000,3087029000,3087029000],
      [4221000,7060000,425638700,0],
      [0,49751000,63982000,0],
    ],
    budgets:[[365741715,238585538.55,147367612],[857093100,732043200,436712000]],
    city:[113486989600,8200712000],
  },
  actual25: {
    year:2025, actual:true, people:[9782,51388,1397880],
    services:[
      [32658455.27,206511587.05,11568286630,11567611680],
      [15430904.48,178338083.70,617175080,0],
      [18654552.87,11892638.73,876240130,0],
      [6411152.65,52223719.64,3696411840,3696411840],
      [4983876.66,7165000,542504410,0],
      [1532197.93,18323460.86,44919250,0],
    ],
  },
};
export const paragraphs = [
  ["3113","Základní školy","Primary schools"],["3745","Veřejná zeleň a vzhled obce","Public green spaces"],
  ["3722","Sběr a svoz odpadu","Waste collection"],["3111","Mateřské školy","Preschools"],
  ["3314","Knihovny","Libraries"],["3421","Volný čas dětí a mládeže","Youth activities"],
];

const prague = "https://opendata-storage.praha.eu/";
const plan = year => prague+"ROZ_rozpocet_finance/rozpocet/Zdroje/"+year+"/Rozpocet_MHMP_"+year+".csv";
export const sources = [
  ["MHMP · 12/2025",prague+"UCT_cerpani_rozpoctu/cerpani_rozpoctu/Zdroje/2025/12/Cerpani_rozpoctu_MHMP_2025.json"],
  ["MHMP · 2025",plan(2025)],["MHMP · 2026",plan(2026)],
  ["Praha 2 · 2026 · 1–3","https://www.praha2.cz/file/3610249"],
  ["Praha 2 · 196","https://www.praha2.cz/file/3610244"],
  ["ČSÚ · Mohelnice · 15","https://csu.gov.cz/docs/107807/b1cc48cf-a1a1-5af0-024b-883204dfc253/mesta2025_t1.xlsx?version=1.2"],
  ["ČSÚ · Praha · 4, 6","https://csu.gov.cz/docs/107839/62c39334-eb94-253d-b41d-ea281123ce37/RI_MC_4Q_2025.xlsx?version=1.1"],
  ["Praha · 2026 · 27","https://praha.eu/documents/d/praha/schvaleny-rozpocet-hlavniho-mesta-prahy-na-rok-2026-a-strednedoby-vyhled-rozpoctu-hlavniho-mesta-prahy-do-roku-2031"],
];
for (const [name,code,period] of [["Mohelnice","00303038","2610"],["Mohelnice","00303038","2512"],["Praha 2","00063461","2512"]])
  for (const [type,side,field] of [["odvetvovy","v","§"],["druhovy","v","5 + 6"],["druhovy","p","1–4"]])
    sources.push([name+" · 20"+period.slice(0,2)+" · "+field,
      "https://monitor.statnipokladna.gov.cz/api/rozpocet/"+type+"?ic="+code+"&obdobi="+period+"&cast="+side+"&uzemi=true"]);
