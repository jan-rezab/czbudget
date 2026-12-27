import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const context = {window: {}};
vm.runInNewContext(readFileSync(new URL('../../published-coverage.js', import.meta.url), 'utf8'), context);
const merge = (...args) => JSON.parse(JSON.stringify(context.window.PSDCoverage.merge(...args)));
const base = {generated_at:'2026-08-31T00:00:00Z', countries:[{code:'CZE'},{code:'DEU'}], modules:[{id:'sovereign'}], records:[{country_code:'CZE',module:'sovereign',latest_year:2024}], totals:{municipal_units:10}};
const trade = {data:{countries:[{code:'CZE',latest_annual_period:'2025',latest_monthly_period:'202608'},{code:'DEU',latest_annual_period:null,latest_monthly_period:'202613'},{code:'WORLD',latest_annual_period:'2025'}]}};
const jobs = {release_id:'verified-release',period:2024,series:{employment_shares:[{country_code:'CZE',sector:'services',source_value:'59.1234',source_url:'https://example.org/exact-series'}],ownership:[]}};

test('adds only proven public country coverage and keeps monthly and annual grains separate', () => {
  const result = merge(base,trade,jobs,{reports:[]});
  const annual = result.records.find(row => row.module === 'trade_annual');
  const monthly = result.records.find(row => row.module === 'trade_monthly');
  assert.equal(annual.period_label,'2025');
  assert.equal(monthly.period_label,'2026–08');
  assert.match(monthly.view_url,/freq=M/);
  assert.equal(annual.first_year,null);
  assert.equal(annual.coverage_status,'partial');
  assert.equal(annual.artifact_generated_at,null);
  assert.equal(result.records.some(row => row.country_code === 'WORLD'),false);
  assert.equal(result.records.filter(row => row.country_code === 'DEU').length,0);
  assert.equal(result.generated_at,base.generated_at);
});

test('requires a pointed job release and preserves its source and provenance', () => {
  assert.equal(merge(base,null,{...jobs,release_id:null},null).records.some(row => row.module === 'job_market'),false);
  const record = merge(base,null,jobs,null).records.find(row => row.module === 'job_market');
  assert.equal(record.release_id,'verified-release');
  assert.equal(record.row_count,1);
  assert.equal(record.source_url,'https://example.org/exact-series');
  assert.equal(record.vintage_type,'actual_estimate');
  assert.match(record.coverage_en,/People, jobs and FTE remain distinct/);
  assert.equal(jobs.series.employment_shares[0].source_value,'59.1234');
});

test('failed live checks remain explicit and cannot reuse an earlier live record', () => {
  const previous = merge(base,trade,jobs,null);
  const failed = merge(previous,null,null,null,['/api/v1/trade/countries']);
  assert.deepEqual(failed.records,base.records);
  assert.deepEqual(failed.unavailable,['/api/v1/trade/countries']);
  assert.equal(failed.totals.records,1);
  assert.equal(failed.totals.countries,1);
  assert.equal(failed.totals.municipal_units,10);
});

test('education counts observed learner coverage without summing headcounts and FTE', () => {
  const education = {generated_at:'2026-09-02T00:00:00Z',countries:[{code:'DEU',period:'2024',levels:[{learners_headcount:10,teaching_fte:2}]},{code:'CZE',period:'2024',levels:[{learners_headcount:null}]}]};
  const result = merge(base,null,null,null,[],education);
  const rows = result.records.filter(row => row.module === 'education');
  assert.equal(rows.length,1);
  assert.equal(rows[0].country_code,'DEU');
  assert.equal(rows[0].entity_count,1);
  assert.equal(rows[0].artifact_generated_at,education.generated_at);
});

test('only published itemized profiles enter the map and freshness totals', () => {
  const records = ['not_published','headline_only','full','partial','unknown'].map(coverage_status =>
    ({module:'municipal_detail', coverage_status, country_code:'CZE', entity_count:3}));
  records.push({...records[2],entity_count:0}, {module:'municipalities',country_code:'DEU',coverage_status:'headline_only'});
  const result = merge({...base,records});
  assert.deepEqual(result.records,[records[2],records[3],records[6]]);
  assert.equal(result.totals.records,3);
});

test('the itemized source index is independent of survey scores and PSD processing', () => {
  const reviewed = {research_status:'researched',category:'full_lifecycle',source:'https://example.org/data',
    features:{enacted:true, revised:true, execution:true, actual:true, economic:true}};
  const countries = [reviewed, reviewed, {...reviewed, category:'decentralized'},
    {...reviewed, research_status:'not_researched'}, {...reviewed, features:{...reviewed.features,revised:null}},
    {...reviewed, features:{...reviewed.features,economic:false}}].map((municipal_item_level,i) =>
      ({iso3:String(i),national_budget:{score:100},municipal_item_level}));
  const audit = {countries:[
    {code:'0',publication_status:'headline_only',line_item_count:400,distinct_classification_code_count:2},
    {code:'1',publication_status:'published',profile_count:10,published_profile_count:8,period:'2010–2025'},
    {code:'2',publication_status:'warehouse_only',warehouse_profile_count:200,profile_count:200},
    {code:'4',publication_status:'published',profile_count:12,distinct_classification_code_count:4}
  ]};
  const rows = context.window.PSDCoverage.budgetIndex({countries},audit);
  assert.deepEqual(Array.from(rows,r=>r.score),[4,4,null,null,3,null]);
  assert.deepEqual(Array.from(rows,r=>r.status),['totals','published','warehouse','unknown','totals','unknown']);
  assert.deepEqual(Array.from(rows,r=>r.published),[null,8,null,null,null,null]);
  assert.equal(rows[1].span,16);
  assert.equal(rows[4].pending,true);
});

test('country index reconciles the full audit, scopes and stage periods with published coverage', () => {
  const read = name => JSON.parse(readFileSync(new URL('../../data/'+name+'.v1.json',import.meta.url)));
  const registry = read('global-budget-transparency');
  const audit = read('municipal-itemized-coverage');
  const rows = context.window.PSDCoverage.budgetIndex(registry,audit);
  const published = rows.filter(r=>r.published);
  assert.equal(rows.length,registry.universe.country_count);
  assert.equal(published.length,audit.totals.published_countries);
  assert.equal(published.reduce((n,r)=>n+r.published,0),audit.totals.published_profiles);
  assert.equal(rows.filter(r=>r.status==='warehouse').length,audit.totals.warehouse_only_countries);
  assert.ok(published.every(r=>r.published<=r.item.municipal_scope && r.span>0));
  const map = merge(read('data-freshness')).records.filter(r=>r.module==='municipal_detail');
  assert.deepEqual(map.map(r=>r.country_code).sort(), Array.from(published,r=>r.country.iso3).sort());
  for (const record of map) {
    const row = published.find(r=>r.country.iso3===record.country_code);
    assert.equal(record.entity_count,row.published);
    assert.equal(record.period_label,row.item.period);
  }
  assert.equal(rows.find(r=>r.country.iso3==='CZE').score,4);
  assert.equal(rows.find(r=>r.country.iso3==='USA').score,null);
});
