/* Dataset adapter for the explorer. Financial semantics stay outside PSDPlot. */
(function (root) {
  'use strict';
  const metrics = Object.freeze({
    expenditure_pct_gdp: { title: 'Government spending', indicator: 'GGX_NGDP', description: 'Total general government expenditure, including interest, as a share of GDP.' },
    revenue_pct_gdp: { title: 'Government revenue', indicator: 'GGR_NGDP', description: 'Total general government revenue as a share of GDP.' },
    balance_pct_gdp: { title: 'Budget balance', indicator: 'GGXCNL_NGDP', description: 'General government net lending (+) or borrowing (−) as a share of GDP.' },
    gross_debt_pct_gdp: { title: 'Government debt', indicator: 'GGXWDG_NGDP', description: 'General government gross debt, a stock measured as a share of annual GDP.' },
  });
  const defaults = { metric: 'expenditure_pct_gdp', countries: ['CZE', 'DEU', 'GBR', 'USA'], mode: 'level', view: 'line', scale: 'fit' };
  const metricsFor = dataset => dataset.kind === 'trade' ? dataset.metrics : metrics;
  const finite = value => typeof value === 'number' && Number.isFinite(value);
  function normalize(input, dataset) {
    const available = new Set(dataset.countries.map(country => country.country_code));
    const requested = Array.isArray(input.countries) ? input.countries : String(input.countries || defaults.countries).split(',');
    const countries = [...new Set(requested.filter(code => available.has(code)))].slice(0, 4);
    const clamp = value => Math.max(dataset.period.start_year, Math.min(dataset.period.end_year, Number.isInteger(Number(value)) ? Number(value) : dataset.period.end_year));
    const start = clamp(input.start ?? dataset.period.start_year);
    const end = Math.max(start, clamp(input.end ?? dataset.period.end_year));
    const availableMetrics = metricsFor(dataset);
    return { metric: Object.hasOwn(availableMetrics, input.metric) ? input.metric : Object.keys(availableMetrics)[0], countries: countries.length ? countries : dataset.countries.slice(0, 1).map(c => c.country_code), start, end, year: Math.max(start, Math.min(end, clamp(input.year ?? end))), mode: input.mode === 'change' ? 'change' : 'level', view: ['line', 'bar', 'table'].includes(input.view) ? input.view : 'line', scale: input.scale === 'zero' ? 'zero' : 'fit' };
  }
  function observation(dataset, code, metric, year) {
    const series = dataset.series.find(row => row.country_code === code)?.metrics[metric];
    const point = series?.values.find(row => row.year === year);
    if (dataset.kind === 'trade') return point?.status === 'loaded' && finite(point.value) ? point.value : null;
    // Values the IMF has not closed are shown and named by openYears(). An extract without
    // a status per value cannot name them, so there the series ends at its actual year.
    if (point?.status) return finite(point.value) ? point.value : null;
    return series && finite(series.latest_actual_year) && year <= series.latest_actual_year && finite(point?.value) ? point.value : null;
  }
  /** Visible years that are not final, per country and status: [{ label, status, from, to }]. */
  function openYears(dataset, input) {
    if (dataset.kind === 'trade') return [];
    const state = normalize(input, dataset);
    const inView = year => state.view === 'bar' ? year === state.year : year >= state.start && year <= state.end;
    return state.countries.flatMap(code => {
      const values = dataset.series.find(row => row.country_code === code)?.metrics[state.metric]?.values || [];
      return ['estimate', 'unresolved'].map(status => {
        const years = values.filter(row => row.status === status && finite(row.value) && inView(row.year)).map(row => row.year);
        return years.length ? { label: dataset.countries.find(c => c.country_code === code).name_en, status, from: Math.min(...years), to: Math.max(...years) } : null;
      }).filter(Boolean);
    });
  }
  function build(dataset, input) {
    const state = normalize(input, dataset);
    const fields = state.countries.map((code, index) => ({ key: code, label: dataset.countries.find(c => c.country_code === code).name_en, color: ['#a8b63f', '#171918', '#8b8d83', '#171918'][index], dash: ['', '', '', '8 5'][index] }));
    const contextRows = Array.from({ length: dataset.period.end_year - dataset.period.start_year + 1 }, (_, i) => {
      const year = dataset.period.start_year + i;
      return Object.fromEntries([['year', year], ...fields.map(field => {
        const value = observation(dataset, field.key, state.metric, year);
        const base = observation(dataset, field.key, state.metric, state.start);
        return [field.key, state.mode === 'change' ? (value === null || base === null ? null : Number((value - base).toFixed(6))) : value];
      })]);
    });
    const rows = contextRows.filter(row => row.year >= state.start && row.year <= state.end);
    const snapshot = fields.map(field => {
      const value = observation(dataset, field.key, state.metric, state.year);
      const base = observation(dataset, field.key, state.metric, state.start);
      return { ...field, value, base, change: value === null || base === null ? null : Number((value - base).toFixed(6)), plotted: rows.find(row => row.year === state.year)[field.key] };
    }).sort((a, b) => (b.plotted ?? -Infinity) - (a.plotted ?? -Infinity));
    const unit = dataset.kind === 'trade' ? (state.mode === 'change' ? 'Change in current USD' : 'Current USD') : (state.mode === 'change' ? 'Percentage-point change' : '% of GDP');
    return { state, fields, rows, contextRows, snapshot, unit };
  }
  const api = Object.freeze({ metrics, metricsFor, defaults, normalize, observation, openYears, build });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PSDExplorerModel = api;
})(typeof window === 'undefined' ? globalThis : window);
