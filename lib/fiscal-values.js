(function (root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.PSDFiscalValues = api;
}(typeof globalThis === "object" ? globalThis : this, function () {
  "use strict";

  // The IMF file covers years the IMF has not closed yet. Every page that prints one of its
  // values asks here how to say so, so that no page prints a raw status word.
  const COPY = {
    cs: {
      estimate: "odhad", unresolved: "MMF neuvádí, zda jde o konečný údaj",
      estimateLegend: "e = odhad MMF", unresolvedLegend: "* = MMF neuvádí, zda jde o konečný údaj", allUnresolved: "MMF neuvádí, zda jde o konečné údaje",
    },
    en: {
      estimate: "estimate", unresolved: "IMF does not say whether this is final",
      estimateLegend: "e = IMF estimate", unresolvedLegend: "* = IMF does not say whether this is final", allUnresolved: "IMF does not say whether these figures are final",
    },
  };
  const MARKS = { estimate: "e", unresolved: "*" };
  const copy = lang => COPY[lang === "en" ? "en" : "cs"];
  const known = status => Object.hasOwn(MARKS, status);

  /** Full wording beside a value: "" for an actual value or no value. */
  const note = (status, lang) => known(status) ? copy(lang)[status] : "";

  /**
   * For lists and charts, where the full wording does not fit. `mark` gives the sign that
   * follows a value, `text` the one line that explains the signs used. When the IMF leaves
   * the status open for the whole list, the line says it once and no value carries a sign.
   */
  function legend(statuses, lang) {
    const used = new Set([...statuses].filter(status => status && status !== "not_available"));
    if (used.size === 1 && used.has("unresolved")) return { mark: () => "", text: copy(lang).allUnresolved };
    return {
      mark: status => known(status) ? MARKS[status] : "",
      text: Object.keys(MARKS).filter(status => used.has(status)).map(status => copy(lang)[`${status}Legend`]).join(" · "),
    };
  }

  /** The years of a benchmark file, oldest first. */
  function years(data) {
    const { start_year: from, end_year: to } = data.period;
    return Array.from({ length: to - from + 1 }, (_, index) => from + index);
  }
  const latestYear = data => data.period.end_year;
  const edition = (data, lang) => {
    const text = String(data?.source?.dataset || "").replace(/^World Economic Outlook,?\s*/, "");
    if (lang === "en") return text;
    const months = { January: "leden", April: "duben", July: "červenec", October: "říjen" };
    return text.replace(/^[A-Za-z]+/, month => months[month] || month);
  };

  /**
   * USD per EUR. The ECB series is used where it has the year. Past its end, the rate is the
   * one the IMF itself used: Germany's GDP in dollars over the same GDP in euros. The slim
   * file has no euro amounts, so the IMF rate for 2025 is written down here for it. An ECB
   * value for the year, once loaded, replaces both.
   */
  const IMF_USD_PER_EUR = { 2025: 1.12934 }; // WEO October 2026: USD 5,115.594 bn / EUR 4,529.710 bn
  function usdPerEur(fx, data, year) {
    const ecb = fx?.values?.find(row => row.year === year)?.usd_per_eur;
    if (Number.isFinite(ecb)) return ecb;
    const metrics = data?.series?.find(row => row.country_code === "DEU")?.metrics;
    const read = key => metrics?.[key]?.values?.find(row => row.year === year)?.value;
    const usd = read("nominal_gdp_usd_bn"), eur = read("nominal_gdp_local_bn");
    return Number.isFinite(usd) && Number.isFinite(eur) && eur > 0 ? usd / eur : IMF_USD_PER_EUR[year];
  }

  /** Whose rate usdPerEur returned for these years: "ECB", "IMF" or "ECB, 2025 IMF". */
  function rateSource(fx, list, lang) {
    const own = lang === "en" ? "IMF" : "MMF";
    const later = list.filter(year => !fx?.values?.some(row => row.year === year));
    return !later.length ? "ECB" : later.length === list.length ? own : `ECB, ${later.join(", ")} ${own}`;
  }

  return { note, legend, years, latestYear, edition, usdPerEur, rateSource };
}));
