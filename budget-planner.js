export function flattenBudget(data) {
  return data.groups.flatMap((group) => group.items.map((item) => ({ ...item, group_id: group.id, group_label_cs: group.label_cs, group_label_en: group.label_en })));
}

export function calculateScenario(data, adjustments = new Map(), revenueAdjustment = 0) {
  const adjustmentOf = (id) => adjustments instanceof Map ? Number(adjustments.get(id) || 0) : Number(adjustments[id] || 0);
  const items = flattenBudget(data).map((item) => {
    const requested = adjustmentOf(item.id);
    const adjustment = Math.max(-item.amount_2027, Number.isFinite(requested) ? requested : 0);
    return { ...item, adjustment, scenario: item.amount_2027 + adjustment };
  });
  const expenditure = items.reduce((sum, item) => sum + item.scenario, 0);
  const revenue = data.headline.revenue_2027 + (Number.isFinite(Number(revenueAdjustment)) ? Number(revenueAdjustment) : 0);
  const deficit = expenditure - revenue;
  return {
    items,
    revenue,
    expenditure,
    deficit,
    balance: revenue - expenditure,
    spendingAdjustment: expenditure - data.headline.expenditure_2027,
    revenueAdjustment: revenue - data.headline.revenue_2027,
    deficitAdjustment: deficit - data.headline.deficit_2027,
  };
}

export function encodeScenario(adjustments = new Map()) {
  return [...adjustments.entries()]
    .filter(([, value]) => Number.isFinite(Number(value)) && Math.abs(Number(value)) >= 0.0005)
    .sort(([a], [b]) => String(a).localeCompare(String(b)))
    .map(([id, value]) => `${encodeURIComponent(id)}:${Number(value).toFixed(3).replace(/\.?0+$/, "")}`)
    .join(",");
}

export function decodeScenario(value) {
  const result = new Map();
  String(value || "").split(",").forEach((entry) => {
    const [rawId, rawValue] = entry.split(":");
    const amount = Number(rawValue);
    if (!rawId || !Number.isFinite(amount) || Math.abs(amount) < 0.0005) return;
    result.set(decodeURIComponent(rawId), amount);
  });
  return result;
}

export const REVENUE_LIMIT = 400;

// Residents on 31 December 2025, Czech Statistical Office.
export const POPULATION = 10915839;

// CZK bn, Chamber vote of 2 December 2026 (Act No. 295/2026).
export const APPROVED_2027 = { revenue: 2198.649791455, expenditure: 2584.649791455, deficit: 386 };

// CZK bn, annex 1 "Mandatorní výdaje" of the 2027 proposal; spending without EU funds.
// A unit test checks every amount against data/czech-mf-budget-detail.v1.json.
export const FIXED_2027 = {
  total: 2470.362685512,
  items: [
    { key: "itemPensions", group: "law", amount: 758.783873534 },
    { key: "itemBenefits", group: "law", amount: 239.460576565 },
    { key: "itemDefence", group: "law", amount: 184.623824659 },
    { key: "itemHealth", group: "law", amount: 175.67 },
    { key: "itemDebt", group: "law", amount: 129.966880286 },
    { key: "itemOtherLaw", group: "law", amount: 56.835065469 },
    { key: "itemPay", group: "committed", amount: 369.368490262 },
    { key: "itemEu", group: "committed", amount: 84.6493 },
    { key: "itemSchools", group: "committed", amount: 18.915756181 },
    { key: "itemOther", group: "other", amount: 452.088918556 },
  ],
};

export function fixedShare(group) {
  return FIXED_2027.items.reduce((sum, item) => sum + (item.group === group ? item.amount : 0), 0) / FIXED_2027.total;
}

export function perPerson(billions) {
  return billions * 1e9 / POPULATION;
}

// A function can be cut to zero, or raised by its own size (at least CZK 50bn).
export function clampAdjustment(amount, value) {
  return Math.min(Math.max(50, amount), Math.max(-amount, Number(value) || 0));
}

export function clampRevenue(value) {
  return Math.min(REVENUE_LIMIT, Math.max(-REVENUE_LIMIT, Number(value) || 0));
}

// One block = CZK 1bn. Blocks the scenario closes stay in place, so a change can be counted.
export function deficitBlocks(proposal, deficit, limit = 800) {
  const base = Math.round(proposal);
  const current = Math.round(deficit);
  const total = Math.max(base, current, base - Math.min(0, current));
  const blocks = Array.from({ length: Math.min(total, limit) }, (_, index) => {
    const position = index + 1;
    if (position > base) return current < 0 ? "surplus" : "added";
    return position <= current ? "borrowed" : "closed";
  });
  return { blocks, hidden: total - blocks.length };
}

// Order, splits and direction come from the proposal (`base`), so tiles resize but never swap places.
export function binaryTreemap(items, rectangle, baseRectangle = rectangle) {
  const output = [];
  const baseOf = (item) => Math.max(item.base ?? item.weight, 0.0001);
  const weightOf = (item) => Math.max(item.weight, 0.0001);
  const sum = (nodes, value) => nodes.reduce((total, item) => total + value(item), 0);
  const divide = (rect, ratio, horizontal) => horizontal
    ? [{ ...rect, w: rect.w * ratio }, { ...rect, x: rect.x + rect.w * ratio, w: rect.w * (1 - ratio) }]
    : [{ ...rect, h: rect.h * ratio }, { ...rect, y: rect.y + rect.h * ratio, h: rect.h * (1 - ratio) }];
  const place = (nodes, rect, baseRect) => {
    if (!nodes.length || rect.w <= 0 || rect.h <= 0) return;
    if (nodes.length === 1) { output.push({ ...nodes[0], rect, baseRect }); return; }
    const total = sum(nodes, baseOf);
    let split = 1;
    let running = baseOf(nodes[0]);
    let best = Math.abs(total / 2 - running);
    for (let index = 2; index < nodes.length; index += 1) {
      running += baseOf(nodes[index - 1]);
      const distance = Math.abs(total / 2 - running);
      if (distance < best) { best = distance; split = index; }
    }
    const first = nodes.slice(0, split);
    const second = nodes.slice(split);
    const horizontal = baseRect.w >= baseRect.h;
    const [firstRect, secondRect] = divide(rect, sum(first, weightOf) / sum(nodes, weightOf), horizontal);
    const [firstBase, secondBase] = divide(baseRect, sum(first, baseOf) / total, horizontal);
    place(first, firstRect, firstBase);
    place(second, secondRect, secondBase);
  };
  place([...items].sort((a, b) => baseOf(b) - baseOf(a)), rectangle, baseRectangle);
  return output;
}

