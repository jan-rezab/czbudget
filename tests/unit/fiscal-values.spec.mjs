import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import fiscal from '../../lib/fiscal-values.js';

const data = { period: { start_year: 2005, end_year: 2025 }, source: { dataset: 'World Economic Outlook, October 2026' } };

test('each IMF status has its own plain wording and no page gets a raw status word', () => {
  assert.equal(fiscal.note('estimate', 'en'), 'estimate');
  assert.equal(fiscal.note('estimate', 'cs'), 'odhad');
  assert.equal(fiscal.note('unresolved', 'en'), 'IMF does not say whether this is final');
  assert.equal(fiscal.note('unresolved', 'cs'), 'MMF neuvádí, zda jde o konečný údaj');
  for (const status of ['actual', 'not_available', null, undefined, 'toString', 'something_new']) assert.equal(fiscal.note(status, 'en'), '', String(status));
  for (const lang of ['cs', 'en']) assert.doesNotMatch(fiscal.note('unresolved', lang), /estimate|odhad|unresolved|actual|skutečn/);
});

test('lists mark each open value once and explain only the marks they use', () => {
  const mixed = fiscal.legend(['actual', 'estimate', 'unresolved', null], 'en');
  assert.deepEqual(['actual', 'estimate', 'unresolved', null].map(mixed.mark), ['', 'e', '*', '']);
  assert.equal(mixed.text, 'e = IMF estimate · * = IMF does not say whether this is final');
  assert.equal(fiscal.legend(['actual', 'estimate'], 'cs').text, 'e = odhad MMF');
  assert.equal(fiscal.legend(['actual', 'actual'], 'en').text, '');
  const all = fiscal.legend(['unresolved', 'unresolved', 'not_available'], 'cs');
  assert.equal(all.mark('unresolved'), '');
  assert.equal(all.text, 'MMF neuvádí, zda jde o konečné údaje');
  assert.equal(fiscal.legend(['actual', 'unresolved'], 'en').mark('unresolved'), '*', 'a mixed list cannot claim it for every value');
});

test('years and edition come from the file', () => {
  assert.equal(fiscal.latestYear(data), 2025);
  assert.equal(fiscal.years(data).length, 21);
  assert.deepEqual([fiscal.years(data)[0], fiscal.years(data).at(-1)], [2005, 2025]);
  assert.equal(fiscal.edition(data, 'en'), 'October 2026');
  assert.equal(fiscal.edition(data, 'cs'), 'říjen 2026');
});

test('euro conversion uses the ECB where it has the year and says when the rate is the IMF one', () => {
  const fx = { values: [{ year: 2024, usd_per_eur: 1.08 }] };
  const full = { series: [{ country_code: 'DEU', metrics: { nominal_gdp_usd_bn: { values: [{ year: 2025, value: 226 }] }, nominal_gdp_local_bn: { values: [{ year: 2025, value: 200 }] } } }] };
  assert.equal(fiscal.usdPerEur(fx, full, 2024), 1.08);
  assert.equal(fiscal.usdPerEur(fx, full, 2025), 1.13);
  assert.equal(fiscal.usdPerEur(fx, null, 2025), 1.12934);
  assert.equal(fiscal.usdPerEur(fx, null, 2026), undefined, 'an unknown rate is never borrowed from another year');
  assert.equal(fiscal.rateSource(fx, [2024], 'en'), 'ECB');
  assert.equal(fiscal.rateSource(fx, [2024, 2025], 'cs'), 'ECB, 2025 MMF');
  assert.equal(fiscal.rateSource(fx, [2025], 'en'), 'IMF');
});

test('every page whose script asks for IMF wording loads the file before that script', () => {
  const root = new URL('../../', import.meta.url), read = file => readFileSync(new URL(file, root), 'utf8');
  for (const [page, script] of [['index.html', 'homepage-v2.js'], ['comparison.html', 'compare-contract.js'], ['country.html', 'country.js'], ['map.html', 'map-view.js'],
    ['chart-explorer.html', 'chart-explorer.js'], ['explore/government-finances/index.html', 'chart-explorer.js'], ['cesky-rozpocet.html', 'app.js'], ['national-budget.html', 'national-budget.js']]) {
    assert.match(read(script), /PSDFiscalValues/, script);
    const html = read(page), own = html.indexOf('lib/fiscal-values.js?v=');
    assert.ok(own > 0 && own < html.search(new RegExp(`src="[^"]*(?<![\\w-])${script.replace('.', '\\.')}`)), page);
  }
});
