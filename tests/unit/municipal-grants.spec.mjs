import {test} from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {rankGrants, panel, mount} from "../../lib/municipal-grants.mjs";

const years = [2022,2023,2024,2025];
const entry = (p, value) => ["Town", [p,p,p,p], years.map(() => [{"4216":value},{},0,0,value,[]])];
const sample = () => ({v:1,years,municipalities:{
  "00000001":entry(8000,200), "00000002":entry(12000,300), "00000003":entry(12001,4),
  "00000004":entry(9200,0), "00000005":entry(7999,200),
}});
test("rank before rounding, assign ties and include zero grants", () => {
  const {rows,groups} = rankGrants(sample());
  assert.deepEqual(rows.map(r => r.national), [1,2,2,4,5]);
  assert.deepEqual(groups[6].map(r => r.position),[1,1,3]);
  assert.equal(groups[7][0].pops[3],12001);
  assert.match(panel({groups,rows},rows.at(-1),"cs"),/nevykázala/);
});
test("average population, separate payer and origin, both languages", () => {
  const data = sample();
  const record = data.municipalities["00000001"];
  record[1] = [1000,2000,3000,4000];
  record[2][3] = [{"4216":3500},{"149":1500},1000,500,500,[]];
  const index = rankGrants(data), row = index.rows[0];
  assert.equal(row.pc,4100/2500);
  assert.equal(row.group,4);
  const cs = panel(index,row,"cs"), en = panel(index,row,"en");
  assert.match(cs,/CIS_NASTROJ.CSV/);
  for (const lang of ["cs","en"]) {
    const budget = panel(index,row,lang,false);
    assert.match(budget,/MONITOR MF/);
    assert.doesNotMatch(budget,/href="[^"]+\.(?:csv|json)/i);
  }
  for (const word of ["IROP","15,00 Kč","České spolufinancování","Neurčený původ","Státní rozpočet","Další zahraniční"]) assert.ok(cs.includes(word),word);
  for (const word of ["IROP","15.00 CZK","Czech co-financing","Unattributed","State budget","foreign"]) assert.ok(en.includes(word),word);
});
test("incomplete or inconsistent packs cannot become zeroes", () => {
  for (const corrupt of [r => r[1].pop(), r => r[1][1]=0, r => r[2][0][4]++, r => r[2][1][0]["4251"]=1]) {
    const data = sample();
    corrupt(data.municipalities["00000001"]);
    assert.throws(() => rankGrants(data));
  }
});
test("missing independent pack only shows published annual payers", async t => {
  const id = "00000001";
  const host = {isConnected:true, dataset:{}};
  const entity = {national_id:id,budget_breakdown:{fiscal_year:2025,stages:{actual:{economic_revenue:[["4216",24],["4251",20],["4116",45]]}}}};
  globalThis.document = {querySelector:() => true};
  t.after(() => { delete globalThis.document; });
  t.mock.method(globalThis,"fetch", async () => ({ok:false}));
  await mount(host,{id,lang:"cs",entity});
  assert.match(host.innerHTML,/24,00 Kč/);
  let parsed = false;
  globalThis.fetch.mock.mockImplementation(async () => ({ok:true,status:204,json(){ parsed = true; }}));
  delete host.dataset.grantId;
  host.innerHTML = "";
  await mount(host,{id,lang:"cs",entity});
  assert.equal(parsed,false);
  assert.match(host.innerHTML,/24,00 Kč/);
  assert.doesNotMatch(host.innerHTML,/4251|4116|Pořadí|Doložené/);
});
test("version pins match emitted module and style", () => {
  const read = path => readFileSync(new URL("../../"+path,import.meta.url));
  for (const [asset, owners] of [
    ["lib/municipal-grants.mjs",["municipal-budget.js","municipal-expanded-profile.js"]],
    ["municipal-grants.css",["lib/municipal-grants.mjs"]],
    ["municipal-expanded-profile.js",["nginx.conf.template"]],
  ]) for (const owner of owners)
    assert.ok(read(owner).includes(asset+"?v="+createHash("sha256").update(read(asset)).digest("hex")), owner);
});
