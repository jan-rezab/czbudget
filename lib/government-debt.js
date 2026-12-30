(function (root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.PSDGovernmentDebt = api;
}(typeof globalThis === "object" ? globalThis : this, function () {
  "use strict";

  const person = leader => leader.replace(/ [IV]+$/, "");

  /** One entry per uninterrupted time in office: a change of coalition partner does not end it. */
  function tenures(terms) {
    const list = [];
    for (const term of terms) {
      const last = list.at(-1);
      if (last && person(last.leader) === person(term.leader)) { last.terms.push(term); last.end = term.end; }
      else list.push({ id: term.id, leader: person(term.leader), start: term.start, end: term.end, terms: [term] });
    }
    return list;
  }

  /** The year whose 31 December lies nearest to a date. */
  const nearestYearEnd = date => Number(date.slice(0, 4)) - (Number(date.slice(5, 7)) < 7 ? 1 : 0);

  /**
   * Debt is known once a year, at the year's end. A government is measured from the year-end
   * nearest to its first day to the one nearest to its last day, so consecutive governments
   * share one reading and no year is counted twice. `from === to` means it cannot be measured.
   */
  function span(tenure, first, last) {
    const began = nearestYearEnd(tenure.start), from = Math.min(last, Math.max(first, began));
    const to = Math.max(from, tenure.end ? Math.min(last, nearestYearEnd(tenure.end)) : last);
    return { from, to, clipped: began < first && to > from };
  }

  const valueIn = (rows, key, year) => {
    const value = rows.find(row => row.year === year)?.[key];
    return Number.isFinite(value) ? value : null;
  };
  function change(rows, from, to) {
    const a = valueIn(rows, "gross_debt_pct_gdp", from), b = valueIn(rows, "gross_debt_pct_gdp", to);
    return from === to || a === null || b === null ? null : b - a;
  }
  /** Mean of the yearly balances in the years between the two readings; null if any is missing. */
  function balance(rows, from, to) {
    const values = [];
    for (let year = from + 1; year <= to; year++) values.push(valueIn(rows, "balance_pct_gdp", year));
    return !values.length || values.includes(null) ? null : values.reduce((sum, value) => sum + value, 0) / values.length;
  }
  function median(values) {
    const list = values.filter(Number.isFinite).sort((a, b) => a - b), half = list.length / 2;
    return !list.length ? null : Number.isInteger(half) ? (list[half - 1] + list[half]) / 2 : list[Math.floor(half)];
  }

  /** Every tenure of one country with its readings and the median change elsewhere in the same years. */
  function measure(country, others, first, last) {
    return tenures(country.terms).map(tenure => {
      const { from, to, clipped } = span(tenure, first, last);
      return {
        ...tenure, from, to, clipped,
        debtFrom: valueIn(country.observations, "gross_debt_pct_gdp", from),
        debtTo: valueIn(country.observations, "gross_debt_pct_gdp", to),
        change: change(country.observations, from, to),
        elsewhere: from === to ? null : median(others.map(other => change(other.observations, from, to))),
        balance: balance(country.observations, from, to),
      };
    });
  }

  return { person, tenures, nearestYearEnd, span, change, balance, median, measure };
}));
