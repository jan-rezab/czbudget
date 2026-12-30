(() => {
  const countryNames = {USA:['Spojené státy','United States'],CZE:['Česko','Czechia'],DEU:['Německo','Germany'],FRA:['Francie','France'],GBR:['Spojené království','United Kingdom'],POL:['Polsko','Poland']};
  const sectionNames = {
    G:['Velkoobchod a maloobchod','Wholesale and retail trade'],H:['Doprava a skladování','Transportation and storage'],I:['Ubytování a stravování','Accommodation and food'],J:['Informace a komunikace','Information and communication'],K:['Finance a pojištění','Finance and insurance'],L:['Nemovitosti','Real estate'],M:['Odborné a vědecké činnosti','Professional and scientific services'],N:['Administrativní a podpůrné činnosti','Administrative and support services'],O:['Veřejná správa a obrana','Public administration and defence'],P:['Vzdělávání','Education'],Q:['Zdravotní a sociální péče','Health and social work'],R:['Umění, zábava a rekreace','Arts, entertainment and recreation'],S:['Ostatní služby','Other services']
  };
  const divisionNames = {
    G45:['Motorová vozidla','Motor vehicles'],G46:['Velkoobchod','Wholesale trade'],G47:['Maloobchod','Retail trade'],H49:['Pozemní doprava','Land transport'],H50:['Vodní doprava','Water transport'],H51:['Letecká doprava','Air transport'],H52:['Skladování a podpora dopravy','Warehousing and transport support'],H53:['Pošta a kurýři','Postal and courier'],I55:['Ubytování','Accommodation'],I56:['Stravování','Food and beverage'],J58:['Vydavatelství','Publishing'],J59:['Film, video a hudba','Film, video and music'],J60:['Vysílání','Broadcasting'],J61:['Telekomunikace','Telecommunications'],J62:['Programování a IT poradenství','Computer programming and IT consultancy'],J63:['Informační služby','Information services'],K64:['Finanční služby','Financial services'],K65:['Pojištění a penze','Insurance and pensions'],K66:['Podpora finančních služeb','Financial support services'],L68:['Činnosti v nemovitostech','Real estate activities'],M69:['Právo a účetnictví','Legal and accounting'],M70:['Řízení podniků a poradenství','Head offices and management consulting'],M71:['Architektura a inženýrství','Architecture and engineering'],M72:['Výzkum a vývoj','Research and development'],M73:['Reklama a průzkum trhu','Advertising and market research'],M74:['Ostatní odborné činnosti','Other professional activities'],M75:['Veterinární činnosti','Veterinary activities'],N77:['Pronájem a leasing','Rental and leasing'],N78:['Zprostředkování práce','Employment activities'],N79:['Cestovní kanceláře','Travel agencies'],N80:['Bezpečnostní činnosti','Security activities'],N81:['Správa budov a úklid','Building services and cleaning'],N82:['Kancelářské a podpůrné činnosti','Office and business support'],O84:['Veřejná správa a obrana','Public administration and defence'],P85:['Vzdělávání','Education'],Q86:['Zdravotní péče','Human health'],Q87:['Pobytová sociální péče','Residential care'],Q88:['Ambulantní sociální péče','Social work'],R90:['Tvůrčí a umělecké činnosti','Creative and performing arts'],R91:['Knihovny, archivy a muzea','Libraries, archives and museums'],R92:['Hazardní hry','Gambling and betting'],R93:['Sport a rekreace','Sports and recreation'],S94:['Členské organizace','Membership organisations'],S95:['Opravy počítačů a zboží','Repair of computers and goods'],S96:['Ostatní osobní služby','Other personal services']
  };
  const copy = {
    cs:{title:"Kde lidé pracují: v Polsku má veřejného zaměstnavatele každý čtvrtý, ve Spojených státech každý sedmý",navEmployers:"Kdo zaměstnává",navIndustries:"13 odvětví",navCountries:"Šest zemí",navServices:"Služby",navStatus:"Práce a nezaměstnanost",navMethod:"Metodika",country:"Země",shareTabs:"Skupina lidí",shareTotal:"Podíl všech pracujících, kteří mají veřejného zaměstnavatele",shareKey:"1 čtverec = 1 % lidí ve skupině",publicKey:"veřejný zaměstnavatel",nationalKey:"národní údaj, jiná metodika",shareNote:"Rok 2024. Veřejný zaměstnavatel je vládní instituce nebo podnik s nejméně 50% státním vlastnictvím.",otherMethod:"Jiná metodika",notPublished:"nezveřejněno",pickHint:"Kliknutím na zemi zobrazíte její rozpad níže.",hundredKey:"1 čtverec = 1 % všech zaměstnaných",hundredKeyCZE:"1 čtverec = 1 % zaměstnaneckých úvazků",publicSum:"Veřejný zaměstnavatel",privateSum:"Soukromý zaměstnavatel nebo vlastní podnikání",privateSumCZE:"Soukromý zaměstnavatel",partO:"Veřejná správa a obrana",partP:"Vzdělávání",partQ:"Zdravotní a sociální péče",partElse:"Všechna ostatní odvětví",partOPQ:"Veřejná správa, vzdělávání a zdravotnictví",partServices:"Ostatní služby",partGoods:"Průmysl, stavebnictví, zemědělství a neurčené",govBodies:"Vládní instituce, i státní školy a nemocnice",govCompanies:"Veřejné podniky",germanService:"Veřejná služba",germanCompanies:"Firmy s většinovým veřejným vlastnictvím",ownershipTitle:"Veřejní zaměstnavatelé ve 13 odvětvích služeb",ownershipNote:"1 čtverec = 1 % lidí zaměstnaných v odvětví, 2024. Zeleně lidé s veřejným zaměstnavatelem. Odvětví jsou seřazená podle průměru čtyř zemí.",industryColumn:"Odvětví",opq:"Veřejná správa, vzdělávání a zdravotnictví dohromady",allWorkers:"Všichni zaměstnaní, včetně průmyslu a zemědělství",countsTitle:"Počty lidí, ze kterých podíly vycházejí",countsNote:"Lidé u veřejných zaměstnavatelů / všichni zaměstnaní v odvětví, v tisících, 2024.",scrollHint:"Tabulku posunete do strany →",comparisonTitle:"Šest zemí vedle sebe",comparisonNote:"1 čtverec = 1 %, rok 2024. Odvětví jsou modelované odhady ILO.",agriculture:"Zemědělství",industry:"Průmysl a stavebnictví",services:"Služby",publicColumn:"Veřejný zaměstnavatel",rate:"Míra nezaměstnanosti",workIn:"V čem lidé pracují",ofPeople:"zaměstnaných lidí",ofFte:"zaměstnaneckých úvazků",ofIndicative:"zaměstnaných, orientačně",ofLabour:"lidí, kteří pracují nebo práci hledají",comparisonFoot:"Šrafované čtverce jsou národní údaje podle jiné metodiky. Česko počítá zaměstnanecké úvazky, ne lidi. Německo dělí počet k 30. červnu ročním průměrem.",servicesTitle:"Ve kterých službách lidé pracují",servicesNote:"1 čtverec = 1 % lidí zaměstnaných ve službách, šetření pracovních sil, 2024. Po rozbalení odvětví uvidíte jeho podrobné obory.",openAll:"Zobrazit všech 45 oborů",closeAll:"Skrýt obory",unreliable:"nízká spolehlivost",serviceCaveat:"Součet oborů se mírně liší od podílu služeb ve srovnání šesti zemí. Zde jde o výsledky šetření, tam o modelované odhady ILO.",statusTitle:"Kdo pracuje, kdo práci hledá a kdo ne",statusNote:"1 čtverec = 1 % lidí ve věku od 15 let, ve Spojených státech od 16 let. Šetření pracovních sil, 2024.",employed:"Pracují",unemployed:"Práci nemají a hledají ji",outside:"Nepracují a práci nehledají",outsideNote:"Ekonomicky neaktivní, například studenti a důchodci.",rateNote:"Počítá se jen z lidí, kteří pracují nebo práci hledají. Proto je vyšší než podíl nezaměstnaných ze všech lidí.",methodTitle:"Jak číst čísla",sourcesTitle:"Zdroje",release:"Kódy datového vydání",download:"Stáhnout všechna čísla (CSV)",loading:"Načítání publikovaných dat…",failed:"Data se nepodařilo načíst.",footer:"Trh práce 2024 · ILOSTAT, Světová banka, ČSÚ, Destatis"},
    en:{title:"Where people work: one in four has a public employer in Poland, one in seven in the United States",navEmployers:"Who employs",navIndustries:"13 industries",navCountries:"Six countries",navServices:"Services",navStatus:"In and out of work",navMethod:"Method",country:"Country",shareTabs:"Group of workers",shareTotal:"Share of all workers who have a public employer",shareKey:"1 block = 1 % of people in the group",publicKey:"public employer",nationalKey:"national figure, different method",shareNote:"Year 2024. A public employer is a government body or an enterprise at least 50 % state owned.",otherMethod:"Different method",notPublished:"not published",pickHint:"Click a country to see its breakdown below.",hundredKey:"1 block = 1 % of all people employed",hundredKeyCZE:"1 block = 1 % of employee jobs",publicSum:"Public employer",privateSum:"Private employer or self-employed",privateSumCZE:"Private employer",partO:"Public administration and defence",partP:"Education",partQ:"Health and social work",partElse:"All other industries",partOPQ:"Public administration, education and health",partServices:"Other services",partGoods:"Industry, construction, farming and unspecified",govBodies:"Government bodies, state schools and hospitals included",govCompanies:"Public corporations",germanService:"Public service",germanCompanies:"Majority publicly owned companies",ownershipTitle:"Public employers in 13 service industries",ownershipNote:"1 block = 1 % of people employed in the industry, 2024. Green blocks have a public employer. Industries are ordered by the average of the four countries.",industryColumn:"Industry",opq:"Public administration, education and health combined",allWorkers:"All workers, including industry and farming",countsTitle:"The numbers of people behind these shares",countsNote:"People with a public employer / all people employed in the industry, thousands, 2024.",scrollHint:"Scroll the table sideways →",comparisonTitle:"Six countries side by side",comparisonNote:"1 block = 1 %, year 2024. Industries are ILO modelled estimates.",agriculture:"Agriculture",industry:"Industry and construction",services:"Services",publicColumn:"Public employer",rate:"Unemployment rate",workIn:"What people work in",ofPeople:"of employed people",ofFte:"of full-time-equivalent jobs",ofIndicative:"of employed people, indicative",ofLabour:"of people working or looking for work",comparisonFoot:"Hatched blocks are national figures with a different method. Czechia counts employee jobs as full-time equivalents, not people. Germany divides a 30 June count by an annual average.",servicesTitle:"Which services people work in",servicesNote:"1 block = 1 % of people employed in services, labour force surveys, 2024. Open an industry to see its detailed activities.",openAll:"Show all 45 activities",closeAll:"Hide activities",unreliable:"low reliability",serviceCaveat:"The activities add up to slightly more or less than the services share in the six-country comparison. These are survey results; that share is an ILO modelled estimate.",statusTitle:"Who works, who is looking and who is not",statusNote:"1 block = 1 % of people aged 15 and over, in the United States 16 and over. Labour force surveys, 2024.",employed:"Working",unemployed:"Not working, looking for work",outside:"Not working, not looking",outsideNote:"Outside the labour force, for example students and pensioners.",rateNote:"Counted only among people who work or look for work. That is why it is higher than the unemployed share of all people.",methodTitle:"How to read the figures",sourcesTitle:"Sources",release:"Data release codes",download:"Download all figures (CSV)",loading:"Loading published data…",failed:"Could not load data.",footer:"Job market 2024 · ILOSTAT, World Bank, CZSO, Destatis"}
  };
  // Definitions a reader needs before quoting a figure. Each pair is Czech, English.
  const methodNotes = [
    [['Veřejný zaměstnavatel','Public employer'],['Definice ILO: vládní instituce a podniky s nejméně 50% státním vlastnictvím. Zdroj tyto dvě skupiny neodděluje. Část lidí ve veřejné správě má podle zdroje soukromého zaměstnavatele; hodnoty uvádíme tak, jak jsou zveřejněné.','The ILO definition: government bodies and enterprises at least 50 % state owned. The source does not separate the two. It records some people in public administration with a private employer; we show the values as published.']],
    [['Lidé, ne úvazky','People, not jobs'],['Údaje ILOSTAT počítají zaměstnané lidi. Český národní údaj počítá zaměstnanecké úvazky přepočtené na plné: dva poloviční jsou jeden plný. Osoby samostatně výdělečně činné v něm nejsou, takže podíl vychází vyšší, než kdyby v základu byly.','ILOSTAT figures count employed people. The Czech national figure counts employee jobs as full-time equivalents: two half-time jobs make one. It leaves out the self-employed, so the share comes out higher than it would with them in the base.']],
    [['Šetření a odhad','Survey and estimate'],['Podíly služeb, průmyslu a zemědělství ve srovnání šesti zemí jsou modelované odhady ILO. Ostatní údaje ILOSTAT pocházejí z národních šetření. Kvůli tomu se podíl a součet služeb mírně liší.','The shares of services, industry and agriculture in the six-country comparison are ILO modelled estimates. Other ILOSTAT figures come from national surveys. That is why the services share and the services total differ slightly.']],
    [['Věk','Age'],['Spojené státy sledují lidi od 16 let, ostatní země od 15 let.','The United States covers people aged 16 and over, the other countries 15 and over.']],
    [['Německo','Germany'],['Počet lidí u veřejných zaměstnavatelů je stav k 30. červnu 2024. Celkem 45,96 milionu zaměstnaných je roční průměr národní statistiky, proto se liší od šetření v části o práci a nezaměstnanosti.','The number of people with public employers is a count on 30 June 2024. The total of 45.96 million employed is an annual average from national statistics, so it differs from the survey used for people in and out of work.']],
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
    ['TOTAL',['Všichni zaměstnaní','All workers'],['všech zaměstnaných','all workers']],
    ['Q',null,['lidí ve zdravotnictví a sociální péči','health and social care workers']],
    ['P',null,['lidí ve vzdělávání','people working in education']],
    ['O',null,['lidí ve veřejné správě a obraně','people working in public administration and defence']],
  ];
  let data, lang, country = 'USA', shareGroup = 'TOTAL', openSections = new Set();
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
  const flag = code => `<img src="/assets/flags/${{USA:'us',CZE:'cz',DEU:'de',FRA:'fr',GBR:'gb',POL:'pl'}[code]}.svg" alt="" width="24" height="16">`;

  const blocks = window.PSDSquares.draw;

  function publicShares(section) {
    return order.flatMap(code => {
      const row = sector => data.series.ownership.find(item => item.country_code===code && item.isic_section===section && item.employer_sector===sector);
      const publicRow=row('public'), totalRow=row('total');
      return publicRow && totalRow ? [{code,value:val(publicRow)/val(totalRow)*100}] : [];
    });
  }

  // Czechia and Germany publish a national total only, each by its own method.
  function nationalShares() {
    const czech=national('CZE','reported_public_sector_share'), german=national('DEU','public_employers_total_persons'), germanTotal=national('DEU','total_employed_persons');
    return {...(czech?{CZE:val(czech)}:{}),...(german&&germanTotal?{DEU:val(german)/val(germanTotal)*100}:{})};
  }

  function renderShare() {
    // Countries keep the all-workers order in every group, so switching compares like with like.
    const fixedOrder = publicShares('TOTAL').sort((a,b) => b.value-a.value).map(item => item.code);
    const shares = publicShares(shareGroup).sort((a,b) => fixedOrder.indexOf(a.code)-fixedOrder.indexOf(b.code));
    const subject = loc(shareGroups.find(([key]) => key===shareGroup)[2]);
    $('jm-share').hidden = !shares.length;
    if (!shares.length) return;
    const ranked = [...shares].sort((a,b) => b.value-a.value), top=ranked[0], low=ranked.at(-1);
    const compared = ranked.length>1;
    // The page title already states the finding for all workers, so that group gets a plain label.
    $('jm-share-title').textContent = shareGroup==='TOTAL' ? c().shareTotal : lang==='cs'
      ? `${loc(inCountry[top.code])} má veřejného zaměstnavatele ${pct(top.value)} ${subject}.${compared?` ${loc(inCountry[low.code])} je to ${pct(low.value)}.`:''}`
      : `${loc(inCountry[top.code])}, ${pct(top.value)} of ${subject} have a public employer.${compared?` ${loc(inCountry[low.code])}, ${pct(low.value)}.`:''}`;
    $('jm-share-tabs').setAttribute('aria-label',c().shareTabs);
    $('jm-share-tabs').innerHTML = shareGroups.map(([key,label]) => `<button type="button" data-share="${key}" aria-pressed="${key===shareGroup}">${esc(loc(label || sectionNames[key]))}</button>`).join('');
    $('jm-share-tabs').querySelectorAll('button').forEach(button => button.addEventListener('click',() => {shareGroup=button.dataset.share;renderShare();$('jm-share-tabs').querySelector(`[data-share="${shareGroup}"]`).focus();}));
    const square = (code,drawing,value,note='') => `<button type="button" class="jm-country" data-country-share="${code}" aria-pressed="${code===country}">${drawing}<strong>${value}</strong><span>${flag(code)}${esc(loc(countryNames[code]))}</span>${note?`<small>${esc(note)}</small>`:''}</button>`;
    const other=nationalShares(), rest=order.filter(code => !shares.some(item => item.code===code));
    $('jm-share-grid').innerHTML = `<div class="jm-wall">${shares.map(({code,value}) => square(code,blocks([[value,'public']]),pct(value))).join('')}</div>${rest.length?`<div class="jm-wall is-national" role="group" aria-label="${esc(c().otherMethod)}">${rest.map(code => shareGroup==='TOTAL'&&other[code]!==undefined
      ? square(code,blocks([[other[code],'national']],{hatched:true}),pct(other[code]),code==='CZE'?c().ofFte:c().ofIndicative)
      : square(code,blocks([],{className:'is-missing'}),'—',c().notPublished)).join('')}</div>`:''}`;
    $('jm-share-grid').querySelectorAll('[data-country-share]').forEach(button => button.addEventListener('click',() => {choose(button.dataset.countryShare);$('jm-share-grid').querySelector(`[data-country-share="${country}"]`).focus();}));
    const names = rest.map(code => loc(countryNames[code])).join(lang==='cs'?' a ':' and ');
    const gap = !rest.length ? '' : lang==='cs'
      ? `${names}: ILOSTAT za rok 2024 nezveřejňuje rozpad podle odvětví a zaměstnavatele.${shareGroup==='TOTAL'?' Ukazujeme celkové národní údaje, které se s ostatními zeměmi nedají přesně srovnat.':''}`
      : `${names}: ILOSTAT publishes no 2024 split by industry and employer.${shareGroup==='TOTAL'?' We show national totals, which are not exactly comparable with the other countries.':''}`;
    $('jm-share-key').innerHTML = `<span>${esc(c().shareKey)}</span><span><i class="is-public"></i>${esc(c().publicKey)}</span>${shareGroup==='TOTAL'&&rest.length?`<span><i class="is-national"></i>${esc(c().nationalKey)}</span>`:''}`;
    $('jm-share-note').innerHTML = `${esc(c().shareNote)} ${sourceLink(data.series.ownership[0].source_url,'ILOSTAT')}${gap?` ${esc(gap)}`:''} ${esc(c().pickHint)}`;
  }

  // The chosen country as one hundred workers: who employs them and in what kind of work.
  function renderHundred() {
    const row = (section,sector) => data.series.ownership.find(item => item.country_code===country && item.isic_section===section && item.employer_sector===sector);
    const name=loc(countryNames[country]), total=row('TOTAL','total'), here=loc(inCountry[country]);
    let title='', groups=[], unit='', note='', source='';
    if (total && row('TOTAL','public') && Object.keys(sectionNames).every(key => row(key,'public')&&row(key,'total'))) {
      const all=val(total), sum=(keys,sector) => keys.reduce((acc,key) => acc+val(row(key,sector)),0);
      const share=thousands => thousands/all*100, core=['O','P','Q'], other=Object.keys(sectionNames).filter(key => !core.includes(key));
      const publicAll=val(row('TOTAL','public')), privateOf=keys => sum(keys,'total')-sum(keys,'public');
      const goods=all-sum([...core,...other],'total')-(publicAll-sum([...core,...other],'public'));
      groups=[
        [c().publicSum,share(publicAll),people(publicAll),[['public-1',c().partO,share(sum(['O'],'public'))],['public-2',c().partP,share(sum(['P'],'public'))],['public-3',c().partQ,share(sum(['Q'],'public'))],['public-4',c().partElse,share(publicAll-sum(core,'public'))]]],
        [c().privateSum,share(all-publicAll),people(all-publicAll),[['private-1',c().partOPQ,share(privateOf(core))],['private-2',c().partServices,share(privateOf(other))],['private-3',c().partGoods,share(goods)]]],
      ];
      title = lang==='cs' ? `${name}: ze 100 pracujících má ${number(share(publicAll),1)} veřejného zaměstnavatele` : `${name}: ${number(share(publicAll),1)} of every 100 workers have a public employer`;
      unit=c().hundredKey;
      const health=val(row('Q','public'))/val(row('Q','total'))*100;
      note = lang==='cs'
        ? `${here} pracuje ${people(all)}. Ve zdravotní a sociální péči je to ${number(share(sum(['Q'],'total')),1)} ze 100 pracujících a ${pct(health)} z nich má veřejného zaměstnavatele.`
        : `${here}, ${people(all)} are employed. Health and social work takes ${number(share(sum(['Q'],'total')),1)} of every 100 workers, and ${pct(health)} of them have a public employer.`;
      source=sourceLink(total.source_url,'ILOSTAT');
    } else if (country==='CZE' && national('CZE','public_sector_fte') && national('CZE','total_economy_fte') && national('CZE','general_government_fte')) {
      const n=metric => val(national('CZE',metric)), all=n('total_economy_fte'), pub=n('public_sector_fte'), gov=n('general_government_fte'), jobs=lang==='cs'?'úvazků':'jobs';
      groups=[[c().publicSum,pub/all*100,`${number(pub,0)} ${jobs}`,[['national-1',c().govBodies,gov/all*100],['national-2',c().govCompanies,(pub-gov)/all*100]]],[c().privateSumCZE,100-pub/all*100,`${number(all-pub,0)} ${jobs}`,[]]];
      title = lang==='cs' ? `${name}: ze 100 zaměstnaneckých úvazků je ${number(pub/all*100,1)} u veřejných zaměstnavatelů` : `${name}: ${number(pub/all*100,1)} of every 100 employee jobs are with public employers`;
      unit=c().hundredKeyCZE;
      note = lang==='cs'
        ? `${number(pub,0)} z ${number(all,0)} plných úvazků, rok 2024. Vládní instituce mají ${number(gov,0)}, veřejné podniky ${number(pub-gov,0)} (vypočteno odečtením). Osoby samostatně výdělečně činné v základu nejsou.`
        : `${number(pub,0)} of ${number(all,0)} full-time equivalents, 2024. Government bodies account for ${number(gov,0)} and public corporations for ${number(pub-gov,0)} (calculated by subtraction). The self-employed are not in the base.`;
      source=sourceLink(national('CZE','public_sector_fte').source_url,lang==='cs'?'Český statistický úřad':'Czech Statistical Office');
    } else if (country==='DEU' && ['public_employers_total_persons','total_employed_persons','public_service_persons','majority_public_private_law_entities_persons'].every(metric => national('DEU',metric))) {
      const n=metric => val(national('DEU',metric)), all=n('total_employed_persons'), pub=n('public_employers_total_persons'), core=n('public_service_persons'), owned=n('majority_public_private_law_entities_persons');
      const m=value => number(value/1000,2);
      groups=[[c().publicSum,pub/all*100,people(pub),[['national-1',c().germanService,core/all*100],['national-2',c().germanCompanies,owned/all*100]]],[c().privateSum,100-pub/all*100,people(all-pub),[]]];
      title = lang==='cs' ? `${name}: ze 100 pracujících má asi ${number(pub/all*100,1)} veřejného zaměstnavatele` : `${name}: about ${number(pub/all*100,1)} of every 100 workers have a public employer`;
      unit=c().hundredKey;
      note = lang==='cs'
        ? `Vypočteno: ${m(pub)} milionu lidí u veřejných zaměstnavatelů k 30. červnu 2024 děleno ${m(all)} milionu zaměstnaných, roční průměr. Podíl je proto orientační.`
        : `Calculated: ${m(pub)} million people with public employers on 30 June 2024, divided by ${m(all)} million employed, annual average. The share is therefore indicative.`;
      source=`${sourceLink(national('DEU','public_employers_total_persons').source_url,'Destatis')} · ${sourceLink(national('DEU','total_employed_persons').source_url,lang==='cs'?'Destatis, zaměstnaní celkem':'Destatis, total employed')}`;
    }
    $('jm-hundred').hidden=!groups.length;
    if (!groups.length) return;
    $('jm-hundred-title').textContent=title;
    $('jm-hundred-square').innerHTML=`${blocks(groups.flatMap(([, , ,parts]) => parts.map(([tone,,value]) => [value,tone])))}<figcaption>${esc(unit)}</figcaption>`;
    $('jm-hundred-key').innerHTML=groups.map(([label,value,count,parts]) => `<div><p><span>${esc(label)}</span><small>${esc(count)}</small><strong>${pct(value)}</strong></p>${parts.length?`<ul>${parts.map(([tone,text,partValue]) => `<li><i class="is-${tone}"></i><span>${esc(text)}</span><b>${pct(partValue)}</b></li>`).join('')}</ul>`:''}</div>`).join('');
    $('jm-hundred-note').innerHTML=`${esc(note)} ${source}`;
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
    const cell = pair => pair ? `<span role="cell"><b>${pct(pair[0]/pair[1]*100)}</b>${blocks([[pair[0]/pair[1]*100,'public']],{cols:20,rows:5,fill:'columns'})}</span>` : '<span role="cell"><b>—</b></span>';
    $('jm-ownership').innerHTML = `<div class="jm-matrix" role="table" aria-label="${esc(c().ownershipTitle)}" style="--jm-columns:${codes.length}"><div role="row" class="jm-matrix-head"><span role="columnheader">${esc(c().industryColumn)}</span>${codes.map(code => `<span role="columnheader">${esc(loc(countryNames[code]))}</span>`).join('')}</div>${[...lines,...summary].map(line => `<div role="row"${line.total?' class="total"':''}><span role="rowheader">${esc(line.label)}</span>${line.cells.map(cell).join('')}</div>`).join('')}</div>`;
    const thousands = value => number(value,value<10?1:0);
    $('jm-counts').innerHTML = `<p>${esc(c().countsNote)}</p><p class="jm-scroll-hint" aria-hidden="true">${esc(c().scrollHint)}</p><div class="jm-table-wrap" tabindex="0" role="region" aria-label="${esc(c().countsTitle)}"><table><thead><tr><th scope="col">${esc(c().industryColumn)}</th>${codes.map(code => `<th scope="col">${esc(loc(countryNames[code]))}</th>`).join('')}</tr></thead><tbody>${[...lines,...summary].map(line => `<tr><th scope="row">${esc(line.label)}</th>${line.cells.map(pair => `<td>${pair?`${thousands(pair[0])} / ${thousands(pair[1])}`:'—'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    $('jm-ownership-source').innerHTML = sourceLink(data.series.ownership[0].source_url,'ILOSTAT');
  }

  function renderComparison() {
    const sectors=['services','industry','agriculture'];
    const totals=Object.fromEntries(publicShares('TOTAL').map(item => [item.code,item.value]));
    const other=nationalShares();
    const publicShare = code => totals[code]!==undefined ? [totals[code],c().ofPeople]
      : other[code]!==undefined ? [other[code],code==='CZE'?c().ofFte:c().ofIndicative,true] : null;
    const rows=order.map(code => ({code,shares:sectors.map(sector => data.series.employment_shares.find(row => row.country_code===code && row.sector===sector)),rate:data.series.labour_status.find(row => row.country_code===code && row.metric==='unemployment_rate')})).filter(row => row.shares.every(Boolean)).sort((a,b) => val(b.shares[0])-val(a.shares[0]));
    const ranked=rows.map(row => ({code:row.code,value:val(row.shares[0])})).sort((a,b) => a.value-b.value), low=ranked[0], high=ranked.at(-1);
    $('jm-comparison-lead').textContent = low && low.value>50 && ranked.length>1 ? (lang==='cs'
      ? `Ve všech zemích pracuje většina lidí ve službách: ${within(low.code)} ${pct(low.value)}, ${within(high.code)} ${pct(high.value)}.`
      : `Most people work in services in every country: ${pct(low.value)} ${within(low.code)}, ${pct(high.value)} ${within(high.code)}.`) : '';
    $('jm-broad').innerHTML = `<p class="jm-legend">${sectors.map(sector => `<span><i class="is-${sector}"></i>${esc(c()[sector])}</span>`).join('')}</p><div class="jm-six" role="table" aria-label="${esc(c().comparisonTitle)}"><div role="row" class="jm-six-head"><span role="columnheader">${esc(loc(['Země','Country']))}</span><span role="columnheader">${esc(c().workIn)}</span><span role="columnheader">${esc(c().publicColumn)}</span><span role="columnheader">${esc(c().rate)}</span></div>${rows.map(({code,shares,rate}) => {
      const share=publicShare(code);
      return `<div role="row" data-country-row="${code}"${code===country?' class="is-selected"':''}><span role="rowheader">${flag(code)}${esc(loc(countryNames[code]))}</span><span role="cell">${blocks(shares.map((row,index) => [val(row),sectors[index]]),{cols:50,rows:2,fill:'columns'})}<small>${shares.map((row,index) => `<span class="jm-part"><span class="jm-sr">${esc(c()[sectors[index]])} </span><i class="is-${sectors[index]}"></i>${pct(val(row))}</span>`).join('')}</small></span><span role="cell" class="${share?.[2]?'other-method':''}"><em>${esc(c().publicColumn)}</em><b>${share?pct(share[0]):'—'}</b>${share?`${blocks([[share[0],share[2]?'national':'public']],{cols:20,rows:5,fill:'columns',hatched:!!share[2]})}<small>${esc(share[1])}</small>`:''}</span><span role="cell"><em>${esc(c().rate)}</em><b>${rate?pct(val(rate)):'—'}</b>${rate?blocks([[val(rate),'looking']],{cols:Math.max(8,Math.ceil(val(rate))),rows:1}):''}<small>${esc(c().ofLabour)}</small></span></div>`;
    }).join('')}</div>`;
    $('jm-comparison-source').innerHTML = `${sourceLink(data.series.employment_shares.find(row => row.sector==='services').source_url,lang==='cs'?'Světová banka / ILO':'World Bank / ILO')} · ${sourceLink(data.series.labour_status[0].source_url,'ILOSTAT')}`;
  }

  function renderServices() {
    const rows = data.series.service_divisions.filter(row => row.country_code === country).sort((a,b) => a.isic_division.localeCompare(b.isic_division));
    const total = rows.reduce((sum,row) => sum + val(row),0);
    const sections = Object.keys(sectionNames).map(section => {const own=rows.filter(row => row.isic_section === section);return {section,rows:own,value:own.reduce((sum,row) => sum+val(row),0)};}).sort((a,b) => b.value-a.value);
    const top=sections[0], name=loc(sectionNames[top.section]);
    $('jm-services-title').textContent = `${c().servicesTitle}: ${loc(countryNames[country])}`;
    $('jm-services-lead').textContent = lang==='cs'
      ? `${loc(inCountry[country])} pracuje ve službách ${people(total)}. Nejvíc v odvětví ${lowerFirst(name)}: ${pct(top.value/total*100)}.`
      : `${loc(inCountry[country])}, ${people(total)} work in services. The largest industry is ${lowerFirst(name)}, with ${pct(top.value/total*100)}.`;
    // Every row has the same number of places, so the blocks line up between industries.
    const places = Math.ceil(top.value/total*100);
    const strip = value => blocks([[value/total*100,'services']],{cols:places,rows:1,className:'is-open'});
    $('jm-service-sections').innerHTML = sections.map(group => `<details data-section="${group.section}"${openSections.has(group.section)?' open':''}><summary><span>${esc(loc(sectionNames[group.section]))}</span>${strip(group.value)}<b>${pct(group.value/total*100)}</b><small>${people(group.value)}</small></summary><ul>${[...group.rows].sort((a,b) => val(b)-val(a)).map(row => `<li data-division="${esc(row.isic_division)}"><span><abbr title="ISIC Rev. 4">${esc(row.isic_division)}</abbr> ${esc(loc(divisionNames[row.isic_division]))}${row.obs_status==='U'?` <em class="jm-flag">${esc(c().unreliable)}</em>`:''}</span>${strip(val(row))}<b>${pct(val(row)/total*100)}</b><small>${people(val(row))}</small></li>`).join('')}</ul></details>`).join('');
    const all=$('jm-open-all'), panels=[...$('jm-service-sections').querySelectorAll('details')];
    const label = () => {const open=panels.every(panel => panel.open);all.textContent=open?c().closeAll:c().openAll;all.setAttribute('aria-expanded',String(open));};
    panels.forEach(panel => panel.addEventListener('toggle',() => {openSections[panel.open?'add':'delete'](panel.dataset.section);label();}));
    all.onclick = () => {const open=!panels.every(panel => panel.open);panels.forEach(panel => {panel.open=open;});};
    label();
    $('jm-services-source').innerHTML = sourceLink(rows[0].source_url,'ILOSTAT');
  }

  function renderLabour() {
    const parts=[['employed',c().employed,'services'],['unemployed',c().unemployed,'looking'],['outside_labour_force',c().outside,'outside']];
    const metric=(code,name) => data.series.labour_status.find(row => row.country_code===code && row.metric===name);
    const ageOf=code => code==='USA'?16:15;
    const shareOf=(code,name) => val(metric(code,name))/(val(metric(code,'labour_force'))+val(metric(code,'outside_labour_force')))*100;
    const rows=order.filter(code => parts.every(([name]) => metric(code,name)) && metric(code,'labour_force')).sort((a,b) => shareOf(b,'employed')-shareOf(a,'employed'));
    const age=ageOf(country), rank=rows.indexOf(country)+1;
    $('jm-status-lead').textContent = lang==='cs'
      ? `${loc(inCountry[country])} pracuje ${pct(shareOf(country,'employed'))} lidí ve věku od ${age} let${rows.length>2?`, ${rank}. nejvyšší podíl ze šesti zemí`:''}.`
      : `${loc(inCountry[country])}, ${pct(shareOf(country,'employed'))} of people aged ${age} and over are working${rows.length>2?`, ${rank===1?'the highest share':`number ${rank}`} of the six countries`:''}.`;
    const base = lang==='cs'?`lidí od ${age} let`:`of people aged ${age}+`;
    $('jm-labour').innerHTML=`<div class="jm-labour-grid">${parts.map(([name,label,tone]) => `<article><h3><i class="is-${tone}"></i>${esc(label)}</h3><strong>${pct(shareOf(country,name))}</strong><p>${esc(base)}<br>${people(val(metric(country,name)))}</p>${name==='outside_labour_force'?`<p>${esc(c().outsideNote)}</p>`:''}</article>`).join('')}<article><h3>${esc(c().rate)}</h3><strong>${pct(val(metric(country,'unemployment_rate')))}</strong><p>${esc(c().rateNote)}</p></article></div><ul class="jm-status-rows">${rows.map(code => `<li${code===country?' class="is-selected"':''} data-status-row="${code}"><span>${flag(code)}${esc(loc(countryNames[code]))}</span>${blocks(parts.map(([name,,tone]) => [shareOf(code,name),tone]),{cols:50,rows:2,fill:'columns'})}<small>${parts.map(([name,label,tone]) => `<span class="jm-part"><span class="jm-sr">${esc(label)} </span><i class="is-${tone}"></i>${pct(shareOf(code,name))}</span>`).join('')}</small></li>`).join('')}</ul><p class="jm-footnote">${esc(c().statusNote)} ${sourceLink(metric(country,'employed').source_url,'ILOSTAT')}</p>`;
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
    renderShare();renderHundred();renderOwnership();renderComparison();renderServices();renderLabour();renderMethod();
  }
  function choose(code) {
    country=code;
    if ($('jm-country').value!==code) {$('jm-country').value=code;$('jm-country').dispatchEvent(new Event('change',{bubbles:true}));return;}
    renderShare();renderHundred();renderComparison();renderServices();renderLabour();
    const url=new URL(location.href);url.searchParams.set('lang',lang);url.searchParams.set('country',code);history.replaceState(null,'',url);
  }
  async function init() {
    lang=document.documentElement.lang==='en'?'en':'cs';
    $('jm-status').textContent=c().loading;
    $('jm-country').addEventListener('change',event=>choose(event.target.value));
    $('jm-download').addEventListener('click',()=>{const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff',csv()],{type:'text/csv'}));link.download='psd-job-market-2024.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);});
    const selected=new URLSearchParams(location.search).get('country');
    country=order.includes(selected)?selected:lang==='cs'?'CZE':'USA';
    try {const response=await fetch('/api/v1/job-market/2024');if(!response.ok)throw Error(`HTTP ${response.status}`);data=await response.json();render();$('jm-status').textContent='';}
    catch(error){document.querySelector('.job-market-page').classList.add('jm-failed');$('jm-status').textContent=c().failed;console.error(error);}
    window.addEventListener('psdlanguagechange',event=>{lang=event.detail?.lang==='en'?'en':'cs';if(data)render();});
  }
  init();
})();
