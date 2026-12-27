// FIN 2-12 M. Amounts in the serving pack are integer haléře.
const URL_PATH = "/data/monitor-grants/czech-investment-2022-2025.v1.json";
const YEARS = [2022, 2023, 2024, 2025];
const BOUNDS = [0, 200, 500, 1000, 2000, 5000, 8000, 12001, 20000, 50000, 100000];
const sum = values => values.reduce((a,b) => a+b, 0);
const amount = map => sum(Object.values(map));
const clean = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const check = ok => { if (!ok) throw new Error("Invalid municipal investment dataset"); };
const origin = ([items, eu, local, foreign, unknown]) => [amount(eu), local, foreign, unknown];
const combined = maps => {
  const result = {};
  for (const map of maps) for (const [k,v] of Object.entries(map)) result[k] = (result[k] || 0) + v;
  return result;
};

export function rankGrants(data) {
  check(data.v === 1 && JSON.stringify(data.years) === JSON.stringify(YEARS));
  const rows = Object.entries(data.municipalities).map(([id,[name,pops,years]]) => {
    check(/^\d{8}$/.test(id) && typeof name === "string" && name && Array.isArray(pops) && pops.length === 4 &&
      pops.every(n => Number.isSafeInteger(n) && n > 0) && years.length === 4);
    for (const line of years) {
      const [items, eu, local, foreign, unknown, errors] = line;
      check(Object.keys(items).every(k => /^42\d\d$/.test(k) && k !== "4251") &&
        Object.keys(eu).every(k => /^(direct|\d{1,4})$/.test(k)) && Array.isArray(errors) &&
        [...Object.values(items), ...Object.values(eu), local, foreign, unknown].every(Number.isSafeInteger) &&
        sum(origin(line)) === amount(items));
    }
    const total = sum(years.map(line => amount(line[0])));
    const pc = total * 4 / sum(pops);
    const group = BOUNDS.findLastIndex(min => pops[3] >= min);
    return {id, name, years, pops, pc, total, group};
  }).sort((a,b) => b.pc-a.pc || a.id.localeCompare(b.id));
  const groups = BOUNDS.map(() => []);
  rows.forEach((row,i) => {
    const group = groups[row.group], last = group.at(-1);
    row.national = rows[i-1]?.pc === row.pc ? rows[i-1].national : i+1;
    row.position = last?.pc === row.pc ? last.position : group.length+1;
    group.push(row);
  });
  return {rows, groups};
}

let pending;
function published() {
  pending ??= fetch(URL_PATH).then(async response => {
    if (response.status === 204) { pending = null; return null; }
    check(response.ok);
    const index = rankGrants(await response.json());
    check(index.rows.length === 6254 && sum(index.rows.map(row => row.total)) === 9931572560252);
    return index;
  }).catch(error => { pending = null; throw error; });
  return pending;
}

function format(lang) {
  const cs = lang === "cs";
  const t = (cz,en) => cs ? cz : en;
  const n = (value, digits=0) => value.toLocaleString(cs ? "cs-CZ" : "en-GB", {maximumFractionDigits:digits, minimumFractionDigits:digits});
  const money = (value, exact=false) => n(value/100, exact ? 2 : 0) + t(" Kč"," CZK");
  const band = i => (i===10 ? n(100000)+"+" : `${n(BOUNDS[i])} - ${n(BOUNDS[i+1]-1)}`) + t(" obyvatel"," residents");
  return {t,n,money,band};
}

function lines(entries, f) {
  return `<dl>${entries.map(([label, value]) => `<div><dt>${label}</dt><dd>${f.money(value,true)}</dd></div>`).join("")}</dl>`;
}

