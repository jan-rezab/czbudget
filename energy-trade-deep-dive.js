const $ = (selector) => document.querySelector(selector);
const lang = document.documentElement.lang === "en" ? "en" : "cs";
const tr = (cs, en) => lang === "en" ? en : cs;
const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
const PRODUCTS = [
  { id: "petroleum", code: "270900", cs: "Surová ropa", en: "Crude oil", tabCs: "Surová ropa", tabEn: "Crude oil", inCs: "ropy", forCs: "ropu", inEn: "crude oil", importedCs: "dovážené ropy", askCs: "Odkud má vaše země ropu?", askEn: "Where does your country get its oil?", color: "#b36b36", bright: "#dc8a4e" },
  { id: "lng", code: "271111", cs: "LNG", en: "LNG", tabCs: "LNG (zkapalněný plyn)", tabEn: "LNG (shipped gas)", inCs: "LNG", forCs: "LNG", inEn: "LNG", importedCs: "dováženého LNG", askCs: "Odkud má vaše země LNG?", askEn: "Where does your country get its LNG?", color: "#a8b63f", bright: "#bccb4d" },
  { id: "gas", code: "271121", cs: "Zemní plyn", en: "Natural gas", tabCs: "Zemní plyn", tabEn: "Natural gas", inCs: "zemního plynu", forCs: "zemní plyn", inEn: "natural gas", importedCs: "dováženého zemního plynu", askCs: "Odkud má vaše země zemní plyn?", askEn: "Where does your country get its natural gas?", color: "#58717c", bright: "#8fbacb" },
];
// Customs codes that name no country: unspecified areas, special categories, bunkers, free zones.
const UNSTATED = /^(_X|XX|X1|X2)\s*$/;
const isUnstated = (area) => UNSTATED.test(area.code);
// "the United States" inside an English sentence; lists keep the bare name.
const withArticle = (area) => `${/^(United (States|Arab|Kingdom)|Netherlands|Philippines|Bahamas|Dominican Republic|Congo|Democratic Republic)/.test(nameOf(area)) ? "the " : ""}${nameOf(area)}`;
// Territories outside the shared country list (Hong Kong, Greenland) take the browser's own names.
const territories = new Intl.DisplayNames([lang === "cs" ? "cs" : "en"], { type: "region", style: "short", fallback: "none" });
function nameOf(area) {
  if (isUnstated(area)) return tr("Původ neuveden", "Origin not stated");
  if (area.code === "E19") return tr("Ostatní Evropa", "Other Europe");
  const listed = window.PSDCountryNames?.name(area.code, lang);
  if (listed && listed !== area.code || area.code === "USA") return listed || area.name;
  return /^[A-Z]{2}$/i.test(area.iso2 || "") && territories.of(area.iso2.toUpperCase()) || area.name;
}
const params = new URLSearchParams(location.search);
const requestedProduct = params.get("product");
const COUNTRY_STORAGE_KEY = "psd-energy-country";
const validCountry = (value) => typeof value === "string" && /^[A-Z0-9_ ]{2,12}$/.test(value);
function rememberedCountry() {
  try {
    const value = JSON.parse(localStorage.getItem(COUNTRY_STORAGE_KEY));
    return validCountry(value?.code) ? value : null;
  } catch { return null; }
}
const remembered = rememberedCountry();
const initialCountry = params.has("country") ? (validCountry(params.get("country")) ? params.get("country") : "ALL") : remembered?.code || "ALL";
const state = {
  product: PRODUCTS.some((item) => item.id === requestedProduct) ? requestedProduct : "petroleum",
  frequency: params.get("frequency") === "M" ? "M" : "A",
  period: params.get("period"),
  country: initialCountry,
  knownCountries: new Map(initialCountry === "ALL" ? [] : [[initialCountry, { code: initialCountry, name: remembered?.code === initialCountry ? remembered.name || initialCountry : initialCountry }]]),
  metadata: null,
  geometry: null,
  flows: null,
  request: 0,
  historyVisible: false,
  loading: false,
  playing: false,
  playTimer: null,
};

const product = () => PRODUCTS.find((item) => item.id === state.product);
const productName = (item = product()) => item[lang];
const money = (value) => new Intl.NumberFormat(lang === "cs" ? "cs-CZ" : "en-GB", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 2 }).format(value || 0);
const percent = (value, digits = 1) => {
  if (digits === 1 && value >= 99.95) digits = 0;
  const tiny = digits === 1 && value > 0 && value < .05, shown = tiny ? .1 : value || 0;
  return `${tiny ? "<" : ""}${new Intl.NumberFormat(lang === "cs" ? "cs-CZ" : "en-GB", { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(shown)}${lang === "cs" ? "\u00a0" : ""}%`;
};
const number = (value, digits = 0) => new Intl.NumberFormat(lang === "cs" ? "cs-CZ" : "en-GB", { maximumFractionDigits: digits }).format(value || 0);
const periodLabel = (period, frequency = state.frequency) => frequency === "A" ? period : new Intl.DateTimeFormat(lang === "cs" ? "cs-CZ" : "en-GB", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${period.slice(0, 4)}-${period.slice(4)}-01T00:00:00Z`));
const longPeriod = (period, frequency = state.frequency) => frequency === "A" ? period : new Intl.DateTimeFormat(lang === "cs" ? "cs-CZ" : "en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${period.slice(0, 4)}-${period.slice(4)}-01T00:00:00Z`));
const productMeta = () => state.metadata.products.find((item) => item.id === state.product);
const periods = () => productMeta().periods.filter((item) => item.frequency === state.frequency).sort((a, b) => a.period.localeCompare(b.period));
const annualPeriods = () => productMeta().periods.filter((item) => item.frequency === "A").sort((a, b) => a.period.localeCompare(b.period));
const selectedMeta = () => periods().find((item) => item.period === state.period);

function translateStatic() {
  document.querySelectorAll("[data-cs][data-en]").forEach((node) => { node.textContent = node.dataset[lang]; });
  for (const [id, label] of [["energy-previous", tr("Předchozí období", "Previous period")], ["energy-next", tr("Další období", "Next period")]]) {
    $("#" + id).setAttribute("aria-label", label); $("#" + id).title = label;
  }
  $(".energy-playback").setAttribute("aria-label", tr("Přehrávání mapy", "Map playback"));
  document.title = tr("Světový obchod s ropou a plynem", "World oil and gas trade") + " — Public Spending Data";
  document.querySelector('meta[name="description"]').content = tr("Které země dodávají světu ropu, LNG a zemní plyn a kdo je kupuje. Data UN Comtrade po letech i měsících.", "Which countries supply the world’s imported crude oil, LNG and natural gas, and who buys it. UN Comtrade data by year and month.");
}

function countryCount(count) {
  if (lang === "en") return `${count} ${count === 1 ? "country" : "countries"}`;
  return `${count} ${count === 1 ? "země" : count < 5 ? "země" : "zemí"}`;
}

function syncURL() {
  const url = new URL(location.href);
  url.searchParams.set("product", state.product);
  url.searchParams.set("frequency", state.frequency);
  if (state.period) url.searchParams.set("period", state.period); else url.searchParams.delete("period");
  if (state.country === "ALL") url.searchParams.delete("country"); else url.searchParams.set("country", state.country);
  history.replaceState(null, "", url);
}

function recommendedPeriod() {
  const rows = periods();
  if (!rows.length) return null;
  if (state.frequency === "A") return rows.at(-1).period;
  const maxMarkets = Math.max(...rows.map((item) => item.reporting_markets));
  return [...rows].reverse().find((item) => item.reporting_markets >= maxMarkets * .65)?.period || rows.at(-1).period;
}

function renderProductControls() {
  $("#energy-products").innerHTML = PRODUCTS.map((item) => `<button type="button" data-product="${item.id}" aria-pressed="${item.id === state.product}">${esc(tr(item.tabCs, item.tabEn))}</button>`).join("");
  $("#energy-products").querySelectorAll("button").forEach((button) => button.addEventListener("click", () => {
    pausePlayback(); state.product = button.dataset.product; renderProductControls(); fillPeriods(); loadFlows();
  }));
  document.documentElement.style.setProperty("--energy-accent", product().color);
  document.documentElement.style.setProperty("--energy-bright", product().bright);
  $("#energy-ask").textContent = tr(product().askCs, product().askEn);
}

function fillPeriods() {
  const rows = periods();
  if (!rows.some((item) => item.period === state.period)) state.period = recommendedPeriod();
  $("#energy-period").innerHTML = [...rows].reverse().map((item) => `<option value="${item.period}">${esc(periodLabel(item.period))} · ${countryCount(item.reporting_markets)}</option>`).join("");
  $("#energy-period").value = state.period;
  $("#energy-period").disabled = !rows.length;
  $("#energy-frequency").value = state.frequency;
  syncURL();
  renderPlayback();
}

