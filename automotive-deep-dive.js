import { REGIONS, monthlySeries, monthLabel, tradeRoutes, diagramRoutes, rankOrigins, originSeries, marketSuppliers } from './lib/automotive.mjs?v=1eea2d3e3babd50843b34cf6472ef30f4ab6151c2e1c30b0de45d60244a1e0f3';
const $ = id => document.getElementById(id);
const lang = document.documentElement.lang === 'en' ? 'en' : 'cs';
const tr = (cs,en) => lang === 'en' ? en : cs;
const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const names = { USA:tr('USA','United States'),EU27:tr('Evropská unie','European Union'),CHN:tr('Čína','China'),ROW:tr('Zbytek světa','Rest of world') };
const styles = { USA:{color:'#5f6157',dash:'7 4'},EU27:{color:'#171918',dash:''},CHN:{color:'#a8b63f',dash:''},ROW:{color:'#a4a59b',dash:'2 5'} };
const titles = { vehicles:tr('Osobní a lehká vozidla','Passenger & light vehicles'),trucks:tr('Těžká nákladní vozidla','Heavy trucks'),parts:tr('Autodíly','Auto parts') };
const definitions = { vehicles:tr('HS 8703 + lehká nákladní vozidla do 5 t','HS 8703 + light goods vehicles up to 5 t'),trucks:tr('Silniční tahače + nákladní vozidla nad 5 t','Road tractors + goods vehicles over 5 t'),parts:tr('Základní skupina dílů a příslušenství · HS 8708','Core parts & accessories · HS 8708') };
const units = {value:tr('mld. běžných USD','Current USD, billions'),share:tr('% dovozu','% of imports'),index:tr('První zobrazený měsíc = 100','First displayed month = 100')};
// Sentence forms for each product group: heading noun, and the noun inside a sentence.
const goods = {
  vehicles:{title:tr('Dovoz osobních a lehkých vozidel podle země původu','Car and light vehicle imports by country of origin'),noun:tr('dovozu aut','car imports')},
  trucks:{title:tr('Dovoz těžkých nákladních vozidel podle země původu','Heavy truck imports by country of origin'),noun:tr('dovozu těžkých nákladních vozidel','heavy truck imports')},
  parts:{title:tr('Dovoz autodílů podle země původu','Auto parts imports by country of origin'),noun:tr('dovozu autodílů','auto parts imports')},
};
const narrow = () => window.matchMedia('(max-width:800px)').matches;
const scopeName = () => state.scope === 'all' ? tr('Veškerý přeshraniční obchod','All cross-border trade') : tr('Bez obchodu mezi zeměmi EU','Without trade between EU countries');
const scopeQualifier = () => state.scope === 'all' ? tr('obchod mezi zeměmi EU započten','trade between EU countries counted') : tr('obchod mezi zeměmi EU vynechán','trade between EU countries left out');
const scopeExcludes = () => state.scope === 'all' ? tr('Domácí prodeje; kódy mimo uvedenou definici.','Domestic sales; codes outside the stated definition.') : tr('Vnitrounijní obchod, domácí prodeje a kódy mimo uvedenou definici.','Intra-EU trade, domestic sales and codes outside the stated definition.');
const scopeCaveat = () => state.scope === 'all' ? tr('Zahrnuje dodávky mezi zeměmi EU. Comtrade nemá srovnatelné domácí prodeje pro USA, Čínu ani jednotlivé země EU.','Includes deliveries between EU countries. Comtrade has no comparable domestic sales for the US, China or individual EU countries.') : tr('Obchod uvnitř EU je vyloučen, protože Comtrade nezachycuje srovnatelné domácí prodeje v USA nebo Číně.','Intra-EU trade is excluded because Comtrade does not capture comparable domestic US or Chinese sales.');
// Only the choices that bend a comparison need a warning beside the switch.
const scopeNote = () => state.scope === 'external' ? tr('Obchod mezi zeměmi EU je vynechán. Hodí se to pro srovnání EU s USA a Čínou: prodeje uvnitř USA nebo Číny nepřekračují hranici, takže v datech také chybějí. U zemí EU tím ale zmizí dodavatelé z EU, například Německo.','Trade between EU countries is left out. This suits comparing the EU with the United States and China: sales inside the US or China never cross a border, so they are missing too. For EU buyers it hides suppliers from the EU, such as Germany.') : state.geography === 'regions' ? tr('Dodávky mezi zeměmi EU jsou započteny, ale prodeje uvnitř USA nebo Číny nepřekračují hranici a v datech chybějí. EU proto vedle nich vypadá větší.','Deliveries between EU countries are counted, but sales inside the US or China never cross a border and are missing. The EU therefore looks larger beside them.') : '';
/** What the numbers cover, stated beside every chart and table. */
const basis = (market=state.market) => [market==='ALL'?tr(`${data.panel.length} dovozních trhů, ne celý svět`,`${data.panel.length} importing markets, not the whole world`):`${countryName(market)}: ${tr('jen dovoz, bez domácí výroby','imports only, not goods made at home')}`,state.segment==='parts'?tr('hodnota v dolarech, ne počet kusů','value in US dollars, not number of items'):tr('hodnota v dolarech, ne počet vozidel','value in US dollars, not number of vehicles'),scopeQualifier()].join(' · ');
const basisLine = market => `<p class="auto-basis">${esc(basis(market))}</p>`;
const fmt = (value,digits=1) => value == null ? '—' : new Intl.NumberFormat(lang,{maximumFractionDigits:digits,minimumFractionDigits:digits}).format(value);
let data;
const params = new URLSearchParams(location.search);
let state = {market:params.get('market') || 'ALL',metric:params.get('metric') || 'share',scope:params.get('scope') || (params.get('geography')==='regions'?'external':'all'),start:params.get('start'),end:params.get('end'),segment:params.get('segment') || 'vehicles',flowPeriod:params.get('flowPeriod'),geography:params.get('geography') || 'countries',origin:params.get('origin') || 'ALL'};
function translate(){
  document.querySelectorAll('[data-cs][data-en]').forEach(node=>node.textContent=node.dataset[lang]);
  document.title=tr('Obchod s auty a nákladními vozy','Car and truck trade')+' — Public Spending Data';
  $('auto-segments').setAttribute('aria-label',tr('Skupina výrobků','Product group'));
  document.querySelector('meta[name=description]').content=tr('Které země dodávají auta, těžká nákladní vozidla a autodíly na 29 dovozních trhů, měsíc po měsíci. Data UN Comtrade.','Which countries supply cars, heavy trucks and auto parts to 29 importing markets, month by month. UN Comtrade data.');
  document.querySelectorAll('a[href^="../"]').forEach(a=>{const u=new URL(a.href);u.searchParams.set('lang',lang);a.href=u.href;});
}
function syncURL(){
  const url=new URL(location.href);
  for(const [key,value] of Object.entries(state))url.searchParams.set(key,value);
  history.replaceState(null,'',url);
}
/** Set a control and mark its option, so the styled menus that mirror it show the same label. */
function setControl(id,value){
  const select=$(id);
  for(const option of select.options)option.toggleAttribute('selected',option.value===value);
  select.value=value;select.disabled=false;
}
const lowerThe = {USA:'the United States',GBR:'the United Kingdom',NLD:'the Netherlands',PHL:'the Philippines',ARE:'the United Arab Emirates',HKG:'Hong Kong'};
const inSentence = code => lang==='en'&&lowerThe[code] || countryName(code);
const capital = text => text.charAt(0).toUpperCase()+text.slice(1);
const joinNames = list => new Intl.ListFormat(lang==='en'?'en-GB':'cs-CZ',{type:'conjunction'}).format(list);
// Origins the site's country list does not carry: UN residual groups and small territories.
const residualNames = {UNALLOCATED:tr('Původ neuveden','Origin not stated'),HKG:tr('Hongkong','Hong Kong'),MAC:tr('Macao','Macao'),E19:tr('Ostatní Evropa, blíže neurčeno','Other Europe, not specified'),F19:tr('Ostatní Afrika, blíže neurčeno','Other Africa, not specified'),S19:tr('Ostatní Asie, blíže neurčeno','Other Asia, not specified'),'X2 ':tr('Svobodná pásma','Free zones'),'_X ':tr('Neurčené oblasti','Areas not specified')};
const territories = {ABW:'AW',AIA:'AI',ASM:'AS',BLM:'BL',BMU:'BM',CCK:'CC',COK:'CK',CUW:'CW',CXR:'CX',CYM:'KY',ESH:'EH',FRO:'FO',GIB:'GI',GRL:'GL',GUM:'GU',HMD:'HM',IOT:'IO',MNP:'MP',MSR:'MS',NCL:'NC',NFK:'NF',NIU:'NU',PCN:'PN',PYF:'PF',SGS:'GS',SHN:'SH',SPM:'PM',SXM:'SX',TCA:'TC',TKL:'TK',UMI:'UM',VGB:'VG',WLF:'WF'};
function countryName(code){
  if(residualNames[code])return residualNames[code];
  if(territories[code])return new Intl.DisplayNames([lang],{type:'region'}).of(territories[code]);
  return window.PSDCountryNames?.name(code,lang) || data.origins?.find(o=>o.code===code)?.name || data.markets.find(m=>m.code===code)?.name || code;
}
// Chart labels on a phone have room for about ten characters.
const shortNames = {KOR:tr('J. Korea','S. Korea'),USA:'USA',GBR:tr('Británie','UK'),UNALLOCATED:tr('Neuvedeno','Not stated')};
const percent = (value,digits=1) => value==null?'—':`${fmt(value,digits)}${tr('\u00a0%','%')}`;
const sourceLine = () => `<p class="auto-source-line">${tr('Zdroj','Source')}: <a href="#method">UN Comtrade · ${tr('dovoz podle původu','imports by origin')}</a> · ${tr('Staženo','Retrieved')} ${esc(data.source.retrieved_at.slice(0,10))}</p>`;
const exportCaption = title => `${title}\n${basis()}\n${tr('Zdroj','Source')}: UN Comtrade, ${tr('staženo','retrieved')} ${data.source.retrieved_at.slice(0,10)} · publicspendingdata.org`;
const sourceSpec = extra => ({name:'UN Comtrade',url:data.source.url,table:data.source.table,extracted:data.source.retrieved_at,vintage:'outturn',edition:data.source.archive_id,definition:definitions[state.segment],excludes:scopeExcludes(),caveat:scopeCaveat()+' '+extra});
/** Replace a chart card so its rail, source drawer and definition always match the selection. */
function freshCard(id,className){const old=$(id),card=document.createElement('article');card.id=id;card.className=className;if(old)old.replaceWith(card);return card;}
function plotInto(host,spec){
  window.PSDPlotReady.then(renderer=>{if(host.isConnected)renderer.render(host,{locale:lang==='en'?'en-GB':'cs-CZ',...spec});}).catch(error=>{if(host.isConnected)host.textContent=`Chart error: ${error.message}`;});
}
/** A round share reads as words; every other share stays a number. */
function shareWords(value){
  if(value>=47&&value<50)return tr('téměř polovinu','nearly half');
  if(value>=50&&value<50.5)return tr('polovinu','half');
  return percent(value,0);
}
function headline(ranked){
  const leaders=ranked.top.slice(0,3);
  if(!leaders.length)return tr('Pro tento výběr není vykázaný dovoz','No imports are reported for this selection');
  const share=shareWords(leaders.reduce((sum,row)=>sum+row.share,0)),suppliers=joinNames(leaders.map(row=>inSentence(row.origin))),all=state.market==='ALL',noun=goods[state.segment].noun;
  if(lang==='en')return `${capital(suppliers)} ${leaders.length>1?'supply':'supplies'} ${share} of ${noun} in ${all?`${data.panel.length} markets`:inSentence(state.market)}`;
  const verb=leaders.length>1?'zajišťují':'zajišťuje';
  return all?`${capital(share)} ${noun} na ${data.panel.length} trhů ${verb} ${suppliers}`:`${countryName(state.market)}: ${share} ${noun} ${verb} ${suppliers}`;
}
function heroNote(ranked){
  if(!ranked.total)return '';
  if(state.market!=='ALL'){
    const month=monthLabel(state.flowPeriod,lang),unknown=ranked.unallocated.share;
    return tr(`Dovoz za ${month}: ${money(ranked.total)}.`,`Imports in ${month}: ${money(ranked.total)}.`)+(unknown>=1?tr(` U ${percent(unknown,0)} hodnoty dovozní země neuvedla původ, takže blízká místa v pořadí nejsou jistá.`,` The importer did not state the origin of ${percent(unknown,0)} of that value, so close places in the ranking are uncertain.`):'');
  }
  const buyer=marketSuppliers(data,{segment:state.segment,period:state.flowPeriod,scope:state.scope})[0];
  const absent=['DEU','FRA','GBR','CHN'].filter(code=>!data.panel.includes(code)),part=percent(buyer.total/ranked.total*100,0);
  const first=tr(`Největší odběratel je ${countryName(buyer.market)}: ${money(buyer.total)} z celkových ${money(ranked.total)} (${part}). Jeho dodavatelé proto v pořadí váží nejvíc.`,`${capital(inSentence(buyer.market))} buys ${money(buyer.total)} of the ${money(ranked.total)} (${part}), so its suppliers weigh most.`);
  return absent.length?`${first} ${tr(`Mezi ${data.panel.length} trhy nejsou: ${absent.map(countryName).join(', ')}.`,`${capital(joinNames(absent.map(inSentence)))} ${absent.length>1?'are':'is'} not among the ${data.panel.length} buying markets.`)}`:first;
}
/** Origin is the word readers most often take for the brand's home. */
function originNote(){
  const thing={vehicles:tr('auto','car'),trucks:tr('nákladní vozidlo','truck'),parts:tr('díl','part')}[state.segment],made=state.segment==='parts'?tr('vyrobený','made'):tr('vyrobené','made');
  return tr(`Země původu je místo výroby, ne domov značky: ${thing} německé značky ${made} v Mexiku se počítá k Mexiku.`,`Country of origin means where the ${thing} was made, not where the brand is from: a German-brand ${thing} made in Mexico counts as Mexico.`)+(state.scope==='all'?tr(' U obchodu mezi zeměmi EU to může být země, která zboží odeslala.',' For trade between EU countries it can be the country that sent the goods.'):'');
}
/** One click from the overview to a single buyer, and back. */
function drawShortcuts(){
  const codes=state.market==='ALL'?['CZE','USA','JPN','AUS'].filter(code=>data.panel.includes(code)):['ALL'];
  $('auto-shortcuts').innerHTML=(state.market==='ALL'?`<span>${tr('Odkud dováží jedna země:','Where one country’s imports come from:')}</span>`:'')+codes.map(code=>`<button type="button" data-market="${code}">${code==='ALL'?tr(`← Zpět na všech ${data.panel.length} trhů`,`← Back to all ${data.panel.length} markets`):esc(countryName(code))}</button>`).join('');
}
function drawRanking(){
  const ranked=rankOrigins(data,{segment:state.segment,period:state.flowPeriod,market:state.market,scope:state.scope});
  $('auto-headline').textContent=headline(ranked);
  $('auto-hero-note').textContent=heroNote(ranked);$('auto-origin-note').textContent=originNote();drawShortcuts();
  const card=freshCard('automotive-imports-by-origin','auto-ranking'),month=monthLabel(state.flowPeriod,lang),small=narrow();
  const label=code=>small&&shortNames[code]||countryName(code);
  const rows=ranked.top.map((row,index)=>({...row,label:label(row.origin),full:countryName(row.origin),kind:index<3?'leader':'country'}));
  if(ranked.other.value>0)rows.push({...ranked.other,origin:'OTHER_ORIGINS',label:tr('Ostatní','All others'),full:tr('Ostatní země','All other countries'),kind:'rest'});
  if(ranked.unallocated.value>0)rows.push({...ranked.unallocated,origin:'UNALLOCATED',label:shortNames.UNALLOCATED,full:countryName('UNALLOCATED'),kind:'rest'});
  card.innerHTML=`<h2>${goods[state.segment].title}, ${month}${state.market==='ALL'?'':' · '+esc(countryName(state.market))}</h2>${basisLine()}<div class="auto-ranking-plot">${rows.length?'':`<p class="auto-empty">${tr('Pro tento výběr nejsou dostupné vykázané toky.','No reported routes are available for this selection.')}</p>`}</div>${sourceLine()}`;
  if(rows.length){
    const host=card.querySelector('.auto-ranking-plot');
    // The bar plot has a fixed 75 px value column; leave room inside the plot for longer labels.
    const text=row=>`${money(row.value).replace(/\s?US\$/,lang==='cs'?'':'$&')} · ${percent(row.share,0)}`;
    const wide=host.clientWidth,plotWidth=Math.max(80,wide-8-(wide-8<600?100:170)-75),need=Math.max(...rows.map(row=>text(row).length))*(small?6.4:7.4)-62;
    const max=Math.max(...rows.map(row=>row.value))*plotWidth/Math.max(plotWidth*.45,plotWidth-Math.max(0,need));
    plotInto(host,{type:'bar',rows,fields:[{key:'value',label:tr('Dovoz','Imports'),color:'#a8b63f',format:(value,row)=>`${money(value)} · ${percent(row.share)}`}],rowColor:row=>row.kind==='leader'?'#a8b63f':row.kind==='country'?'#8b8d83':'#55584f',valueLabels:true,valueLabelFormat:(value,row)=>text(row),yDomain:{min:0,max,ticks:[]},title:goods[state.segment].title,height:rows.length*(small?36:38)+78});
  }
  window.PSDChart.register({el:card,slug:card.id,title:`${goods[state.segment].title} · ${month}`,embeddable:false,exportCaption:exportCaption(`${goods[state.segment].title}, ${month}`),exports:['csv','png'],rows:()=>rows.map(row=>({period:state.flowPeriod,scope:scopeName(),market:marketScope(),origin:row.full,origin_code:row.origin,value_usd:row.value,share_percent:row.share})),columns:[{key:'period',label:tr('Měsíc','Month')},{key:'scope',label:tr('Rozsah obchodu','Trade scope')},{key:'market',label:tr('Trh','Market')},{key:'origin',label:tr('Původ','Origin')},{key:'origin_code',label:tr('Kód původu','Origin code')},{key:'value_usd',label:'USD',numeric:true},{key:'share_percent',label:'%',numeric:true}],source:sourceSpec(tr('Stálá skupina dovozních trhů, běžné USD (CIF), bez sezónního očištění.','Fixed importing-market panel, current USD (CIF), no seasonal adjustment.'))});
}
const marketScope = () => state.market==='ALL'?`${data.panel.length} ${tr('dovozních trhů','importing markets')}`:countryName(state.market);
/** China plus the three largest other suppliers of the latest shown month; or the four regions. */
function trendSeries(){
  if(state.geography==='regions')return {fields:REGIONS.map(code=>({key:code,label:names[code],...styles[code]})),points:monthlySeries(data,state).find(s=>s.segment===state.segment).points};
  const rivals=rankOrigins(data,{segment:state.segment,period:state.end,market:state.market,scope:state.scope}).top.map(row=>row.origin).filter(code=>code!=='CHN').slice(0,3);
  const looks=[{color:'#171918',dash:''},{color:'#6b6d64',dash:'7 4'},{color:'#a4a59b',dash:'2 4'}];
  return {fields:[{key:'CHN',label:names.CHN,color:'#a8b63f',dash:''},...rivals.map((code,i)=>({key:code,label:countryName(code),...looks[i]}))],points:originSeries(data,{...state,origins:['CHN',...rivals]})};
}
function trendCopy(points){
  const noun=goods[state.segment].noun,range=`${monthLabel(state.start,lang)} ${tr('až','to')} ${monthLabel(state.end,lang)}`,where=state.market==='ALL'?'':` · ${countryName(state.market)}`;
  const nominative={vehicles:'Dovoz aut',trucks:'Dovoz těžkých nákladních vozidel',parts:'Dovoz autodílů'}[state.segment];
  const title=state.metric==='value'?tr(`${nominative} podle původu, ${range}`,`${capital(noun)} by origin, ${range}`):state.metric==='index'?tr(`Vývoj ${noun} podle původu, ${range}`,`Change in ${noun} by origin, ${range}`):state.geography==='regions'?tr(`Podíly regionů na ${noun}, ${range}`,`Regional shares of ${noun}, ${range}`):tr(`Podíl Číny na ${noun}, ${range}`,`China’s share of ${noun}, ${range}`);
  const china=points.filter(point=>Number.isFinite(point.displayed.CHN)),show=point=>`${state.metric==='share'?percent(point.displayed.CHN):state.metric==='value'?money(point.values.CHN):fmt(point.displayed.CHN)} (${monthLabel(point.period,lang)})`;
  let line='';
  if(china.length>1){
    const first=china[0],last=china.at(-1),peak=china.reduce((best,point)=>point.displayed.CHN>best.displayed.CHN?point:best);
    const subject=state.metric==='share'?tr('Podíl Číny byl','China’s share was'):state.metric==='value'?tr('Dovoz z Číny měl hodnotu','Imports from China were worth'):tr('Dovoz z Číny měl index','The index of imports from China was');
    line=`${subject} ${show(first)} ${tr('a','and')} ${show(last)}.`+(peak!==first&&peak!==last?tr(` Nejvyšší byl ${show(peak)}.`,` The highest was ${show(peak)}.`):'')+tr(` Tak krátká řada bez sezónního očištění k určení trendu nestačí.`,` ${china.length} months without seasonal adjustment are too few to call a trend.`);
  }
  return {title:title+where,line};
}
let trend;
function drawTrend(){
  const series=trendSeries(),fields=series.fields;
  // Small markets import tens of millions a month, which reads as 0.1 and 0.0 in billions.
  const millions=state.metric==='value'&&Math.max(...series.points.flatMap(point=>fields.map(field=>point.displayed[field.key]||0)))<1;
  const points=millions?series.points.map(point=>({...point,displayed:Object.fromEntries(fields.map(({key})=>[key,point.displayed[key]==null?null:point.displayed[key]*1000]))})):series.points;
  const unit=millions?tr('mil. běžných USD','Current USD, millions'):units[state.metric],copy=trendCopy(points);
  $('auto-trend-title').textContent=copy.title;$('auto-trend-line').textContent=copy.line;
  const card=document.createElement('article');card.className='auto-chart-card';card.id=`automotive-${state.segment}-origins-monthly`;
  const available=points.some(point=>fields.some(field=>Number.isFinite(point.displayed[field.key])));
  card.innerHTML=`${basisLine()}${available?'<div class="auto-plot" data-auto-plot></div>':`<p class="auto-empty">${tr('Pro tento výběr nejsou dostupné srovnatelné údaje.','No comparable observations are available for this selection.')}</p>`}<p class="auto-selected"></p>${sourceLine()}`;
  $('auto-charts').replaceChildren(card);
  trend={card,fields,points,available,unit};
  drawTrendPlot();
  window.PSDChart.register({el:card,slug:card.id,title:`${copy.title} · ${unit}`,embeddable:false,exportCaption:exportCaption(`${copy.title} (${unit})`),exports:['csv','png'],rows:()=>points.flatMap(point=>fields.map(field=>({period:point.period,scope:scopeName(),origin:field.label,market:marketScope(),trade_usd:point.values[field.key],value:point.displayed[field.key],unit,status:point.values[field.key]==null?tr('Chybí','Missing'):tr('Vykázáno','Reported')}))),columns:[{key:'period',label:tr('Měsíc','Month')},{key:'scope',label:tr('Rozsah obchodu','Trade scope')},{key:'origin',label:tr('Původ','Origin')},{key:'market',label:tr('Trh','Market')},{key:'trade_usd',label:'USD',numeric:true},{key:'value',label:tr('Zobrazená hodnota','Displayed value'),numeric:true},{key:'unit',label:tr('Jednotka','Unit')},{key:'status',label:tr('Stav','Status')}],source:sourceSpec(tr('Stálá skupina dovozních trhů, běžné USD (CIF), bez sezónního očištění.','Fixed importing-market panel, current USD (CIF), no seasonal adjustment.'))});
}
/** Redraws only the marks, so choosing a month keeps keyboard focus and the open table. */
function drawTrendPlot(){
  const month=monthLabel(state.flowPeriod,lang);
  trend.card.querySelector('.auto-selected').textContent=tr(`Stránka ukazuje ${month}. Jiný měsíc zvolíte přímo v grafu.`,`The page shows ${month}. Choose another month in the chart to change it.`);
  if(!trend.available)return;
  const share=state.metric==='share';
  plotInto(trend.card.querySelector('[data-auto-plot]'),{type:'line',endLabels:true,selectedLabel:month,rows:trend.points.map(point=>({label:monthLabel(point.period,lang),period:point.period,...point.displayed})),fields:trend.fields.map(field=>({...field,format:value=>share?percent(value):fmt(value)})),title:$('auto-trend-title').textContent,unit:trend.unit,height:narrow()?270:330,onSelect:row=>{state.flowPeriod=row.period;setControl('auto-flowPeriod',row.period);syncURL();drawMonth();drawTrendPlot();}});
}
let allMarkets=false;
function drawSuppliers(){
  const rows=marketSuppliers(data,{segment:state.segment,period:state.flowPeriod,scope:state.scope});
  const visible=allMarkets?rows:rows.filter((row,index)=>index<10||row.market===state.market);
  const cell=row=>row.supplier?`<td data-share><span class="auto-supplier">${esc(countryName(row.supplier.origin))} <b>${percent(row.supplier.share,0)}</b></span><span class="auto-share" aria-hidden="true"><i style="width:${Math.min(100,row.supplier.share)}%"></i></span>${row.unallocatedShare>=10?`<small>${tr(`Původ neuveden u ${percent(row.unallocatedShare,0)}`,`Origin not stated for ${percent(row.unallocatedShare,0)}`)}</small>`:''}</td>`:`<td>${tr('Bez vykázaného dovozu','No imports reported')}</td>`;
  $('auto-suppliers-title').textContent=`${tr('Od koho nakupují jednotlivé trhy','Who each market buys from')}, ${monthLabel(state.flowPeriod,lang)}`;
  // Counting each market once shows what the value ranking hides behind its largest buyer.
  const wins=new Map();for(const row of rows)if(row.supplier)wins.set(row.supplier.origin,(wins.get(row.supplier.origin)||0)+1);
  const leaders=[...wins].filter(([,count])=>count>1).sort((a,b)=>b[1]-a[1]).slice(0,4);
  $('auto-suppliers-line').textContent=leaders.length?tr(`Když každý trh počítáme jednou, největším dodavatelem je nejčastěji ${countryName(leaders[0][0])}: ${leaders[0][1]} z ${rows.length} trhů.`,`Counting each market once, the most frequent largest supplier is ${inSentence(leaders[0][0])}: ${leaders[0][1]} of ${rows.length} markets.`)+(leaders.length>1?tr(' Následují: ',' Next: ')+leaders.slice(1).map(([code,count])=>`${countryName(code)} (${count})`).join(', ')+'.':''):'';
  $('auto-suppliers').innerHTML=`${basisLine('ALL')}<table class="auto-suppliers"><thead><tr><th scope="col">${tr('Dovozní trh','Buying market')}</th><th scope="col">${tr('Dovoz','Imports')}</th><th scope="col">${tr('Největší dodavatel a jeho podíl','Largest supplier and its share')}</th></tr></thead><tbody>${visible.map(row=>`<tr${row.market===state.market?' class="is-selected"':''}><th scope="row"><button type="button" data-market="${esc(row.market)}">${esc(countryName(row.market))}</button></th><td>${row.total?money(row.total):'—'}</td>${cell(row)}</tr>`).join('')}</tbody></table>${rows.length>10?`<button type="button" class="auto-all-markets" aria-expanded="${allMarkets}">${allMarkets?tr('Zobrazit méně','Show fewer'):tr(`Zobrazit všech ${rows.length} trhů`,`Show all ${rows.length} markets`)}</button>`:''}${sourceLine()}`;
}
function drawMonth(){
  drawRanking();drawSuppliers();drawFlows();
  const n=state.market==='ALL'?data.panel.length:1;
  $('auto-status').textContent=`${n} ${tr(n===1?'dovozní trh':'dovozních trhů','importing market'+(n===1?'':'s'))} · ${monthLabel(state.flowPeriod,lang)} · ${titles[state.segment]} · ${tr('bez sezónního očištění','not seasonally adjusted')}`;
}
function draw(){
  const note=scopeNote();$('auto-scope-note').textContent=note;$('auto-scope-note').hidden=!note;
  $('auto-scope').checked=state.scope==='all';$('auto-scope').disabled=false;
  for(const button of $('auto-segments').children){button.disabled=false;button.setAttribute('aria-pressed',String(button.dataset.segment===state.segment));}
  for(const key of ['market','metric','geography','start','end'])setControl('auto-'+key,state[key]);
  const periods=data.periods.filter(p=>p>=state.start&&p<=state.end);
  $('auto-flowPeriod').innerHTML=periods.map(p=>`<option value="${p}">${monthLabel(p,lang)}</option>`).join('');
  setControl('auto-flowPeriod',state.flowPeriod);
  drawTrend();drawMonth();
}
function originName(code){
  if(code==='OTHER_ORIGINS')return tr('Ostatní původy','Other origins');
  return names[code] || countryName(code);
}
function marketName(code){return code==='OTHER_MARKETS'?tr('Ostatní trhy','Other markets'):countryName(code);}
function money(value){return new Intl.NumberFormat(lang,{style:'currency',currency:'USD',notation:'compact',minimumSignificantDigits:3,maximumSignificantDigits:3}).format(value);}
function change(key,value){
  state[key]=value;
  if(key==='geography')state.origin='ALL';
  if(state.start>state.end){if(key==='start')state.end=state.start;else state.start=state.end;}
  if(state.flowPeriod<state.start||state.flowPeriod>state.end)state.flowPeriod=state.end;
  syncURL();draw();
}
function bindControls(){
  // A saved image copies the drawing as it stands: give the dark card ink lettering for that
  // moment, and keep unused hover and playback markers out of it (see .is-exporting).
  document.addEventListener('click',event=>{
    const card=event.target.closest?.('[data-action="png"]')?.closest('[data-chart-slug]');if(!card)return;
    card.classList.add('is-exporting');setTimeout(()=>card.classList.remove('is-exporting'));
  },true);
  $('auto-controls').addEventListener('submit',event=>event.preventDefault());
  $('auto-flow-controls').addEventListener('submit',event=>event.preventDefault());
  $('auto-controls').addEventListener('change',event=>{if(['market','flowPeriod','metric','geography','scope','start','end'].includes(event.target.name))change(event.target.name,event.target.name==='scope'?(event.target.checked?'all':'external'):event.target.value);});
  $('auto-shortcuts').addEventListener('click',event=>{const button=event.target.closest('[data-market]');if(!button)return;change('market',button.dataset.market);$('auto-headline').focus({preventScroll:true});});
  $('auto-flow-controls').addEventListener('change',event=>{if(event.target.name!=='origin')return;state.origin=event.target.value;syncURL();drawFlows();});
  $('auto-segments').addEventListener('click',event=>{const button=event.target.closest('[data-segment]');if(button)change('segment',button.dataset.segment);});
  $('auto-flow-reset').addEventListener('click',()=>{state.origin='ALL';change('market','ALL');});
  $('auto-suppliers').addEventListener('click',event=>{
    if(event.target.closest('.auto-all-markets')){allMarkets=!allMarkets;drawSuppliers();$('auto-suppliers').querySelector('.auto-all-markets').focus();return;}
    const button=event.target.closest('[data-market]');if(!button)return;
    change('market',button.dataset.market);
    // The answer for the chosen market is the chart at the top, so take the reader to it.
    $('auto-controls').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
    $('auto-headline').focus({preventScroll:true});
  });
}
function drawFlows(){
  const originCodes=state.geography==='regions'?REGIONS:(data.origins || []).map(o=>o.code).sort((a,b)=>originName(a).localeCompare(originName(b),lang));
  if(state.origin!=='ALL'&&!originCodes.includes(state.origin)){state.origin='ALL';syncURL();}
  $('auto-origin').innerHTML=`<option value="ALL">${tr('Všechny původy','All origins')}</option>`+originCodes.map(code=>`<option value="${esc(code)}">${esc(originName(code))}</option>`).join('');
  setControl('auto-origin',state.origin);
  const routes=tradeRoutes(data,{segment:state.segment,period:state.flowPeriod,market:state.market,geography:state.geography,origin:state.origin,scope:state.scope});
  const total=routes.reduce((sum,r)=>sum+r.value,0);
  $('auto-flow-context').textContent=`${titles[state.segment]} · ${monthLabel(state.flowPeriod,lang)} · ${money(total)} · ${basis()}`;
  const card=freshCard('automotive-trade-origin-destination','auto-chart-card auto-flow-card');
  card.innerHTML=`<div class="auto-flow-headings"><span>${tr('Země původu / dodavatel','Country of origin / supplier')}</span><span>${tr('Dovozní trh / odběratel','Import market / buyer')}</span></div><div class="auto-flow-plot"></div><p class="auto-flow-detail" role="status">${tr('Přejeďte přes tok pro hodnotu a podíl. Kliknutím na zemi zúžíte výběr.','Hover a route for its value and share. Click a country to narrow the view.')}</p><p class="auto-source-line">${tr('Zdroj','Source')}: <a href="#method">UN Comtrade · ${tr('dovoz podle původu','imports by origin')}</a> · ${tr('Staženo','Retrieved')} ${esc(data.source.retrieved_at.slice(0,10))}</p>`;
  if(total>0)drawFlowDiagram(card,diagramRoutes(routes),total);
  else card.querySelector('.auto-flow-plot').innerHTML=`<p class="auto-empty">${tr('Pro tento výběr nejsou dostupné vykázané toky.','No reported routes are available for this selection.')}</p>`;
  window.PSDChart.register({el:card,slug:card.id,title:tr('Všechny obchodní toky','All trade routes')+' · '+titles[state.segment],embeddable:false,exportCaption:exportCaption(`${tr('Všechny obchodní toky','All trade routes')} · ${titles[state.segment]} · ${monthLabel(state.flowPeriod,lang)}`),exports:['csv','png'],rows:()=>routes.map(r=>({period:state.flowPeriod,scope:scopeName(),origin:originName(r.origin),origin_code:r.origin,market:marketName(r.market),market_code:r.market,value_usd:r.value,share_percent:total?r.value/total*100:null})),columns:[{key:'period',label:tr('Měsíc','Month')},{key:'scope',label:tr('Rozsah obchodu','Trade scope')},{key:'origin',label:tr('Původ','Origin')},{key:'origin_code',label:tr('Kód původu','Origin code')},{key:'market',label:tr('Cílový trh','Destination market')},{key:'market_code',label:tr('Kód trhu','Market code')},{key:'value_usd',label:'USD',numeric:true},{key:'share_percent',label:'%',numeric:true}],source:{name:'UN Comtrade',url:data.source.url,table:data.source.table,extracted:data.source.retrieved_at,vintage:'outturn',edition:data.source.archive_id,definition:definitions[state.segment],excludes:scopeExcludes(),caveat:scopeCaveat()+' '+tr('Diagram slučuje menší původy a trhy; tabulka a CSV zachovávají všechny vybrané toky.','The diagram combines smaller origins and markets; the table and CSV retain every selected route.')}});
}
function drawFlowDiagram(card,edges,total){
  const W=960,H=520,L=182,R=748,T=22,B=22,nodeWidth=12,padding=26;
  const nodes=dimension=>{
    const sums=new Map();for(const edge of edges)sums.set(edge[dimension],(sums.get(edge[dimension]) || 0)+edge.value);
    return [...sums].map(([code,value])=>({code,value,offset:0})).sort((a,b)=>Number(a.code.startsWith('OTHER_'))-Number(b.code.startsWith('OTHER_')) || b.value-a.value);
  };
  const origins=nodes('origin'),markets=nodes('market');
  const scale=(H-T-B-padding*(Math.max(origins.length,markets.length)-1))/total;
  for(const group of [origins,markets]){let y=T+(H-T-B-group.reduce((s,n)=>s+n.value*scale,0)-padding*(group.length-1))/2;group.forEach((node,index)=>{node.y=y;node.height=node.value*scale;node.index=index;y+=node.height+padding;});}
  const originMap=new Map(origins.map(n=>[n.code,n])),marketMap=new Map(markets.map(n=>[n.code,n]));
  edges.sort((a,b)=>originMap.get(a.origin).index-originMap.get(b.origin).index || marketMap.get(a.market).index-marketMap.get(b.market).index);
  for(const edge of edges){const node=originMap.get(edge.origin);edge.width=edge.value*scale;edge.sy=node.y+node.offset+edge.width/2;node.offset+=edge.width;}
  edges.sort((a,b)=>marketMap.get(a.market).index-marketMap.get(b.market).index || originMap.get(a.origin).index-originMap.get(b.origin).index);
  for(const edge of edges){const node=marketMap.get(edge.market);edge.ty=node.y+node.offset+edge.width/2;node.offset+=edge.width;}
  const color=code=>styles[code]?.color || styles[data.origins?.find(o=>o.code===code)?.region]?.color || '#8b8d83';
  let svg=`<svg class="auto-flow-svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(tr('Obchodní toky podle původu a cílového trhu','Trade routes by origin and destination market'))}">`;
  edges.sort((a,b)=>b.value-a.value).forEach((edge,index)=>{
    const d=`M${L+nodeWidth},${edge.sy} C${(L+R)/2},${edge.sy} ${(L+R)/2},${edge.ty} ${R},${edge.ty}`;
    const label=`${originName(edge.origin)} → ${marketName(edge.market)}: ${money(edge.value)} · ${fmt(edge.value/total*100)}%`;
    svg+=`<g class="auto-flow-route" data-route="${index}" tabindex="0" role="button" aria-label="${esc(label)}"><path class="auto-flow-link" d="${d}" stroke="${color(edge.origin)}" stroke-width="${Math.max(.5,edge.width)}"/><path class="auto-flow-hit" d="${d}" stroke-width="${Math.max(8,edge.width)}"/><title>${esc(label)}</title></g>`;
  });
  const labelNodes=(list,side)=>list.map(node=>{
    const origin=side==='origin',x=origin?L:R,name=origin?originName(node.code):marketName(node.code),label=name.length>25?name.slice(0,23)+'…':name;
    const aggregate=node.code.startsWith('OTHER_');
    return `<g class="auto-flow-node" data-side="${side}" data-code="${esc(node.code)}" ${aggregate?'':`tabindex="0" role="button"`} aria-label="${esc(name+': '+money(node.value))}"><rect x="${x}" y="${node.y}" width="${nodeWidth}" height="${Math.max(1,node.height)}" fill="${origin?color(node.code):'#171918'}"/><text x="${origin?x-10:x+nodeWidth+10}" y="${node.y+node.height/2-3}" text-anchor="${origin?'end':'start'}">${esc(label)}</text><text class="auto-flow-value" x="${origin?x-10:x+nodeWidth+10}" y="${node.y+node.height/2+13}" text-anchor="${origin?'end':'start'}">${money(node.value)}</text><title>${esc(name)}</title></g>`;
  }).join('');
  svg+=labelNodes(origins,'origin')+labelNodes(markets,'market')+'</svg>';
  card.querySelector('.auto-flow-plot').innerHTML=svg;
  const detail=card.querySelector('.auto-flow-detail');
  card.querySelectorAll('.auto-flow-route').forEach(target=>{
    const edge=edges[Number(target.dataset.route)];
    const show=()=>{card.querySelectorAll('.auto-flow-route').forEach(r=>r.classList.toggle('is-active',r===target));detail.innerHTML=`<strong>${esc(originName(edge.origin))} → ${esc(marketName(edge.market))}</strong><span>${money(edge.value)} · ${fmt(edge.value/total*100)}% ${tr('z výběru','of selected trade')}</span>`;};
    target.addEventListener('pointerenter',show);target.addEventListener('focus',show);target.addEventListener('click',show);target.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();show();}});
  });
  card.querySelectorAll('.auto-flow-node[role=button]').forEach(target=>{
    const select=()=>{if(target.dataset.side==='origin')state.origin=target.dataset.code;else state.market=target.dataset.code;syncURL();draw();};
    target.addEventListener('click',select);target.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();select();}});
  });
}

