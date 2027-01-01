// Synthetic fixture only. These values must never be published as observations.
export function fixture() {
  const years = Array.from({ length: 76 }, (_, i) => 1950 + i);
  const grid = years.map((year, i) => year === 2006 ? [year, 1, 9, 30] : [year, 5 + i % 6, 20, 15 - i % 6]);
  let sum = 0;
  const panel = years.map((year, i) => {
    const average = year === 2006 ? 0.5 : -2 - (i % 3) / 2; sum -= average;
    return [year, 40, grid[i][1] + grid[i][2], average, average + 0.2, Number(sum.toFixed(2)), Number((sum * 0.9).toFixed(2)), Number((-sum / (i + 1)).toFixed(3))];
  });
  const eras = ['1800-1849', '1850-1913', 'ww1', '1919-1938', 'ww2', '1946-1973', '1974-1999', '2000-2025'].map((key, i) => [key, 4 + i, 100 + i, 70, -1, -2]);
  const codes = ['CZE', 'ITA', 'IND', 'GRC', 'PAK', 'PRT', 'BEL', 'IRL', 'TUR', 'ZAF', 'JPN', 'GBR', 'USA', 'ESP', 'FRA', 'CAN', 'DEU', 'AUS', 'CHE'];
  const flow = { countries: 3, deficit: 2, other: 1 };
  const period = (from, to, share) => ({ from, to, share, n: 100, countries: 33 });
  return {
    contract: 'government-deficits.v2', excluded: [{ code: 'USA', before: 1960, from: 1950, to: 1959, budgets: 10 }], unit: 'percent_of_gdp', release_id: 'synthetic-20261227', generated_at: '2026-12-27T00:00:00Z', years: [1950, 2025], grid,
    panel_columns: ['year', 'budgets', 'deficits', 'average', 'median', 'accumulated', 'accumulated_median', 'running_average'], panel, eras,
    decades: [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020].map(start => [start, -2, -1.8, 75, start - 1940]),
    countries: Object.fromEntries(codes.map((code, i) => [code, [`Synthetic ${code}`, code === 'CZE' ? 1995 : code === 'USA' ? 1960 : 1950, Array.from({ length: code === 'CZE' ? 31 : code === 'USA' ? 66 : 76 }, (_, n) => n % 4 ? -2 - i / 10 : 1)]])),
    accumulation: codes.map((code, i) => ({ code, simple: 200 - i * 5, average: -3, today: 90 - i, deficits: 50, years: 55, debt_1969: 30, debt_2024: 80 })),
    stock_flow: { all: flow, advanced: flow, other: flow },
    cycle: [['contraction', 90], ['weaker', 80], ['stronger', 70]].map(([phase, share]) => ({ phase, share, n: 100, median: -2 })),
    growth_by_debt: { bins: ['0-30', '30-60', '60-90', '90+'], same_year: [1, 0.1, -0.5, -1], next_five_years: [0.3, 0, -0.2, -0.1] },
    debt_response: [[1950, 1984], [1985, 2007], [2008, 2024]].map(([from, to]) => ({ from, to, per_10_points: 0.1, low: -0.1, high: 0.3 })),
    interest_below_growth: [period(1961, 1979, 90), period(1980, 1999, 40), period(2000, 2019, 55), period(2020, 2024, 75)],
    interest_below_growth_advanced: [period(1961, 1979, 90), period(1980, 1999, 40), period(2000, 2019, 55), period(2020, 2024, 75)],
  };
}