function payers(items, f) {
  const {t} = f;
  const names = {
    4211:t("Všeobecná pokladní správa","General Treasury"),
    4212:t("Státní rozpočet, souhrnný vztah","State budget allocation"),
    4213:t("Státní fondy","State funds"), 4214:t("Zvláštní fondy","Special funds"),
    4216:t("Státní rozpočet","State budget"), 4218:t("Národní fond","National Fund"),
    4219:t("Ostatní ústřední rozpočty","Other central budgets"),
    4221:t("Obce","Municipalities"), 4222:t("Kraje","Regions"),
    4229:t("Ostatní územní rozpočty","Other local budgets"),
    4231:t("Jiné státy","Other countries"), 4232:t("Zahraniční instituce","Foreign institutions"),
    4233:t("Přímo z EU","Direct from the EU"), 4234:t("Finanční mechanismy","Financial mechanisms"), 4235:"NATO",
  };
  return lines(Object.entries(items).filter(([,v]) => v).sort((a,b) => b[1]-a[1])
    .map(([code,v]) => [`${names[code] || t("Jiné","Other")} <small>· ${code}</small>`,v]),f);
}

function funding(years,f) {
  const {t,n} = f;
  const items = combined(years.map(y => y[0]));
  const programmes = combined(years.map(y => y[1]));
  const values = [0,1,2,3].map(i => sum(years.map(line => origin(line)[i])));
  const total = amount(items);
  if (!total && !Object.values(items).some(Boolean)) return `<p>${t("Obec v tomto období nevykázala žádné investiční dotace.","No investment grants were reported in this period.")}</p>`;
  const labels = [t("Doložené peníze z EU","Identified EU funds"),t("České spolufinancování","Czech co-financing"),
    t("Další zahraniční zdroje","Other or unspecified foreign"),t("Neurčený původ","Unattributed")];
  const names = {
    direct:t("Přímo z EU","Direct EU receipts"),
    106:t("Životní prostředí 2014+","Environment 2014+"),107:"IROP 2014+",130:t("Rozvoj venkova","Rural development"),
    140:t("Spravedlivá transformace","Just Transition"),143:"OP Jan Amos Komenský",
    147:t("Životní prostředí · EFRR","Environment · ERDF"),148:t("Životní prostředí · FS","Environment · CF"),
    149:"IROP 2021+",160:t("Rozvoj venkova · SZP","Rural development · CAP"),
    170:t("Národní plán obnovy","Recovery and Resilience Facility"),171:t("Modernizační fond","Modernisation Fund")
  };
  const details = Object.entries(programmes).filter(([,v]) => v).sort((a,b) => b[1]-a[1])
    .map(([k,v]) => [k==="direct" ? names.direct : `${names[k] || t("Nástroj MF","MF instrument")} <small>· ${k}</small>`, v]);
  const share = total > 0 && values[0] > 0 && values.every(v => v>=0) ? ` · ${n(100*values[0]/total,1)} %` : "";
  return `<div class="mg-pair"><div><h3>${t("Odkud peníze pocházejí","Funding origin")}</h3>
    ${lines(labels.flatMap((label,i) => values[i] ? [[label + (i===0 ? share : ""),values[i]]] : []),f)}
    ${details.length ? `<details><summary>${t("Programy EU","EU programmes")}</summary>${lines(details,f)}</details>` :
      `<p>${t("Ve výkazu nelze doložit podíl EU.","The statement does not establish an EU share.")}</p>`}
    </div><div><h3>${t("Kdo dotace vyplatil","Paying budgets")}</h3>${payers(items,f)}
    <p>${t("Stát i kraj mohou předávat peníze z EU. Oba přehledy popisují stejné příjmy, proto je nesčítejte.","State and regional budgets can pass on EU funds. Both views cover the same receipts. Do not add them together.")}</p></div></div>
    ${years.some(y => y[5].length) ? `<p>${t("U neshod mezi výkazy ponecháváme původ dotčené položky neurčený.","Where the statements disagree, the affected item is left unattributed.")}</p>` : ""}`;
}

