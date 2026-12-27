// A metric is one source line. Parent codes, components and different stages are never added.
const valid = Number.isFinite;
export const population = n => Number.isSafeInteger(n) && n > 0;
export const resident = (amount, n) => valid(amount) && population(n) ? amount / n : null;

export function allocate(amount, localPopulation, city, transfers, cityPopulation) {
  if (!population(localPopulation) || !population(cityPopulation) || localPopulation > cityPopulation ||
      ![amount, city, transfers].every(valid) || city < transfers || transfers < 0) return null;
  const local = amount / localPopulation, share = (city - transfers) / cityPopulation;
  return {local, share, combined: local + share, assigned: share * localPopulation};
}

export function record(code, name, year, currency, stage, scope = "", people) {
  if (!code || !name || !Number.isInteger(year) || !currency || !stage) throw Error("Invalid observation");
  return {code: String(code), name, year, currency, stage, scope, people: population(people) ? people : null,
    metrics: new Map(), history: []};
}

export function put(row, key, amount, label = "", component = "total") {
  if (!valid(amount)) return;
  const cell = row.metrics.get(key) || {label};
  if (Object.hasOwn(cell, component)) throw Error("Ambiguous observation");
  cell[component] = amount;
  row.metrics.set(key, cell);
}

export function comparable(a,b) {
  return ["year","stage","currency","scope"].every(key => a[key] === b[key]);
}

export function stats(rows, subject, key, component, perPerson, similar = false) {
  const values = [];
  let eligible = 0;
  for (const row of rows) {
    if (!comparable(subject,row)) continue;
    if (similar && (!row.people || !subject.people || row.people * 5 < subject.people * 4 ||
      row.people * 5 > subject.people * 6)) continue;
    eligible++;
    const amount = row.metrics.get(key)?.[component];
    const value = perPerson ? resident(amount,row.people) : amount;
    if (valid(value)) values.push({row, value});
  }
  values.sort((a,b) => a.value - b.value || a.row.code.localeCompare(b.row.code));
  const n = values.length;
  const median = list => list.length ? (list[Math.floor((list.length-1)/2)].value +
    list[Math.floor(list.length/2)].value) / 2 : null;
  // Include all ties at a decile boundary. Do not call one or two observations a distribution.
  const k = Math.floor(n / 10);
  const low = k ? values.filter(v => v.value <= values[k-1].value) : [];
  const high = k ? values.filter(v => v.value >= values[n-k].value) : [];
  return {eligible, n, median: n >= 3 ? median(values) : null, low, high,
    bottom: median(low), top: median(high)};
}

function directoryStage(country, year, fallback) {
  if (["ESP","GEO"].includes(country) && year === 2026) return "enacted";
  if (country === "BRA" && year === 2025) return "committed";
  if (country === "ITA") return "paid";
  if (["CZE","BOL","COL","GTM","SLV","PER","BRA","ESP","GEO"].includes(country)) return "actual";
  return fallback;
}

export function directory(data, iso) {
  const {country,defaults = {}} = data;
  if (country?.code !== iso) throw Error("Wrong directory");
  const rows = new Map();
  for (const e of data.entities) {
    const year = Number(e.year ?? Math.max(...(e.years || defaults.years || [])));
    if (!Number.isInteger(year) || e.country && e.country !== iso) continue;
    const stage = e.stage || directoryStage(iso, year, country.stages?.length === 1 ? country.stages[0] : null);
    if (!stage) continue;
    const row = record(e.code,e.name,year,e.currency || defaults.currency || country.currency,stage,
      [e.scope,e.entity_type,e.period].filter(Boolean).join(" · "),e.population);
    for (const k of ["expenditure","revenue","balance"]) put(row,k,e[k]);
    if (e.slug && /^\/municipalities\/[a-z-]+\/$/.test(defaults.url_prefix) && /^[a-z0-9-]+$/.test(e.slug))
      row.path = defaults.url_prefix + e.slug + "/";
    if (rows.has(row.code)) throw Error("Duplicate identifier");
    rows.set(row.code,row);
  }
  return [...rows.values()];
}

