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
      phoneNote:'A number on the band matches the list below.',
      lines:{debt:'What the public sector owed at the end of each year, as a share of the economy (% of GDP).',balance:'Revenue minus spending each year, as a share of the economy (% of GDP). Bars below zero are deficits.',real:'The size of the economy with price rises removed (real GDP), set to 100 in 2005. The scale does not start at zero.'},
      views:{debt:'Public debt',balance:'Yearly deficit',real:'Size of the economy'},
      notCause:'These figures do not show what any government caused. Debt also moves with crises, economic growth, inflation and the budget a government inherits.',
      judgeLink:'How we decided',
      judgeDate:'Verdicts last reviewed:',
      judgeSource:'Each result comes from a ministry, tax office, social insurance or budget document. It is named on the country’s card with the page and the date checked.',
      judgeUnscored:'The target year is after 2024, the program states a view and does not commit to a result, or the only official figure uses a different definition.',
      judgeReversed:'The party promised not to do something, and it was done. Undoing it later does not cancel the break.',
      judgeOpen:'All of these governments were still in office at the end of 2024. Anything they did later is not covered.',
      judgeMissed:'An official source shows the measure was not in effect on the date checked. Coalition partners or lost votes may explain why, but they do not change the verdict.',
      judgeKept:'An official source shows the measure in effect while a government of that party was in office.',
      judgePick:'We chose the promises by hand: one measure from each program, two in Denmark. They are not a representative sample and do not rank governments.',
      judgingTitle:'How we decided, and who decided',
      columns:{country:'Country',promise:'What was promised',outcome:'What happened',verdict:'Verdict'},
      meanings:{kept:'in effect when checked',missed:'not in effect when checked',reversed:'the opposite was done, then undone',unscored:'no fair comparison possible'},
      pledgeIntro:'Ten countries so far, with one election program from each, by a party in government. Select a row to see the wording and the evidence.',
      title:'Government promises and public debt',
      pledgeNote:'The verdicts are the editorial judgement of Public Spending Data, not of the parties or an outside body. Every party is judged by the same rule: does an official source show the promised measure in effect on the date checked? Promises were checked up to 31 December 2024.',
      rankingNote:'All charts share one scale and show year-end debt; the dashed line is 100% of GDP. Shading marks changes of government. Change is in percentage points of GDP, calculated from unrounded figures.',
      debtTitle:'What the debt figures include',
      debtDefinition:'This is general-government gross debt. General government means central, regional and local government and social security. Gross means what is owed, without subtracting what the state owns. A share can fall while the amount owed rises, if the economy grows faster. All countries use the same IMF indicator, though what each country’s data cover can differ. In Ireland, the profits of multinational companies inflate GDP, so the share looks lower than it would against national income.',
      ledger:{title:'Debt under each government',who:'Government',debt:'Debt, % of GDP',change:'Change, points',elsewhere:'Typical change elsewhere',balance:'Average yearly balance',promise:'Checked promise',none:'none checked',short:'too short to measure',recent:'no full year yet'},
      ledgerNote:'Change in percentage points of GDP between the year-ends nearest to the start and end of each time in office, calculated from unrounded figures. “Typical change elsewhere” is the median of the other 15 countries over the same years: it shows how much of a rise or fall was happening everywhere.',
      clipped:'The figures start at the end of 2005, though this government took office earlier.',
      estimate:'IMF estimate, not a final figure:',
      balance:'Yearly balance · % of GDP',
      reference:'red line for comparison:',
      government:'Government',
      view:'Chart',
      debt:'Public debt · % of GDP',
      real:'Real GDP · 2005 = 100',
      nominalGdp:'GDP · USD bn',
      nominalDebt:'Public debt · USD bn',
      ofGdp:'% of GDP',
      chartNote:{debt:'The band shows who governed and by how many points debt changed. Select a government to open it.',balance:'The band shows who governed and the average yearly balance. Select a government to open it.',real:'The band shows who governed. Select a government to open it.'},
      more:'Details',
      methodTitle:'How to read this report',
      sourcesTitle:'Sources',
      portraitsTitle:'Portrait credits',
      m1:'Each promise comes from the election program of one governing party per country. We record the original wording, the page, the target, the date and the evidence of what happened. Opposition parties and earlier programs are not covered. No promise has been checked yet in Italy, Spain, the Netherlands, Belgium, Ireland or Austria.',
      m3:'Debt is general-government gross debt as a share of GDP, the value of everything the economy produces in a year. It is known once a year, so a government is measured from the year-end nearest to its first day to the year-end nearest to its last. A government with no year-end of its own has no figure. The typical change elsewhere is the median of the other 15 countries over the same years. The yearly balance is revenue minus spending, averaged over those years. Real GDP removes price rises; our index starts at 100 in 2005. All figures come from the IMF World Economic Outlook.',
      m4:'Debt and GDP are context, not a score. They also reflect inherited budgets, coalition talks, legislation, the financial crisis, the pandemic and war. A verdict covers one specific measure, not a whole party or government. Targets after 2024, party positions and figures with a different definition are not scored.',
      notAssessed:'This is a summary of the government’s own document, not a list of checked promises.',
      promiseScope:'One selected promise or two per country, with the government responsible and the original source. Dates checked vary; none is after 2024.',
      m1title:'What was promised',
      m2title:'Who held office',
      m2:'The timeline covers 1 January 2005 to 31 December 2025. A government here is one leader’s uninterrupted time in office, even if coalition partners changed. Time as a caretaker stays with the outgoing leader until the successor takes office, and short spells by an acting leader are noted. In the United States it follows the president, in Switzerland the parliamentary term of the Federal Council. Dates and parties were checked against Wikidata and, up to 2022, the ParlGov database of cabinets.',
      m3title:'What the numbers show',
      m4title:'What cannot be inferred',
      download:'Download governments, promises and sources (JSON) ↓',
      pp:'percentage points',
      knownThrough:'in office at the end of 2025',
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
      historySource:'Government history / archive ↗',
      coverage:'Governments reviewed: 30 December 2026. The timeline ends in 2025; this is not a live list of current governments.',
      verdicts:{kept:'Kept',missed:'Not kept',reversed:'Broken, then reversed',unscored:'Not scored'},reasons:{not_due:'target after 2024',scope_mismatch:'different definitions',position_only:'party position'},
      types:{policy_statement:'Government statement',coalition_agreement:'Coalition agreement',government_programme:'Government program',support_agreement:'Parliamentary support agreement',legislative_agenda:'Legislative agenda',legislature_plan:'Legislature plan',programme_overview:'Program overview',government_proposal:'Government proposal · not parliamentary approval',presidential_agenda:'Presidential agenda'},
      outcomes:{'cze-employer-contributions':'Rate still 24.8% in January 2024','deu-wealth-tax':'No wealth tax collected by the end of 2024','dnk-education-cuts':'Abolished from 2020','dnk-welfare-envelope':'Due in 2025, after our check ends','fra-corporation-tax':'25% from January 2022','gbr-ni-freeze':'This payroll charge rose 1.25 points in April 2022, undone in November','pol-minimum-pension':'PLN 1,200 from March 2020','swe-incineration-tax':'Abolished from January 2023','che-vat-position':'A view, not a pledge; VAT rose from 7.7% to 8.1% in 2024','ukr-defence-floor':'The only official figure also counts security and guarantees','usa-corporation-tax':'Rate still 21% in tax year 2024'}
    },
    cs:{
      fields:{party:'Strana',unit:'Jednotka',comparison:'Srovnatelnost',status:'Hodnocení',observed:'Ověřeno k',deadline:'Termín',note:'Poznámka',target:'Definice cíle',actual:'Definice výsledku'},
      comparisons:{matched:'stejná definice',policy:'platí, nebo neplatí',context:'jen kontext',unmatched:'chybí srovnatelný údaj'},
      inOffice:'U vlády',
      noResult:'srovnatelný úřední údaj jsme nenašli',
      resultSource:'Výsledek',
      promiseSource:'Slib',
      phoneNote:'Číslo na pásu odpovídá seznamu níže.',
      lines:{debt:'Kolik veřejný sektor dlužil na konci každého roku v poměru k ekonomice (% HDP).',balance:'Příjmy minus výdaje každého roku v poměru k ekonomice (% HDP). Sloupce pod nulou jsou schodky.',real:'Velikost ekonomiky po odečtení růstu cen (reálné HDP), rok 2005 = 100. Osa nezačíná nulou.'},
      views:{debt:'Veřejný dluh',balance:'Roční schodek',real:'Velikost ekonomiky'},
      notCause:'Tato čísla neukazují, co způsobila která vláda. Dluh mění i krize, růst ekonomiky, inflace a rozpočet, který vláda zdědí.',
      judgeLink:'Jak jsme rozhodovali',
      judgeDate:'Poslední revize hodnocení:',
      judgeSource:'Každý výsledek pochází z dokumentu ministerstva, daňové správy, sociálního pojištění nebo z rozpočtu. Na kartě země je uveden se stránkou a datem ověření.',
      judgeUnscored:'Cílový rok je až po roce 2024, program vyjadřuje postoj a nezavazuje se k výsledku, nebo má jediný úřední údaj jinou definici.',
      judgeReversed:'Strana slíbila, že něco neudělá, a stalo se to. Pozdější zrušení porušení slibu nemaže.',
      judgeOpen:'Všechny tyto vlády byly na konci roku 2024 stále v úřadu. Co udělaly později, report nezachycuje.',
      judgeMissed:'Úřední zdroj dokládá, že opatření k datu ověření neplatilo. Důvodem mohli být koaliční partneři nebo prohrané hlasování, hodnocení se tím ale nemění.',
      judgeKept:'Úřední zdroj dokládá, že opatření platilo v době, kdy byla vláda dané strany v úřadu.',
      judgePick:'Sliby jsme vybrali ručně: jedno opatření z každého programu, v Dánsku dvě. Nejde o reprezentativní vzorek ani o pořadí vlád.',
      judgingTitle:'Jak jsme rozhodovali a kdo rozhodoval',
      columns:{country:'Země',promise:'Co strana slíbila',outcome:'Co se stalo',verdict:'Hodnocení'},
      meanings:{kept:'při ověření platilo',missed:'při ověření neplatilo',reversed:'stal se opak, pak byl zrušen',unscored:'nelze spravedlivě porovnat'},
      pledgeIntro:'Zatím deset zemí, z každé jeden volební program strany, která byla u vlády. Výběrem řádku zobrazíte znění slibu a doklady.',
      title:'Sliby vlád a veřejný dluh',
      pledgeNote:'Hodnocení je redakční úsudek Public Spending Data, nikoli stran ani jiné instituce. Pro každou stranu platí stejné pravidlo: dokládá úřední zdroj, že slíbené opatření k datu ověření platilo? Sliby jsme ověřovali do 31. prosince 2024.',
      rankingNote:'Všechny grafy mají stejné měřítko a ukazují dluh na konci roku; čárkovaná čára je 100 % HDP. Stínování označuje změny vlád. Změna je v procentních bodech HDP, počítaná z nezaokrouhlených údajů.',
      debtTitle:'Co údaje o dluhu zahrnují',
      debtDefinition:'Jde o hrubý dluh vládních institucí. Vládní instituce jsou stát, kraje, obce a sociální zabezpečení. Hrubý dluh je to, co se dluží, bez odečtení majetku státu. Podíl může klesat, i když dlužná částka roste, pokud ekonomika roste rychleji. Všechny země mají stejný ukazatel MMF, rozsah národních dat se ale může lišit. V Irsku zvyšují HDP zisky nadnárodních firem, podíl proto vypadá nižší než vůči národnímu důchodu.',
      ledger:{title:'Dluh za jednotlivých vlád',who:'Vláda',debt:'Dluh, % HDP',change:'Změna, body',elsewhere:'Obvyklá změna jinde',balance:'Průměrné roční saldo',promise:'Ověřený slib',none:'neověřen',short:'příliš krátká doba',recent:'zatím bez celého roku'},
      ledgerNote:'Změna v procentních bodech HDP mezi konci roků, které jsou nejblíž začátku a konci vlády, počítaná z nezaokrouhlených údajů. „Obvyklá změna jinde“ je medián ostatních 15 zemí za stejné roky: ukazuje, nakolik dluh rostl nebo klesal všude.',
      clipped:'Údaje začínají koncem roku 2005, i když vláda nastoupila dříve.',
      estimate:'Odhad MMF, ne konečný údaj:',
      balance:'Roční saldo · % HDP',
      reference:'červená čára pro srovnání:',
      government:'Vláda',
      view:'Graf',
      debt:'Veřejný dluh · % HDP',
      real:'Reálné HDP · 2005 = 100',
      nominalGdp:'HDP · mld. USD',
      nominalDebt:'Veřejný dluh · mld. USD',
      ofGdp:'% HDP',
      chartNote:{debt:'Pás ukazuje, kdo vládl a o kolik bodů se dluh změnil. Výběrem vládu otevřete.',balance:'Pás ukazuje, kdo vládl a průměrné roční saldo. Výběrem vládu otevřete.',real:'Pás ukazuje, kdo vládl. Výběrem vládu otevřete.'},
      more:'Podrobnosti',
      methodTitle:'Jak report číst',
      sourcesTitle:'Zdroje',
      portraitsTitle:'Autoři portrétů',
      m1:'Každý slib pochází z volebního programu jedné vládní strany za zemi. Uvádíme původní znění, stránku, cíl, datum a doklad o výsledku. Opoziční strany ani starší programy pokryty nejsou. V Itálii, Španělsku, Nizozemsku, Belgii, Irsku a Rakousku jsme zatím žádný slib neověřili.',
      m3:'Dluh je hrubý dluh vládních institucí jako podíl HDP, tedy hodnoty všeho, co ekonomika za rok vyprodukuje. Známe ho jednou ročně, vládu proto měříme od konce roku nejbližšího jejímu nástupu do konce roku nejbližšího jejímu odchodu. Vláda, na kterou žádný konec roku nevychází, údaj nemá. Obvyklá změna jinde je medián ostatních 15 zemí za stejné roky. Roční saldo jsou příjmy minus výdaje, průměr za tyto roky. Reálné HDP je očištěné o růst cen; náš index začíná v roce 2005 na 100. Všechny údaje pocházejí z databáze MMF World Economic Outlook.',
      m4:'Dluh a HDP jsou souvislosti, ne známka. Odrážejí i zděděné rozpočty, koaliční jednání, zákony, finanční krizi, pandemii a válku. Hodnocení slibu se týká jednoho konkrétního opatření, ne celé strany nebo vlády. Cíle po roce 2024, postoje stran a údaje s jinou definicí nehodnotíme.',
      notAssessed:'Jde o shrnutí dokumentu samotné vlády, ne o seznam ověřených slibů.',
      promiseScope:'Jeden až dva vybrané sliby za zemi s odpovědnou vládou a původním zdrojem. Data ověření se liší, žádné není po roce 2024.',
      m1title:'Co bylo slíbeno',
      m2title:'Kdo byl u vlády',
      m2:'Časová osa pokrývá 1. leden 2005 až 31. prosinec 2025. Vládou zde rozumíme nepřerušenou dobu jednoho premiéra v úřadu, i když se změnili koaliční partneři. Doba v demisi zůstává u odcházejícího premiéra až do nástupu nástupce, krátká zastupování uvádíme v poznámce. Ve Spojených státech se řídí prezidentem, ve Švýcarsku volebním obdobím Spolkové rady. Data a strany jsme ověřili ve Wikidatech a do roku 2022 v databázi vlád ParlGov.',
      m3title:'Co ukazují čísla',
      m4title:'Co z toho neplyne',
      download:'Stáhnout vlády, sliby a zdroje (JSON) ↓',
      pp:'p. b.',
      knownThrough:'na konci roku 2025 v úřadu',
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
      historySource:'Historie vlád / archiv ↗',
      coverage:'Revize vlád: 30. prosince 2026. Osa končí rokem 2025; nejde o živý seznam současných vlád.',
      verdicts:{kept:'Splněno',missed:'Nesplněno',reversed:'Porušeno, pak vráceno',unscored:'Nehodnoceno'},reasons:{not_due:'cíl po roce 2024',scope_mismatch:'odlišné definice',position_only:'postoj strany'},
      types:{policy_statement:'Vládní prohlášení',coalition_agreement:'Koaliční smlouva',government_programme:'Vládní program',support_agreement:'Dohoda o parlamentní podpoře',legislative_agenda:'Legislativní program',legislature_plan:'Program volebního období',programme_overview:'Přehled programu',government_proposal:'Vládní návrh · bez schválení parlamentem',presidential_agenda:'Prezidentský program'},
      outcomes:{'cze-employer-contributions':'Sazba byla v lednu 2024 stále 24,8 %','deu-wealth-tax':'Do konce roku 2024 se majetková daň nevybírala','dnk-education-cuts':'Zrušeno od roku 2020','dnk-welfare-envelope':'Cílový rok 2025 je až po konci našeho ověřování','fra-corporation-tax':'25 % od ledna 2022','gbr-ni-freeze':'Tento odvod ze mzdy vzrostl v dubnu 2022 o 1,25 bodu, v listopadu zrušeno','pol-minimum-pension':'1 200 PLN od března 2020','swe-incineration-tax':'Zrušeno od ledna 2023','che-vat-position':'Postoj, ne závazek; DPH v roce 2024 vzrostla ze 7,7 % na 8,1 %','ukr-defence-floor':'Jediný úřední údaj zahrnuje i bezpečnost a záruky','usa-corporation-tax':'Sazba byla za daňový rok 2024 stále 21 %'}
    }
  };
  const t=copy[lang],en=lang==='en';
  const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const tight=v=>esc(v).replace(/ (?=%)/g,'\u00a0');
  document.querySelectorAll('[data-copy]').forEach(el=>{el.textContent=t[el.dataset.copy]||el.textContent;});
  document.title=(en?'Government promises and public debt':'Sliby vlád a veřejný dluh')+' | Public Spending Data';

  const {measure}=window.PSDGovernmentDebt,FIRST=2005,LAST=2025;
  const name=c=>c[`name_${lang}`],note=x=>x[`note_${lang}`];
  const fmt=(n,d=1)=>Number.isFinite(n)?new Intl.NumberFormat(en?'en-GB':'cs-CZ',{maximumFractionDigits:d,minimumFractionDigits:d}).format(n):'—';
  // A change that rounds to zero has no direction.
  const signed=n=>Number.isFinite(n)?(n>=.05?'+':n<=-.05?'−':'')+fmt(Math.abs(n)):'—';
  const percent=n=>en?`${n}%`:`${n}\u00a0%`;
  const time=s=>Date.parse(s+'T00:00:00Z'),start=time(`${FIRST}-01-01`),end=time(`${LAST+1}-01-01`);
  const date=s=>new Intl.DateTimeFormat(en?'en-GB':'cs-CZ',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(time(s)));
  const dates=g=>g.end?`${date(g.start)} – ${date(new Date(time(g.end)-86400000).toISOString().slice(0,10))}`:`${en?'since':'od'} ${date(g.start)}`;
  const flag=c=>`<img src="../../assets/flags/${esc(c.iso2)}.svg" alt="">`;
  const leader=g=>en?g.leader:g.leader.replace('Federal Council','Spolková rada');
  // Family names that are more than the last word.
  const SHORT={'Lars Løkke Rasmussen':'Løkke','Anders Fogh Rasmussen':'Fogh','Dominique de Villepin':'Villepin','José Luis Rodríguez Zapatero':'Zapatero','Herman Van Rompuy':'Van Rompuy','Elio Di Rupo':'Di Rupo','Alexander De Croo':'De Croo','Bart De Wever':'De Wever'};
  const surname=g=>g.leader.startsWith('Federal Council')?g.leader.split(' · ')[1]:SHORT[g.leader]||g.leader.split(' ').at(-1);
  const VIEWS=['debt','balance','real'],viewOf=value=>VIEWS.includes(value)?value:'debt';
  const KEYS={debt:'gross_debt_pct_gdp',balance:'balance_pct_gdp',real:'real_index'};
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
  const promisesUnder=(c,g)=>promisesOf(c).filter(p=>g.terms.some(term=>p.government_ids.includes(term.id)));
  const href=(c,g,hash='country-detail')=>`?${new URLSearchParams({lang,code:c.code,view:state.view,...(g?{government:g.id}:{})})}#${hash}`;
  const debtIn=(c,year)=>c.observations.find(o=>o.year===year)?.gross_debt_pct_gdp;
  const governments=c=>c.governments||=measure(c,data.countries.filter(o=>o!==c),FIRST,LAST);
  // A link may name any coalition phase; it opens the whole time in office.
  const chosen=c=>governments(c).find(g=>g.terms.some(term=>term.id===state.government))||null;
  const governedIn=(c,year)=>governments(c).filter(g=>time(g.start)<time(`${year+1}-01-01`)&&time(g.end||'2026-01-01')>time(`${year}-01-01`)).map(leader).join(' / ');
  const changes=c=>{const from=debtIn(c,FIRST),to=debtIn(c,LAST);return {from,to,debt:Number.isFinite(from)&&Number.isFinite(to)?to-from:null};};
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
    const all=data.promise_review.promises,terms=data.countries.flatMap(c=>c.terms),open=all.filter(p=>p.status==='not_implemented').every(p=>terms.some(g=>g.start<='2024-12-31'&&(!g.end||g.end>'2024-12-31')&&p.government_ids.includes(g.id)));
    const rule=(v,text)=>`<li>${mark(v)}<span><b>${esc(t.verdicts[v])}.</b> ${esc(text)}</span></li>`,reviewed=all.map(p=>p.reviewed_on).sort().at(-1);
    $('#judging-rules').innerHTML=`<p>${esc(t.judgePick)}</p><ul>${rule('kept',t.judgeKept)}${rule('missed',t.judgeMissed+(open?' '+t.judgeOpen:''))}${rule('reversed',t.judgeReversed)}${rule('unscored',t.judgeUnscored)}</ul><p>${esc(t.judgeSource)} ${esc(t.judgeDate)} ${date(reviewed)}.</p>`;
  }

  function scale(values,zero){
    const low=zero?Math.min(0,...values):Math.min(...values),high=zero?Math.max(0,...values):Math.max(...values),span=(high-low)||1;
    const step=[1,2,5,10,20,25,50,100].find(s=>span/s<=5.5)||200,min=Math.floor(low/step)*step,max=Math.ceil((high+span*.06)/step)*step;
    return {min,max,ticks:Array.from({length:Math.round((max-min)/step)+1},(_,i)=>min+i*step)};
  }
  // The peaks and troughs a reader would point at: each swing is at least an eighth of the whole range.
  function turningPoints(seen,key){
    const values=seen.map(o=>o[key]),least=(Math.max(...values)-Math.min(...values))/8,found=[];let top=seen[0],low=seen[0],rising=null;
    for(const o of seen){
      if(o[key]>top[key])top=o;if(o[key]<low[key])low=o;
      if(rising!==false&&top[key]-o[key]>=least){if(top!==seen[0])found.push(top);rising=false;low=o;}
      else if(rising!==true&&o[key]-low[key]>=least){if(low!==seen[0])found.push(low);rising=true;top=o;}
    }
    return found.filter(o=>o!==seen.at(-1)).sort((a,b)=>Math.max(b[key]-values[0],values[0]-b[key])-Math.max(a[key]-values[0],values[0]-a[key]));
  }
  // Drawn at the width it is shown, so labels keep their size on a phone.
  function svg(c,W){
    const narrow=W<700,L=40,R=narrow?14:22,T=narrow?66:48,B=T+(narrow?210:300),key=KEYS[state.view],plotW=W-L-R,list=governments(c),active=chosen(c);
    const seen=c.observations.filter(o=>Number.isFinite(o[key])),{min,max,ticks}=scale(seen.map(o=>o[key]),state.view!=='real');
    const x=ts=>L+(ts-start)/(end-start)*plotW,y=v=>B-(v-min)/(max-min)*(B-T);
    // Debt is a year-end reading; the balance and the economy belong to the whole year.
    const cx=o=>state.view==='debt'?x(time(`${o.year+1}-01-01`)):(x(time(`${o.year}-01-01`))+x(time(`${o.year+1}-01-01`)))/2;
    const span=g=>[x(Math.max(start,time(g.start))),x(Math.min(end,time(g.end||`${LAST+1}-01-01`)))];
    const text=(tx,ty,value,extra='')=>`<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" font-size="12" fill="#55584f" ${extra}>${esc(value)}</text>`,halo='stroke="#faf7ef" stroke-width="4" paint-order="stroke"';
    let body='';
    list.forEach((g,i)=>{const [a,b]=span(g);if(g===active)body+=`<rect x="${a}" y="${T}" width="${b-a}" height="${B-T}" fill="#c93237" opacity="0.1"/>`;else if(i%2)body+=`<rect x="${a}" y="${T}" width="${b-a}" height="${B-T}" fill="#171918" opacity="0.035"/>`;});
    for(const v of ticks)body+=`<line x1="${L}" y1="${y(v)}" x2="${W-R}" y2="${y(v)}" stroke="${v===0?'#8b8d83':'#d2ccc1'}"/>`+text(L-8,y(v)+4,fmt(v,0).replace('-','−'),'text-anchor="end"');
    data.events.forEach((event,i)=>{const xx=x(time(event.date)),yy=narrow?14+i*18:i===1?14:32,label=event[`title_${lang}`],right=i===0||xx+label.length*6.5+10<W;body+=`<a href="${esc(event.url)}" target="_blank" rel="noopener"><title>${esc(label)} · ${date(event.date)}</title><line x1="${xx}" y1="${yy-9}" x2="${xx}" y2="${B}" stroke="#8b8d83" stroke-dasharray="3 3"/>${text(xx+(right?6:-6),yy,label,`text-anchor="${right?'start':'end'}" ${halo}`)}</a>`;});
    const label=o=>state.view==='debt'?percent(fmt(o[key])):state.view==='balance'?signed(o[key]):fmt(o[key]);
    if(state.view==='balance'){
      const w=Math.max(5,plotW/seen.length*.62);
      body+=seen.map(o=>`<rect x="${(cx(o)-w/2).toFixed(1)}" y="${Math.min(y(0),y(o[key])).toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(1,Math.abs(y(o[key])-y(0))).toFixed(1)}" fill="#171918"><title>${o.year}: ${label(o)}</title></rect>`).join('');
    }else{
      let path='',joined=false;
      c.observations.forEach(o=>{if(!Number.isFinite(o[key])){joined=false;return;}path+=`${joined?'L':'M'}${cx(o).toFixed(1)},${y(o[key]).toFixed(1)} `;joined=true;});
      body+=`<path d="${path}" fill="none" stroke="#171918" stroke-width="3" stroke-linejoin="round"/>`+seen.map(o=>`<circle cx="${cx(o).toFixed(1)}" cy="${y(o[key]).toFixed(1)}" r="${narrow?3:4}" fill="#171918"><title>${o.year}: ${label(o)}</title></circle>`).join('');
      const kept=[],ends=[seen.at(-1),seen[0]],turns=turningPoints(seen,key);
      for(const o of [...ends,...turns])if(kept.every(k=>Math.abs(cx(k)-cx(o))>64)){kept.push(o);const i=seen.indexOf(o),under=!ends.includes(o)&&o[key]<seen[i-1][key],edge=cx(o)>W-R-22,near=cx(o)<L+22;body+=`<text x="${(edge?W-R+4:near?L+4:cx(o)).toFixed(1)}" y="${(y(o[key])+(under?22:-12)).toFixed(1)}" text-anchor="${edge?'end':near?'start':'middle'}" font-size="14" font-weight="bold" fill="#171918" ${halo}>${label(o)}</text>`;}
    }
    c.observations.forEach((o,i)=>{if(!narrow||i%5===0)body+=text(x(time(`${o.year}-07-02`)),B+18,narrow||plotW>880?String(o.year):`’${String(o.year).slice(2)}`,'text-anchor="middle"');});
    // Names go on the band where they fit and on steps below it where they do not; a phone uses the list's numbers.
    const top=B+30,tall=44,steps=[];
    list.forEach((g,i)=>{
      const value=state.view==='debt'?g.change:state.view==='balance'?g.balance:null,[a,b]=span(g),width=Math.max(2,b-a-1.5),mid=a+width/2,own=surname(g),need=own.length*7.4+8,fits=width>=need,fill=g===active?'#c93237':'#55584f';
      let inside='';
      if(fits)inside=`<text x="${mid.toFixed(1)}" y="${top+(value===null?27:19)}" text-anchor="middle" font-size="13" font-weight="bold" fill="#faf7ef">${esc(own)}</text>`+(value===null?'':`<text x="${mid.toFixed(1)}" y="${top+36}" text-anchor="middle" font-size="12" fill="#faf7ef">${signed(value)}</text>`);
      else if(narrow){if(width>11)inside=`<text x="${mid.toFixed(1)}" y="${top+27}" text-anchor="middle" font-size="12" font-weight="bold" fill="#faf7ef">${i+1}</text>`;}
      else{
        const words=own+(value===null?'':` ${signed(value)}`),half=words.length*6.4/2,tx=Math.min(W-R-half,Math.max(L+half,mid));
        let step=steps.findIndex(edge=>tx-half>edge+8);if(step<0){step=steps.length;steps.push(0);}steps[step]=tx+half;
        const ty=top+tall+17+step*17;
        inside=`<line x1="${mid.toFixed(1)}" y1="${top+tall}" x2="${mid.toFixed(1)}" y2="${ty-11}" stroke="#8b8d83"/>`+text(tx,ty,words,`text-anchor="middle" ${halo} ${g===active?'font-weight="bold"':''}`);
      }
      body+=`<a href="${esc(href(c,g))}" data-select-code="${c.code}" data-select-government="${g.id}" aria-label="${esc(leader(g)+' · '+dates(g))}"><title>${esc(leader(g))} · ${esc(dates(g))}</title><rect x="${a.toFixed(1)}" y="${top}" width="${width.toFixed(1)}" height="${tall}" fill="${fill}"/>${inside}</a>`;
    });
    const H=top+tall+14+steps.length*17,caption=`${name(c)} · ${t[state.view]} · ${FIRST}–${LAST}`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(caption)}" style="font-family:Arial,Helvetica,sans-serif"><title>${esc(caption)}</title><rect width="${W}" height="${H}" fill="#faf7ef"/>${body}</svg>`;
  }
  let drawnWidth=0;
  function draw(){const box=$('.politics-chart');if(!box)return;drawnWidth=Math.max(260,Math.round(box.clientWidth)||640);box.innerHTML=svg(country(),drawnWidth);}

  const dataStatus=v=>v==='actual'?(en?'actual':'skutečnost'):v==='estimate'?(en?'estimate':'odhad'):v;
  const edition=()=>en?data.weo.dataset:data.weo.dataset.replace('October','říjen');
  function estimates(c,key){const years=c.observations.filter(o=>o[`${key}_status`]&&o[`${key}_status`]!=='actual'&&Number.isFinite(o[key])).map(o=>o.year);return years.length?`${t.estimate} ${years.join(', ')}.`:'';}
  function imfSource(){return {name:'IMF · '+data.weo.dataset,url:data.weo.download_page,table:'NGDPD · GGXWDG_NGDP · GGXCNL_NGDP · NGDP_RPCH',edition:data.weo.dataset,extracted:data.weo.generated_at?.slice(0,10),definition:t.m3,caveat:t.m4,excludes:en?'Promise delivery and causal attribution.':'Plnění slibů a kauzální připsání výsledků.'};}
  const chartTitle=c=>`${name(c)} · ${t[state.view]} · ${FIRST}–${LAST}`;
  function registerChart(el,c){window.PSDChart.register({el,slug:'european-politics-economy-history',title:()=>chartTitle(c),exportCaption:()=>`${chartTitle(c)}\nIMF · ${data.weo.dataset} · publicspendingdata.org`,embeddable:false,exports:['csv','png'],columns:[{key:'year',label:en?'Year':'Rok'},{key:'gross_debt_pct_gdp',label:t.debt,numeric:true},{key:'balance_pct_gdp',label:t.balance,numeric:true},{key:'real_index',label:t.real,numeric:true},{key:'nominal_gdp_usd_bn',label:t.nominalGdp,numeric:true},{key:'gross_debt_usd_bn',label:t.nominalDebt,numeric:true},{key:'governments',label:t.government},{key:'gross_debt_pct_gdp_status',label:en?'Debt data status':'Stav údaje dluhu'}],rows:()=>c.observations.map(o=>({...o,governments:governedIn(c,o.year),gross_debt_pct_gdp_status:dataStatus(o.gross_debt_pct_gdp_status)})),source:imfSource()});}

  function renderFocus(){
    const c=country(),list=governments(c),g=chosen(c);if(!g)state.government=null;
    setSelect($('#politics-country'),c.code);
    const {from,to,debt}=changes(c),levels=en?`${percent(fmt(from))} to ${percent(fmt(to))} of GDP`:`${percent(fmt(from))} na ${percent(fmt(to))} HDP`;
    $('#country-title').innerHTML=flag(c)+esc(en?`${name(c)}: public debt went ${debt>0?'up':'down'} from ${levels}, ${FIRST}–${LAST}`:`${name(c)}: veřejný dluh ${debt>0?'vzrostl':'klesl'} z ${levels}, ${FIRST}–${LAST}`);
    const measured=list.filter(g=>g.change!==null),up=measured.reduce((a,b)=>b.change>a.change?b:a),down=measured.reduce((a,b)=>b.change<a.change?b:a);
    const part=g=>`${leader(g)} (${signed(g.change)}, ${en?'end of':'konec'} ${g.from}–${g.to}${Number.isFinite(g.elsewhere)?en?`; typical elsewhere ${signed(g.elsewhere)}`:`; obvykle jinde ${signed(g.elsewhere)}`:''})`;
    const sentences=[];
    if(up.change>0)sentences.push(en?`The largest rise, in points of GDP, came in the years of ${part(up)}.`:`Nejvíc bodů HDP dluh přibral v letech vlády: ${part(up)}.`);
    if(down.change<0)sentences.push(en?`The largest fall came in the years of ${part(down)}.`:`Nejvíc klesl v letech vlády: ${part(down)}.`);
    $('#country-lede').textContent=sentences.join(' ');
    $('#chart-container').innerHTML=`<figure class="politics-figure" id="european-politics-economy-history" data-psd-chart="european-politics-economy-history"><div class="politics-view" role="group" aria-label="${esc(t.view)}">${VIEWS.map(v=>`<button type="button" data-view="${v}" aria-pressed="${v===state.view}">${esc(t.views[v])}</button>`).join('')}</div><p class="politics-line">${esc(t.lines[state.view])}</p><div class="politics-chart"></div>${g?`<p class="picked" aria-live="polite"><b>${esc(leader(g))}</b>, ${esc(dates(g))}: ${esc(picked(g))} <a href="#term-${g.id}" data-to-term="${g.id}">${esc(t.more)} ↓</a></p>`:''}<figcaption>${esc(t.chartNote[state.view])} <span class="phone-only">${esc(t.phoneNote)}</span> ${esc(estimates(c,state.view==='real'?'real_gdp_growth_pct':KEYS[state.view]))}<br><a href="#method">IMF · ${esc(edition())}</a></figcaption></figure>`;
    draw();registerChart($('#chart-container figure'),c);renderLedger(c,list,g);
    $('#country-note').textContent=note(c);$('#country-note').hidden=!note(c);
  }

  const picked=g=>g.change===null?`${g.end?t.ledger.short:t.ledger.recent}.`:en
    ?`debt ${fmt(g.debtFrom)} → ${percent(fmt(g.debtTo))} of GDP, ${signed(g.change)} points. Typical change in the other 15 countries over the same years: ${signed(g.elsewhere)}.`
    :`dluh ${fmt(g.debtFrom)} → ${percent(fmt(g.debtTo))} HDP, ${signed(g.change)} bodu. Obvyklá změna v ostatních 15 zemích za stejné roky: ${signed(g.elsewhere)}.`;
  function renderLedger(c,list,active){
    const L=t.ledger,extent=Math.max(...list.map(g=>Math.abs(g.change||0)),1),column=(label,value,extra='')=>`<span class="term-cell ${extra}"><small>${esc(label)}</small>${value}</span>`;
    $('#ledger-title').textContent=L.title;
    $('#ledger-head').innerHTML=[L.who,L.debt,L.change,L.elsewhere,L.balance,L.promise].map(h=>`<span>${esc(h)}</span>`).join('');
    $('#government-list').innerHTML=list.map((g,i)=>[g,i]).reverse().map(([g,i])=>{
      const open=g===active,portrait=data.portraits[g.leader],known=g.change!==null,missing=g.end?L.short:L.recent,checked=promisesUnder(c,g);
      const bar=known?`<i class="term-bar" aria-hidden="true"><b style="${g.change<0?'right:50%':'left:50%'};width:${(Math.abs(g.change)/extent*50).toFixed(1)}%"></b></i>`:'';
      const verdicts=checked.map(p=>`<span class="term-verdict">${mark(VERDICT[p.status])}${esc(t.verdicts[VERDICT[p.status]])}</span>`).join('')||`<span class="term-none">${esc(L.none)}</span>`;
      return `<li class="${open?'is-open':''}"><button type="button" class="term-row" aria-expanded="${open}" aria-controls="term-${g.id}" data-toggle-government="${g.id}"><span class="term-who"><span class="term-number">${i+1}</span>${portrait?`<img src="../../${esc(portrait.path)}" alt="" loading="lazy" width="44" height="44">`:''}<span><b>${esc(leader(g))}</b><small>${esc(dates(g))}</small></span></span>${known?column(L.debt,`${fmt(g.debtFrom)} → ${fmt(g.debtTo)}`)+column(L.change,`<strong>${signed(g.change)}</strong>${bar}`,'term-change')+column(L.elsewhere,signed(g.elsewhere))+column(L.balance,signed(g.balance)):`<span class="term-cell term-missing">${esc(missing)}</span>`}${column(L.promise,verdicts,'term-promise')}</button><div class="term-detail" id="term-${g.id}" ${open?'':'hidden'}>${open?detail(c,g,checked):''}</div></li>`;
    }).join('');
    window.PSDChart.register({el:$('#european-politics-governments'),slug:'european-politics-governments',embeddable:false,title:()=>`${name(c)} · ${L.title}`,exports:['csv'],columns:[{key:'leader',label:L.who},{key:'parties',label:t.fields.party},{key:'start',label:en?'Took office':'Nástup'},{key:'end',label:en?'Left office':'Odchod'},{key:'from',label:en?'Measured from end of':'Měřeno od konce roku'},{key:'to',label:en?'Measured to end of':'Měřeno do konce roku'},{key:'debtFrom',label:(en?'Debt at start':'Dluh na začátku')+' · '+t.ofGdp,numeric:true},{key:'debtTo',label:(en?'Debt at end':'Dluh na konci')+' · '+t.ofGdp,numeric:true},{key:'change',label:L.change,numeric:true},{key:'elsewhere',label:L.elsewhere,numeric:true},{key:'balance',label:L.balance+' · '+t.ofGdp,numeric:true},{key:'promise',label:L.promise}],rows:()=>list.map(g=>{const round=n=>Number.isFinite(n)?Number(n.toFixed(3)):null,known=g.change!==null;return {leader:leader(g),parties:phases(g).map(p=>p.parties).join(' → '),start:g.start,end:g.end,from:known?g.from:null,to:known?g.to:null,debtFrom:known?round(g.debtFrom):null,debtTo:known?round(g.debtTo):null,change:round(g.change),elsewhere:round(g.elsewhere),balance:round(g.balance),promise:promisesUnder(c,g).map(p=>`${p[`title_${lang}`]}: ${t.verdicts[VERDICT[p.status]]}`).join(' | ')};}),source:{...imfSource(),definition:t.ledgerNote,caveat:t.notCause}});
  }

  const parties=term=>(!en&&term.coalition_cs)||term.coalition;
  // Coalition phases with the same parties read as one.
  function phases(g){return g.terms.reduce((list,term)=>{const last=list.at(-1);if(last&&last.parties===parties(term))last.end=term.end;else list.push({parties:parties(term),start:term.start,end:term.end});return list;},[]).filter(p=>p.parties);}
  function detail(c,g,checked){
    const held=phases(g);
    const notes=[...new Set(g.terms.map(note).filter(Boolean))],docs=[...new Set(g.terms.map(term=>term.program_id).filter(Boolean))].map(id=>data.documents[id]);
    const promises=checked.map(p=>`<p class="term-checked">${mark(VERDICT[p.status])}<span><b>${esc(p.party)}: ${tight(p[`title_${lang}`])}.</b> ${tight(t.outcomes[p.id])}. <a href="#promise-comparison">${esc(t.evidence)}</a></span></p>`).join('');
    return `<div>${held.map(p=>`<p class="term-parties"><b>${esc(p.parties)}</b>${held.length>1?`<small>${esc(dates(p))}</small>`:''}</p>`).join('')}${g.clipped?`<p>${esc(t.clipped)}</p>`:''}${notes.map(n=>`<p>${esc(n)}</p>`).join('')}${promises}<p><a href="${esc(c.history_url)}" target="_blank" rel="noopener">${esc(t.historySource)}</a></p></div>${docs.length?`<div class="term-programs"><h4>${esc(t.promises)}</h4>${docs.map(doc=>`<ul>${doc[`summary_${lang}`].map(s=>`<li>${esc(s)}</li>`).join('')}</ul><p><a class="program-source" href="${esc(doc.url)}" target="_blank" rel="noopener">${esc(doc.title)} ↗</a><small>${esc(t.types[doc.kind])} · ${date(doc.published_on)}</small></p>`).join('')}<small>${esc(t.notAssessed)}</small></div>`:''}`;
  }

  const ranking=()=>data.countries.map(c=>({c,...changes(c)})).filter(r=>Number.isFinite(r.debt)).sort((a,b)=>b.debt-a.debt);
  function renderRanking(){
    const list=ranking(),rose=list.filter(r=>r.debt>0).length,own=country(),W=240,H=92,L=2,R=2,T=4,B=90;
    const max=Math.max(...data.countries.flatMap(c=>c.observations.map(o=>o.gross_debt_pct_gdp).filter(Number.isFinite))),x=ts=>L+(ts-start)/(end-start)*(W-L-R),y=v=>B-v/max*(B-T);
    const path=c=>{let joined=false;return c.observations.map(o=>{const v=o.gross_debt_pct_gdp;if(!Number.isFinite(v)){joined=false;return '';}const point=`${joined?'L':'M'}${x(time(`${o.year+1}-01-01`)).toFixed(1)},${y(v).toFixed(1)}`;joined=true;return point;}).join(' ');};
    $('#ranking-title').textContent=en?`Debt went up in ${rose} of these ${list.length} countries between ${FIRST} and ${LAST}`:`Dluh mezi lety ${FIRST} a ${LAST} vzrostl v ${rose} z těchto ${list.length} zemí`;
    const owed=fmt(changes(own).to,0),jumped=list.filter(({c})=>debtIn(c,2020)>debtIn(c,2019)).length;
    $('#ranking-intro').textContent=en
      ?`${percent(owed)} of GDP (${name(own)}, ${LAST}) means ${owed} owed for every 100 the economy produced that year. In 2020, the first year of the pandemic, debt rose in ${jumped===list.length?`all ${list.length}`:`${jumped} of the ${list.length}`} countries. Select a country to open its governments.`
      :`${percent(owed)} HDP (${name(own)}, ${LAST}) znamená, že na každých 100 vyprodukovaných za ten rok připadá ${owed} dluhu. V roce 2020, prvním roce pandemie, dluh vzrostl ${jumped===list.length?`ve všech ${list.length}`:`v ${jumped} z ${list.length}`} zemích. Výběrem země zobrazíte její vlády.`;
    const estimated=data.countries.map(c=>[c,c.observations.filter(o=>o.gross_debt_pct_gdp_status==='estimate').map(o=>o.year)]).filter(([,years])=>years.length).map(([c,years])=>`${name(c)} ${years.join(', ')}`).join('; ');
    $('#ranking-source').textContent=`${t.reference[0].toUpperCase()+t.reference.slice(1)} ${name(own)}. ${estimated?`${t.estimate} ${estimated}. `:''}IMF · ${edition()}.`;
    $('#debt-ranking-list').innerHTML=list.map(({c,from,to,debt})=>`<li><a href="${esc(href(c))}" data-select-code="${c.code}" data-scroll="#country-detail" ${c===own?'aria-current="true"':''}><span class="debt-place">${flag(c)}${esc(name(c))}</span><span class="debt-change">${signed(debt)}</span><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${governments(c).map((g,i)=>{const a=x(Math.max(start,time(g.start))),b=x(Math.min(end,time(g.end||`${LAST+1}-01-01`)));return i%2?`<rect x="${a.toFixed(1)}" y="${T}" width="${(b-a).toFixed(1)}" height="${B-T}" fill="#171918" opacity=".06"/>`:'';}).join('')}<line x1="${L}" y1="${B}" x2="${W-R}" y2="${B}" stroke="#8b8d83"/><line x1="${L}" y1="${y(100)}" x2="${W-R}" y2="${y(100)}" stroke="#d2ccc1" stroke-dasharray="3 3"/>${c===own?'':`<path d="${path(own)}" fill="none" stroke="#c93237" stroke-width="1.5" opacity=".75"/>`}<path d="${path(c)}" fill="none" stroke="${c===own?'#c93237':'#171918'}" stroke-width="2.5" stroke-linejoin="round"/></svg><span class="debt-levels"><span>${FIRST}: ${percent(fmt(from))}</span><span>${LAST}: ${percent(fmt(to))}</span></span></a></li>`).join('');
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
    return '<div class="promise-plot"></div>';
  }
  // The numbers stand in words above the bars, so the card is complete without the renderer.
  async function drawPromises(){
    const plot=await window.PSDPlotReady;
    for(const p of promisesOf(country()).filter(drawable)){
      const host=$(`[data-promise-id="${p.id}"] .promise-plot`);if(!host)continue;
      plot.render(host,{type:'bar',diverging:true,animate:false,locale:en?'en-GB':'cs-CZ',title:p[`title_${lang}`],labelTitle:t.promises,
        rows:[{label:t.promised,which:'target',value:p.target},{label:t.actual,which:'actual',value:p.actual}],fields:[{key:'value',label:unitLabel(p.unit)}],
        rowColor:row=>row.which==='target'?'#a8b63f':'#171918',valueLabelFormat:(_,row)=>promiseLabel(p,row.which)});
    }
  }
  const quoteLang={CZE:'cs',DEU:'de',DNK:'da',FRA:'fr',GBR:'en',POL:'pl',SWE:'sv',CHE:'de',UKR:'uk',USA:'en'};
  function renderPromises(){
    const c=country(),list=promisesOf(c);
    $('#promise-comparison').hidden=!list.length;if(!list.length){$('#promise-list').innerHTML='';return;}
    $('#promise-title').innerHTML=flag(c)+esc(en?`${list.length===1?'Promise':'Promises'} checked in ${c.code==='GBR'||c.code==='USA'?'the ':''}${name(c)}`:`${name(c)}: ${plural(list.length,'ověřený slib','ověřené sliby','ověřených slibů')}`);
    $('#promise-list').innerHTML=list.map(p=>{
      const src=data.crawl.sources[p.source_id],sourceURL=src.url+(p.page?'#page='+p.page:''),terms=governments(c).filter(g=>g.terms.some(term=>p.government_ids.includes(term.id))),v=VERDICT[p.status],reason=t.reasons[p.status];
      return `<article class="promise-card" data-promise-id="${p.id}"><header><span>${esc(p.party)} · ${src.election_year}</span><a href="#judging">${esc(t.judgeLink)}</a></header><h3>${tight(p[`title_${lang}`])}</h3><p class="promise-status">${mark(v)}<span><b>${esc(t.verdicts[v])}${reason?` (${esc(reason)})`:''}.</b> ${tight(t.outcomes[p.id])}.</span></p><p>${tight(p[`detail_${lang}`])}</p><figure class="promise-figure" id="${p.id}">${drawable(p)?`<div class="promise-mobile-summary"><span>${t.promised}: <b>${esc(promiseLabel(p,'target'))}</b></span><span>${t.actual}: <b>${esc(promiseLabel(p,'actual'))}</b></span></div>`:''}${promiseVisual(p)}<figcaption>${esc(t.asObserved)}: ${date(p.observed_on)} · ${p.deadline?t.deadline+': '+date(p.deadline):t.noDeadline}</figcaption></figure><p class="promise-terms"><b>${esc(t.promiseSource)}:</b> <a href="${esc(sourceURL)}" target="_blank" rel="noopener">${esc(src.party)} · ${src.election_year}${p.page?' · '+t.page+' '+p.page:''} ↗</a><br><b>${esc(t.resultSource)}:</b> ${p.evidence.length?p.evidence.map(e=>{const doc=data.crawl.sources[e.source_id];return `<a href="${esc(doc.url+(e.page?'#page='+e.page:''))}" target="_blank" rel="noopener">${esc(doc.title)}${e.page?' · '+t.page+' '+e.page:''} ↗</a>`;}).join(' / '):esc(t.noResult)}<br><b>${esc(t.inOffice)}:</b> ${terms.map(g=>`<a href="${esc(href(c,g))}" data-select-code="${c.code}" data-select-government="${g.id}" data-scroll="#country-detail">${esc(leader(g))} · ${esc(dates(g))}</a>`).join(' / ')}</p><details><summary>${t.original} ${en?'and':'a'} ${t.evidence.toLowerCase()}</summary><blockquote lang="${quoteLang[c.code]}">${esc(p.quote)}</blockquote><p><a href="${esc(sourceURL)}" target="_blank" rel="noopener">${esc(src.party)} · ${src.election_year}${p.page?' · '+t.page+' '+p.page:''} ↗</a></p><p class="crawl-proof">${t.crawl}: ${esc(src.retrieved_at)}<br>SHA-256: <code>${esc(src.sha256)}</code></p>${p.evidence.map(e=>{const doc=data.crawl.sources[e.source_id];return `<p><a href="${esc(doc.url+(e.page?'#page='+e.page:''))}" target="_blank" rel="noopener">${t.evidence}: ${esc(doc.title)}${e.page?' · '+t.page+' '+e.page:''} ↗</a><br><small>${t.crawl}: ${esc(doc.retrieved_at)} · SHA-256 <code>${esc(doc.sha256)}</code></small></p>`;}).join('')}</details></article>`;}).join('');
    list.forEach(p=>{const src=data.crawl.sources[p.source_id],el=$(`[data-promise-id="${p.id}"] figure`);window.PSDChart.register({el,slug:p.id,embeddable:false,title:()=>name(c)+' · '+p[`title_${lang}`],exports:drawable(p)?['csv','png']:['csv'],columns:[{key:'party',label:t.fields.party},{key:'promise',label:t.promises},{key:'target',label:t.promised,numeric:true},{key:'actual',label:t.actual,numeric:true},{key:'target_label',label:t.fields.target},{key:'actual_label',label:t.fields.actual},{key:'unit',label:t.fields.unit},{key:'comparison',label:t.fields.comparison},{key:'status',label:t.fields.status},{key:'observed_on',label:t.fields.observed},{key:'deadline',label:t.fields.deadline},{key:'source_url',label:t.source},{key:'source_page',label:t.page},{key:'source_sha256',label:'SHA-256'},{key:'outcome_urls',label:t.evidence},{key:'note',label:t.fields.note}],rows:()=>[{party:p.party,promise:p[`title_${lang}`],target:p.target,actual:p.actual,target_label:promiseLabel(p,'target'),actual_label:promiseLabel(p,'actual'),unit:unitLabel(p.unit),comparison:t.comparisons[p.comparison],status:t.verdicts[VERDICT[p.status]]+(t.reasons[p.status]?' · '+t.reasons[p.status]:''),observed_on:p.observed_on,deadline:p.deadline,source_url:src.url,source_page:p.page,source_sha256:src.sha256,outcome_urls:p.evidence.map(e=>data.crawl.sources[e.source_id].url).join(' | '),note:p[`detail_${lang}`]}],source:{name:src.party+' · '+src.election_year,url:src.url,extracted:src.retrieved_at.slice(0,10),definition:p[`detail_${lang}`],caveat:t.promiseScope}});});
    drawPromises().catch(error=>console.error('Promise bars:',error));
  }

  function registerSummaries(){
    window.PSDChart.register({el:$('#european-politics-promises'),slug:'european-politics-promises',embeddable:false,title:()=>$('#pledge-title').textContent,exports:['csv'],columns:[{key:'country',label:t.country},{key:'party',label:en?'Party':'Strana'},{key:'promise',label:t.promised},{key:'outcome',label:t.actual},{key:'verdict',label:en?'Verdict':'Hodnocení'},{key:'observed_on',label:t.fields.observed},{key:'source_url',label:t.promiseSource+' · URL'},{key:'outcome_urls',label:t.resultSource+' · URL'}],rows:()=>data.promise_review.promises.map(p=>({country:name(data.countries.find(c=>c.code===p.country)),party:p.party,promise:p[`title_${lang}`],outcome:t.outcomes[p.id],verdict:t.verdicts[VERDICT[p.status]],observed_on:p.observed_on,source_url:data.crawl.sources[p.source_id].url,outcome_urls:p.evidence.map(e=>data.crawl.sources[e.source_id].url).join(' | ')})),source:{name:en?'Party election programs and official outcome sources':'Volební programy stran a oficiální zdroje výsledků',definition:t.pledgeNote,caveat:t.judgePick}});
    window.PSDChart.register({el:$('#european-politics-debt-change'),slug:'european-politics-debt-change',embeddable:false,title:()=>$('#ranking-title').textContent,exports:['csv'],columns:[{key:'country',label:t.country},...Array.from({length:LAST-FIRST+1},(_,i)=>({key:`y${FIRST+i}`,label:`${FIRST+i} · ${t.ofGdp}`,numeric:true})),{key:'debt',label:t.ledger.change,numeric:true}],rows:()=>ranking().map(r=>({country:name(r.c),...Object.fromEntries(r.c.observations.map(o=>[`y${o.year}`,o.gross_debt_pct_gdp])),debt:Number(r.debt.toFixed(3))})),source:{...imfSource(),table:'GGXWDG_NGDP',definition:t.debtDefinition,caveat:t.notCause}});
  }

  function render(){renderFocus();renderRanking();renderPledges();renderPromises();}
  function syncURL(push=true){const url=new URL(location.href);url.searchParams.set('code',state.code);if(state.government)url.searchParams.set('government',state.government);else url.searchParams.delete('government');url.searchParams.set('view',state.view);url.searchParams.set('lang',lang);history[push?'pushState':'replaceState'](null,'',url);}
  function select(code,government,scroll){
    if(!data.countries.some(c=>c.code===code))return;
    const moved=code!==state.code;state.code=code;state.government=government||null;
    if(moved)render();else renderFocus();
    syncURL();if(scroll)$(scroll).scrollIntoView({block:'start'});
  }
  $('#politics-country').addEventListener('change',e=>select(e.target.value));
  document.addEventListener('click',e=>{const control=e.target.closest('[data-lang]');if(!control)return;const next=control.dataset.lang;if(!['cs','en'].includes(next)||next===lang)return;try{localStorage.setItem('psd-lang',next);}catch{}const url=new URL(location.href);url.searchParams.set('lang',next);location.href=url.href;});
  document.addEventListener('click',e=>{
    const view=e.target.closest('[data-view]');
    if(view&&data){state.view=view.dataset.view;renderFocus();syncURL();$(`[data-view="${state.view}"]`).focus({preventScroll:true});return;}
    const row=e.target.closest('[data-toggle-government]');
    if(row&&data){const id=row.dataset.toggleGovernment;select(state.code,row.getAttribute('aria-expanded')==='true'?null:id);$(`[data-toggle-government="${id}"]`).focus({preventScroll:true});return;}
    const more=e.target.closest('[data-to-term]');
    if(more){e.preventDefault();const row=$(`[data-toggle-government="${more.dataset.toTerm}"]`);row.scrollIntoView({block:'center'});row.focus({preventScroll:true});return;}
    if(e.target.closest('a[href="#judging"]'))$('#judging').open=true;
    const a=e.target.closest('[data-select-code]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    const {selectCode,selectGovernment,scroll}=a.dataset,inBand=a.closest('.politics-chart');
    select(selectCode,selectGovernment,scroll);
    // Redrawing replaces the control that was used; give keyboard users it back.
    if(inBand)$(`.politics-chart [data-select-government="${selectGovernment}"]`)?.focus({preventScroll:true});
  });
  addEventListener('popstate',()=>{if(!data)return;const p=new URLSearchParams(location.search);state.code=data.countries.some(c=>c.code===p.get('code'))?p.get('code'):'CZE';state.government=p.get('government');state.view=viewOf(p.get('view'));render();});
  const load=url=>fetch(url).then(r=>{if(!r.ok)throw new Error(`${r.status} ${url}`);return r.json();});
  const METRICS=['gross_debt_pct_gdp','balance_pct_gdp','real_gdp_growth_pct','nominal_gdp_usd_bn'];
  // Governments are reviewed in this repository; the figures come from the published IMF release.
  function join(politics,fiscal){
    for(const c of politics.countries){
      const metrics=fiscal.series.find(s=>s.country_code===c.code).metrics;let index=100;
      c.observations=Array.from({length:LAST-FIRST+1},(_,i)=>{
        const row={year:FIRST+i};
        for(const key of METRICS){const seen=metrics[key]?.values.find(v=>v.year===row.year);row[key]=seen?.value??null;row[`${key}_status`]=seen?.status??null;}
        if(i)index=Number.isFinite(index)&&Number.isFinite(row.real_gdp_growth_pct)?index*(1+row.real_gdp_growth_pct/100):null;
        row.real_index=index;row.gross_debt_usd_bn=Number.isFinite(row.nominal_gdp_usd_bn)&&Number.isFinite(row.gross_debt_pct_gdp)?row.nominal_gdp_usd_bn*row.gross_debt_pct_gdp/100:null;
        return row;
      });
    }
    return {...politics,weo:{...fiscal.source,generated_at:fiscal.generated_at}};
  }
  Promise.all([load('../../data/european-politics.v1.json?v=83b7b04ed3d18c30'),load('/data/countries/profiles/sovereign-benchmark-slim.v2.json')]).then(([politics,fiscal])=>{
    data=join(politics,fiscal);if(!data.countries.some(c=>c.code===state.code))state.code='CZE';
    $('#politics-country').innerHTML=data.countries.map(c=>`<option value="${c.code}">${esc(name(c))}</option>`).join('');
    $('#load-status').hidden=true;$('#report').hidden=false;
    render();renderJudging();registerSummaries();
    if(legacyCode())history.replaceState(null,'',location.pathname+location.search+'#country-detail');
    syncURL(false);
    const count=data.countries.reduce((n,c)=>n+c.terms.length,0),linked=data.countries.reduce((n,c)=>n+c.terms.filter(g=>g.program_id).length,0),tenures=data.countries.reduce((n,c)=>n+governments(c).length,0);
    const manifestos=Object.values(data.crawl.sources).filter(s=>s.kind==='party_manifesto'),passages=manifestos.reduce((n,s)=>n+(s.candidate_count||0),0),checked=data.promise_review.promises.length;
    $('#promise-coverage').textContent=en
      ?`We searched ${manifestos.length} party programs and found ${passages} passages that mention public money. ${checked} were checked as promises; the rest are not confirmed promises.`
      :`Prošli jsme ${manifestos.length} volebních programů a našli ${passages} pasáží o veřejných penězích. Jako sliby jsme jich ověřili ${checked}; ostatní nejsou potvrzené sliby.`;
    $('#coverage-note').textContent=en?`${data.countries.length} countries, ${tenures} governments. We have linked the government program for ${linked} of the ${count} coalition periods, mostly from 2015 to 2024. ${t.coverage}`:`${data.countries.length} zemí, ${tenures} vlád. Vládní program je připojený u ${linked} z ${count} koaličních období, většinou z let 2015 až 2024. ${t.coverage}`;
    $('#source-register-content').innerHTML=Object.values(data.crawl.sources).map(src=>`<p><a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(src.title||src.party+' · '+src.election_year)} ↗</a> · ${src.status==='extracted'?t.sourceText:t.crawlFailed}<br><small>${esc(src.retrieved_at)}${src.sha256?' · SHA-256 <code>'+esc(src.sha256)+'</code>':''}</small></p>`).join('');
    $('#portrait-credits').innerHTML=`<p>${t.portraitNote}</p>`+Object.entries(data.portraits).map(([who,p])=>`<p><a href="${esc(p.source)}" target="_blank" rel="noopener">${esc(who)} ↗</a> · ${esc(p.author)} ${esc(p.attribution||'')} · <a href="${esc(p.license_url||p.source)}" target="_blank" rel="noopener">${esc(p.license)}</a> · ${esc(p.image_date)}</p>`).join('');
    $('#fiscal-source').innerHTML=`<a href="${esc(data.weo.download_page)}" target="_blank" rel="noopener">IMF · ${esc(edition())} ↗</a>`;
    new ResizeObserver(()=>{const box=$('.politics-chart');if(box&&Math.abs(box.clientWidth-drawnWidth)>4)draw();}).observe($('#chart-container'));
    if(location.hash==='#judging')$('#judging').open=true;
    if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'start'});
    window.psdLanguageReady?.();
  }).catch(error=>{$('#load-status').hidden=false;$('#load-status').textContent=t.error;console.error('Politics report:',error);});
})();
