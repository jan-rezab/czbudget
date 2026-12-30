(() => {
  const countryNames = {USA:['Spojené státy','United States'],CZE:['Česko','Czechia'],DEU:['Německo','Germany'],FRA:['Francie','France'],GBR:['Spojené království','United Kingdom'],POL:['Polsko','Poland']};
  const sectionNames = {
    G:['Velkoobchod a maloobchod','Wholesale and retail trade'],H:['Doprava a skladování','Transportation and storage'],I:['Ubytování a stravování','Accommodation and food'],J:['Informace a komunikace','Information and communication'],K:['Finance a pojištění','Finance and insurance'],L:['Nemovitosti','Real estate'],M:['Odborné a vědecké činnosti','Professional and scientific services'],N:['Administrativní a podpůrné činnosti','Administrative and support services'],O:['Veřejná správa a obrana','Public administration and defence'],P:['Vzdělávání','Education'],Q:['Zdravotní a sociální péče','Health and social work'],R:['Umění, zábava a rekreace','Arts, entertainment and recreation'],S:['Ostatní služby','Other services']
  };
  const divisionNames = {
    G45:['Motorová vozidla','Motor vehicles'],G46:['Velkoobchod','Wholesale trade'],G47:['Maloobchod','Retail trade'],H49:['Pozemní doprava','Land transport'],H50:['Vodní doprava','Water transport'],H51:['Letecká doprava','Air transport'],H52:['Skladování a podpora dopravy','Warehousing and transport support'],H53:['Pošta a kurýři','Postal and courier'],I55:['Ubytování','Accommodation'],I56:['Stravování','Food and beverage'],J58:['Vydavatelství','Publishing'],J59:['Film, video a hudba','Film, video and music'],J60:['Vysílání','Broadcasting'],J61:['Telekomunikace','Telecommunications'],J62:['Programování a IT poradenství','Computer programming and IT consultancy'],J63:['Informační služby','Information services'],K64:['Finanční služby','Financial services'],K65:['Pojištění a penze','Insurance and pensions'],K66:['Podpora finančních služeb','Financial support services'],L68:['Činnosti v nemovitostech','Real estate activities'],M69:['Právo a účetnictví','Legal and accounting'],M70:['Řízení podniků a poradenství','Head offices and management consulting'],M71:['Architektura a inženýrství','Architecture and engineering'],M72:['Výzkum a vývoj','Research and development'],M73:['Reklama a průzkum trhu','Advertising and market research'],M74:['Ostatní odborné činnosti','Other professional activities'],M75:['Veterinární činnosti','Veterinary activities'],N77:['Pronájem a leasing','Rental and leasing'],N78:['Zprostředkování práce','Employment activities'],N79:['Cestovní kanceláře','Travel agencies'],N80:['Bezpečnostní činnosti','Security activities'],N81:['Správa budov a úklid','Building services and cleaning'],N82:['Kancelářské a podpůrné činnosti','Office and business support'],O84:['Veřejná správa a obrana','Public administration and defence'],P85:['Vzdělávání','Education'],Q86:['Zdravotní péče','Human health'],Q87:['Pobytová sociální péče','Residential care'],Q88:['Ambulantní sociální péče','Social work'],R90:['Tvůrčí a umělecké činnosti','Creative and performing arts'],R91:['Knihovny, archivy a muzea','Libraries, archives and museums'],R92:['Hazardní hry','Gambling and betting'],R93:['Sport a rekreace','Sports and recreation'],S94:['Členské organizace','Membership organisations'],S95:['Opravy počítačů a zboží','Repair of computers and goods'],S96:['Ostatní osobní služby','Other personal services']
  };
  const copy = {
    cs:{title:"Kde lidé pracují a kdo je zaměstnává",allIndustries:"Všech 13 odvětví služeb ↓",sixCountries:"Šest zemí vedle sebe ↓",how:"Jak číst čísla ↓",shareTabs:"Odvětví",shareNote:"Jedna tečka je 1 % lidí zaměstnaných v dané skupině v roce 2024, zaokrouhleno. Plná tečka znamená veřejného zaměstnavatele: vládní instituci nebo podnik s nejméně 50% státním vlastnictvím.",ownershipTitle:"Veřejní zaměstnavatelé ve 13 odvětvích služeb",ownershipNote:"Podíl lidí s veřejným zaměstnavatelem ze všech zaměstnaných v odvětví, 2024. Odvětví jsou seřazená podle průměru čtyř zemí.",industryColumn:"Odvětví",opq:"Veřejná správa, vzdělávání a zdravotnictví dohromady",allWorkers:"Všichni zaměstnaní, včetně průmyslu a zemědělství",countsTitle:"Počty lidí, ze kterých podíly vycházejí",countsNote:"Lidé u veřejných zaměstnavatelů / všichni zaměstnaní v odvětví, v tisících, 2024.",scrollHint:"Tabulku posunete do strany →",nationalTitle:"Česko a Německo: jen celkové národní údaje",nationalNote:"ILOSTAT za ně nezveřejňuje rozpad podle odvětví a zaměstnavatele za rok 2024. Tyto údaje používají jinou metodiku, proto je se sloupci v tabulce neporovnávejte přímo.",comparisonTitle:"Šest zemí vedle sebe",comparisonNote:"Odvětví: podíl ze všech zaměstnaných lidí, modelované odhady ILO, 2024.",agriculture:"Zemědělství",industry:"Průmysl a stavebnictví",services:"Služby",publicColumn:"Veřejný zaměstnavatel",rate:"Míra nezaměstnanosti",workIn:"V čem lidé pracují",ofPeople:"zaměstnaných lidí",ofFte:"úvazků přepočtených na plné",ofIndicative:"zaměstnaných, orientačně",ofLabour:"lidí, kteří pracují nebo práci hledají",comparisonFoot:"Přerušovaný rámeček: národní údaj podle jiné metodiky. Česko počítá úvazky přepočtené na plné, ne lidi. Německo dělí počet k 30. červnu ročním průměrem.",picker:"Vyberte zemi",pickerNote:"Části 03 a 04 ukazují vybranou zemi.",servicesTitle:"Ve kterých službách lidé pracují",servicesNote:"Podíl z lidí zaměstnaných ve službách podle šetření pracovních sil, 2024. Nejdelší pruh má největší odvětví. Po rozbalení odvětví uvidíte jeho podrobné obory.",openAll:"Zobrazit všech 45 oborů",closeAll:"Skrýt obory",unreliable:"nízká spolehlivost",serviceCaveat:"Součet oborů se mírně liší od podílu služeb v části 02. Zde jde o výsledky šetření, tam o modelované odhady ILO.",statusTitle:"Kdo pracuje, kdo práci hledá a kdo ne",employed:"Pracují",unemployed:"Práci nemají a hledají ji",outside:"Nepracují a práci nehledají",outsideNote:"Ekonomicky neaktivní, například studenti a důchodci.",rateNote:"Počítá se jen z lidí, kteří pracují nebo práci hledají. Proto je vyšší než podíl nezaměstnaných ze všech lidí.",methodTitle:"Jak číst čísla",sourcesTitle:"Zdroje",release:"Kódy datového vydání",download:"Stáhnout všechna čísla (CSV)",source:"Zdroj",allReports:"Všechny reporty",loading:"Načítání publikovaných dat…",failed:"Data se nepodařilo načíst."},
    en:{title:"Where people work and who employs them",allIndustries:"All 13 service industries ↓",sixCountries:"Six countries side by side ↓",how:"How to read the figures ↓",shareTabs:"Industry",shareNote:"One dot is 1 % of people employed in the group in 2024, rounded. A filled dot means a public employer: a government body or an enterprise at least 50 % state owned.",ownershipTitle:"Public employers in 13 service industries",ownershipNote:"People with a public employer as a share of everyone employed in the industry, 2024. Industries are ordered by the average of the four countries.",industryColumn:"Industry",opq:"Public administration, education and health combined",allWorkers:"All workers, including industry and farming",countsTitle:"The numbers of people behind these shares",countsNote:"People with a public employer / all people employed in the industry, thousands, 2024.",scrollHint:"Scroll the table sideways →",nationalTitle:"Czechia and Germany: national totals only",nationalNote:"ILOSTAT publishes no 2024 split by industry and employer for them. These figures use other methods, so do not compare them directly with the columns in the table.",comparisonTitle:"Six countries side by side",comparisonNote:"Industries: share of all employed people, ILO modelled estimates, 2024.",agriculture:"Agriculture",industry:"Industry and construction",services:"Services",publicColumn:"Public employer",rate:"Unemployment rate",workIn:"What people work in",ofPeople:"of employed people",ofFte:"of full-time-equivalent jobs",ofIndicative:"of employed people, indicative",ofLabour:"of people working or looking for work",comparisonFoot:"Dashed outline: a national figure with a different method. Czechia counts full-time-equivalent jobs, not people. Germany divides a 30 June count by an annual average.",picker:"Choose a country",pickerNote:"Parts 03 and 04 show the country you choose.",servicesTitle:"Which services people work in",servicesNote:"Share of people employed in services, from labour force surveys, 2024. The largest industry has the longest bar. Open an industry to see its detailed activities.",openAll:"Show all 45 activities",closeAll:"Hide activities",unreliable:"low reliability",serviceCaveat:"The activities add up to slightly more or less than the services share in part 02. These are survey results; that share is an ILO modelled estimate.",statusTitle:"Who works, who is looking and who is not",employed:"Working",unemployed:"Not working, looking for work",outside:"Not working, not looking",outsideNote:"Outside the labour force, for example students and pensioners.",rateNote:"Counted only among people who work or look for work. That is why it is higher than the unemployed share of all people.",methodTitle:"How to read the figures",sourcesTitle:"Sources",release:"Data release codes",download:"Download all figures (CSV)",source:"Source",allReports:"All reports",loading:"Loading published data…",failed:"Could not load data."}
  };
  // Definitions a reader needs before quoting a figure. Each pair is Czech, English.
  const methodNotes = [
    [['Veřejný zaměstnavatel','Public employer'],['Definice ILO: vládní instituce a podniky s nejméně 50% státním vlastnictvím. Zdroj tyto dvě skupiny neodděluje. Část lidí ve veřejné správě má podle zdroje soukromého zaměstnavatele; hodnoty uvádíme tak, jak jsou zveřejněné.','The ILO definition: government bodies and enterprises at least 50 % state owned. The source does not separate the two. It records some people in public administration with a private employer; we show the values as published.']],
    [['Lidé, ne úvazky','People, not jobs'],['Údaje ILOSTAT počítají zaměstnané lidi. Jen český národní údaj počítá úvazky přepočtené na plné: dva poloviční úvazky jsou jeden plný.','ILOSTAT figures count employed people. Only the Czech national figure counts full-time equivalents: two half-time jobs make one.']],
    [['Šetření a odhad','Survey and estimate'],['Podíly služeb, průmyslu a zemědělství v části 02 jsou modelované odhady ILO. Ostatní údaje ILOSTAT pocházejí z národních šetření. Kvůli tomu se podíl a součet služeb mírně liší.','The shares of services, industry and agriculture in part 02 are ILO modelled estimates. Other ILOSTAT figures come from national surveys. That is why the services share and the services total differ slightly.']],
    [['Věk','Age'],['Spojené státy sledují lidi od 16 let, ostatní země od 15 let.','The United States covers people aged 16 and over, the other countries 15 and over.']],
    [['Německo','Germany'],['Počet lidí u veřejných zaměstnavatelů je stav k 30. červnu 2024. Celkem 45,96 milionu zaměstnaných je roční průměr národní statistiky, proto se liší od šetření v části 04.','The number of people with public employers is a count on 30 June 2024. The total of 45.96 million employed is an annual average from national statistics, so it differs from the survey in part 04.']],
    [['Nízká spolehlivost','Low reliability'],['Tak označuje ILOSTAT malé skupiny s nepřesným odhadem ze šetření.','ILOSTAT marks small groups this way when the survey estimate is imprecise.']],
  ];
  const sourceNames = [
    ['ownership',['ILOSTAT, zaměstnanost podle odvětví a institucionálního sektoru','ILOSTAT, employment by economic activity and institutional sector']],
    ['employment_shares',['Světová banka, modelované odhady ILO','World Bank, ILO modelled estimates']],
    ['service_divisions',['ILOSTAT, zaměstnanost podle oddílů ISIC Rev. 4, šetření pracovních sil','ILOSTAT, employment by ISIC Rev. 4 division, labour force surveys']],
    ['labour_status',['ILOSTAT, ekonomická aktivita obyvatel, šetření pracovních sil','ILOSTAT, population by labour force status, labour force surveys']],
  ];
  const order = ['USA','CZE','DEU','FRA','GBR','POL'];
  const inCountry = {USA:['Ve Spojených státech','In the United States'],CZE:['V Česku','In Czechia'],DEU:['V Německu','In Germany'],FRA:['Ve Francii','In France'],GBR:['Ve Spojeném království','In the United Kingdom'],POL:['V Polsku','In Poland']};
  const shareGroups = [
    ['Q',null,['lidí ve zdravotnictví a sociální péči','health and social care workers']],
    ['P',null,['lidí ve vzdělávání','people working in education']],
    ['O',null,['lidí ve veřejné správě a obraně','people working in public administration and defence']],
    ['TOTAL',['Všichni zaměstnaní','All workers'],['všech zaměstnaných','all workers']],
  ];
  let data, lang, country = 'USA', shareGroup = 'Q', openSections = new Set();
  const $ = id => document.getElementById(id);
  const val = row => Number(String(row?.source_value ?? row?.persons_thousands ?? 0).replace(/,/g,''));
  const number = (value, digits=1) => new Intl.NumberFormat(lang === 'cs' ? 'cs-CZ' : 'en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits}).format(value);
  const pct = value => `${number(value,1)}\u00a0%`;
  // Source counts are in thousands of people.
  const people = thousands => thousands >= 1000
    ? `${number(thousands/1000,1)} ${lang==='cs'?'milionu lidí':'million people'}`
    : `${number(thousands,thousands<10?1:0)} ${lang==='cs'?(thousands<10?'tisíce lidí':'tisíc lidí'):'thousand people'}`;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
  const sourceLink = (url,label) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`;
  const loc = pair => pair?.[lang === 'cs' ? 0 : 1] || '';
  const c = () => copy[lang];
  const lowerFirst = text => text.charAt(0).toLowerCase()+text.slice(1);
  const within = code => lowerFirst(loc(inCountry[code]));
  const national = (code,metric) => data.series.national_public.find(row => row.country_code===code && row.metric===metric);
  const bar = (value,className='') => `<i class="jm-track ${className}"><i style="width:${Math.max(0,Math.min(100,value))}%"></i></i>`;

  function publicShares(section) {
    return order.flatMap(code => {
      const row = sector => data.series.ownership.find(item => item.country_code===code && item.isic_section===section && item.employer_sector===sector);
      const publicRow=row('public'), totalRow=row('total');
      return publicRow && totalRow ? [{code,value:val(publicRow)/val(totalRow)*100}] : [];
    });
  }

  function renderShare() {
    // Countries keep the health order in every group, so switching compares like with like.
    const healthOrder = publicShares('Q').sort((a,b) => b.value-a.value).map(item => item.code);
    const shares = publicShares(shareGroup).sort((a,b) => healthOrder.indexOf(a.code)-healthOrder.indexOf(b.code));
    const subject = loc(shareGroups.find(([key]) => key===shareGroup)[2]);
    const whole = value => `${number(value,0)}\u00a0%`;
    $('jm-share').hidden = !shares.length;
    if (!shares.length) return;
    const ranked = [...shares].sort((a,b) => b.value-a.value), top=ranked[0], low=ranked.at(-1);
    const compared = ranked.length>1;
    $('jm-share-title').textContent = lang==='cs'
      ? `${loc(inCountry[top.code])} má veřejného zaměstnavatele ${whole(top.value)} ${subject}.${compared?` ${loc(inCountry[low.code])} je to ${whole(low.value)}.`:''}`
      : `${loc(inCountry[top.code])}, ${whole(top.value)} of ${subject} have a public employer.${compared?` ${loc(inCountry[low.code])}, ${whole(low.value)}.`:''}`;
    $('jm-share-tabs').setAttribute('aria-label',c().shareTabs);
    $('jm-share-tabs').innerHTML = shareGroups.map(([key,label]) => `<button type="button" data-share="${key}" aria-pressed="${key===shareGroup}">${esc(loc(label || sectionNames[key]))}</button>`).join('');
    $('jm-share-tabs').querySelectorAll('button').forEach(button => button.addEventListener('click',() => {shareGroup=button.dataset.share;renderShare();$('jm-share-tabs').querySelector(`[data-share="${shareGroup}"]`).focus();}));
    // One dot is one percent, filled from the bottom row up.
    $('jm-share-grid').innerHTML = shares.map(({code,value}) => {
      const filled=Math.round(value);
      const dots=Array.from({length:100},(_,index) => `<i${(9-Math.floor(index/10))*10+index%10<filled?' class="on"':''}></i>`).join('');
      return `<div data-country-share="${code}"><div class="jm-dots" aria-hidden="true">${dots}</div><strong>${pct(value)}</strong><span>${esc(loc(countryNames[code]))}</span></div>`;
    }).join('');
    const missing = order.filter(code => !shares.some(item => item.code===code)).map(code => loc(countryNames[code]));
    const names = missing.join(lang==='cs'?' a ':' and ');
    let gap = missing.length ? (lang==='cs' ? `${names}: ILOSTAT za rok 2024 nezveřejňuje rozpad podle odvětví a zaměstnavatele.` : `${names}: ILOSTAT publishes no 2024 split by industry and owner.`) : '';
    if (shareGroup==='TOTAL') {
      const czech=national('CZE','reported_public_sector_share'), german=national('DEU','public_employers_total_persons'), germanTotal=national('DEU','total_employed_persons');
      const parts=[];
      if (czech) parts.push(`${loc(countryNames.CZE)} ${pct(val(czech))} ${lang==='cs'?'úvazků přepočtených na plné':'of full-time-equivalent jobs'}`);
      if (german && germanTotal) parts.push(`${loc(countryNames.DEU)} ${lang==='cs'?'přibližně':'about'} ${pct(val(german)/val(germanTotal)*100)} ${lang==='cs'?'zaměstnaných':'of people employed'}`);
      if (parts.length) gap = `${lang==='cs'?'Národní údaje podle jiné metodiky':'National figures, different method'}: ${parts.join(', ')}.`;
    }
    $('jm-share-note').innerHTML = `${esc(c().shareNote)} ${sourceLink(data.series.ownership[0].source_url,'ILOSTAT')}${gap?`<br>${esc(gap)}`:''}`;
  }

  function renderOwnership() {
    const sections = Object.keys(sectionNames);
    const codes = publicShares('TOTAL').sort((a,b) => b.value-a.value).map(item => item.code);
    $('ownership').hidden = !codes.length;
    if (!codes.length) return;
    const row = (code,section,sector) => data.series.ownership.find(item => item.country_code===code && item.isic_section===section && item.employer_sector===sector);
    const counts = (code,keys) => {
      const pairs = keys.map(key => [row(code,key,'public'),row(code,key,'total')]);
      return pairs.every(([a,b]) => a&&b) ? [pairs.reduce((sum,[a]) => sum+val(a),0),pairs.reduce((sum,[,b]) => sum+val(b),0)] : null;
    };
    const lines = sections.map(section => ({section,label:loc(sectionNames[section]),cells:codes.map(code => counts(code,[section]))}))
      .map(line => {const shares=line.cells.filter(Boolean).map(([a,b]) => a/b*100);return {...line,shares,mean:shares.reduce((a,b) => a+b,0)/shares.length};})
      .filter(line => line.shares.length).sort((a,b) => b.mean-a.mean);
    const summary = [
      {label:c().opq,cells:codes.map(code => counts(code,['O','P','Q'])),total:true},
      {label:c().allWorkers,cells:codes.map(code => counts(code,['TOTAL'])),total:true},
    ];
    const widest = [...lines].filter(line => line.shares.length===codes.length).sort((a,b) => (Math.max(...b.shares)-Math.min(...b.shares))-(Math.max(...a.shares)-Math.min(...a.shares)))[0];
    if (widest && codes.length>1) {
      const high=widest.shares.indexOf(Math.max(...widest.shares)), low=widest.shares.indexOf(Math.min(...widest.shares));
      $('jm-ownership-lead').textContent = lang==='cs'
        ? `Největší rozdíl je v odvětví ${lowerFirst(widest.label)}: ${within(codes[high])} má veřejného zaměstnavatele ${pct(widest.shares[high])} lidí, ${within(codes[low])} ${pct(widest.shares[low])}.`
        : `The widest gap is in ${lowerFirst(widest.label)}: ${within(codes[high])} ${pct(widest.shares[high])} of workers have a public employer, ${within(codes[low])} ${pct(widest.shares[low])}.`;
    }
    const cell = pair => pair ? `<span role="cell"><b>${pct(pair[0]/pair[1]*100)}</b>${bar(pair[0]/pair[1]*100)}</span>` : '<span role="cell"><b>—</b></span>';
    $('jm-ownership').innerHTML = `<div class="jm-matrix" role="table" aria-label="${esc(c().ownershipTitle)}" style="--jm-columns:${codes.length}"><div role="row" class="jm-matrix-head"><span role="columnheader">${esc(c().industryColumn)}</span>${codes.map(code => `<span role="columnheader">${esc(loc(countryNames[code]))}</span>`).join('')}</div>${[...lines,...summary].map(line => `<div role="row"${line.total?' class="total"':''}><span role="rowheader">${esc(line.label)}</span>${line.cells.map(cell).join('')}</div>`).join('')}</div>`;
    const thousands = value => number(value,value<10?1:0);
    $('jm-counts').innerHTML = `<p>${esc(c().countsNote)}</p><p class="jm-scroll-hint" aria-hidden="true">${esc(c().scrollHint)}</p><div class="jm-table-wrap" tabindex="0" role="region" aria-label="${esc(c().countsTitle)}"><table><thead><tr><th scope="col">${esc(c().industryColumn)}</th>${codes.map(code => `<th scope="col">${esc(loc(countryNames[code]))}</th>`).join('')}</tr></thead><tbody>${[...lines,...summary].map(line => `<tr><th scope="row">${esc(line.label)}</th>${line.cells.map(pair => `<td>${pair?`${thousands(pair[0])} / ${thousands(pair[1])}`:'—'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    $('jm-ownership-source').innerHTML = sourceLink(data.series.ownership[0].source_url,'ILOSTAT');
    renderNational();
  }

  function renderNational() {
    const cards=[];
    const czShare=national('CZE','reported_public_sector_share'), czPublic=national('CZE','public_sector_fte'), czTotal=national('CZE','total_economy_fte'), czGov=national('CZE','general_government_fte');
    if (czShare && czPublic && czTotal && czGov) {
      const n = value => number(value,0);
      cards.push([countryNames.CZE,pct(val(czShare)),c().ofFte,lang==='cs'
        ? `${n(val(czPublic))} ze ${n(val(czTotal))} plných úvazků, rok 2024. Z toho vládní instituce ${n(val(czGov))} a veřejné podniky ${n(val(czPublic)-val(czGov))} (vypočteno odečtením).`
        : `${n(val(czPublic))} of ${n(val(czTotal))} full-time equivalents, 2024. Government bodies account for ${n(val(czGov))} and public corporations for ${n(val(czPublic)-val(czGov))} (calculated by subtraction).`,
        [[czPublic.source_url,lang==='cs'?'Český statistický úřad':'Czech Statistical Office']]]);
    }
    const dePublic=national('DEU','public_employers_total_persons'), deTotal=national('DEU','total_employed_persons'), deCore=national('DEU','public_service_persons'), deOwned=national('DEU','majority_public_private_law_entities_persons');
    if (dePublic && deTotal && deCore && deOwned) {
      const m = value => number(value/1000,2);
      cards.push([countryNames.DEU,pct(val(dePublic)/val(deTotal)*100),c().ofIndicative,lang==='cs'
        ? `Vypočteno: ${m(val(dePublic))} milionu lidí u veřejných zaměstnavatelů k 30. červnu 2024 děleno ${m(val(deTotal))} milionu zaměstnaných, roční průměr. Veřejná služba má ${m(val(deCore))} milionu lidí, převážně veřejné firmy ${m(val(deOwned))} milionu.`
        : `Calculated: ${m(val(dePublic))} million people with public employers on 30 June 2024, divided by ${m(val(deTotal))} million employed, annual average. The public service has ${m(val(deCore))} million people and majority-public companies ${m(val(deOwned))} million.`,
        [[dePublic.source_url,'Destatis'],[deTotal.source_url,lang==='cs'?'Destatis, zaměstnaní celkem':'Destatis, total employed']]]);
    }
    $('jm-national').hidden = !cards.length;
    $('jm-national-cards').innerHTML = cards.map(([name,value,unit,text,links]) => `<article><h4>${esc(loc(name))}</h4><p><strong>${value}</strong> ${esc(unit)}</p><p>${esc(text)}</p><p>${links.map(([url,label]) => sourceLink(url,label)).join(' · ')}</p></article>`).join('');
  }

  function renderComparison() {
    const sectors=['services','industry','agriculture'];
    const totals=Object.fromEntries(publicShares('TOTAL').map(item => [item.code,item.value]));
    const czech=national('CZE','reported_public_sector_share'), german=national('DEU','public_employers_total_persons'), germanTotal=national('DEU','total_employed_persons');
    const publicShare = code => totals[code]!==undefined ? [totals[code],c().ofPeople]
      : code==='CZE'&&czech ? [val(czech),c().ofFte,true]
      : code==='DEU'&&german&&germanTotal ? [val(german)/val(germanTotal)*100,c().ofIndicative,true] : null;
    const rows=order.map(code => ({code,shares:sectors.map(sector => data.series.employment_shares.find(row => row.country_code===code && row.sector===sector)),rate:data.series.labour_status.find(row => row.country_code===code && row.metric==='unemployment_rate')})).filter(row => row.shares.every(Boolean));
    const ranked=rows.map(row => ({code:row.code,value:val(row.shares[0])})).sort((a,b) => a.value-b.value), low=ranked[0], high=ranked.at(-1);
    $('jm-comparison-lead').textContent = low && low.value>50 && ranked.length>1 ? (lang==='cs'
      ? `Ve všech zemích pracuje většina lidí ve službách: ${within(low.code)} ${pct(low.value)}, ${within(high.code)} ${pct(high.value)}.`
      : `Most people work in services in every country: ${pct(low.value)} ${within(low.code)}, ${pct(high.value)} ${within(high.code)}.`) : '';
    $('jm-broad').innerHTML = `<p class="jm-legend">${sectors.map(sector => `<span><i class="${sector}"></i>${esc(c()[sector])}</span>`).join('')}</p><div class="jm-six" role="table" aria-label="${esc(c().comparisonTitle)}"><div role="row" class="jm-six-head"><span role="columnheader">${esc(loc(['Země','Country']))}</span><span role="columnheader">${esc(c().workIn)}</span><span role="columnheader">${esc(c().publicColumn)}</span><span role="columnheader">${esc(c().rate)}</span></div>${rows.map(({code,shares,rate}) => {
      const share=publicShare(code);
      return `<div role="row" data-country-row="${code}"><span role="rowheader">${esc(loc(countryNames[code]))}</span><span role="cell"><i class="jm-stack" aria-hidden="true">${shares.map((row,index) => `<i class="${sectors[index]}" style="width:${val(row)}%"></i>`).join('')}</i><small>${shares.map((row,index) => `<span class="jm-part"><span class="jm-sr">${esc(c()[sectors[index]])} </span><i class="${sectors[index]}"></i>${pct(val(row))}</span>`).join('')}</small></span><span role="cell" class="${share?.[2]?'other-method':''}"><em>${esc(c().publicColumn)}</em><b>${share?pct(share[0]):'—'}</b>${share?`${bar(share[0])}<small>${esc(share[1])}</small>`:''}</span><span role="cell"><em>${esc(c().rate)}</em><b>${rate?pct(val(rate)):'—'}</b><small>${esc(c().ofLabour)}</small></span></div>`;
    }).join('')}</div>`;
    $('jm-comparison-source').innerHTML = `${sourceLink(data.series.employment_shares.find(row => row.sector==='services').source_url,lang==='cs'?'Světová banka / ILO':'World Bank / ILO')} · ${sourceLink(data.series.labour_status[0].source_url,'ILOSTAT')}`;
  }

  function renderServices() {
    const rows = data.series.service_divisions.filter(row => row.country_code === country).sort((a,b) => a.isic_division.localeCompare(b.isic_division));
    const total = rows.reduce((sum,row) => sum + val(row),0);
    const sections = Object.keys(sectionNames).map(section => {const own=rows.filter(row => row.isic_section === section);return {section,rows:own,value:own.reduce((sum,row) => sum+val(row),0)};}).sort((a,b) => b.value-a.value);
    const top=sections[0], name=loc(sectionNames[top.section]);
    $('jm-services-lead').textContent = lang==='cs'
      ? `${loc(inCountry[country])} pracuje ve službách ${people(total)}. Nejvíc v odvětví ${lowerFirst(name)}: ${pct(top.value/total*100)}.`
      : `${loc(inCountry[country])}, ${people(total)} work in services. The largest industry is ${lowerFirst(name)}, with ${pct(top.value/total*100)}.`;
    // Bars share one scale: the largest industry fills the track.
    const scaled = value => value/top.value*100;
    $('jm-service-sections').innerHTML = sections.map(group => `<details data-section="${group.section}"${openSections.has(group.section)?' open':''}><summary><span>${esc(loc(sectionNames[group.section]))}</span>${bar(scaled(group.value))}<b>${pct(group.value/total*100)}</b><small>${people(group.value)}</small></summary><ul>${[...group.rows].sort((a,b) => val(b)-val(a)).map(row => `<li data-division="${esc(row.isic_division)}"><span><abbr title="ISIC Rev. 4">${esc(row.isic_division)}</abbr> ${esc(loc(divisionNames[row.isic_division]))}${row.obs_status==='U'?` <em class="jm-flag">${esc(c().unreliable)}</em>`:''}</span>${bar(scaled(val(row)),'small')}<b>${pct(val(row)/total*100)}</b><small>${people(val(row))}</small></li>`).join('')}</ul></details>`).join('');
    const all=$('jm-open-all'), panels=[...$('jm-service-sections').querySelectorAll('details')];
    const label = () => {const open=panels.every(panel => panel.open);all.textContent=open?c().closeAll:c().openAll;all.setAttribute('aria-expanded',String(open));};
    panels.forEach(panel => panel.addEventListener('toggle',() => {openSections[panel.open?'add':'delete'](panel.dataset.section);label();}));
    all.onclick = () => {const open=!panels.every(panel => panel.open);panels.forEach(panel => {panel.open=open;});};
    label();
    $('jm-services-source').innerHTML = sourceLink(rows[0].source_url,'ILOSTAT');
  }

  function renderLabour() {
    const metric=name => data.series.labour_status.find(row => row.country_code===country && row.metric===name);
    const population=val(metric('labour_force'))+val(metric('outside_labour_force')), age=country==='USA'?16:15;
    const parts=[['employed',c().employed],['unemployed',c().unemployed],['outside_labour_force',c().outside]];
    const share=name => val(metric(name))/population*100;
    $('jm-status-lead').textContent = lang==='cs'
      ? `${loc(inCountry[country])} pracuje ${pct(share('employed'))} lidí ve věku od ${age} let.`
      : `${loc(inCountry[country])}, ${pct(share('employed'))} of people aged ${age} and over are working.`;
    const base = lang==='cs'?`lidí od ${age} let`:`of people aged ${age}+`;
    $('jm-labour').innerHTML=`<div class="jm-labour-bar" aria-hidden="true">${parts.map(([name]) => `<div class="${name}" style="width:${share(name)}%"></div>`).join('')}</div><div class="jm-labour-grid">${parts.map(([name,label]) => `<article><i class="${name}"></i><h3>${esc(label)}</h3><strong>${pct(share(name))}</strong><p>${esc(base)}<br>${people(val(metric(name)))}</p>${name==='outside_labour_force'?`<p>${esc(c().outsideNote)}</p>`:''}</article>`).join('')}<article class="jm-rate"><h3>${esc(c().rate)}</h3><strong>${pct(val(metric('unemployment_rate')))}</strong><p>${esc(c().rateNote)}</p></article></div><p class="jm-footnote">${sourceLink(metric('employed').source_url,'ILOSTAT')}</p>`;
  }

  function renderMethod() {
    $('jm-notes').innerHTML = methodNotes.map(([term,text]) => `<div><dt>${esc(loc(term))}</dt><dd>${esc(loc(text))}</dd></div>`).join('');
    const sources=sourceNames.map(([key,label]) => [data.series[key][0].source_url,loc(label)]);
    for (const [code,label] of [['CZE',['Český statistický úřad, satelitní účet veřejného sektoru','Czech Statistical Office, public sector satellite account']],['DEU',['Destatis, zaměstnanci veřejných zaměstnavatelů','Destatis, personnel of public employers']]]) {
      const row=data.series.national_public.find(item => item.country_code===code);
      if (row) sources.push([row.source_url,loc(label)]);
    }
    $('jm-sources').innerHTML = sources.map(([url,label]) => `<li>${sourceLink(url,label)}</li>`).join('');
    $('jm-release').innerHTML = `<li>${esc(data.release_id)}</li>${Object.entries(data.releases).map(([key,id]) => `<li>${esc(key)}: ${esc(id)}</li>`).join('')}`;
  }

  // One row per published value, with the unit and source beside it.
  function csv() {
    const s=data.series, rows=[['series','country','item','employer','period','value','unit','quality','source']];
    s.ownership.forEach(r => rows.push(['employment_by_employer',r.country_code,r.isic_section,r.employer_sector,r.period,val(r),'thousand people',r.obs_status,r.source_url]));
    s.employment_shares.forEach(r => rows.push(['employment_share_modelled',r.country_code,r.sector,'',r.period,val(r),'% of employed people','',r.source_url]));
    s.service_divisions.forEach(r => rows.push(['service_employment',r.country_code,r.isic_division,'',r.period,val(r),'thousand people',r.obs_status,r.source_url]));
    s.labour_status.forEach(r => rows.push(['labour_status',r.country_code,r.metric,'',r.period,val(r),r.metric==='unemployment_rate'?'% of labour force':'thousand people',r.obs_status,r.source_url]));
    s.national_public.forEach(r => rows.push(['national_public_employment',r.country_code,r.metric,'',r.reference_basis||r.period,val(r),r.unit,'',r.source_url]));
    return rows.map(row => row.map(value => `"${String(value ?? '').replace(/"/g,'""')}"`).join(',')).join('\r\n');
  }

  function render() {
    document.documentElement.lang=lang;
    document.querySelectorAll('[data-copy]').forEach(element=>{const value=c()[element.dataset.copy];if(value)element.innerHTML=value;});
    $('jm-country').innerHTML=order.map(code=>`<option value="${code}" ${code===country?'selected':''}>${esc(loc(countryNames[code]))}</option>`).join('');
    renderShare();renderOwnership();renderComparison();renderServices();renderLabour();renderMethod();
  }
  async function init() {
    lang=document.documentElement.lang==='en'?'en':'cs';
    $('jm-status').textContent=c().loading;
    $('jm-country').addEventListener('change',event=>{country=event.target.value;renderServices();renderLabour();history.replaceState(null,'',`?lang=${lang}&country=${country}`);});
    $('jm-download').addEventListener('click',()=>{const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff',csv()],{type:'text/csv'}));link.download='psd-job-market-2024.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);});
    const selected=new URLSearchParams(location.search).get('country');
    country=order.includes(selected)?selected:lang==='cs'?'CZE':'USA';
    try {const response=await fetch('/api/v1/job-market/2024');if(!response.ok)throw Error(`HTTP ${response.status}`);data=await response.json();render();$('jm-status').textContent='';}
    catch(error){document.querySelector('.job-market-page').classList.add('jm-failed');$('jm-status').textContent=c().failed;console.error(error);}
    window.addEventListener('psdlanguagechange',event=>{lang=event.detail?.lang==='en'?'en':'cs';if(data)render();});
  }
  init();
})();
