import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";
import { gunzipSync } from "node:zlib";
import { collectLabels, labelFor, mergeRegistry, sideCollisions } from "../../scripts/build-municipal-item-labels.mjs";

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url));
const registry = JSON.parse(read("data/registry/municipal-item-labels.v1.json"));
const recorded = (file) => JSON.parse(gunzipSync(read(`tests/fixtures/municipal-lines/${file}.json.gz`)));

/**
 * Runs municipal-expanded-profile.js in Node with a stub page and recorded responses, and
 * returns the HTML it writes. It replaces only the two module imports, which draw charts and
 * translate Czech codes; everything a reader sees in the lists, mixes and totals is real.
 */
const scriptUrl = new URL("../../municipal-expanded-profile.js", import.meta.url);

async function renderProfile({ profile, lines = null, labels = null, lang = "en", dataset = null, frenchLines = null, code = null, source = readFileSync(scriptUrl, "utf8") }) {
  const elements = new Map();
  const element = (selector) => {
    if (!elements.has(selector)) elements.set(selector, {
      innerHTML: "", textContent: "", hidden: false, value: "", dataset: {}, listeners: {},
      classList: { add() {}, toggle() {} },
      setAttribute() {}, remove() {}, insertAdjacentElement() {},
      addEventListener(type, listener) { this.listeners[type] = listener; },
    });
    return elements.get(selector);
  };
  const written = new Set(["main", "#profile-detail", "#profile-detail-count", "#profile-detail-more", "#profile-detail-visual-wrap",
    "#profile-detail-search", "#profile-detail-stage", "#profile-detail-year"]);
  const sideButtons = ["revenue", "expenditure", "other"].map((side) => Object.assign(element(`side:${side}`), { dataset: { detailSide: side } }));
  const errors = [];
  const sandbox = {
    URL, URLSearchParams, Intl, Promise, encodeURIComponent, decodeURIComponent,
    console: { error: (...values) => errors.push(values), warn() {}, log() {} },
    window: { PSDPlotReady: Promise.resolve(), PSDPlot: { render() {} } },
    localStorage: { getItem: () => null, setItem() {} },
    location: { search: `?lang=${lang}${code ? `&code=${code}` : ""}`, href: `https://example.org/?lang=${lang}` },
    history: { replaceState() {} },
    document: {
      title: "", documentElement: { lang },
      currentScript: { src: "https://example.org/municipal-expanded-profile.js" },
      body: { dataset: dataset || { profileUrl: "/profile.json", source: "https://example.org/", ...(lines ? { warehouseCountry: profile.country?.code || profile.country, warehouseCode: String(profile.code) } : {}) }, classList: { add() {} } },
      querySelector: (selector) => written.has(selector) ? element(selector) : null,
      querySelectorAll: (selector) => selector === "[data-detail-side]" ? sideButtons : [],
      createElement: () => element("created"),
    },
    fetch: async (url) => {
      const body = String(url).startsWith("/profile") ? profile
        : String(url).includes("/public-data/france-municipality-lines") ? frenchLines
        : String(url).includes("/public-data/municipality-lines") ? lines
          : String(url).includes("municipal-item-labels") ? labels : null;
      return body ? { ok: true, json: async () => structuredClone(body) } : { ok: false, status: 404 };
    },
  };
  const runnable = source
    .replace('await import(new URL("chart-runtime.js", assetRoot).href);', "")
    .replace(/await import\(new URL\("lib\/cz-budget-labels\.js(?:\?v=[a-f0-9]{64})?", assetRoot\)\.href\)/, "Promise.resolve()");
  await vm.runInNewContext(runnable.replace("(async () => {", "globalThis.finished = (async () => {"), sandbox);
  for (let turn = 0; turn < 50 && !element("main").innerHTML; turn += 1) await new Promise((resolve) => setImmediate(resolve));
  const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
  const listed = (html) => [...html.matchAll(/<article class="native-visual-row">.*?<strong>(.*?)<\/strong>(?:<small>(.*?)<\/small>)?<\/div><b>(.*?)<\/b>/g)]
    .map(([, name, meta, amount]) => ({ name: text(name), meta: text(meta || ""), amount: text(amount) }));
  const view = () => {
    const main = element("main").innerHTML;
    const panels = [...main.matchAll(/<article class="detail-panel"><div class="panel-title"><h3>(.*?)<\/h3><strong>(.*?)<\/strong><\/div>(.*?)<\/article>/g)]
      .map(([, title, total, rows]) => ({
        title: text(title), total: text(total),
        rows: [...rows.matchAll(/<strong>(.*?)<\/strong><span>(.*?)<\/span>.*?<b>(.*?)<\/b>/g)].map(([, name, amount, share]) => ({ name: text(name), amount: text(amount), share: text(share) })),
      }));
    return {
      errors, main, panels,
      stages: [...main.matchAll(/<tr class="budget-stage-(\w+)">(.*?)<\/tr>/g)].map(([, stage, cells]) => ({ stage, cells: [...cells.matchAll(/<t[hd][^>]*>(.*?)<\/t[hd]>/g)].map(([, cell]) => text(cell)) })),
      kpis: [...(main.match(/<section class="detail-kpis">(.*?)<\/section>/)?.[1] || "").matchAll(/<article>(.*?)<\/article>/g)].map(([, card]) => text(card)),
      list: listed(element("#profile-detail-visual-wrap").innerHTML || main),
      listCount: Number((element("#profile-detail-visual-wrap").innerHTML || main).match(/class="native-visual-summary"><span>.*?<\/span><strong>(.*?)<\/strong>/)?.[1]?.replace(/\D/g, "") || 0),
      auditCount: element("#profile-detail-count").textContent,
      audit: [...element("#profile-detail").innerHTML.matchAll(/<tr><td>(.*?)<\/tr>/g)].map(([, row]) => text(row)),
      text: text(main),
    };
  };
  return {
    view,
    side(side) { element(`side:${side}`).listeners.click(); return view(); },
    search(value) { element("#profile-detail-search").listeners.input({ target: { value } }); return view(); },
  };
}