function fallback(entity,id,f) {
  const {t,money} = f, breakdown = entity?.budget_breakdown;
  const actual = breakdown?.stages?.actual?.economic_revenue;
  if (entity?.national_id !== id || !Array.isArray(actual) || Number(breakdown.fiscal_year) !== 2025) return "";
  const items = {};
  for (const [code,value] of actual) if (/^42\d\d$/.test(code) && String(code)!=="4251") {
    if (!Number.isFinite(value)) return "";
    items[code] = (items[code] || 0) + Math.round(100*value);
  }
  if (!Object.values(items).some(Boolean)) return "";
  return `<div class="mg-wrap"><h2>${t("Investiční dotace","Investment grants")} 2025</h2>
    <p>${t("Celkem podle vyplácejících rozpočtů","Total by paying budget")} · ${money(amount(items),true)}</p>
    ${payers(items,f)}<p>${t("Čtyřleté srovnání a původ financování nejsou dostupné. Z plátce nelze určit podíl EU.","Four-year ranks and funding origins are unavailable. The payer alone cannot identify the EU share.")}</p></div>`;
}

export function panel(index, row, lang, rawDownloads = true) {
  const f = format(lang), {t,n,money,band} = f;
  const group = index.groups[row.group], count = group.length;
  const median = (group[Math.floor(count/2)].pc + group[Math.floor((count-1)/2)].pc)/2;
  const rank = (a,b) => t(`${n(a)}. z ${n(b)}`,`${n(a)} of ${n(b)}`);
  const metric = (label,value,note) => `<div><span>${label}</span><strong>${value}</strong><small>${note}</small></div>`;
  return `<div class="mg-wrap">
    <h2>${t("Investiční dotace","Investment grants")} <span>2022-2025</span></h2>
    <div class="mg-metrics">
      ${metric(t("Na obyvatele za 4 roky","Per resident over 4 years"),money(row.pc),t("Medián skupiny","Group median")+" "+money(median))}
      ${metric(t("Pořadí ve skupině","Group rank"),rank(row.position,count),band(row.group))}
      ${metric(t("Pořadí v Česku","National rank"),rank(row.national,index.rows.length),t("Podle částky na obyvatele","By amount per resident"))}
    </div>
    <div class="mg-period"><label>${t("Přijaté dotace","Grants received")} <select data-period aria-label="${t("Období dotací","Grant period")}">
      <option value="all">2022-2025</option>${YEARS.map(y => `<option>${y}</option>`).join("")}</select></label>
      <strong data-total>${money(row.total,true)}</strong></div>
    <div data-funding aria-live="polite">${funding(row.years,f)}</div>
    <details><summary>${t("Přehled po letech","Annual breakdown")}</summary><div class="mg-years">
      ${row.years.map((line,i) => `<div><b>${YEARS[i]}</b><span>${money(amount(line[0]),true)}</span><small>${t("Z toho EU","Of which EU")} · ${amount(line[1]) ? money(amount(line[1]),true) : t("nedoloženo","unconfirmed")}</small></div>`).join("")}
    </div></details>
    <details data-board><summary>${t("Žebříček obcí podle velikosti","Rankings by population")}</summary>
      <div class="mg-tools"><label>${t("Velikost obce","Population")} <select data-group aria-label="${t("Velikost obce","Population group")}">
      <option value="-1">${t("Celé Česko","All Czechia")}</option>${BOUNDS.map((_,i) => `<option value="${i}" ${i===row.group?"selected":""}>${band(i)}</option>`).join("")}</select></label>
      <label>${t("Obec nebo IČO","Municipality or ID")} <input type="search" data-search></label></div>
      <div data-results aria-live="polite"></div><button type="button" data-more>${t("Další obce","Show more")}</button>
    </details>
    <details><summary>${t("Jak počítáme pořadí a původ peněz","Ranking method and funding sources")}</summary>
      <p>${t("Sčítáme skutečné investiční příjmy FIN 2-12 M za čtyři celé roky (42xx bez 4251) v běžných Kč před případnými vratkami. Součet dělíme průměrným počtem obyvatel k 1. červenci těchto let. Skupinu určuje stav k 1. 7. 2025. Zahrnujeme i obce s nulou, shody mají stejné pořadí. Výsledek závisí i na velikosti projektů a termínu proplacení. Sám o sobě nehodnotí práci starosty.",
      "Actual FIN 2-12 M investment receipts (42xx excluding 4251) in nominal CZK before any repayments, divided by the average of four July populations. Groups use 1 July 2025. Zero receipts are included and ties share a rank. Timing and project size affect the result. The rank alone cannot measure a mayor's performance.")}</p>
      <p>${t("K EU řadíme přímé příjmy 4233 a zahraniční podíl identifikovaných programů EU z části XI (zdroj 5). Zdroj 1 značí český podíl. Zbytek bez průkazného rozlišení necháváme neurčený. Z tohoto výkazu nelze přiřadit jednotlivé platby ke konkrétním projektům.",
      "EU funds include direct receipts (4233) and the foreign share of identified EU programmes in part XI (source 5). Source 1 is domestic co-financing. We leave unsupported origins unassigned. This statement does not link individual payments to specific projects.")}</p>
      <p><a href="https://monitor.statnipokladna.gov.cz/ucetni-jednotka/${row.id}/prehled?obdobi=2512">MONITOR MF</a> ·
      ${rawDownloads ? `<a href="https://monitor.statnipokladna.gov.cz/data/csv/CIS_NASTROJ.CSV">${t("Číselník nástrojů","Funding instruments")} (CSV)</a>` : t("Číselník nástrojů MF","MF funding instrument register")} ·
      <a href="https://data.csu.gov.cz/datastat/info/SADA/OBY01B01">${t("ČSÚ","CZSO")}</a></p>
    </details></div>`;
}