export function benchmark(data, iso) {
  if (data.country.code !== iso) throw Error("Wrong benchmark");
  return data.entities.map(e => {
    if (e.country !== iso || e.currency !== data.country.currency) throw Error("Wrong benchmark scope");
    const row = record(e.code,e.name,e.latest.year,e.currency,"actual",iso === "NOR" && e.code === "2111" ? "Longyearbyen" : "",e.population);
    for (const k of ["expenditure","revenue","balance"]) put(row,k,e.latest[k]);
    row.history = e.history;
    for (const v of e.breakdown) {
      if (iso === "NOR" && /^\d{3}:AGD10$/.test(v.code)) {
        put(row,v.code,v.amount,v.name,"current");
      } else if (iso === "NLD") put(row,v.code,v.expenditure,v.name);
    }
    return row;
  });
}

// Keep exact municipality, December, year and currency checks even for two hand-picked rows.
export function czech(row, entity, history, label) {
  const result = {...row, metrics: new Map(row.metrics)};
  if (history?.municipality?.national_id === row.code && history.municipality.currency_code === "CZK")
    result.history = history.series.map(h => ({year:h.year, expenditure:h.expense_actual, revenue:h.revenue_actual,
      balance:h.budget_balance, people:h.population_mid_year, current:h.current_expense, capital:h.capital_expense}));
  const fin = entity?.budget_breakdown;
  if (entity?.national_id !== row.code || entity.currency_code !== "CZK" || row.currency !== "CZK" ||
      entity.fiscal_year !== row.year || fin?.fiscal_year !== row.year || fin.fiscal_period !== row.year+"-12" ||
      row.people !== entity.population?.value) return result;
  const stage = fin.stages?.actual;
  const total = row.metrics.get("expenditure")?.total;
  if (!valid(total) || !valid(stage?.purpose_expenditure_total_czk) ||
      Math.abs(total-stage.purpose_expenditure_total_czk) > .01 || !Array.isArray(stage.purpose_expenditure)) return result;
  const sum = stage.purpose_expenditure.reduce((s,[,v]) => s + (valid(v) ? v : NaN),0);
  if (!valid(sum) || Math.abs(sum-total) > .01) return result;
  for (const [k,v] of stage.purpose_expenditure) put(result,String(k),v,label(k));
  const h = result.history.find(h => h.year === row.year);
  if (h && Math.abs(h.current+h.capital-total) <= .01) {
    result.metrics.set("expenditure",{total,current:h.current,capital:h.capital});
  }
  return result;
}

export function lines(row, iso, data, lang, year = row.year, stage = row.stage, dictionary = null) {
  if (data.country !== iso || data.entity_code !== row.code) throw Error("Wrong line data");
  const result = {...row, metrics:new Map(row.metrics)};
  if (year !== row.year || stage !== row.stage) {
    result.metrics.clear();
    result.people = null;
    result.year = year;
    result.stage = stage;
  }
  const filter = v => v.year === year && v.side === "expenditure" && v.stage === stage &&
    v.currency === row.currency && valid(v.amount);
  if (iso === "CZE") {
    const sums = new Map();
    for (const v of data.joint_lines.filter(filter)) {
      if (v.reporting_scope !== "standalone_accounting_unit" || v.dimension !== "joint" ||
          !/^[56]\d{3}$/.test(v.economic_code)) continue;
      const pair = sums.get(v.functional_code) || {};
      const k = v.economic_code.startsWith("5") ? "current" : "capital";
      pair[k] = (pair[k] || 0) + v.amount;
      sums.set(v.functional_code,pair);
    }
    for (const [key,pair] of sums) {
      const cell = result.metrics.get(key);
      if (cell && Math.abs((pair.current || 0)+(pair.capital || 0)-cell.total) <= .01)
        result.metrics.set(key,{...cell,...pair});
    }
  } else {
    for (const v of data.lines.filter(filter)) {
      if (v.period !== "FY" || (iso === "FRA" && v.dimension !== "functional")) continue;
      const key = [v.reporting_scope,v.nomenclature,v.dimension,v.code].filter(Boolean).join("/");
      const native = dictionary?.by_side?.[iso]?.expenditure?.[v.code] || dictionary?.countries?.[iso]?.[v.code];
      put(result,key,v.amount,v["name_"+lang] || v.name_native || v.name_en || native ||
        (iso === "BRA" ? v.source_column : null) || v.code);
    }
  }
  return result;
}