/** The pure block of the page script, between its two markers. */
function lineModel() {
  const source = readFileSync(scriptUrl, "utf8");
  const [start, end] = ["// <municipal-line-model>", "// </municipal-line-model>"].map((marker) => source.indexOf(marker));
  assert.ok(start > 0 && end > start, "the line model markers are present");
  const sandbox = {};
  vm.runInNewContext(`${source.slice(start, end)}\nglobalThis.model = { breakdownSide, rankedLines, stageTotal };`, sandbox);
  return sandbox.model;
}

const sum = (rows) => rows.reduce((total, row) => total + Number(row.amount), 0);
const profileOf = (country, code, currency, history) => ({ country, code, name: "Test town", currency, years: history.map((row) => row.year), history });
const withHistory = (country, code, currency, lines, stage, topLevel) => {
  const year = Math.max(...lines.lines.map((row) => row.year));
  const side = (name) => sum(lines.lines.filter((row) => row.year === year && row.stage === stage && row.side === name && topLevel(row)));
  const [revenue, expenditure] = [side("revenue"), side("expenditure")];
  return profileOf(country, code, currency, [{ year, revenue, expenditure, balance: revenue - expenditure }]);
};

test("Italy names each title by its side of the budget", async () => {
  const lines = recorded("ITA-000105310");
  const page = await renderProfile({ profile: withHistory("ITA", "000105310", "EUR", lines, "paid", () => true), lines, labels: registry });
  const spending = page.side("expenditure").list, income = page.side("revenue").list;
  const named = (rows, code) => rows.find((row) => row.meta.endsWith(` · ${code}`));
  assert.equal(named(spending, "1").name, "Current expenditure");
  assert.match(named(spending, "1").meta, /^Spese correnti/);
  assert.equal(named(income, "1").name, "Current revenue from taxes, contributions and equalisation");
  assert.match(named(income, "1").meta, /^Entrate correnti tributarie/);
  assert.equal(named(spending, "7").name, "Payments on behalf of third parties and clearing items");
  assert.ok(!spending.some((row) => /Entrate|revenue/i.test(`${row.name} ${row.meta}`)));
  assert.ok(!income.some((row) => /Spese|expenditure/i.test(`${row.name} ${row.meta}`)));
});

test("Italy's cash figures fill the mix and are labelled as paid, not as zero or actual", async () => {
  const lines = recorded("ITA-000105310");
  const { panels, stages, kpis } = (await renderProfile({ profile: withHistory("ITA", "000105310", "EUR", lines, "paid", () => true), lines, labels: registry })).view();
  assert.equal(panels.length, 2);
  for (const panel of panels) {
    assert.match(panel.title, /· Paid$/);
    assert.doesNotMatch(panel.total, /^€0$/);
    assert.ok(panel.rows.length > 1);
  }
  assert.deepEqual(stages.map((row) => row.cells[0]), ["Paid"]);
  assert.match(kpis[0], /2025 · Paid/);
});