if (typeof document !== "undefined" && document.querySelector(".budget-planner-page")) {
  const lang = document.documentElement.lang === "en" ? "en" : "cs";
  const params = new URLSearchParams(location.search);
  const copy = {
    cs: {
      title:"Plánovač rozpočtu 2027: zmenšete schodek 389 mld. Kč",startsFrom:"Vychází z návrhu Ministerstva financí z 31. srpna 2026. Schválený rozpočet, který platí od 1. ledna 2027, má schodek 386,0 mld. Kč.",labDeficit:"Schodek státního rozpočtu ČR 2027",labSurplus:"Přebytek státního rozpočtu ČR 2027",labControls:"Změňte příjmy nebo výdaje, mld. Kč",blockBorrowed:"Půjčeno, 1 čtverec = 1 mld. Kč",blockClosed:"Ušetřeno proti návrhu",blockAdded:"Přidáno k návrhu",
      blockTarget:"Schodek 2026",blockSurplus:"Přebytek",blocksHidden:"dalších čtverců se nezobrazuje",blocksLabel:"čtverců schodku, každý 1 mld. Kč; návrh jich má",sameAsProposal:"stejné jako návrh",againstProposal:"proti návrhu",against2026:"proti 2026",less:"ubrat 5 mld. Kč",
      more:"přidat 5 mld. Kč",startAgain:"Začít znovu",showAllFunctions:"Zobrazit všechny oblasti",showFewer:"Zobrazit méně",exactAmounts:"Přesné částky ↓",identityDeficit:"schodek",perPerson:"na osobu",billionPerPerson:"1 mld. Kč = 92 Kč na osobu",
      morePerPerson:"více než návrh",lessPerPerson:"méně než návrh",arithmeticNote:"Prosté sčítání a odčítání, bez dopadů na růst ekonomiky nebo chování lidí.",arithmeticLink:"Co plánovač nepočítá",fixedNav:"Co určuje zákon",mapHint:"Některé oblasti nemají v mapě název. Najeďte na ně myší, nebo si otevřete tabulku níže.",mapNav:"Kam peníze jdou",impactNav:"Vaše změny",methodNav:"Metodika",
      revenue:"Příjmy",expenditure:"Výdaje",deficit:"Schodek",fixedTitle:"63 % výdajů předem určuje zákon",fixedIntro:"Důchody, dávky nebo úroky z dluhu musí stát zaplatit, dokud se nezmění zákon. Dalších 19 % vede ministerstvo jako téměř stejně pevné, hlavně platy. Zbývajících 18 % na jeho seznamu není.",fixedCaption:"Největší položky, návrh na rok 2027, bez peněz z EU",fixedItem:"Položka",billions:"mld. Kč",
      fixedShare:"Podíl",fixedNote:"Podíly jsou z výdajů 2 470,4 mld. Kč bez peněz z EU; plánovač výše počítá s celkovými 2 578,2 mld. Kč. Seznam je členěný jinak než oblasti v plánovači, proto u nich pevnou část neukazujeme. Obranu vede ministerstvo jako výdaj podle zákona od roku 2024.",source:"Zdroj",ministry:"Ministerstvo financí ČR ↗",fixedFile:"dokumentace k návrhu, příloha 1 Mandatorní výdaje",fixedLaw:"Podle zákona",fixedCommitted:"Ostatní téměř pevné",fixedOther:"Mimo seznam",
      itemPensions:"Důchody",itemBenefits:"Ostatní dávky a sociální výdaje",itemDefence:"Obrana bez sociálních dávek",itemHealth:"Zdravotní pojištění placené státem",itemDebt:"Úroky a poplatky z dluhu",itemOtherLaw:"Ostatní podle zákona",itemPay:"Platy ve státních úřadech a organizacích, bez obrany",itemEu:"Příspěvky do rozpočtu EU",
      itemSchools:"Soukromé a církevní školy",itemOther:"Všechno ostatní",blocksFixed:"Ze 100 čtverců výdajů bez peněz z EU",mapTitle:"Na sociální dávky jde 37 ze 100 korun",mapIntro:"Dávky včetně důchodů jsou největší oblastí srpnového návrhu. Větší plocha znamená více peněz, červená růst proti roku 2026 a modrá pokles. Vyberte oblast a změňte její částku.",lower:"Méně než 2026",flat:"Změna do 1 %",higher:"Více než 2026",
      proposal2027:"Návrh 2027",change2026:"Změna proti 2026",allAreas:"Zobrazit všech 26 oblastí",changed:"změněno oblastí",shareOfSpending:"výdajů",adjustment:"Změna proti návrhu",exactAdjustment:"Přesná částka",match2026:"Nastavit na úroveň 2026",
      clearItem:"Zrušit změnu",scenarioResult:"Váš výsledek",revenueAssumption:"Změna příjmů",exactRevenue:"Přesná částka příjmů",inYourBudget:"ve vašem rozpočtu",newArea:"v roce 2026 nic",impactTitle:"Vaše změny",impactIntro:"Pruh je váš rozpočet, černá čára srpnový návrh. Zelený pruh je pod návrhem, červený nad ním.",
      changeLog:"Počet změn",resetAll:"Zrušit všechny změny",copyScenario:"Kopírovat odkaz",downloadCsv:"Stáhnout CSV",showTable:"Všech 26 oblastí v tabulce",tableNote:"mld. Kč v běžných cenách; na osobu v Kč. Rok 2026 je schválený rozpočet, ne skutečnost.",function:"Oblast",yourScenario:"Váš rozpočet",
      difference:"Vaše změna",perPersonColumn:"Váš rozpočet na osobu, Kč",division:"oddíl",deficitBetter:"nižší schodek",deficitWorse:"vyšší schodek",unchanged:"beze změny",noChanges:"Zatím jste nic nezměnili. Začněte nahoře tlačítky + a −, nebo vyberte oblast v mapě.",remove:"Odstranit",
      linkCopied:"Odkaz na váš rozpočet je zkopírovaný.",copyFailed:"Odkaz se nepodařilo zkopírovat. Zkopírujte adresu z prohlížeče.",csvName:"rozpocet-2027-scenar.csv",surplus:"Přebytek",methodTitle:"Co plánovač počítá a co ne",methodIntro:"Schodek = výdaje − příjmy. Miliarda navíc ve výdajích zvýší schodek o miliardu, miliarda navíc v příjmech ho o miliardu sníží.",methodEffectsTitle:"Bez dopadů na ekonomiku",methodEffectsCopy:"Skutečný škrt nebo vyšší daň může změnit růst, zaměstnanost, ceny, výběr daní i úroky z dluhu. Nic z toho tu nepočítáme, takže skutečný dopad na schodek může být menší i větší.",
      methodScopeTitle:"Jen státní rozpočet",methodScopeCopy:"Chybí tu vlastní hospodaření krajů, obcí a zdravotních pojišťoven. Navržený schodek státu odpovídá 4,1 % HDP, tedy výkonu ekonomiky (389,0 z 9 531 mld. Kč, vlastní výpočet). Za celé veřejné finance ministerstvo pro rok 2027 čeká schodek 3,5 % HDP, po evropské výjimce na obranu 2,8 %. Čísla se liší rozsahem i způsobem účtování.",methodPersonTitle:"Přepočet na osobu",methodPersonCopy:"Částku dělíme 10 915 839 obyvateli k 31. prosinci 2025. Jedna miliarda je tak asi 92 Kč na osobu. Jde o měřítko, ne o to, kolik kdo zaplatí na daních.",methodCompareTitle:"Srovnání s rokem 2026",methodCompareCopy:"Srovnáváme srpnový návrh na rok 2027 se schváleným rozpočtem na rok 2026, ne se skutečnými výdaji. Částky jsou v běžných cenách, neočištěné o inflaci.",methodClassTitle:"Oblasti, ne ministerstva",methodClassCopy:"Používáme 26 oblastí odvětvového třídění a každou korunu počítáme jednou. Jiné tabulky vymezují oblasti jinak: obrana má tady 176,6 mld. Kč, v seznamu výdajů daných zákonem 184,6 mld. Kč.",
      methodLimitTitle:"Meze úprav",methodLimitCopy:"Oblast lze snížit až na nulu a zvýšit nejvýš o její vlastní velikost, u malých oblastí o 50 mld. Kč. Příjmy lze změnit o 400 mld. Kč oběma směry. Nejde o odhad toho, co je možné.",stageTitle:"Srpnový návrh a schválený rozpočet",stageCopy:"Sněmovna schválila rozpočet 2. prosince 2026; jako zákon č. 295/2026 Sb. platí od 1. ledna 2027. Plánovač dál vychází z návrhu, protože schválený rozpočet zatím nemáme rozdělený na stejných 26 oblastí.",stage2026:"Schválený 2026",stageProposal:"Návrh 2027",stageApproved:"Schválený 2027",sources:"Zdroje",
      sourceProposal:"Ministerstvo financí, návrh rozpočtu 2027 a prognóza veřejných financí ↗",sourceFiles:"tabulka 2 Výdaje odvětvově, příloha 1 Mandatorní výdaje včetně HDP; staženo 1. 9. 2026",sourceApproved:"schválený rozpočet 2027 ↗",sourceLaw:"zákon č. 295/2026 Sb. ↗",sourcePopulation:"Český statistický úřad, počet obyvatel ↗",
    },
    en: {
      title:"2027 budget planner: close the CZK 389bn gap",startsFrom:"Starts from the Ministry of Finance proposal of 31 August 2026. The approved budget, in force from 1 January 2027, has a deficit of CZK 386.0bn.",labDeficit:"Deficit, Czech state budget 2027",labSurplus:"Surplus, Czech state budget 2027",labControls:"Change revenue or spending, CZK bn",blockBorrowed:"Borrowed, 1 block = CZK 1bn",blockClosed:"Closed by you",blockAdded:"Added by you",
      blockTarget:"2026 deficit",blockSurplus:"Surplus",blocksHidden:"more blocks not drawn",blocksLabel:"blocks of deficit, each CZK 1bn; the proposal has",sameAsProposal:"same as the proposal",againstProposal:"against the proposal",against2026:"vs 2026",less:"CZK 5bn less",
      more:"CZK 5bn more",startAgain:"Start again",showAllFunctions:"Show all areas",showFewer:"Show fewer",exactAmounts:"Exact amounts ↓",identityDeficit:"deficit",perPerson:"per person",billionPerPerson:"CZK 1bn = CZK 92 per person",
      morePerPerson:"more than the proposal",lessPerPerson:"less than the proposal",arithmeticNote:"Simple adding and subtracting, with no effects on economic growth or how people behave.",arithmeticLink:"What the planner leaves out",fixedNav:"Fixed by law",mapHint:"Some areas have no name on the map. Point at them, or open the table below.",mapNav:"Where it goes",impactNav:"Your changes",methodNav:"Method",
      revenue:"Revenue",expenditure:"Expenditure",deficit:"Deficit",fixedTitle:"Law already fixes 63% of spending",fixedIntro:"The state must pay pensions, benefits and interest on its debt until a law changes. The ministry lists another 19% as almost as fixed, mainly pay. The other 18% is not on its list.",fixedCaption:"Largest items, 2027 proposal, without EU money",fixedItem:"Item",billions:"CZK bn",
      fixedShare:"Share",fixedNote:"Shares are of CZK 2,470.4bn in spending without EU money; the planner uses total spending of CZK 2,578.2bn. The list is split differently from the planner’s areas, so we do not show a fixed part for each area. The ministry has listed defence as spending set by law since 2024.",source:"Source",ministry:"Czech Ministry of Finance ↗",fixedFile:"budget documentation, annex 1 on mandatory spending (in Czech)",fixedLaw:"Set by law",fixedCommitted:"Other nearly fixed",fixedOther:"Not on the list",
      itemPensions:"Pensions",itemBenefits:"Other benefits and social spending",itemDefence:"Defence without social benefits",itemHealth:"Health insurance paid by the state",itemDebt:"Interest and fees on debt",itemOtherLaw:"Other set by law",itemPay:"Pay in state offices and organisations, without defence",itemEu:"Contributions to the EU budget",
      itemSchools:"Private and church schools",itemOther:"Everything else",blocksFixed:"Of 100 blocks of spending without EU money",mapTitle:"Social benefits take CZK 37 of every 100",mapIntro:"Benefits, including pensions, are the largest area in the August proposal. A larger tile is more money; red grew since 2026 and blue shrank. Select an area to change its amount.",lower:"Less than 2026",flat:"Change under 1%",higher:"More than 2026",
      proposal2027:"2027 proposal",change2026:"Change vs 2026",allAreas:"Show all 26 areas",changed:"areas changed",shareOfSpending:"of spending",adjustment:"Change from the proposal",exactAdjustment:"Exact amount",match2026:"Match the 2026 level",
      clearItem:"Clear change",scenarioResult:"Your result",revenueAssumption:"Change in revenue",exactRevenue:"Exact revenue amount",inYourBudget:"in your budget",newArea:"nothing in 2026",impactTitle:"Your changes",impactIntro:"The bar is your budget and the black line is the August proposal. A green bar is below the proposal, a red one above it.",
      changeLog:"Number of changes",resetAll:"Undo all changes",copyScenario:"Copy link",downloadCsv:"Download CSV",showTable:"All 26 areas in a table",tableNote:"CZK bn in current prices; per person in CZK. 2026 is the approved budget, not actual spending.",function:"Area",yourScenario:"Your budget",
      difference:"Your change",perPersonColumn:"Your budget per person, CZK",division:"division",deficitBetter:"lower deficit",deficitWorse:"higher deficit",unchanged:"unchanged",noChanges:"You have not changed anything yet. Use the + and − buttons at the top, or select an area on the map.",remove:"Remove",
      linkCopied:"The link to your budget has been copied.",copyFailed:"The link could not be copied. Copy the address from your browser.",csvName:"czech-budget-2027-scenario.csv",surplus:"Surplus",methodTitle:"What the planner counts and leaves out",methodIntro:"Deficit = expenditure − revenue. One more billion of spending raises the deficit by a billion; one more billion of revenue lowers it by a billion.",methodEffectsTitle:"No effects on the economy",methodEffectsCopy:"A real cut or tax rise can change growth, jobs, prices, tax receipts and interest on the debt. None of that is calculated here, so the real effect on the deficit may be smaller or larger.",
      methodScopeTitle:"State budget only",methodScopeCopy:"The own finances of regions, municipalities and health insurers are not included. The proposed state deficit equals 4.1% of GDP, the size of the economy (389.0 of CZK 9,531bn, our calculation). For all public finances, the ministry expects a 2027 deficit of 3.5% of GDP, or 2.8% after the EU exemption for defence. The figures differ in what they cover and how they are accounted for.",methodPersonTitle:"Amounts per person",methodPersonCopy:"We divide by 10,915,839 residents on 31 December 2025, so CZK 1bn is about CZK 92 per person. This gives a sense of scale. It is not what anyone pays in tax.",methodCompareTitle:"Comparison with 2026",methodCompareCopy:"We compare the August proposal for 2027 with the approved budget for 2026, not with actual spending. Amounts are in current prices, not adjusted for inflation.",methodClassTitle:"Areas, not ministries",methodClassCopy:"We use the 26 areas of the official functional classification and count every crown once. Other tables draw the lines differently: defence is CZK 176.6bn here and CZK 184.6bn in the list of spending set by law.",
      methodLimitTitle:"Limits on changes",methodLimitCopy:"An area can be cut to zero and raised by up to its own size, or by CZK 50bn if it is small. Revenue can change by CZK 400bn either way. These limits do not say what is realistic.",stageTitle:"The August proposal and the approved budget",stageCopy:"The Chamber approved the budget on 2 December 2026; it applies from 1 January 2027 as Act No. 295/2026. The planner still starts from the proposal because we do not yet have the approved budget split into the same 26 areas.",stage2026:"Approved 2026",stageProposal:"Proposal 2027",stageApproved:"Approved 2027",sources:"Sources",
      sourceProposal:"Ministry of Finance, 2027 budget proposal and public finance forecast ↗",sourceFiles:"table 2 on spending by function, annex 1 on mandatory spending and GDP; retrieved 1 September 2026",sourceApproved:"approved 2027 budget ↗",sourceLaw:"Act No. 295/2026 ↗",sourcePopulation:"Czech Statistical Office, population ↗",
    }
  }[lang];

  const $ = (selector) => document.querySelector(selector);
  const escapeHTML = (value) => String(value ?? "").replace(/[&<>'"]/g, (character) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", "'":"&#39;", '"':"&quot;" }[character]));
  const locale = lang === "cs" ? "cs-CZ" : "en-GB";
  const number = new Intl.NumberFormat(locale, { minimumFractionDigits:1, maximumFractionDigits:1 });
  const percent = new Intl.NumberFormat(locale, { style:"percent", minimumFractionDigits:1, maximumFractionDigits:1, signDisplay:"exceptZero" });
  const money = (value) => lang === "cs" ? `${number.format(value)}\u00a0mld.\u00a0Kč` : `CZK\u00a0${number.format(value)}bn`;
  const shareOf = new Intl.NumberFormat(locale, { style:"percent", minimumFractionDigits:1, maximumFractionDigits:1 });
  const sign = (value) => Math.abs(value) < 0.05 ? "" : value > 0 ? "+" : "−";
  const signedMoney = (value) => `${sign(value)}${money(Math.abs(value))}`;
  const signedNumber = (value) => `${sign(value)}${number.format(Math.abs(value))}`;
  const pct = (value) => Number.isFinite(value) ? percent.format(value).replace("-", "−") : "—";
  const whole = new Intl.NumberFormat(locale, { maximumFractionDigits:0 });
  const crowns = (value) => lang === "cs" ? `${whole.format(value)}\u00a0Kč` : `CZK\u00a0${whole.format(value)}`;
  const label = (item) => item[lang === "cs" ? "label_cs" : "label_en"];

  document.querySelectorAll("[data-budget-copy]").forEach((node) => {
    const value = copy[node.dataset.budgetCopy];
    if (value) node.textContent = value;
  });
  window.psdLanguageReady?.();

  const state = {
    data: null,
    selectedId: params.get("item") || "41",
    adjustments: decodeScenario(params.get("plan")),
    revenueAdjustment: clampRevenue(params.get("rev")),
    showAll: false,
    mapAll: false,
  };

  function itemById(id = state.selectedId) {
    return flattenBudget(state.data).find((item) => item.id === id) || flattenBudget(state.data)[0];
  }

  function updateURL() {
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    url.searchParams.set("item", state.selectedId);
    const encoded = encodeScenario(state.adjustments);
    encoded ? url.searchParams.set("plan", encoded) : url.searchParams.delete("plan");
    Math.abs(state.revenueAdjustment) >= 0.0005 ? url.searchParams.set("rev", Number(state.revenueAdjustment).toFixed(3).replace(/\.?0+$/, "")) : url.searchParams.delete("rev");
    history.replaceState(null, "", url);
  }

  function officialChange(value2027, value2026) {
    return value2026 ? value2027 / value2026 - 1 : null;
  }

  function scenarioAmount(item) {
    return Math.max(0, item.amount_2027 + Number(state.adjustments.get(item.id) || 0));
  }

  function renderFixed() {
    const names = { law:copy.fixedLaw, committed:copy.fixedCommitted, other:copy.fixedOther };
    const groups = Object.keys(names).map((id) => ({ id, share:fixedShare(id) }));
    const counts = groups.map(({ id, share }) => `${names[id]}: ${Math.round(share * 100)}`).join(", ");
    $("#fixed-blocks").innerHTML = `<div role="img" aria-label="${escapeHTML(`${copy.blocksFixed}: ${counts}`)}">${groups.map(({ id, share }) => `<i class="${id}"></i>`.repeat(Math.round(share * 100))).join("")}</div>`;
    $("#fixed-legend").innerHTML = groups.map(({ id, share }) => `<li><i class="${id}"></i><b>${escapeHTML(names[id])}</b><span>${escapeHTML(shareOf.format(share))} · ${escapeHTML(money(share * FIXED_2027.total))}</span></li>`).join("");
    $("#fixed-table").innerHTML = FIXED_2027.items.map(({ key, group, amount }) => `<tr><th scope="row"><i class="${group}"></i><span>${escapeHTML(copy[key])}</span></th><td>${number.format(amount)}</td><td>${shareOf.format(amount / FIXED_2027.total)}</td></tr>`).join("");
  }

  function renderStages() {
    const h = state.data.headline;
    $("#stage-table").innerHTML = ["revenue", "expenditure", "deficit"].map((key) => `<tr><th scope="row">${escapeHTML(copy[key])}</th><td>${number.format(h[`${key}_2026`])}</td><td>${number.format(h[`${key}_2027`])}</td><td>${number.format(APPROVED_2027[key])}</td></tr>`).join("");
  }

  function budgetColor(change) {
    if (!Number.isFinite(change) || Math.abs(change) < 0.01) return "rgb(69,73,79)";
    const neutral = [69,73,79];
    const target = change > 0 ? [201,50,55] : [49,95,137];
    const intensity = Math.min(1, Math.abs(change) / 0.30);
    return `rgb(${neutral.map((value, index) => Math.round(value + (target[index] - value) * intensity)).join(",")})`;
  }

  // A tile shows its name only when every word fits, so no name is cut off.
  const pen = document.createElement("canvas").getContext("2d");
  function nameFits(name, width, height) {
    pen.font = "700 12px Arial, sans-serif";
    const words = name.split(" ");
    if (words.some((word) => pen.measureText(word).width > width)) return false;
    let lines = 1;
    let line = "";
    words.forEach((word) => {
      const next = line ? `${line} ${word}` : word;
      if (pen.measureText(next).width <= width) line = next;
      else { lines += 1; line = word; }
    });
    return lines * 14 <= height;
  }

  function renderTreemap() {
    const host = $("#budget-treemap");
    const viewport = host.parentElement;
    const width = Math.max(320, Math.round(viewport.clientWidth || 1100));
    const scenario = calculateScenario(state.data, state.adjustments, state.revenueAdjustment);
    const scenarioMap = new Map(scenario.items.map((item) => [item.id, item]));
    $("#budget-map-context").textContent = `${copy.expenditure}: ${money(scenario.expenditure)}${state.adjustments.size ? ` · ${copy.changed}:\u00a0${state.adjustments.size}` : ""}`;
    host.classList.toggle("ranked", width < 640);
    if (width < 640) { renderRanking(host, scenario); return; }
    const height = 760;
    host.style.height = `${height}px`;
    const groups = state.data.groups.map((group) => {
      const items = group.items.map((item) => ({ ...scenarioMap.get(item.id), weight: Math.max(scenarioMap.get(item.id).scenario, 0.003), base: Math.max(item.amount_2027, 0.003) }));
      return { ...group, items, weight: items.reduce((sum, item) => sum + item.weight, 0), base: items.reduce((sum, item) => sum + item.base, 0) };
    });
    const groupTiles = binaryTreemap(groups, { x:0, y:0, w:width, h:height });
    host.innerHTML = groupTiles.map((group) => {
      const { x, y, w, h } = group.rect;
      const inner = (rect) => {
        const header = Math.max(22, Math.min(30, rect.h * 0.12));
        return { x:2, y:header, w:Math.max(0, rect.w - 4), h:Math.max(0, rect.h - header - 2) };
      };
      const itemTiles = binaryTreemap(group.items, inner(group.rect), inner(group.baseRect));
      const tiles = itemTiles.map((item) => {
        const rect = item.rect;
        const change = officialChange(item.scenario, item.amount_2026);
        const nameLines = Math.ceil(label(item).length * 7.6 / Math.max(1, rect.w - 14));
        const compact = rect.w < 104 || rect.h < 64 + nameLines * 15;
        const tiny = !nameFits(label(item), rect.w - 12, rect.h - 12);
        const edited = Math.abs(item.adjustment) >= 0.0005;
        const aria = `${label(item)}. ${money(item.scenario)}. ${copy.change2026}: ${pct(change)}.`;
        return `<button type="button" class="budget-treemap-tile${compact ? " compact" : ""}${tiny ? " tiny" : ""}${edited ? " edited" : ""}${item.id === state.selectedId ? " selected" : ""}" data-budget-item="${escapeHTML(item.id)}" style="left:${rect.x.toFixed(2)}px;top:${rect.y.toFixed(2)}px;width:${Math.max(0,rect.w).toFixed(2)}px;height:${Math.max(0,rect.h).toFixed(2)}px;background:${budgetColor(change)}" aria-label="${escapeHTML(aria)}"><span>${escapeHTML(label(item))}</span><strong>${escapeHTML(money(item.scenario))}</strong><small>${escapeHTML(`${pct(change)} ${copy.against2026}`)}</small></button>`;
      }).join("");
      return `<section class="budget-treemap-group" style="left:${(x + 1).toFixed(2)}px;top:${(y + 1).toFixed(2)}px;width:${Math.max(0,w - 2).toFixed(2)}px;height:${Math.max(0,h - 2).toFixed(2)}px"><div class="budget-treemap-group-title"><span>${escapeHTML(group[lang === "cs" ? "label_cs" : "label_en"])}</span><b>${escapeHTML(money(group.weight))}</b></div>${tiles}</section>`;
    }).join("");
    host.querySelectorAll("[data-budget-item]").forEach((button) => {
            const show = (event) => showTooltip(event, scenarioMap.get(button.dataset.budgetItem));
      button.addEventListener("click", () => selectItem(button.dataset.budgetItem));
      button.addEventListener("pointerenter", show);
      button.addEventListener("pointermove", show);
      button.addEventListener("pointerleave", hideTooltip);
      button.addEventListener("focus", show);
      button.addEventListener("blur", hideTooltip);
    });
  }

  function selectItem(id) {
    state.selectedId = id;
    updateURL();
    renderTreemap();
    renderEditor();
    // Beside the map on wide screens; below it on narrow ones.
    const top = $("#planner").getBoundingClientRect().top;
    if (top > innerHeight * 0.6 || top < 0) $("#planner").scrollIntoView({ behavior:"smooth", block:"start" });
    $("#budget-treemap").querySelector(`[data-budget-item="${CSS.escape(id)}"]`)?.focus({ preventScroll:true });
    hideTooltip();
  }

  // Tiles are too small to name on a phone, so the same areas become a ranked list.
  function renderRanking(host, scenario) {
    host.style.height = "";
    const items = [...scenario.items].sort((a, b) => b.amount_2027 - a.amount_2027);
    const max = Math.max(...items.map((item) => item.scenario), 1);
    const shown = items.filter((item, index) => state.mapAll || index < 10 || item.id === state.selectedId);
    host.innerHTML = `${shown.map((item) => {
      const change = officialChange(item.scenario, item.amount_2026);
      return `<button type="button" class="budget-rank-row${item.id === state.selectedId ? " selected" : ""}" data-budget-item="${escapeHTML(item.id)}"><span>${escapeHTML(label(item))}</span><strong>${escapeHTML(money(item.scenario))}</strong><i><em style="width:${(item.scenario / max * 100).toFixed(2)}%;background:${budgetColor(change)}"></em></i><small>${escapeHTML(Number.isFinite(change) ? `${pct(change)} ${copy.against2026}` : copy.newArea)}</small></button>`;
    }).join("")}<button type="button" class="budget-rank-all" aria-expanded="${state.mapAll}">${escapeHTML(state.mapAll ? copy.showFewer : copy.allAreas)}</button>`;
    host.querySelectorAll("[data-budget-item]").forEach((button) => button.addEventListener("click", () => selectItem(button.dataset.budgetItem)));
    host.querySelector(".budget-rank-all").addEventListener("click", () => { state.mapAll = !state.mapAll; renderTreemap(); });
  }

  function showTooltip(event, item) {
    if (!item) return;
    const tooltip = $("#budget-map-tooltip");
    const shell = tooltip.parentElement;
    const shellRect = shell.getBoundingClientRect();
    const targetRect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX || targetRect.left + targetRect.width / 2;
    const y = event.clientY || targetRect.top + targetRect.height / 2;
    const change = officialChange(item.scenario, item.amount_2026);
    const row = (term, value) => `<div><dt>${escapeHTML(term)}</dt><dd>${escapeHTML(value)}</dd></div>`;
    tooltip.innerHTML = `<b>${escapeHTML(label(item))}</b><dl>${row(copy.proposal2027, money(item.amount_2027))}${Math.abs(item.adjustment) >= 0.0005 ? row(copy.yourScenario, money(item.scenario)) : ""}${row(copy.change2026, pct(change))}${row(copy.perPerson, crowns(perPerson(item.scenario)))}</dl>`;
    tooltip.hidden = false;
    tooltip.style.left = `${Math.max(12, Math.min(shell.clientWidth - 304, x - shellRect.left + 14))}px`;
    tooltip.style.top = `${Math.max(72, Math.min(shell.clientHeight - 188, y - shellRect.top + 14))}px`;
  }

  function hideTooltip() { $("#budget-map-tooltip").hidden = true; }

  function setAdjustment(item, value) {
    const adjustment = clampAdjustment(item.amount_2027, value);
    if (Math.abs(adjustment) < 0.0005) state.adjustments.delete(item.id);
    else state.adjustments.set(item.id, adjustment);
    renderAll();
  }

  const commitItemAdjustment = (value) => setAdjustment(itemById(), value);

  function setRevenue(value) {
    state.revenueAdjustment = clampRevenue(value);
    renderAll();
  }

  function resetScenario() {
    state.adjustments.clear();
    setRevenue(0);
  }

  function buildLabRows() {
    const items = flattenBudget(state.data).sort((a, b) => b.amount_2027 - a.amount_2027);
    const rows = [{ id:"revenue", name:copy.revenue }, ...items.map((item) => ({ id:item.id, name:label(item) }))];
    $("#lab-rows").innerHTML = rows.map(({ id, name }) => `<div class="budget-lab-row" data-lab-row="${escapeHTML(id)}"><div><b>${escapeHTML(name)}</b><small></small></div><button type="button" data-step="-5" aria-label="${escapeHTML(`${name}: ${copy.less}`)}">−</button><output></output><button type="button" data-step="5" aria-label="${escapeHTML(`${name}: ${copy.more}`)}">+</button></div>`).join("");
    $("#lab-rows").querySelectorAll("button").forEach((button) => button.addEventListener("click", () => {
      const id = button.closest("[data-lab-row]").dataset.labRow;
      const step = Number(button.dataset.step);
      if (id === "revenue") { setRevenue(state.revenueAdjustment + step); return; }
      state.selectedId = id;
      setAdjustment(itemById(id), Number(state.adjustments.get(id) || 0) + step);
    }));
  }

  function renderBlocks(host, scenario) {
    const base = state.data.headline.deficit_2027;
    const target = Math.round(state.data.headline.deficit_2026);
    const { blocks, hidden } = deficitBlocks(base, scenario.deficit);
    const summary = `${Math.max(0, Math.round(scenario.deficit))} ${copy.blocksLabel} ${Math.round(base)}`;
    host.innerHTML = `<div role="img" aria-label="${escapeHTML(summary)}">${blocks.map((kind, index) => `<i class="${kind}${index + 1 === target ? " target" : ""}"></i>`).join("")}</div>${hidden ? `<small>+ ${hidden} ${escapeHTML(copy.blocksHidden)}</small>` : ""}`;
  }

  function renderLab() {
    const scenario = calculateScenario(state.data, state.adjustments, state.revenueAdjustment);
    const surplus = scenario.deficit < 0;
    const unchanged = Math.abs(scenario.deficitAdjustment) < 0.05;
    const total = money(Math.abs(scenario.deficit));
    $("#lab-result-title").textContent = surplus ? copy.labSurplus : copy.labDeficit;
    const setBars = (name, value) => document.querySelectorAll(`[data-bar="${name}"]`).forEach((node) => { node.textContent = value; });
    setBars("label", surplus ? copy.surplus : copy.deficit);
    setBars("deficit", total);
    setBars("delta", unchanged ? "" : signedNumber(scenario.deficitAdjustment));
    $("#lab-deficit").textContent = total;
    $("#lab-delta").textContent = unchanged ? copy.sameAsProposal : `${signedMoney(scenario.deficitAdjustment)} ${copy.againstProposal}`;
    const personal = perPerson(scenario.deficitAdjustment);
    const personalChange = unchanged ? copy.billionPerPerson : `${crowns(Math.abs(personal))} ${personal > 0 ? copy.morePerPerson : copy.lessPerPerson}`;
    $("#lab-person").innerHTML = `<b>${escapeHTML(crowns(Math.abs(perPerson(scenario.deficit))))} ${escapeHTML(copy.perPerson)}</b> · ${escapeHTML(personalChange)}`;
    $("#lab-target").textContent = `${copy.blockTarget}: ${money(state.data.headline.deficit_2026)}`;
    $("#lab-identity").textContent = `${copy.expenditure} ${number.format(scenario.expenditure)} − ${copy.revenue.toLowerCase()} ${number.format(scenario.revenue)} = ${surplus ? copy.surplus.toLowerCase() : copy.identityDeficit} ${number.format(Math.abs(scenario.deficit))}`;
    renderBlocks($("#lab-blocks"), scenario);
    const items = new Map(scenario.items.map((item) => [item.id, item]));
    const h = state.data.headline;
    document.querySelectorAll("[data-lab-row]").forEach((row, index) => {
      const item = items.get(row.dataset.labRow);
      const amount = item ? item.scenario : scenario.revenue;
      const adjustment = item ? item.adjustment : scenario.revenueAdjustment;
      const change = officialChange(amount, item ? item.amount_2026 : h.revenue_2026);
      row.querySelector("small").textContent = `${number.format(amount)}${Number.isFinite(change) ? ` · ${pct(change)} ${copy.against2026}` : ""}`;
      row.querySelector("output").textContent = signedNumber(adjustment);
      const effect = item ? adjustment : -adjustment;
      row.classList.toggle("worse", effect >= 0.0005);
      row.classList.toggle("better", effect <= -0.0005);
      row.hidden = !(state.showAll || index < 8 || Math.abs(adjustment) >= 0.0005);
    });
    $("#lab-all").textContent = state.showAll ? copy.showFewer : copy.showAllFunctions;
    $("#lab-all").setAttribute("aria-expanded", String(state.showAll));
  }

  function renderEditor() {
    const item = itemById();
    state.selectedId = item.id;
    const adjustment = Number(state.adjustments.get(item.id) || 0);
    const current = item.amount_2027 + adjustment;
    $("#editor-title").textContent = label(item);
    $("#editor-facts").innerHTML = `${escapeHTML(copy.proposal2027)}: <b>${escapeHTML(money(item.amount_2027))}</b>, ${escapeHTML(shareOf.format(item.amount_2027 / state.data.headline.expenditure_2027))} ${escapeHTML(copy.shareOfSpending)}<br>2026: ${escapeHTML(money(item.amount_2026))}`;
    const range = $("#budget-adjustment");
    // Both ends sit on the 0.1 step, so an unchanged function rests at exactly zero.
    const roundUp = (value) => String(Math.ceil(value * 10) / 10);
    range.min = `-${roundUp(item.amount_2027)}`;
    range.max = roundUp(Math.max(50, item.amount_2027));
    range.value = String(adjustment);
    $("#budget-adjustment-number").min = range.min;
    $("#budget-adjustment-number").max = range.max;
    $("#budget-adjustment-number").value = adjustment.toFixed(1);
    $("#budget-adjustment-output").textContent = signedMoney(adjustment);
    const versus2026 = officialChange(current, item.amount_2026);
    $("#editor-result").textContent = `${money(current)} ${copy.inYourBudget} · ${crowns(perPerson(current))} ${copy.perPerson} · ${item.amount_2026 ? `${pct(versus2026)} ${copy.against2026}` : copy.newArea}`;
  }

  function renderLedger() {
    const scenario = calculateScenario(state.data, state.adjustments, state.revenueAdjustment);
    $("#scenario-revenue").textContent = money(scenario.revenue);
    $("#scenario-expenditure").textContent = money(scenario.expenditure);
    $("#scenario-deficit-label").textContent = scenario.deficit >= 0 ? copy.deficit : copy.surplus;
    $("#scenario-deficit").textContent = scenario.deficit >= 0 ? money(scenario.deficit) : money(Math.abs(scenario.deficit));
    $("#scenario-revenue-delta").textContent = `${signedNumber(scenario.revenueAdjustment)} ${copy.againstProposal}`;
    $("#scenario-expenditure-delta").textContent = `${signedNumber(scenario.spendingAdjustment)} ${copy.againstProposal}`;
    const deficitDirection = Math.abs(scenario.deficitAdjustment) < 0.05 ? copy.unchanged : scenario.deficitAdjustment < 0 ? copy.deficitBetter : copy.deficitWorse;
    $("#scenario-deficit-delta").textContent = `${signedNumber(scenario.deficitAdjustment)} · ${deficitDirection}`;
    $("#revenue-adjustment").value = String(state.revenueAdjustment);
    $("#revenue-adjustment-number").value = state.revenueAdjustment.toFixed(1);
    $("#revenue-adjustment-output").textContent = signedMoney(state.revenueAdjustment);
  }

  function renderGroupComparison() {
    const scenario = calculateScenario(state.data, state.adjustments, state.revenueAdjustment);
    const scenarioMap = new Map(scenario.items.map((item) => [item.id, item]));
    const rows = state.data.groups.map((group) => {
      const official = group.items.reduce((sum, item) => sum + item.amount_2027, 0);
      const current = group.items.reduce((sum, item) => sum + scenarioMap.get(item.id).scenario, 0);
      return { group, official, current, delta:current - official };
    });
    const max = Math.max(...rows.flatMap((row) => [row.official,row.current]), 1);
    $("#budget-group-comparison").innerHTML = rows.map((row) => `<div class="budget-group-row${row.delta >= 0.0005 ? " worse" : row.delta <= -0.0005 ? " better" : ""}"><div><b>${escapeHTML(row.group[lang === "cs" ? "label_cs" : "label_en"])}</b><small>${escapeHTML(shareOf.format(row.current / scenario.expenditure))} ${escapeHTML(copy.shareOfSpending)}</small></div><div class="budget-group-track"><span class="scenario" style="width:${Math.max(0,row.current / max * 100).toFixed(2)}%"></span><i class="official" style="left:${Math.max(0,row.official / max * 100).toFixed(2)}%" aria-hidden="true"></i></div><strong>${escapeHTML(money(row.current))}<small>${escapeHTML(Math.abs(row.delta) < 0.0005 ? copy.unchanged : signedNumber(row.delta))}</small></strong></div>`).join("");
  }

  function renderChangeLog() {
    const rows = flattenBudget(state.data).filter((item) => Math.abs(Number(state.adjustments.get(item.id) || 0)) >= 0.0005);
    const count = rows.length + (Math.abs(state.revenueAdjustment) >= 0.0005 ? 1 : 0);
    $("#change-count").textContent = String(count);
    const entries = rows.map((item) => `<div class="budget-change-row"><div><b>${escapeHTML(label(item))}</b><small>${escapeHTML(money(scenarioAmount(item)))}</small></div><strong>${escapeHTML(signedMoney(state.adjustments.get(item.id)))}</strong><button type="button" data-remove-item="${escapeHTML(item.id)}" aria-label="${escapeHTML(`${copy.remove}: ${label(item)}`)}">×</button></div>`);
    if (Math.abs(state.revenueAdjustment) >= 0.0005) entries.unshift(`<div class="budget-change-row"><div><b>${escapeHTML(copy.revenueAssumption)}</b><small>${escapeHTML(money(state.data.headline.revenue_2027 + state.revenueAdjustment))}</small></div><strong>${escapeHTML(signedMoney(state.revenueAdjustment))}</strong><button type="button" data-remove-revenue aria-label="${escapeHTML(copy.remove)}">×</button></div>`);
    $("#budget-change-list").innerHTML = entries.length ? entries.join("") : `<p class="budget-change-empty">${escapeHTML(copy.noChanges)}</p>`;
    document.querySelectorAll("[data-remove-item]").forEach((button) => button.addEventListener("click", () => { state.adjustments.delete(button.dataset.removeItem); renderAll(); }));
    $("[data-remove-revenue]")?.addEventListener("click", () => setRevenue(0));
  }

  function renderTable() {
    const scenario = calculateScenario(state.data, state.adjustments, state.revenueAdjustment);
    const h = state.data.headline;
    const cells = (values, adjustment, person) => `${values.map((value) => `<td>${number.format(value)}</td>`).join("")}<td>${signedNumber(adjustment)}</td><td>${whole.format(perPerson(person))}</td>`;
    $("#budget-table-body").innerHTML = scenario.items.map((item) => `<tr class="${Math.abs(item.adjustment) >= 0.0005 ? "changed" : ""}"><th scope="row"><button type="button" data-table-item="${escapeHTML(item.id)}">${escapeHTML(label(item))}</button> <small>${escapeHTML(copy.division)}\u00a0${escapeHTML(item.id.replace("-", "–"))}</small></th>${cells([item.amount_2026, item.amount_2027, item.scenario], item.adjustment, item.scenario)}</tr>`).join("");
    const totals = [["expenditure", scenario.spendingAdjustment], ["revenue", scenario.revenueAdjustment], ["deficit", scenario.deficitAdjustment]];
    $("#budget-table-foot").innerHTML = totals.map(([key, adjustment]) => `<tr><th scope="row">${escapeHTML(copy[key])}</th>${cells([h[`${key}_2026`], h[`${key}_2027`], scenario[key]], adjustment, scenario[key])}</tr>`).join("");
    document.querySelectorAll("[data-table-item]").forEach((button) => button.addEventListener("click", () => { selectItem(button.dataset.tableItem); $("#planner").scrollIntoView({ behavior:"smooth", block:"start" }); }));
  }

  function renderAll() {
    updateURL();
    renderLab();
    renderTreemap();
    renderEditor();
    renderLedger();
    renderGroupComparison();
    renderChangeLog();
    renderTable();
  }

  // Sums carry floating-point noise; the source has nine decimals.
  const csvAmount = (value) => Number(value.toFixed(9));

  function csvCell(value) { return `"${String(value ?? "").replaceAll('"','""')}"`; }

  function downloadCSV() {
    const scenario = calculateScenario(state.data, state.adjustments, state.revenueAdjustment);
    const rows = [[copy.function,"code","2026_CZK_bn","2027_proposal_CZK_bn","scenario_CZK_bn","adjustment_CZK_bn"], ...scenario.items.map((item) => [label(item),item.id,item.amount_2026,item.amount_2027,csvAmount(item.scenario),csvAmount(item.adjustment)])];
    rows.push([copy.expenditure,"expenditure",state.data.headline.expenditure_2026,state.data.headline.expenditure_2027,csvAmount(scenario.expenditure),csvAmount(scenario.spendingAdjustment)]);
    rows.push([copy.revenue,"revenue",state.data.headline.revenue_2026,state.data.headline.revenue_2027,csvAmount(scenario.revenue),csvAmount(scenario.revenueAdjustment)]);
    rows.push([copy.deficit,"deficit",state.data.headline.deficit_2026,state.data.headline.deficit_2027,csvAmount(scenario.deficit),csvAmount(scenario.deficitAdjustment)]);
    const blob = new Blob(["\ufeff", rows.map((row) => row.map(csvCell).join(",")).join("\n")], { type:"text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url; link.download = copy.csvName; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  async function copyScenarioLink() {
    updateURL();
    try { await navigator.clipboard.writeText(location.href); $("#share-status").textContent = copy.linkCopied; }
    catch { $("#share-status").textContent = copy.copyFailed; }
  }

  function bindControls() {
    $("#budget-adjustment").addEventListener("input", (event) => commitItemAdjustment(event.target.value));
    $("#budget-adjustment-number").addEventListener("change", (event) => commitItemAdjustment(event.target.value));
    $("#match-2026").addEventListener("click", () => { const item = itemById(); commitItemAdjustment(item.amount_2026 - item.amount_2027); });
    $("#clear-item").addEventListener("click", () => commitItemAdjustment(0));
    $("#revenue-adjustment").addEventListener("input", (event) => setRevenue(event.target.value));
    $("#revenue-adjustment-number").addEventListener("change", (event) => setRevenue(event.target.value));
    $(".budget-map-hint a").addEventListener("click", () => { $("#all-areas").open = true; });
    $("#reset-scenario").addEventListener("click", resetScenario);
    $("#lab-reset").addEventListener("click", resetScenario);
    $("#lab-all").addEventListener("click", () => { state.showAll = !state.showAll; renderLab(); });
    $("#copy-scenario").addEventListener("click", copyScenarioLink);
    $("#download-scenario").addEventListener("click", downloadCSV);
    // Sticky bars on phones sit right under the shared header, whatever its height.
    const header = document.querySelector("psd-site-header")?.firstElementChild;
    const placeBars = () => {
      if (header.offsetHeight) document.body.style.setProperty("--planner-header", `${header.offsetHeight}px`);
      document.body.style.setProperty("--planner-rail", `${$(".budget-planner-rail").offsetHeight}px`);
    };
    if (header) { placeBars(); new ResizeObserver(placeBars).observe(header); }
    let resizeTimer;
    addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(renderTreemap, 120); });
  }

  async function init() {
    $("#budget-treemap").innerHTML = `<div class="budget-loading">${lang === "cs" ? "Načítám návrh rozpočtu…" : "Loading the budget proposal…"}</div>`;
    try {
      const response = await fetch("../../data/state-budget-cze-2027-proposal.v1.json");
      if (!response.ok) throw new Error(`budget ${response.status}`);
      state.data = await response.json();
      const ids = new Set(flattenBudget(state.data).map((item) => item.id));
      if (!ids.has(state.selectedId)) state.selectedId = "41";
      state.adjustments = new Map([...state.adjustments].filter(([id]) => ids.has(id)).map(([id, value]) => [id, clampAdjustment(itemById(id).amount_2027, value)]));
      renderFixed();
      renderStages();
      buildLabRows();
      bindControls();
      requestAnimationFrame(renderAll);
    } catch (error) {
      console.error(error);
      $("#budget-treemap").innerHTML = `<div class="budget-error">${lang === "cs" ? "Data návrhu se nepodařilo načíst." : "The proposal data could not be loaded."}</div>`;
    }
  }

  init();
}
