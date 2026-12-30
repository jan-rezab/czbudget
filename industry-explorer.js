(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const copy = {
    cs: {title:'Průmysl měsíc po měsíci',country:'Země',channel:'Zdroj dat',frequency:'Frekvence',period:'Období',periodM:'Měsíc',periodQ:'Čtvrtletí',periodA:'Rok',options:'Nastavení dat',measure:'Ukazatel',adjustment:'Očištění',base:'Základ indexu',structure:'Která odvětví rostou a která klesají',structureIndex:'Výroba podle odvětví ve srovnání s rokem',hint:'Odvětví jsou různě velká: velká změna v malém odvětví celkem skoro nepohne. Velikost odvětví v těchto datech není. Některá odvětví nemusí být zveřejněna a hodnoty se nesčítají.',pick:'Vyberte odvětví a uvidíte jeho vývoj.',howTo:'Co to číslo znamená ↓',volume:'Objem výroby bez vlivu cen',sibling:'Uvnitř průmyslu: zisky, investice a kapacity →',methodKicker:'Jak číst tato data',coverageLink:'Zveřejněné pokrytí (JSON) ↗',countTitle:'Objem výroby, ne tržby',countText:'Čísla ukazují, kolik průmysl vyrobil, bez vlivu cen. Nejde o tržby ani o zisk.',compareTitle:'S čím se srovnává',compareText:'Se stejným měsícem o rok dříve, takže běžné letní a zimní výkyvy srovnání nezkreslují.',adjustTitle:'Očištění',adjustText:'Kalendářní očištění zohledňuje počet pracovních dnů, sezónní očištění pravidelné výkyvy během roku.',missingTitle:'Co chybí',missingText:'Chybějící údaj zůstává prázdný. Neodhadujeme ho ani nedoplňujeme z jiného zdroje.',freshTitle:'Stáří dat',freshText:'Úřady poslední měsíce zpětně zpřesňují, zdroj proto už může uvádět jiná čísla.',sourcesTitle:'Dva zdroje, vždy jen jeden v grafu',sourcesText:'Národní úřad a Eurostat vydávají vlastní řady, které se mohou lišit. Zdroj přepnete v Nastavení dat; řady nikdy nespojujeme.',national:'Národní úřad',eurostat:'Eurostat',M:'Měsíčně',Q:'Čtvrtletně',A:'Ročně',yoy_pct:'Meziroční změna',mom_pct:'Meziměsíční změna',qoq_pct:'Mezičtvrtletní změna',index:'Index produkce',CA:'Kalendářně očištěno',NSA:'Bez očištění',SA:'Sezónně očištěno',SCA:'Sezónně a kalendářně očištěno',unknown:'Očištění neuvedeno',loading:'Načítám data…',error:'Data se nepodařilo načíst. Zkuste stránku znovu načíst.',empty:'Pro tuto kombinaci nejsou dostupná pozorování. Vyberte jiný zdroj, ukazatel nebo očištění.',source:'Zdroj',downloaded:'Staženo',value:'Hodnota',industry:'Odvětví',status:'Stav',total:'Průmysl celkem',coverage:'zemí s měsíčními daty',observations:'pozorování',dataAsOf:'Datový snímek',derived:'Změna vypočtená z publikovaných indexů.',noTrend:'Vyberte dostupné odvětví.',noSum:'Celkový index a samostatná odvětví. Hodnoty se nesčítají.',noFill:'Nezveřejněné a potlačené hodnoty nejsou doplňovány.',provisional:'předběžné',revised:'revidované',unknownStatus:'neuvedeno',code:'Kód',details:'Podrobnost',division:'Oddíly',section:'Sekce',detail:'Detailní obory',aggregate:'Agregáty',onePoint:'Zatím jediné dostupné pozorování.',allReports:'← Všechny reporty',fewer:'Zobrazit méně',compare:'Přidat EU 27',compareLoading:'Načítám EU 27…',compareError:'EU 27 se nepodařilo načíst. Zkusit znovu',history:'Zobrazit celou historii Eurostatu od roku 2010 →',noData:'bez údaje'},
    en: {title:'Industry month by month',country:'Country',channel:'Data source',frequency:'Frequency',period:'Period',periodM:'Month',periodQ:'Quarter',periodA:'Year',options:'Data options',measure:'Measure',adjustment:'Adjustment',base:'Index base',structure:'Which industries grow and which shrink',structureIndex:'Output by industry compared with',hint:'Industries differ in size: a big change in a small one barely moves the total. These data do not include sizes. Some industries may be unpublished, and the figures do not add up to the total.',pick:'Select an industry to see its history.',howTo:'What this figure means ↓',volume:'Volume of output, price changes removed',sibling:'Inside industry: profits, investment and capacity →',methodKicker:'Reading the data',coverageLink:'Published coverage (JSON) ↗',countTitle:'Volume made, not money earned',countText:'The figures show how much industry made, with price changes removed. They are not sales or profit.',compareTitle:'What it is compared with',compareText:'The same month a year earlier, so the usual summer and winter swings do not distort the comparison.',adjustTitle:'Adjustment',adjustText:'Calendar adjustment accounts for the number of working days, seasonal adjustment for regular swings within the year.',missingTitle:'What is missing',missingText:'A missing figure stays empty. We do not estimate it or fill it from another source.',freshTitle:'Age of the data',freshText:'Statistical offices revise recent months, so the source may already show different figures.',sourcesTitle:'Two sources, one at a time',sourcesText:'The national office and Eurostat publish their own series, which can differ. Switch the source in Data options; the series are never joined.',national:'National office',eurostat:'Eurostat',M:'Monthly',Q:'Quarterly',A:'Annual',yoy_pct:'Change on a year earlier',mom_pct:'Change on a month earlier',qoq_pct:'Change on a quarter earlier',index:'Production index',CA:'Calendar adjusted',NSA:'Unadjusted',SA:'Seasonally adjusted',SCA:'Seasonally & calendar adjusted',unknown:'Adjustment unspecified',loading:'Loading data…',error:'Data could not be loaded. Please reload the page.',empty:'No observations are available for this selection. Choose another source, measure or adjustment.',source:'Source',downloaded:'Retrieved',value:'Value',industry:'Industry',status:'Status',total:'Total industry',coverage:'countries with monthly data',observations:'observations',dataAsOf:'Data snapshot',derived:'Change calculated from published indices.',noTrend:'Select an available industry.',noSum:'Published total and individual industries. Values are not additive.',noFill:'Unpublished and suppressed observations are not filled.',provisional:'provisional',revised:'revised',unknownStatus:'unspecified',code:'Code',details:'Level of detail',division:'Divisions',section:'Sections',detail:'Detailed industries',aggregate:'Aggregates',onePoint:'Only one observation is available so far.',allReports:'← All reports',fewer:'Show fewer',compare:'Add the EU 27',compareLoading:'Loading the EU 27…',compareError:'The EU 27 did not load. Try again',history:'Show full Eurostat history from 2010 →',noData:'no figure'}
  };
  // The headline's subject, so that no language has to inflect a country name.
  const subjects = {
    ALB:['Albanský průmysl','Albanian industry'],AUT:['Rakouský průmysl','Austrian industry'],BEL:['Belgický průmysl','Belgian industry'],BGR:['Bulharský průmysl','Bulgarian industry'],BIH:['Průmysl Bosny a Hercegoviny','Industry in Bosnia and Herzegovina'],CHE:['Švýcarský průmysl','Swiss industry'],CYP:['Kyperský průmysl','Cypriot industry'],CZE:['Český průmysl','Czech industry'],DEU:['Německý průmysl','German industry'],DNK:['Dánský průmysl','Danish industry'],EA19:['Průmysl eurozóny (19 zemí)','Euro area industry (19 countries)'],EA20:['Průmysl eurozóny (20 zemí)','Euro area industry (20 countries)'],EA21:['Průmysl eurozóny','Euro area industry'],ESP:['Španělský průmysl','Spanish industry'],EST:['Estonský průmysl','Estonian industry'],EU27_2020:['Průmysl EU','EU industry'],EU28:['Průmysl EU (28 zemí)','EU industry (28 countries)'],FIN:['Finský průmysl','Finnish industry'],FRA:['Francouzský průmysl','French industry'],GBR:['Britský průmysl','UK industry'],GRC:['Řecký průmysl','Greek industry'],HRV:['Chorvatský průmysl','Croatian industry'],HUN:['Maďarský průmysl','Hungarian industry'],IRL:['Irský průmysl','Irish industry'],ITA:['Italský průmysl','Italian industry'],LTU:['Litevský průmysl','Lithuanian industry'],LUX:['Lucemburský průmysl','Luxembourg industry'],LVA:['Lotyšský průmysl','Latvian industry'],MKD:['Severomakedonský průmysl','Industry in North Macedonia'],MLT:['Maltský průmysl','Maltese industry'],MNE:['Černohorský průmysl','Industry in Montenegro'],NLD:['Nizozemský průmysl','Dutch industry'],NOR:['Norský průmysl','Norwegian industry'],POL:['Polský průmysl','Polish industry'],PRT:['Portugalský průmysl','Portuguese industry'],ROU:['Rumunský průmysl','Romanian industry'],SRB:['Srbský průmysl','Serbian industry'],SVK:['Slovenský průmysl','Slovak industry'],SVN:['Slovinský průmysl','Slovenian industry'],SWE:['Švédský průmysl','Swedish industry'],TUR:['Turecký průmysl','Turkish industry'],UKR:['Ukrajinský průmysl','Ukrainian industry'],USA:['Americký průmysl','US industry']
  };
  const EU = 'EU27_2020', GREEN = '#a8b63f', RED = '#c93237', NEUTRAL = '#8b8d83', INK = '#171918', MUTED = '#5c5e56';
  const lang = () => document.documentElement.lang === 'en' ? 'en' : 'cs';
  const cs = () => lang() === 'cs';
  const t = key => copy[lang()][key] || key;
  const escape = v => String(v ?? '').replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const safeURL = v => {try {const u=new URL(v,location.href);return /^https?:$/.test(u.protocol)?u.href:'';}catch{return '';}};
  const unique = a => [...new Set(a)];
  // US sources carry the classification code inside the name; it stays in the table's code column.
  const plain = v => String(v || '').replace(/\s*NAICS=\S+\s*$/, '');
  const label = s => plain(cs() ? (window.IndustryLabels?.names[s.industry_code] || (s.label_cs!==s.label_en?s.label_cs:null) || window.IndustryLabels?.nace[s.industry_code.replace(/^[BCDE]/,'')] || s.label_cs || s.label_en) : (s.label_en || s.industry_code));
  const publisher = s => cs() ? (window.IndustryLabels?.publishers[s.publisher] || s.publisher) : s.publisher;
  const num = (v,sign=false,fixed=sign) => new Intl.NumberFormat(cs()?'cs-CZ':'en-GB',{maximumFractionDigits:1,minimumFractionDigits:fixed||Math.abs(v)%1?1:0,signDisplay:sign?'exceptZero':'auto'}).format(v);
  const percent = (v,sign=false) => num(v,sign) + (cs()?' %':'%');
  const intl = (p,options) => new Intl.DateTimeFormat(cs()?'cs-CZ':'en-GB',{...options,timeZone:'UTC'}).format(new Date(`${p}-01T00:00:00Z`));
  const monthly = p => /^\d{4}-\d{2}$/.test(p);
  const quarter = p => cs() ? `${p.slice(6)}. čtvrtletí ${p.slice(0,4)}` : `Q${p.slice(6)} ${p.slice(0,4)}`;
  const periodLabel = p => monthly(p) ? intl(p,{month:'long',year:'numeric'}) : p.includes('Q') ? quarter(p) : p;
  const shortLabel = p => monthly(p) ? (cs() ? `${Number(p.slice(5))}/${p.slice(0,4)}` : intl(p,{month:'short',year:'numeric'})) : p.includes('Q') ? `Q${p.slice(6)} ${p.slice(0,4)}` : p;
  const LOCATIVE = ['lednu','únoru','březnu','dubnu','květnu','červnu','červenci','srpnu','září','říjnu','listopadu','prosinci'];
  const GENITIVE = ['ledna','února','března','dubna','května','června','července','srpna','září','října','listopadu','prosince'];
  const inPeriod = p => !cs() ? `in ${periodLabel(p)}` : monthly(p) ? `v ${LOCATIVE[Number(p.slice(5))-1]} ${p.slice(0,4)}` : p.includes('Q') ? `ve ${quarter(p)}` : `v roce ${p}`;
  const sincePeriod = p => !cs() ? `since ${periodLabel(p)}` : monthly(p) ? `od ${GENITIVE[Number(p.slice(5))-1]} ${p.slice(0,4)}` : p.includes('Q') ? `od ${quarter(p)}` : `od roku ${p}`;
  const date = d => d ? String(d).slice(0,10) : '—';
  // Periods as integers, so that a missing month stays a visible gap.
  const ordinal = p => monthly(p) ? Number(p.slice(0,4))*12+Number(p.slice(5))-1 : p.includes('Q') ? Number(p.slice(0,4))*4+Number(p.slice(6))-1 : Number(p);
  const fromOrdinal = (n,f) => f==='M' ? `${Math.floor(n/12)}-${String(n%12+1).padStart(2,'0')}` : f==='Q' ? `${Math.floor(n/4)}-Q${n%4+1}` : String(n);
  const perYear = {M:12,Q:4,A:1};
  const state = Object.fromEntries(new URLSearchParams(location.search));
  state.country ||= state.code;
  const cache = new Map(); let catalog, country, currentRows=[], selected, activeLevel='', loadToken=0, expanded=false, fullHistory=false, plot, trendToken=0;
  const fields=['country','channel','frequency','measure','adjustment','base','level','period'];
  const goodPeriod = (p,f) => f==='M'?/^\d{4}-\d{2}$/.test(p):f==='Q'?/^\d{4}-Q[1-4]$/.test(p):/^\d{4}$/.test(p);
  const lookups = new WeakMap();
  const lookup = s => {if(!lookups.has(s))lookups.set(s,new Map(s.points.filter(p=>goodPeriod(p.period,s.frequency)&&Number.isFinite(p.value)).map(p=>[p.period,p])));return lookups.get(s);};
  const point = (s,period=state.period) => lookup(s).get(period);
  const isChange = () => state.measure!=='index';
  const latest = (series,channel) => series.filter(s=>s.channel===channel&&s.frequency==='M'&&s.is_total).flatMap(s=>[...lookup(s).keys()]).sort().at(-1) || '';
  function options(field, values, preferred) {
    const el=$(`industry-${field}`);const previous=state[field];
    if (!values.some(v=>v[0]===previous)) state[field]=values.find(v=>v[0]===preferred)?.[0] || values[0]?.[0] || '';
    el.innerHTML=values.map(([v,l])=>`<option value="${escape(v)}">${escape(l)}</option>`).join('');el.value=state[field];el.disabled=!values.length;
  }
  function syncURL(){const u=new URL(location.href);if(u.searchParams.has('code'))u.searchParams.set('code',state.country);for(const f of [...fields,'series'])state[f]?u.searchParams.set(f,state[f]):u.searchParams.delete(f);u.searchParams.set('lang',lang());history.replaceState(null,'',u);}
  function translate(){document.querySelectorAll('[data-copy]').forEach(el=>el.innerHTML=t(el.dataset.copy));document.title=`${t('title')} — Public Spending Data`;$('industry-reports').href='/deep-dives/?lang='+lang();$('industry-sibling').href='/deep-dives/industry/diagnostics/?lang='+lang();markLanguage();}
  // The paint guard shows the page once the current language is marked in the header.
  function markLanguage(){document.querySelectorAll('.lang-switch [data-lang]').forEach(b=>b.classList.toggle('active',b.dataset.lang===lang()));}
  document.addEventListener('psd:shared-header-ready',markLanguage);
  async function loadCountry(){const token=++loadToken;$('industry-status').textContent=t('loading');try{const c=catalog.countries.find(c=>c.code===state.country)||catalog.countries.find(c=>c.code==='CZE');if(!cache.has(c.code)){const r=await fetch(c.file);if(!r.ok)throw Error(r.status);cache.set(c.code,await r.json());while(cache.size>3)cache.delete(cache.keys().next().value);}if(token!==loadToken)return;country=cache.get(c.code);render();}catch(e){if(token===loadToken){$('industry-status').textContent=t('error');$('industry-breadth').replaceChildren();$('industry-ranked-chart').replaceChildren();$('industry-trend-chart').replaceChildren();}console.error(e);}}
  function render(){translate();options('country',catalog.countries.map(c=>[c.code,c[`name_${lang()}`]||c.name_en]),'CZE');const all=country.series.filter(s=>['M','Q','A'].includes(s.frequency)&&['index','yoy_pct','mom_pct','qoq_pct'].includes(s.measure)&&lookup(s).size);
    // Eurostat leads unless its series ended more than a year before the national one.
    const eurostatEnd=latest(all,'eurostat'),nationalEnd=latest(all,'national');
    const preferredChannel=!eurostatEnd||(nationalEnd&&ordinal(nationalEnd)-ordinal(eurostatEnd)>12)?'national':'eurostat';
    options('channel',unique(all.map(s=>s.channel)).map(c=>{const years=all.filter(s=>s.channel===c).flatMap(s=>s.points.map(p=>p.period.slice(0,4))).sort();return [c,`${t(c)} · ${years[0]}${years[0]!==years.at(-1)?'–'+years.at(-1):''}`]}),preferredChannel);
    let pool=all.filter(s=>s.channel===state.channel);options('frequency',unique(pool.map(s=>s.frequency)).sort().reverse().map(f=>[f,t(f)]),'M');pool=pool.filter(s=>s.frequency===state.frequency);
    options('measure',['yoy_pct','mom_pct','qoq_pct','index'].filter(m=>pool.some(s=>s.measure===m)).map(m=>[m,t(m)]),'yoy_pct');pool=pool.filter(s=>s.measure===state.measure);
    options('adjustment',(state.measure==='mom_pct'||state.measure==='qoq_pct'?['SCA','SA','CA','NSA','unknown']:['CA','SA','SCA','NSA','unknown']).filter(a=>pool.some(s=>(s.adjustment||'unknown')===a)).map(a=>[a,t(a)]));pool=pool.filter(s=>(s.adjustment||'unknown')===state.adjustment);
    const bases=unique(pool.map(s=>state.measure==='index'?String(s.base_period||'unknown'):'none'));options('base',bases.map(b=>[b,b==='unknown'?'—':b]),bases[0]);$('industry-base-wrap').hidden=state.measure!=='index'||bases.length<2;pool=pool.filter(s=>state.measure!=='index'||String(s.base_period||'unknown')===state.base);
    const periods=unique(pool.flatMap(s=>[...lookup(s).keys()])).sort().reverse();options('period',periods.map(p=>[p,periodLabel(p)]),periods[0]);
    const available=pool.filter(s=>point(s));const levels=['division','section','aggregate','detail'].filter(l=>available.some(s=>!s.is_total&&s.level===l));options('level',levels.map(l=>[l,t(l)]),'division');activeLevel=state.level||'total';
    const picked=available.filter(s=>s.is_total||s.level===activeLevel);const byIndustry=new Map();for(const s of picked){const key=s.is_total?'__total':s.industry_code;if(!byIndustry.has(key))byIndustry.set(key,s);}
    currentRows=[...byIndustry.values()].map(s=>({s,p:point(s)})).sort((a,b)=>b.p.value-a.p.value);
    selected=currentRows.find(r=>r.s.id===state.series)||currentRows.find(r=>r.s.is_total)||currentRows[0];state.series=selected?.s.id||'';syncURL();
    $('industry-period').closest('label').firstElementChild.textContent=t(`period${state.frequency}`);
    $('industry-coverage').textContent=`${catalog.counts.monthly_countries} ${t('coverage')} · ${num(catalog.counts.observations)} ${t('observations')} · ${t('dataAsOf')} ${date(catalog.generated_at)}`;
    $('industry-source-badge').textContent=unique(currentRows.map(r=>publisher(r.s))).join(' · ');
    renderHeadline();renderFacts();renderStatus(all,periods,eurostatEnd,nationalEnd);renderRank();renderTrend();
  }
  const yearBase=()=>!isChange()&&/^\d{4}$/.test(state.base);
  const total=()=>currentRows.find(r=>r.s.is_total)?.s;
  // The same total from the same source in another measure.
  const sibling=measure=>country.series.find(s=>s.is_total&&s.channel===state.channel&&s.frequency===state.frequency&&s.measure===measure&&(measure==='index'||(s.adjustment||'unknown')===state.adjustment)&&lookup(s).size);
  const earlier=measure=>state.frequency==='A'?inPeriod(String(state.period-1)):cs()?{yoy_pct:'před rokem',mom_pct:'o měsíc dříve',qoq_pct:'o čtvrtletí dříve'}[measure]:{yoy_pct:'a year earlier',mom_pct:'a month earlier',qoq_pct:'a quarter earlier'}[measure];
  const generic=measure=>measure==='yoy_pct'?(cs()?'o rok dříve':'a year earlier'):earlier(measure);
  const average=()=>cs()?{M:`v průměrném měsíci roku ${state.base}`,Q:`v průměrném čtvrtletí roku ${state.base}`,A:`v roce ${state.base}`}[state.frequency]:{M:`in an average month of ${state.base}`,Q:`in an average quarter of ${state.base}`,A:`in ${state.base}`}[state.frequency];
  function more(name,change,when,than){const size=percent(Math.abs(change)),flat=Math.abs(change)<.05;
    return cs()?(flat?`${name} vyrobil ${when} stejně jako ${than}`:`${name} vyrobil ${when} o ${size} ${change>0?'více':'méně'} než ${than}`):(flat?`${name} produced the same ${when} as ${than}`:`${name} produced ${size} ${change>0?'more':'less'} ${when} than ${than}`);}
  const longDate=d=>new Intl.DateTimeFormat(cs()?'cs-CZ':'en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(`${d}T00:00:00Z`));
  const upper=v=>v[0].toUpperCase()+v.slice(1);
  const until=p=>monthly(p)&&cs()?`${GENITIVE[Number(p.slice(5))-1]} ${p.slice(0,4)}`:periodLabel(p);
  // Gaps inside a series, and whether they come from the months between two of our downloads.
  function gapsOf(s,start=-Infinity){
    const pts=[...lookup(s).values()].sort((a,b)=>a.period.localeCompare(b.period)),from=p=>date(p.retrieved_at||s.retrieved_at),gaps=[];
    for(let i=1;i<pts.length;i++)for(let n=Math.max(ordinal(pts[i-1].period)+1,start);n<ordinal(pts[i].period);n++)gaps.push({period:fromOrdinal(n,s.frequency),before:pts[i-1],after:pts[i]});
    const short=gaps.length&&gaps.length<=3,names=gaps.map(g=>periodLabel(g.period)).join(', ');
    let text='';
    if(short){const g=gaps.at(-1),first=from(g.before),second=from(g.after);
      text=gaps.length===1&&first<second?(cs()?`${upper(names)} v našich datech chybí: ${longDate(first)} jsme stáhli řadu do ${until(g.before.period)} a ${longDate(second)} už jen období od ${until(g.after.period)}.`:`${names} is missing from our data: on ${longDate(first)} we downloaded the series up to ${periodLabel(g.before.period)}, and on ${longDate(second)} only the periods from ${periodLabel(g.after.period)}.`):(cs()?`Tento zdroj u nás nemá údaj za: ${names}.`:`We have no figure from this source for ${names}.`);}
    else if(gaps.length)text=cs()?`V řadě chybí ${gaps.length} období.`:`${gaps.length} periods are missing from this series.`;
    if(pts.length&&s.frequency!=='A'&&Number(pts[0].period.slice(0,4))>=2020)text=[text,cs()?`Z tohoto zdroje máme jen období od ${until(pts[0].period)}.`:`From this source we only have periods from ${periodLabel(pts[0].period)}.`].filter(Boolean).join(' ');
    return {gaps,names,text,dates:unique(pts.map(from)).sort()};
  }
  // What the figure is, for the current selection: one line under the headline, the full account below the charts.
  function renderFacts(){
    const s=total()||selected?.s,line=$('industry-facts');line.hidden=!s;if(!s)return;
    const adjusted=cs()?{CA:'očištěno o počet pracovních dnů, ne o sezónu',SA:'sezónně očištěno',SCA:'očištěno o pracovní dny i sezónu',NSA:'neočištěno o pracovní dny ani sezónu',unknown:'očištění zdroj neuvádí'}:{CA:'adjusted for working days, not for seasons',SA:'seasonally adjusted',SCA:'adjusted for working days and seasons',NSA:'not adjusted for working days or seasons',unknown:'adjustment not stated by the source'};
    const gap=gapsOf(s),missing=gap.gaps.length&&gap.gaps.length<=3?(cs()?`chybí ${gap.names}`:`${gap.names} missing`):'';
    line.querySelector('span').textContent=[t('volume'),adjusted[state.adjustment],missing].filter(Boolean).join(' · ');
    const scope={'B-D':cs()?'Průmysl tu znamená těžbu, zpracovatelský průmysl a výrobu a rozvod elektřiny, plynu a tepla (NACE B až D).':'Industry here means mining, manufacturing and the supply of electricity, gas and steam (NACE sections B to D).','B-E':cs()?'Průmysl tu znamená těžbu, zpracovatelský průmysl, energetiku, vodu a odpady (sekce B až E).':'Industry here means mining, manufacturing, energy, water and waste (sections B to E).'};
    scope.BCD=scope['B-D'];
    const base=isChange()?sibling('index')?.base_period:state.base,then=state.frequency==='A'?String(state.period-1):fromOrdinal(ordinal(state.period)-perYear[state.frequency],state.frequency);
    const compared=!isChange()?(yearBase()?(cs()?`Index ukazuje výrobu proti průměru roku ${state.base}, který se rovná 100. Hodnota 110 tedy znamená o 10 % více než tehdy.`:`The index sets output against the average of ${state.base}, which equals 100. A value of 110 means 10% more than then.`):''):state.measure==='yoy_pct'?(cs()?`${upper(periodLabel(state.period))} ve srovnání s ${state.frequency==='A'?'rokem':'obdobím'} ${periodLabel(then)}.${state.frequency==='A'?'':' Běžné letní a zimní výkyvy tak srovnání nezkreslují.'}`:`${periodLabel(state.period)} against ${periodLabel(then)}.${state.frequency==='A'?'':' The usual summer and winter swings therefore do not distort the comparison.'}`):(cs()?`${upper(periodLabel(state.period))} proti předchozímu období.`:`${periodLabel(state.period)} against the period before.`);
    const kept=gap.gaps.length&&isChange()&&state.channel==='eurostat'?(cs()?' Každou změnu počítá přímo Eurostat, mezera proto ostatní období neovlivňuje.':' Eurostat calculates each change itself, so the gap does not affect the other periods.'):'';
    const texts={count:[t('countText'),scope[s.industry_code]||(cs()?'Rozsah průmyslu určuje vydavatel řady.':'The publisher of the series defines what counts as industry.')],
      compare:[compared,isChange()&&/^\d{4}$/.test(base)?(cs()?`Zdroj vydává i index se základem ${base} = 100, najdete ho v Nastavení dat.`:`The source also publishes an index with base year ${base} = 100; choose it in Data options.`):'',cs()?'Úrovně indexu mezi zeměmi neporovnávejte: každá země se měří vůči sobě.':'Do not compare index levels between countries: each country is measured against itself.'],
      adjust:[`${upper(adjusted[state.adjustment])}.`,t('adjustText')],missing:[gap.text+kept,t('missingText')],
      fresh:[(cs()?'Staženo ':'Downloaded on ')+gap.dates.map(longDate).join(cs()?' a ':' and ')+'.',t('freshText')]};
    for(const [key,parts] of Object.entries(texts))$(`industry-${key}`).textContent=parts.filter(Boolean).join(' ');
  }
  function renderHeadline(){
    const own=currentRows.find(r=>r.s.is_total)?.p.value,name=subjects[state.country]?.[cs()?0:1]||`${country[`name_${lang()}`]||country.name_en}: ${cs()?'průmysl':'industry'}`,when=inPeriod(state.period);
    // An index level says little on its own, so the headline reads out the published yearly change beside it.
    const yearly=isChange()?undefined:sibling('yoy_pct'),measure=isChange()?state.measure:'yoy_pct',base=earlier(measure);
    const total=isChange()?own:yearly&&point(yearly)?.value;
    let text=t('title');
    if(!currentRows.length)text=t('title');
    else if(!isChange()&&total===undefined&&own!==undefined&&yearBase())text=more(name,own-100,when,average());
    else if(total===undefined)text=`${name}: ${t('measure').toLowerCase()} ${when}`;
    else text=more(name,total,when,base);
    $('industry-headline').textContent=text.replace(/ (?=\d{4}\b|%)|(?<= v) /g,'\u00a0');
    const rows=currentRows.filter(r=>!r.s.is_total),host=$('industry-breadth');host.hidden=!isChange()||!rows.length;
    if(host.hidden)return;
    const up=rows.filter(r=>r.p.value>0).length,down=rows.filter(r=>r.p.value<0).length,same=rows.length-up-down;
    const z=[2,3,4,6,7,14,16,17].includes(rows.length)||String(rows.length).startsWith('3')?'ze':'z';
    const sentence=cs()?`<strong>Rostlo ${up} ${z} ${rows.length} odvětví,</strong> klesalo ${down}${same?`, beze změny ${same}`:''}`:`<strong>${up} of ${rows.length} ${activeLevel==='section'?'sectors':'industries'} grew,</strong> ${down} shrank${same?`, ${same} unchanged`:''}`;
    host.innerHTML=`<span class="industry-tiles" aria-hidden="true">${rows.length<=60?rows.map(r=>`<i class="${r.p.value>0?'is-up':r.p.value<0?'is-down':''}" title="${escape(label(r.s))}: ${escape(percent(r.p.value,true))}"></i>`).join(''):''}</span><p>${sentence}</p>`;
  }
  function renderStatus(all,periods,eurostatEnd,nationalEnd){
    const host=$('industry-status');host.textContent=currentRows.length?'':t('empty');
    const go=(text,channel)=>{const b=document.createElement('button');b.type='button';b.className='industry-history-link';b.textContent=text;b.onclick=()=>{for(const f of ['frequency','measure','adjustment','base','level','period','series'])delete state[f];state.channel=channel;render();};return b;};
    // An old series must not read as current: say where it ends and offer the newer one.
    const end=periods[0],snapshot=String(catalog.generated_at).slice(0,7);
    if(currentRows.length&&end===state.period&&state.frequency==='M'&&ordinal(snapshot)-ordinal(end)>9){
      const span=document.createElement('span');span.textContent=cs()?`Novější údaje z tohoto zdroje nemáme. Řada končí: ${periodLabel(end)}. `:`We hold nothing newer from this source. The series ends in ${periodLabel(end)}. `;host.append(span);
      if(state.channel==='eurostat'&&nationalEnd>end)host.append(go(cs()?`Zobrazit národní údaje (${periodLabel(nationalEnd)}) →`:`Show national data to ${periodLabel(nationalEnd)} →`,'national'));
    }
    const help=$('industry-annual-help');help.replaceChildren();if(state.channel==='national'&&eurostatEnd)help.append(go(t('history'),'eurostat'));
  }
  function sourceOf(r){return {url:safeURL(r.p.source_url||r.s.source_url),retrieved:date(r.p.retrieved_at||r.s.retrieved_at)};}
  function tabRows(rs){return rs.map(r=>({industry:r.name||label(r.s),code:r.s.industry_code,period:r.p.period,value:r.p.value,measure:t(r.s.measure),adjustment:t(r.s.adjustment||'unknown'),base:r.s.base_period||'',publisher:publisher(r.s),dataset:r.s.dataset,status:t(r.p.status==='unknown'?'unknownStatus':r.p.status||'unknownStatus'),derived:r.p.derived?(cs()?'Ano':'Yes'):(cs()?'Ne':'No'),source:sourceOf(r).url,retrieved:sourceOf(r).retrieved}));}
  // `rs` fills the table and download; `listed` is the shorter set shown under Sources.
  function register(host,slug,title,rs,listed=rs){if(!window.PSDChart)return;const rows=tabRows(rs);const urls=unique(rows.map(r=>r.source));const extracted=unique(rows.map(r=>r.retrieved)).sort().join(', ');window.PSDChart.register({el:host,slug,title,rows,embeddable:false,exports:['csv','png'],exportCaption:`${title}\n${$('industry-headline').textContent}\n${$('industry-facts').querySelector('span').textContent}\n${t('source')}: ${unique(rows.map(r=>r.publisher)).join(', ')}, ${unique(rows.map(r=>r.dataset)).join(', ')}`,columns:[{key:'industry',label:t('industry')},{key:'code',label:t('code')},{key:'period',label:t('period')},{key:'value',label:t('value'),numeric:true},{key:'measure',label:t('measure')},{key:'adjustment',label:t('adjustment')},{key:'base',label:t('base')},{key:'publisher',label:t('source')},{key:'dataset',label:'Dataset'},{key:'status',label:t('status')},{key:'derived',label:cs()?'Výpočet':'Derived'},{key:'source',label:'URL'},{key:'retrieved',label:t('downloaded')}],source:{name:unique(rows.map(r=>r.publisher)).join(', '),url:urls[0],table:unique(rows.map(r=>r.dataset)).join(', '),extracted,vintage:'outturn',edition:state.period,definition:`${t('volume')} · ${t(state.measure)} · ${t(state.adjustment)}${isChange()?'':` · ${state.base} = 100`}`,excludes:t('noFill'),caveat:t('sourcesText')+' '+t('noSum')}});
    const drawer=host.querySelector('.psd-chart-drawer');const list=document.createElement('ul');list.className='industry-source-list';list.innerHTML=listed.map(r=>`<li><a href="${escape(sourceOf(r).url)}" target="_blank" rel="noopener">${escape(r.name||label(r.s))} ↗</a><code>${escape(r.s.dataset)} · ${escape(r.s.source_series_id||r.s.id)}</code>${escape(r.p.period)} · ${t('downloaded')} ${sourceOf(r).retrieved}${r.p.derived?`<br>${t('derived')}`:''}</li>`).join('');drawer.append(list);
    const sourceLine=document.createElement('p');sourceLine.className='industry-source-line';const button=document.createElement('button');button.type='button';button.textContent=`${t('source')}: ${unique(rows.map(r=>`${r.publisher}, ${r.dataset}`)).join(' · ')} ↗`;button.onclick=()=>host.querySelector('[data-action=sources]').click();sourceLine.append(button);host.insertBefore(sourceLine,host.querySelector('.psd-chart-rail'));
    // The shared table is intentionally text-only; enhance verified source URLs with links.
    host.querySelector('[data-action=table]').addEventListener('click',()=>{host.querySelectorAll('.psd-chart-table tbody tr').forEach(tr=>{const cell=tr.children[11];if(cell&&safeURL(cell.textContent)){const a=document.createElement('a');a.href=safeURL(cell.textContent);a.target='_blank';a.rel='noopener';a.textContent=t('source')+' ↗';cell.replaceChildren(a);}});});
  }
  function svgStart(w,h,title){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="group" aria-label="${escape(title)}" style="font-family:Arial,Helvetica,sans-serif"><title>${escape(title)}</title>`;}
  // Two lines at most; the full name stays in the row's accessible name and tooltip.
  function wrap(text,limit){if(text.length<=limit)return [text];const cut=text.lastIndexOf(' ',limit),at=cut>0?cut:limit,rest=text.slice(at).trim();return [text.slice(0,at),rest.length>limit?rest.slice(0,limit-1)+'…':rest];}
  const TOP=7,BOTTOM=5;
  function renderRank(){const host=$('industry-ranked-chart');const focused=host.contains(document.activeElement)?document.activeElement.dataset.series:'';const more=$('industry-more'),moreFocused=document.activeElement===more;more.hidden=true;$('industry-hint').before(more);host.replaceChildren();
    const relative=yearBase(),shift=relative?100:0,rankTitle=isChange()?t('structure'):`${t('structureIndex')}${relative?` ${state.base}`:''}`,than=generic(state.measure);$('industry-ranking-title').textContent=rankTitle;const legend=$('industry-legend');legend.hidden=!isChange();
    legend.innerHTML=isChange()?`<span><i class="is-up"></i>${cs()?`více než ${than}`:`more than ${than}`}</span><span><i class="is-down"></i>${cs()?`méně než ${than}`:`less than ${than}`}</span><span><i class="is-none"></i>${t('noData')}</span>`:'';
    if(!currentRows.length){$('industry-subtitle').textContent='';return;}
    const total=currentRows.filter(r=>r.s.is_total),ranked=currentRows.filter(r=>!r.s.is_total),hidden=ranked.length-TOP-BOTTOM,long=hidden>1;
    const chosenInside=long&&ranked.slice(TOP,-BOTTOM).some(r=>r.s.id===selected?.s.id),all=!long||expanded||chosenInside;
    const items=all?[...total,...ranked]:[...total,...ranked.slice(0,TOP),null,...ranked.slice(-BOTTOM)];
    if(long&&!chosenInside){more.hidden=false;more.setAttribute('aria-expanded',String(all));more.textContent=all?t('fewer'):cs()?`Zobrazit všech ${ranked.length} odvětví`:`Show all ${ranked.length} industries`;}
    const end=ordinal(state.period),history=isChange()?Array.from({length:12},(_,i)=>fromOrdinal(end-11+i,state.frequency)):[];
    $('industry-subtitle').textContent=[periodLabel(state.period),isChange()?`${t(state.measure)}, %`:relative?(cs()?`rozdíl proti průměru roku ${state.base}, %`:`difference from the ${state.base} average, %`):`${state.base} = 100`,t(state.adjustment),history.length?(cs()?{M:'jeden čtverec = jeden měsíc',Q:'jeden čtverec = jedno čtvrtletí',A:'jeden čtverec = jeden rok'}:{M:'one square = one month',Q:'one square = one quarter',A:'one square = one year'})[state.frequency]:''].filter(Boolean).join(' · ');
    const W=Math.round(Math.max(300,Math.min(760,host.clientWidth||600))),narrow=W<480,cell=narrow?8:11,gap=2,valueW=narrow?46:54,squaresW=history.length?history.length*(cell+gap)-gap:0;
    const barsW=narrow?(history.length?0:W*.4):Math.round(W*(history.length?.24:.5)),L=W-valueW-(barsW?barsW+14:0)-(squaresW?squaresW+14:0),squaresX=L,barsX=squaresX+(squaresW?squaresW+14:0);
    const rowH=narrow?32:26,barH=14,head=history.length?22:8,gapH=28,limit=Math.floor((L-12)/6.2);
    const low=Math.min(0,...currentRows.map(r=>r.p.value-shift)),high=Math.max(0,...currentRows.map(r=>r.p.value-shift)),x=v=>barsX+(v-low)/((high-low)||1)*barsW,zero=x(0);
    const H=head+items.length*rowH+(all?0:gapH-rowH)+4;let svg=svgStart(W,H,`${rankTitle}. ${$('industry-headline').textContent}`);
    if(history.length)svg+=`<text x="${squaresX}" y="12" font-size="11" fill="${MUTED}">${escape(shortLabel(history[0]))}</text>${narrow?'':`<text x="${squaresX+squaresW}" y="12" text-anchor="end" font-size="11" fill="${MUTED}">${escape(shortLabel(history.at(-1)))}</text>`}<text x="${W}" y="12" text-anchor="end" font-size="11" fill="${MUTED}">${narrow?escape(shortLabel(history.at(-1))):'%'}</text>`;
    if(barsW)svg+=`<line x1="${zero}" x2="${zero}" y1="${head}" y2="${H-4}" stroke="${NEUTRAL}" stroke-width="1"/>`;
    let y=head;
    for(const r of items){
      if(!r){const text=cs()?`${hidden} dalších odvětví mezi nimi`:`${hidden} industries in between`;svg+=`<line x1="0" x2="${W}" y1="${y+gapH/2}" y2="${y+gapH/2}" stroke="#b9b3a6" stroke-dasharray="3 3"/><rect x="0" y="${y+5}" width="${text.length*6+8}" height="18" fill="#f1ede3"/><text x="0" y="${y+gapH/2+4}" font-size="11" fill="${MUTED}">${escape(text)}</text>`;y+=gapH;continue;}
      const v=r.p.value-shift,text=label(r.s),mid=y+rowH/2,on=selected?.s.id===r.s.id,past=history.map(p=>[p,point(r.s,p)?.value]),known=past.filter(([,n])=>n!==undefined),grew=known.filter(([,n])=>n>0).length;
      const described=`${text}: ${isChange()||relative?percent(v,true):num(v)}${history.length?(cs()?`, růst v ${grew} z ${known.length} zobrazených období`:`, growth in ${grew} of ${known.length} periods shown`):''}`;
      const lines=wrap(text,limit);
      svg+=`<g role="button" tabindex="0" data-series="${escape(r.s.id)}" aria-label="${escape(described)}" aria-pressed="${on}"><rect class="row-background" x="-8" y="${y}" width="${W+16}" height="${rowH}" fill="${r.s.is_total?'#e5e0d5':'transparent'}"/><text font-size="${lines.length>1?11:12}" font-weight="${r.s.is_total||on?700:400}" fill="${INK}">${lines.map((line,i)=>`<tspan x="0" y="${mid+4+(lines.length>1?(i?6:-6):0)}">${escape(line)}</tspan>`).join('')}</text>`;
      past.forEach(([p,n],i)=>{const last=i===past.length-1,size=last?cell+2:cell,sx=squaresX+i*(cell+gap);svg+=n===undefined?`<rect x="${sx+.5}" y="${mid-cell/2+.5}" width="${cell-1}" height="${cell-1}" fill="none" stroke="#b9b3a6"><title>${escape(periodLabel(p))}: ${t('noData')}</title></rect>`:`<rect x="${sx}" y="${mid-size/2}" width="${cell}" height="${size}" fill="${n>0?GREEN:n<0?RED:NEUTRAL}"><title>${escape(periodLabel(p))}: ${escape(percent(n,true))}</title></rect>`;});
      if(barsW)svg+=`<rect x="${Math.min(zero,x(v))}" y="${mid-barH/2}" width="${Math.max(Math.abs(x(v)-zero),v===0?1:0)}" height="${barH}" fill="${!isChange()&&!relative?NEUTRAL:r.s.is_total?NEUTRAL:v<0?RED:GREEN}"/>`;
      svg+=`<text x="${W}" y="${mid+4}" text-anchor="end" font-size="13" font-weight="700" fill="${INK}">${escape(num(v,isChange()||relative,true))}</text></g>`;y+=rowH;
    }
    host.innerHTML=svg+'</svg>';
    host.querySelectorAll('[data-series]').forEach(el=>{const select=()=>{state.series=el.dataset.series;selected=currentRows.find(r=>r.s.id===state.series);syncURL();renderRank();renderTrend();const box=$('industry-trend-chart').getBoundingClientRect();if(box.top>innerHeight-160||box.bottom<120)$('industry-trend-chart').scrollIntoView({block:'start',behavior:'smooth'});};el.onclick=select;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select();}};});
    if(focused)host.querySelector(`[data-series="${CSS.escape(focused)}"]`)?.focus({preventScroll:true});
    const past=history.slice(0,-1).reverse().flatMap(p=>currentRows.map(r=>({s:r.s,p:point(r.s,p)})).filter(r=>r.p));
    register(host,'industry-production-ranking',$('industry-ranking-title').textContent,[...currentRows,...past],currentRows);
    host.insertBefore(more,host.querySelector('.industry-source-line'));if(moreFocused&&!more.hidden)more.focus({preventScroll:true});
  }
  /* The EU line: same industry, measure and adjustment from the same Eurostat edition. */
  let worker,requests=0;const waiting=new Map(),compared=new Map();let compareWanted=window.matchMedia('(min-width: 781px)').matches&&!navigator.connection?.saveData;
  const comparable=()=>isChange()&&state.channel==='eurostat'&&state.country!==EU&&Boolean(window.Worker)&&catalog.countries.some(c=>c.code===EU);
  const compareKey=()=>[state.frequency,state.measure,state.adjustment,state.measure==='index'?state.base:'none',selected.s.is_total?'TOTAL':selected.s.industry_code].join('|');
  function requestEU(key){
    if(!worker){worker=new Worker('/industry-compare-worker.js?v=a700db4fb330cb3cd7536fe00a06279accc21230f98d870dd834bbd4d99039c2');worker.onmessage=({data})=>{waiting.get(data.id)?.(data);waiting.delete(data.id);};worker.onerror=()=>{waiting.forEach(done=>done({error:true}));waiting.clear();worker=undefined;};}
    return new Promise(done=>{const id=++requests;waiting.set(id,done);worker.postMessage({id,key,file:catalog.countries.find(c=>c.code===EU).file});});
  }
  // The most recent earlier period that was at least as strong (or as weak).
  function record(points,period,value){
    if(!isChange()||Math.abs(value)<.05)return '';
    const earlier=points.filter(p=>p.period<period).reverse(),match=earlier.find(p=>value>0?p.value>=value:p.value<=value),distance=match?ordinal(period)-ordinal(match.period):0;
    if(earlier.length<perYear[state.frequency]*2)return '';
    if(match&&distance<=perYear[state.frequency])return '';
    const since=match?sincePeriod(match.period):sincePeriod(points[0].period);
    if(!match)return cs()?`${value>0?'nejrychlejší růst':'nejhlubší pokles'} v řadě ${since}`:`${value>0?'fastest growth':'deepest fall'} in the series, which starts in ${periodLabel(points[0].period)}`;
    return cs()?`${value>0?'nejrychlejší růst':'nejhlubší pokles'} ${since}`:`${value>0?'fastest growth':'deepest fall'} ${since}`;
  }
  // The last date always shows; the one before it goes when the two would touch.
  function tidyAxis(line){const ticks=[...line.querySelectorAll('[data-x-tick]')],last=ticks.at(-1),before=ticks.at(-2);if(!before)return;last.setAttribute('text-anchor','end');if(before.getBoundingClientRect().right+8>last.getBoundingClientRect().left)before.remove();}
  function renderTrend(){const host=$('industry-trend-chart');const token=++trendToken;plot?.destroy?.();plot=undefined;host.replaceChildren();$('industry-trend-note').textContent='';if(!selected){host.textContent=currentRows.length?t('noTrend'):'';return;}
    const s=selected.s,value=selected.p.value,pts=[...lookup(s).values()].sort((a,b)=>a.period.localeCompare(b.period)),first=ordinal(pts[0].period),last=ordinal(pts.at(-1).period);
    const title=label(s),peak=record(pts,state.period,value),shown=v=>isChange()?percent(v,true):num(v,false,true);
    // By default the last three full years and the current one; older selections open the full series.
    const windowStart=ordinal(fromOrdinal(last,state.frequency).slice(0,4)-3+({M:'-01',Q:'-Q1',A:''})[state.frequency]),canZoom=state.frequency!=='A'&&first<windowStart&&ordinal(state.period)>=windowStart,start=canZoom&&!fullHistory?windowStart:first;
    host.innerHTML=`<h2>${escape(title)}${peak?`: ${escape(peak)}`:''}</h2><p class="industry-history-range">${escape(isChange()?`${t(state.measure)}, %`:yearBase()?(cs()?`Index, průměr roku ${state.base} = 100`:`Index, ${state.base} average = 100`):`${t('index')}, ${state.base} = 100`)} · ${escape(periodLabel(fromOrdinal(start,state.frequency)))} – ${escape(periodLabel(pts.at(-1).period))}${isChange()?`<br>${cs()?`Nad nulou = více než ${generic(state.measure)}, pod nulou = méně`:`Above zero = more than ${generic(state.measure)}, below zero = less`}`:''}</p><div class="industry-line-key"></div><div class="industry-line"></div><div class="industry-line-actions"></div>`;
    const key=compareKey(),wanted=comparable()&&compareWanted,eu=wanted?compared.get(key):undefined,name=country[`name_${lang()}`]||country.name_en;
    const euAt=eu?.points.find(p=>p[0]===state.period)?.[1];
    host.querySelector('.industry-line-key').innerHTML=`<span><i style="background:${INK}"></i>${escape(name)} <strong>${escape(shown(value))}</strong></span>${eu?`<span><i style="background:${NEUTRAL}"></i>EU 27 <strong>${euAt===undefined?t('noData'):escape(shown(euAt))}</strong></span>`:''}<span class="industry-key-period">${escape(periodLabel(state.period))}</span>`;
    const actions=host.querySelector('.industry-line-actions');
    const action=(text,run,pressed)=>{const b=document.createElement('button');b.type='button';b.className='industry-history-link';b.textContent=text;if(pressed!==undefined)b.setAttribute('aria-pressed',pressed);b.onclick=run;actions.append(b);return b;};
    if(canZoom)action(fullHistory?(cs()?`Zobrazit ${sincePeriod(fromOrdinal(windowStart,state.frequency))}`:`Show from ${periodLabel(fromOrdinal(windowStart,state.frequency))}`):(cs()?`Zobrazit ${sincePeriod(pts[0].period)}`:`Show from ${periodLabel(pts[0].period)}`),()=>{fullHistory=!fullHistory;renderTrend();$('industry-trend-chart').querySelector('.industry-history-link')?.focus({preventScroll:true});}).dataset.action='history';
    if(comparable()&&eu===undefined){
      const load=async()=>{compareWanted=true;button.disabled=true;button.textContent=t('compareLoading');const answer=await requestEU(key);if(answer.error){if(token===trendToken){button.disabled=false;button.textContent=t('compareError');}return;}compared.set(key,answer.series);if(token===trendToken)renderTrend();};
      const button=action(t('compare'),load);button.dataset.action='compare';if(wanted)load();
    }
    const own=lookup(s),theirs=new Map(eu?.points||[]),rows=Array.from({length:last-start+1},(_,i)=>{const p=fromOrdinal(start+i,state.frequency);return {label:shortLabel(p),own:own.get(p)?.value??null,eu:theirs.get(p)??null};});
    window.PSDPlotReady.then(shared=>{if(token!==trendToken)return;const values=rows.flatMap(r=>[r.own,r.eu]);const line=host.querySelector('.industry-line');new MutationObserver(()=>tidyAxis(line)).observe(line,{childList:true});plot=shared.render(line,{type:'line',compact:line.clientWidth<480,height:line.clientWidth<480?250:330,inspectionPlacement:'below',showPoints:false,locale:cs()?'cs-CZ':'en-GB',title:`${title}, ${name}`,labelTitle:t('period'),rows,fields:[{key:'own',label:name,color:INK},...(eu?[{key:'eu',label:'EU 27',color:NEUTRAL}]:[])],yDomain:shared.domain(values,isChange()),selectedLabel:state.period===pts.at(-1).period?undefined:shortLabel(state.period),referenceLines:isChange()?[{value:0,label:' '}]:yearBase()?[{value:100,label:' '}]:[],format:shown,axisFormat:v=>num(v)});}).catch(error=>{console.error(error);if(token===trendToken)host.querySelector('.industry-line').textContent=t('error');});
    const gap=gapsOf(s,start),passed=peak&&gap.gaps.length?(cs()?'Srovnání „od kdy“ počítá jen s obdobími, která máme.':'“Since” counts only the periods we have.'):'',gapNote=[gap.text,passed].filter(Boolean).join(' ');
    $('industry-trend-note').textContent=[gapNote,selected.p.derived?t('derived'):'',selected.p.precision_note||'',pts.length===1?t('onePoint'):'',selected.p.status&&selected.p.status!=='unknown'?`${t('status')}: ${t(selected.p.status)}.`:''].filter(Boolean).join(' ');
    const euRows=(eu?.points||[]).filter(([p])=>goodPeriod(p,state.frequency)&&ordinal(p)>=start).map(([period,v,retrieved_at,source_url])=>({name:`${title} (EU 27)`,s:{...s,source_series_id:'',id:EU,base_period:s.base_period},p:{period,value:v,source_url,retrieved_at}}));
    const ownRows=pts.filter(p=>ordinal(p.period)>=start).map(p=>({s,p}));
    register(host,'industry-production-trend',title,[...ownRows,...euRows],[...ownRows.slice(-1),...euRows.slice(-1)]);
  }
  fields.forEach(f=>$(`industry-${f}`).addEventListener('change',()=>{state[f]=$(`industry-${f}`).value;if(f==='country'){for(const k of fields.filter(k=>k!=='country'))delete state[k];delete state.series;loadCountry();}else {const at=fields.indexOf(f);if(!['period','level'].includes(f))for(const k of fields.slice(at+1))delete state[k];if(f!=='period')delete state.series;render();}}));
  $('industry-more').addEventListener('click',()=>{expanded=!expanded;renderRank();});
  const panel=$('industry-options');document.addEventListener('click',e=>{if(panel.open&&!panel.contains(e.target))panel.open=false;});panel.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.open&&!panel.querySelector('.custom-select.open')){panel.open=false;panel.querySelector('summary').focus();}});
  window.addEventListener('psdlanguagechange',()=>catalog&&country&&render());let resize;window.addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(()=>{if(country)renderRank();},150);});
  translate();$('industry-status').textContent=t('loading');fetch('/data/industry/index.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json();}).then(data=>{catalog=data;options('country',catalog.countries.map(c=>[c.code,c[`name_${lang()}`]||c.name_en]),'CZE');return loadCountry();}).catch(e=>{$('industry-status').textContent=t('error');console.error(e);});
})();