function bind(host,index,row,lang) {
  const f = format(lang), {t,money,n} = f;
  const find = name => host.querySelector(`[data-${name}]`);
  find("period").onchange = e => {
    const year = Number(e.target.value);
    const selection = year ? [row.years[YEARS.indexOf(year)]] : row.years;
    find("total").textContent = money(sum(selection.map(y => amount(y[0]))),true);
    find("funding").innerHTML = funding(selection,f);
  };
  const normalize = s => s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim();
  let limit = 10;
  function refresh(more=false) {
    limit = more ? limit+20 : 10;
    const g = Number(find("group").value), query = normalize(find("search").value);
    const list = (index.groups[g] || index.rows).filter(r => !query || normalize(r.name).includes(query) || r.id.includes(query));
    find("results").innerHTML = `<p>${t("Počet obcí","Municipalities")} · ${n(list.length)} · ${t("Kč na obyvatele","CZK per resident")}</p>` +
      list.slice(0,limit).map(r => `<div class="mg-result" ${r.id===row.id?'aria-current="true"':""}>
      <b>${g<0?r.national:r.position}.</b><a href="/municipal-budget.html?ico=${r.id}&amp;lang=${lang}">${clean(r.name)} <small>${r.id}</small></a><strong>${money(r.pc)}</strong></div>`).join("");
    find("more").hidden = limit >= list.length;
  }
  find("group").onchange = find("search").oninput = () => refresh();
  find("more").onclick = () => refresh(true);
  refresh();
}

export async function mount(host,{id,lang,entity,rawDownloads = true}) {
  if (!host || !/^\d{8}$/.test(id) || !["cs","en"].includes(lang)) return;
  if (!document.querySelector("link[data-grant-style]")) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.dataset.grantStyle = "";
    link.href = new URL("../municipal-grants.css?v=d7d05cedd83799c1067d814dbeaa6c3904e254b45a9f718f51352c91f421ee60", import.meta.url).href;
    document.head.append(link);
  }
  if (host.dataset.grantId === id) return;
  host.dataset.grantId = id;
  let index;
  try { index = await published(); } catch { /* An independent data release may still be pending. */ }
  if (!host.isConnected || host.dataset.grantId !== id) return;
  const row = index?.rows.find(r => r.id === id);
  host.innerHTML = row ? panel(index,row,lang,rawDownloads) : fallback(entity,id,format(lang));
  if (host.firstElementChild) {
    const overview = document.querySelector('.international-context-rail a[href="#overview"], .pb-nav a[href="#overview"]');
    if (overview && !overview.parentElement.querySelector('a[href="#municipal-grants"]')) {
      const shortcut = document.createElement("a");
      shortcut.href = "#municipal-grants";
      shortcut.textContent = lang === "cs" ? "Investiční dotace" : "Investment grants";
      overview.after(shortcut);
    }
  }
  if (row) bind(host,index,row,lang);
}
