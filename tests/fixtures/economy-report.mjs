// Synthetic values: 17 countries whose balance falls in 2009 and 2020, one series that ends early.
const codes = ['CZE', 'DEU', 'DNK', 'FRA', 'GBR', 'POL', 'SWE', 'CHE', 'UKR', 'USA', 'BRA', 'ESP', 'JPN', 'NLD', 'NOR', 'FIN', 'GRC'];
const names = { CZE: ['Česko', 'Czechia'], DEU: ['Německo', 'Germany'], GRC: ['Řecko', 'Greece'] };
const years = Array.from({ length: 30 }, (_, i) => String(1996 + i));
const row = (country_code, indicator_code, unit, values, extra = {}) => ({ country_code, indicator_code, source_key: indicator_code, source_id: 'imf_weo', frequency: 'A', unit, seasonal_adjustment: null, transformation: null, source_url: 'https://example.org/source', source_vintage: 'April 2026', values: values.map(([period, value]) => [period, value, 'A']), ...extra });

export function fixture({ sound = true } = {}) {
  const annual = (at, base) => years.map(year => [year, at[year] ?? base]);
  const series = codes.flatMap((code, i) => [
    row(code, 'real_gdp_growth_pct', 'pct', annual({ 2009: -4 - i / 10, 2020: -5 - i / 10 }, 2)),
    row(code, 'balance_pct_gdp', 'pct_gdp', annual({ 2009: -3 - i / 10, 2020: !sound && i === 3 ? 1 : -4 - i / 10 }, -1).slice(0, -1)),
    row(code, 'gross_debt_pct_gdp', 'pct_gdp', annual({}, 40)),
    row(code, 'inflation_pct', 'pct', annual({}, 2.5)),
    row(code, 'unemployment_pct', 'pct', annual({}, 3)),
    row(code, 'central_bank_policy_rate', '368: Per cent per year', [['1998-11', 3.3], ['1998-12', 3]], { source_id: 'bis', frequency: 'M' }),
    row(code, 'oecd_kei_b1gq_q', 'GR', [['2026-Q2', 0.2], ['2026-Q3', 0.5]], { source_id: 'oecd_kei', frequency: 'Q', transformation: 'G1', seasonal_adjustment: 'Y' }),
    ...['H', 'N'].map(group => row(code, 'debt_service_ratio', '367: Per cent', [['2025-Q3', 10], ['2025-Q4', 11]], { source_key: `DSR_BORROWERS=${group}`, source_id: 'bis', frequency: 'Q' })),
  ]);
  const label = { real_gdp_growth_pct: ['Růst reálného HDP', 'Real GDP growth'], balance_pct_gdp: ['Saldo', 'General-government balance'], gross_debt_pct_gdp: ['Dluh', 'Gross government debt'], inflation_pct: ['Inflace', 'Inflation'], unemployment_pct: ['Nezaměstnanost', 'Unemployment rate'], central_bank_policy_rate: ['Základní sazba', 'Central-bank policy rate'], oecd_kei_b1gq_q: ['Reálný HDP', 'Real GDP'], debt_service_ratio: ['Dluhová služba', 'Debt-service ratio'] };
  return {
    generated_at: '2026-12-01T00:00:00Z', countries: codes.map(code => ({ code, name_cs: names[code]?.[0] || code, name_en: names[code]?.[1] || code })),
    global_summary: { observation_count: 1000000, country_count: 217, source_counts: { world_bank: 1, oecd_kei: 1, bis: 1, imf_weo: 1 } },
    definitions: Object.entries(label).map(([indicator_code, [label_cs, label_en]]) => ({ indicator_code, source_id: series.find(item => item.indicator_code === indicator_code).source_id, topic: 'macro', label_cs, label_en })),
    coverage: series.map(item => ({ country_code: item.country_code, indicator_code: item.indicator_code, source_id: item.source_id, frequency: item.frequency, first_period: item.values[0][0], last_period: item.values.at(-1)[0], observation_count: item.values.length })),
    series,
  };
}

// The published IMF benchmark: income and spending per year with the source's status. In 2020 income falls
// in every country but the first, whose income per person stays put; spending rises everywhere.
export function benchmark({ sound = true } = {}) {
  const span = Array.from({ length: 21 }, (_, i) => 2005 + i);
  const metric = (value, status = () => 'actual') => ({ values: span.map(year => ({ year, value: value(year), status: status(year) })) });
  return {
    source: { publication_date: '2026-10-13T02:00:00Z' },
    series: codes.map((country_code, i) => {
      const income = year => year === 2009 || (year === 2020 && i) ? 38 : 40;
      const spending = year => year === 2020 ? (!sound && i === 3 ? 30 : 46) : year === 2009 ? 44 : 41;
      return { country_code, metrics: {
        real_gdp_growth_pct: metric(year => year === 2009 ? (country_code === 'POL' ? 2.6 : -4) : year === 2020 ? -5 : 2),
        revenue_pct_gdp: metric(income), expenditure_pct_gdp: metric(spending), balance_pct_gdp: metric(year => income(year) - spending(year), year => country_code === 'JPN' && year === 2025 ? 'estimate' : 'actual'),
        gdp_per_capita_local: metric(() => 500000), gross_debt_pct_gdp: metric(() => 40), inflation_pct: metric(() => 2.5), unemployment_pct: metric(() => 3),
      } };
    }),
  };
}