function renderPlayback() {
  const rows = state.metadata ? periods() : [];
  const index = rows.findIndex((item) => item.period === state.period);
  const play = $("#energy-play");
  play.textContent = state.playing ? tr("Ⅱ Pozastavit", "Ⅱ Pause") : tr("▶ Přehrát", "▶ Play");
  play.setAttribute("aria-pressed", String(state.playing));
  play.disabled = rows.length < 2 || (state.loading && !state.playing);
  $("#energy-previous").disabled = state.loading || index <= 0;
  $("#energy-next").disabled = state.loading || index < 0 || index >= rows.length - 1;
  const timeline = $("#energy-timeline");
  timeline.max = Math.max(0, rows.length - 1);
  timeline.value = Math.max(0, index);
  timeline.disabled = state.loading || rows.length < 2;
  timeline.setAttribute("aria-valuetext", state.period ? periodLabel(state.period) : tr("Bez dat", "No data"));
  $("#energy-playback-label").textContent = state.frequency === "M" ? tr("Měsíc po měsíci", "Month by month") : tr("Rok po roku", "Year by year");
  $("#energy-playback-period").textContent = state.period ? periodLabel(state.period) : "—";
}

function pausePlayback() {
  state.playing = false;
  clearTimeout(state.playTimer);
  state.playTimer = null;
  renderPlayback();
}

function schedulePlayback() {
  clearTimeout(state.playTimer);
  if (!state.playing || state.loading) return;
  const rows = periods();
  const index = rows.findIndex((item) => item.period === state.period);
  if (index < 0 || index >= rows.length - 1) { pausePlayback(); return; }
  // Wait after each completed frame; slow requests never overlap or skip a cut.
  state.playTimer = setTimeout(() => changePeriod(rows[index + 1].period, true), 1400);
}

function changePeriod(period, autoplay = false) {
  if (!autoplay) pausePlayback();
  state.period = period;
  // Rebuild the options so the shared custom dropdown reflects playback too.
  fillPeriods();
  return loadFlows();
}

function togglePlayback() {
  if (state.playing) { pausePlayback(); return; }
  const rows = periods();
  if (rows.length < 2) return;
  state.playing = true;
  renderPlayback();
  if (!state.loading && state.period === rows.at(-1).period) changePeriod(rows[0].period, true);
  else schedulePlayback();
}

const selectedName = () => nameOf(state.knownCountries.get(state.country) || { code: state.country, name: state.country });
const sum = (routes) => routes.reduce((total, route) => total + route.value_usd, 0);

function scopedRoutes(routes = state.flows?.routes || []) {
  return state.country === "ALL" ? routes : routes.filter((route) => route.origin.code === state.country || route.market.code === state.country);
}

// A selected country has two separate roles: what it buys and what it sells.
const purchases = (routes, code = state.country) => code === "ALL" ? routes : routes.filter((route) => route.market.code === code && route.origin.code !== code);
const sales = (routes, code = state.country) => code === "ALL" ? routes : routes.filter((route) => route.origin.code === code && route.market.code !== code);

function countries() {
  for (const route of state.flows?.routes || []) for (const area of [route.origin, route.market]) if (!isUnstated(area)) state.knownCountries.set(area.code, area);
  return [...state.knownCountries.values()].sort((a, b) => nameOf(a).localeCompare(nameOf(b), lang === "cs" ? "cs" : "en"));
}

function fillCountries() {
  const rows = countries();
  $("#energy-country").innerHTML = `<option value="ALL">${tr("Vyberte zemi", "Choose a country")}</option>${rows.map((item) => `<option value="${esc(item.code)}">${esc(nameOf(item))}</option>`).join("")}`;
  $("#energy-country").value = state.country;
  $("#energy-country").disabled = false;
  $("#energy-reset").hidden = state.country === "ALL";
}

function aggregate(dimension, routes) {
  const totals = new Map();
  for (const route of routes) {
    const area = route[dimension], code = isUnstated(area) ? "_X" : area.code;
    const row = totals.get(code) || { ...area, code, value: 0 };
    row.value += route.value_usd;
    totals.set(code, row);
  }
  return [...totals.values()].sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
}

// The headline names the three to six largest suppliers whose joint share is closest to half.
function leadingSuppliers(routes) {
  const total = sum(routes), rows = aggregate("origin", routes), named = rows.filter((row) => !isUnstated(row));
  let running = 0, best = { count: 0, share: 0 };
  const fewest = Math.min(3, named.length);
  named.slice(0, 6).forEach((row, index) => {
    running += row.value / total * 100;
    if (index + 1 < fewest) return;
    if (!best.count || Math.abs(running - 50) < Math.abs(best.share - 50)) best = { count: index + 1, share: running };
  });
  return { total, named, count: best.count, share: best.share, unstated: sum(routes.filter((route) => isUnstated(route.origin))) / total * 100 };
}

function headline({ count, share }) {
  const item = product(), latest = state.frequency === "A" && state.period === annualPeriods().at(-1).period, monthly = state.frequency === "M";
  const part = share >= 45 && share < 49.5 ? tr("téměř polovinu", "almost half") : share >= 49.5 && share <= 50.5 ? tr("polovinu", "half") : share > 50.5 && share <= 60 ? tr("více než polovinu", "more than half") : percent(share, 0);
  if (lang === "en") {
    const verb = latest ? (count === 1 ? "supplies" : "supply") : "supplied";
    const who = `${["", "One", "Two", "Three", "Four", "Five", "Six"][count]} ${count === 1 ? "country" : "countries"} ${verb} ${part} of`;
    return monthly ? `${who} the ${item.inEn} imports reported for ${longPeriod(state.period)}` : `${who} the world’s imported ${item.inEn}${latest ? "" : ` in ${state.period}`}`;
  }
  const form = count === 1 ? 0 : count < 5 ? 1 : 2;
  const who = `${["", "Jedna", "Dvě", "Tři", "Čtyři", "Pět", "Šest"][count]} ${["země", "země", "zemí"][form]} ${latest ? ["dodává", "dodávají", "dodává"][form] : ["dodala", "dodaly", "dodalo"][form]} ${part}`;
  return monthly ? `${who} dovozu ${item.inCs} vykázaného za ${longPeriod(state.period)}` : `${who} ${item.importedCs} na světě${latest ? "" : ` v roce ${state.period}`}`;
}

const shareRow = (name, share, max) => `<li><span>${esc(name)}</span><i><b style="width:${(share / max * 100).toFixed(1)}%"></b></i><strong>${percent(share)}</strong></li>`;

// The same group's share by tonnes, where nearly all of the value carries a plausible weight.
function byWeight(leaders, routes) {
  const weighed = routes.filter((route) => plausibleWeight(route, routes));
  if (sum(weighed) / sum(routes) < .97) return tr(" Podíl podle hmotnosti neuvádíme, část vykázaných hmotností není použitelná.", " Shares by weight are not shown because part of the reported weights is unusable.");
  const codes = new Set(leaders.map((row) => row.code)), share = tonnesOf(weighed.filter((route) => codes.has(route.origin.code))) / tonnesOf(weighed) * 100;
  return tr(` Podle hmotnosti mají stejné země ${percent(share)}.`, ` By weight, the same countries have ${percent(share)}.`);
}

