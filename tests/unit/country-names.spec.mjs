import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = file => readFileSync(path.join(root, file), 'utf8');
const context = { window: {} };
vm.runInNewContext(read('country-names.js'), context);
const names = context.window.PSDCountryNames;
const benchmark = JSON.parse(read('lib/data/sovereign-benchmark.v1.json'));

test('the name authority and the tracked datasets agree', () => {
  assert.equal(Object.keys(names.countries).length, 195);
  for (const [code, cs, en] of [['TUR', 'Turecko', 'Türkiye'], ['SWZ', 'Eswatini', 'Eswatini'], ['MKD', 'Severní Makedonie', 'North Macedonia'], ['CPV', 'Kapverdy', 'Cabo Verde']]) {
    assert.equal(names.name(code, 'cs'), cs);
    assert.equal(names.name(code, 'en'), en);
  }
  const lists = {
    'lib/data/sovereign-benchmark.v1.json': data => data.countries.map(item => [item.country_code, item.name_cs, item.name_en]),
    'data/country-parity.v1.json': data => data.countries.map(item => [item.country_code, item.name_cs, item.name_en]),
    'data/data-freshness.v1.json': data => data.countries.map(item => [item.code, item.name_cs, item.name_en]),
    'data/global-budget-transparency.v1.json': data => data.countries.map(item => [item.iso3, item.name_cs, item.name_en]),
  };
  for (const [file, pick] of Object.entries(lists)) for (const [code, cs, en] of pick(JSON.parse(read(file)))) {
    assert.equal(cs, names.name(code, 'cs'), `${file} ${code}`);
    assert.equal(en, names.name(code, 'en'), `${file} ${code}`);
  }
});

test('former names still find the country and are never displayed', () => {
  for (const [query, code] of [['Turkey', 'TUR'], ['turkiye', 'TUR'], ['Swaziland', 'SWZ'], ['Macedonia', 'MKD'], ['Cape Verde', 'CPV'], ['Ivory Coast', 'CIV'], ['Burma', 'MMR'], ['Czech Republic', 'CZE'], ['Svazijsko', 'SWZ'], ['uk', 'GBR']]) {
    assert.ok(names.isExactly(code, query), query);
    assert.ok(names.matches(code, query), query);
  }
  assert.ok(!names.isExactly('TUR', ''));
  // A dataset published before the rename is corrected when it is loaded.
  const [country] = names.apply([{ country_code: 'TUR', name_cs: 'Turecko', name_en: 'Turkey', fiscal_architecture: { national_budget_label_en: 'National budget — Turkey' } }]);
  assert.equal(country.name_en, 'Türkiye');
  assert.equal(country.fiscal_architecture.national_budget_label_en, 'National budget — Türkiye');
});

test('every IMF "LCU" series with data shows an ISO currency code, except the documented one', () => {
  const withData = new Set(benchmark.series.filter(item => Object.values(item.metrics).some(metric => metric.values.some(point => point.value !== null))).map(item => item.country_code));
  const missing = benchmark.countries.filter(item => item.currency_code === 'LCU' && withData.has(item.country_code) && !names.currency(item.country_code)).map(item => item.country_code);
  assert.deepEqual(missing, ['SLE']);
  assert.equal(names.currency('LBY'), 'LYD');
  for (const country of benchmark.countries) {
    const code = names.currency(country.country_code);
    if (!code) continue;
    assert.equal(country.currency_code, 'LCU', `${country.country_code} already carries a code`);
    assert.ok(Intl.supportedValuesOf('currency').includes(code), code);
  }
});

test('every page asks for the same version of the shared country files', () => {
  const files = execFileSync('git', ['ls-files', '--', '*.html', '*.js'], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\n').filter(Boolean);
  const versions = {};
  for (const file of files) {
    let source;
    try { source = read(file); } catch { continue; }
    for (const [, asset, version] of source.matchAll(/(country-names\.js|oecd-charts\.js|oecd-overlay\.js|homepage-v2\.js|compare-contract\.js|coverage-map\.js|data-freshness\.js)\?v=([\w-]+)/g)) (versions[asset] ||= new Set()).add(version);
  }
  for (const [asset, found] of Object.entries(versions)) assert.equal(found.size, 1, `${asset}: ${[...found].join(', ')}`);
});

test('the homepage ranking opens with the 19 G20 countries and keeps the other groups', () => {
  const source = read('homepage-v2.js');
  assert.match(source, /heroPopulation:"g20"/);
  const members = JSON.parse(source.match(/const G20=new Set\((\[[^\]]+\])\)/)[1]);
  assert.equal(new Set(members).size, 19);
  for (const code of members) {
    const series = benchmark.series.find(item => item.country_code === code);
    assert.ok(Number.isFinite(series.metrics.expenditure_pct_gdp.values.find(point => point.year === 2024).value), code);
  }
  assert.match(source, /\[\["g20",t\.heroG20\],\["large",t\.heroLargeCountries\],\["small",t\.heroSmallCountries\],\["all",t\.heroAllCountries\]\]/);
});
