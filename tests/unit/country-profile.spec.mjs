import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const model = createRequire(import.meta.url)('../../lib/country-profile-model.js');
const json = file => JSON.parse(readFileSync(path.join(root, file), 'utf8'));
const parity = json('data/country-parity.v1.json').countries;
const benchmark = json('lib/data/sovereign-benchmark.v1.json');
const entry = code => parity.find(country => country.country_code === code);
const availability = code => model.availability(benchmark.countries.find(country => country.country_code === code), benchmark.series.find(country => country.country_code === code));
// The v2 payloads live only in the published data layer; the v1 files here have the same shape.
const load = async url => json(url.replace(/^\/data\/countries\/profiles\/(.+)\.v2\.json$/, '/data/$1.v1.json').slice(1));

// A thin country as a later data release may leave it: more modules, same tier.
const grown = (modules) => {
  const country = structuredClone(entry('HUN'));
  for (const [key, value] of Object.entries(modules)) country.modules[key] = { status: 'loaded', ...value };
  return country;
};

test('full profiles keep every section and never get the short note', () => {
  const full = parity.filter(country => country.profile_tier === 'full');
  assert.ok(full.length >= 17);
  for (const country of full) {
    const view = model.layout({ parity: country, sovereign: availability(country.country_code) });
    assert.equal(view.kind, 'full', country.country_code);
    assert.deepEqual(view.hidden, [], country.country_code);
  }
});

