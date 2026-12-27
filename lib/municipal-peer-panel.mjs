import { populationReference, withPopulation, annualDirectory, accountPath, accountLabel, comparisonSet, minimum, preferredRule, selectPeers, measure, services } from "./municipal-peers.mjs?v=c59bfddf3ca5eb5e9ff7286f071cee92dcacbabb52a6ab67116e8184091fe643";

const finite = Number.isFinite;
const esc = value => String(value ?? "").replace(/[&<>"']/g, c =>
  ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[c]));
const icons = new URL("../assets/psd-icons.svg?v=dab93be52a8bc73cac9eb364f2b79921312e2039470d61dbe9e8573a3915fdca", import.meta.url).href;
const symbols = {transport:"transportation", safety:"defense", social:"public-employment", finance:"economic-flows"};
function icon(key) {
  const id = key.startsWith("part-") ? "unclassified" : symbols[key] || key;
  return `<img alt="" width="23" height="23" aria-hidden="true" focusable="false" src="${icons}#${esc(id)}">`;
}
const directoryCache = new Map();
const entityCache = new Map();
function read(cache, url) {
  if (!cache.has(url)) cache.set(url, fetch(url).then(response => {
    if (!response.ok) throw new Error(String(response.status));
    return response.json();
  }).catch(() => { cache.delete(url); return null; }));
  return cache.get(url);
}

function styles() {
  if (document.querySelector("link[data-peer-panel]")) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = new URL("../municipal-peer-panel.css?v=23dc87882cf0e29e43c969c8a3b8726ef4af42d2278af4d0c8b4d539fed4a661", import.meta.url).href;
  link.dataset.peerPanel = "";
  document.head.append(link);
}

