import assert from 'node:assert/strict';
import { test } from 'node:test';
import model from '../../lib/area-circle-model.js';

const normal = [Math.sin(.39), -Math.cos(.39)];
const seeds = [[-.5, -.5], [0, -.6], [.5, -.5], [.6, 0], [.1, -.2]].map(([x, y], id) => ({ id, x, y, w: 0 }));

test('the line cuts off the asked share of the circle', () => {
  for (const share of [.05, .3, .5, .614, .95]) {
    const { far, near } = model.split(model.chordOffset(share, normal), normal);
    assert.ok(Math.abs(model.area(far) / model.FULL - share) < 1e-6);
    assert.ok(Math.abs(model.area(far) + model.area(near) - model.FULL) < 1e-9);
  }
});

test('every field gets the area of its value, tiny ones included', () => {
  const region = model.split(model.chordOffset(.4, normal), normal).far;
  for (const values of [[5, 4, 3, 2, 1], [100, 40, 20, 5, .3], [1, 1, 1, 1, 1]]) {
    const { polygons, error } = model.solve(region, seeds, values);
    assert.ok(error < .002, `error ${error}`);
    const total = values.reduce((sum, value) => sum + value, 0);
    polygons.forEach((polygon, i) => assert.ok(Math.abs(model.area(polygon) / model.area(region) - values[i] / total) < .001));
  }
});

test('one field fills the whole region and a label box stays inside its field', () => {
  const region = model.split(model.chordOffset(.4, normal), normal).far;
  const { polygons } = model.solve(region, seeds.slice(0, 1), [7]);
  assert.ok(Math.abs(model.area(polygons[0]) - model.area(region)) < 1e-9);
  const box = model.fitBox(region, .1, .05, 20);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) assert.ok(model.inside(region, box.x + a * .05 * box.scale, box.y + b * .025 * box.scale));
});