test('a country with only the IMF series keeps trends, macro context and sources', () => {
  const view = model.layout({ parity: entry('HUN'), sovereign: availability('HUN') });
  assert.equal(view.kind, 'basic');
  for (const id of ['trend', 'macro', 'sources', 'oecd-benchmark']) assert.ok(!view.hidden.includes(id), id);
  for (const id of ['scope', 'cash-in', 'spending', 'budget-map', 'public-entities', 'healthcare', 'social-system', 'demography', 'transportation', 'specifics', 'data-parity']) assert.ok(view.hidden.includes(id), id);
  const rail = model.railHTML(view, ['trend', 'macro', 'spending', 'sources'], 'en');
  assert.deepEqual([...rail.matchAll(/href="([^"]+)"/g)].map(match => match[1]), ['#top', '#trend', '#macro', '#sources']);
  assert.equal(model.note(view, availability('HUN'), 'en'), 'We have IMF figures for this country from 2005 to 2024: revenue, spending, balance, debt and the main economic indicators. We do not have the national budget, spending by purpose, municipal budgets or accounts of public entities yet.');
});

test('the note names a metric the IMF does not publish instead of claiming it', () => {
  const note = model.note(model.layout({ parity: entry('LBY'), sovereign: availability('LBY') }), availability('LBY'), 'en');
  assert.match(note, /revenue, spending, balance and the main economic indicators\. We do not have debt, the national budget/);
});

test('countries without any loaded module get the no-data page', () => {
  const empty = parity.filter(country => !Object.values(country.modules).some(module => module.status === 'loaded'));
  assert.ok(empty.length > 0);
  for (const country of empty) {
    const sovereign = availability(country.country_code), view = model.layout({ parity: country, sovereign });
    assert.equal(view.kind, 'none', country.country_code);
    assert.ok(view.hidden.includes('sources') && view.hidden.includes('trend'));
    assert.equal(model.railHTML(view, ['trend', 'sources'], 'cs'), '');
    assert.deepEqual(sovereign.metrics, [], `${country.country_code} must not reach a ranking`);
  }
});

test('a country grows by itself when more modules arrive', async () => {
  const country = grown({ revenue: {}, demography: { detail_row_count: 100 }, functional_spending: { function_count: 3 }, health: {} });
  const sovereign = availability('HUN');
  const waiting = model.layout({ parity: country, sovereign });
  assert.ok(waiting.hidden.includes('cash-in'), 'a section waits until its values are confirmed');
  const payload = { countries: { HUN: { consolidated: { year: 2024, revenue_pct_gdp: 42 }, tax_detail: { vat: 22 }, categories: { health: [{ year: 2024, pct_gdp: 5 }], social: [{ year: 2024, pct_gdp: null }], transport: [{ year: 2024, pct_gdp: 0 }] }, years: [{ year: 2025, total: 9500000 }], health_gdp_pct: 7 } } };
  const view = model.layout({ parity: country, sovereign, data: await model.inspect(country, async () => payload) });
  for (const id of ['cash-in', 'tax-detail', 'healthcare', 'healthcare-system', 'demography', 'transportation']) assert.ok(!view.hidden.includes(id), id);
  assert.ok(view.hidden.includes('social-system'), 'a function whose values are all null stays hidden');
  assert.ok(view.hidden.includes('spending'));
  assert.match(model.note(view, sovereign, 'en'), /We also have revenue by type, spending by purpose, health financing and population projections\./);
  assert.match(model.note(view, sovereign, 'en'), /We do not have the national budget, municipal budgets or accounts of public entities yet\./);
});

test('a module marked loaded whose values are all null is empty', async () => {
  const country = grown({ revenue: {}, public_entities: { entity_count: 0 } });
  const data = await model.inspect(country, async () => ({ countries: { HUN: { consolidated: { year: 2024, revenue_pct_gdp: null }, layers: {}, tax_detail: null } } }));
  assert.deepEqual(data, { 'cash-in': 'empty', 'tax-detail': 'empty' });
  const view = model.layout({ parity: country, sovereign: availability('HUN'), data });
  assert.ok(view.hidden.includes('cash-in') && view.hidden.includes('public-entities'));
  assert.deepEqual(view.have, []);
  assert.ok(view.missing.includes('public_entities'));
  // The same rule applies to the IMF series itself.
  const cuba = structuredClone(entry('CUB'));
  cuba.modules.sovereign.status = 'loaded';
  assert.equal(model.layout({ parity: cuba, sovereign: availability('CUB') }).kind, 'none');
});

test('a failed request reads differently from data we do not have', async () => {
  const sovereign = availability('HUN');
  const statuses = model.layout({ failed: true, sovereign });
  assert.equal(statuses.kind, 'basic');
  assert.match(model.note(statuses, sovereign, 'en'), /could not check/);
  assert.doesNotMatch(model.note(statuses, sovereign, 'en'), /do not have/);
  const country = grown({ health: {} });
  const view = model.layout({ parity: country, sovereign, data: await model.inspect(country, async () => { throw new Error('503'); }) });
  assert.match(model.note(view, sovereign, 'en'), /Could not be loaded: Health system, Hospitals\./);
  assert.match(model.noteHTML(view, sovereign, 'HUN', 'cs'), /data-country-retry/);
});

test('payload inspection recognises the published shape of every full profile', async () => {
  for (const country of parity.filter(item => item.profile_tier === 'full')) {
    const data = await model.inspect(country, load);
    assert.equal(data['cash-in'], 'values', country.country_code);
    assert.ok(!('demography' in data), 'the largest payload is not downloaded to decide the layout');
    assert.ok(!Object.values(data).includes('failed'), country.country_code);
  }
});

test('Eurostat spending by function is not announced as a national budget', async () => {
  const country = grown({ administrative_spending: {} });
  const layout = async scope => model.layout({ parity: country, sovereign: { ...availability('HUN'), mapped: false },
    data: await model.inspect(country, async () => ({ countries: [{ code: 'HUN', scope_en: scope, rows: [{ amounts: { current: 5 } }] }] })) });
  const cofog = await layout('General government, COFOG, Eurostat'), national = await layout('Central government budget law');
  assert.ok(!cofog.hidden.includes('spending') && cofog.missing.includes('administrative_spending'));
  assert.ok(cofog.hidden.includes('scope') && cofog.hidden.includes('specifics'), 'nobody has mapped the budget law');
  assert.ok(national.have.includes('administrative_spending') && !national.missing.includes('administrative_spending'));
});

test('a country with projections and no IMF series says so and shows no fiscal header', () => {
  const country = structuredClone(entry('CUB'));
  country.modules.demography = { status: 'loaded', detail_row_count: 7777 };
  const sovereign = availability('CUB'), view = model.layout({ parity: country, sovereign });
  assert.equal(view.kind, 'basic');
  assert.equal(view.fiscal, false);
  assert.ok(!view.hidden.includes('demography') && view.hidden.includes('sources'));
  assert.match(model.note(view, sovereign, 'en'), /no public finance data .* We only have population projections\./);
  assert.match(model.note(view, sovereign, 'cs'), /Máme jen populační projekci\./);
});
