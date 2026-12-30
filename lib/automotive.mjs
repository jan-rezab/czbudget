/** Monthly automotive comparisons use one fixed set of importing markets. */
export const REGIONS = ['USA', 'EU27', 'CHN', 'ROW'];
export const SEGMENTS = ['vehicles', 'trucks', 'parts'];
export function monthlySeries(data, { market = 'ALL', metric = 'value', scope = 'external', start, end } = {}) {
  const periods = data.periods.filter(p => (!start || p >= start) && (!end || p <= end));
  const markets = market === 'ALL' ? data.panel : data.panel.filter(code => code === market);
  return SEGMENTS.map(segment => {
    const points = periods.map(period => {
      const relevant = data.rows.filter(r => r.period === period && r.segment === segment && markets.includes(r.market));
      const complete = markets.length > 0 && markets.every(code => relevant.some(r => r.market === code));
      const field = scope === 'all' ? 'values_all' : 'values';
      const values = Object.fromEntries(REGIONS.map(region => [region, complete ? relevant.reduce((sum, r) => sum + r[field][region], 0) : null]));
      const total = complete ? REGIONS.reduce((sum, region) => sum + values[region], 0) : null;
      return { period, total, values };
    });
    const base = points[0]?.values;
    return { segment, points: points.map(p => ({ ...p, displayed: Object.fromEntries(REGIONS.map(region => {
      const value = p.values[region];
      return [region, value == null ? null : metric === 'share' ? (p.total > 0 ? value / p.total * 100 : null) : metric === 'index' ? (base?.[region] > 0 ? value / base[region] * 100 : null) : value / 1e9];
    })) })) };
  });
}
export function monthLabel(period, lang = 'en') {
  return new Intl.DateTimeFormat(lang === 'cs' ? 'cs-CZ' : 'en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${period.slice(0,4)}-${period.slice(4,6)}-01T00:00:00Z`));
}

/** Importer-reported routes, at a single monthly grain; no World totals. */
export function tradeRoutes(data, { segment = 'vehicles', period, market = 'ALL', geography = 'regions', origin = 'ALL', scope = 'external' } = {}) {
  const origins = new Map((data.origins || []).map(o => [o.code, o]));
  const eu27 = new Set(data.eu27 || []);
  const totals = new Map();
  for (const row of data.routes || []) {
    if (row.segment !== segment || row.period !== period || (market !== 'ALL' && row.market !== market)) continue;
    if (scope !== 'all' && origins.get(row.origin)?.region === 'EU27' && eu27.has(row.market)) continue;
    const code = geography === 'regions' ? origins.get(row.origin)?.region : row.origin;
    if (!code || (origin !== 'ALL' && code !== origin)) continue;
    const key = `${code}:${row.market}`;
    const previous = totals.get(key) || { origin:code, market:row.market, value:0 };
    previous.value += row.value;
    totals.set(key, previous);
  }
  return [...totals.values()].filter(r => r.value > 0).sort((a,b) => b.value - a.value || a.origin.localeCompare(b.origin) || a.market.localeCompare(b.market));
}

/** Collapse only the diagram, retaining every route in its table and export. */
export function diagramRoutes(routes, limit = 7) {
  const top = dimension => {
    const sums = new Map();
    for (const r of routes) sums.set(r[dimension], (sums.get(r[dimension]) || 0) + r.value);
    const selected=new Set([...sums].sort((a,b) => b[1]-a[1] || a[0].localeCompare(b[0])).slice(0,limit).map(([code]) => code));
    if(dimension==='origin' && sums.has('UNALLOCATED')) selected.add('UNALLOCATED');
    return selected;
  };
  const origins=top('origin'), markets=top('market'), combined=new Map();
  for (const r of routes) {
    const origin=origins.has(r.origin)?r.origin:'OTHER_ORIGINS', market=markets.has(r.market)?r.market:'OTHER_MARKETS';
    const key=`${origin}:${market}`, value=combined.get(key) || {origin,market,value:0};
    value.value+=r.value;combined.set(key,value);
  }
  return [...combined.values()];
}

/** Countries of origin ranked for one month; unallocated origin is never ranked as a country. */
export function rankOrigins(data, { segment = 'vehicles', period, market = 'ALL', scope = 'external', limit = 7 } = {}) {
  const sums = new Map();
  let total = 0;
  for (const route of tradeRoutes(data, { segment, period, market, scope, geography: 'countries' })) {
    sums.set(route.origin, (sums.get(route.origin) || 0) + route.value);
    total += route.value;
  }
  const share = value => total > 0 ? value / total * 100 : null;
  const unallocated = sums.get('UNALLOCATED') || 0;
  sums.delete('UNALLOCATED');
  const ranked = [...sums].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([origin, value]) => ({ origin, value, share: share(value) }));
  const top = ranked.slice(0, limit), rest = ranked.slice(limit).reduce((sum, row) => sum + row.value, 0);
  return { total, top, countries: ranked.length, other: { value: rest, share: share(rest) }, unallocated: { value: unallocated, share: share(unallocated) } };
}

/** The same origins in every month. An incomplete market panel stays missing, never zero. */
export function originSeries(data, { segment = 'vehicles', market = 'ALL', scope = 'external', metric = 'share', start, end, origins = [] } = {}) {
  const reported = monthlySeries(data, { market, scope, start, end }).find(series => series.segment === segment);
  const points = reported.points.map(({ period, total: complete }) => {
    const values = Object.fromEntries(origins.map(origin => [origin, complete == null ? null : 0]));
    let total = complete == null ? null : 0;
    if (complete != null) for (const route of tradeRoutes(data, { segment, period, market, scope, geography: 'countries' })) {
      total += route.value;
      if (origins.includes(route.origin)) values[route.origin] += route.value;
    }
    return { period, total, values };
  });
  const base = points[0]?.values;
  return points.map(point => ({ ...point, displayed: Object.fromEntries(origins.map(origin => {
    const value = point.values[origin];
    return [origin, value == null ? null : metric === 'share' ? (point.total > 0 ? value / point.total * 100 : null) : metric === 'index' ? (base?.[origin] > 0 ? value / base[origin] * 100 : null) : value / 1e9];
  })) }));
}

/** Largest named supplier of each importing market, with the share whose origin was not stated. */
export function marketSuppliers(data, { segment = 'vehicles', period, scope = 'external' } = {}) {
  return data.panel.map(market => {
    const ranked = rankOrigins(data, { segment, period, market, scope, limit: 1 });
    return { market, total: ranked.total, supplier: ranked.top[0] || null, unallocatedShare: ranked.unallocated.share };
  }).sort((a, b) => b.total - a.total || a.market.localeCompare(b.market));
}
