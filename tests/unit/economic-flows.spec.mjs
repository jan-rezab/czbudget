import test from 'node:test';
import assert from 'node:assert/strict';
import {validateRelease,borderModel,sectorModel,preferredYear,observation,completeSum,bopReconciliation,annualLedgerRows,serializeLedgerCSV,balanceBridge,currentAccountSteps, householdModel, flowKinds} from '../../lib/economic-flow-model.mjs';
import {fixture} from '../fixtures/economic-flows.mjs';

test('accounting boundaries preserve net negatives, zeros, exact source precision and stock basis',()=>{
  const d=validateRelease(fixture());
  assert.equal(observation(d,'m3',2024).basis,'stock');
  assert.equal(observation(d,'net_lending',2024).value,-1234.56);
  assert.equal(observation(d,'net_lending',2024).source_value,'-1234.560');
  assert.equal(completeSum([0,0]),0);assert.equal(completeSum([0,null]),null);assert.equal(completeSum([]),null);
});
test('current account is credits less debits; incomplete components never become zero',()=>{
  const d=fixture(),model=borderModel(d,2024);assert.equal(model.totalIn,5900000);assert.equal(model.totalOut,5850000);assert.equal(model.computed,50000);assert.equal(model.reported,50000);
  d.observations.find(r=>r.id==='imports_services'&&r.year===2024).value=null;
  assert.equal(borderModel(d,2024).computed,null);assert.equal(preferredYear(d),2023);
});
test('sector sides are independently sourced; missing counterpart keeps reconciliation incomplete',()=>{
  const d=fixture();assert.equal(sectorModel(d,2024,'D1').difference,0);
  d.sector_accounts=d.sector_accounts.filter(r=>!(r.year===2024&&r.sector==='S2'&&r.transaction==='D1'&&r.direction==='uses'));
  assert.equal(sectorModel(d,2024,'D1').paid,null);assert.equal(sectorModel(d,2024,'D1').received,1500000);
});
test('conflicting basis, duplicates and non-finite values are rejected',()=>{
  for(const mutate of [d=>d.observations.push(d.observations[0]),d=>d.observations[0].basis='stock',d=>d.observations[0].value=NaN,d=>d.observations[0].source_url='javascript:alert(1)']){const d=fixture();mutate(d);assert.throws(()=>validateRelease(d));}
});

test('BPM6 identity checks the reported discrepancy without inventing a balancing flow',()=>{
  const d=fixture();const value=id=>d.observations.find(r=>r.id===id&&r.year===2024);
  value('capital_account').value=10;value('errors_omissions').value=-5;value('financial_account').value=50005;
  assert.equal(bopReconciliation(d,2024).gap,0);value('errors_omissions').value=null;assert.equal(bopReconciliation(d,2024).gap,null);
});

test('annual download includes both metric and sector accounts with exact values and missing blanks',()=>{
  const rows=annualLedgerRows(fixture(),2024);assert.equal(rows.filter(r=>r.sector).length,60);
  assert.equal(rows.find(r=>r.id==='net_lending').source_value,'-1234.560');
  assert.equal(rows.find(r=>r.id==='emoney').value,null);assert.equal(rows.find(r=>r.id==='m3').reference_date,'2024-12-31');
  const csv=serializeLedgerCSV(rows);assert.ok(csv.includes('"D1:S11:uses"'));assert.ok(csv.includes('"-1234.560"'));
  assert.equal(serializeLedgerCSV([{label:'a,"b"',value:null}]),'\ufeff"label","value"\r\n"a,""b""",""');
});


test('stock-flow bridge reconciles successive years and identifies the remainder as calculated',()=>{
  const d=fixture(),set=(id,year,value)=>{d.observations.find(r=>r.id===id&&r.year===year).value=value;};
  set('financial_assets',2023,100);set('financial_assets',2024,115);set('asset_transactions',2024,-5);
  const b=balanceBridge(d,2024);assert.equal(b.complete,true);assert.equal(b.residual,20);assert.equal(b.opening.year,2023);
  assert.equal(b.opening.value+b.transactions.value+b.residual,b.closing.value);
  set('asset_transactions',2024,0);assert.equal(balanceBridge(d,2024).residual,15);
  set('financial_assets',2023,null);assert.equal(balanceBridge(d,2024).residual,null);
  assert.equal(balanceBridge(d,2023).complete,false);
  assert.equal(balanceBridge(d,2024,'liabilities').view.stock,'financial_liabilities');
});

