import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const views = require('../../lib/municipal-budget-views.js');
const math = require('../../lib/praha-budget-model.js');

test('block unit keeps the tallest tower readable on a 1-2-5 ladder', () => {
  assert.equal(views.blockUnit(42.6e9), 1e9);
  assert.equal(views.blockUnit(5.9e9), 2e8);
  assert.equal(views.blockUnit(28433), 1000);
  assert.equal(views.blockUnit(null), null);
  assert.equal(views.blockUnit(0), null);
});

test('a tower splits spent and unspent blocks and cuts the last block', () => {
  const cells = views.towerCells(4.5e9, 3e9, 1e9);
  assert.equal(cells.length, 5);
  assert.deepEqual(cells.slice(0, 3).map(cell => cell.filled), [1, 1, 1]);
  assert.equal(cells[3].filled, 0);
  assert.equal(cells[4].width, 0.5);
  assert.equal(views.towerCells(2e9, 2.5e9, 1e9).every(cell => cell.filled === 1), true, 'overspending stays solid');
  assert.deepEqual(views.towerCells(1e9, null, 1e9).map(cell => cell.filled), [0], 'missing actual is not drawn as spent');
});

test('service stages join approved, revised and actual by group', () => {
  const rows = [
    ['2212', 'approved', 100], ['2212', 'adjusted', 120], ['2212', 'actual', 90],
    ['3113', 'approved', 50], ['3113', 'adjusted', 60], ['3113', 'actual', 70],
  ].map(([code, stage, amount]) => ({ code, stage, amount, year: 2025, dimension: 'functional', side: 'expenditure' }));
  const stages = views.serviceStages(rows, 2025, math.serviceGroups);
  assert.deepEqual(stages.map(row => [row.id, row.approved, row.revised, row.actual]), [['transport', 100, 120, 90], ['education', 50, 60, 70]]);
});

test('statutory cities and Praha compare with the statutory set; others with the nearest by size', () => {
  const praha = views.selectPeers({ ico: '00064581' }, []);
  assert.equal(praha.rule, 'statutory'); assert.equal(praha.icos.length, 26);
  const brno = views.selectPeers({ ico: '44992785' }, []);
  assert.equal(brno.icos.length, 25); assert.ok(!brno.icos.includes('44992785'));
  const directory = [
    { i: '00000001', p: 1000 }, { i: '00000002', p: 1100 }, { i: '00000003', p: 5000 }, { i: '00000004', p: 900 },
    { i: '44992785', p: 1000 }, { i: '00000005', p: null }, { i: '00000009', p: 1000 },
  ];
  const small = views.selectPeers({ ico: '00000009', population: 1000 }, directory, 3);
  assert.deepEqual(small.icos, ['00000001', '00000002', '00000004']);
});

test('missing services are left out of a distribution, not counted as zero', () => {
  const subject = { population: 10, groups: { health: 100 } };
  const peers = [{ name: 'A', population: 10, groups: { health: 10 } }, { name: 'B', population: 10, groups: {} }, { name: 'C', population: 10, groups: { health: 30 } }];
  const [health] = views.serviceBenchmark(subject, peers, ['health']);
  assert.equal(health.n, 2); assert.equal(health.median, 2); assert.equal(health.multiple, 5); assert.equal(health.rank, 1);
});

test('quartiles use linear interpolation at (n - 1) × p', () => {
  assert.equal(views.quantile([1, 2, 3, 4], 0.25), 1.75);
  assert.equal(views.quantile([], 0.5), null);
});

test('entity services group actual lines and keep the published total', () => {
  const entity = { national_id: '00000001', short_name: 'Obec', population: { value: 100 }, ratios: { cash_to_expense: 0.5 }, budget_breakdown: { fiscal_year: 2025, stages: { actual: { purpose_expenditure: [['2212', 30], ['2219', 10], ['3113', 60]], purpose_expenditure_total_czk: 100 } } } };
  const place = views.entityServices(entity, math.serviceFor);
  assert.deepEqual(place.groups, { transport: 40, education: 60 });
  assert.equal(views.serviceShares(place, ['transport', 'health']).health, null);
  assert.equal(views.entityServices({}, math.serviceFor), null);
});

test('capitals compare per resident only where the population matches the budget perimeter', () => {
  const city = (id, eur, matched, eurostat) => ({ city_id: id, city: id, budget: { eur_amount: eur }, benchmarks: { ...(matched ? { core_municipality_population: { value: matched, reference_year: 2025 } } : {}), population: { value: eurostat ?? matched } } });
  const result = views.capitalComparison({ cities: [city('prague-cz', 4e9, 1e6), city('a', 2e9, 1.5e6), city('b', 9e9, 5e6), city('c', 1e9, null, 1.2e6)] });
  assert.deepEqual(result.comparable.map(row => row.id), ['prague-cz', 'a', 'b']);
  assert.deepEqual(result.inBand.map(row => row.id), ['prague-cz', 'a']);
  assert.deepEqual(result.pending.map(row => row.id), ['c']);
  assert.equal(result.comparable[0].perResident, 4000);
});

test('a city-tier budget stays out of the per-resident view and a thin service split is withheld', () => {
  const split = (mapped, extra = {}) => ({ status: 'reviewed', share_of_headline_pct: 100, coverage: { mapped_share_pct: mapped }, crosswalk: { functional_transport: { eur_per_resident: 900 } }, quality_flags: [], ...extra });
  const city = (id, eur, pop, flags, service) => ({ city_id: id, city: id, budget: { eur_amount: eur }, benchmarks: { core_municipality_population: { value: pop, reference_year: 2026, quality_flags: flags }, population: { value: pop } }, service_split: service });
  const result = views.capitalComparison({ cities: [
    city('prague-cz', 4e9, 1e6, [], split(100)),
    city('tier', 2e9, 1.2e6, ['budget_covers_city_tier_only_lower_tier_budgets_separate'], split(100)),
    city('thin', 3e9, 1.4e6, [], split(16, { quality_flags: ['low_mapped_coverage'] })),
    city('good', 3e9, 1.5e6, [], split(95)),
  ] });
  assert.deepEqual(result.comparable.map(row => row.id), ['prague-cz', 'thin', 'good']);
  assert.equal(result.pending.find(row => row.id === 'tier').pendingReason, 'city_tier');
  assert.deepEqual(result.withServices.map(row => row.id), ['prague-cz', 'good']);
  assert.equal(result.withServices[1].services.perResident.functional_transport, 900);
  assert.equal(result.withServices[1].services.perResident.functional_health_social, null);
});
