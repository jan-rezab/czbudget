import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = name => JSON.parse(readFileSync(new URL(`../../data/${name}`, import.meta.url)));
const catalogue = read('state-owned-enterprises.v1.json');
const inventory = read('cz-public-entities-2024.json');
test('Czech catalogue includes every state company from the existing inventory exactly once',()=>{
  const expected = inventory.entities.filter(row=>row.category==='Firma' && row.owner_level==='Stát');
  const actual = catalogue.records.filter(row=>row.country_code==='CZE');
  assert.equal(actual.length,49);
  assert.deepEqual(actual.map(r=>r.ico).sort(),expected.map(r=>r.ico).sort());
  assert.equal(new Set(catalogue.records.map(r=>r.id)).size,catalogue.records.length);
  for(const row of actual.filter(r=>r.inventory_ico)) {
    const source = expected.find(r=>r.ico===row.ico);
    assert.equal(row.source_revenue_m,source.revenue_mczk);
    assert.equal(row.ownership_pct,null);
    assert.match(row.source_url,/^https:\/\//);
  }
  assert.equal(actual.find(r=>r.company==='CENDIS, s.p.').source_revenue_m,null);
});
const eur = row => row.source_revenue_m/catalogue.fx.rates[row.currency];
const largest = code => catalogue.records.filter(r=>r.country_code===code && r.source_revenue_m>0).sort((a,b)=>eur(b)-eur(a)).slice(0,3).map(r=>r.id);
test('every other country has at least three sourced records with revenue',()=>{
  for(const code of new Set(catalogue.records.map(r=>r.country_code))) assert.equal(largest(code).length,3,code);
});
test('the three largest include the enterprises missed before 30 December 2026',()=>{
  assert.deepEqual(largest('SWE'),['SWE-VATTENFALL','SWE-SYSTEM','SWE-POSTNORD']);
  assert.deepEqual(largest('DNK'),['DNK-ORSTED','DNK-ENERGINET','DNK-DSB']);
  assert.deepEqual(largest('GBR'),['GBR-NR','GBR-DFTO','GBR-ROYALMINT']);
  assert.deepEqual(largest('UKR'),['UKR-ENERGOATOM','UKR-NAFTOGAZ','UKR-UDI']);
  // Lottery stakes are not sales, so the figure is explained but never ranked.
  assert.equal(catalogue.records.find(r=>r.id==='POL-TOTALIZATOR').source_revenue_m,null);
});
test('the Swedish and Swiss lists hold every majority state-owned enterprise from the government overview',()=>{
  for(const [code,count] of [['SWE',35],['CHE',8]]) {
    const shard = read(`public-entity-directory/${code}.v1.json`);
    const rows = shard.records.map(values=>Object.fromEntries(shard.fields.map((field,i)=>[field,shard.dictionary_fields.includes(field)?shard.dictionaries[field][values[i]]:values[i]])));
    const expected = rows.filter(r=>r.entity_class==='controlled_enterprise' && r.ownership_share_pct>50);
    const actual = catalogue.records.filter(r=>r.country_code===code);
    assert.equal(expected.length,count);
    assert.equal(actual.length,count);
    const values = list => list.map(v=>v===null?'none':String(v)).sort();
    assert.deepEqual(values(actual.map(r=>r.source_revenue_m)),values(expected.map(r=>r.revenue)));
    assert.deepEqual(values(actual.map(r=>r.employees)),values(expected.map(r=>r.employees)));
  }
});
test('Czech company results match the ministry report and never replace the ranking figure',()=>{
  const strategic = read('cz-state-enterprises-2024.json').entities;
  const rows = catalogue.records.filter(r=>r.accounts_2024);
  assert.equal(rows.length,38);
  for(const source of strategic) {
    const own = rows.find(r=>r.ico===source.ico).accounts_2024;
    assert.equal(own.net_result_m,source.metrics.net_result);
    assert.equal(own.assets_m,source.metrics.total_assets);
    assert.equal(own.turnover_m,source.metrics.turnover);
    assert.equal(own.employees,source.metrics.employees);
    assert.ok(Object.values(own).every(value=>value!==null && value!==undefined),source.name);
  }
  assert.equal(catalogue.records.find(r=>r.id==='CZE-CEZ').source_revenue_m,259200);
});

test('treemap keeps small revenue tiles at mobile widths', async()=>{
  const {runInNewContext} = await import('node:vm');
  const script = readFileSync(new URL('../../state-owned-enterprises.js',import.meta.url),'utf8');
  const fn = script.slice(script.indexOf('  function layoutBinary('),script.indexOf('  function svgElement('));
  const layout = runInNewContext(`${fn}; layoutBinary`);
  const companies = catalogue.records.filter(r=>r.source_revenue_m>0).map(r=>({id:r.id,value:r.source_revenue_m/catalogue.fx.rates[r.currency]}));
  for (const width of [20,100,300,390,1280]) {
    const tiles = layout(companies,0,0,width,420);
    assert.equal(tiles.length,companies.length);
    assert.ok(tiles.every(t=>Number.isFinite(t.width)&&t.width>0&&Number.isFinite(t.height)&&t.height>0));
  }
});

test('the first-screen headline still matches the data: the ten largest are energy, rail or post',()=>{
  const ranked = catalogue.records.filter(r=>r.source_revenue_m>0)
    .map(r=>({...r,eur:r.source_revenue_m/catalogue.fx.rates[r.currency]})).sort((a,b)=>b.eur-a.eur);
  const top = ranked.slice(0,10);
  assert.ok(top.every(r=>['energy','transport','postal'].includes(r.sector)),top.map(r=>`${r.company}: ${r.sector}`).join(', '));
  // The legend calls the transport sector "Rail", which holds only while these are railways.
  assert.deepEqual(top.filter(r=>r.sector==='transport').map(r=>r.id).sort(),['DEU-DB', 'FRA-SNCF', 'GBR-NR']);
  // Every pinned country leader must also have a colour in the three-item legend.
  for(const code of new Set(ranked.map(r=>r.country_code))) {
    assert.ok(['energy','transport','postal'].includes(ranked.find(r=>r.country_code===code).sector),code);
  }
});