function renderAnswer() {
  const routes = state.flows.routes, answer = leadingSuppliers(routes), meta = selectedMeta();
  if (!answer.count) { $("#energy-headline").textContent = tr("Světový obchod s ropou a plynem", "World oil and gas trade"); return; }
  $("#energy-headline").textContent = headline(answer);
  const leaders = answer.named.slice(0, answer.count), max = leaders[0].value / answer.total * 100;
  $("#energy-square").setAttribute("aria-label", tr(`Čtverec ze 100 dílků: největší dodavatelé tvoří ${percent(answer.share)} vykázaného dovozu`, `Square of 100 blocks: the largest suppliers make up ${percent(answer.share)} of reported imports`));
  // One block is 1% of reported imports, filled from the bottom row up.
  $("#energy-square").innerHTML = Array.from({ length: 100 }, (_, cell) => {
    const fill = Math.max(0, Math.min(1, answer.share - ((9 - Math.floor(cell / 10)) * 10 + cell % 10)));
    return `<i${fill ? ` class="${fill === 1 ? "full" : "part"}" style="--fill:${Math.round(fill * 100)}%"` : ""}></i>`;
  }).join("");
  $("#energy-square-note").textContent = tr(`Jeden dílek = 1 % vykázaného dovozu. Vyplněno: ${percent(answer.share)}.`, `One block = 1% of reported imports. Filled: ${percent(answer.share)}.`);
  const others = 100 - answer.share - answer.unstated;
  $("#energy-leaders").innerHTML = leaders.map((row) => shareRow(nameOf(row), row.value / answer.total * 100, max)).join("")
    + (others >= .05 ? `<li class="rest"><span>${tr("Ostatní dodavatelé", "All other suppliers")}</span><strong>${percent(others)}</strong></li>` : "")
    + (answer.unstated >= .05 ? `<li class="rest"><span>${tr("Původ neuveden", "Origin not stated")}</span><strong>${percent(answer.unstated)}</strong></li>` : "");
  $("#energy-answer-source").textContent = tr(`UN Comtrade, HS ${product().code}, ${longPeriod(state.period)}. Dovoz ${money(answer.total)}, který vykázalo ${countryCount(meta.reporting_markets)}. Podíly jsou vypočtené z hodnoty v USD.${byWeight(leaders, routes)}`, `UN Comtrade, HS ${product().code}, ${longPeriod(state.period)}. Imports of ${money(answer.total)} reported by ${countryCount(meta.reporting_markets)}. Shares are calculated from US dollar values.${byWeight(leaders, routes)}`);
}

function renderCountryAnswer() {
  const host = $("#energy-country-answer"), routes = state.flows.routes, item = product();
  if (state.country === "ALL") {
    const buyers = new Set(routes.map((route) => route.market.code));
    const examples = [...new Set([lang === "cs" ? "CZE" : "DEU", "CZE", "POL", "IND", "JPN", "USA"])].filter((code) => buyers.has(code)).slice(0, 4);
    host.innerHTML = examples.length ? `<p class="energy-examples"><span>${tr("Například", "For example")}</span>${examples.map((code) => `<button type="button" data-country="${code}">${esc(nameOf(state.knownCountries.get(code) || { code, name: code }))}</button>`).join("")}</p>` : "";
    host.querySelectorAll("button").forEach((button) => button.addEventListener("click", () => selectCountry(button.dataset.country)));
    return;
  }
  const name = selectedName(), bought = purchases(routes), sold = sales(routes), boughtTotal = sum(bought), soldTotal = sum(sold), world = sum(routes), when = longPeriod(state.period);
  if (!boughtTotal && !soldTotal) { host.innerHTML = `<p>${esc(noCountryData())}</p>`; return; }
  const asBuyer = boughtTotal > 0, rows = aggregate(asBuyer ? "origin" : "market", asBuyer ? bought : sold), total = asBuyer ? boughtTotal : soldTotal, top = rows[0], share = top.value / total * 100;
  let text;
  if (!asBuyer) text = tr(`${name}: největším odběratelem je ${nameOf(top)} (${percent(share)}). Vlastní dovoz ${item.inCs} země za ${when} nevykázala.`, `${name} reported no ${item.inEn} imports for ${when}. Its largest buyer is ${withArticle(top)} (${percent(share)}).`);
  else if (isUnstated(top) && share > 99.9) text = tr(`${name}: země původu dovozu ${item.inCs} není uvedena.`, `${name} does not state where its ${item.inEn} imports come from.`);
  else if (isUnstated(top)) text = tr(`${name}: u ${percent(share)} dovozu ${item.inCs} země původu neuvedena.`, `${name} does not state where ${percent(share)} of its ${item.inEn} imports come from.`);
  else text = tr(`${name}: největším dodavatelem je ${nameOf(top)} (${percent(share)}).`, `${name}’s largest supplier is ${withArticle(top)} (${percent(share)}).`);
  const amount = asBuyer ? tr(`Dovoz ${item.inCs} za ${money(boughtTotal)}, ${when}.`, `${item.en} imports of ${money(boughtTotal)}, ${when}.`) : "";
  const weighed = bought.filter((route) => plausibleWeight(route, routes)), estimated = weighed.some((route) => route.net_weight_is_estimated);
  const quantity = asBuyer && sum(weighed) / boughtTotal >= .97 ? tr(`${megatonnes(tonnesOf(weighed))}, v průměru ${number(sum(weighed) / tonnesOf(weighed))} US$ za tunu${estimated ? " (část hmotnosti odhadl UN Comtrade)" : ""}.`, `${megatonnes(tonnesOf(weighed))}, on average US$${number(sum(weighed) / tonnesOf(weighed))} per tonne${estimated ? " (part of the weight is a UN Comtrade estimate)" : ""}.`) : "";
  const seller = soldTotal / world * 100 >= .1 ? tr(`V roli dodavatele: ${money(soldTotal)}, ${percent(soldTotal / world * 100)} vykázaného světového dovozu.`, `As a supplier: ${money(soldTotal)}, ${percent(soldTotal / world * 100)} of reported world imports.`) : "";
  host.innerHTML = `<div><p class="energy-country-text">${esc(text)}</p><p>${esc([amount, quantity, seller].filter(Boolean).join(" "))}</p></div><ol class="energy-shares">${rows.slice(0, 5).map((row) => shareRow(nameOf(row), row.value / total * 100, rows[0].value / total * 100)).join("")}</ol>`;
}

function renderRankings() {
  const routes = state.flows.routes, all = state.country === "ALL", item = product();
  $("#energy-origins-title").textContent = all ? tr("Dodavatelé", "Suppliers") : tr(`Dodavatelé: ${selectedName()}`, `Suppliers to ${selectedName()}`);
  $("#energy-markets-title").textContent = all ? tr("Kupující", "Buyers") : tr(`Kupující: ${selectedName()}`, `Buyers from ${selectedName()}`);
  const ranking = (dimension, rowsFrom) => {
    const total = sum(rowsFrom), rows = aggregate(dimension, rowsFrom).slice(0, 12), max = rows[0]?.value || 1;
    if (!rows.length) return `<p class="energy-none">${tr("Za toto období nic nevykázáno.", "Nothing reported for this period.")}</p>`;
    return rows.map((row, index) => `<div class="energy-rank-row"><span>${index + 1}</span>${isUnstated(row) ? `<b>${esc(nameOf(row))}</b>` : `<button type="button" data-country="${esc(row.code)}">${esc(nameOf(row))}</button>`}<i><b style="width:${row.value / max * 100}%"></b></i><em>${money(row.value)}</em><em>${percent(row.value / total * 100)}</em></div>`).join("");
  };
  $("#energy-origins").innerHTML = ranking("origin", purchases(routes)); $("#energy-markets").innerHTML = ranking("market", sales(routes));
  document.querySelectorAll(".energy-rank-row button").forEach((button) => button.addEventListener("click", () => selectCountry(button.dataset.country)));
  const scoped = scopedRoutes(), total = sum(scoped);
  $("#energy-routes").innerHTML = [...scoped].sort((a, b) => b.value_usd - a.value_usd).slice(0, 40).map((route) => `<tr><td>${esc(nameOf(route.origin))}</td><td>${esc(nameOf(route.market))}</td><td>${money(route.value_usd)}</td><td>${percent(total ? route.value_usd / total * 100 : 0)}</td>${plausibleWeight(route, state.flows.routes) ? `<td>${number(route.net_weight_kg / 1e9, 2)}${route.net_weight_is_estimated ? "*" : ""}</td><td>${number(tonnePrice(route))}</td>` : "<td>—</td><td>—</td>"}</tr>`).join("");
  if (!scoped.length) $("#energy-routes").innerHTML = `<tr><td colspan="6">${esc(noCountryData())}</td></tr>`;
  $("#energy-coverage-copy").textContent = all
    ? tr(`${productName()}, ${longPeriod(state.period)}. Podíl na dovozu, který vykázalo ${countryCount(selectedMeta().reporting_markets)}. Chybějící hlášení nedopočítáváme.`, `${productName()}, ${longPeriod(state.period)}. Share of the imports reported by ${countryCount(selectedMeta().reporting_markets)}. Missing reports are not estimated.`)
    : tr(`${productName()}, ${longPeriod(state.period)}. První seznam: podíl na dovozu země, druhý seznam: podíl na jejích vykázaných prodejích.`, `${productName()}, ${longPeriod(state.period)}. First list: share of the country’s own ${item.inEn} imports. Second list: share of its reported sales.`);
}

