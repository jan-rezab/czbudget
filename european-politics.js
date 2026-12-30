(() => {
  'use strict';
  const $=s=>document.querySelector(s),params=new URLSearchParams(location.search);
  const lang=params.get('lang')==='en'?'en':params.get('lang')==='cs'?'cs':document.documentElement.lang==='en'?'en':'cs';
  document.documentElement.lang=lang;
  const copy={
    en:{
      fields:{party:'Party',unit:'Unit',comparison:'Comparability',status:'Verdict',observed:'Checked on',deadline:'Deadline',note:'Note',target:'Target definition',actual:'Result definition'},
      comparisons:{matched:'same definition',policy:'in effect or not',context:'context only',unmatched:'no matching figure'},
      inOffice:'In office',
      noResult:'no matching official figure found',
      resultSource:'Result',
      promiseSource:'Promise',
      phoneNote:'Any numbers on the band match the list below.',
      lines:{debt:'What the public sector owed each year, as a share of the economy (% of GDP).',real:'The size of the economy with price rises removed (real GDP), set to 100 in 2015. The scale does not start at zero.'},
      views:{debt:'Public debt',real:'Size of the economy'},
      notCause:'The chart does not show what any government caused. Debt also moves with crises, economic growth, inflation and the budget a government inherits.',
      judgeLink:'How we decided',
      judgeDate:'Verdicts last reviewed:',
      judgeSource:'Each result comes from a ministry, tax office, social insurance or budget document. It is named on the country’s card with the page and the date checked.',
      judgeUnscored:'The target year is after this report, the program states a view and does not commit to a result, or the only official figure uses a different definition.',
      judgeReversed:'The party promised not to do something, and it was done. Undoing it later does not cancel the break.',
      judgeOpen:'All of these governments were still in office at the end of 2024. Anything they did later is not covered.',
      judgeMissed:'An official source shows the measure was not in effect on the date checked. Coalition partners or lost votes may explain why, but they do not change the verdict.',
      judgeKept:'An official source shows the measure in effect while a government of that party was in office.',
      judgePick:'We chose the promises by hand: one measure from each program, two in Denmark. They are not a representative sample and do not rank governments.',
      judgingTitle:'How we decided, and who decided',
      columns:{country:'Country',promise:'What was promised',outcome:'What happened',verdict:'Verdict',levels:'2015 → 2024, % of GDP',change:'Change, points'},
      meanings:{kept:'in effect when checked',missed:'not in effect when checked',reversed:'the opposite was done, then undone',unscored:'no fair comparison possible'},
      pledgeIntro:'One election program per country, each from a party in government. Select a row to see the wording and the evidence.',
      title:'Government promises and public debt, 2015–2024',
      pledgeNote:'The verdicts are the editorial judgement of Public Spending Data, not of the parties or an outside body. Every party is judged by the same rule: does an official source show the promised measure in effect on the date checked? The report ends on 31 December 2024.',
      rankingNote:'Change in percentage points of GDP, 2015 to 2024, calculated from unrounded figures. Source: IMF World Economic Outlook, April 2026.',
      debtTitle:'What the debt figures include',
      debtDefinition:'This is general-government gross debt. General government means central, regional and local government and social security. Gross means what is owed, without subtracting what the state owns. A share can fall while the amount owed rises, if the economy grows faster. All ten countries use the same IMF indicator, though what each country’s data cover can differ. The source marks every value as actual, not a forecast.',
      government:'Government',
      view:'Chart',
      debt:'Public debt · % of GDP',
      real:'Real GDP · 2015 = 100',
      nominalGdp:'GDP · USD bn',
      nominalDebt:'Public debt · USD bn',
      debtNow:'Public debt in 2024',
      debtChange:'Change since 2015, percentage points',
      realChange:'Growth of the economy since 2015 (real GDP)',
      ofGdp:'% of GDP',
      chartNote:'The band under the line shows who governed. Select a government to see its program. What happened to debt or growth during a term is not the result of that government alone.',
      methodTitle:'How to read this report',
      sourcesTitle:'Sources',
      portraitsTitle:'Portrait credits',
      m1:'Each promise comes from the election program of one governing party per country. We record the original wording, the page, the target, the date and the evidence of what happened. Opposition parties and earlier programs are not covered.',
      m3:'Debt is general-government gross debt as a share of GDP, the value of everything the economy produces in a year. Real GDP removes price rises; our index starts at 100 in 2015 and adds each year’s growth. Both come from the IMF World Economic Outlook. The data table also gives amounts in current US dollars: debt in dollars is GDP × debt/GDP, an approximate conversion that moves with prices and exchange rates. Missing observations remain missing.',
      m4:'A verdict covers one specific measure, not a whole party or government. Targets after 2024, party positions and figures with a different definition are not scored. Debt and GDP are context: they also reflect inherited budgets, coalition talks, legislation, the pandemic and war.',
      notAssessed:'This is a summary of the government’s own document. The checked party promise is above.',
      missing:'No government statement is linked for this period.',
      previous:'Previous government',
      next:'Next government',
      promiseScope:'One selected promise or two per country, with the government responsible and the original source. Dates checked vary; the report ends in 2024.',
      m1title:'What was promised',
      m2title:'Who held office',
      m2:'The timeline covers 1 January 2015 to 31 December 2024. It groups prime minister tenures and selected coalition changes; it is not a register of every reshuffle. Caretaker time remains with the outgoing leader until the successor takes office. A label ending at the report boundary does not mean that the government then resigned.',
      m3title:'What the numbers show',
      m4title:'What cannot be inferred',
      download:'Download data and sources (JSON) ↓',
      pp:'percentage points',
      index:'2015 = 100',
      debtUnit:'% GDP',
      asOf:'in office at the report boundary',
      knownThrough:'shown through 31 Dec 2024',
      promised:'Promised',
      actual:'Result',
      original:'Original wording',
      evidence:'Outcome evidence',
      asObserved:'Checked',
      noDeadline:'the program gives no exact deadline',
      deadline:'Target date',
      crawl:'Source downloaded',
      page:'PDF page',
      crawlFailed:'Download or extraction unavailable',
      sourceText:'Extracted source text',
      portraitNote:'Portraits identify people; photo dates may differ from their periods in office. Images resized and displayed in circular crops.',
      error:'The report could not be loaded. Please reload the page.',
      loading:'Loading report…',
      country:'Country',
      promises:'Selected stated commitments',
      source:'Original document',
      historySource:'Government history / archive ↗',
      documents:'linked program documents',
      periods:'government periods',
      coverage:'Source review: 5 September 2026. Historical scope ends in 2024; this is not a live list of current governments.',
      noData:'Unavailable',
      gdp:'GDP',
      debtShort:'Public debt',
      units:'USD bn',
      verdicts:{kept:'Kept',missed:'Not kept',reversed:'Broken, then reversed',unscored:'Not scored'},reasons:{not_due:'target after 2024',scope_mismatch:'different definitions',position_only:'party position'},
      types:{policy_statement:'Government statement',coalition_agreement:'Coalition agreement',government_programme:'Government program',support_agreement:'Parliamentary support agreement',legislative_agenda:'Legislative agenda',legislature_plan:'Legislature plan',programme_overview:'Program overview',government_proposal:'Government proposal · not parliamentary approval',presidential_agenda:'Presidential agenda'},
      outcomes:{'cze-employer-contributions':'Rate still 24.8% in January 2024','deu-wealth-tax':'No wealth tax collected by the end of 2024','dnk-education-cuts':'Abolished from 2020','dnk-welfare-envelope':'Due in 2025, after this report ends','fra-corporation-tax':'25% from January 2022','gbr-ni-freeze':'This payroll charge rose 1.25 points in April 2022, undone in November','pol-minimum-pension':'PLN 1,200 from March 2020','swe-incineration-tax':'Abolished from January 2023','che-vat-position':'A view, not a pledge; VAT rose from 7.7% to 8.1% in 2024','ukr-defence-floor':'The only official figure also counts security and guarantees','usa-corporation-tax':'Rate still 21% in tax year 2024'}
    },
    cs:{
      fields:{party:'Strana',unit:'Jednotka',comparison:'Srovnatelnost',status:'Hodnocení',observed:'Ověřeno k',deadline:'Termín',note:'Poznámka',target:'Definice cíle',actual:'Definice výsledku'},
      comparisons:{matched:'stejná definice',policy:'platí, nebo neplatí',context:'jen kontext',unmatched:'chybí srovnatelný údaj'},
      inOffice:'U vlády',
      noResult:'srovnatelný úřední údaj jsme nenašli',
      resultSource:'Výsledek',
      promiseSource:'Slib',
      phoneNote:'Případná čísla na pásu odpovídají seznamu níže.',
      lines:{debt:'Kolik veřejný sektor každý rok dlužil v poměru k ekonomice (% HDP).',real:'Velikost ekonomiky po odečtení růstu cen (reálné HDP), rok 2015 = 100. Osa nezačíná nulou.'},
      views:{debt:'Veřejný dluh',real:'Velikost ekonomiky'},
      notCause:'Graf neukazuje, co způsobila která vláda. Dluh mění i krize, růst ekonomiky, inflace a rozpočet, který vláda zdědí.',
      judgeLink:'Jak jsme rozhodovali',
      judgeDate:'Poslední revize hodnocení:',
      judgeSource:'Každý výsledek pochází z dokumentu ministerstva, daňové správy, sociálního pojištění nebo z rozpočtu. Na kartě země je uveden se stránkou a datem ověření.',
      judgeUnscored:'Cílový rok je až po konci reportu, program vyjadřuje postoj a nezavazuje se k výsledku, nebo má jediný úřední údaj jinou definici.',
      judgeReversed:'Strana slíbila, že něco neudělá, a stalo se to. Pozdější zrušení porušení slibu nemaže.',
      judgeOpen:'Všechny tyto vlády byly na konci roku 2024 stále v úřadu. Co udělaly později, report nezachycuje.',
      judgeMissed:'Úřední zdroj dokládá, že opatření k datu ověření neplatilo. Důvodem mohli být koaliční partneři nebo prohrané hlasování, hodnocení se tím ale nemění.',
      judgeKept:'Úřední zdroj dokládá, že opatření platilo v době, kdy byla vláda dané strany v úřadu.',
      judgePick:'Sliby jsme vybrali ručně: jedno opatření z každého programu, v Dánsku dvě. Nejde o reprezentativní vzorek ani o pořadí vlád.',
      judgingTitle:'Jak jsme rozhodovali a kdo rozhodoval',
      columns:{country:'Země',promise:'Co strana slíbila',outcome:'Co se stalo',verdict:'Hodnocení',levels:'2015 → 2024, % HDP',change:'Změna, body'},
      meanings:{kept:'při ověření platilo',missed:'při ověření neplatilo',reversed:'stal se opak, pak byl zrušen',unscored:'nelze spravedlivě porovnat'},
      pledgeIntro:'Za každou zemi jeden volební program strany, která byla u vlády. Výběrem řádku zobrazíte znění slibu a doklady.',
      title:'Sliby vlád a veřejný dluh, 2015–2024',
      pledgeNote:'Hodnocení je redakční úsudek Public Spending Data, nikoli stran ani jiné instituce. Pro každou stranu platí stejné pravidlo: dokládá úřední zdroj, že slíbené opatření k datu ověření platilo? Report končí 31. prosince 2024.',
      rankingNote:'Změna v procentních bodech HDP mezi lety 2015 a 2024, počítaná z nezaokrouhlených údajů. Zdroj: MMF, World Economic Outlook, duben 2026.',
      debtTitle:'Co údaje o dluhu zahrnují',
      debtDefinition:'Jde o hrubý dluh vládních institucí. Vládní instituce jsou stát, kraje, obce a sociální zabezpečení. Hrubý dluh je to, co se dluží, bez odečtení majetku státu. Podíl může klesat, i když dlužná částka roste, pokud ekonomika roste rychleji. Všech deset zemí má stejný ukazatel MMF, rozsah národních dat se ale může lišit. Zdroj označuje všechny hodnoty jako skutečnost, ne prognózu.',
      government:'Vláda',
      view:'Graf',
      debt:'Veřejný dluh · % HDP',
      real:'Reálné HDP · 2015 = 100',
      nominalGdp:'HDP · mld. USD',
      nominalDebt:'Veřejný dluh · mld. USD',
      debtNow:'Veřejný dluh v roce 2024',
      debtChange:'Změna od roku 2015, procentní body',
      realChange:'Růst ekonomiky od roku 2015 (reálné HDP)',
      ofGdp:'% HDP',
      chartNote:'Pás pod čárou ukazuje, kdo vládl. Výběrem vlády zobrazíte její program. Vývoj dluhu nebo ekonomiky během vlády není jen jejím výsledkem.',
      methodTitle:'Jak report číst',
      sourcesTitle:'Zdroje',
      portraitsTitle:'Autoři portrétů',
      m1:'Každý slib pochází z volebního programu jedné vládní strany za zemi. Uvádíme původní znění, stránku, cíl, datum a doklad o výsledku. Opoziční strany ani starší programy pokryty nejsou.',
      m3:'Dluh je hrubý dluh vládních institucí jako podíl HDP, tedy hodnoty všeho, co ekonomika za rok vyprodukuje. Reálné HDP je očištěné o růst cen; náš index začíná v roce 2015 na 100 a přičítá růst každého dalšího roku. Obojí pochází z databáze MMF World Economic Outlook. Tabulka dat uvádí i částky v běžných dolarech: dluh v dolarech je HDP × dluh/HDP, tedy přibližný převod, který se mění s cenami a kurzem. Chybějící údaje zůstávají prázdné.',
      m4:'Hodnocení se týká jednoho konkrétního opatření, ne celé strany nebo vlády. Cíle po roce 2024, postoje stran a údaje s jinou definicí nehodnotíme. Dluh a HDP jsou jen souvislosti: odrážejí i zděděné rozpočty, koaliční jednání, zákony, pandemii a válku.',
      notAssessed:'Jde o shrnutí dokumentu samotné vlády. Ověřený slib strany najdete výše.',
      missing:'Pro toto období není připojen žádný vládní dokument.',
      previous:'Předchozí vláda',
      next:'Další vláda',
      promiseScope:'Jeden až dva vybrané sliby za zemi s odpovědnou vládou a původním zdrojem. Data ověření se liší; report končí rokem 2024.',
      m1title:'Co bylo slíbeno',
      m2title:'Kdo byl u vlády',
      m2:'Časová osa pokrývá 1. leden 2015 až 31. prosinec 2024. Slučuje funkční období premiérů a vybrané změny koalic; není registrem každé obměny kabinetu. Doba v demisi zůstává u odcházejícího premiéra až do nástupu nástupce. Konec úseku na hranici reportu neznamená konec vlády.',
      m3title:'Co ukazují čísla',
      m4title:'Co z toho neplyne',
      download:'Stáhnout data a zdroje (JSON) ↓',
      pp:'p. b.',
      index:'2015 = 100',
      debtUnit:'% HDP',
      asOf:'ve funkci na konci reportu',
      knownThrough:'zobrazeno do 31. 12. 2024',
      promised:'Slib',
      actual:'Výsledek',
      original:'Původní znění',
      evidence:'Důkazy o výsledku',
      asObserved:'Ověřeno',
      noDeadline:'program neuvádí přesný termín',
      deadline:'Cílové datum',
      crawl:'Zdroj stažen',
      page:'Strana PDF',
      crawlFailed:'Stažení nebo extrakce není dostupná',
      sourceText:'Text zdroje stažen',
      portraitNote:'Portréty identifikují osoby; datum fotografie se může lišit od funkčního období. Snímky byly zmenšeny a zobrazeny v kruhovém ořezu.',
      error:'Report se nepodařilo načíst. Obnovte prosím stránku.',
      loading:'Načítání reportu…',
      country:'Země',
      promises:'Vybrané programové závazky',
      source:'Původní dokument',
      historySource:'Historie vlád / archiv ↗',
      documents:'odkazovaných programů',
      periods:'vládních období',
      coverage:'Revize zdrojů: 5. září 2026. Historické pokrytí končí rokem 2024; nejde o živý seznam současných vlád.',
      noData:'Nedostupné',
      gdp:'% GDP',
      debtShort:'Veřejný dluh',
      units:'',
      verdicts:{kept:'Splněno',missed:'Nesplněno',reversed:'Porušeno, pak vráceno',unscored:'Nehodnoceno'},reasons:{not_due:'cíl po roce 2024',scope_mismatch:'odlišné definice',position_only:'postoj strany'},
      types:{policy_statement:'Vládní prohlášení',coalition_agreement:'Koaliční smlouva',government_programme:'Vládní program',support_agreement:'Dohoda o parlamentní podpoře',legislative_agenda:'Legislativní program',legislature_plan:'Program volebního období',programme_overview:'Přehled programu',government_proposal:'Vládní návrh · bez schválení parlamentem',presidential_agenda:'Prezidentský program'},
      outcomes:{'cze-employer-contributions':'Sazba byla v lednu 2024 stále 24,8 %','deu-wealth-tax':'Do konce roku 2024 se majetková daň nevybírala','dnk-education-cuts':'Zrušeno od roku 2020','dnk-welfare-envelope':'Cílový rok 2025 je až po konci reportu','fra-corporation-tax':'25 % od ledna 2022','gbr-ni-freeze':'Tento odvod ze mzdy vzrostl v dubnu 2022 o 1,25 bodu, v listopadu zrušeno','pol-minimum-pension':'1 200 PLN od března 2020','swe-incineration-tax':'Zrušeno od ledna 2023','che-vat-position':'Postoj, ne závazek; DPH v roce 2024 vzrostla ze 7,7 % na 8,1 %','ukr-defence-floor':'Jediný úřední údaj zahrnuje i bezpečnost a záruky','usa-corporation-tax':'Sazba byla za daňový rok 2024 stále 21 %'}
    }
  };
  const t=copy[lang],en=lang==='en';
  const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const tight=v=>esc(v).replace(/ (?=%)/g,'\u00a0');
  document.querySelectorAll('[data-copy]').forEach(el=>{el.textContent=t[el.dataset.copy]||el.textContent;});
  document.title=(en?'Government promises and public debt':'Sliby vlád a veřejný dluh')+' | Public Spending Data';

  const name=c=>c[`name_${lang}`],note=x=>x[`note_${lang}`];
  const fmt=(n,d=1)=>Number.isFinite(n)?new Intl.NumberFormat(en?'en-GB':'cs-CZ',{maximumFractionDigits:d,minimumFractionDigits:d}).format(n):'—';
  const signed=n=>Number.isFinite(n)?(n>0?'+':n<0?'−':'')+fmt(Math.abs(n)):'—';
  const percent=n=>en?`${n}%`:`${n}\u00a0%`;
  const time=s=>Date.parse(s+'T00:00:00Z'),start=time('2015-01-01'),end=time('2025-01-01');
  const date=s=>new Intl.DateTimeFormat(en?'en-GB':'cs-CZ',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(time(s)));
  const dates=g=>`${date(g.start)} – ${g.end?date(new Date(time(g.end)-86400000).toISOString().slice(0,10)):t.knownThrough}`;
  const flag=c=>`<img src="../../assets/flags/${esc(c.iso2)}.svg" alt="">`;
  const person=g=>g.leader.replace(/ [IV]+$/,'');
  const VIEWS=['debt','real'],viewOf=value=>VIEWS.includes(value)?value:'debt';
  // Status in the reviewed data -> the four verdicts readers see.
  const VERDICT={implemented:'kept',not_implemented:'missed',breached_reversed:'reversed',not_due:'unscored',scope_mismatch:'unscored',position_only:'unscored'};
  const ORDER=['kept','missed','reversed','unscored'];
  const mark=verdict=>`<i class="pledge-mark ${verdict}" aria-hidden="true"></i>`;
  // Cited links to the former per-country cards open that country's chart.
  const LEGACY={czechia:'CZE',germany:'DEU',denmark:'DNK',france:'FRA',uk:'GBR',poland:'POL',sweden:'SWE',switzerland:'CHE',ukraine:'UKR',usa:'USA'};
  const legacyCode=()=>LEGACY[/^#european-politics-(\w+)-history$/.exec(location.hash)?.[1]];

  let data,state={code:legacyCode()||params.get('code')||'CZE',government:params.get('government'),view:viewOf(params.get('view'))};
  const country=()=>data.countries.find(c=>c.code===state.code);
  const promisesOf=c=>data.promise_review.promises.filter(p=>p.country===c.code);
  const href=(c,g,hash='country-detail')=>`?${new URLSearchParams({lang,code:c.code,view:state.view,...(g?{government:g.id}:{})})}#${hash}`;
  // Open on the government whose promise was checked, not on the last one in the period.
  const defaultTerm=c=>{const ids=promisesOf(c).flatMap(p=>p.government_ids);return c.terms.find(g=>ids.includes(g.id))||c.terms.at(-1);};
  const rows=c=>{let index=100;return c.observations.map((o,i)=>{if(i)index=Number.isFinite(index)&&Number.isFinite(o.real_gdp_growth_pct)?index*(1+o.real_gdp_growth_pct/100):null;return {...o,real_index:index,governments:c.terms.filter(g=>time(g.start)<time(`${o.year+1}-01-01`)&&time(g.end||'2025-01-01')>time(`${o.year}-01-01`)).map(g=>g.leader).join(' / ')};});};
  function changes(c){const r=rows(c),a=r[0].gross_debt_pct_gdp,b=r.at(-1).gross_debt_pct_gdp,index=r.at(-1).real_index;return {from:a,to:b,debt:Number.isFinite(a)&&Number.isFinite(b)?b-a:null,real:Number.isFinite(index)?index-100:null};}
  // The menus are drawn over native selects; marking the option tells them to redraw.
  function setSelect(select,value){for(const option of select.options)option.toggleAttribute('selected',option.value===value);select.value=value;}

  const plural=(n,one,few,many)=>n===1?one:n>1&&n<5?few:many;
  function renderPledges(){
    const all=data.promise_review.promises,count=v=>all.filter(p=>VERDICT[p.status]===v).length,[kept,missed,reversed]=ORDER.map(count);
    const unscored=count('unscored');
    $('#pledge-title').textContent=en
      ?`${all.length} budget promises checked: ${kept} kept, ${missed} not kept, ${reversed} broken then reversed, ${unscored} not scored`
      :`${all.length} ${plural(all.length,'ověřený rozpočtový slib','ověřené rozpočtové sliby','ověřených rozpočtových slibů')}: ${kept} ${plural(kept,'splněný','splněné','splněných')}, ${missed} ${plural(missed,'nesplněný','nesplněné','nesplněných')}, ${reversed} ${plural(reversed,'porušený a pak vrácený','porušené a pak vrácené','porušených a pak vrácených')}, ${unscored} ${plural(unscored,'nehodnocený','nehodnocené','nehodnocených')}`;
    $('#pledge-blocks').innerHTML=ORDER.map(v=>`<div><span>${mark(v).repeat(count(v))}</span><p><b>${count(v)} · ${esc(t.verdicts[v])}</b><small>${esc(t.meanings[v])}</small></p></div>`).join('');
    const head=t.columns;$('#pledge-head').innerHTML=[head.country,head.promise,head.outcome,head.verdict].map(h=>`<span>${esc(h)}</span>`).join('');
    const rank=p=>(p.country===state.code?0:10)+ORDER.indexOf(VERDICT[p.status]);
    $('#pledge-list').innerHTML=[...all].sort((a,b)=>rank(a)-rank(b)).map(p=>{const c=data.countries.find(c=>c.code===p.country),v=VERDICT[p.status];return `<li><a href="${esc(href(c,null,'promise-comparison'))}" data-select-code="${c.code}" data-scroll="#promise-comparison" ${c.code===state.code?'aria-current="true"':''}><span class="pledge-place">${flag(c)}${esc(name(c))}</span><span class="pledge-title">${esc(p.party)}: ${tight(p[`title_${lang}`])}</span><span class="pledge-outcome">${tight(t.outcomes[p.id])}</span><span class="pledge-verdict">${mark(v)}<b>${esc(t.verdicts[v])}</b></span></a></li>`;}).join('');
  }

  function renderJudging(){
    const all=data.promise_review.promises,terms=data.countries.flatMap(c=>c.terms),open=all.filter(p=>p.status==='not_implemented').every(p=>terms.some(g=>g.end===null&&p.government_ids.includes(g.id)));
    const rule=(v,text)=>`<li>${mark(v)}<span><b>${esc(t.verdicts[v])}.</b> ${esc(text)}</span></li>`,reviewed=all.map(p=>p.reviewed_on).sort().at(-1);
    $('#judging-rules').innerHTML=`<p>${esc(t.judgePick)}</p><ul>${rule('kept',t.judgeKept)}${rule('missed',t.judgeMissed+(open?' '+t.judgeOpen:''))}${rule('reversed',t.judgeReversed)}${rule('unscored',t.judgeUnscored)}</ul><p>${esc(t.judgeSource)} ${esc(t.judgeDate)} ${date(reviewed)}.</p>`;
  }

  const NUMBERS={en:['none','one','two','three','four','five','six','seven','eight','nine','ten'],cs:['žádné','jedné','dvou','třech','čtyřech','pěti','šesti','sedmi','osmi','devíti','deseti']}[lang];
  const ranking=()=>data.countries.map(c=>({c,...changes(c)})).filter(r=>Number.isFinite(r.debt)).sort((a,b)=>b.debt-a.debt);
  function renderRanking(){
    const list=ranking(),low=Math.min(0,...list.map(r=>r.debt)),high=Math.max(0,...list.map(r=>r.debt)),at=v=>(v-low)/(high-low)*100,rose=list.filter(r=>r.debt>0).length;
    $('#ranking-title').textContent=en?`Public debt as a share of the economy rose in ${NUMBERS[rose]} of the ${NUMBERS[list.length]} countries, 2015–2024`:`Podíl veřejného dluhu na ekonomice vzrostl v ${NUMBERS[rose]} z ${NUMBERS[list.length]} zemí, 2015–2024`;
    const c=country(),owed=fmt(changes(c).to,0),debtIn=(c,year)=>c.observations.find(o=>o.year===year)?.gross_debt_pct_gdp,jumped=list.filter(({c})=>debtIn(c,2020)>debtIn(c,2019)).length,everywhere=jumped===list.length;
    $('#ranking-intro').textContent=en
      ?`Public debt is what the whole public sector owes. It is measured against GDP, the value of everything the economy produces in a year. ${percent(owed)} of GDP (${name(c)}, 2024) means ${owed} owed for every 100 produced that year.`
      :`Veřejný dluh je to, co dluží celý veřejný sektor. Měří se k HDP, tedy k hodnotě všeho, co ekonomika za rok vyprodukuje. ${percent(owed)} HDP (${name(c)}, 2024) znamená, že na každých 100 vyprodukovaných za ten rok připadá ${owed} dluhu.`;
    $('#ranking-caution').textContent=t.notCause+(en
      ?` In 2020, the first year of the pandemic, it rose in ${everywhere?`all ${NUMBERS[list.length]}`:`${NUMBERS[jumped]} of the ${NUMBERS[list.length]}`} countries.`
      :everywhere?` V roce 2020, prvním roce pandemie, vzrostl ve všech ${NUMBERS[list.length]} zemích.`:` V roce 2020, prvním roce pandemie, vzrostl v ${NUMBERS[jumped]} z ${NUMBERS[list.length]} zemí.`);
    $('#ranking-head').innerHTML=[t.columns.country,t.columns.levels,'',t.columns.change].map(h=>`<span>${esc(h)}</span>`).join('');
    $('#debt-ranking-list').innerHTML=list.map(({c,from,to,debt})=>`<li><a href="${esc(href(c))}" data-select-code="${c.code}" data-scroll="#country-detail" ${c.code===state.code?'aria-current="true"':''}><span class="debt-place">${flag(c)}${esc(name(c))}</span><span class="debt-levels">${percent(fmt(from))} → ${percent(fmt(to))}</span><span class="debt-bar" style="--zero:${at(0).toFixed(2)}%" aria-hidden="true"><i style="left:${at(Math.min(0,debt)).toFixed(2)}%;width:${(at(Math.max(0,debt))-at(Math.min(0,debt))).toFixed(2)}%"></i></span><span class="debt-change">${signed(debt)}</span></a></li>`).join('');
  }

  function scale(values,zero){
    const low=zero?0:Math.min(...values),high=Math.max(...values),span=(high-low)||1;
    const step=[1,2,5,10,20,25,50,100].find(s=>span/s<=4.5)||200,min=Math.floor(low/step)*step,max=Math.ceil((high+span*.04)/step)*step;
    return {min,max,ticks:Array.from({length:Math.round((max-min)/step)+1},(_,i)=>min+i*step)};
  }
  // Drawn at the width it is shown, so labels keep their size on a phone.
  function svg(c,W){
    const r=rows(c),narrow=W<520,L=38,R=16,T=52,B=T+(narrow?190:250),H=B+72,plotW=W-L-R;
    const key=state.view==='real'?'real_index':'gross_debt_pct_gdp',seen=r.filter(o=>Number.isFinite(o[key]));
    const {min,max,ticks}=scale(seen.map(o=>o[key]),state.view==='debt'),x=ts=>L+(ts-start)/(end-start)*plotW,y=v=>B-(v-min)/(max-min)*(B-T),cx=o=>x((time(`${o.year}-01-01`)+time(`${o.year+1}-01-01`))/2);
    const span=g=>[x(Math.max(start,time(g.start))),x(Math.min(end,time(g.end||'2025-01-01')))];
    const text=(tx,ty,value,extra='')=>`<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" font-size="12" fill="#55584f" ${extra}>${esc(value)}</text>`;
    let body=`<rect width="${W}" height="${H}" fill="#faf7ef"/>`;
    const chosen=c.terms.find(g=>g.id===state.government);
    if(chosen){const [a,b]=span(chosen);body+=`<rect x="${a}" y="${T}" width="${b-a}" height="${B-T}" fill="#c93237" opacity="0.08"/>`;}
    for(const v of ticks)body+=`<line x1="${L}" y1="${y(v)}" x2="${W-R}" y2="${y(v)}" stroke="#d2ccc1"/>`+text(L-8,y(v)+4,fmt(v,0),'text-anchor="end"');
    data.events.forEach((event,i)=>{const xx=x(time(event.date)),yy=14+i*18,label=event[`title_${lang}`],right=i>0&&xx+label.length*6.5+10<W;body+=`<a href="${esc(event.url)}" target="_blank" rel="noopener"><title>${esc(label)} · ${date(event.date)}</title><line x1="${xx}" y1="${yy-9}" x2="${xx}" y2="${B}" stroke="#8b8d83" stroke-dasharray="3 3"/>${text(xx+(right?6:-6),yy,label,`text-anchor="${right?'start':'end'}" stroke="#faf7ef" stroke-width="4" paint-order="stroke"`)}</a>`;});
    let path='',joined=false;
    r.forEach(o=>{if(!Number.isFinite(o[key])){joined=false;return;}path+=`${joined?'L':'M'}${cx(o).toFixed(1)},${y(o[key]).toFixed(1)} `;joined=true;});
    body+=`<path d="${path}" fill="none" stroke="#171918" stroke-width="3" stroke-linejoin="round"/>`;
    body+=seen.map(o=>`<circle cx="${cx(o)}" cy="${y(o[key])}" r="4" fill="#171918"><title>${o.year}: ${fmt(o[key])}</title></circle>`).join('');
    for(const o of new Set([seen[0],seen.at(-1)].filter(Boolean)))body+=`<text x="${cx(o)}" y="${y(o[key])-12}" text-anchor="middle" font-size="14" font-weight="bold" fill="#171918" stroke="#faf7ef" stroke-width="4" paint-order="stroke">${state.view==='debt'?percent(fmt(o[key])):fmt(o[key])}</text>`;
    c.terms.forEach((g,i)=>{
      const [a,b]=span(g),width=Math.max(1,b-a-1),selected=g.id===state.government,surname=person(g).split(' ').at(-1),portrait=data.portraits[person(g)],withFace=portrait&&width>surname.length*8+44;
      const label=width>surname.length*8+8?surname:width>18?String(i+1):'',mid=a+width/2+(withFace?13:0);
      body+=`<a href="${esc(href(c,g))}" data-select-code="${c.code}" data-select-government="${g.id}" aria-label="${esc(g.leader+' · '+dates(g))}"><title>${esc(g.leader)} · ${esc(dates(g))}</title><rect x="${a}" y="${B+10}" width="${width}" height="32" fill="${selected?'#c93237':i%2?'#6d7067':'#55584f'}"/>${withFace?`<clipPath id="band-${g.id}"><circle cx="${a+18}" cy="${B+26}" r="12"/></clipPath><image href="${portrait.data_uri}" x="${a+6}" y="${B+14}" width="24" height="24" preserveAspectRatio="xMidYMin slice" clip-path="url(#band-${g.id})"/>`:''}${label?`<text x="${mid}" y="${B+30}" text-anchor="middle" font-size="12" font-weight="bold" fill="#faf7ef">${esc(label)}</text>`:''}</a>`;
    });
    r.forEach((o,i)=>{if(!narrow||i%3===0)body+=text(cx(o),B+61,String(o.year),'text-anchor="middle"');});
    const label=`${name(c)} · ${t[state.view]} · 2015–2024`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(label)}" style="font-family:Arial,Helvetica,sans-serif"><title>${esc(label)}</title>${body}</svg>`;
  }
  let drawnWidth=0;
  function draw(){const box=$('.politics-chart');if(!box)return;drawnWidth=Math.max(260,Math.round(box.clientWidth)||640);box.innerHTML=svg(country(),drawnWidth);}

  const dataStatus=v=>v==='actual'?(en?'actual':'skutečnost'):v;
  function imfSource(){return {name:'IMF · '+data.fiscal_source.dataset,url:data.fiscal_source.download_page,table:'NGDPD · GGXWDG_NGDP · NGDP_RPCH',edition:data.fiscal_source.dataset,extracted:data.fiscal_source.generated_at?.slice(0,10),definition:t.m3,caveat:t.m4,excludes:en?'Promise delivery and causal attribution.':'Plnění slibů a kauzální připsání výsledků.'};}
  function registerChart(el,c){window.PSDChart.register({el,slug:'european-politics-economy-history',title:()=>`${name(c)} · ${t[state.view]} · 2015–2024`,exportCaption:()=>`${name(c)} · ${t[state.view]} · 2015–2024\nIMF WEO · ${data.fiscal_source.dataset} · publicspendingdata.org\n${en?'Portraits: Wikimedia Commons, credits at':'Portréty: Wikimedia Commons, autoři na'} publicspendingdata.org/deep-dives/european-politics/#portraits`,embeddable:false,exports:['csv','png'],columns:[{key:'year',label:en?'Year':'Rok'},{key:'gross_debt_pct_gdp',label:t.debt,numeric:true},{key:'real_index',label:t.real,numeric:true},{key:'nominal_gdp_usd_bn',label:t.nominalGdp,numeric:true},{key:'gross_debt_usd_bn',label:t.nominalDebt,numeric:true},{key:'governments',label:t.government},{key:'nominal_gdp_usd_bn_status',label:en?'GDP data status':'Stav údaje HDP'},{key:'gross_debt_pct_gdp_status',label:en?'Debt data status':'Stav údaje dluhu'}],rows:()=>rows(c).map(o=>({...o,nominal_gdp_usd_bn_status:dataStatus(o.nominal_gdp_usd_bn_status),gross_debt_pct_gdp_status:dataStatus(o.gross_debt_pct_gdp_status)})),source:imfSource()});}

  function renderFocus(){
    const c=country(),g=c.terms.find(g=>g.id===state.government)||defaultTerm(c),i=c.terms.indexOf(g);state.government=g.id;
    setSelect($('#politics-country'),c.code);
    $('#country-title').innerHTML=`${flag(c)}${esc(name(c))}: ${en?'governments and public debt':'vlády a veřejný dluh'}`;
    const d=changes(c);
    $('#country-stats').innerHTML=[[t.debtNow,`${fmt(d.to)}${en?'':' '}${t.ofGdp}`],[t.debtChange,`${signed(d.debt)}`],[t.realChange,percent(signed(d.real))]].map(([label,value])=>`<div><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`).join('');
    $('#chart-container').innerHTML=`<figure class="politics-figure" id="european-politics-economy-history" data-psd-chart="european-politics-economy-history"><div class="politics-view" role="group" aria-label="${esc(t.view)}">${VIEWS.map(v=>`<button type="button" data-view="${v}" aria-pressed="${v===state.view}">${esc(t.views[v])}</button>`).join('')}</div><p class="politics-line">${esc(t.lines[state.view])}</p><div class="politics-chart"></div><figcaption>${esc(t.chartNote)} <span class="phone-only">${esc(t.phoneNote)}</span><br><a href="#method">IMF WEO · ${esc(data.fiscal_source.dataset)}</a></figcaption></figure>`;
    draw();registerChart($('#chart-container figure'),c);
    $('#politics-government').innerHTML=c.terms.map((term,n)=>`<option value="${term.id}">${n+1}. ${esc(term.leader)} · ${esc(dates(term))}</option>`).join('');setSelect($('#politics-government'),g.id);
    const step=(to,label,arrow)=>`<button type="button" data-step="${arrow}" aria-label="${esc(label)}" ${to?`data-select-code="${c.code}" data-select-government="${to.id}"`:'disabled'}>${arrow}</button>`;
    const doc=data.documents[g.program_id],portrait=data.portraits[person(g)];
    $('#program-detail').innerHTML=`<div class="program-step">${step(c.terms[i-1],t.previous,'←')}<span>${esc(t.government)} ${i+1} / ${c.terms.length}</span>${step(c.terms[i+1],t.next,'→')}</div><div class="program-person">${portrait?`<img src="${portrait.data_uri}" alt="">`:''}<div><h3>${esc(g.leader)}</h3><p>${esc(dates(g))}</p></div></div><p class="coalition">${esc(g.coalition)}</p>${note(g)?`<p class="term-note">${esc(note(g))}</p>`:''}${doc?`<h4>${esc(t.promises)}</h4><ul>${doc[`summary_${lang}`].map(s=>`<li>${esc(s)}</li>`).join('')}</ul><a class="program-source" href="${esc(doc.url)}" target="_blank" rel="noopener">${esc(doc.title)} ↗</a><small>${esc(t.types[doc.kind])} · ${date(doc.published_on)}</small><small>${esc(t.notAssessed)}</small>`:`<p>${esc(t.missing)}</p>`}<p><a href="${esc(c.history_url)}" target="_blank" rel="noopener">${esc(t.historySource)}</a></p>`;
    $('#country-note').textContent=note(c);$('#country-note').hidden=!note(c);
  }

  const unitLabel=unit=>({percent:'%',pp_change:t.pp,percent_gdp:t.ofGdp,percent_cut:'%',pln_month:en?'PLN a month':'PLN měsíčně',sek_tonne:en?'SEK per tonne':'SEK za tunu',dkk_bn:en?'DKK billion':'mld. DKK'}[unit]||unit);
  function promiseLabel(p,which){
    const label=p[`${which}_label_${lang}`];if(label)return en?label.replace(/\bpp\b/g,'points'):label;
    const value=(p.operator==='gt'&&which==='target'?'> ':'')+new Intl.NumberFormat(en?'en-GB':'cs-CZ',{maximumFractionDigits:2}).format(p[which]);
    if(p.unit.startsWith('percent'))return percent(value)+(p.unit==='percent_gdp'?(en?' of GDP':' HDP'):'');
    if(en&&p.unit==='pln_month')return `PLN ${value} a month`;
    if(en&&p.unit==='dkk_bn')return `DKK ${value} billion`;
    return `${value} ${unitLabel(p.unit)}`;
  }
  // A yes/no promise (abolish a tax) is stored as 0 = 0 and has no length to draw.
  const drawable=p=>p.comparison==='matched'&&Number.isFinite(p.actual)&&!(p.target===0&&p.actual===0);
  function promiseVisual(p){
    const a=promiseLabel(p,'target'),b=promiseLabel(p,'actual');
    if(!drawable(p))return `<div class="promise-values"><div><small>${t.promised}</small><strong>${esc(a)}</strong></div><div><small>${t.actual}</small><strong>${esc(b)}</strong></div></div>`;
    const low=Math.min(0,p.target,p.actual),high=Math.max(1,p.target,p.actual),x=v=>155+(v-low)/(high-low)*305,zero=x(0);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 205" role="img" aria-label="${esc(t.promised+': '+a+'; '+t.actual+': '+b)}" style="font-family:Arial,Helvetica,sans-serif"><rect width="720" height="205" fill="#faf7ef"/><line x1="${zero}" y1="20" x2="${zero}" y2="120" stroke="#8b8d83"/>${[['target',a,t.promised,42],['actual',b,t.actual,100]].map(([key,label,heading,yy])=>`<text x="0" y="${yy+5}" font-size="14" fill="#55584f">${heading}</text><rect x="${Math.min(zero,x(p[key]))}" y="${yy-13}" width="${Math.max(2,Math.abs(x(p[key])-zero))}" height="26" fill="${key==='target'?'#a8b63f':'#171918'}" ${p.operator==='gt'&&key==='target'?'fill-opacity="0.2" stroke="#55584f" stroke-dasharray="3 3"':''}/><text x="475" y="${yy+5}" font-size="13" fill="#171918">${esc(label)}</text>`).join('')}<text x="155" y="145" font-size="11" fill="#55584f">${esc(unitLabel(p.unit))} · ${date(p.observed_on)}</text><text x="0" y="174" font-size="11" fill="#55584f">${esc(p.party)} · ${esc(p[`title_${lang}`])}</text><text x="0" y="195" font-size="10" fill="#55584f">${t.sourcesTitle}: publicspendingdata.org/deep-dives/european-politics/?code=${p.country}#${p.id}</text></svg>`;
  }
  const quoteLang={CZE:'cs',DEU:'de',DNK:'da',FRA:'fr',GBR:'en',POL:'pl',SWE:'sv',CHE:'de',UKR:'uk',USA:'en'};
  function renderPromises(){
    const c=country(),list=promisesOf(c);
    $('#promise-title').innerHTML=flag(c)+esc(en?`${list.length===1?'Promise':'Promises'} checked in ${c.code==='GBR'||c.code==='USA'?'the ':''}${name(c)}`:`${name(c)}: ${plural(list.length,'ověřený slib','ověřené sliby','ověřených slibů')}`);
    $('#promise-list').innerHTML=list.map(p=>{
      const src=data.crawl.sources[p.source_id],sourceURL=src.url+(p.page?'#page='+p.page:''),terms=c.terms.filter(g=>p.government_ids.includes(g.id)),v=VERDICT[p.status],reason=t.reasons[p.status];
      return `<article class="promise-card" data-promise-id="${p.id}"><header><span>${esc(p.party)} · ${src.election_year}</span><a href="#judging">${esc(t.judgeLink)}</a></header><h3>${tight(p[`title_${lang}`])}</h3><p class="promise-status">${mark(v)}<span><b>${esc(t.verdicts[v])}${reason?` (${esc(reason)})`:''}.</b> ${tight(t.outcomes[p.id])}.</span></p><p>${tight(p[`detail_${lang}`])}</p><figure class="promise-figure" id="${p.id}">${drawable(p)?`<div class="promise-mobile-summary"><span>${t.promised}: <b>${esc(promiseLabel(p,'target'))}</b></span><span>${t.actual}: <b>${esc(promiseLabel(p,'actual'))}</b></span></div>`:''}${promiseVisual(p)}<figcaption>${esc(t.asObserved)}: ${date(p.observed_on)} · ${p.deadline?t.deadline+': '+date(p.deadline):t.noDeadline}</figcaption></figure><p class="promise-terms"><b>${esc(t.promiseSource)}:</b> <a href="${esc(sourceURL)}" target="_blank" rel="noopener">${esc(src.party)} · ${src.election_year}${p.page?' · '+t.page+' '+p.page:''} ↗</a><br><b>${esc(t.resultSource)}:</b> ${p.evidence.length?p.evidence.map(e=>{const doc=data.crawl.sources[e.source_id];return `<a href="${esc(doc.url+(e.page?'#page='+e.page:''))}" target="_blank" rel="noopener">${esc(doc.title)}${e.page?' · '+t.page+' '+e.page:''} ↗</a>`;}).join(' / '):esc(t.noResult)}<br><b>${esc(t.inOffice)}:</b> ${terms.map(g=>`<a href="${esc(href(c,g))}" data-select-code="${c.code}" data-select-government="${g.id}" data-scroll="#country-detail">${esc(g.leader)} · ${esc(dates(g))}</a>`).join(' / ')}</p><details><summary>${t.original} ${en?'and':'a'} ${t.evidence.toLowerCase()}</summary><blockquote lang="${quoteLang[c.code]}">${esc(p.quote)}</blockquote><p><a href="${esc(sourceURL)}" target="_blank" rel="noopener">${esc(src.party)} · ${src.election_year}${p.page?' · '+t.page+' '+p.page:''} ↗</a></p><p class="crawl-proof">${t.crawl}: ${esc(src.retrieved_at)}<br>SHA-256: <code>${esc(src.sha256)}</code></p>${p.evidence.map(e=>{const doc=data.crawl.sources[e.source_id];return `<p><a href="${esc(doc.url+(e.page?'#page='+e.page:''))}" target="_blank" rel="noopener">${t.evidence}: ${esc(doc.title)}${e.page?' · '+t.page+' '+e.page:''} ↗</a><br><small>${t.crawl}: ${esc(doc.retrieved_at)} · SHA-256 <code>${esc(doc.sha256)}</code></small></p>`;}).join('')}</details></article>`;}).join('');
    list.forEach(p=>{const src=data.crawl.sources[p.source_id],el=$(`[data-promise-id="${p.id}"] figure`);window.PSDChart.register({el,slug:p.id,embeddable:false,title:()=>name(c)+' · '+p[`title_${lang}`],exports:drawable(p)?['csv','png']:['csv'],columns:[{key:'party',label:t.fields.party},{key:'promise',label:t.promises},{key:'target',label:t.promised,numeric:true},{key:'actual',label:t.actual,numeric:true},{key:'target_label',label:t.fields.target},{key:'actual_label',label:t.fields.actual},{key:'unit',label:t.fields.unit},{key:'comparison',label:t.fields.comparison},{key:'status',label:t.fields.status},{key:'observed_on',label:t.fields.observed},{key:'deadline',label:t.fields.deadline},{key:'source_url',label:t.source},{key:'source_page',label:t.page},{key:'source_sha256',label:'SHA-256'},{key:'outcome_urls',label:t.evidence},{key:'note',label:t.fields.note}],rows:()=>[{party:p.party,promise:p[`title_${lang}`],target:p.target,actual:p.actual,target_label:promiseLabel(p,'target'),actual_label:promiseLabel(p,'actual'),unit:unitLabel(p.unit),comparison:t.comparisons[p.comparison],status:t.verdicts[VERDICT[p.status]]+(t.reasons[p.status]?' · '+t.reasons[p.status]:''),observed_on:p.observed_on,deadline:p.deadline,source_url:src.url,source_page:p.page,source_sha256:src.sha256,outcome_urls:p.evidence.map(e=>data.crawl.sources[e.source_id].url).join(' | '),note:p[`detail_${lang}`]}],source:{name:src.party+' · '+src.election_year,url:src.url,extracted:src.retrieved_at.slice(0,10),definition:p[`detail_${lang}`],caveat:t.promiseScope}});});
  }

  function registerSummaries(){
    window.PSDChart.register({el:$('#european-politics-promises'),slug:'european-politics-promises',embeddable:false,title:()=>$('#pledge-title').textContent,exports:['csv'],columns:[{key:'country',label:t.country},{key:'party',label:en?'Party':'Strana'},{key:'promise',label:t.promised},{key:'outcome',label:t.actual},{key:'verdict',label:en?'Verdict':'Hodnocení'},{key:'observed_on',label:t.fields.observed},{key:'source_url',label:t.promiseSource+' · URL'},{key:'outcome_urls',label:t.resultSource+' · URL'}],rows:()=>data.promise_review.promises.map(p=>({country:name(data.countries.find(c=>c.code===p.country)),party:p.party,promise:p[`title_${lang}`],outcome:t.outcomes[p.id],verdict:t.verdicts[VERDICT[p.status]],observed_on:p.observed_on,source_url:data.crawl.sources[p.source_id].url,outcome_urls:p.evidence.map(e=>data.crawl.sources[e.source_id].url).join(' | ')})),source:{name:en?'Party election programs and official outcome sources':'Volební programy stran a oficiální zdroje výsledků',definition:t.pledgeNote,caveat:t.judgePick}});
    window.PSDChart.register({el:$('#european-politics-debt-change'),slug:'european-politics-debt-change',embeddable:false,title:()=>$('#ranking-title').textContent,exports:['csv'],columns:[{key:'country',label:t.country},{key:'from',label:`2015 · ${t.ofGdp}`,numeric:true},{key:'before',label:`2019 · ${t.ofGdp}`,numeric:true},{key:'pandemic',label:`2020 · ${t.ofGdp}`,numeric:true},{key:'to',label:`2024 · ${t.ofGdp}`,numeric:true},{key:'debt',label:t.debtChange,numeric:true}],rows:()=>ranking().map(r=>({country:name(r.c),from:r.from,before:r.c.observations.find(o=>o.year===2019)?.gross_debt_pct_gdp,pandemic:r.c.observations.find(o=>o.year===2020)?.gross_debt_pct_gdp,to:r.to,debt:Number(r.debt.toFixed(3))})),source:{...imfSource(),table:'GGXWDG_NGDP',definition:t.debtDefinition,caveat:t.notCause}});
  }

  function render(){renderPledges();renderPromises();renderRanking();renderFocus();}
  function syncURL(push=true){const url=new URL(location.href);url.searchParams.set('code',state.code);url.searchParams.set('government',state.government);url.searchParams.set('view',state.view);url.searchParams.set('lang',lang);history[push?'pushState':'replaceState'](null,'',url);}
  function select(code,government,scroll){
    if(!data.countries.some(c=>c.code===code))return;
    const moved=code!==state.code;state.code=code;state.government=government||null;
    if(moved)render();else renderFocus();
    syncURL();if(scroll)$(scroll).scrollIntoView({block:'start'});
  }
  $('#politics-country').addEventListener('change',e=>select(e.target.value));
  $('#politics-government').addEventListener('change',e=>select(state.code,e.target.value));
  document.addEventListener('click',e=>{const control=e.target.closest('[data-lang]');if(!control)return;const next=control.dataset.lang;if(!['cs','en'].includes(next)||next===lang)return;try{localStorage.setItem('psd-lang',next);}catch{}const url=new URL(location.href);url.searchParams.set('lang',next);location.href=url.href;});
  document.addEventListener('click',e=>{
    const view=e.target.closest('[data-view]');
    if(view&&data){state.view=view.dataset.view;renderFocus();syncURL();$(`[data-view="${state.view}"]`).focus({preventScroll:true});return;}
    if(e.target.closest('a[href="#judging"]'))$('#judging').open=true;
    const a=e.target.closest('[data-select-code]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    const {selectCode,selectGovernment,scroll,step}=a.dataset,inBand=a.closest('.politics-chart');
    select(selectCode,selectGovernment,scroll);
    // Redrawing replaces the control that was used; give keyboard users it back.
    if(step)($(`[data-step="${step}"]:not(:disabled)`)||$('[data-step]:not(:disabled)'))?.focus({preventScroll:true});
    else if(inBand)$(`.politics-chart [data-select-government="${selectGovernment}"]`)?.focus({preventScroll:true});
  });
  addEventListener('popstate',()=>{if(!data)return;const p=new URLSearchParams(location.search);state.code=data.countries.some(c=>c.code===p.get('code'))?p.get('code'):'CZE';state.government=p.get('government');state.view=viewOf(p.get('view'));render();});
  fetch('../../data/european-politics.v1.json?v=20260905').then(r=>{if(!r.ok)throw new Error(r.status);return r.json();}).then(d=>{
    data=d;if(!data.countries.some(c=>c.code===state.code))state.code='CZE';
    $('#politics-country').innerHTML=data.countries.map(c=>`<option value="${c.code}">${esc(name(c))}</option>`).join('');
    $('#load-status').hidden=true;$('#report').hidden=false;
    render();renderJudging();registerSummaries();
    if(legacyCode())history.replaceState(null,'',location.pathname+location.search+'#country-detail');
    syncURL(false);
    const count=data.countries.reduce((n,c)=>n+c.terms.length,0),linked=data.countries.reduce((n,c)=>n+c.terms.filter(g=>g.program_id).length,0);
    const manifestos=Object.values(data.crawl.sources).filter(s=>s.kind==='party_manifesto'),passages=manifestos.reduce((n,s)=>n+(s.candidate_count||0),0),checked=data.promise_review.promises.length;
    $('#promise-coverage').textContent=en
      ?`We searched ${manifestos.length} party programs and found ${passages} passages that mention public money. ${checked} were checked as promises; the rest are not confirmed promises.`
      :`Prošli jsme ${manifestos.length} volebních programů a našli ${passages} pasáží o veřejných penězích. Jako sliby jsme jich ověřili ${checked}; ostatní nejsou potvrzené sliby.`;
    $('#coverage-note').textContent=`${count} ${t.periods} · ${Object.keys(data.documents).length} ${t.documents} · ${linked}/${count} ${en?'periods with a linked program':'období s odkazem na program'}. ${t.coverage}`;
    $('#source-register-content').innerHTML=Object.values(data.crawl.sources).map(src=>`<p><a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(src.title||src.party+' · '+src.election_year)} ↗</a> · ${src.status==='extracted'?t.sourceText:t.crawlFailed}<br><small>${esc(src.retrieved_at)}${src.sha256?' · SHA-256 <code>'+esc(src.sha256)+'</code>':''}</small></p>`).join('');
    $('#portrait-credits').innerHTML=`<p>${t.portraitNote}</p>`+Object.entries(data.portraits).map(([who,p])=>`<p><a href="${esc(p.source)}" target="_blank" rel="noopener">${esc(who)} ↗</a> · ${esc(p.author)} ${esc(p.attribution||'')} · <a href="${esc(p.license_url||p.source)}" target="_blank" rel="noopener">${esc(p.license)}</a> · ${esc(p.image_date)}</p>`).join('');
    $('#fiscal-source').innerHTML=`<a href="${esc(data.fiscal_source.download_page)}" target="_blank" rel="noopener">IMF · ${esc(data.fiscal_source.dataset)} ↗</a>`;
    new ResizeObserver(()=>{const box=$('.politics-chart');if(box&&Math.abs(box.clientWidth-drawnWidth)>4)draw();}).observe($('#chart-container'));
    if(location.hash==='#judging')$('#judging').open=true;
    if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'start'});
    window.psdLanguageReady?.();
  }).catch(error=>{$('#load-status').hidden=false;$('#load-status').textContent=t.error;console.error('Politics report:',error);});
})();
