import test from 'node:test';
import assert from 'node:assert/strict';
import model from '../../lib/health-opening-model.js';

// Synthetic values only. Never publish them as observations.
const build = entries => {
  const health = {}, performance = {};
  for (const [code, spend, life] of entries) {
    if (spend !== null) health[code] = { year: 2024, per_capita_ppp: spend };
    performance[code] = { outcomes: { life_expectancy_years: life === null ? null : { year: 2024, value: life } } };
  }
  return model.rows(health, performance);
};
const say = (rows, code, lang = 'en') => model.headline(model.compare(rows, code), lang, item => item);

test('peers are the countries within five percent, and the gap is stated only when all agree', () => {
  const rows = build([['CZE', 4000, 80], ['AAA', 4200, 82.3], ['BBB', 3800, 84], ['CCC', 4201, 90], ['DDD', 9000, 70]]);
  assert.deepEqual(model.compare(rows, 'CZE').peers.map(row => row.code), ['AAA', 'BBB']);
  assert.equal(say(rows, 'CZE'), 'Health: countries that spend what CZE spends live 2 to 4 years longer');
  assert.equal(say(rows, 'CZE', 'cs'), 'Zdraví: v zemích, které vydávají na osobu tolik co CZE, se žije o 2 až 4 roky déle');
});
test('a mixed group is ranked, never described as longer or shorter', () => {
  const rows = build([['XXX', 4000, 80], ['AAA', 4100, 82], ['BBB', 3900, 78]]);
  assert.equal(say(rows, 'XXX'), 'Health: for life expectancy, XXX is 2nd of 3 countries that spend about the same');
});
test('one peer is named, and equal lives are not turned into a gap', () => {
  assert.equal(say(build([['XXX', 1000, 80], ['AAA', 1010, 81]]), 'XXX', 'cs'), 'Zdraví: AAA vydává na osobu tolik co XXX a lidé tam žijí o 1 rok déle');
  assert.match(say(build([['XXX', 1000, 80], ['AAA', 1010, 80]]), 'XXX'), /just as long$/);
});
test('without a peer the country is compared with the median', () => {
  const rows = build([['USA', 12000, 78], ['AAA', 4000, 81], ['BBB', 3000, 80]]);
  assert.equal(say(rows, 'USA'), 'Health: the USA spends 3 times the median per person, and people live 2 years less');
});
test('missing spending is said through life expectancy, never read as zero', () => {
  const rows = build([['XXX', null, 80], ['AAA', 4000, 82], ['BBB', 100, 79]]), result = model.compare(rows, 'XXX');
  assert.equal(result.self.spend, null); assert.equal(result.plotted.length, 2);
  assert.equal(say(rows, 'XXX'), 'Health: life expectancy in XXX is 80.0 years, 2nd of 3 countries');
  assert.equal(say(build([['XXX', null, null]]), 'XXX'), 'Health in XXX');
});