// Anchor each country at the centre of its largest land area, so the United States is not
// pulled into Canada by Alaska, nor France towards its overseas departments.
const anchors = new Map();
function anchor(location) {
  if (anchors.has(location.id)) return anchors.get(location.id);
  let best = null, x = 0, y = 0;
  for (const part of location.path.split("m").slice(1)) {
    const values = (part.match(/-?\d*\.?\d+/g) || []).map(Number);
    x += values[0]; y += values[1];
    const points = [[x, y]];
    for (let index = 2; index + 1 < values.length; index += 2) points.push([points.at(-1)[0] + values[index], points.at(-1)[1] + values[index + 1]]);
    let area = 0, cx = 0, cy = 0;
    points.forEach(([ax, ay], index) => { const [bx, by] = points[(index + 1) % points.length], cross = ax * by - bx * ay; area += cross; cx += (ax + bx) * cross; cy += (ay + by) * cross; });
    if (!best || Math.abs(area) > best.area) best = area ? { area: Math.abs(area), x: cx / (3 * area), y: cy / (3 * area) } : { area: 0, x, y };
  }
  anchors.set(location.id, best);
  return best;
}

const bendOf = (a, b) => Math.min(95, Math.max(22, Math.hypot(b.x - a.x, b.y - a.y) * .18));
function routePath(a, b) {
  return `M${a.x.toFixed(1)},${a.y.toFixed(1)} Q${((a.x + b.x) / 2).toFixed(1)},${((a.y + b.y) / 2 - bendOf(a, b)).toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)}`;
}
function pointOn(a, b, t) {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - bendOf(a, b), u = 1 - t;
  return { x: u * u * a.x + 2 * u * t * mx + t * t * b.x, y: u * u * a.y + 2 * u * t * my + t * t * b.y };
}

const LEADING = 10;
function renderMap() {
  const routes = scopedRoutes(), map = $("#energy-map"), bright = product().bright;
  const shapes = new Map(state.geometry.locations.map((location) => [location.id, location]));
  const key = (area) => area.iso2?.toLowerCase();
  const involved = new Map();
  for (const route of routes) for (const area of [route.origin, route.market]) if (area.iso2) involved.set(key(area), area.code);
  const drawn = routes.filter((route) => route.origin.code !== route.market.code && shapes.has(key(route.origin)) && shapes.has(key(route.market))).sort((a, b) => b.value_usd - a.value_usd).slice(0, 70);
  const max = drawn[0]?.value_usd || 1, leading = drawn.slice(0, LEADING).filter((route) => route.value_usd >= max * .001);
  const at = (area) => anchor(shapes.get(key(area)));
  const label = (route) => `${nameOf(route.origin)} → ${nameOf(route.market)}: ${money(route.value_usd)}`;
  const line = (route, index) => {
    const a = at(route.origin), b = at(route.market), top = index < leading.length, width = top ? 1.2 + Math.sqrt(route.value_usd / max) * 7 : .5 + Math.sqrt(route.value_usd / max) * 4;
    return `<g class="energy-route-group${top ? " is-leading" : ""}" data-route="${index}" tabindex="0" role="button" aria-label="${esc(label(route))}"><path class="energy-route" d="${routePath(a, b)}" stroke="${top ? bright : "#8d9189"}" stroke-width="${width.toFixed(2)}"></path><path class="energy-route-hit" d="${routePath(a, b)}" stroke-width="${Math.max(9, width).toFixed(2)}"></path></g>`;
  };
  // Largest routes last, so they sit on top of the grey ones.
  const lines = drawn.map(line).reverse().join("");
  const areas = new Map(), named = new Map();
  drawn.forEach((route, index) => { for (const area of [route.origin, route.market]) { areas.set(key(area), area); if (index < leading.length) named.set(key(area), area); } });
  const taken = [], free = (box) => !taken.some((other) => box.x < other.x + other.w && other.x < box.x + box.w && box.y < other.y + other.h && other.y < box.y + box.h);
  for (const area of named.values()) { const p = at(area); taken.push({ x: p.x - 4, y: p.y - 4, w: 8, h: 8 }); }
  const size = Math.max(11.5, Math.min(17, 14 * 1010 / Math.max(700, map.clientWidth || 1200)));
  const badges = leading.map((route, index) => {
    const a = at(route.origin), b = at(route.market), r = size * .72;
    const spots = [.5, .42, .58, .34, .66, .26, .74, .18, .82].map((t) => pointOn(a, b, t));
    const spot = spots.find((p) => free({ x: p.x - r, y: p.y - r, w: r * 2, h: r * 2 })) || spots[0];
    taken.push({ x: spot.x - r, y: spot.y - r, w: r * 2, h: r * 2 });
    return `<g class="energy-badge"><circle cx="${spot.x.toFixed(1)}" cy="${spot.y.toFixed(1)}" r="${r.toFixed(1)}" fill="${bright}"/><text x="${spot.x.toFixed(1)}" y="${(spot.y + size * .33).toFixed(1)}" font-size="${(size * .9).toFixed(1)}" text-anchor="middle">${index + 1}</text></g>`;
  }).join("");
  const labels = [...named.values()].map((area) => {
    const p = at(area), text = nameOf(area), w = text.length * size * .56, h = size * 1.15;
    const spots = [[8, -h / 2], [-w - 8, -h / 2], [-w / 2, 7], [-w / 2, -h - 7], [8, 5], [8, -h - 5], [-w - 8, 5], [-w - 8, -h - 5], [-w / 2, 20], [-w / 2, -h - 20], [16, 18], [-w - 16, 18]].map(([dx, dy]) => ({ x: p.x + dx, y: p.y + dy, w, h }));
    const box = spots.find((spot) => spot.x > 2 && spot.x + w < 1008 && free(spot));
    if (!box) return "";
    taken.push(box);
    return `<text class="energy-place" x="${box.x.toFixed(1)}" y="${(box.y + h * .78).toFixed(1)}" font-size="${size.toFixed(1)}">${esc(text)}</text>`;
  }).join("");
  const nodes = [...areas].map(([id, area]) => { const p = at(area); return `<circle class="energy-node" data-code="${esc(area.code)}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${named.has(id) ? 3.6 : 2.2}" fill="${named.has(id) ? bright : "#8d9189"}"/>`; }).join("");
  map.innerHTML = `<svg viewBox="0,70,1010,530" role="group" aria-label="${esc(productName())} · ${esc(periodLabel(state.period))}"><g class="energy-countries">${state.geometry.locations.map((location) => `<path class="energy-country ${involved.has(location.id) ? "has-flow" : ""} ${involved.get(location.id) === state.country ? "is-selected" : ""}" data-code="${esc(involved.get(location.id) || "")}" d="${location.path}"></path>`).join("")}</g><g class="energy-routes">${lines}</g><g class="energy-nodes">${nodes}</g><g class="energy-labels">${badges}${labels}</g></svg><div class="energy-map-tip" hidden></div>`;

  $("#energy-map-title").textContent = state.country === "ALL"
    ? tr(`Deset největších tras dovozu ${product().inCs}, ${longPeriod(state.period)}`, `The ten largest ${product().inEn} routes, ${longPeriod(state.period)}`)
    : tr(`${selectedName()}: největší trasy dovozu ${product().inCs}, ${longPeriod(state.period)}`, `Largest ${product().inEn} routes for ${selectedName()}, ${longPeriod(state.period)}`);
  $("#energy-top-routes").innerHTML = leading.map((route) => `<li><span>${esc(nameOf(route.origin))} → ${esc(nameOf(route.market))}</span><i><b style="width:${(route.value_usd / max * 100).toFixed(1)}%"></b></i><strong>${money(route.value_usd)}</strong></li>`).join("");
  const detail = $("#energy-map-detail"), unstated = routes.filter((route) => isUnstated(route.origin) || isUnstated(route.market)).sort((a, b) => b.value_usd - a.value_usd), share = sum(unstated) / (sum(routes) || 1) * 100;
  const hiddenCopy = share < .1 ? "" : tr(`Mezi trasami není ${money(sum(unstated))} (${percent(share)}) bez uvedené země původu. Největší část vykázalo ${nameOf(unstated[0].market)}: ${money(unstated[0].value_usd)}.`, `Not shown as a route: ${money(sum(unstated))} (${percent(share)}) with no stated origin. The largest part, ${money(unstated[0].value_usd)}, was reported by ${nameOf(unstated[0].market)}.`);
  const others = drawn.length - leading.length;
  detail.classList.toggle("only-grey", routes.length > 0 && !hiddenCopy);
  detail.innerHTML = routes.length ? `${others > 0 ? `<span class="energy-grey-note">${esc(tr(`Šedě: další největší trasy (${others}).`, `In grey: the next ${others} largest routes.`))}</span> ` : ""}${esc(hiddenCopy)}`.trim() : esc(noCountryData());

  const svg = map.querySelector("svg"), tip = map.querySelector(".energy-map-tip");
  const place = (x, y) => { const box = map.getBoundingClientRect(); tip.style.left = `${Math.max(0, Math.min(x - box.left + 14, box.width - tip.offsetWidth - 4))}px`; tip.style.top = `${Math.max(0, y - box.top - tip.offsetHeight - 12)}px`; };
  svg.querySelectorAll(".energy-route-group").forEach((group) => {
    const show = (event) => {
      const route = drawn[Number(group.dataset.route)], weight = !plausibleWeight(route, state.flows.routes) ? "" : ` · ${number(route.net_weight_kg / 1e9, 1)} ${tr("mil. tun", "million tonnes")}`;
      tip.innerHTML = `<strong>${esc(nameOf(route.origin))} → ${esc(nameOf(route.market))}</strong><span>${money(route.value_usd)}${weight}${route.net_weight_is_estimated ? ` · ${tr("hmotnost obsahuje odhad", "weight includes estimates")}` : ""}</span>`;
      tip.hidden = false;
      const box = group.getBoundingClientRect();
      if (event.clientX) place(event.clientX, event.clientY); else place(box.left + box.width / 2, box.top + box.height / 2);
    };
    const hide = () => { tip.hidden = true; };
    group.addEventListener("pointerenter", show); group.addEventListener("pointermove", show); group.addEventListener("focus", show); group.addEventListener("click", show);
    group.addEventListener("pointerleave", hide); group.addEventListener("blur", hide);
  });
  svg.querySelectorAll(".energy-country.has-flow").forEach((path) => {
    const name = nameOf(state.knownCountries.get(path.dataset.code) || { code: path.dataset.code, name: path.dataset.code });
    path.setAttribute("tabindex", "0"); path.setAttribute("role", "button"); path.setAttribute("aria-label", name);
    path.addEventListener("click", () => selectCountry(path.dataset.code));
    path.addEventListener("keydown", (event) => { if (["Enter", " "].includes(event.key)) { event.preventDefault(); selectCountry(path.dataset.code); } });
  });
}

