// Directory rows describe one headline observation, never every year in years[].
const finite = Number.isFinite;
const positive = n => finite(n) && n > 0;
const headings = ["expenditure", "revenue", "balance"];

export const minimum = 3;
export const population = n => Number.isSafeInteger(n) && n > 0;

// The Japanese directory also publishes a settlement result. The profile uses
// the arithmetic difference instead. Never mix those definitions in one series.
export function headlineValues(country, row) {
  if (country !== "JPN") return row;
  const {revenue, expenditure} = row;
  return {...row, balance: finite(revenue) && finite(expenditure) ? revenue - expenditure : null};
}

const references = new Map();
export function populationReference(iso,year) {
  if (!(iso==="NLD" && year===2024) && (year!==2025 || !["CZE","NLD","NOR","SWE"].includes(iso))) return null;
  const key=iso+":"+year;
  if (!references.has(key)) {
    const url="/public-data/municipal-reference?country="+iso+"&year="+year;
    references.set(key,fetch(url,{signal:AbortSignal.timeout(5500)}).then(r=>r.ok?r.json():null).then(d=>{
      if (d?.country!==iso || d.year!==year || !d.people || !d.date?.startsWith(year+"-")) throw Error("No edition");
      return {...d,url};
    }).catch(()=>{ references.delete(key); return null; }));
  }
  return references.get(key);
}

// Only use a published figure to fill a gap on the exact country, year and
// national ID. Retain the source separately. Never reuse 2025 in a plan year.
export function withPopulation(data,reference) {
  if (!reference || data?.country?.code!==reference.country) return data;
  return {...data,entities:data.entities.map(row=>{
    const year = row.latest?.year ?? row.year ?? Math.max(...(row.years || data.defaults?.years || []));
    const n=reference.people[row.code];
    if (year!==reference.year || population(row.population) || !population(n)) return row;
    return {...row,population:n,populationSource:reference.date};
  })};
}

export const accountCountries = ["DNK","POL","SWE","UKR"];
export const accountPath = country => "/public-data/municipal-accounts?country="+country;
export function annualDirectory(shard,data) {
  const iso = shard.country.code;
  const currency = shard.defaults?.currency || shard.country.currency;
  if (!accountCountries.includes(iso) || data?.country !== iso || data.currency !== currency ||
      data.stage !== "actual" || data.period !== "FY" || data.year !== 2025 ||
      !Array.isArray(data.entities) || !data.entities.length) throw Error("Incompatible accounts");
  const values = new Map(data.entities.map(row=>[row.code,row]));
  if (values.size !== data.entities.length) throw Error("Duplicate accounts");
  const entities = shard.entities.map(row=>{
    const v = values.get(row.code);
    const expenditure = v?.expenditure ?? null;
    const revenue = ["POL","DNK"].includes(iso) ? v?.revenue ?? null : null;
    const balance = finite(revenue) && finite(expenditure) ? Math.round((revenue-expenditure)*100)/100 : null;
    return {...row,year:2025,period:"FY",stage:"actual",scope:data.scope,expenditure,revenue,balance};
  });
  return {...shard,entities,annual:true};
}
export function accountLabel(iso,lang) {
  const labels = {
    DNK:["REGK100, bez financování","REGK100, excluding financing"],
    POL:["Rb-27S a Rb-28S, bez financování","Rb-27S and Rb-28S, excluding financing"],
    SWE:["Provozní náklady · SCB 887","Operating costs · SCB 887"],
    UKR:["Potraviny v předškolním vzdělávání · 0910 / 2230","Preschool food · 0910 / 2230"],
  };
  return labels[iso][lang==="cs"?0:1];
}

export function comparisonSet(profile, directory) {
  const {country, currency, year, basis} = profile;
  const code = String(profile.code ?? "");
  const own = {...headlineValues(country, profile), code, population: population(profile.population) ? profile.population : null};
  const empty = {own, others: [], matched: false};
  if (!directory || directory.country?.code !== country || !Array.isArray(directory.entities)
      || !Number.isInteger(year) || !currency || !code) return empty;
  const defaults = directory.defaults || {};
  const records = new Map();
  for (const row of directory.entities) {
    const years = row.years ?? defaults.years;
    if (!row.code || (row.year == null && (!Array.isArray(years) || !years.length)) ||
        Number(row.year ?? Math.max(...years)) !== year ||
        (row.country ?? country) !== country ||
        (row.currency ?? defaults.currency ?? directory.country.currency) !== currency ||
        !headings.some(key => finite(row[key]))) continue;
    const id = String(row.code);
    // A duplicated national id is ambiguous, including when it is the subject.
    records.set(id, records.has(id) ? null : {...headlineValues(country, row), code: id, population: population(row.population) ? row.population : null});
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
  if (!own.population) {
    own.population = anchor.population;
    own.populationSource = anchor.populationSource;
  }
  records.delete(code);
  const others = [...records.values()].filter(row => row &&
    (row.stage ?? directoryStage) === directoryStage && row.scope === anchor.scope &&
    (country !== "NOR" || (row.code === "2111") === (code === "2111")) &&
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

// Shared by the profile and full comparison. Nearest is a different,
// explicitly named cohort, never an expansion of the displayed interval.
export function preferredRule(set) {
  const hasPopulation = population(set.own.population);
  if (hasPopulation && cohort(set,"population").length >= minimum) return "population";
  if (hasPopulation && cohort(set,"population",true).length >= minimum) return "nearest";
  if (positive(set.own.expenditure)) {
    if (cohort(set,"expenditure").length >= minimum) return "expenditure";
    if (cohort(set,"expenditure",true).length >= minimum) return "nearestSpend";
  }
  return hasPopulation ? "population" : "expenditure";
}

export function selectPeers(set, rule) {
  const by = rule === "nearest" ? "population" : rule === "nearestSpend" ? "expenditure" : rule;
  return cohort(set, by, by !== rule);
}

export function measure(row, key, mode) {
  const value = row[key];
  if (!finite(value)) return null;
  if (mode === "resident") return population(row.population) ? value / row.population : null;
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
  if (place && !place.population && row.populationSource && !population(entity.population?.value))
    place.population = row.population;
  if (!place || place.population !== row.population || !positive(place.total) || !finite(row.expenditure) ||
      Math.abs(place.total - row.expenditure) > 0.01 ||
      Math.abs(Object.values(place.groups).reduce((a,b) => a+b, 0) - place.total) > 0.01) return null;
  return {...row, ...place.groups, population: place.population};
}