test('travel and the calculated services remainder partition imports without changing totals',()=>{
  const d=fixture(),model=borderModel(d,2024),remainder=model.outgoing.find(r=>r.id==='imports_services_other').observation;
  assert.equal(model.travelSplit,true);assert.equal(model.outgoing.length,5);assert.equal(model.totalOut,5850000);
  assert.equal(remainder.value,750000);assert.equal(remainder.source_value,undefined);
  assert.equal(remainder.inputs[0].value-remainder.inputs[1].value,remainder.value);
  assert.match(remainder.calculation,/950000.*200000.*750000/);
  assert.equal(model.outgoing.reduce((n,r)=>n+r.observation.value,0),model.totalOut);
  observation(d,'imports_services',2024).value=.3;observation(d,'imports_travel',2024).value=.1;
  assert.equal(borderModel(d,2024).outgoing.find(r=>r.id==='imports_services_other').observation.value,.2);
});
test('unknown or inconsistent travel retains combined services; an observed zero can be separated',()=>{
  for(const value of [null,-1,950001]){
    const d=fixture();observation(d,'imports_travel',2024).value=value;const b=borderModel(d,2024);
    assert.equal(b.travelSplit,false);assert.equal(b.outgoing.length,4);assert.equal(b.totalOut,5850000);
  }
  const d=fixture();d.observations=d.observations.filter(r=>r.id!=='imports_travel');
  assert.equal(borderModel(validateRelease(d),2024).travelSplit,false);
  const zero=fixture();observation(zero,'imports_travel',2024).value=0;
  const b=borderModel(zero,2024);assert.equal(b.travelSplit,true);
  assert.equal(b.outgoing.find(r=>r.id==='imports_services_other').observation.value,950000);
});

test('current-account steps start where the last ended and keep the published balance',()=>{
  const d=validateRelease(fixture()),model=currentAccountSteps(d,2024),by=Object.fromEntries(model.steps.map(s=>[s.id,s]));
  const net=(a,b)=>observation(d,a,2024).value-observation(d,b,2024).value;
  assert.equal(model.complete,true);
  assert.equal(by.goods.value,net('exports_goods','imports_goods'));assert.equal(by.services.start,by.goods.value);
  assert.equal(by.trade.value,by.goods.value+by.services.value);assert.equal(by.trade.start,0);
  assert.equal(by.income.start,by.trade.value);assert.equal(by.transfers.start,by.trade.value+by.income.value);
  assert.equal(by.balance.value,observation(d,'current_account',2024).value);assert.equal(by.balance.start,0);
});
test('a year with any missing receipt, payment or balance has no steps at all',()=>{
  for(const id of ['exports_goods','primary_paid','secondary_received','current_account']){
    const d=fixture();d.observations=d.observations.filter(r=>!(r.id===id&&r.year===2024));
    const model=currentAccountSteps(d,2024);
    assert.equal(model.complete,false,id);assert.ok(model.steps.every(s=>s.value===null&&s.start===null),id);
  }
  assert.equal(currentAccountSteps(null,null).complete,false);
});

test('the household path starts each step where the last ended and keeps the published totals',()=>{
  const d=validateRelease(fixture()),model=householdModel(d,2024),by=Object.fromEntries(model.steps.map(s=>[s.id,s]));
  const read=id=>observation(d,id,2024).value;
  assert.equal(model.complete,true);
  assert.equal(by.taxes.start,by.wages.value);assert.equal(by.benefits.start,by.wages.value+by.taxes.value);
  assert.equal(by.other.start+by.other.value,read('household_income'));
  assert.equal(by.income.value,read('household_income'));assert.equal(by.spending.value,-read('household_consumption'));assert.equal(by.saving.value,read('household_saving'));
  assert.equal(model.spentPer100,100*read('household_consumption')/(read('household_consumption')+read('household_saving')));
  assert.equal(model.pension,read('household_consumption')+read('household_saving')-read('household_income'));
});
test('a household year with a missing line has no path, and a missing kind has no share',()=>{
  const d=fixture();d.sector_accounts=d.sector_accounts.filter(r=>!(r.transaction==='D62'&&r.sector==='S14_S15'&&r.year===2024));
  assert.deepEqual(householdModel(d,2024).steps,[]);assert.equal(householdModel(null,null).complete,false);
  d.observations=d.observations.filter(r=>r.id!=='credit_transfers');
  const kinds=Object.fromEntries(flowKinds(d,2024).map(k=>[k.id,k]));
  assert.equal(kinds.payments.value,null);assert.equal(kinds.payments.ofGDP,null);
  assert.equal(kinds.spending.value,7250000);assert.equal(kinds.spending.ofGDP,7250000/7500000);
  assert.ok(flowKinds(null,null).every(k=>k.value===null&&k.ofGDP===null));
});