// ---- Price and quantity ----
// Dollar values move with the price. Tonnes show whether more fuel was bought. UN Comtrade fills
// some missing weights from the value, which would hide a price change, and a few reported weights
// contradict the value (Mexican gas works out at US$0 a tonne). Both are left out here.
const typicalPrices = new WeakMap();
const tonnePrice = (route) => route.net_weight_kg > 0 ? route.value_usd / route.net_weight_kg * 1000 : null;
function typicalPrice(routes) {
  if (!typicalPrices.has(routes)) {
    const rows = routes.filter((route) => tonnePrice(route) && !route.net_weight_is_estimated).sort((a, b) => tonnePrice(a) - tonnePrice(b)), half = sum(rows) / 2;
    let running = 0;
    const middle = rows.find((route) => (running += route.value_usd) >= half);
    typicalPrices.set(routes, middle ? tonnePrice(middle) : null);
  }
  return typicalPrices.get(routes);
}
const plausibleWeight = (route, all) => { const ratio = tonnePrice(route) / typicalPrice(all); return ratio >= .5 && ratio <= 2; };
const tonnesOf = (routes) => routes.reduce((total, route) => total + route.net_weight_kg, 0) / 1000;
const megatonnes = (tonnes) => `${number(tonnes / 1e6, tonnes < 1e8 ? 1 : 0)} ${tr("mil. tun", "million tonnes")}`;

// Per buyer: value, and the part of it that carries a usable weight reported by the buyer.
function buyersWithWeights(all) {
  const buyers = new Map();
  for (const route of all) {
    if (route.origin.code === route.market.code) continue;
    const row = buyers.get(route.market.code) || { value: 0, known: 0, tonnes: 0 };
    row.value += route.value_usd;
    if (!route.net_weight_is_estimated && plausibleWeight(route, all)) { row.known += route.value_usd; row.tonnes += route.net_weight_kg / 1000; }
    buyers.set(route.market.code, row);
  }
  return buyers;
}
const usable = (row) => row && row.known / row.value >= .9;

// Compare two years for the same buyers only, so a country that starts or stops reporting changes nothing.
function matchedChange(before, after, code = "ALL") {
  const a = buyersWithWeights(before), b = buyersWithWeights(after);
  const codes = [...b.keys()].filter((item) => (code === "ALL" || item === code) && usable(a.get(item)) && usable(b.get(item)));
  if (!codes.length) return null;
  const add = (buyers, key, list = codes) => list.reduce((total, item) => total + buyers.get(item)[key], 0);
  const value = add(b, "known") / add(a, "known"), tonnes = add(b, "tonnes") / add(a, "tonnes");
  return { value, tonnes, price: value / tonnes, countries: codes.length, coverage: add(b, "value") / add(b, "value", [...b.keys()]) * 100 };
}

const change = (ratio) => { const value = (ratio - 1) * 100, digits = Math.abs(value) < 9.95 ? 1 : 0; return `${value > 0 ? "+" : value < 0 ? "−" : ""}${percent(Math.abs(value), digits)}`; };
function changeSentence(result, from, to, name) {
  const item = product(), size = (ratio) => percent(Math.abs(ratio - 1) * 100, Math.abs(ratio - 1) < .0995 ? 1 : 0), flat = (ratio) => Math.abs(ratio - 1) < .01;
  if (lang === "en") {
    const paid = flat(result.value) ? `about as much for ${item.inEn} as in ${from}` : `${size(result.value)} ${result.value > 1 ? "more" : "less"} for ${item.inEn} than in ${from}`;
    const bought = flat(result.tonnes) ? `about the same amount (${change(result.tonnes)})` : `${size(result.tonnes)} ${result.tonnes > 1 ? "more" : "less"} fuel by weight`;
    const price = flat(result.price) ? `the average price per tonne barely moved (${change(result.price)})` : `the average price per tonne ${result.price > 1 ? "rose" : "fell"} ${size(result.price)}`;
    const who = name || (result.countries === 1 ? "the one comparable country" : `the same ${result.countries} countries`);
    return `In ${to} ${who} paid ${paid}. ${name || result.countries === 1 ? "It" : "They"} bought ${bought}; ${price}.`;
  }
  const paid = flat(result.value) ? `přibližně stejně jako v roce ${from}` : `o ${size(result.value)} ${result.value > 1 ? "více" : "méně"} než v roce ${from}`;
  const bought = flat(result.tonnes) ? `Nakoupené množství se téměř nezměnilo (${change(result.tonnes)})` : `Nakoupené množství ${result.tonnes > 1 ? "vzrostlo" : "kleslo"} o ${size(result.tonnes)}`;
  const price = flat(result.price) ? `průměrná cena za tunu zůstala téměř stejná (${change(result.price)})` : `průměrná cena za tunu ${result.price > 1 ? "vzrostla" : "klesla"} o ${size(result.price)}`;
  const count = result.countries, who = name ? `${name}: za ${item.forCs} se v roce ${to} zaplatilo` : `${count === 1 ? "Jedna srovnatelná země zaplatila" : count < 5 ? `Stejné ${count} země zaplatily` : `Stejných ${count} zemí zaplatilo`} v roce ${to} za ${item.forCs}`;
  return `${who} ${paid}. ${bought}, ${price}.`;
}

// One response per year, shared by the price, supplier and coverage parts.
const annualFlows = (productId) => Promise.all(annualPeriods().map((item) => getFlows(productId, "A", item.period)));
function stillCurrent(host) {
  const token = Symbol("energy-years"), selected = state.product, country = state.country;
  host.__energyToken = token;
  return () => host.isConnected && host.__energyToken === token && state.product === selected && state.country === country;
}

