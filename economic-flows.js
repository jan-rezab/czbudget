import {createEconomicOverview,translateOverview} from '/economic-atlas-overview.js?v=5ebc7055cfc827f77a26a18d13a036a044c514c8f70574977380094f216c6336';
import {METRICS, TRANSACTIONS, BALANCE_VIEWS, balanceBridge, validateRelease, observation, borderModel, sectorModel, availableYears, preferredYear, ledgerRows, bopReconciliation, currentAccountSteps, householdModel, flowKinds, annualLedgerRows, serializeLedgerCSV} from '/lib/economic-flow-model.mjs?v=c0c7ea07aadbb0277875a3eb21f0aff83e91877cbfb66c65be89ec1cff8a6dc4';

// This adapter owns accounting labels and observations. PSDPlot owns geometry.
window.PSDEconomicAtlasReady = (async () => {
  const root = document.querySelector('#economic-atlas');
  if (!root) return false;
  const $ = id => document.getElementById(id);
  const lang = () => document.documentElement.lang === 'cs' ? 'cs' : 'en';
  const tr = (en, cs) => lang() === 'cs' ? cs : en;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const label = item => item[lang()];
  const billion = value => Number.isFinite(value) ? new Intl.NumberFormat(lang(), {maximumFractionDigits: 1}).format(value / 1000).replace('-','−') : '—';
  const exact = value => Number.isFinite(value) ? new Intl.NumberFormat(lang(), {maximumFractionDigits: 10}).format(value) : '—';
  const calculated = value => Number.isFinite(value) ? new Intl.NumberFormat(lang(), {maximumFractionDigits: 6}).format(value) : '—';
  const unit = () => tr('CZK bn', 'mld. Kč');
  const groups = {all:['All measures','Všechny ukazatele'],production:['Production & expenditure','Produkce a výdaje'],external:['Rest of the world','Zahraničí'],income:['Income & saving','Důchody a úspory'],government:['Government','Vláda'],finance:['Financial accounts','Finanční účty'],money:['Money stocks','Peněžní zásoba'],payments:['Payment activity','Platební provoz']};
  const bases = {accrual:['Annual · accrual','Roční · akruální'],net_financial:['Annual · net flow','Roční · čistý tok'],stock:['Year-end stock','Stav ke konci roku'],payment:['Annual · payments','Roční · platby'],settlement:['Annual · settlement','Roční · vypořádání']};
  const basis = key => tr(...(bases[key] || bases.accrual));
  const originals = new Map([...document.querySelectorAll('[data-copy]')].map(el => [el.dataset.copy,el.textContent]));
  const cs = {
    balanceIntro:'Propojte dva koncové stavy s transakcemi během roku. Výdaje, finanční transakce a změny hodnoty majetku měří různé věci.',balanceSelect:'Finanční rozvaha',balanceCoverage:'Celá ekonomika S1 · nekonsolidované účty · včetně pohledávek mezi rezidentskými sektory · miliardy Kč',balanceCaption:'Sloupce stavů začínají na nule. Plovoucí sloupce ukazují změny; přerušované čáry propojují navazující úrovně. Výpočet z údajů Eurostatu, nikoli součet plateb.',detailCoverageTitle:'Úroveň detailu',countryDetailTitle:'Zahraniční protistrany',countryDetailText:'Tento atlas rozlišuje druh toku a finanční nástroj. Úplné rozdělení podle partnerských zemí zde zatím není publikováno.',industryDetailTitle:'Odvětví a dodavatelské řetězce',industryDetailText:'Tabulky FIGARO propojují země a odvětví. Měří produkční vazby a přidanou hodnotu, nikoli jednotlivé peněžní platby.',figaroLink:'Prozkoumat tabulky FIGARO ↗',currencyNote:'Částky jsou vyjádřeny v Kč. Jde o společnou vykazovací jednotku, nikoli rozdělení plateb vypořádaných v korunách, eurech či dolarech. Původní jednotky a případný přepočet jsou uvedeny u každého pozorování.',skip:'Přejít k ekonomickým tokům',sourcesAccounts:'ČSÚ · národní a sektorové účty ↗',sourcesCNB:'ČNB · platební bilance ↗',sourcesEuro:'Eurostat · harmonizované české účty ↗',crossFinanceTitle:'Zahraniční financování a aktiva v zahraničí',crossFinanceIntro:'Zahraniční investoři pořizují česká aktiva; čeští rezidenti pořizují aktiva v zahraničí. Tyto položky finančního účtu měří čisté transakce v jednotlivých nástrojích, nikoli hrubé hotovostní platby.',investmentCaption:'Vlevo zahraniční peníze investované nebo půjčené do Česka, vpravo české peníze investované nebo půjčené do zahraničí. Záporná částka znamená, že se víc vybralo nebo splatilo, než přibylo. Diagram nepropojuje konkrétní investice.',eyebrow:'EKONOMICKÝ ATLAS',country:'Česko',year:'Rok',borderNav:'Přes hranice',grossLink:'Zobrazit hrubé příjmy a výdaje',grossMore:'Hrubé příjmy a výdaje',borderKicker:'02 / HRANICE ZEMĚ',borderTitle:'Peněžní toky přes české hranice',flowUnit:'Miliardy Kč za rok',pause:'Pozastavit pohyb',domesticKicker:'03 / DOMÁCÍ OBĚH',domesticIntro:'Mzda je výdajem zaměstnavatele a příjmem domácnosti. Vyberte transakci a zobrazte účtované výdaje a příjmy jednotlivých sektorů včetně zahraničí.',financeKicker:'04 / PENÍZE, FINANCE A PLATBY',financeIntro:'Peněžní zásoba, finanční transakce a platební obrat odpovídají na různé otázky. Jejich součty se překrývají a musí zůstat oddělené.',stockLabel:'KE KONCI ROKU',moneyTitle:'Peněžní zásoba',moneyIntro:'M1 je součástí M2 a M2 je součástí M3. Jde o postupně širší definice držených peněz.',netLabel:'BĚHEM ROKU · ČISTÉ TOKY',fundingTitle:'Financování ekonomiky',fundingIntro:'Pořízení finančních aktiv a vznik závazků se účtují odděleně. Čisté toky neukazují každé čerpání a splátku.',paymentLabel:'BĚHEM ROKU · HRUBÉ TOKY',paymentsTitle:'Platební systém',paymentsIntro:'Úhrady a karty zahrnují i podnikové platby. Obrat vypořádání se překrývá s klientskými platbami; výběry hotovosti neměří hotovostní nákupy.',evidenceKicker:'06 / OTEVŘETE ÚČTY',metricGroup:'Skupina ukazatelů',download:'Stáhnout roční přehled ↓',methodTitle:'Účetní metodika',methodCopy:'Národní účty a platební bilance používají akruální účetnictví. Finanční toky jsou zpravidla čisté; platební statistiky hrubé; stavy se vztahují k určitému datu. Chybějící hodnoty zůstávají chybějící. Žádné odhadnuté dvoustranné platby, žádný umělý vyrovnávací tok a žádný součet napříč těmito vrstvami.',sourcesTitle:'Primární zdroje',footer:'Peněžní toky Česka · Hodnoty zdrojů zachovány',
    wageNav:'Mzda domácnosti',kindsNav:'Příjmy, výdaje, půjčky, platby',domesticNav:'Kdo platí a kdo dostává',accountsNav:'Podrobné účty a zdroje',ofGDP:'% HDP',
    yearsLead:'Nad čarou Česko ze zahraničí dostalo víc, než zaplatilo; pod čarou zaplatilo víc. Vyberte rok a zobrazí se jeho kroky.',
    resultSource:'Zdroj: ČNB, platební bilance, běžné ceny. Čisté kroky jsou vypočtené z publikovaných příjmů a výdajů; kvůli zaokrouhlení nemusí součet přesně sedět. Podíl na HDP: saldo ČNB dělené HDP Eurostatu za stejný rok. Jde o účet celé země se zahraničím, ne o státní rozpočet.',
    wageLead:'Sledujte mzdu: zaměstnavatel ji vyplatí, stát si část vezme, dávky něco přidají a domácnost zbytek utratí, nebo ušetří. Částky jsou součty za všechny domácnosti v miliardách korun.',
    wageSource:'Zdroj: Eurostat, roční sektorové účty a složky HDP, běžné ceny. Domácnosti zahrnují i neziskové instituce, které jim slouží. Útrata a úspory nedávají přesně příjem po zdanění; rozdíl vysvětluje poznámka níže.',wageMethod:'Jak jsou údaje o domácnostech vypočtené',
    kindsLead:'Jde o různé pohledy na tutéž ekonomiku, ne o části jednoho součtu. Jedna koruna může být mzdou, pak nákupem, pak vkladem v bance a pokaždé se přesune mezi účty. Součet řádků by ji započítal opakovaně.',
    kindsNote:'HDP je hodnota všeho, co ekonomika za rok nově vytvořila. Podíly používají HDP za stejný rok v běžných cenách. Po výběru částky uvidíte přesný zdroj a definici.',
    borderIntro:'Vše, co Česko dostalo ze zahraničí, a vše, co do zahraničí zaplatilo. Stejná barva znamená stejný druh peněz na obou stranách.',
    flowCaption:'Šířky pásů odpovídají vykázaným částkám ve společném měřítku. Příjmy a výdaje jsou nezávislé; jednotlivé platby nepárujeme. Nula nemá pás; chybějící nebo záporné částky nemají proporční pás. Po výběru částky uvidíte přesný zdroj.',
    foreignMore:'Investice, půjčky a rezervy přes hranice',domesticTitle:'Kdo platí a kdo dostává',productionTitle:'Jak se HDP vyhne dvojímu započtení',
    gdpCaption:'HDP podle toho, kdo produkci kupuje, v miliardách korun. Dovoz se odečítá, protože vznikl v zahraničí. Národní účty a platební bilance měří obchod mírně odlišně, proto se tento vývoz a dovoz liší od částek na hranici.',
    accountsTitle:'Podrobné účty a zdroje',accountsLead:'Podrobné tabulky pro čtenáře, kteří pracují s národními účty. Otevřete tu, kterou potřebujete.',
    financeTitle:'Držené peníze, financování a platby',financeFold:'Kolik peněz držíme, půjčujeme a platíme, se všemi složkami.',balanceTitle:'Finanční majetek a dluhy během roku',balanceFold:'Finanční majetek a dluhy na začátku a na konci roku.',
    systemFold:'Schematická mapa 22 vztahů. Neobsahuje částky.',historyFold:'Vyberte kterýkoli z 80 ukazatelů a zobrazte jej od roku 2015.',evidenceTitle:'Všech 80 ukazatelů se zdroji',evidenceFold:'Přesná hodnota zdroje, jednotka, období a definice každého z nich, ke stažení.'
  };
  const q = new URLSearchParams(location.search);
  let data = null, loadFailed = false;
  let transaction = TRANSACTIONS.some(t => t.id === q.get('transaction')) ? q.get('transaction') : 'D1';
  let group = Object.hasOwn(groups,q.get('group')) ? q.get('group') : 'all';
  let balance = BALANCE_VIEWS.some(v=>v.id===q.get('balance'))?q.get('balance'):'assets';
  let measure = q.get('measure')==='gdp'?'gdp':'czk';
  let selected = null, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const controllers = new Map();
  const plainTitle = () => tr('Czech money flows','Peněžní toky Česka');
  // The paint guard hides a Czech page until its words are in place. They do not
  // depend on the release, so show the page before waiting for charts and data.
  function translate() {
    document.querySelectorAll('[data-copy]').forEach(el=>{el.textContent=lang()==='cs'?(cs[el.dataset.copy]||originals.get(el.dataset.copy)):originals.get(el.dataset.copy);});
    translateOverview(lang());
    document.title=plainTitle()+' — Public Spending Data';
  }
  function markLanguage() {
    document.querySelectorAll('.lang-switch [data-lang]').forEach(button=>{const on=button.dataset.lang===lang();button.classList.toggle('active',on);button.setAttribute('aria-pressed',String(on));});
  }
  translate();
  $('atlas-title').textContent=plainTitle();
  $('atlas-steps-title').textContent=tr('From trade surplus to current-account balance','Od obchodní bilance k saldu běžného účtu');
  $('atlas-balance-years-title').textContent=tr('Current-account balance by year','Saldo běžného účtu po letech');
  window.psdLanguageReady?.();
  document.addEventListener('psd:shared-header-ready',markLanguage);
  markLanguage();
  const plot = await window.PSDPlotReady;
  try {
    const response = await fetch('/api/v1/economy/czech-flows', {signal: AbortSignal.timeout(20000)});
    if (!response.ok) throw new Error('Economic release unavailable');
    data = validateRelease(await response.json());
  } catch { loadFailed = true; }
  const years = availableYears(data);
  let year = years.includes(Number(q.get('year'))) ? Number(q.get('year')) : preferredYear(data);
  const get = id => observation(data,id,year);
  const definition = id => METRICS.find(m => m.id === id);
  const missing = () => tr('Not available in this release','V této verzi není dostupné');
  const columns = () => [
    {key:'label',label:tr('Measure / sector','Ukazatel / sektor')}, {key:'direction',label:tr('Direction','Směr')},
    {key:'year',label:tr('Year','Rok')}, {key:'value',label:tr('Normalised · CZK million','Přepočet · mil. Kč')},
    {key:'source_value',label:tr('Exact source value','Přesná hodnota zdroje')}, {key:'source_unit',label:tr('Source unit','Jednotka zdroje')},
    {key:'basis',label:tr('Basis','Účetní základ')}, {key:'source_url',label:tr('Source','Zdroj')}, {key:'calculation',label:tr('Calculation / inputs','Výpočet / vstupy')}
  ];
  function tableRow(name,row,direction='') {return {label:name,direction,year:year??'',value:row?.value??null,source_value:row?.source_value??'',source_unit:row?.source_unit??row?.unit??'',basis:row?.basis??'accrual',source_url:row?.source_url??row?.inputs?.map(r=>r.source_url).join(' | ')??'',calculation:row?.calculation??''};}
  function detail(row) {
    if (!row || row.value === null) return `<p>${esc(row?.missing_reason || missing())}</p>`;
    if(row.calculation)return `<p>${esc(tr('Calculated remainder: services imports minus residents’ travel abroad. The two branches replace total services imports; they are not added to it.','Vypočtený zbytek: dovoz služeb minus cesty rezidentů do zahraničí. Obě větve nahrazují celkový dovoz služeb; nepřičítají se k němu.'))}</p><p>${esc(row.calculation)}</p>${row.inputs.map(input=>`<details><summary>${esc(label(definition(input.id)))}</summary>${detail(input)}</details>`).join('')}`;
    const fields = [
      [tr('Period / geography','Období / území'),`${row.reference_date || row.year} · ${row.geography || 'Czechia (CZE)'}`],
      [tr('Source observation','Pozorování zdroje'),`${row.source_value} ${row.source_unit || row.unit}`],
      [tr('Normalised value','Přepočtená hodnota'),`${exact(row.value)} ${tr('CZK million','mil. Kč')}`],
      [tr('Accounting basis','Účetní základ'),basis(row.basis)],
      [tr('Coverage / definition','Rozsah / definice'),row.coverage || row.definition || tr('See the source series definition.','Viz definice zdrojové řady.')],
      [tr('Series / dataset','Řada / datová sada'),`${row.source_code} · ${row.source_dataset}`],
      [tr('Source flags','Příznaky zdroje'),row.status || tr('None reported','Neuvedeny')],
      ...(row.normalization ? [[tr('Conversion','Přepočet'),row.normalization]] : [])
    ];
    return `<dl>${fields.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl><a href="${esc(row.source_url)}" target="_blank" rel="noopener">${esc(tr('Open exact source ↗','Otevřít přesný zdroj ↗'))}</a>`;
  }
  function chart(figureId,hostId,spec,rows) {
    const figure=$(figureId),host=$(hostId);
    controllers.get(hostId)?.destroy?.();
    figure.querySelectorAll(':scope > .psd-chart-rail,:scope > .psd-chart-panel,:scope > .psd-chart-drawer').forEach(el=>el.remove());
    const controller=plot.render(host,{locale:lang(),playing,tableColumns:columns(),rows,...spec});
    controllers.set(hostId,controller);
    for(const side of ['source','recipient']){const lane=host.querySelector(`[data-flow-lane="${side}"]`);if(lane)lane.dataset.laneTitle=spec.labels?.[side]||'';}
    window.PSDChart.register({el:figure,slug:hostId,title:spec.title,accessor:controller.accessor,exports:['csv'],embeddable:false,
      source:{name:tr('Czech economic accounts · sources attached to each row','České ekonomické účty · zdroje u každého řádku'),url:location.origin+'/deep-dives/economic-flows/#evidence',table:tr('See the source column in the data table.','Viz sloupec zdroj v datové tabulce.'),extracted:data?.acquired_at || '',edition:data?.release_id || missing(),definition:spec.sourceDefinition||tr('Annual values in CZK million; visual labels in CZK billion.','Roční hodnoty v mil. Kč; popisky v mld. Kč.'),caveat:tr('Accrual accounts are not bank payments. Missing observations are not zero.','Akruální účty nejsou bankovní platby. Chybějící pozorování nejsou nuly.'),vintage:'outturn',...(spec.source||{})}});
  }
  const overview=createEconomicOverview({data,year:()=>year,chart,detail,onMetric:showMetric});
  // A link into a closed fold has to open it first.
  function openAt(id) {for(let el=$(id);el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true;}
  function showMetric(id) {group='all';renderLedger();$('atlas-filter').value='all';openAt('atlas-ledger');const row=$('atlas-ledger').querySelector(`[data-metric="${id}"]`);if(row){row.open=true;row.scrollIntoView({behavior:'smooth',block:'center'});}persist();}
  function persist() {
    const url=new URL(location.href);
    for(const [key,value] of Object.entries({lang:lang(),year,transaction,group,balance,measure:measure==='gdp'?'gdp':null}))value===null?url.searchParams.delete(key):url.searchParams.set(key,value);
    history.replaceState(null,'',url);
  }
  function mini(ids) {return ids.map(id=>`<div class="atlas-mini-row"><span>${esc(label(definition(id)))}<small>${esc(basis(definition(id).basis))}</small></span><strong>${billion(get(id)?.value)} <small>${unit()}</small></strong></div>`).join('');}
  function inspect(id) {
    const model=borderModel(data,year),item=[...model.incoming,...model.outgoing].find(row=>row.id===id);
    selected=item?id:null;
    $('atlas-inspector').innerHTML=item?`<strong>${esc(label(item))}</strong>${detail(item.observation)}`:'';
    $('atlas-border-flow').querySelectorAll('[data-flow-key]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.flowKey===id)));
  }
  function renderBorder() {
    const model=borderModel(data,year);
    const plain={primary_received:tr('Wages and investment income received','Přijaté mzdy a investiční důchody'),primary_paid:tr('Wages and investment income paid','Vyplacené mzdy a investiční důchody'),secondary_received:tr('Transfers received','Přijaté transfery'),secondary_paid:tr('Transfers paid','Vyplacené transfery')};
    const node=(row,side)=>({id:row.id,nodeId:side+'-'+row.id,label:plain[row.id]||label(row),amount:row.observation?.value==null?null:row.observation.value/1000,unit:unit(),meta:row.id==='imports_travel'?tr('Personal & business trips · services','Soukromé a služební cesty · služby'):row.observation?.calculation?tr('Services less travel · calculated','Služby bez cest · výpočet'):tr('Current account · accrued','Běžný účet · akruální'),selected:selected===row.id});
    const sources=model.incoming.map(r=>node(r,'in')),recipients=model.outgoing.map(r=>node(r,'out'));
    chart('atlas-border-figure','atlas-border-flow',{type:'funding-flow',proportional:true,title:tr('Across the Czech border','Přes české hranice'),sources,recipients,routeNodes:[{nodeId:'czechia',id:'czechia',label:tr('Czechia','Česko'),meta:tr('Resident economy\nHouseholds · businesses · government · finance','Rezidentská ekonomika\nDomácnosti · podniky · vláda · finance')}],
      edges:[...sources.map(n=>({from:n.nodeId,to:'czechia',kind:'contribution'})),...recipients.map(n=>({from:'czechia',to:n.nodeId,kind:'transfer'}))],labels:{source:tr('Receipts from abroad','Příjmy ze zahraničí'),route:tr('Country boundary','Hranice země'),recipient:tr('Payments to abroad','Výdaje do zahraničí'),share:''},onSelect:(_kind,id)=>inspect(id),onClear:()=>{selected=null;$('atlas-inspector').replaceChildren();}},
      [...model.incoming.map(r=>tableRow(label(r),r.observation,'credit')),...model.outgoing.map(r=>tableRow(label(r),r.observation,'debit'))]);
    const tones=id=>id.includes('goods')?'#899c44':/services|travel/.test(id)?'#699aa5':id.startsWith('primary')?'#be8b60':'#9785b5';
    bandList('atlas-border-list',[{kind:'source',title:tr('Receipts from abroad','Příjmy ze zahraničí'),nodes:sources},{kind:'recipient',title:tr('Payments to abroad','Výdaje do zahraničí'),nodes:recipients}],tones,(_side,id)=>inspect(id));
    const stats=[[tr('Current-account receipts','Příjmy běžného účtu'),model.totalIn],[tr('Current-account payments','Výdaje běžného účtu'),model.totalOut],[tr('Reported current-account balance','Vykázané saldo běžného účtu'),model.reported]];
    let note=tr('Receipts less payments = current-account balance. It is not the change in the money supply. Totals above are calculated only when all four components are present.','Příjmy minus výdaje = saldo běžného účtu. Nejde o změnu peněžní zásoby. Součty výše počítáme pouze při dostupnosti všech čtyř složek.');
    note+=' '+(model.travelSplit?tr('Services imports are split into residents’ travel abroad and other services. Travel includes personal and business visits: accommodation, meals, local transport and shopping. International passenger fares remain in other services. Residence, not citizenship, defines this measure.','Dovoz služeb je rozdělen na cesty rezidentů do zahraničí a ostatní služby. Cesty zahrnují soukromé i služební pobyty: ubytování, stravování, místní dopravu a nákupy. Mezinárodní jízdné zůstává v ostatních službách. Rozhoduje rezidentství, nikoli občanství.'):tr('A verified travel breakdown is not available for this year; services imports remain combined.','Pro tento rok není dostupné ověřené členění cest; dovoz služeb zůstává sloučený.'));
    if(model.computed!==null&&model.reported!==null)note+=' '+tr('Calculated balance: ','Vypočtené saldo: ')+billion(model.computed)+' '+unit()+tr('; difference from reported: ','; rozdíl proti vykázanému: ')+calculated(model.computed-model.reported)+' '+tr('CZK million.','mil. Kč.');
    $('atlas-current-account').innerHTML=stats.map(([name,value])=>`<div><small>${esc(name)}</small><strong>${billion(value)}</strong><small>${unit()}</small></div>`).join('')+`<p>${esc(note)}</p>`;
    $('atlas-external-finance').innerHTML=`<p>${esc(tr('Financial-account values follow BPM6: net acquisition of assets less net incurrence of liabilities. Positive balances mean net lending abroad. Financial transactions are separate from the current account; a negative net figure is not a gross inflow. Reserve transactions exclude valuation changes.','Finanční účet používá BPM6: čisté pořízení aktiv minus čistý vznik závazků. Kladné saldo znamená čisté půjčky do zahraničí. Finanční transakce jsou oddělené od běžného účtu; záporná čistá hodnota není hrubým přílivem. Transakce s rezervami nezahrnují přecenění.'))}</p>`+mini(['capital_received','capital_paid','capital_account','financial_account','direct_investment','portfolio_investment','financial_derivatives','other_investment','reserve_assets','errors_omissions','external_assets','external_liabilities','net_external_position']);
    if(selected)inspect(selected);
  }
  // The answer first: what trade earned, and what income and transfers left of it.
  function renderResult() {
    const model=currentAccountSteps(data,year),whole=value=>new Intl.NumberFormat(lang(),{maximumFractionDigits:Math.abs(value)<10000?1:0}).format(Math.abs(value)/1000);
    const signed=value=>value==null?'—':new Intl.NumberFormat(lang(),{minimumFractionDigits:1,maximumFractionDigits:1}).format(value).replace('-','−');
    const trade=model.trade<0,deficit=model.balance<0;
    $('atlas-title').textContent=model.complete?tr(`Czech money flows: a CZK ${whole(model.trade)} bn trade ${trade?'deficit':'surplus'}, ${deficit?'a ':''}CZK ${whole(model.balance)} bn ${deficit?'deficit ':''}after income and transfers`,`Peněžní toky Česka: obchodní ${trade?'schodek':'přebytek'} ${whole(model.trade)} mld. Kč, po důchodech a transferech ${deficit?'schodek ':''}${whole(model.balance)} mld. Kč`):plainTitle();
    const names={goods:tr('Goods, net','Zboží, čistě'),services:tr('Services, net','Služby, čistě'),trade:trade?tr('Trade deficit','Obchodní schodek'):tr('Trade surplus','Obchodní přebytek'),income:tr('Wages and investment income, net','Mzdy a investiční důchody, čistě'),transfers:tr('Transfers, net','Transfery, čistě'),balance:tr('Current-account balance','Saldo běžného účtu')};
    const heading=(id,text)=>{$(id).innerHTML=`${esc(text)} <small>${esc(unit())}</small>`;};
    heading('atlas-steps-title',`${trade?tr('From trade deficit to current-account balance','Od obchodního schodku k saldu běžného účtu'):tr('From trade surplus to current-account balance','Od obchodního přebytku k saldu běžného účtu')}${year?', '+year:''}`);
    const share=(value,y=year)=>{const gdp=observation(data,'gdp',y)?.value;return Number.isFinite(value)&&gdp>0?100*value/gdp:null;},percent=value=>signed(value).replace('−','')+(lang()==='cs'?' %':'%');
    const amount=value=>`${lang()==='cs'?'':'CZK\u00a0'}${signed(Math.abs(value)/1000)}\u00a0${tr('bn','mld. Kč')}`,ofGDP=share(model.balance);
    $('atlas-lead').textContent=!model.complete?'':(trade?tr(`In ${year} Czechia paid ${amount(model.trade)} more for goods and services from other countries than it earned by selling its own abroad. `,`V roce ${year} Česko zaplatilo za zboží a služby z jiných zemí o ${amount(model.trade)} víc, než utržilo za vlastní prodej do zahraničí. `):tr(`In ${year} Czechia earned ${amount(model.trade)} more by selling goods and services abroad than it paid for those it bought there. `,`V roce ${year} Česko utržilo za zboží a služby prodané do zahraničí o ${amount(model.trade)} víc, než zaplatilo za ty nakoupené. `))
      +(deficit?tr(`After wages, profits, interest and transfers crossing the border both ways, it was short by ${amount(model.balance)}`,`Po započtení mezd, zisků, úroků a transferů oběma směry mu chybělo ${amount(model.balance)}`):tr(`After wages, profits, interest and transfers crossing the border both ways, ${amount(model.balance)} was left`,`Po započtení mezd, zisků, úroků a transferů oběma směry zbylo ${amount(model.balance)}`))
      +(ofGDP===null?'.':tr(`, or ${percent(ofGDP)} of gross domestic product (GDP), the value of everything the economy newly produced that year.`,`, tedy ${percent(ofGDP)} hrubého domácího produktu (HDP), hodnoty všeho, co ekonomika v tom roce nově vytvořila.`));
    const tone=(value,total)=>total?(value<0?'#7d1f25':'#5f6a2a'):value<0?'#c93237':'#a8b63f';
    const pairs={goods:['exports_goods','imports_goods'],services:['exports_services','imports_services'],income:['primary_received','primary_paid'],transfers:['secondary_received','secondary_paid']};
    const steps=model.steps.map(step=>{
      const inputs=(pairs[step.id]||(step.id==='balance'?['current_account']:[])).map(get).filter(Boolean),row=step.id==='balance'?inputs[0]:{value:step.value,source_unit:'CZK_million',inputs,calculation:step.id==='trade'?tr('Goods, net + services, net','Zboží, čistě + služby, čistě'):inputs.map(input=>`${label(definition(input.id))} (${input.value})`).join(' − ')};
      return {...tableRow(names[step.id],row,step.total?'balance':'net'),total:step.total,plot:step.value===null?null:step.value/1000,start:step.start===null?null:step.start/1000};
    });
    const empty=tr('The balance for this year is not available','Saldo pro tento rok není dostupné');
    const history=[...years].reverse().map(y=>{const row=observation(data,'current_account',y);return {...tableRow(String(y),row,'balance'),year:y,czk:Number.isFinite(row?.value)?row.value/1000:null,gdp:share(row?.value,y),plot:measure==='gdp'?share(row?.value,y):Number.isFinite(row?.value)?row.value/1000:null};});
    const known=history.filter(row=>row.plot!==null),extremes=known.length?[Math.min(...known.map(row=>row.plot)),Math.max(...known.map(row=>row.plot))]:[];
    $('atlas-result').hidden=!known.length;
    chart('atlas-steps-figure','atlas-steps',{type:'bar',title:$('atlas-steps-title').textContent,baseKey:'start',valueAxis:false,wrapLabels:true,valueLabels:true,height:16+steps.length*(matchMedia('(max-width:650px)').matches?46:37),emptyLabel:empty,
      fields:[{key:'plot',label:unit(),color:'#a8b63f',format:signed}],valueLabelFormat:(value,row)=>(row.total||value<0?'':'+')+signed(value),rowColor:row=>tone(row.plot,row.total)},model.complete?steps:[]);
    const inGDP=measure==='gdp',yearsHead=(id,text)=>{$(id).innerHTML=`${esc(text)} <small>${esc(inGDP?tr('% of GDP','% HDP'):unit())}</small>`;};
    $('atlas-measure').setAttribute('aria-label',tr('Unit of the chart','Jednotka grafu'));$('atlas-measure').querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.measure===measure)));$('atlas-measure').querySelector('[data-measure=czk]').textContent=unit();
    yearsHead('atlas-balance-years-title',history.length?`${names.balance}, ${history[0].year}–${history.at(-1).year}`:tr('Current-account balance by year','Saldo běžného účtu po letech'));
    chart('atlas-balance-years-figure','atlas-balance-years',{type:'column',title:tr('Current-account balance by year. Select a year to show it above.','Saldo běžného účtu po letech. Vyberte rok a zobrazí se výše.'),valueAxis:false,compact:true,height:190,emptyLabel:empty,
      tableColumns:[...columns(),{key:'gdp',label:tr('% of GDP, calculated','% HDP, výpočet')}],fields:[{key:'plot',label:names.balance,color:'#a8b63f',format:(_value,row)=>`${signed(row.czk)} ${unit()} · ${row.gdp===null?'—':signed(row.gdp)+(lang()==='cs'?' %':'%')} ${tr('of GDP','HDP')}`}],rowColor:row=>tone(row.plot,row.year===year),columnLabel:row=>row.year===year||extremes.includes(row.plot)?signed(row.plot):'',
      onSelect:row=>{if(row.year===year)return;year=row.year;render();persist();$('atlas-balance-years').querySelector(`[data-point="${history.findIndex(item=>item.year===year)}"]`)?.focus({preventScroll:true});}},history);
  }
  function renderWage() {
    const model=householdModel(data,year),per100=Math.round(model.spentPer100);
    $('atlas-wage-title').textContent=model.complete?tr(`Households spent CZK ${per100} of every 100 after tax and saved ${100-per100} in ${year}`,`Domácnosti v roce ${year} utratily ${per100} ze 100 korun po zdanění a ${100-per100} ušetřily`):tr('A household’s wage','Mzda domácnosti');
    const names={wages:tr('Wages','Mzdy'),taxes:tr('Taxes and insurance','Daně a pojištění'),benefits:tr('Pensions and benefits','Důchody a dávky'),other:tr('Other income','Ostatní příjmy'),income:tr('Income after tax','Příjem po zdanění'),spending:tr('Spending','Útrata'),saving:tr('Saving','Úspory')};
    const words={wages:tr('Employers pay them, including the health and social insurance they add for each employee.','Vyplácejí je zaměstnavatelé, včetně zdravotního a sociálního pojištění, které za zaměstnance odvádějí.'),
      taxes:tr('Income taxes and contributions for pensions, health care and unemployment, both the employer’s and the employee’s part. The self-employed and pensioners pay some of them too, so this is not the share taken from wages alone.','Daně z příjmů a odvody na důchody, zdravotnictví a nezaměstnanost, část zaměstnavatele i zaměstnance. Něco platí i živnostníci a důchodci, nejde tedy jen o podíl ze mzdy.'),
      benefits:tr('Money the state pays back to households: pensions, sickness pay, parental allowance and other cash benefits.','Peníze, které domácnostem vyplácí stát: důchody, nemocenská, rodičovský příspěvek a další peněžní dávky.'),
      other:tr('Own business, interest, dividends and housing. It includes the rent that owners save by living in their own home.','Vlastní podnikání, úroky, dividendy a bydlení. Patří sem i nájem, který lidé ušetří tím, že bydlí ve svém.'),
      income:tr('What households can use. Statisticians call it gross disposable income.','Co mohou domácnosti použít. Statistici tomu říkají hrubý disponibilní důchod.'),
      spending:tr('It becomes the sales of shops, landlords and services at home and abroad. Those sales pay the next wages.','Stane se tržbou obchodů, pronajímatelů a služeb doma i v zahraničí. Z tržeb se platí další mzdy.'),
      saving:tr('Income not spent on consumption. It may pay for a home, repay a loan or stay in the bank; this figure does not say which.','Příjem, který se nespotřeboval. Může jít na bydlení, splátku půjčky nebo zůstat v bance; z údaje to nepoznáme.')};
    const fixed=value=>new Intl.NumberFormat(lang(),{minimumFractionDigits:1,maximumFractionDigits:1}).format(value).replace('-','−');
    const published={income:'household_income',spending:'household_consumption',saving:'household_saving'};
    const rows=model.steps.map((step,i)=>{const row=published[step.id]?get(published[step.id]):{value:step.value,source_unit:'CZK_million',inputs:(model.inputs[step.id]||[]).filter(Boolean),calculation:step.id==='other'?tr('Income after tax less the three lines above','Příjem po zdanění minus tři předchozí řádky'):(model.inputs[step.id]||[]).filter(Boolean).map(input=>`${input.transaction} ${input.direction}: ${input.source_value}`).join('; ')};
      return {...tableRow(`${i+1}  ${names[step.id]}`,row,step.total?'balance':step.value<0?'uses':'resources'),id:step.id,total:step.total,plot:step.value/1000,start:step.start/1000};});
    chart('atlas-wage-figure','atlas-wage-chart',{type:'bar',title:$('atlas-wage-title').textContent,baseKey:'start',valueAxis:false,wrapLabels:true,valueLabels:true,height:16+rows.length*(matchMedia('(max-width:650px)').matches?46:40),emptyLabel:tr('The household accounts for this year are not complete','Účty domácností pro tento rok nejsou úplné'),
      fields:[{key:'plot',label:unit(),color:'#a8b63f',format:fixed}],valueLabelFormat:(value,row)=>(row.total||value<0?'':'+')+fixed(value),rowColor:row=>row.total?'#5f6a2a':row.plot<0?'#c93237':'#a8b63f'},rows);
    $('atlas-wage-path').innerHTML=model.steps.map(step=>`<li><b>${esc(names[step.id])}</b><span>${esc(words[step.id])}</span></li>`).join('');
    $('atlas-wage-method').hidden=!model.complete;
    if(model.complete)$('atlas-wage-note').textContent=tr(`Sectors S14 and S15, ESA 2010, current prices, accrual: income counts when it is earned, not when the cash arrives. Wages are compensation of employees (D.1). Taxes and insurance are current taxes (D.5) and net social contributions (D.61). Benefits are D.62 and exclude public services such as schools and hospitals. Other income is calculated as income after tax less the three published lines: ${billion(model.business)} from business and housing, ${billion(model.property)} net property income (D.4) and ${billion(model.transfers)} net other transfers (D.7), ${unit()}. The share spent divides consumption by consumption plus saving. Spending and saving differ from income after tax by ${billion(model.pension)} ${unit()}. The accounts add savings built up in pension funds (D.8) to income before splitting it. This data release does not list D.8 separately, so the difference may also contain revisions between the two Eurostat tables.`,`Sektory S14 a S15, ESA 2010, běžné ceny, akruálně: příjem se počítá, když vznikne, ne když dorazí peníze. Mzdy jsou náhrady zaměstnancům (D.1). Daně a pojištění jsou běžné daně (D.5) a čisté sociální příspěvky (D.61). Dávky jsou D.62 a nezahrnují veřejné služby, například školy a nemocnice. Ostatní příjmy jsou vypočtené jako příjem po zdanění minus tři publikované řádky: ${billion(model.business)} z podnikání a bydlení, ${billion(model.property)} čisté důchody z vlastnictví (D.4) a ${billion(model.transfers)} čisté ostatní transfery (D.7), ${unit()}. Podíl útraty dělí spotřebu součtem spotřeby a úspor. Útrata a úspory se od příjmu po zdanění liší o ${billion(model.pension)} ${unit()}. Účty před rozdělením k příjmu přičítají úspory v penzijních fondech (D.8). Tato datová verze D.8 samostatně neuvádí, rozdíl proto může obsahovat i revize mezi oběma tabulkami Eurostatu.`);
  }
  function renderKinds() {
    const kinds=flowKinds(data,year),payments=kinds.find(kind=>kind.id==='payments');
    const firstYear=ids=>Math.min(...years.filter(y=>ids.every(id=>Number.isFinite(observation(data,id,y)?.value))));
    const times=kind=>kind.ofGDP===null?'—':kind.ofGDP>=2?`${new Intl.NumberFormat(lang(),{maximumFractionDigits:0}).format(kind.ofGDP)}× ${tr('GDP','HDP')}`:`${new Intl.NumberFormat(lang(),{maximumFractionDigits:0}).format(kind.ofGDP*100)}${lang()==='cs'?' %':'%'} ${tr('of GDP','HDP')}`;
    $('atlas-kinds-title').textContent=payments.ofGDP===null?tr('Income, spending, lending and payments count different things','Příjmy, výdaje, půjčky a platby měří různé věci'):tr(`Bank transfers were ${Math.round(payments.ofGDP)} times GDP in ${year}, but they are not income`,`Bankovní převody v roce ${year} dosáhly ${Math.round(payments.ofGDP)}násobku HDP, příjmem ale nejsou`);
    const text={
      income:[tr('Income','Příjmy'),tr('What people, businesses and the state in Czechia earned, including from abroad','Co lidé, podniky a stát v Česku vydělali, včetně příjmů ze zahraničí'),tr('Gross national income','Hrubý národní důchod'),tr('Mostly the same crowns as spending: what one buys, another earns.','Většinou tytéž koruny jako výdaje: co jeden koupí, druhý vydělá.'),'domestic',tr('Who pays and who receives','Kdo platí a kdo dostává')],
      spending:[tr('Spending','Výdaje'),tr('Final purchases: consumption and investment','Konečné nákupy: spotřeba a investice'),tr('Household and government consumption plus investment, calculated','Spotřeba domácností a vlády plus investice, výpočet'),tr('Materials that businesses buy from each other are left out. Imported goods are included.','Materiál, který podniky nakupují mezi sebou, tu není. Dovezené zboží zde je.'),'atlas-gdp-figure',tr('GDP by buyer','HDP podle kupujících')],
      lending:[tr('Lending','Půjčky a financování'),tr('New loans, deposits, bonds and shares, minus repayments','Nové půjčky, vklady, dluhopisy a akcie minus splátky'),tr('Net new liabilities of the whole economy','Čisté nové závazky celé ekonomiky'),tr('It changes who owes whom. Borrowed money is not income.','Mění, kdo komu dluží. Půjčené peníze nejsou příjem.'),'atlas-financing-detail',tr('Financing in detail','Podrobné financování')],
      payments:[tr('Payments','Platby'),tr('Every bank transfer sent, whatever its purpose','Všechny odeslané bankovní převody bez ohledu na účel'),tr('Credit transfers by clients other than banks','Úhrady klientů mimo banky'),tr('The same money counts each time it moves, including business invoices and financial trades.','Tytéž peníze se počítají při každém přesunu, včetně faktur firem a finančních obchodů.'),'atlas-payments-detail',tr('Payments in detail','Podrobné platby')],
      held:[tr('Money held','Držené peníze'),tr('Cash, deposits and similar short-term holdings on 31 December','Hotovost, vklady a podobné krátkodobé prostředky k 31. prosinci'),tr('Broad money, M3','Široké peníze, M3'),tr('A balance on one day, not a flow during the year.','Stav k jednomu dni, ne tok během roku.'),'atlas-money-detail',tr('Money held in detail','Podrobně o držených penězích')]};
    const head=[tr('Kind','Druh'),tr('What it counts','Co měří'),tr('Amount','Částka'),tr('Compared with GDP','V porovnání s HDP'),tr('Why it cannot be added to the others','Proč ji nelze sčítat s ostatními')];
    $('atlas-kinds').innerHTML=`<table><thead><tr>${head.map(cell=>`<th scope="col">${esc(cell)}</th>`).join('')}</tr></thead><tbody>${kinds.map(kind=>{const [name,what,series,why,target,link]=text[kind.id];return `<tr data-kind="${kind.id}"><th scope="row">${esc(name)}</th><td>${esc(what)}<small>${esc(series)}</small></td><td data-head="${esc(head[2])}">${kind.value===null?`<span>${esc(firstYear(kind.ids)>year?tr(`Published from ${firstYear(kind.ids)}`,`Zveřejněno od roku ${firstYear(kind.ids)}`):missing())}</span>`:`<button type="button" data-metric-link="${kind.ids[0]}">${billion(kind.value)} <small>${unit()}</small></button>`}</td><td data-head="${esc(head[3])}">${esc(times(kind))}</td><td>${esc(why)} <a href="#${target}">${esc(link)}</a></td></tr>`;}).join('')}</tbody></table>`;
  }
  // Phones get the two sides of a flow as lists instead of an 850 px diagram.
  function bandList(hostId,sides,tones,onSelect) {
    const all=sides.flatMap(side=>side.nodes.map(node=>node.amount)).filter(Number.isFinite),top=Math.max(0,...all);
    $(hostId).innerHTML=sides.map(side=>`<h4>${esc(side.title)} <small>${esc(unit())}</small></h4><ul>${side.nodes.map(node=>`<li><button type="button" data-band="${esc(node.id)}" data-side="${side.kind}"><span>${esc(node.label)}</span><b>${node.amount===null?'—':new Intl.NumberFormat(lang(),{maximumFractionDigits:1}).format(node.amount)}</b>${top>0&&node.amount>0?`<i style="width:${100*node.amount/top}%;background:${tones(node.id)}"></i>`:''}</button></li>`).join('')}</ul>`).join('');
    $(hostId).onclick=event=>{const button=event.target.closest('[data-band]');if(button)onSelect(button.dataset.side,button.dataset.band);};
  }
  function renderInvestment() {
    const reconciliation=bopReconciliation(data,year);
    $('atlas-bop-identity').innerHTML=`<strong>${esc(tr('The balance-of-payments identity','Rovnice platební bilance'))}</strong><p>${esc(tr('Current account + capital account + net errors and omissions = financial account.','Běžný účet + kapitálový účet + čisté chyby a opomenutí = finanční účet.'))}</p><p>${reconciliation.values.map(billion).join(' · ')} ${unit()} · ${esc(tr('Reconciliation difference: ','Rozdíl při ověření: '))}${calculated(reconciliation.gap)} ${esc(tr('CZK million','mil. Kč'))}</p>`;
    const incoming=['direct_liabilities','portfolio_liabilities','derivative_liabilities','other_liabilities'];
    const outgoing=['direct_assets','portfolio_assets','derivative_assets','other_assets','reserve_assets'];
    const shortNames={direct:['Direct investment','Přímé investice'],portfolio:['Portfolio investment','Portfoliové investice'],derivative:['Derivatives','Deriváty'],other:['Other investment','Ostatní investice'],reserve:['Reserve assets','Rezervní aktiva']};
    const node=id=>({id,nodeId:'financial-'+id,label:tr(...shortNames[id.split('_')[0]]),amount:get(id)?.value==null?null:Number((get(id).value/1000).toFixed(1)),unit:unit(),meta:tr('Net for the year','Čistě za rok')});
    const sources=incoming.map(node),recipients=outgoing.map(node);
    chart('atlas-investment-figure','atlas-investment-flow',{type:'funding-flow',title:tr('Cross-border financing','Přeshraniční financování'),sources,recipients,routeNodes:[{nodeId:'financial-account',id:'financial-account',label:tr('Financing','Financování'),meta:tr('Assets − liabilities = financial-account balance','Aktiva − pasiva = saldo finančního účtu')}],edges:[...sources.map(n=>({from:n.nodeId,to:'financial-account',kind:'contribution'})),...recipients.map(n=>({from:'financial-account',to:n.nodeId,kind:'transfer'}))],labels:{source:tr('Foreign money put into Czechia','Zahraniční peníze vložené do Česka'),route:tr('Czech economy','Česká ekonomika'),recipient:tr('Czech money put abroad','České peníze vložené do zahraničí'),share:''},onSelect:(_kind,id)=>{$('atlas-investment-flow').querySelector('.psd-funding-inspection').innerHTML=`<strong>${esc(label(definition(id)))}</strong>${detail(get(id))}`;}},[...incoming.map(id=>tableRow(label(definition(id)),get(id),'net liabilities')),...outgoing.map(id=>tableRow(label(definition(id)),get(id),'net assets'))]);
  }
  function renderDomestic() {
    $('atlas-transactions').innerHTML=TRANSACTIONS.map(t=>`<button type="button" data-transaction="${t.id}" aria-pressed="${t.id===transaction}">${esc(label(t))}</button>`).join('');
    const model=sectorModel(data,year,transaction),title=label(TRANSACTIONS.find(t=>t.id===transaction));
    const node=(row,direction)=>({id:row.id,nodeId:direction+'-'+row.id,label:label(row),amount:row.observation?.value==null?null:row.observation.value/1000,unit:unit(),meta:tr(direction==='uses'?'Recorded use':'Recorded resource',direction==='uses'?'Účtované užití':'Účtovaný zdroj')});
    const pickSector=(kind,id)=>{const row=(kind==='source'?model.uses:model.resources).find(r=>r.id===id);$('atlas-domestic-detail').innerHTML=`<strong>${esc(label(row))} · ${esc(title)}</strong>${detail(row.observation)}`;};
    $('atlas-domestic-detail').replaceChildren();
    const sources=model.uses.map(r=>node(r,'uses')),recipients=model.resources.map(r=>node(r,'resources'));
    chart('atlas-domestic-figure','atlas-domestic-flow',{type:'funding-flow',proportional:true,title,sources,recipients,routeNodes:[{nodeId:'transaction',id:'transaction',label:title,meta:transaction}],edges:[...sources.map(n=>({from:n.nodeId,to:'transaction',kind:'contribution'})),...recipients.map(n=>({from:'transaction',to:n.nodeId,kind:'transfer'}))],labels:{source:tr('Who pays','Kdo platí'),route:'',recipient:tr('Who receives','Kdo dostává'),share:''},onSelect:pickSector},[...model.uses.map(r=>tableRow(label(r),r.observation,'uses')),...model.resources.map(r=>tableRow(label(r),r.observation,'resources'))]);
    const sectorTones={S11:'#899c44',S12:'#699aa5',S13:'#be8b60',S14_S15:'#9785b5',S2:'#88988a'};
    bandList('atlas-domestic-list',[{kind:'source',title:tr('Who pays','Kdo platí'),nodes:sources},{kind:'recipient',title:tr('Who receives','Kdo dostává'),nodes:recipients}],id=>sectorTones[id],pickSector);
    $('atlas-domestic-caption').textContent=tr(`ESA 2010 transaction ${transaction}, ${year??'—'}. `,`Transakce ESA 2010 ${transaction}, ${year??'—'}. `)+tr('Band widths share one scale and show each sector’s reported total. Sector accounts do not identify which sector paid each recipient. The centre pools one transaction; arrows do not imply bilateral amounts. Uses and resources include the rest of the world. Accrued or imputed entries need not be cash payments. A dash means the source reports no amount for that sector.','Šířky pásů mají společné měřítko a ukazují vykázaný součet každého sektoru. Účty neurčují, který sektor zaplatil konkrétnímu příjemci. Střed spojuje jednu transakci; šipky nevyjadřují dvoustranné částky. Užití a zdroje zahrnují zahraničí. Akruální nebo imputované položky nemusí představovat hotovostní platby. Pomlčka znamená, že zdroj pro daný sektor částku neuvádí.')+(model.difference===null?'':tr(' Recorded uses less resources: ',' Vykázaná užití minus zdroje: ')+exact(model.difference)+' '+tr('CZK million.','mil. Kč.'));
  }
  function renderProduction() {
    const [output,inputs,added]=['output','intermediate','gva'].map(id=>get(id)?.value);
    $('atlas-production-lead').textContent=[output,inputs,added].every(Number.isFinite)?tr(`In ${year} Czech producers made goods and services worth CZK ${billion(output)} bn. Of that, CZK ${billion(inputs)} bn was used up in making other products. Only the remaining CZK ${billion(added)} bn is new value; adding taxes and subtracting subsidies on products gives GDP.`,`V roce ${year} čeští výrobci vytvořili zboží a služby za ${billion(output)} mld. Kč. Z toho ${billion(inputs)} mld. Kč se spotřebovalo při výrobě dalších produktů. Novou hodnotou je jen zbylých ${billion(added)} mld. Kč; po přičtení daní a odečtení dotací na produkty vyjde HDP.`):'';
    $('atlas-production-equation').innerHTML=['output','intermediate','gva'].map(id=>`<div><small>${esc(label(definition(id)))}</small><strong>${billion(get(id)?.value)}</strong><small>${unit()}</small></div>`).join('');
    const ids=['household_consumption','government_consumption','investment','exports','imports'],short={household_consumption:tr('Households','Domácnosti'),government_consumption:tr('Government','Vláda'),investment:tr('Investment','Investice'),exports:tr('Exports','Vývoz'),imports:tr('Imports, subtracted','Dovoz, odečítá se')};
    const rows=ids.map(id=>({...tableRow(short[id],get(id)),plot:get(id)?.value==null?null:get(id).value/1000*(id==='imports'?-1:1)}));
    chart('atlas-gdp-figure','atlas-gdp-chart',{type:'bar',title:tr('GDP = consumption + government + investment + exports − imports','HDP = spotřeba + vláda + investice + vývoz − dovoz'),valueAxis:false,wrapLabels:true,height:16+rows.length*40,fields:[{key:'plot',label:unit(),color:'#a8b63f',format:value=>value==null?'—':new Intl.NumberFormat(lang(),{minimumFractionDigits:1,maximumFractionDigits:1}).format(value).replace('-','−')}],valueLabels:true},rows);
  }
  function renderBalance() {
    const model=balanceBridge(data,year,balance),names=[tr('Opening balance','Počáteční stav'),tr('Transactions','Transakce'),tr('Other changes','Ostatní změny'),tr('Closing balance','Konečný stav')];
    $('atlas-balance-select').innerHTML=BALANCE_VIEWS.map(v=>`<option value="${v.id}"${v.id===balance?' selected':''}>${esc(label(v))}</option>`).join('');
    const values=[model.opening?.value??null,model.transactions?.value??null,model.residual,model.closing?.value??null];
    const short=[tr('Opening','Začátek'),tr('Transactions','Transakce'),tr('Other','Ostatní'),tr('Closing','Konec')];
    const rows=values.map((value,i)=>({...tableRow(short[i],[model.opening,model.transactions,null,model.closing][i]),year:i===0?(year?year-1:''):year??'',value,source_value:i===2?'':([model.opening,model.transactions,null,model.closing][i]?.source_value??''),basis:i===2?'calculated residual':i===0||i===3?'stock':'net_financial',source_url:i===2?'':([model.opening,model.transactions,null,model.closing][i]?.source_url??''),plot:model.complete?value/1000:null,start:model.complete?(i===1?values[0]/1000:i===2?(values[0]+values[1])/1000:0):null,step:i}));
    $('atlas-balance-equation').innerHTML=rows.map((row,i)=>`<div class="${i===2?'is-derived':''}"><small>${esc(names[i])}</small><strong>${billion(row.value)}</strong><span>${esc(i===0?`${year?year-1:'—'} · ${tr('year end','konec roku')}`:i===3?`${year??'—'} · ${tr('year end','konec roku')}`:i===2?tr('Calculated residual','Vypočtené reziduum'):tr('Published annual net flow','Vykázaný roční čistý tok'))}</span></div>`).join('');
    $('atlas-balance-status').textContent=model.complete?tr('Opening + net transactions + other changes = closing. The residual is calculated as closing − opening − transactions; it includes revaluations, other volume changes and any statistical differences. It is not a payment flow.','Počáteční stav + čisté transakce + ostatní změny = konečný stav. Reziduum je vypočteno jako konečný stav − počáteční stav − transakce; zahrnuje přecenění, ostatní změny objemu a případné statistické rozdíly. Nejde o platební tok.'):tr('This bridge needs the previous year’s closing balance and both current-year observations. Missing inputs leave the bridge incomplete.','Tento přehled vyžaduje konečný stav předchozího roku a obě pozorování běžného roku. Chybějící vstupy zůstávají chybějící.');
    const show=i=>{$('atlas-balance-detail').innerHTML=i===2?`<h3>${esc(tr('Other changes · calculated','Ostatní změny · výpočet'))}</h3><p>${esc(tr('Inputs in CZK million:','Vstupy v mil. Kč:'))} ${exact(values[3])} − (${exact(values[0])}) − (${exact(values[1])}) = ${exact(model.residual)}.</p><p>${esc(tr('Select the opening balance, transactions or closing balance for each exact source observation.','Vyberte počáteční stav, transakce nebo konečný stav a zobrazte přesné pozorování zdroje.'))}</p>`:`<h3>${esc(names[i])}</h3>${detail([model.opening,model.transactions,null,model.closing][i])}`;};
    chart('atlas-balance-figure','atlas-balance-chart',{type:'column',title:label(model.view),baseKey:'start',unit:unit(),height:330,fields:[{key:'plot',label:tr('Amount','Částka'),color:'#819644',format:v=>v==null?'—':new Intl.NumberFormat(lang(),{maximumFractionDigits:1}).format(v)+' '+unit()}],rowColor:row=>row.step===2?'#ae8fbd':row.step===1?'#a2b955':'#334b3a',emptyLabel:tr('A complete bridge is not available for this year','Úplný přehled pro tento rok není dostupný'),onSelect:row=>show(row.step),sourceDefinition:tr('Czech total economy S1, non-consolidated financial accounts. Includes claims between resident sectors. Other changes are calculated from the three cited observations.','Celá česká ekonomika S1, nekonsolidované finanční účty. Včetně pohledávek mezi rezidentskými sektory. Ostatní změny jsou výpočtem ze tří citovaných pozorování.')},rows);
    show(3);
  }
  function renderLedger() {
    const all=ledgerRows(data,year),rows=all.filter(m=>group==='all'||m.group===group),count=all.filter(m=>Number.isFinite(m.observation?.value)).length;
    $('atlas-coverage').textContent=tr(`${count} / ${all.length} measures available · ${year??'—'}`,`${count} / ${all.length} dostupných ukazatelů · ${year??'—'}`);
    $('atlas-ledger').innerHTML=rows.map(m=>`<details class="atlas-ledger-row${Number.isFinite(m.observation?.value)?'':' is-missing'}" data-metric="${m.id}"><summary><span>${esc(label(m))}</span><span class="atlas-ledger-value">${billion(m.observation?.value)} <small>${unit()}</small></span><span class="atlas-ledger-basis">${esc(basis(m.basis))}</span></summary><div class="atlas-ledger-detail">${detail(m.observation)}</div></details>`).join('');
  }
  function render() {
    translate();
    document.querySelector('.atlas-nav').setAttribute('aria-label',tr('Atlas sections','Oddíly atlasu'));
    $('atlas-transactions').setAttribute('aria-label',tr('Transaction type','Druh transakce'));
    $('atlas-status').textContent=loadFailed?tr('No verified annual release is available yet. This view shows the accounting structure; dashes mean missing observations, never zero.','Ověřená roční datová verze zatím není dostupná. Zobrazení ukazuje účetní strukturu; pomlčky znamenají chybějící pozorování, nikdy nulu.'):data?.synthetic?tr('TEST FIXTURE · invented numbers for interface verification. Not Czech economic observations.','TESTOVACÍ DATA · smyšlená čísla pro ověření rozhraní. Nejde o údaje české ekonomiky.'):'';
    $('atlas-year').innerHTML=years.length?years.map(y=>`<option value="${y}"${y===year?' selected':''}>${y}</option>`).join(''):'<option>—</option>';
    $('atlas-year').disabled=!years.length;
    renderResult();renderWage();renderKinds();renderBorder();renderInvestment();renderDomestic();renderProduction();renderBalance();overview.render();
    $('atlas-money').innerHTML=['m3','m2','m1'].map(id=>`<div><small>${esc(label(definition(id)))}</small><strong>${billion(get(id)?.value)} <small>${unit()}</small></strong></div>`).join('');
    $('atlas-financing').innerHTML=mini(['asset_transactions','liability_transactions','net_lending']);
    $('atlas-payments').innerHTML=mini(['credit_transfers','direct_debits','card_payments','emoney','cash_withdrawals','certis']);
    $('atlas-filter').innerHTML=Object.entries(groups).map(([key,names])=>`<option value="${key}"${key===group?' selected':''}>${esc(tr(...names))}</option>`).join('');
    $('atlas-release').textContent=data?`${tr('Release','Verze')}: ${data.release_id} · ${data.acquired_at||''}`:tr('No data release published.','Datová verze není publikována.');
    $('atlas-download').disabled=!data;renderLedger();motion();root.dataset.ready='true';
  }
  function motion(){controllers.forEach(c=>c.setPlaying?.(playing));$('atlas-motion').textContent=playing?tr('Pause motion','Pozastavit pohyb'):tr('Play motion','Spustit pohyb');$('atlas-motion').setAttribute('aria-pressed',String(!playing));}
  root.addEventListener('click',event=>{
    const link=event.target.closest('a[href^="#"]');if(link)openAt(link.hash.slice(1));
    const value=event.target.closest('[data-metric-link]');if(value)showMetric(value.dataset.metricLink);
    const mode=event.target.closest('[data-measure]');if(mode){measure=mode.dataset.measure;renderResult();persist();}
  });
  const arrive=()=>{const id=location.hash.slice(1);if(id&&$(id)){openAt(id);$(id).scrollIntoView();}};
  addEventListener('hashchange',arrive);
  $('atlas-motion').addEventListener('click',()=>{playing=!playing;motion();});
  $('atlas-balance-select').addEventListener('change',e=>{balance=e.target.value;renderBalance();persist();});
  $('atlas-year').addEventListener('change',event=>{year=Number(event.target.value);render();persist();});
  $('atlas-filter').addEventListener('change',event=>{group=event.target.value;renderLedger();persist();});
  $('atlas-transactions').addEventListener('click',event=>{const button=event.target.closest('[data-transaction]');if(button){transaction=button.dataset.transaction;renderDomestic();persist();$('atlas-transactions').querySelector(`[data-transaction="${transaction}"]`).focus();}});
  $('atlas-download').addEventListener('click',()=>{
    const csv=serializeLedgerCSV(annualLedgerRows(data,year,lang()));
    const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),anchor=document.createElement('a');anchor.href=url;anchor.download=`czech-economic-atlas-${year}.csv`;anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  window.addEventListener('psdlanguagechange',()=>{render();markLanguage();persist();});
  window.addEventListener('pagehide',()=>controllers.forEach(c=>c.destroy?.()),{once:true});
  render();persist();arrive();return true;
})().catch(error=>{
  console.error('Economic atlas unavailable',error);
  window.psdLanguageReady?.();
  document.getElementById('atlas-status').textContent=document.documentElement.lang==='cs'?'Interaktivní atlas není dostupný. Zdroje jsou uvedeny níže.':'The interactive atlas is unavailable. Primary sources are listed below.';
  return false;
});