test("Spain shows official names and one level of the classification", async () => {
  const lines = recorded("ESP-44001AA000");
  const page = await renderProfile({ profile: withHistory("ESP", "44001AA000", "EUR", lines, "enacted", (row) => row.code.length === 1), lines, labels: registry });
  for (const side of ["expenditure", "revenue"]) {
    const view = page.side(side);
    const source = lines.lines.filter((row) => row.side === side);
    const codes = view.list.map((row) => row.meta.split(" · ").at(-1));
    assert.ok(codes.length > 3);
    assert.ok(view.list.every((row) => !/^\d/.test(row.name)), "every visible line has a name");
    for (const code of codes) for (const other of codes) assert.ok(code === other || !other.startsWith(code), `${side}: ${code} and ${other} are parent and child`);
    // The audit table still holds every source row, chapters and concepts included.
    assert.ok(view.auditCount.endsWith(`/ ${source.length} shown`));
    assert.equal(view.audit.length, source.length);
  }
  const { panels, stages, kpis } = page.view();
  assert.deepEqual(stages.map((row) => row.cells[0]), ["Approved"]);
  assert.match(kpis[1], /2026 · Approved/);
  assert.ok(panels.every((panel) => panel.rows.reduce((total, row) => total + Number.parseFloat(row.share), 0) <= 100.3));
});

test("the ranked list never repeats money: its lines add up to the published total", async () => {
  const model = lineModel();
  for (const [country, code, stage] of [["ESP", "44001AA000", "enacted"], ["GEO", "MOF-033", "actual"], ["BOL", "3101", "actual"], ["GTM", "12101612", "actual"], ["MEX", "01001", "actual"], ["PER", "300023", "actual"], ["SLV", "8301", "actual"], ["KOR", "4213000", "actual"], ["ITA", "000105310", "paid"]]) {
    const lines = recorded(`${country}-${code}`).lines.filter((row) => row.side === "expenditure" && row.stage === stage);
    const total = { ESP: (row) => row.code.length === 1, GEO: (row) => row.code === "E" }[country] || (() => true);
    const listed = sum(model.rankedLines(country, lines)), published = sum(lines.filter(total));
    assert.ok(Math.abs(listed - published) <= Math.max(1, Math.abs(published) * 1e-5), `${country}: ${listed} listed against ${published}`);
  }
});

test("a group stays whole when its published parts do not add up to it", () => {
  const model = lineModel();
  const row = (code, amount) => ({ year: 2026, stage: "enacted", side: "expenditure", code, amount });
  const codes = (rows) => Array.from(model.rankedLines("ESP", rows), (line) => line.code).sort();
  assert.deepEqual(codes([row("1", 100), row("12", 60), row("120", 60), row("13", 40)]), ["12", "13"]);
  assert.deepEqual(codes([row("1", 100), row("12", 60)]), ["1"]);
  // Elsewhere a shared prefix alone proves nothing: 1 and 12 may be unrelated accounts.
  assert.equal(model.rankedLines("KOR", [row("1", 100), row("12", 60)]).length, 2);
});

test("Brazil separates the two-month slice from the year and lists categories once", async () => {
  const lines = recorded("BRA-3550308");
  const page = await renderProfile({ profile: profileOf("BRA", "3550308", "BRL", [{ year: 2025, revenue: 112335533909.13, expenditure: 106090574099.34, balance: 6244959809.79 }]), lines, labels: registry });
  const view = page.side("revenue");
  assert.ok(view.list.some((row) => row.meta.includes("ReceitaTributaria")));
  assert.ok(!view.list.some((row) => /No Bimestre|· ReceitasCorrentes ·|· Impostos ·/.test(` · ${row.meta} · `)));
  assert.deepEqual(view.stages.at(-1).cells, ["Actual", "R$112,335,533,909", "R$106,090,574,099", "R$6,244,959,810"]);
  const searched = page.search("Taxas").list;
  assert.ok(searched.some((row) => row.name === "Taxas"));
  assert.ok(!searched.some((row) => row.name === "RECEITAS DE CAPITAL"));
});

