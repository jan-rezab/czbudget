// Synthetic fixture only. These values must never be published as observations.
const month = (from, to) => { const out = []; for (let n = from[0] * 12 + from[1] - 1; n <= to[0] * 12 + to[1] - 1; n++) out.push(`${Math.floor(n / 12)}-${String(n % 12 + 1).padStart(2, '0')}`); return out; };
const divisions = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33].map(n => `C${n}`).concat('B05', 'D35');
const LAST = 6.2;
function series(country, channel, periods, shift) {
  const national = channel === 'national';
  const one = (code, level, name, value, extra = {}) => ({
    id: `${country}-${channel}-${code}-${extra.measure || 'yoy'}`, industry_code: code, label_cs: name, label_en: name, channel, publisher: national ? 'Czech Statistical Office' : 'Eurostat',
    dataset: national ? 'SYNTHETIC-N' : 'sts_inpr_m', frequency: 'M', measure: 'yoy_pct', adjustment: 'CA', base_period: null, is_total: level === 'total', level,
    source_url: 'https://example.org/synthetic', retrieved_at: '2026-12-01', points: periods.map((period, i) => ({ period, value: value(i, period), status: 'unknown', derived: false, ...(!national && period > '2026-07' ? {} : { retrieved_at: '2026-09-07' }) })), ...extra,
  });
  const wave = i => Number((3 * Math.sin(i / 5) + shift).toFixed(1));
  return [
    one('B-D', 'total', 'Total industry', (i, p) => p === '2026-09' ? LAST + shift : wave(i)),
    ...divisions.map((code, d) => one(code, 'division', code === 'C29' ? 'Motor vehicles' : `Synthetic industry ${code}`, (i, p) => p === periods.at(-1) ? 17 - d * 1.05 : wave(i + d))),
    one('B-D', 'total', 'Total industry', i => 100 + wave(i), { measure: 'index', base_period: '2021' }),
  ];
}
const eurostat = month([2010, 1], [2026, 9]).filter(period => period !== '2026-07');
const names = { CZE: ['Česko', 'Czechia'], GBR: ['Spojené království', 'United Kingdom'], EU27_2020: ['Evropská unie (27 zemí)', 'European Union (27 countries)'] };
export const catalog = {
  generated_at: '2026-12-01T00:00:00Z', counts: { monthly_countries: 3, observations: 1234 },
  countries: Object.entries(names).map(([code, [name_cs, name_en]]) => ({ code, name_cs, name_en, type: code === 'EU27_2020' ? 'aggregate' : 'country', file: `/data/industry/${code}.json` })),
};
export function country(code) {
  const [name_cs, name_en] = names[code];
  const own = code === 'GBR'
    ? [...series(code, 'eurostat', month([2010, 1], [2020, 10]), 0), ...series(code, 'national', month([2026, 1], [2026, 6]), 0)]
    : code === 'CZE' ? [...series(code, 'eurostat', eurostat, 0), ...series(code, 'national', month([2001, 2], [2026, 7]), 0)] : series(code, 'eurostat', eurostat, -7);
  return { code, name_cs, name_en, series: own };
}
export async function serveIndustry(page) {
  await page.route('**/data/industry/*.json', route => {
    const code = new URL(route.request().url()).pathname.split('/').at(-1).replace('.json', '');
    return code === 'index' ? route.fulfill({ json: catalog }) : names[code] ? route.fulfill({ json: country(code) }) : route.fulfill({ status: 404, body: '' });
  });
}