/** Sections grow once the data arrives, so a link to one of them has to land afterwards. */
async function landOnSection(){
  const target=/^#[a-z-]+$/.test(location.hash)&&$(location.hash.slice(1));
  if(!target||moved||performance.getEntriesByType('navigation')[0]?.type==='reload')return;
  await window.PSDPlotReady.catch(()=>{});
  requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!moved)target.scrollIntoView({behavior:'instant',block:'start'});}));
}
// A visitor who has already started moving keeps their place.
let moved=false;
for(const type of ['wheel','touchmove','keydown'])window.addEventListener(type,()=>{moved=true;},{once:true,passive:true});

async function init(){
  translate();
  // The static page is Czech; tell the paint guard that the chosen language is now on screen.
  window.psdLanguageReady?.();
  const response=await fetch('/data/trade/automotive-monthly.v1.json?v=20260920-scope');if(!response.ok)throw new Error(`HTTP ${response.status}`);
  data=await response.json();if(data.schema_version!=='automotive-monthly.v1'||!data.periods.length)throw new Error('Invalid automotive snapshot');
  if(!data.panel.includes(state.market))state.market='ALL';
  if(!Object.keys(units).includes(state.metric))state.metric='share';
  if(!Object.hasOwn(titles,state.segment))state.segment='vehicles';
  if(!['regions','countries'].includes(state.geography))state.geography='countries';
  if(!['external','all'].includes(state.scope))state.scope='all';
  if(!data.periods.includes(state.start))state.start=data.periods[0];if(!data.periods.includes(state.end))state.end=data.periods.at(-1);if(state.start>state.end)state.end=state.start;
  if(!data.periods.includes(state.flowPeriod)||state.flowPeriod<state.start||state.flowPeriod>state.end)state.flowPeriod=state.end;
  const markets=data.markets.map(m=>({code:m.code,name:countryName(m.code)})).sort((a,b)=>a.name.localeCompare(b.name,lang));
  $('auto-market').innerHTML=`<option value="ALL">${tr(`Všech ${data.panel.length} trhů`,`All ${data.panel.length} markets`)}</option>`+markets.map(m=>`<option value="${esc(m.code)}">${esc(m.name)}</option>`).join('');
  for(const id of ['start','end'])$('auto-'+id).innerHTML=data.periods.map(p=>`<option value="${p}">${monthLabel(p,lang)}</option>`).join('');
  // A shared link that uses a folded-away option opens the panel, so the reader sees why.
  $('auto-more').open=state.metric!=='share'||state.geography!=='countries'||state.start!==data.periods[0]||state.end!==data.periods.at(-1)||state.flowPeriod!==state.end;
  bindControls();
  $('auto-coverage-copy').textContent=tr(`Srovnání zahrnuje ${data.panel.length} dovozních trhů se stejným pokrytím původu v ${data.periods.length} měsících. Všechny zdrojové odpovědi byly ověřeny proti kontrolním součtům archivu.`,`The comparison covers ${data.panel.length} importing markets with consistent origin coverage across ${data.periods.length} months. All source responses were verified against the archive’s checksums.`);
  $('auto-market-list').textContent=markets.map(m=>m.name).join(' · ');
  syncURL();draw();
  await landOnSection();
}
init().catch(error=>{
  console.error(error);
  // Without data the page must not repeat a finding it cannot show.
  $('auto-headline').textContent=tr('Odkud se dovážejí auta','Where imported cars come from');
  $('auto-status').textContent=tr('Měsíční data se nepodařilo načíst. Zkuste stránku obnovit.','Monthly data could not be loaded. Please reload the page.');
});

document.addEventListener('click',event=>{const button=event.target.closest('[data-deep-lang]');if(!button)return;const url=new URL(location.href);url.searchParams.set('lang',button.dataset.deepLang);location.href=url.href;});

let resizeTimer,drawnWidth=window.innerWidth;window.addEventListener('resize',()=>{if(window.innerWidth===drawnWidth)return;clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{drawnWidth=window.innerWidth;if(data)draw();},100);});