export async function mount(host, options) {
  const {profile, lang, entity, conversion, source, plan, directory, fetchEntity, rawDownloads = true} = options;
  const {country, year, basis} = profile;
  const t = (en, cs) => lang === "cs" ? cs : en;
  const valid = () => host.isConnected && host.__peerOptions === options;
  host.__peerOptions = options;
  if (!/^[A-Z]{3}$/.test(country) || !Number.isInteger(year) || !profile.code) return;
  styles();
  host.innerHTML = `<div role="status">${t("Loading comparisons…","Načítám srovnání…")}</div>`;
  const url = `/data/international-municipalities/${country}.v1.json`;
  const annual = !options.derived && year===2025 && basis==="actual" && ["DNK","POL"].includes(country);
  const [raw,accounts,referenceData] = await Promise.all([
    directory || read(directoryCache, url),
    annual ? read(directoryCache, accountPath(country)) : null,
    options.derived || directory ? null : populationReference(country,year),
    window.MunicipalBudgetViews || import("./municipal-budget-views.js?v=aeb15dcfdbba809260e73da71e46cd46a8933de8dd347da6458888d2b2e65cb8"),
    !entity || window.PrahaBudgetMath || import("./praha-budget-model.js?v=f81d5eeb2b4112d4561253b5cdc139c6cb293534d578f87a33ca4074b790da68"),
  ]);
  if (!valid()) return;
  const views = window.MunicipalBudgetViews;
  const directoryData = withPopulation(raw,referenceData);
  const shard = accounts && directoryData ? annualDirectory(directoryData,accounts) : directoryData;
  const set = comparisonSet(profile, shard);
  const {own} = set;
  const {currency, factor} = conversion;
  const unit = currency === "CZK" ? t("CZK", "Kč") : currency;
  const locale = t("en-GB","cs-CZ");
  const decimal = digits => new Intl.NumberFormat(locale, {maximumFractionDigits: digits});
  const number = decimal(0), exact = decimal(2), percent = decimal(1);
  const compact = new Intl.NumberFormat(locale,{notation:"compact",maximumFractionDigits:2});
  const fmt = (n, precise = false) => !finite(n) ? "—" :
    (precise || Math.abs(n) < 1 ? exact : Math.abs(n) >= 100000 ? compact : number).format(n);
  const money = (v, precise = false) => finite(v) ? `${fmt(v * factor, precise)} ${esc(unit)}` : "—";
  const values = [
    ["expenditure", options.expenditureLabel || t("Expenditure","Výdaje")],
    ["revenue", t("Revenue","Příjmy")],
    ["balance", country === "JPN" ? t("Revenue minus expenditure","Příjmy minus výdaje") : t("Balance","Saldo")],
  ].filter(([key]) => finite(own[key]));
  if (!values.length) { host.replaceChildren(); return; }
  const serviceFor = window.PrahaBudgetMath?.serviceFor;
  const local = entity && serviceFor && country === "CZE" && basis === "actual"
    ? services(entity, own, views, serviceFor) : null;
  const groups = new Map();
  if (local) {
    for (const [code] of entity.budget_breakdown.stages.actual.purpose_expenditure) {
      const group = serviceFor(code);
      if (finite(local[group.id])) groups.set(group.id, [group.id, group[lang], group["description_" + lang]]);
    }
  }
  const parts = options.breakdown || [];
  const native = parts.length ? {...own} : null;
  parts.forEach((part, index) => {
    const id = "part-" + index;
    native[id] = part.amount;
    groups.set(id, [id, part.name || part.code, part.code]);
  });
  const plans = values.filter(([key]) => finite(plan?.[key]));
  const tabs = [
    ["overview",t("Budget","Rozpočet")],
    ...(groups.size ? [["services",native ? t("Spending mix","Skladba výdajů") : t("Public services","Veřejné služby")]] : []),
    ...(plans.length ? [["plan",t("Plan and actual","Plán a skutečnost")]] : []),
  ];
  const byPopulation = t("Population","Počet obyvatel");
  const bySpending = options.expenditureLabel || t("Expenditure","Výdaje");
  const rules = [
    ...(own.population ? [["population", byPopulation + " ±20 %"]] : []),
    ...(own.expenditure > 0 ? [["expenditure", bySpending + " ±20 %"]] : []),
    ...(own.population ? [["nearest",t("10 closest by population","10 nejbližších počtem obyvatel")]] : []),
    ...(own.expenditure > 0 ? [["nearestSpend",t("10 closest by expenditure","10 nejbližších výdaji")]] : []),
  ];
  let rule = preferredRule(set), tab = "overview", selected, compared, sort = false, page = 1;
  let mode = own.population && options.unit !== "total" && (rule === "population" || rule === "nearest")
    ? "resident" : "total";
  let visibleRows = 12;
  const groupCache = new Map();
  let generation = 0;
  const defaultMode = mode;
  const title = t("How the budget compares","Rozpočet ve srovnání");
  const stage = ({actual:t("Actual","Skutečnost"), enacted:t("Adopted budget","Schválený rozpočet"),
    revised:t("Revised budget","Upravený rozpočet"), cash:t("Cash flows","Peněžní toky"), paid:t("Paid","Uhrazeno")})[basis] || basis;
  const button = (action, value, label, active) =>
    `<button type="button" data-${action}="${esc(value)}" aria-pressed="${active}">${esc(label)}</button>`;

  async function loadServices(candidates, token) {
    // At most four requests in flight. The separate Czech budget viewer can share
    // its existing entity promises. Ignore stale responses after a control change.
    for (let i=0; i<candidates.length && valid() && generation === token; i+=4) {
      await Promise.all(candidates.slice(i,i+4).map(async peer => {
        if (groupCache.has(peer.code) || !/^\d{8}$/.test(peer.code)) return;
        const data = fetchEntity ? await fetchEntity(peer.code).catch(() => null) :
          (await read(entityCache, `/data/entities/${peer.code}.json`))?.entity;
        const row = services(data, {...peer, year}, views, serviceFor);
        groupCache.set(peer.code, row);
      }));
    }
    if (valid() && generation === token) render();
  }

  function render() {
    const token = ++generation;
    const service = tab === "services", planned = tab === "plan";
    const mix = service && Boolean(native);
    const subject = service ? local || native : own;
    const nearest = rule === "nearest" || rule === "nearestSpend";
    const band = planned || mix ? [] : selectPeers(set, rule);
    const candidates = service ? band.slice(0,25).filter(row => /^\d{8}$/.test(row.code)) : band;
    const pending = service && candidates.some(row => !groupCache.has(row.code));
    const peers = pending ? [] : service ? candidates.map(p => groupCache.get(p.code)).filter(Boolean) : candidates;
    const named = peers.find(peer => peer.code === compared);
    const reference = planned ? {...plan, population: own.population} : named;
    const modes = [
      ...(service ? [["share",t("Spending share","Podíl na výdajích")]] : []),
      ...(subject.population ? [["resident", t("Per resident","Na obyvatele")]] : []),
      ["total",t("Total","Celkem")],
    ];
    const share = mode === "share";
    const format = (n, precise = false) => share ? finite(n) ? `${(precise ? exact : percent).format(n)} %` : "—" : money(n, precise);
    const gap = n => !finite(n) ? "—" : (n > 0 ? "+" : "") + (share ? `${percent.format(n)} ${t("pp","p. b.")}` : money(n));
    const fields = service ? [...groups.values()].sort(([a],[b]) => subject[b]-subject[a]) : planned ? plans : values;
    const rows = fields.map(([key,label,description]) => {
      const value = measure(subject,key,mode);
      const dist = views.distribution(value, peers.map(peer => ({...peer, value:measure(peer,key,mode)})));
      if (dist.n < minimum) dist.q1 = dist.median = dist.q3 = null;
      const target = reference ? measure(reference,key,mode) : dist.median;
      const diff = finite(target) && finite(value) ? value - target : null;
      return {key,label,description,value,dist,target,diff};
    });
    if (sort) rows.sort((a,b) => (finite(b.diff) ? Math.abs(b.diff) : -1) - (finite(a.diff) ? Math.abs(a.diff) : -1));
    const current = rows.find(row => row.key === selected) || rows[0];
    selected = current.key;
    const {dist, value, target, key} = current;
    const median = t("Median","Medián");
    const comparison = planned ? t("Adopted","Schváleno") : named ? `${named.name} · ${named.code}` : median;
    const middle = t("Middle 50%","Prostředních 50 %");
    const person = t("residents","obyvatel");
    const unitLabel = modes.find(([id]) => id === mode)[1];
    const sample = `${t("Peers","Srovnávané obce")} · ${number.format(peers.length)}`;
    const note = mix ? t("Local categories only. The directory has no matching category totals.","Kategorie této obce. Adresář neobsahuje srovnatelné součty za stejné kategorie.") : planned ? t("Actual minus the original adopted budget for the same year.","Skutečnost minus původní schválený rozpočet téhož roku.") :
      !shard ? t("The comparison directory is unavailable.","Adresář pro srovnání není dostupný.") :
      !set.matched ? t("No matching annual totals for this profile in the directory.","V adresáři chybí odpovídající roční souhrn pro tento profil.") :
      pending ? t("Loading service breakdowns…","Načítám výdaje podle služeb…") :
      !peers.length ? t("No comparable municipalities for this selection.","Pro tento výběr nejsou srovnatelné obce.") :
      !named && dist.n < minimum ? sample + " · " + t("Median requires three values.","Medián vyžaduje tři hodnoty.") : sample;
    const scale = rows.flatMap(r => [r.value, r.target, ...(!reference ? [r.dist.q1,r.dist.q3] : [])]).filter(finite);
    const min = Math.min(0,...scale), span = Math.max(0,...scale)-min || 1;
    const pos = n => (n-min)/span*100;
    const strip = row => `<span class="mp-track" aria-hidden="true">
      ${!reference && row.dist.n >= minimum ? `<i style="left:${pos(row.dist.q1)}%;width:${pos(row.dist.q3)-pos(row.dist.q1)}%"></i>` : ""}
      ${finite(row.value) ? `<b style="left:${pos(Math.min(0,row.value))}%;width:${Math.abs(row.value)/span*100}%"></b>` : ""}
      ${finite(row.target) ? `<em style="left:${pos(row.target)}%"></em>` : ""}
    </span>`;
    const breakdown = share ? `${money(subject[key],true)} ÷ ${money(subject.expenditure,true)} × 100` :
      mode === "resident" ? `${money(subject[key],true)} ÷ ${number.format(subject.population)}` :
      subject.population ? `${money(subject[key]/subject.population,true)} ${t("per resident","na obyvatele")}` : "";
    const details = [
      [comparison, format(target,true)],
      ...(!planned && dist.n >= minimum ? [[middle, `${format(dist.q1)} – ${format(dist.q3)}`]] : []),
      ...(!planned && dist.n ? [[t("Peers below this value","Obce s nižší hodnotou"), `${number.format(dist.values.filter(peer => peer.value < value).length)} / ${number.format(dist.n)}`]] : []),
    ];
    const alternative = mode === "total" ? "share" : "total";
    const column = id => modes.find(([modeId]) => modeId === id)?.[1];
    const secondary = (row, id) => id === "share" ? percent.format(measure(subject,row.key,id)) + " %" : money(measure(subject,row.key,id));
    const extra = subject.population ? (mode === "resident" ? "share" : "resident") : null;
    const rowsHTML = rows.slice(0,visibleRows).map(row => `<button type="button" class="mp-row" data-row="${esc(row.key)}" aria-pressed="${key === row.key}">
      <strong>${icon(row.key)}${esc(row.label)}</strong>${strip(row)}
      <b>${format(row.value)}</b><span>${mix ? secondary(row,alternative) : format(row.target)}</span>
      <span>${mix ? extra ? secondary(row,extra) : "" : gap(row.diff)}</span></button>`).join("");
    const peerLink = peer => service && rawDownloads ? `<a href="/data/entities/${peer.code}.json" data-keep-href="true">JSON</a>` : "";
    const list = peers.length ? `<details class="mp-list"><summary>${sample} · ${esc(current.label)}</summary>
      <div class="mp-scroll"><table><thead><tr><th>${t("Municipality","Obec")}</th><th>${byPopulation}</th><th>${unitLabel}</th></tr></thead>
      <tbody>${peers.slice(0,page*25).map(peer => `<tr><th scope="row"><button type="button" data-peer="${esc(peer.code)}">${esc(peer.name)} · ${esc(peer.code)}</button> ${peerLink(peer)}</th>
      <td>${fmt(peer.population,true)}</td><td>${format(measure(peer,key,mode),true)}</td></tr>`).join("")}</tbody></table></div>
      ${peers.length > page*25 ? `<button type="button" data-more>${t("Show more","Zobrazit další")}</button>` : ""}</details>` : "";
    const range = !planned && !mix && set.matched && !nearest && own[rule] > 0 ?
      rule === "population" ? `${number.format(Math.ceil(own.population*4/5))}–${number.format(Math.floor(own.population*6/5))} ${person}` :
        `${money(own.expenditure*0.8,true)} – ${money(own.expenditure*1.2,true)}` : "";
    const attribute = document.activeElement;
    const focus = host.contains(attribute) && attribute.closest("button,select");
    const focusKey = focus && Object.keys(focus.dataset)[0];
    const openMethod = host.querySelector(".mp-method")?.open;
    const expanded = host.querySelector(".mp-list")?.open;
    host.innerHTML = `<div class="mp-inner">
      <div class="mp-flex"><h2>${title}</h2><span class="mp-meta">${esc(country)} · ${esc(options.periodLabel || year)} · ${esc(stage)} · ${subject.population ? number.format(subject.population)+" "+person : t("Population unavailable","Počet obyvatel chybí")}</span></div>
      <div class="mp-flex mp-bar">
        <div class="mp-tabs">${tabs.map(([id,label]) => button("tab",id,label,tab===id)).join("")}</div>
        <div class="mp-modes">${modes.map(([id,label]) => button("mode",id,label,mode===id)).join("")}</div>
      </div>
      <div class="mp-flex mp-filters">
        ${!mix && !planned && rules.length && set.matched ? `<label>${t("Compare by","Srovnat podle")} <select data-rule aria-label="${t("Compare by","Srovnat podle")}">
          ${rules.map(([id,label]) => `<option value="${id}" ${rule === id ? "selected" : ""}>${label}</option>`).join("")}</select></label>` : ""}
        <span role="status">${note}${range ? " · "+range : ""}</span>
        ${named ? button("reset","",t("Back to median","Zpět k mediánu"),false) : ""}
      </div>
      <div class="mp-grid">
        <div>
          <div class="mp-head"><span>${unitLabel}</span><span></span><span>${esc(planned ? t("Actual","Skutečnost") : own.name)}</span><span>${esc(mix ? column(alternative) : comparison)}</span>
            ${mix ? `<span>${extra ? column(extra) : ""}</span>` : `<button type="button" data-sort aria-pressed="${sort}">${t("Gap","Rozdíl")} ${sort?"↓":"↕"}</button>`}</div>
          <div class="mp-rows">${rowsHTML}</div>
          ${rows.length > visibleRows ? `<button type="button" data-expand>${t("More categories","Další položky")} · ${visibleRows} / ${rows.length}</button>` : ""}
          <div class="mp-legend"><span>${esc(own.name)}</span>${mix ? "" : `<span>${esc(comparison)}</span>`}${!reference && dist.n >= minimum ? `<span>${middle}</span>` : ""}</div>
          ${list}
        </div>
        <div class="mp-card" aria-live="polite">
          <h3>${esc(current.label)}</h3>
          <strong>${format(value)}</strong>
          <div>${breakdown}</div>
          <dl>${(mix ? modes.filter(([id]) => id !== mode).map(([id,label]) => [label,secondary(current,id)]) : details).map(([label,txt]) => `<div><dt>${esc(label)}</dt><dd>${txt}</dd></div>`).join("")}</dl>
          ${current.description ? `<p>${esc(current.description)}</p>` : ""}
          ${!planned && peers.length ? `<small>${t("Municipalities with a value","Obce s údajem")} · ${number.format(dist.n)} / ${number.format(candidates.length)}</small>` : ""}
        </div>
      </div>
      <details class="mp-method"><summary>${t("Calculation and sources","Výpočet a zdroje")}</summary>
        ${planned || mix ? "" : `<p>${t("The directory provides each municipality’s latest totals. Only the same country, year and currency are compared. The municipality itself and missing values are excluded. Each municipality has equal weight. Medians need three reported values. Quartiles use linear interpolation. Differences in local responsibilities can affect spending.","Adresář uvádí poslední souhrn každé obce. Srovnáváme stejnou zemi, rok a měnu. Vlastní obec a chybějící údaje vynecháváme. Každá obec má stejnou váhu. Medián vyžaduje tři vykázané hodnoty. Kvartily počítáme lineární interpolací. Výdaje ovlivňuje i rozsah pravomocí obce.")}</p>`}
        ${!planned && !mix && nearest ? `<p>${t("Nearest means the smallest absolute log ratio of the selected measure, including places outside the 20% band.","Nejbližší obce vybíráme podle nejmenší absolutní hodnoty logaritmu poměru vybraného ukazatele, i mimo pásmo 20 %.")}</p>` : ""}
        ${!planned && !mix && shard?.country?.["coverage_"+lang] ? `<p>${esc(shard.country["coverage_"+lang])}</p>` : ""}
        ${service && !mix ? `<p>${t("FIN 2-12 M, December. We group actual spending by purpose. Up to 25 closest municipalities in the selection, ranked by absolute log ratio. Reconciled returns","FIN 2-12 M za prosinec. Skutečné výdaje seskupujeme podle účelu. Z výběru bereme až 25 nejbližších obcí podle absolutní hodnoty logaritmu poměru. Výkazy s ověřeným součtem")} · ${peers.length} / ${candidates.length}</p>` : ""}
        ${subject.population ? `<p>${byPopulation} · ${number.format(subject.population)} · ${esc(subject.populationSource || (entity?.population?.reference_date && entity.fiscal_year === year ? entity.population.reference_date : t("as reported with the budget","podle údajů u rozpočtu")))}</p>` : ""}
        <p>${esc(own.name)} · ${esc(own.code)} · ${year} · ${exact.format(subject[key])} ${esc(own.currency)}${factor!==1 ? ` × ${esc(factor)}` : ""}</p>
        <p>${!rawDownloads ? "MONITOR MF · FIN 2-12 M" : source ? `<a data-keep-href="true" href="${esc(source)}">${t("Profile data","Data profilu")}</a>` : ""}
        ${referenceData ? ` · ${rawDownloads ? `<a data-keep-href="true" href="${referenceData.url}">${byPopulation} · ${esc(referenceData.date)}</a>` : `${byPopulation} · ${esc(referenceData.date)}`}` : ""}
        ${shard?.annual && !planned && !mix ? ` · ${rawDownloads ? `<a data-keep-href="true" href="${accountPath(country)}">${esc(accountLabel(country,lang))}</a>` : `${esc(accountLabel(country,lang))}`}` : ""}
        ${shard && !planned && !mix && !options.derived ? ` · ${rawDownloads ? `<a data-keep-href="true" href="${url}">` : ""}${t("Comparison directory","Srovnávací adresář")} · ${esc(shard.generated_at || country)}${rawDownloads ? "</a>" : ""}` : ""}</p>
      </details></div>`;
    if (openMethod) host.querySelector(".mp-method").open = true;
    const newList = host.querySelector(".mp-list");
    if (newList && expanded && !named) newList.open = true;
    if (focusKey) {
      const match = [...host.querySelectorAll("button,select")].find(el => el.dataset[focusKey] === focus.dataset[focusKey]);
      (focusKey === "peer" ? host.querySelector("[data-reset]") : match)?.focus({preventScroll:true});
    }
    if (pending) loadServices(candidates, token).catch(() => {
      if (!valid() || token !== generation) return;
      for (const row of candidates) groupCache.set(row.code, null);
      render();
    });
  }

  host.onchange = event => {
    if (!event.target.matches("[data-rule]")) return;
    rule = event.target.value;
    compared = null;
    page = 1;
    render();
    requestAnimationFrame(() => host.querySelector(".custom-select-button,[data-rule]:not([aria-hidden])")?.focus({preventScroll:true}));
  };
  host.onclick = event => {
    const button = event.target.closest("button");
    if (!button) return;
    const d = button.dataset;
    if (d.tab && tab !== d.tab) {
      tab = d.tab;
      mode = tab === "services" ? "share" : defaultMode;
      selected = compared = null;
      sort = false;
      page = 1;
    } else if (d.mode) mode = d.mode;
    else if (d.row) selected = d.row;
    else if (d.peer) compared = d.peer;
    else if ("reset" in d) compared = null;
    else if ("sort" in d) sort = !sort;
    else if ("more" in d) page++;
    else if ("expand" in d) visibleRows += 12;
    else return;
    render();
  };
  render();
}
