(function (root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.PSDCountryProfile = api;
}(typeof globalThis === "object" ? globalThis : this, function () {
  "use strict";

  // Decides what a country profile may show, from the module statuses the parity contract
  // publishes. No country is named here: when a module is loaded for a country, its section
  // appears by itself. A failed request is reported as `failed`, never as "not loaded".

  // Section → module whose status admits it. Sections not listed hide themselves.
  const SECTION_MODULE = Object.freeze({
    scope: "administrative_spending", trend: "sovereign", "cash-in": "revenue", "tax-detail": "revenue", macro: "sovereign",
    spending: "administrative_spending", "budget-map": "common_spending", "public-entities": "public_entities",
    healthcare: "functional_spending", "healthcare-system": "health", "provider-network": "providers", "hospital-benchmark": "health",
    "social-system": "functional_spending", demography: "demography",
    transportation: "functional_spending", specifics: "administrative_spending",
  });
  // Section → the payload it draws and the part of the country's entry it needs. A module
  // can be marked loaded while its values are all null; such a section has nothing to show.
  // Demography is not checked here: its payload is the largest one, the section fetches it
  // when the reader gets near, and its builder publishes no entry without values.
  const SECTION_DATA = Object.freeze({
    spending: ["/data/countries/profiles/country-spending-2025-2026.v2.json"],
    "cash-in": ["/data/countries/profiles/country-cash-in.v2.json"], "tax-detail": ["/data/country-revenue.v1.json", entry => entry.tax_detail],
    // One source row per area says nothing the spending section has not already shown.
    "budget-map": ["/data/countries/profiles/country-spending-comparison.v2.json", entry => entry.groups?.some(group => group.source_rows?.length > 1) ? entry.groups : null],
    healthcare: ["/data/countries/profiles/country-functional-budgets.v2.json", entry => entry.categories?.health],
    "social-system": ["/data/countries/profiles/country-functional-budgets.v2.json", entry => entry.categories?.social],
    transportation: ["/data/countries/profiles/country-functional-budgets.v2.json", entry => entry.categories?.transport],
    "healthcare-system": ["/data/countries/profiles/country-health.v2.json"], "hospital-benchmark": ["/data/countries/profiles/country-health.v2.json"],
  });
  // These two describe the national budget law, so they wait until somebody has mapped it.
  const ARCHITECTURE = Object.freeze(["scope", "specifics"]);
  // The short note replaces the module table on a basic profile.
  const FULL_ONLY = Object.freeze(["data-parity"]);
  const SNAPSHOT = Object.freeze(["revenue_pct_gdp", "expenditure_pct_gdp", "balance_pct_gdp", "gross_debt_pct_gdp"]);
  // Modules the note names when they are there, and the ones it names when they are not.
  const EXTRA_MODULES = Object.freeze(["revenue", "administrative_spending", "functional_spending", "health", "providers", "public_entities", "demography"]);
  const EXPECTED_MODULES = Object.freeze(["administrative_spending", "functional_spending", "municipalities", "public_entities"]);
  const finite = value => typeof value === "number" && Number.isFinite(value);

  // What the IMF series really holds for one country: metrics with at least one value and
  // the years that carry a headline fiscal figure.
  function availability(meta, series) {
    const metrics = Object.entries(series?.metrics || {})
      .filter(([, metric]) => (metric.values || []).some(point => finite(point.value))).map(([key]) => key);
    const years = new Set();
    for (const key of SNAPSHOT) for (const point of series?.metrics?.[key]?.values || []) if (finite(point.value)) years.add(point.year);
    return { tier: meta?.profile_tier || "full", mapped: Boolean(meta?.national_scope) && meta.national_scope !== "not_source_mapped", metrics, years: [...years].sort((a, b) => a - b) };
  }

  // Years, counts and scale factors describe the data; they are not data.
  const DESCRIPTIVE = /(^|_)(years?|from|to|count|scale)(_|$)/;
  function hasValues(node, key = "") {
    if (typeof node === "number") return Number.isFinite(node) && !DESCRIPTIVE.test(key);
    if (!node || typeof node !== "object") return false;
    return Array.isArray(node) ? node.some(item => hasValues(item, key)) : Object.entries(node).some(([name, item]) => hasValues(item, name));
  }

  function isLoaded(parity, key) {
    const module = parity?.modules?.[key];
    if (module?.status !== "loaded") return false;
    const counts = Object.entries(module).filter(([name, value]) => name.endsWith("_count") && finite(value));
    return !counts.length || counts.some(([, value]) => value > 0);
  }

  /** Looks inside the payloads of the modules marked loaded: section → "values" | "empty" | "failed". */
  async function inspect(parity, load) {
    const result = {};
    await Promise.all(Object.entries(SECTION_DATA).filter(([id]) => isLoaded(parity, SECTION_MODULE[id])).map(async ([id, [url, pick = entry => entry]]) => {
      try {
        const { countries } = await load(url);
        const entry = Array.isArray(countries) ? countries.find(item => (item.code || item.country_code) === parity.country_code) : countries?.[parity.country_code];
        result[id] = entry && hasValues(pick(entry)) ? "values" : "empty";
        // Eurostat spending by function covers the whole of government. It is not a national budget.
        if (id === "spending") result.nationalBudget = result[id] === "values" && !/COFOG/.test(entry.scope_en || "") ? "values" : "empty";
      } catch (error) { result[id] = "failed"; }
    }));
    return result;
  }

  /**
   * @param parity     the country's entry in country-parity.v2.json, or null
   * @param sovereign  availability() of the country, or null while the series loads
   * @param failed     true when the parity contract could not be fetched
   * @param data       inspect() of the country; a section waits, hidden, until it is there
   */
  function layout({ parity = null, sovereign = null, failed = false, data = {} }) {
    const tier = parity?.profile_tier || sovereign?.tier || "full";
    if (tier === "full") return { kind: "full", failed, fiscal: true, hidden: [], have: [], missing: [], failedSections: [], municipalities: 0 };
    const loaded = key => parity ? isLoaded(parity, key) : key === "sovereign" && Boolean(sovereign?.metrics.length);
    const status = id => {
      const key = SECTION_MODULE[id];
      if (!loaded(key) || (ARCHITECTURE.includes(id) && !sovereign?.mapped)) return "absent";
      if (key === "sovereign") return sovereign && !sovereign.metrics.length ? "empty" : "values";
      return SECTION_DATA[id] ? data[id] || "pending" : "values";
    };
    const sections = Object.keys(SECTION_MODULE);
    // A module counts by its best section: "values", then "failed" or "pending", then nothing.
    const moduleStatus = key => {
      const own = sections.filter(id => SECTION_MODULE[id] === key).map(status);
      if (!own.length) return loaded(key) ? "values" : "absent";
      return ["values", "failed", "pending"].find(value => own.includes(value)) || "absent";
    };
    const modules = Object.fromEntries((parity ? Object.keys(parity.modules || {}) : ["sovereign"]).map(key => [key, moduleStatus(key)]));
    const kind = Object.values(modules).some(value => value !== "absent") ? "basic" : "none";
    // Without any IMF value the fiscal header and the IMF source card have nothing to say.
    const nationalBudget = data.nationalBudget !== "empty";
    const fiscal = kind === "basic" && !(sovereign && !sovereign.metrics.length);
    return {
      kind, failed, fiscal,
      hidden: sections.filter(id => status(id) !== "values").concat(FULL_ONLY, fiscal ? [] : ["sources"]),
      // The revenue total repeats the IMF figure; "revenue by type" needs the tax detail.
      have: EXTRA_MODULES.filter(key => modules[key] === "values" && (key !== "revenue" || status("tax-detail") === "values") && (key !== "administrative_spending" || nationalBudget)),
      missing: parity ? EXPECTED_MODULES.filter(key => modules[key] === "absent" || (key === "administrative_spending" && !nationalBudget && modules[key] === "values")) : [],
      failedSections: sections.filter(id => status(id) === "failed"),
      municipalities: modules.municipalities === "values" ? Number(parity.modules.municipalities.entity_count) || 0 : 0,
    };
  }

  const COPY = {
    cs: {
      top: "Přehled",
      sections: { scope: "Rozsah", trend: "Veřejné finance", "cash-in": "Příjmy", "tax-detail": "Daně", "oecd-benchmark": "OECD", macro: "Ekonomika", spending: "Výdaje", "budget-map": "Oblasti výdajů", "public-entities": "Subjekty", healthcare: "Zdraví", "healthcare-system": "Zdravotnictví", "health-performance": "Výsledky péče", "provider-network": "Poskytovatelé péče", "hospital-benchmark": "Nemocnice", "social-system": "Sociální systém", demography: "Demografie", transportation: "Doprava", specifics: "Pravidla", sources: "Zdroje" },
      have: (period, list) => `Pro tuto zemi máme údaje IMF za ${period}: ${list}.`,
      period: (from, to) => from === to ? `rok ${from}` : `roky ${from}–${to}`,
      metrics: { revenue_pct_gdp: "příjmy", expenditure_pct_gdp: "výdaje", balance_pct_gdp: "saldo", gross_debt_pct_gdp: "dluh" },
      macro: "hlavní ekonomické ukazatele", and: " a ", or: " ani ",
      municipalities: count => `Nahrané jsou i rozpočty obcí (${count}).`,
      modules: { revenue: "strukturu příjmů", administrative_spending: "národní rozpočet", functional_spending: "výdaje podle účelu", health: "financování zdravotnictví", providers: "síť poskytovatelů péče", municipalities: "rozpočty obcí", public_entities: "účty veřejných subjektů", demography: "populační projekci" },
      extra: list => `Dále máme ${list}.`,
      only: list => `Máme jen ${list}.`,
      failedSections: list => `Nepodařilo se načíst: ${list}. Zkuste stránku načíst znovu.`,
      missing: list => `${list} zatím nemáme.`,
      none: "Pro tuto zemi nemáme žádná data o veřejných financích. V datech IMF, ze kterých čerpáme, chybí a národní zdroj zatím nahraný není.",
      failed: "Nepodařilo se zjistit, jaká další data o této zemi máme. Zkuste stránku načíst znovu.",
      retry: "Načíst znovu", compare: "Srovnat země", coverage: "Která data máme", municipal: "Rozpočty obcí",
    },
    en: {
      top: "Overview",
      sections: { scope: "Scope", trend: "Public finance", "cash-in": "Revenue", "tax-detail": "Taxes", "oecd-benchmark": "OECD", macro: "Economy", spending: "Spending", "budget-map": "Spending areas", "public-entities": "Entities", healthcare: "Health", "healthcare-system": "Health system", "health-performance": "Health outcomes", "provider-network": "Health providers", "hospital-benchmark": "Hospitals", "social-system": "Social system", demography: "Demography", transportation: "Transport", specifics: "Rules", sources: "Sources" },
      have: (period, list) => `We have IMF figures for this country ${period}: ${list}.`,
      period: (from, to) => from === to ? `for ${from}` : `from ${from} to ${to}`,
      metrics: { revenue_pct_gdp: "revenue", expenditure_pct_gdp: "spending", balance_pct_gdp: "balance", gross_debt_pct_gdp: "debt" },
      macro: "the main economic indicators", and: " and ", or: " or ",
      municipalities: count => `Budgets of ${count} local governments are loaded as well.`,
      modules: { revenue: "revenue by type", administrative_spending: "the national budget", functional_spending: "spending by purpose", health: "health financing", providers: "the network of health providers", municipalities: "municipal budgets", public_entities: "accounts of public entities", demography: "population projections" },
      extra: list => `We also have ${list}.`,
      only: list => `We only have ${list}.`,
      failedSections: list => `Could not be loaded: ${list}. Try loading the page again.`,
      missing: list => `We do not have ${list} yet.`,
      none: "We have no public finance data for this country. It is missing from the IMF dataset we use, and we have not loaded a national source yet.",
      failed: "We could not check what other data we have for this country. Try loading the page again.",
      retry: "Try again", compare: "Compare countries", coverage: "What data we have", municipal: "Municipal budgets",
    },
  };
  const join = (items, last) => items.length < 2 ? items.join("") : items.slice(0, -1).join(", ") + last + items.at(-1);
  const capital = text => text.charAt(0).toUpperCase() + text.slice(1);

  // The whole note as plain text: what we have, then what we do not.
  function note(view, sovereign, lang) {
    const t = COPY[lang === "en" ? "en" : "cs"];
    if (view.kind === "none") return t.none;
    if (!view.fiscal && !view.failed && !view.failedSections.length) return [t.none, view.have.length ? t.only(join(view.have.map(key => t.modules[key]), t.and)) : ""].filter(Boolean).join(" ");
    const parts = [];
    if (sovereign?.metrics.length && sovereign.years.length) {
      const fiscal = SNAPSHOT.filter(key => sovereign.metrics.includes(key)).map(key => t.metrics[key]);
      const macro = sovereign.metrics.some(key => !SNAPSHOT.includes(key));
      parts.push(t.have(t.period(sovereign.years[0], sovereign.years.at(-1)), join(macro ? [...fiscal, t.macro] : fiscal, t.and)));
    }
    if (view.have.length) parts.push(t.extra(join(view.have.map(key => t.modules[key]), t.and)));
    if (view.municipalities) parts.push(t.municipalities(view.municipalities.toLocaleString(lang === "en" ? "en-GB" : "cs-CZ")));
    if (view.failed) parts.push(t.failed);
    else {
      const fiscal = sovereign?.metrics.length ? SNAPSHOT.filter(key => !sovereign.metrics.includes(key)).map(key => t.metrics[key]) : [];
      const missing = [...fiscal, ...view.missing.map(key => t.modules[key])];
      if (missing.length) parts.push(capital(t.missing(join(missing, t.or))));
    }
    if (view.failedSections.length) parts.push(t.failedSections(view.failedSections.map(id => t.sections[id]).join(", ")));
    return parts.join(" ");
  }

  function links(view, code, lang) {
    const language = lang === "en" ? "en" : "cs", t = COPY[language];
    const items = [
      { href: `/comparison.html?lang=${language}`, label: t.compare },
      { href: `/methodology.html?lang=${language}&country=${encodeURIComponent(code)}#sources`, label: t.coverage },
    ];
    if (view.municipalities) items.unshift({ href: `/municipalities/?lang=${language}&country=${encodeURIComponent(code)}#directory`, label: t.municipal });
    return items;
  }

  // Shared by the build-time shell and the browser, so the two can never disagree.
  function noteHTML(view, sovereign, code, lang) {
    const esc = value => String(value).replace(/[&<>"]/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[char]));
    const retry = view.failed || view.failedSections.length ? `<button type="button" data-country-retry>${esc(COPY[lang === "en" ? "en" : "cs"].retry)}</button>` : "";
    return `<p>${esc(note(view, sovereign, lang))}</p><nav>${retry}${links(view, code, lang).map(link => `<a href="${esc(link.href)}">${esc(link.label)} →</a>`).join("")}</nav>`;
  }

  // Side navigation: only the sections on the page, in page order. The caller filters out
  // the ones that hid themselves.
  function railHTML(view, sectionIds, lang) {
    if (view.kind === "none") return "";
    const t = COPY[lang === "en" ? "en" : "cs"];
    return `<a href="#top">${t.top}</a>${sectionIds.filter(id => t.sections[id] && !view.hidden.includes(id)).map(id => `<a href="#${id}">${t.sections[id]}</a>`).join("")}`;
  }

  return { SECTION_MODULE, SECTION_DATA, availability, hasValues, inspect, layout, note, links, noteHTML, railHTML };
}));
