(() => {
  const lang = document.documentElement.lang === "en" ? "en" : "cs";
  const copy = {
    cs:{editionCopy:"Grafy růstu, rozpočtu, inflace, nezaměstnanosti a dluhu používají vydání z října 2026 a začínají rokem 2005. Delší řady MMF ve vyhledávání ukazatelů jsou z dubna 2026. Stejný rok se proto může mírně lišit.",editionTitle:"Dvě vydání dat MMF",ratioCopy:"Saldo je podíl na HDP, takže ho zhorší i samotný pokles HDP. Část změny proto nepochází z rozpočtu, ale z menší ekonomiky.",moneySource:"Částky jsou v národní měně na obyvatele a neočištěné o inflaci. Příjmy zahrnují daně, sociální pojištění i ostatní příjmy. Výpočet: podíl na HDP × HDP na obyvatele. Zdroj: MMF, World Economic Outlook, říjen 2026.",spendingColumn:"Výdaje",incomeColumn:"Příjmy",moneyAll:"Změna proti předchozímu roku, na obyvatele",moneyExplain:"V krizi lidé a firmy obvykle vydělávají méně a platí nižší daně, zatímco pomoc potřebuje víc lidí. Vlády také mohou samy rozhodnout, že utratí víc, například v pandemii roku 2020. Tato čísla obojí nerozlišují.",moneyTitle:"Příjmy a výdaje vlády v krizi",moneyNav:"Příjmy a výdaje",estimateKey:"odhad MMF",leadTitle:"Rozpočty všech 17 zemí se v krizích 2009 a 2020 zhoršily",leadNeutral:"Růst ekonomiky a saldo rozpočtu v krizích 2009 a 2020",countryChartTitle:"Růst a saldo rozpočtu",countryLabel:"Země",growthLabel:"Růst ekonomiky (reálný HDP, bez inflace), %",balanceLabel:"Saldo rozpočtu, % ekonomiky (HDP)",surplusKey:"přebytek: vláda vybrala víc, než utratila",deficitKey:"schodek: utratila víc, než vybrala",rankingTitle:"O kolik se saldo zhoršilo",growthColumn:"Růst",changeColumn:"Změna salda",causalNote:"V obou krizích růst zpomalil a saldo se zhoršilo. To je souvislost, ne důkaz příčiny.",leadSource:"Zdroj: Mezinárodní měnový fond, World Economic Outlook, říjen 2026. Celý sektor vládních institucí: stát, kraje, obce a sociální pojištění. Změny jsou výpočet z nezaokrouhlených hodnot.",overviewNav:"Růst a rozpočet",cycleNav:"Inflace, práce a dluh",explorerNav:"Další ukazatele",methodNav:"Zdroje a metody",cycleTitle:"Inflace, nezaměstnanost a dluh",explorerTitle:"Najít další ukazatel",indicatorLabel:"Ukazatel",seriesLabel:"Varianta",methodTitle:"Zdroje a metody",definitionsTitle:"Co grafy měří",definitionsCopy:"HDP je hodnota všeho, co ekonomika za rok vyrobí. Reálný růst je jeho změna po odečtení inflace. Saldo jsou příjmy minus výdaje všech úrovní vlády v % HDP, včetně úroků z dluhu. Změna salda porovnává rok 2020 s rokem 2019 a rok 2009 s rokem 2008. Zhoršení nemusí znamenat schodek: například Norsko v roce 2009 a Dánsko v roce 2020 zůstaly v přebytku.",enoughTitle:"Kolik let dat je potřeba",years20:"20 ročních hodnot stačí na popis trendu, na ověřování vztahů je to málo.",years30:"30 let obvykle zachytí několik období růstu, propadů a změn politiky.",years40:"40 a více let je lepších pro dlouhodobé vztahy, pokud se nezměnily definice.",yearsQuarterly:"Dvacet let čtvrtletních dat dává asi 80 hodnot, měsíčních asi 240.",causalLabel:"Co z grafů nelze vyčíst",causalCopy:"Grafy popisují, co se dělo ve stejném roce. Dopad konkrétní politiky by musela ověřit samostatná studie.",coverageTitle:"Jaká data máme za vybranou zemi",topicLabel:"Oblast",availableLabel:"Datové řady",historyLabel:"Nejdelší historie",pointsLabel:"Hodnoty",sourcesTitle:"Zdroje",databaseCopy:"hodnot je v celé databázi za touto stránkou. Počet zemí a ekonomik:",footer:"IMF · OECD · World Bank · BIS",noData:"Řada není pro tuto zemi dostupná",indicatorCount:"ukazatelů",seriesCount:"datových řad",observationCount:"hodnot",annualSpan:"let roční historie"},
    en:{editionCopy:"The charts of growth, budgets, inflation, unemployment and debt use the October 2026 edition and start in 2005. The longer IMF series in the indicator search come from April 2026, so the same year can differ slightly.",editionTitle:"Two editions of the IMF data",ratioCopy:"The balance is a share of GDP, so a fall in GDP alone also makes an existing deficit look larger. Part of the change therefore comes from the smaller economy, not from the budget.",moneySource:"Amounts are per person in national currency and not adjusted for inflation. Income covers taxes, social contributions and other revenue. Calculated as share of GDP × GDP per person. Source: IMF World Economic Outlook, October 2026.",spendingColumn:"Spending",incomeColumn:"Income",moneyAll:"Change on the year before, per person",moneyExplain:"In a downturn people and companies usually earn less and pay less tax, while more people need support. Governments can also decide to spend more, as in the 2020 pandemic. These figures do not separate the two.",moneyTitle:"Government income and spending in a downturn",moneyNav:"Income and spending",estimateKey:"IMF estimate",leadTitle:"Government budgets worsened in all 17 countries in the 2009 and 2020 downturns",leadNeutral:"Economic growth and budget balances in the 2009 and 2020 downturns",countryChartTitle:"Growth and the budget balance",countryLabel:"Country",growthLabel:"Growth of the economy (real GDP, after inflation), %",balanceLabel:"Budget balance, % of the economy (GDP)",surplusKey:"surplus: government took in more than it spent",deficitKey:"deficit: it spent more than it took in",rankingTitle:"How far the balance fell",growthColumn:"Growth",changeColumn:"Change in balance",causalNote:"In both downturns growth slowed and the balance worsened. That is a link, not proof of cause.",leadSource:"Source: International Monetary Fund, World Economic Outlook, October 2026. All levels of government: central, regional, local and social security. Changes are calculated from unrounded values.",overviewNav:"Growth and budgets",cycleNav:"Inflation, jobs and debt",explorerNav:"More indicators",methodNav:"Sources and methods",cycleTitle:"Inflation, unemployment and debt",explorerTitle:"Look up another indicator",indicatorLabel:"Indicator",seriesLabel:"Version",methodTitle:"Sources and methods",definitionsTitle:"What the charts measure",definitionsCopy:"GDP is the value of everything an economy produces in a year. Real growth is its change after inflation. The balance is revenue minus spending for all levels of government, as % of GDP, including interest on debt. The change compares 2020 with 2019, and 2009 with 2008. A worse balance is not always a deficit: Norway in 2009 and Denmark in 2020, for example, stayed in surplus.",enoughTitle:"How many years of data are needed",years20:"20 annual values are enough to describe a trend, but few for testing relationships.",years30:"30 years usually cover several booms, downturns and changes of policy.",years40:"40 years or more are better for long-term relationships, if the definitions have not changed.",yearsQuarterly:"Twenty years of quarterly data give about 80 values, monthly data about 240.",causalLabel:"What the charts cannot show",causalCopy:"The charts describe what happened in the same year. The effect of a particular policy would need a separate study.",coverageTitle:"What data we have for the selected country",topicLabel:"Topic",availableLabel:"Data series",historyLabel:"Longest history",pointsLabel:"Values",sourcesTitle:"Sources",databaseCopy:"values are in the full database behind this page. Countries and economies covered:",footer:"IMF · OECD · World Bank · BIS",noData:"This series is unavailable for the selected country",indicatorCount:"indicators",seriesCount:"data series",observationCount:"values",annualSpan:"years of annual history"}
  }[lang];
  document.querySelectorAll("[data-econ-copy]").forEach(node => { const value=copy[node.dataset.econCopy]; if(value) node.textContent=value; });
  window.psdLanguageReady?.();

  const tr = (en, cs) => lang === "en" ? en : cs;
  document.querySelector("#economy-rail").setAttribute("aria-label",tr("Sections of the report","Části reportu"));
  const locale = lang === "en" ? "en-GB" : "cs-CZ";
  const topicNames={output:["Výkon","Output"],labour:["Trh práce","Labour"],demand:["Poptávka","Demand"],external:["Vnější vztahy","External"],prices_finance:["Ceny a sazby","Prices & rates"],credit:["Úvěry","Credit"],housing:["Bydlení","Housing"],households:["Domácnosti","Households"],distribution:["Rozdělení příjmů","Distribution"],demography:["Demografie","Demography"],productivity:["Produktivita","Productivity"],supply:["Nabídka","Supply"],sentiment:["Důvěra","Sentiment"],fiscal:["Veřejné finance","Public finance"],macro:["Makro","Macro"]};
  const sourceNames={world_bank:"World Bank WDI",oecd_kei:"OECD KEI",bis:"BIS",imf_weo:"IMF WEO"};
  const WEO="https://data.imf.org/en/Datasets/WEO";
  const DOWNTURNS=[2020,2009], FIRST_YEAR=2005;
  const INK="#171918", GREY="#8b8d83", GREEN="#a8b63f", RED="#c93237", SOFT="#d8a9a6";
  const smallCharts=[
    ["inflation_pct",tr("Inflation","Inflace"),tr("% a year","% za rok"),GREEN,tr("How much consumer prices rose, average for the year","O kolik vzrostly spotřebitelské ceny, průměr za rok")],
    ["unemployment_pct",tr("Unemployment","Nezaměstnanost"),tr("% of the labour force","% pracovní síly"),GREEN,tr("People looking for work, out of all who work or want to","Lidé, kteří hledají práci, ze všech, kdo pracují nebo chtějí")],
    ["gross_debt_pct_gdp",tr("Government debt","Dluh vlády"),tr("% of GDP","% HDP"),RED,tr("All the government owes, not counting what it owns","Vše, co vláda dluží, bez odečtení majetku")]
  ];
  // The source labels two different series "Unemployment rate" and calls a growth rate "Real GDP".
  const indicatorNames={
    oecd_kei_b1gq_q:tr("Real GDP growth, quarterly","Růst reálného HDP, čtvrtletně"),
    real_gdp_growth_pct:tr("Real GDP growth, annual","Růst reálného HDP, ročně"),
    oecd_kei_unemp:tr("Unemployment rate, monthly","Míra nezaměstnanosti, měsíčně"),
    unemployment_pct:tr("Unemployment rate, annual","Míra nezaměstnanosti, ročně"),
    oecd_kei_cp:tr("Inflation, monthly","Inflace, měsíčně"),
    inflation_pct:tr("Inflation, annual","Inflace, ročně")
  };
  const adultShare=tr("% of people aged 15 and over","% obyvatel ve věku 15 a více let"), yearly=tr("% a year","% ročně"), gdpShare=tr("% of GDP","% HDP"), onYear=tr("% change on a year earlier","% meziročně"), jobless=tr("% of the labour force","% pracovní síly");
  const unitNames={pct_gdp:gdpShare,percent_gdp:gdpShare,"368: Per cent per year":yearly,PA:yearly,"367: Per cent":tr("% of income","% příjmů"),percent_population_15_plus:adultShare,PB:tr("balance of answers, points","saldo odpovědí, body"),IX:"index",PT_LF:jobless,"628: Index, 2010 = 100":"index, 2010 = 100","771: Year-on-year changes, in per cent":onYear};
  const indicatorUnits={gini_index:tr("index, 0 to 100","index, 0 až 100"),inflation_pct:yearly,real_gdp_growth_pct:yearly,unemployment_pct:jobless};
  const variantNames={
    "DSR_BORROWERS=H":tr("Households","Domácnosti"),"DSR_BORROWERS=N":tr("Companies outside finance","Nefinanční podniky"),"DSR_BORROWERS=P":tr("Households and companies","Domácnosti a podniky"),
    "VALUE=N":tr("Before inflation","Bez očištění o inflaci"),"VALUE=R":tr("After inflation","Po očištění o inflaci")
  };
  const currencies={BRA:"BRL",CHE:"CHF",CZE:"CZK",DNK:"DKK",GBR:"GBP",JPN:"JPY",NOR:"NOK",POL:"PLN",SWE:"SEK",UKR:"UAH",USA:"USD"};
  let data, fiscal, country, downturn=2020;
  const finite = Number.isFinite;
  const format = (value,options={}) => new Intl.NumberFormat(locale,{maximumFractionDigits:1,...options}).format(value).replace("-","−");
  const number = value => format(value);
  const signed = value => format(value,{minimumFractionDigits:1,signDisplay:"exceptZero"});
  const pct = tr("%","\u00a0%");
  const esc = value => String(value ?? "").replace(/[&<>"]/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[char]));
  const compact = value => format(value,{notation:"compact"});
  const nameOf = item => item[lang==="en"?"name_en":"name_cs"];
  const byName = (a,b) => a.localeCompare(b,locale);
  const labelFor = definition => indicatorNames[definition?.indicator_code] || definition?.[lang==="en"?"label_en":"label_cs"] || "—";
  const frequencyLabel = value => ({M:tr("monthly","měsíčně"),Q:tr("quarterly","čtvrtletně")})[value] || tr("annual","ročně");
  const period = value => {
    const [year,part]=String(value).split("-");
    if(!part)return year;
    if(part.startsWith("Q"))return tr(`${part} ${year}`,`${part[1]}. čtvrtletí ${year}`);
    return new Intl.DateTimeFormat(locale,{month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(Date.UTC(+year,part-1,1)));
  };
  const unitOf = row => row.unit==="GR" ? (row.transformation==="G1"?tr("% change on the previous quarter","% proti předchozímu čtvrtletí"):onYear) : unitNames[row.unit] || indicatorUnits[row.indicator_code] || row.unit;
  const variantOf = row => {
    const name=Object.entries(variantNames).find(([key])=>row.source_key.split("|").includes(key))?.[1];
    return name ? `${name}, ${unitOf(row)}` : unitOf(row);
  };

  function draw(host,spec){
    return window.PSDPlotReady.then(plot=>{ if(host.isConnected) return plot.render(host,{locale,format:number,labelTitle:tr("Year","Rok"),...spec}); })
      .catch(error=>{ if(host.isConnected) host.textContent=`${tr("Chart error","Chyba grafu")}: ${error.message}`; });
  }
  function lineChart(host,values,{color=GREEN,height=220,label="",unit=""}={}){
    if(values.filter(item=>finite(item[1])).length<2){host.innerHTML=`<div class="economy-empty">${copy.noData}</div>`;return;}
    draw(host,{type:"line",rows:values.map(([label,value])=>({label:String(label),value})),fields:[{key:"value",label,color}],title:label,unit,height,showPoints:values.length<=60});
  }
  const seriesFor = (code,indicator) => data.series.filter(row=>row.country_code===code&&row.indicator_code===indicator);
  // Published IMF figures with the source's own status for every year: [year, value, status].
  const annualFor = (code,indicator) => (fiscal.get(code)?.[indicator]?.values||[]).filter(item=>finite(item.value)).map(item=>[item.year,item.value,item.status]);
  const valuesBy = (code,indicator) => new Map(annualFor(code,indicator).map(([year,value])=>[year,value]));
  const isEstimate = point => point&&point[2]!=="actual";
  const estimateMark = point => isEstimate(point)?` (${tr("estimate","odhad")})`:"";
  const definitionFor = series => data.definitions.find(item=>item.indicator_code===series.indicator_code&&item.source_id===series.source_id)||data.definitions.find(item=>item.indicator_code===series.indicator_code);

  // Change in the balance against the year before. A missing year stays missing.
  function downturnRows(year){
    return data.countries.map(item=>{
      const growth=valuesBy(item.code,"real_gdp_growth_pct"), balance=valuesBy(item.code,"balance_pct_gdp");
      const before=balance.get(year-1), after=balance.get(year);
      return {code:item.code,name:nameOf(item),growth:growth.get(year)??null,before:before??null,after:after??null,change:finite(before)&&finite(after)?after-before:null};
    }).sort((a,b)=>(a.change??Infinity)-(b.change??Infinity)||byName(a.name,b.name));
  }
  function renderHeadline(){
    // The heading states a count, so it is only shown while the loaded data supports it.
    const holds=data.countries.length===17&&DOWNTURNS.every(year=>downturnRows(year).every(row=>row.change<0));
    document.querySelector("#lead-title").textContent=holds?copy.leadTitle:copy.leadNeutral;
  }
  function renderRanking(){
    const rows=downturnRows(downturn), widest=Math.max(...DOWNTURNS.flatMap(year=>downturnRows(year).map(row=>Math.abs(row.change??0))),1);
const grew=rows.filter(row=>row.growth>0).map(row=>row.name);
    document.querySelector("#ranking-scope").textContent=tr(`${downturn} compared with ${downturn-1}, in percentage points of GDP`,`Rok ${downturn} proti roku ${downturn-1}, v procentních bodech HDP`)+(grew.length?tr(`. The economy still grew in: ${grew.join(", ")}`,`. Ekonomika přesto rostla: ${grew.join(", ")}`):"");
    document.querySelectorAll("[data-downturn]").forEach(button=>button.setAttribute("aria-pressed",String(+button.dataset.downturn===downturn)));
    document.querySelector("#downturn-body").innerHTML=rows.map(row=>`<tr${row.code===country?' class="is-selected"':""}><th scope="row"><button type="button" data-country="${row.code}"${row.code===country?' aria-current="true"':""}>${esc(row.name)}</button></th><td>${finite(row.growth)?signed(row.growth)+pct:"—"}</td><td class="downturn-bar" aria-hidden="true">${finite(row.change)?`<i class="${row.change<0?"is-worse":"is-better"}" style="width:${(Math.abs(row.change)/widest*100).toFixed(1)}%"></i>`:""}</td><td><b>${finite(row.change)?signed(row.change):"—"}</b></td></tr>`).join("");
  }
  function renderCountryCharts(){
    const item=data.countries.find(row=>row.code===country), name=nameOf(item);
    const growth=annualFor(country,"real_gdp_growth_pct"), balance=annualFor(country,"balance_pct_gdp");
    const last=Math.max(...[...growth,...balance].map(([year])=>+year));
    const growthBy=new Map(growth.map(point=>[point[0],point])), balanceBy=new Map(balance.map(point=>[point[0],point]));
    // Both charts take the same years, so a year sits at the same place in each.
    const rows=Array.from({length:last-FIRST_YEAR+1},(_,i)=>({label:String(FIRST_YEAR+i),growth:growthBy.get(FIRST_YEAR+i)?.[1]??null,balance:balanceBy.get(FIRST_YEAR+i)?.[1]??null,growthEstimate:isEstimate(growthBy.get(FIRST_YEAR+i)),balanceEstimate:isEstimate(balanceBy.get(FIRST_YEAR+i))}));
    document.querySelector("#estimate-key").hidden=!rows.some(entry=>entry.growthEstimate||entry.balanceEstimate);
    document.querySelector("#country-cycle-title").textContent=tr(`${name}: growth and the budget balance`,`${name}: růst a saldo rozpočtu`);
    const row=downturnRows(downturn).find(entry=>entry.code===country);
    const parts=[];
    if(finite(row.growth))parts.push(tr(`economy ${signed(row.growth)}%`,`ekonomika ${signed(row.growth)}${pct}`));
    if(finite(row.change))parts.push(tr(`balance from ${signed(row.before)}% to ${signed(row.after)}% of GDP`,`saldo z ${signed(row.before)}${pct} na ${signed(row.after)}${pct} HDP`));
    document.querySelector("#economy-readout").textContent=`${name} ${downturn}: ${parts.join(", ")||copy.noData}`;
    const latest=(id,values)=>{const point=values.at(-1);document.querySelector(id).textContent=point?`${point[0]}: ${signed(point[1])}${pct}${estimateMark(point)}`:"—";};
    latest("#growth-latest",growth);latest("#balance-latest",balance);
    const column=(id,key,label,color)=>draw(document.querySelector(id),{type:"column",compact:true,height:170,rows,fields:[{key,label,color:GREY}],title:`${name}: ${label}`,selectedLabel:String(downturn),rowColor:entry=>entry[`${key}Estimate`]?SOFT:color(entry[key])});
    column("#growth-chart","growth",copy.growthLabel,value=>value<0?INK:GREY);
    column("#balance-chart","balance",copy.balanceLabel,value=>value<0?RED:GREEN);
    cycleRows=rows;registerCycle();
  }
  let cycleRows=[], published=null;
  function registerCycle(){
    const host=document.querySelector("#cycle-chart");
    if(!window.PSDChart||host.dataset.chartSlug){window.PSDChart?.get("economy-growth-budget-balance")?.refresh();return;}
    window.PSDChart.register({slug:"economy-growth-budget-balance",el:host,title:()=>document.querySelector("#country-cycle-title").textContent,unit:"%",embeddable:false,exports:["csv"],
      columns:[{key:"label",label:tr("Year","Rok")},{key:"growth",label:copy.growthLabel,numeric:true},{key:"balance",label:copy.balanceLabel,numeric:true},{key:"status",label:tr("Status","Stav")}],rows:()=>cycleRows.map(row=>({...row,status:row.growthEstimate||row.balanceEstimate?copy.estimateKey:tr("actual","skutečnost")})),
      source:{name:tr("International Monetary Fund","Mezinárodní měnový fond"),url:WEO,table:"NGDP_RPCH; GGXCNL_NGDP",edition:tr("World Economic Outlook, October 2026","World Economic Outlook, říjen 2026"),extracted:published,definition:copy.definitionsCopy,caveat:copy.causalCopy}});
  }
  // Per person in national currency: share of GDP × GDP per person, both from the same IMF edition.
  function moneyRow(code,year){
    const perPerson=valuesBy(code,"gdp_per_capita_local"), income=valuesBy(code,"revenue_pct_gdp"), spending=valuesBy(code,"expenditure_pct_gdp");
    const amount=(share,at)=>finite(share.get(at))&&finite(perPerson.get(at))?share.get(at)/100*perPerson.get(at):null;
    const change=share=>{const before=amount(share,year-1),after=amount(share,year);return finite(before)&&finite(after)&&before?(after/before-1)*100:null;};
    const points=share=>finite(share.get(year))&&finite(share.get(year-1))?share.get(year)-share.get(year-1):null;
    return {income:[amount(income,year-1),amount(income,year)],spending:[amount(spending,year-1),amount(spending,year)],incomeChange:change(income),spendingChange:change(spending),incomePoints:points(income),spendingPoints:points(spending)};
  }
  const shown = value => finite(value)?Math.round(value*10)/10:null;
  let moneyRows=[];
  function renderMoney(){
    const year=downturn, rows=downturnRows(year).map(row=>({...row,...moneyRow(row.code,year)})), item=rows.find(row=>row.code===country);
    const complete=rows.filter(row=>finite(row.incomeChange)&&finite(row.spendingChange)), total=complete.length;
    const rose=complete.filter(row=>shown(row.spendingChange)>0).length, fell=complete.filter(row=>shown(row.incomeChange)<0).length;
    const of=count=>count===total?tr(`all ${total} countries`,`všech ${total} zemích`):tr(`${count} of ${total} countries`,`${count} ze ${total} zemí`);
    document.querySelector("#money-title").textContent=tr(`In ${year} spending rose in ${of(rose)} and income fell in ${fell===total?"all of them":fell}`,`Výdaje v roce ${year} vzrostly ${rose===total?"ve":"v"} ${of(rose)}, příjmy klesly v ${fell===total?"každé z nich":fell}`);
    const verb=(value,down,up,same)=>shown(value)<-.4?down:shown(value)>.4?up:same;
    const picture=document.querySelector("#money-picture"), currency=currencies[country]||"EUR";
    const cash=value=>new Intl.NumberFormat(locale,{style:"currency",currency,currencyDisplay:currency==="CZK"&&lang==="cs"?"narrowSymbol":"code",maximumFractionDigits:0}).format(value);
    if(!item||!finite(item.incomeChange)||!finite(item.spendingChange)){document.querySelector("#money-country").textContent=item?.name||"";picture.innerHTML=`<p class="economy-empty">${copy.noData}</p>`;}
    else{
      const income=verb(item.incomeChange,tr("fell","klesly"),tr("rose","vzrostly"),tr("barely changed","se skoro nezměnily")), spending=verb(item.spendingChange,tr("fell","klesly"),tr("rose","vzrostly"),tr("barely changed","se skoro nezměnily"));
      document.querySelector("#money-country").textContent=`${item.name} ${year}: ${income===spending?tr(`income and spending both ${income}`,`příjmy i výdaje ${income}`):tr(`income ${income}, spending ${spending}`,`příjmy ${income}, výdaje ${spending}`)}`;
      const widest=Math.max(...item.income,...item.spending), width=value=>(value/widest*100).toFixed(1), step=10**Math.max(0,Math.floor(Math.log10(widest))-2);
      // Rounded once, so that the shortfall equals the difference between the two amounts on screen.
      [item.income,item.spending]=[item.income,item.spending].map(pair=>pair.map(value=>Math.round(value/step)*step));
      const gap=item.spending[1]-item.income[1];
      const bar=(kind,values,at,change)=>`<div class="money-row"><span>${year-1+at}</span><div class="money-track"><i class="is-${kind}${at?"":" is-before"}" style="width:${width(values[at])}%"></i>${kind==="income"&&at&&gap>0?`<i class="is-gap" style="width:${width(gap)}%"></i>`:""}</div><b>${esc(cash(values[at]))}${at?`<small>${signed(change)}${pct}</small>`:""}</b></div>`;
      picture.innerHTML=`<h4>${tr("Income per person","Příjmy na obyvatele")}</h4>${bar("income",item.income,0)}${bar("income",item.income,1,item.incomeChange)}<h4>${tr("Spending per person","Výdaje na obyvatele")}</h4>${bar("spending",item.spending,0)}${bar("spending",item.spending,1,item.spendingChange)}<p class="money-gap${gap>0?" is-short":""}">${gap>0?tr(`Missing in ${year}: ${cash(gap)} per person (the deficit)`,`V roce ${year} chybělo ${cash(gap)} na obyvatele (schodek)`):tr(`Left over in ${year}: ${cash(-gap)} per person (the surplus)`,`V roce ${year} zbylo ${cash(-gap)} na obyvatele (přebytek)`)}</p>`;
      document.querySelector("#money-share").textContent=tr(`As a share of GDP, income moved by ${signed(item.incomePoints)} and spending by ${signed(item.spendingPoints)} percentage points. A share can go up simply because GDP went down.`,`Jako podíl na HDP se příjmy změnily o ${signed(item.incomePoints)} a výdaje o ${signed(item.spendingPoints)} procentního bodu. Podíl může vzrůst už jen tím, že klesne HDP.`);
    }
    const values=complete.flatMap(row=>[row.incomeChange,row.spendingChange]), low=Math.min(0,...values), high=Math.max(0,...values), place=value=>((value-low)/(high-low||1)*100).toFixed(1);
    const cell=(value,kind)=>`<i class="money-bar is-${kind}" style="left:${place(Math.min(0,value))}%;width:${(Math.abs(value)/(high-low||1)*100).toFixed(1)}%"></i>`;
    document.querySelector("#money-body").innerHTML=rows.map(row=>`<tr${row.code===country?' class="is-selected"':""}><th scope="row"><button type="button" data-country="${row.code}"${row.code===country?' aria-current="true"':""}>${esc(row.name)}</button></th><td>${finite(row.incomeChange)?signed(row.incomeChange)+pct:"—"}</td><td class="money-cell" aria-hidden="true"><span style="--zero:${place(0)}%">${finite(row.incomeChange)&&finite(row.spendingChange)?cell(row.incomeChange,"income")+cell(row.spendingChange,"spending"):""}</span></td><td>${finite(row.spendingChange)?signed(row.spendingChange)+pct:"—"}</td></tr>`).join("");
    moneyRows=rows.map(row=>({country:row.name,year,income:shown(row.incomeChange),spending:shown(row.spendingChange),incomePoints:shown(row.incomePoints),spendingPoints:shown(row.spendingPoints),change:shown(row.change)}));
    const host=document.querySelector("#money-chart");
    if(!window.PSDChart||host.dataset.chartSlug){window.PSDChart?.get("economy-income-and-spending")?.refresh();return;}
    window.PSDChart.register({slug:"economy-income-and-spending",el:host,title:()=>document.querySelector("#money-title").textContent,unit:"%",embeddable:false,exports:["csv"],
      columns:[{key:"country",label:copy.countryLabel},{key:"year",label:tr("Year","Rok")},{key:"income",label:tr("Income per person, % change","Příjmy na obyvatele, změna v %"),numeric:true},{key:"spending",label:tr("Spending per person, % change","Výdaje na obyvatele, změna v %"),numeric:true},{key:"incomePoints",label:tr("Income, change in points of GDP","Příjmy, změna v bodech HDP"),numeric:true},{key:"spendingPoints",label:tr("Spending, change in points of GDP","Výdaje, změna v bodech HDP"),numeric:true},{key:"change",label:tr("Balance, change in points of GDP","Saldo, změna v bodech HDP"),numeric:true}],rows:()=>moneyRows,
      source:{name:tr("International Monetary Fund","Mezinárodní měnový fond"),url:WEO,table:"GGR_NGDP; GGX_NGDP; NGDPPC",edition:tr("World Economic Outlook, October 2026","World Economic Outlook, říjen 2026"),extracted:published,definition:copy.moneySource,caveat:copy.moneyExplain}});
  }
  function renderSmallCharts(){
    const grid=document.querySelector("#cycle-grid");
    const values=smallCharts.map(([code])=>annualFor(country,code).filter(([year])=>year>=FIRST_YEAR));
    const estimates=points=>{const years=points.filter(isEstimate).map(point=>point[0]);return years.length?tr(`. IMF estimate: ${years.join(", ")}`,`. Odhad MMF: ${years.join(", ")}`):"";};
    grid.innerHTML=smallCharts.map(([code,name,unit,,meaning],i)=>{
      const latest=values[i].at(-1);
      return `<article class="cycle-card"><header><h3>${name}</h3><strong>${latest?`${number(latest[1])}${pct}`:"—"}<small>${latest?latest[0]:""}${estimateMark(latest)}</small></strong></header><p class="cycle-meaning">${meaning}</p><div data-cycle-chart="${code}"></div><p class="cycle-source">${unit}. ${tr("IMF, October 2026","MMF, říjen 2026")}${estimates(values[i])}</p></article>`;
    }).join("");
    smallCharts.forEach(([code,name,unit,color],i)=>lineChart(grid.querySelector(`[data-cycle-chart="${code}"]`),values[i],{color,height:210,label:name,unit}));
  }

  function renderExplorer(){
    const indicator=document.querySelector("#economy-indicator"),seriesSelect=document.querySelector("#economy-series"),seriesField=document.querySelector("#economy-series-field");
    const available=[...new Set(data.series.filter(row=>row.country_code===country).map(row=>row.indicator_code))].map(code=>[code,labelFor(data.definitions.find(item=>item.indicator_code===code))]).sort((a,b)=>byName(a[1],b[1]));
    const has=code=>available.some(item=>item[0]===code), prior=indicator.value;
    indicator.innerHTML=available.map(([code,label])=>`<option value="${code}">${esc(label)}</option>`).join("");
    indicator.value=has(prior)?prior:has("oecd_kei_b1gq_q")?"oecd_kei_b1gq_q":available[0]?.[0];
    const updateVariants=()=>{
      const options=seriesFor(country,indicator.value).sort((a,b)=>byName(variantOf(a),variantOf(b)));
      seriesSelect.innerHTML=options.map((row,index)=>`<option value="${index}">${esc(variantOf(row))}</option>`).join("");
      seriesField.hidden=options.length<2;
      const show=()=>{
        const row=options[Number(seriesSelect.value)||0]; if(!row)return;
        const latest=row.values.at(-1), flag=({E:tr("estimated","odhad"),P:tr("provisional","předběžný údaj")})[latest?.[2]], name=labelFor(definitionFor(row)), unit=unitOf(row);
        document.querySelector("#explorer-title").textContent=name;
        document.querySelector("#explorer-unit").textContent=`${nameOf(data.countries.find(item=>item.code===country))}: ${options.length>1?variantOf(row):unit}`;
        document.querySelector("#explorer-latest").innerHTML=latest?`${esc(number(latest[1]))}${unit.startsWith("%")?pct:""}<small>${esc(period(latest[0]))}${flag?`, ${flag}`:""}</small>`:"—";
        const stale=document.querySelector("#explorer-stale"), ended=latest&&Number((data.generated_at||"").slice(0,4))-Number(latest[0].slice(0,4))>3;
        stale.hidden=!ended;
        stale.textContent=ended?tr(`The source has no values after ${period(latest[0])}.`,`Zdroj nemá novější údaj. Poslední: ${period(latest[0])}.`):"";
        lineChart(document.querySelector("#explorer-chart"),row.values,{height:300,label:name,unit});
        document.querySelector("#series-meta").innerHTML=[
          `<span>${frequencyLabel(row.frequency)}</span>`,
          row.seasonal_adjustment==="Y"?`<span>${tr("seasonally adjusted","sezónně očištěno")}</span>`:"",
          `<span>${esc(period(row.values[0][0]))} – ${esc(period(latest[0]))}</span>`,
          `<a href="${esc(row.source_url)}" target="_blank" rel="noopener">${sourceNames[row.source_id]}${row.source_id==="imf_weo"?tr(", April 2026",", duben 2026"):""} ↗</a>`
        ].join("");
        document.querySelector("#imf-edition").hidden=row.source_id!=="imf_weo";
        document.querySelector("#oecd-gdp-coverage").hidden=indicator.value!=="oecd_kei_b1gq_q";
      };
      seriesSelect.onchange=show; show();
    };
    indicator.onchange=updateVariants; updateVariants();
  }

  function renderCoverage(){
    const rows=data.coverage.filter(row=>row.country_code===country);
    const key=row=>`${row.indicator_code}|${row.source_id}|${row.frequency}`, sum=items=>items.reduce((total,row)=>total+row.observation_count,0);
    const byTopic=new Map();
    rows.forEach(row=>{const d=data.definitions.find(item=>item.indicator_code===row.indicator_code&&item.source_id===row.source_id);const topic=d?.topic||"macro";if(!byTopic.has(topic))byTopic.set(topic,[]);byTopic.get(topic).push(row)});
    const years=rows.filter(row=>row.frequency==="A").map(row=>Number(row.last_period.slice(0,4))-Number(row.first_period.slice(0,4))+1).filter(finite);
    document.querySelector("#coverage-country").textContent=`: ${nameOf(data.countries.find(item=>item.code===country))}`;
    document.querySelector("#coverage-summary").innerHTML=[[new Set(rows.map(row=>row.indicator_code)).size,copy.indicatorCount],[new Set(rows.map(key)).size,copy.seriesCount],[compact(sum(rows)),copy.observationCount],[years.length?Math.max(...years):0,copy.annualSpan]].map(([value,label])=>`<article><strong>${value}</strong><span>${label}</span></article>`).join("");
    const topicName=topic=>topicNames[topic]?.[lang==="en"?1:0]||topic, maxPoints=Math.max(1,...[...byTopic.values()].map(sum));
    document.querySelector("#coverage-body").innerHTML=[...byTopic.entries()].sort((a,b)=>byName(topicName(a[0]),topicName(b[0]))).map(([topic,items])=>{
      const first=items.map(row=>row.first_period).sort()[0],last=items.map(row=>row.last_period).sort().at(-1),points=sum(items);
      return `<tr><td><b>${topicName(topic)}</b></td><td>${new Set(items.map(key)).size}</td><td>${first.slice(0,4)}–${last.slice(0,4)}</td><td>${compact(points)}<div class="coverage-bar"><i style="width:${points/maxPoints*100}%"></i></div></td></tr>`;
    }).join("");
  }

  function renderSources(){
    const summary=data.global_summary.source_counts;
    const links={world_bank:"https://api.worldbank.org/",oecd_kei:"https://sdmx.oecd.org/public/rest/v1/",bis:"https://data.bis.org/bulkdownload",imf_weo:WEO};
    document.querySelector("#source-register").innerHTML=Object.keys(links).map(source=>`<a href="${links[source]}" target="_blank" rel="noopener"><strong>${sourceNames[source]}</strong><span>${compact(summary[source]||0)} ${copy.observationCount} ↗</span></a>`).join("");
  }
  function writeURL(){
    const url=new URL(location.href);url.searchParams.set("code",country);url.searchParams.set("lang",lang);
    if(downturn===DOWNTURNS[0])url.searchParams.delete("downturn");else url.searchParams.set("downturn",downturn);
    history.replaceState(history.state,"",url);
  }
  function renderCountry(code){
    country=code;
    renderCountryCharts();renderRanking();renderMoney();renderSmallCharts();renderExplorer();renderCoverage();
  }
  function chooseCountry(code){
    document.querySelector("#economy-notice").hidden=true;
    renderCountry(code);writeURL();
  }
  // Links into the closed section open it first.
  function openTarget(){
    let target=null;
    try{target=location.hash.length>1&&document.getElementById(decodeURIComponent(location.hash.slice(1)));}catch{}
    const details=target&&target.closest("details");
    if(!details)return;
    details.open=true;
    // Wait for the charts above to take their height, or the target moves after the jump.
    Promise.resolve(window.PSDPlotReady).catch(()=>{}).then(()=>setTimeout(()=>target.scrollIntoView({behavior:"instant"}),60));
  }
  window.addEventListener("hashchange",openTarget);
  document.querySelector("#economy-rail").addEventListener("click",event=>{if(event.target.closest('a[href="#method"]'))document.querySelector("#method").open=true;});

  const load = url => fetch(url).then(response=>{if(!response.ok)throw new Error(response.status);return response.json();});
  Promise.all([load("../../data/economy/economy-deep-dive.v1.json"),load("/data/countries/profiles/sovereign-benchmark.v2.json")]).then(([payload,benchmark])=>{
    data=payload;fiscal=new Map(benchmark.series.map(row=>[row.country_code,row.metrics]));published=(benchmark.source?.publication_date||"").slice(0,10)||null;const summary=data.global_summary, params=new URLSearchParams(location.search);
    document.querySelector("#global-observation-count").textContent=compact(summary.observation_count);
    document.querySelector("#global-country-count").textContent=summary.country_count;
    const select=document.querySelector("#economy-country"), known=code=>data.countries.some(row=>row.code===code);
    select.innerHTML=[...data.countries].sort((a,b)=>byName(nameOf(a),nameOf(b))).map(row=>`<option value="${row.code}">${esc(nameOf(row))}</option>`).join("");
    const requested=(params.get("code")||"").toUpperCase(), start=known(requested)?requested:"CZE";
    downturn=DOWNTURNS.find(year=>String(year)===params.get("downturn"))||DOWNTURNS[0];
    select.value=start;
    select.addEventListener("change",()=>chooseCountry(select.value));
    if(requested&&!known(requested)){
      const notice=document.querySelector("#economy-notice"), asked=window.PSDCountryNames?.name(requested,lang)||requested, shown=nameOf(data.countries.find(row=>row.code===start));
      notice.textContent=tr(`${asked} is not among the ${data.countries.length} countries in this report. Showing ${shown}.`,`${asked} není mezi ${data.countries.length} zeměmi tohoto reportu. Zobrazujeme: ${shown}.`);
      notice.hidden=false;
    }
    document.querySelectorAll(".economy-toggle").forEach(toggle=>toggle.addEventListener("click",event=>{
      const button=event.target.closest("[data-downturn]"); if(!button)return;
      downturn=+button.dataset.downturn;renderCountryCharts();renderRanking();renderMoney();writeURL();
    }));
    ["#downturn-body","#money-body"].forEach(id=>document.querySelector(id).addEventListener("click",event=>{
      const code=event.target.closest("[data-country]")?.dataset.country; if(!code)return;
      select.value=code;select.dispatchEvent(new Event("change",{bubbles:true}));
      document.querySelector(`${id} [data-country="${code}"]`)?.focus({preventScroll:true});
    }));
    renderHeadline();renderSources();renderCountry(start);openTarget();
    document.querySelector("main").dataset.ready="true";
  }).catch(error=>{const readout=document.querySelector("#economy-readout");readout.textContent=`${tr("The data could not be loaded","Data se nepodařilo načíst")}: ${error.message}`;readout.classList.add("is-error");});
})();