async function renderPrice() {
  if (!state.metadata || !state.historyVisible) return;
  const host = $("#energy-price-chart"), current = stillCurrent(host), periods = annualPeriods().map((item) => item.period), lead = $("#energy-price-lead"), note = $("#energy-price-note");
  try {
    const [plot, ...years] = await Promise.all([window.PSDPlotReady, annualFlows(state.product)]).then(([ready, flows]) => [ready, ...flows]);
    if (!current()) return;
    const all = years.map((flows) => flows.routes), own = state.country !== "ALL" && purchases(all.at(-1)).length > 0, code = own ? state.country : "ALL", name = own ? selectedName() : "";
    $("#energy-price-title").textContent = own ? tr(`${name}: cena a množství, ${periods[0]}–${periods.at(-1)}`, `${name}: price and quantity, ${periods[0]}–${periods.at(-1)}`) : tr(`Cena a množství, ${periods[0]}–${periods.at(-1)}`, `Price and quantity, ${periods[0]}–${periods.at(-1)}`);
    const steps = all.slice(1).map((routes, index) => matchedChange(all[index], routes, code));
    const rows = periods.map((period) => ({ label: period, period, value: null, tonnes: null }));
    // Link the yearly changes into one line; a year without a usable comparison breaks it.
    // One country needs no matching, so its usable years are compared with the first of them directly.
    const single = own ? all.map((routes) => buyersWithWeights(routes).get(code)) : null;
    const first = single ? single.findIndex(usable) : steps.findIndex(Boolean);
    if (single) single.forEach((row, index) => { if (usable(row)) Object.assign(rows[index], { value: row.known / single[first].known * 100, tonnes: row.tonnes / single[first].tonnes * 100 }); });
    else if (first >= 0) {
      Object.assign(rows[first], { value: 100, tonnes: 100 });
      for (let index = first; index < steps.length && steps[index]; index += 1) Object.assign(rows[index + 1], { value: rows[index].value * steps[index].value, tonnes: rows[index].tonnes * steps[index].tonnes });
    }
    const chosen = state.frequency === "A" ? periods.indexOf(state.period) : periods.length - 1, at = Math.max(1, chosen), step = steps[at - 1];
    lead.textContent = step ? changeSentence(step, periods[at - 1], periods[at], name) : tr(`${own ? `${name}: ` : ""}roky ${periods[at - 1]} a ${periods[at]} nelze podle množství srovnat. Hmotnost chybí, je odhadnutá, nebo neodpovídá hodnotě.`, `${own ? `${name}’s` : "The"} quantities for ${periods[at - 1]} and ${periods[at]} cannot be compared. The weights are missing, estimated, or contradict the value.`);
    const drawn = rows.filter((row) => row.value !== null).length > 1;
    host.hidden = !drawn;
    const base = rows[Math.max(0, first)].period, covers = steps.filter(Boolean).map((item) => item.coverage);
    note.textContent = drawn ? [
      tr(`${base} = 100. Hodnota 150 znamená o polovinu více než v roce ${base}.`, `${base} = 100, so 150 means half as much again as in ${base}.`),
      own ? tr(`Počítáme jen nákupy s použitelnou hmotností, v každém roce nejméně 90 % hodnoty.${rows.some((row) => row.value === null) ? " Mezera znamená rok bez použitelné hmotnosti." : ""}`, `Only purchases with a usable weight are counted, at least 90% of the value in each year.${rows.some((row) => row.value === null) ? " A gap is a year without usable weights." : ""}`) : tr(`Každý rok srovnáváme s předchozím jen u zemí, které v obou letech samy vykázaly použitelnou hmotnost: ${Math.min(...steps.filter(Boolean).map((item) => item.countries))} až ${Math.max(...steps.filter(Boolean).map((item) => item.countries))} zemí, ${percent(Math.min(...covers), 0)} až ${percent(Math.max(...covers), 0)} vykázané hodnoty dovozu. Změna se proto může lišit od součtů výše.`, `Each year is compared with the one before, only for countries that reported a usable weight of their own in both: ${Math.min(...steps.filter(Boolean).map((item) => item.countries))} to ${Math.max(...steps.filter(Boolean).map((item) => item.countries))} countries, ${percent(Math.min(...covers), 0)} to ${percent(Math.max(...covers), 0)} of reported import value. The change can therefore differ from the totals above.`),
      tr("Dolary jsou v cenách daného roku, bez očištění o inflaci.", "Dollars are those of each year, not adjusted for inflation."),
    ].filter(Boolean).join(" ") : "";
    if (!drawn) return;
    const index = (value) => value === null ? "—" : number(value, 1);
    plot.render(host, {
      type: "line", rows, title: $("#energy-price-title").textContent, unit: `${base} = 100`, locale: lang === "cs" ? "cs-CZ" : "en-GB", height: 360, endLabels: true, includeZero: true,
      fields: [{ key: "value", label: tr("Zaplacené dolary", "Dollars paid"), color: "#b36b36", format: index }, { key: "tonnes", label: tr("Nakoupené tuny", "Tonnes bought"), color: "#171918", format: index }],
      onSelect: (row) => { if (state.frequency !== "A") state.frequency = "A"; changePeriod(row.period); },
    });
  } catch (error) {
    console.error("energy trade price", error);
    if (current()) lead.textContent = tr("Srovnání ceny a množství se nepodařilo načíst.", "The price and quantity comparison could not be loaded.");
  }
}

// Buyers that matter but are absent: those that reported in another year, and two that never appear.
const NEVER_BUYERS = { petroleum: ["TUR", "TWN"], lng: ["TUR", "TWN"], gas: ["TUR"] };
async function renderMissing() {
  if (!state.metadata || !state.historyVisible) return;
  const host = $("#energy-missing"), current = stillCurrent(host), periods = annualPeriods().map((item) => item.period);
  try {
    const years = await annualFlows(state.product);
    if (!current()) return;
    const buyers = years.map((flows) => new Map(aggregate("market", flows.routes).map((row) => [row.code, { ...row, share: row.value / sum(flows.routes) * 100 }])));
    const chosen = state.frequency === "A" ? Math.max(0, periods.indexOf(state.period)) : periods.length - 1, seen = new Map();
    buyers.forEach((year, index) => year.forEach((row, code) => { if (!buyers[chosen].has(code)) { const known = seen.get(code) || { row, top: 0 }; seen.set(code, { row, top: Math.max(known.top, row.share), last: periods[index] }); } }));
    const absent = [...seen.values()].filter((item) => item.top >= 1).sort((a, b) => b.top - a.top).slice(0, 4);
    const never = NEVER_BUYERS[state.product].filter((code) => !buyers.some((year) => year.has(code))).map((code) => nameOf({ code, iso2: { TUR: "TR", TWN: "TW" }[code], name: code }));
    host.textContent = [
      absent.length ? tr(`Za rok ${periods[chosen]} chybí: ${absent.map((item) => `${nameOf(item.row)} (poslední hlášení ${item.last})`).join(", ")}.`, `Missing for ${periods[chosen]}: ${absent.map((item) => `${nameOf(item.row)} (last report in the data: ${item.last})`).join(", ")}.`) : "",
      never.length ? tr(`${never.join(" a ")}: v těchto datech ${never.length > 1 ? "chybějí" : "chybí"} mezi kupujícími ve všech letech, přestože ${product().forCs} ${never.length > 1 ? "dovážejí" : "dováží"}.`, `${never.join(" and ")} never ${never.length > 1 ? "appear as buyers" : "appears as a buyer"} in these data, although ${never.length > 1 ? "both import" : "it imports"} ${product().inEn}.`) : "",
    ].filter(Boolean).join(" ");
  } catch (error) { console.error("energy trade missing buyers", error); if (current()) host.textContent = ""; }
}

function renderLeads() {
  const routes = scopedRoutes(), total = sum(routes), all = state.country === "ALL";
  const top = [...routes].filter((route) => !isUnstated(route.origin) && !isUnstated(route.market) && route.origin.code !== route.market.code).sort((a, b) => b.value_usd - a.value_usd)[0];
  $("#energy-map-lead").innerHTML = top ? `${esc(tr(`Největší obchod: ${nameOf(top.origin)} → ${nameOf(top.market)}, ${money(top.value_usd)}, ${percent(top.value_usd / total * 100)} ${all ? "vykázaného dovozu" : "obchodu této země"}. Trasa je zapsaná dodavatel → kupující.`, `The largest trade is from ${withArticle(top.origin)} to ${withArticle(top.market)}: ${money(top.value_usd)}, ${percent(top.value_usd / total * 100)} of ${all ? "reported imports" : "this country’s trade"}. Each route is named supplier → buyer.`))} <span class="energy-grey-note">${esc(tr("Silnější čára znamená více peněz. Kliknutím na zemi uvidíte jen její trasy.", "A thicker line means more money. Click a country to see only its routes."))}</span>` : "";
  const buyers = aggregate("market", state.flows.routes).filter((row) => !isUnstated(row)).slice(0, 3), share = buyers.reduce((value, row) => value + row.value, 0) / sum(state.flows.routes) * 100;
  $("#energy-rankings-lead").textContent = all
    ? buyers.length === 3 ? tr(`Tři největší kupující: ${buyers.map(nameOf).join(", ")}. Dohromady ${percent(share)} vykázaného dovozu. Vyberte zemi a uvidíte, od koho kupuje a komu prodává.`, `${withArticle(buyers[0]).replace(/^the/, "The")}, ${withArticle(buyers[1])} and ${withArticle(buyers[2])} account for ${percent(share)} of reported imports. Choose a country to see whom it buys from and sells to.`) : ""
    : tr("První seznam ukazuje, od koho země kupuje, druhý, komu prodává.", "The first list shows whom the country buys from, the second whom it sells to.");
}

