// Directory rows describe one headline observation, never every year in years[].
const finite = Number.isFinite;
const positive = n => finite(n) && n > 0;
const headings = ["expenditure", "revenue", "balance"];

export function comparisonSet(profile, directory) {
  const {country, currency, year, basis} = profile;
  const code = String(profile.code);
  const own = {...profile, code, population: positive(profile.population) ? profile.population : null};
  const empty = {own, others: [], matched: false};
  if (!directory || directory.country?.code !== country || !Array.isArray(directory.entities)
      || !Number.isInteger(year) || !currency || !code) return empty;
  const defaults = directory.defaults || {};
  const records = new Map();
  for (const row of directory.entities) {
    const years = row.years ?? defaults.years;
    if (!row.code || !Array.isArray(years) || !years.length ||
        Number(row.year ?? Math.max(...years)) !== year ||
        (row.country ?? country) !== country ||
        (row.currency ?? defaults.currency ?? directory.country.currency) !== currency ||
        !headings.some(key => finite(row[key]))) continue;
    const id = String(row.code);
    // A duplicated national id is ambiguous, including when it is the subject.
    records.set(id, records.has(id) ? null : {...row, code: id, population: positive(row.population) ? row.population : null});
  }
  const anchor = records.get(code);
  if (!anchor) return empty;

  // The compact v1 shard does not repeat stage on each row. Require the displayed
  // profile to reconcile with its own directory entry before using its peers.
  const directoryStage = country === "ITA" && basis === "paid" ? "cash" : basis;
  const comparable = headings.filter(k => finite(anchor[k]) && finite(own[k]));
  if (!comparable.length || comparable.some(k => Math.abs(anchor[k] - own[k]) > 0.01)
      || (anchor.stage && anchor.stage !== directoryStage)
      || (directory.country.stages?.length && !directory.country.stages.includes(directoryStage))) return empty;
  if (own.population && anchor.population && own.population !== anchor.population) return empty;
  if (!own.population) own.population = anchor.population;
  records.delete(code);
  const others = [...records.values()].filter(row => row &&
    (row.stage ?? directoryStage) === directoryStage && row.scope === anchor.scope &&
    row.period === anchor.period && row.entity_type === anchor.entity_type);
  return {own, others, matched: true};
}

export function cohort({own, others}, by, nearest = false) {
  const base = own[by];
  if (!positive(base)) return [];
  const distance = row => Math.abs(Math.log(row[by] / base));
  const rows = others.filter(row => positive(row[by]) &&
    (nearest || (row[by] * 5 >= base * 4 && row[by] * 5 <= base * 6)));
  rows.sort((a,b) => distance(a) - distance(b) || a.code.localeCompare(b.code));
  return nearest ? rows.slice(0, 10) : rows;
}

export function measure(row, key, mode) {
  const value = row[key];
  if (!finite(value)) return null;
  if (mode === "resident") return positive(row.population) ? value / row.population : null;
  if (mode === "share") return positive(row.expenditure) ? 100 * value / row.expenditure : null;
  return value;
}

// Only the already published Czech FIN purpose dimension. Never combine economic
// and functional totals, the capital's boroughs, or different releases/years.
export function services(entity, row, views, serviceFor) {
  if (!entity || entity.national_id !== row.code || entity.currency_code !== "CZK" ||
      entity.fiscal_year !== row.year || entity.budget_breakdown?.fiscal_year !== row.year ||
      entity.budget_breakdown.fiscal_period !== `${row.year}-12`) return null;
  const items = entity.budget_breakdown.stages?.actual?.purpose_expenditure;
  if (!Array.isArray(items) || !items.length ||
      items.some(item => !Array.isArray(item) || !finite(item[1]))) return null;
  const place = views.entityServices(entity, serviceFor);
  if (!place || place.population !== row.population || !positive(place.total) || !finite(row.expenditure) ||
      Math.abs(place.total - row.expenditure) > 0.01 ||
      Math.abs(Object.values(place.groups).reduce((a,b) => a+b, 0) - place.total) > 0.01) return null;
  return {...row, ...place.groups, population: place.population};
}
