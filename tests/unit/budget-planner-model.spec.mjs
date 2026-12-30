import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { APPROVED_2027, FIXED_2027, POPULATION, fixedShare, perPerson, binaryTreemap, calculateScenario, clampAdjustment, clampRevenue, deficitBlocks, decodeScenario, encodeScenario, flattenBudget } from "../../budget-planner.js";

const data = JSON.parse(await readFile(new URL("../../data/state-budget-cze-2027-proposal.v1.json", import.meta.url), "utf8"));

test("the normalized functional rows reconcile to the official proposal", () => {
  const scenario = calculateScenario(data);
  assert.equal(flattenBudget(data).length, 26);
  assert.ok(Math.abs(scenario.expenditure - data.headline.expenditure_2027) < 1e-9);
  assert.ok(Math.abs(scenario.revenue - data.headline.revenue_2027) < 1e-9);
  assert.ok(Math.abs(scenario.deficit - data.headline.deficit_2027) < 1e-9);
});

test("spending and revenue choices flow through the budget identity", () => {
  const scenario = calculateScenario(data, new Map([["22", 20], ["41", -10]]), 30);
  assert.ok(Math.abs(scenario.spendingAdjustment - 10) < 1e-9);
  assert.ok(Math.abs(scenario.revenueAdjustment - 30) < 1e-9);
  assert.ok(Math.abs(scenario.deficit - 369) < 1e-9);
  assert.ok(Math.abs(scenario.balance + scenario.deficit) < 1e-9);
});

test("a category cannot be reduced below zero", () => {
  const item = flattenBudget(data).find((row) => row.id === "24");
  const scenario = calculateScenario(data, new Map([["24", -100]]));
  const adjusted = scenario.items.find((row) => row.id === "24");
  assert.equal(adjusted.scenario, 0);
  assert.equal(adjusted.adjustment, -item.amount_2027);
});

test("scenario state has a stable URL representation", () => {
  const encoded = encodeScenario(new Map([["41", -10.5], ["22", 20], ["35", 0]]));
  assert.equal(encoded, "22:20,41:-10.5");
  assert.deepEqual([...decodeScenario(encoded)], [["22", 20], ["41", -10.5]]);
});

test("the heading states the same gap as the proposal data", async () => {
  const source = await readFile(new URL("../../budget-planner.js", import.meta.url), "utf8");
  const gap = Math.round(data.headline.deficit_2027);
  assert.ok(source.includes(`close the CZK\u00a0${gap}bn gap`));
  assert.ok(source.includes(`zmenšete schodek ${gap}\u00a0mld.\u00a0Kč`));
});

test("adjustments stay inside a function's own size and the revenue limit", () => {
  assert.equal(clampAdjustment(176.6, 5000), 176.6);
  assert.equal(clampAdjustment(176.6, -5000), -176.6);
  assert.equal(clampAdjustment(1, 80), 50);
  assert.equal(clampAdjustment(10, "x"), 0);
  assert.equal(clampRevenue(9000), 400);
  assert.equal(clampRevenue(-9000), -400);
});

test("every block of the deficit is accounted for", () => {
  const count = (result, kind) => result.blocks.filter((block) => block === kind).length;
  const cut = deficitBlocks(389, 354);
  assert.deepEqual([count(cut, "borrowed"), count(cut, "closed"), cut.blocks.length], [354, 35, 389]);
  const added = deficitBlocks(389, 409);
  assert.deepEqual([count(added, "borrowed"), count(added, "added")], [389, 20]);
  const surplus = deficitBlocks(389, -11);
  assert.deepEqual([count(surplus, "borrowed"), count(surplus, "closed"), count(surplus, "surplus")], [0, 389, 11]);
  assert.deepEqual([deficitBlocks(389, 1000).blocks.length, deficitBlocks(389, 1000).hidden], [800, 200]);
});

test("tiles keep their order when a scenario changes their size", () => {
  const rectangle = { x:0, y:0, w:900, h:600 };
  const base = [["a", 60], ["b", 50], ["c", 40], ["d", 10]];
  const layout = (weights) => binaryTreemap(base.map(([id, value], index) => ({ id, base:value, weight:weights[index] })), rectangle);
  const changed = layout([5, 50, 90, 30]);
  assert.deepEqual(changed.map((tile) => tile.id), layout([60, 50, 40, 10]).map((tile) => tile.id));
  const area = changed.reduce((sum, { rect }) => sum + rect.w * rect.h, 0);
  assert.ok(Math.abs(area - 900 * 600) < 1e-6);
});

test("spending fixed by law matches the ministry's annex", async () => {
  const detail = JSON.parse(await readFile(new URL("../../data/czech-mf-budget-detail.v1.json", import.meta.url), "utf8"));
  const rows = detail.workbooks[0].sheets[0].rows;
  assert.equal(rows.find((row) => row.source_row === 4).cells[15], 2027);
  const amount = (sourceRow) => rows.find((row) => row.source_row === sourceRow).cells[15] / 1000;
  const expected = {
    itemPensions: amount(8), itemBenefits: amount(7) - amount(8), itemDefence: amount(23), itemHealth: amount(24), itemDebt: amount(30),
    itemOtherLaw: amount(38) - amount(7) - amount(23) - amount(24) - amount(30), itemPay: amount(42), itemEu: amount(43), itemSchools: amount(44), itemOther: amount(58) - amount(47),
  };
  for (const item of FIXED_2027.items) assert.ok(Math.abs(item.amount - expected[item.key]) < 1e-6, `${item.key}: ${expected[item.key]}`);
  assert.ok(Math.abs(FIXED_2027.total - amount(58)) < 1e-6);
  assert.deepEqual(["law", "committed", "other"].map((group) => Math.round(fixedShare(group) * 100)), [63, 19, 18]);
  // GDP forecast behind the 4.1% stated in the method.
  assert.equal(rows.find((row) => row.source_row === 52).cells[15], 9531);
  assert.equal((data.headline.deficit_2027 / 9531 * 100).toFixed(1), "4.1");
});

test("figures written into the text follow from the data", async () => {
  assert.equal(POPULATION, 10915839);
  assert.equal(Math.round(perPerson(1)), 92);
  assert.equal(Math.round(perPerson(data.headline.deficit_2027)), 35636);
  assert.ok(Math.abs(APPROVED_2027.expenditure - APPROVED_2027.revenue - APPROVED_2027.deficit) < 1e-9);
  const items = data.groups.flatMap((group) => group.items);
  const largest = items.reduce((best, item) => item.amount_2027 > best.amount_2027 ? item : best);
  assert.equal(largest.id, "41");
  assert.equal(Math.round(largest.amount_2027 / data.headline.expenditure_2027 * 100), 37);
  assert.equal(items.find((item) => item.id === "51").amount_2027.toFixed(1), "176.6");
  assert.equal(items.length, 26);
});