function downloadTable() {
  const rows = [["period", "product_hs6", "supplier_code", "supplier", "buyer_code", "buyer", "value_usd_current", "net_weight_kg", "weight_estimated_by_un_comtrade", "weight_consistent_with_value"], ...[...scopedRoutes()].sort((a, b) => b.value_usd - a.value_usd).map((route) => [state.period, product().code, route.origin.code.trim(), nameOf(route.origin), route.market.code.trim(), nameOf(route.market), route.value_usd, route.net_weight_kg ?? "", route.net_weight_is_estimated ? "yes" : "no", route.net_weight_kg ? plausibleWeight(route, state.flows.routes) ? "yes" : "no" : ""])];
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map((row) => row.map((cell) => /[",\n]/.test(cell) ? `"${String(cell).replaceAll('"', '""')}"` : cell).join(",")).join("\n")], { type: "text/csv;charset=utf-8" }));
  link.download = `energy-trade-${state.product}-${state.period}${state.country === "ALL" ? "" : `-${state.country}`}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

// A colour belongs to a country, so a supplier keeps it when the fuel or buyer changes.
const SUPPLIER_COLORS = { RUS: "#171918", USA: "#58717c", SAU: "#b36b36", ARE: "#d9a441", CAN: "#8b8d83", IRQ: "#a8b63f", AUS: "#b36b36", QAT: "#d9a441", MYS: "#8b8d83", NGA: "#a8b63f", NOR: "#b36b36", DZA: "#d9a441", TKM: "#a8b63f", AZE: "#d9a441", KAZ: "#8b8d83" };
const SPARE_COLORS = ["#b36b36", "#58717c", "#a8b63f", "#d9a441", "#8b8d83", "#171918", "#7d5a86"];

async function renderHistory() {
  if (!state.metadata || !state.historyVisible) return;
  const host = $("#energy-history-chart"), rows = annualPeriods(), current = stillCurrent(host);
  try {
    const [plot, years] = await Promise.all([window.PSDPlotReady, annualFlows(state.product)]);
    if (!current()) return;
    const bought = years.map((flows) => purchases(flows.routes)), own = state.country !== "ALL" && bought.some((routes) => routes.length);
    const shares = years.map((flows, index) => { const routes = own ? bought[index] : flows.routes, total = sum(routes); return new Map(aggregate("origin", routes).filter((row) => !isUnstated(row)).map((row) => [row.code, { ...row, share: row.value / total * 100 }])); });
    const latest = shares.at(-1), everyone = new Map(shares.flatMap((year) => [...year]));
    const mean = (code) => shares.reduce((total, year) => total + (year.get(code)?.share || 0), 0) / shares.length;
    const codes = [...latest.keys()].slice(0, 5);
    codes.push(...[...everyone.keys()].filter((code) => !codes.includes(code)).sort((a, b) => mean(b) - mean(a)).slice(0, 1));
    const leader = [...latest.values()][0], always = leader && shares.every((year) => [...year.keys()][0] === leader.code), start = shares[0];
    const moved = [...everyone.keys()].map((code) => ({ code, from: start.get(code)?.share || 0, to: latest.get(code)?.share || 0 })).sort((a, b) => Math.abs(b.to - b.from) - Math.abs(a.to - a.from))[0];
    const moves = moved && Math.abs(moved.to - moved.from) >= 1, [from, to] = [rows[0].period, rows.at(-1).period];
    $("#energy-history-lead").textContent = leader && moved ? tr(`Největší dodavatel ${always ? "ve všech letech" : `v roce ${to}`}: ${nameOf(leader)}.${moves ? ` Největší změna podílu mezi roky ${from} a ${to}: ${nameOf(everyone.get(moved.code))}, z ${percent(moved.from)} na ${percent(moved.to)}.` : ""}`, `${withArticle(leader).replace(/^the/, "The")} was the largest supplier in ${always ? "every year" : to}.${moves ? ` The biggest change in share between ${from} and ${to}: ${withArticle(everyone.get(moved.code))}, from ${percent(moved.from)} to ${percent(moved.to)}.` : ""}`) : "";
    const blank = years.map((flows, index) => { const routes = own ? bought[index] : flows.routes; return sum(routes.filter((route) => isUnstated(route.origin))) / (sum(routes) || 1) * 100; });
    const silent = aggregate("market", years.at(-1).routes.filter((route) => isUnstated(route.origin)))[0], silentShare = silent ? silent.value / sum(years.at(-1).routes.filter((route) => isUnstated(route.origin))) * 100 : 0;
    const blankNote = Math.max(...blank) < 5 ? "" : tr(` Část dovozu nemá uvedenou zemi původu, a to mění podíly všech dodavatelů: ${rows.map((item, index) => `${item.period}: ${percent(blank[index])}`).join(", ")}.${!own && silent ? ` Nejvíc takového dovozu v roce ${to}: ${nameOf(silent)} (${percent(silentShare, 0)}).` : ""}`, ` Part of the imports has no stated origin, which shifts every supplier’s share: ${rows.map((item, index) => `${item.period}: ${percent(blank[index])}`).join(", ")}.${!own && silent ? ` In ${to}, ${percent(silentShare, 0)} of it was reported by ${withArticle(silent)}.` : ""}`);
    const used = new Set();
    const fields = codes.filter((code) => mean(code) >= .5).map((code) => {
      const color = SUPPLIER_COLORS[code] && !used.has(SUPPLIER_COLORS[code]) ? SUPPLIER_COLORS[code] : SPARE_COLORS.find((item) => !used.has(item));
      used.add(color);
      return { key: code, label: nameOf(everyone.get(code)), color, format: (value) => value === null ? "—" : percent(value) };
    });
    const span = `${rows[0].period}–${rows.at(-1).period}`;
    $("#energy-history-title").textContent = own ? tr(`${selectedName()}: jak se měnili dodavatelé ${product().inCs}, ${span}`, `How ${selectedName()}’s ${product().inEn} suppliers changed, ${span}`) : tr(`Jak se měnili dodavatelé ${product().inCs}, ${span}`, `How the ${product().inEn} suppliers changed, ${span}`);
    $("#energy-history-note").textContent = (own
      ? tr("Podíl na hodnotě dovozu vybrané země. Přerušená čára znamená, že v daném roce není od dodavatele vykázán žádný dovoz.", "Share of the selected country’s import value in dollars. A break in a line means no imports from that supplier were reported that year.")
      : `${tr("Podíl na dolarové hodnotě veškerého vykázaného dovozu. Kdo prodává levněji, má proto menší podíl, než by měl podle hmotnosti. Seznam zemí, které dovoz hlásí, se mezi lety mění. Jejich počet", "Share of the dollar value of all reported imports, so a supplier that sells more cheaply has a smaller share than it would by weight. The reporting countries change from year to year. Number reporting")} – ${rows.map((item) => `${item.period}: ${item.reporting_markets}`).join(", ")}.`) + blankNote;
    plot.render(host, {
      type: "line", rows: rows.map((item, index) => ({ label: item.period, period: item.period, ...Object.fromEntries(codes.map((code) => [code, shares[index].get(code)?.share ?? null])) })), fields,
      title: $("#energy-history-title").textContent, unit: tr("% dovozu", "% of imports"), locale: lang === "cs" ? "cs-CZ" : "en-GB", height: 400, endLabels: true,
      onSelect: (row) => { if (state.frequency !== "A") state.frequency = "A"; changePeriod(row.period); },
    });
  } catch (error) {
    console.error("energy trade history", error);
    if (current()) host.textContent = tr("Vývoj dodavatelů se nepodařilo načíst.", "The supplier history could not be loaded.");
  }
}

function renderCoverageNote() {
  const rows = productMeta().periods.filter((item) => item.frequency === "M").sort((a, b) => a.period.localeCompare(b.period)).slice(-4);
  $("#energy-monthly-note").textContent = rows.length ? `${tr("Poslední měsíce se teprve plní. Počet zemí, které dovoz vykázaly", "The latest months are still filling up. Number of countries reporting")} – ${rows.map((item) => `${periodLabel(item.period, "M")}: ${item.reporting_markets}`).join(", ")}.` : "";
  for (const item of state.metadata.products) {
    const row = item.periods.filter((period) => period.frequency === "A").sort((a, b) => a.period.localeCompare(b.period)).at(-1);
    if (row) $(`#energy-size-${item.id}`).textContent = tr(`Dovoz v roce ${row.period}: ${money(row.observed_value_usd)}, vykázalo ${countryCount(row.reporting_markets)}.`, `Imports in ${row.period}: ${money(row.observed_value_usd)}, reported by ${countryCount(row.reporting_markets)}.`);
  }
  $("#energy-flows-link").href = `https://publicspendingdata.org${flowsURL(state.product, state.frequency, state.period)}`;
}

// Monthly customs reports leave out some of the largest buyers, China above all.
async function renderGap() {
  const hosts = document.querySelectorAll(".energy-gap"), request = state.request, latest = annualPeriods().at(-1);
  const write = (text) => hosts.forEach((host) => { host.textContent = text; host.hidden = !text; });
  if (state.frequency === "A" || !latest) { write(""); return; }
  const present = new Set(state.flows.routes.map((route) => route.market.code));
  try {
    const annual = await getFlows(state.product, "A", latest.period);
    if (request !== state.request) return;
    const missing = aggregate("market", annual.routes).slice(0, 5).filter((row) => !present.has(row.code));
    const total = sum(annual.routes), share = percent(missing.reduce((value, row) => value + row.value, 0) / total * 100, 0);
    write(missing.length ? tr(`V tomto měsíci chybí velcí kupující: ${missing.map(nameOf).join(", ")}. V roce ${latest.period} na ně připadalo ${share} vykázaného dovozu, pořadí je proto neúplné.`, `Large buyers are missing from this month: ${missing.map(nameOf).join(", ")}. They made up ${share} of reported imports in ${latest.period}, so the ranking is incomplete.`) : "");
  } catch (error) { console.error("energy trade coverage", error); if (request === state.request) write(""); }
}

function selectCountry(code) {
  pausePlayback();
  state.country = code;
  try {
    if (code === "ALL") localStorage.removeItem(COUNTRY_STORAGE_KEY);
    else localStorage.setItem(COUNTRY_STORAGE_KEY, JSON.stringify(state.knownCountries.get(code) || { code, name: code }));
  } catch { /* URL state still preserves the selection when storage is unavailable. */ }
  syncURL();
  if (state.flows) renderAll();
  else { fillCountries(); $("#energy-country").disabled = true; }
}

function noCountryData() {
  return tr(`${selectedName()}: pro toto období nejsou vykázány žádné trasy.`, `${selectedName()}: no reported routes for this period.`);
}

function sourceDate(value) {
  if (!value) return "—";
  const date = new Date(Number.isFinite(Number(value)) ? Number(value) * 1000 : value);
  return Number.isNaN(date.getTime()) ? "—" : date.toISOString().slice(0, 10);
}

function renderAll() {
  fillCountries(); renderAnswer(); renderCountryAnswer(); renderMap(); renderRankings(); renderLeads(); renderCoverageNote(); renderGap();
  const meta = selectedMeta(), maxMarkets = Math.max(...periods().map((item) => item.reporting_markets));
  const partial = meta.reporting_markets < maxMarkets * .65;
  $("#energy-status").classList.toggle("partial", partial);
  $("#energy-status").textContent = `${productName()} · ${periodLabel(state.period)} · ${tr("dovoz vykázalo", "imports reported by")} ${countryCount(meta.reporting_markets)}${partial ? ` · ${tr("částečné pokrytí", "partial coverage")}` : ""}`;
  if (state.country !== "ALL" && !scopedRoutes().length) $("#energy-status").textContent += ` · ${noCountryData()}`;
  $("#energy-vintage").textContent = `${tr("Staženo", "Retrieved")} ${sourceDate(state.flows.source.retrieved_at)}`;
  renderPrice(); renderMissing(); renderHistory();
}

function clearFlowView() {
  for (const id of ["energy-square", "energy-square-note", "energy-leaders", "energy-answer-source", "energy-country-answer", "energy-map", "energy-top-routes", "energy-origins", "energy-markets", "energy-routes", "energy-coverage-copy", "energy-map-detail", "energy-map-lead", "energy-rankings-lead"]) $("#" + id).replaceChildren();
  document.querySelectorAll(".energy-gap").forEach((host) => { host.hidden = true; });
  $("#energy-headline").textContent = tr("Světový obchod s ropou a plynem", "World oil and gas trade");
  $("#energy-vintage").textContent = "—";
}

const flowsURL = (productId, frequency, period) => `/api/v1/trade/energy/flows?product=${encodeURIComponent(productId)}&frequency=${frequency}&period=${period}`;
const periodResults = new Map();
async function getFlows(productId, frequency, period) {
  const url = flowsURL(productId, frequency, period);
  if (!periodResults.has(url)) {
    const pending = PSDData.loadJson(url, { timeoutMs: 20000 }).then((payload) => payload.data);
    periodResults.set(url, pending);
    pending.catch(() => periodResults.delete(url));
    while (periodResults.size > 36) periodResults.delete(periodResults.keys().next().value);
  }
  return periodResults.get(url);
}

let timelineTimer;
async function loadFlows() {
  const request = ++state.request;
  state.flows = null;
  state.loading = true;
  $("#energy-map").setAttribute("aria-busy", "true"); $("#energy-answer").setAttribute("aria-busy", "true");
  renderPlayback();
  $("#energy-country").disabled = true;
  if (!state.period) {
    clearFlowView(); state.loading = false; pausePlayback();
    $("#energy-map").setAttribute("aria-busy", "false"); $("#energy-answer").setAttribute("aria-busy", "false");
    $("#energy-status").textContent = tr("Pro tento produkt a časové rozlišení zatím nejsou zveřejněna data.", "No data is published yet for this product and frequency.");
    return;
  }
  $("#energy-status").classList.remove("partial"); $("#energy-status").textContent = `${tr("Načítám obchodní toky", "Loading trade flows")} · ${periodLabel(state.period)}…`;
  try {
    const flows = await getFlows(state.product, state.frequency, state.period);
    if (request !== state.request) return; state.flows = flows; renderAll();
  } catch (error) {
    console.error("energy trade flows", error); if (request !== state.request) return;
    state.flows = null; clearFlowView(); pausePlayback(); $("#energy-status").textContent = tr("Obchodní toky se nepodařilo načíst.", "Trade flows could not be loaded."); $("#energy-map").innerHTML = `<p>${esc(tr("Data jsou dočasně nedostupná.", "Data are temporarily unavailable."))}</p>`;
  } finally {
    if (request === state.request) {
      state.loading = false;
      $("#energy-map").setAttribute("aria-busy", "false"); $("#energy-answer").setAttribute("aria-busy", "false");
      renderPlayback(); schedulePlayback();
    }
  }
}

function bind() {
  $("#energy-controls").addEventListener("submit", (event) => event.preventDefault());
  $("#energy-frequency").addEventListener("change", (event) => { pausePlayback(); state.frequency = event.target.value; fillPeriods(); loadFlows(); });
  $("#energy-period").addEventListener("change", (event) => changePeriod(event.target.value));
  $("#energy-country").addEventListener("change", (event) => selectCountry(event.target.value));
  $("#energy-reset").addEventListener("click", () => selectCountry("ALL"));
  // The supplier history needs one response per year, so it waits until the reader gets near it.
  const yearly = new IntersectionObserver((entries, observer) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect(); state.historyVisible = true; renderPrice(); renderMissing(); renderHistory();
  }, { rootMargin: "500px" });
  // A menu link can jump past the first of these, so each one starts the yearly data.
  for (const id of ["rankings", "price", "history"]) yearly.observe($(`#${id}`));
  $("#energy-download").addEventListener("click", downloadTable);
  $("#energy-play").addEventListener("click", togglePlayback);
  $("#energy-previous").addEventListener("click", () => { const rows = periods(), index = rows.findIndex((item) => item.period === state.period); if (index > 0) changePeriod(rows[index - 1].period); });
  $("#energy-next").addEventListener("click", () => { const rows = periods(), index = rows.findIndex((item) => item.period === state.period); if (index >= 0 && index < rows.length - 1) changePeriod(rows[index + 1].period); });
  $("#energy-timeline").addEventListener("input", (event) => { const period = periods()[Number(event.target.value)]?.period; if(period){clearTimeout(timelineTimer);timelineTimer=setTimeout(()=>changePeriod(period),200);} });
  window.addEventListener("pagehide", pausePlayback);
  document.addEventListener("visibilitychange", () => { if (document.hidden) pausePlayback(); });
}

translateStatic(); window.psdLanguageReady?.(); bind();
Promise.all([
  PSDData.loadJson("/api/v1/trade/energy/periods", { timeoutMs: 20000 }),
  PSDData.loadJson("/data/world-map.v1.json"),
]).then(([metadata, geometry]) => {
  state.metadata = metadata.data; state.geometry = geometry; renderProductControls(); fillPeriods(); loadFlows();
}).catch((error) => { console.error("energy trade", error); $("#energy-status").textContent = tr("Data obchodu s energií se nepodařilo načíst.", "Energy-trade data could not be loaded."); });