test("Finland and Norway keep assets out of revenue and groups apart from their parts", () => {
  const { breakdownSide, rankedLines } = lineModel();
  assert.equal(breakdownSide("FIN", { code: "la_myyntisaamiset", name: "Short-term sales receivables" }), "other");
  assert.equal(breakdownSide("FIN", { code: "sijoitukset", name: "Investments, non-current assets" }), "other");
  assert.equal(breakdownSide("FIN", { code: "verotulot", name: "Tax revenue" }), "revenue");
  assert.equal(breakdownSide("FIN", { code: "toimintakulut", name: "Operating expenses total" }), "expenditure");
  assert.equal(breakdownSide("NOR", { code: "261:AGD14", name: "Institution facilities, expenditure — Gross operating revenues" }), "revenue");
  const row = (code, amount) => ({ year: 2025, stage: "actual", side: "expenditure", code, amount });
  assert.deepEqual(Array.from(rankedLines("NOR", [row("FGK7:AGD10", 10), row("201:AGD10", 9)]), (line) => line.code), ["FGK7:AGD10"]);
});

test("a stage total is published, proven, or absent, never the largest line", () => {
  const { stageTotal } = lineModel();
  const row = (stage, code, amount) => ({ year: 2025, stage, side: "expenditure", code, amount });
  const rows = [row("actual", "10000", 60), row("actual", "20000", 40), row("revised", "10000", 90), row("revised", "20000", 60)];
  assert.equal(stageTotal("BOL", rows, "revised", "expenditure", 100), 150);
  assert.equal(stageTotal("BOL", rows, "revised", "expenditure", 400), null);
  assert.equal(stageTotal("BOL", rows, "revised", "expenditure", null), null);
});

test("the registry and the script survive each other's previous version", async () => {
  // An older cached script reads only the flat map, so no two-sided code may be left in it.
  assert.deepEqual(sideCollisions(registry), []);
  for (const code of ["0", "1", "2", "3", "4", "5", "7"]) assert.equal(registry.countries.ITA[code], undefined);
  // A newer script reading the older registry shows the code rather than a wrong name.
  const lines = recorded("ITA-000105310");
  const older = { countries: { ITA: { 1: "Entrate correnti tributarie, contributive e perequative" } } };
  const page = await renderProfile({ profile: withHistory("ITA", "000105310", "EUR", lines, "paid", () => true), lines, labels: older });
  assert.ok(page.side("expenditure").list.every((row) => !row.name.includes("Entrate")));
  const unlabelled = await renderProfile({ profile: withHistory("ITA", "000105310", "EUR", lines, "paid", () => true), lines, labels: null });
  assert.ok(unlabelled.side("expenditure").list.length > 0);
});

test("the label builder keeps both names of a two-sided code and reports what it cannot settle", () => {
  const entities = [{ detail: [
    { side: "revenue", code: "1", name: "Entrate correnti" }, { side: "expenditure", code: "1", name: "Spese correnti" },
    { side: "revenue", code: "9", name: "Conto terzi" },
    { side: "expenditure", code: "4", name: "Rimborso" }, { side: "expenditure", code: "4", name: "Rimborso prestiti" },
  ] }];
  const labels = collectLabels(entities);
  assert.deepEqual(labels.bySide, { revenue: { 1: "Entrate correnti" }, expenditure: { 1: "Spese correnti" } });
  assert.deepEqual(labels.flat, { 4: "Rimborso", 9: "Conto terzi" });
  assert.deepEqual(labels.variants, [{ code: "4", side: "expenditure", names: ["Rimborso", "Rimborso prestiti"] }]);

  const merged = mergeRegistry(registry, { ITA: labels }, "2026-01-01");
  assert.deepEqual(sideCollisions(merged), []);
  assert.deepEqual(merged.localized, registry.localized);
  assert.deepEqual(merged.sources, registry.sources);
  assert.deepEqual(merged.countries.JPN, registry.countries.JPN);
  assert.deepEqual(merged.countries.DNK, registry.countries.DNK);
  assert.equal(labelFor(merged, "ITA", "expenditure", "1"), "Spese correnti");
  assert.equal(sideCollisions({ by_side: merged.by_side, countries: { ITA: { 1: "Entrate correnti" } } }).length, 1);
});

test("translated labels keep the source name beside the English one", () => {
  for (const [country, language] of [["ESP", "es"], ["ITA", "it"], ["POL", "pl"]]) {
    assert.match(registry.sources[country].url, /^https:\/\//);
    for (const side of ["revenue", "expenditure"]) {
      for (const [code, label] of Object.entries(registry.localized[country][side])) {
        assert.ok(label[language]?.trim() && label.en?.trim(), `${country} ${side} ${code}`);
      }
    }
  }
  for (const [side, labels] of Object.entries(registry.by_side.ITA)) {
    for (const [code, name] of Object.entries(labels)) assert.equal(registry.localized.ITA[side][code].it, name);
  }
});
