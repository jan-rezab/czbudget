/* "Where the state gets its money": page adapter. Shares come from the published OECD
 * profile, Czech and German receipts from lib/revenue-flow-model.js. Line and flow
 * drawing belongs to the shared PSDPlot renderer. */
(() => {
  const state = {currency:"native",cashExample:false,source:null,recipient:null,playing:true,data:null,tax:null,excludedCode:null,
    code:new URLSearchParams(location.search).get("code") || "CZE", lang:document.documentElement.lang === "en" ? "en" : "cs"};
  const copy = {
    cs:{
      title:"Odkud stát bere peníze",payersNav:"Kdo platí",madeOfNav:"Složení",comparisonNav:"Jiné země",firstNav:"První příjemce",transfersNav:"Po převodech",sourcesNav:"Zdroje",
      payersTitle:"Kdo jednotlivé daně platí",madeOfTitle:"Z čeho se daňové příjmy skládají",comparisonTitle:"Jak to mají jiné země",firstTitle:"Kdo peníze dostane jako první",transfersTitle:"Kdo má peníze po převodech",sourcesTitle:"Zdroje",
      ratesLink:"Daňové sazby najdete v reportu Daňové zatížení",allFigures:"Zobrazit všechna čísla",countriesSummary:"Které země porovnáváme a za jaký rok",methodSummary:"Metodika a omezení",flowTitle:"Mapa příjmů a příjemců",
      loading:"Načítáme data",pause:"Pozastavit pohyb",resume:"Obnovit pohyb",currencyLabel:"Měna zobrazení",currencyNative:"Původní měna",currencyEUR:"EUR, roční průměr",
      currencyNote:"Přepočet do EUR používá roční průměr ECB pro stejný rok. Daňové podíly zůstávají v procentech. Kde chybí kurz nebo ověřená měna, částku nepřepočítáváme.",
      footer:"Odkud stát bere peníze · OECD a Eurostat",country:"Země",year:"Rok",
      personal_income:"Daň z příjmů fyzických osob",corporate_income:"Daň z příjmů právnických osob",vat:"DPH",excise:"Spotřební daně",social_security:"Sociální příspěvky",property:"Majetkové daně",other:"Ostatní daně",unreported:"Bez podrobného rozdělení",
      labour:"Mzdy a osobní příjmy",capital:"Zisky firem a majetek",consumption:"Nákupy",baseOther:"Nezařazené",
      labourDef:"Daň z příjmů fyzických osob, sociální příspěvky a daně z mezd",capitalDef:"Daň z příjmů právnických osob a majetkové daně",consumptionDef:"DPH, spotřební a další daně ze zboží a služeb",otherDef:"Daně, které nelze přiřadit k žádné ze tří skupin",
      central:"Ústřední vláda",state:"Regiony a státy federace",local:"Místní samospráva",socialFunds:"Fondy sociálního zabezpečení",unattributed:"Nepřiřazeno těmto úrovním",
      notAvailable:"Údaj není dostupný",loadError:"Data se nepodařilo načíst. Zkuste stránku načíst znovu."
    },
    en:{
      title:"Where the state gets its money",payersNav:"Who pays",madeOfNav:"Make-up",comparisonNav:"Other countries",firstNav:"First recipient",transfersNav:"After transfers",sourcesNav:"Sources",
      payersTitle:"Who pays each tax",madeOfTitle:"What the money is made of",comparisonTitle:"How other countries do it",firstTitle:"Who gets it first",transfersTitle:"Who has the money after transfers",sourcesTitle:"Sources",
      ratesLink:"Tax rates are in the Tax burden report",allFigures:"Show all figures",countriesSummary:"Which countries are compared, and for which year",methodSummary:"Method and limits",flowTitle:"Map of receipts and recipients",
      loading:"Loading data",pause:"Pause motion",resume:"Resume motion",currencyLabel:"Display currency",currencyNative:"Original currency",currencyEUR:"EUR, annual average",
      currencyNote:"EUR amounts use the ECB annual average for the same year. Tax shares stay in per cent. Amounts without a rate or a verified currency are not converted.",
      footer:"Where the state gets its money · OECD and Eurostat",country:"Country",year:"Year",
      personal_income:"Personal income tax",corporate_income:"Corporate income tax",vat:"VAT",excise:"Excise taxes",social_security:"Social contributions",property:"Property taxes",other:"Other taxes",unreported:"Not broken down",
      labour:"Wages and personal income",capital:"Company profits and property",consumption:"Purchases",baseOther:"Unallocated",
      labourDef:"Personal income tax, social contributions and payroll taxes",capitalDef:"Corporate income tax and property taxes",consumptionDef:"VAT, excises and other taxes on goods and services",otherDef:"Taxes that fit none of the three groups",
      central:"Central government",state:"Regions and federal states",local:"Local government",socialFunds:"Social security funds",unattributed:"Not attributed to these levels",
      notAvailable:"Not available",loadError:"The data could not be loaded. Try reloading the page."
    }
  };
  const TAXES = ["social_security","vat","personal_income","corporate_income","excise","property"];
  const PLURAL = new Set(["social_security","excise","property"]);
  const PEERS = ["CZE","SVK","DEU","POL","FRA","GBR","USA","DNK"];
  const TRANSFER_PEERS = ["CZE","SVK","POL","AUT","DEU","DNK","FRA","GBR"];
  const GREEN = "#a8b63f", DARK_GREEN = "#5f6a2a", INK = "#171918";
  // Neutral steps for the taxes that are not the largest one, darkest next to the green.
  const NEUTRALS = ["#4d504b","#7a7c74","#9c9d94","#b7b5aa","#cbc6b9","#ded8cb"];

  const $ = selector => document.querySelector(selector);
  const en = () => state.lang === "en";
  const tr = (cs, english) => en() ? english : cs;
  const t = key => copy[state.lang][key] ?? key;
  const finite = value => typeof value === "number" && Number.isFinite(value);
  const esc = value => String(value ?? "").replace(/[&<>'"]/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"})[char]);
  // Residuals such as -0.02 must not print as "-0.0".
  const fmt = (value, digits=1) => new Intl.NumberFormat(en() ? "en-GB" : "cs-CZ",{minimumFractionDigits:digits,maximumFractionDigits:digits}).format(Math.abs(value) < .5 * 10 ** -digits ? 0 : value);
  const pct = (value, digits=1) => finite(value) ? fmt(value,digits) + (en() ? "%" : " %") : "—";
  const countryName = code => window.PSDCountryNames?.name(code,state.lang) || state.data?.country_names?.[code] || code;
  const low = text => text[0].toLowerCase() + text.slice(1);
  const lower = key => ["vat"].includes(key) ? t(key) : t(key)[0].toLowerCase() + t(key).slice(1);
  const sourceURL = row => row.source_url || state.data.source_catalog?.[row.source_ref] || "";
  const link = (url,label) => `<a href="${esc(url)}" target="_blank" rel="noreferrer">${esc(label)}</a>`;
  const coverageFor = code => window.PSDRevenueCoverage.assess(state.data.countries[code],state.data.availability?.countries?.[code]);
  const eligibleCodes = () => Object.keys(state.data.countries).filter(code => coverageFor(code).eligible);
  const current = () => state.data.countries[state.code];

  // One plain sentence per tax for readers who meet the term here for the first time.
  const plain = key => ({
    social_security:tr("povinné platby na sociální pojištění, například na důchody a zdravotní péči","compulsory payments for social insurance, such as pensions and health care"),
    vat:tr("daň, která je součástí ceny většiny zboží a služeb","a tax included in the price of most goods and services"),
    personal_income:tr("daň ze mzdy a dalších osobních příjmů","a tax on wages and other personal income"),
    corporate_income:tr("daň ze zisku firem","a tax on company profits"),
    excise:tr("daně z vybraného zboží, například z paliv, alkoholu a tabáku","taxes on particular goods such as fuel, alcohol and tobacco"),
    property:tr("daně z nemovitostí, dědictví a převodů majetku","taxes on real estate, inheritance and transfers of property")
  })[key];
  const czechAccusative = key => ({social_security:"sociální příspěvky",vat:"DPH",personal_income:"daň z příjmů fyzických osob",corporate_income:"daň z příjmů právnických osob",excise:"spotřební daně",property:"majetkové daně"})[key];
  const LEVELS = {central:["central","S1311","#c9c3b5"],state:["state","S1312",DARK_GREEN,"#fff"],social_security:["socialFunds","S1314","#8b8d83"],local:["local","S1313",GREEN]};
  // Names readers know, where the generic level hides who is meant.
  function levelName(key,code=state.code){
    const own = {CZE:{central:["Stát","The state"],local:["Obce a kraje","Towns and regions"]},DEU:{central:["Spolková vláda","The federation"],state:["Spolkové země","The Länder"],local:["Obce","Municipalities"]},USA:{central:["Federální vláda","The federal government"],state:["Státy","The states"]},SWE:{local:["Regiony a obce","Regions and municipalities"]}}[code]?.[key];
    return own ? tr(own[0],own[1]) : t(LEVELS[key][0]);
  }
  const plural = key => key === "state" || key === "social_security" || (key === "local" && ["CZE","DEU","SWE"].includes(state.code));
  const observed = (profile,sector,category) => {const row = profile.tax_observations?.find(item => item.sector === sector && item.category === category);return row && row.value != null && Number.isFinite(Number(row.value)) ? Number(row.value) : null};

  function translateStatic(){
    state.lang = document.documentElement.lang === "en" ? "en" : "cs";
    document.querySelectorAll("[data-revenue-copy]").forEach(node => { node.textContent = t(node.dataset.revenueCopy); });
    $("#revenue-motion").textContent = t(state.playing ? "pause" : "resume");
    $("#revenue-rates-link").href = `/deep-dives/tax-burden/?code=${encodeURIComponent(state.code)}&lang=${state.lang}`;
  }

  // Taxes reported for a country, largest first, and the share the source leaves unsplit.
  function split(profile){
    const detail = profile.tax_detail || {};
    const named = TAXES.filter(key => finite(detail[key])).map(key => ({key,value:detail[key]})).sort((a,b) => b.value - a.value);
    const sum = named.reduce((total,row) => total + row.value,0);
    const complete = named.length === TAXES.length && finite(detail.other);
    const rest = complete ? Math.max(0,detail.other) : Math.max(0,100 - sum);
    // The largest tax is known only if the unsplit remainder could not hide a larger one.
    const top = named[0] && (complete || named[0].value > rest) ? named[0] : null;
    return {named,rest,complete,top,restKey:complete ? "other" : "unreported"};
  }
  // Whole blocks that always add up to 100 (largest remainder method).
  function blocks(rows){
    const total = rows.reduce((sum,row) => sum + row.value,0) || 1;
    const exact = rows.map(row => row.value / total * 100), counts = exact.map(Math.floor);
    const order = exact.map((value,index) => [value - counts[index],index]).sort((a,b) => b[0] - a[0]);
    for(let left = 100 - counts.reduce((a,b) => a + b,0), i = 0; left > 0; left--, i++) counts[order[i][1]]++;
    return counts;
  }
  function standing(read, code){
    const rows = eligibleCodes().map(id => ({code:id,value:read(state.data.countries[id])})).filter(row => finite(row.value)).sort((a,b) => b.value - a.value);
    const own = rows.find(row => row.code === code);
    return {rows,own,rank:own ? rows.filter(row => row.value > own.value).length + 1 : null,count:rows.length};
  }
  const rankPhrase = (rank,count) => rank === 1 ? tr(`, nejvyšší podíl z ${count} zemí s údaji`,`, the highest share of ${count} countries with data`) : rank === 2 ? tr(`, druhý nejvyšší podíl z ${count} zemí s údaji`,`, the second-highest share of ${count} countries with data`) : rank === 3 ? tr(`, třetí nejvyšší podíl z ${count} zemí s údaji`,`, the third-highest share of ${count} countries with data`) : "";
  function peers(list, read){
    const usable = list.filter(code => finite(state.data.countries[code] && read(state.data.countries[code])));
    if(!usable.includes(state.code) && finite(read(current()))) usable.splice(Math.min(7,usable.length),1,state.code);
    return usable.map(code => ({code,value:read(state.data.countries[code])})).sort((a,b) => b.value - a.value);
  }
  // Bars start at zero and share one scale; every value is printed, so nothing hides in a tooltip.
  function bars(rows, {max,yearOf,label}){
    const baseYear = Math.max(...eligibleCodes().map(yearOf).filter(finite));
    return `<ol class="revenue-bars" aria-label="${esc(label)}">${rows.map(row => row.gap ? `<li class="is-gap" aria-hidden="true">⋯</li>` : `<li${row.code === state.code ? ' class="is-selected" aria-current="true"' : ""}><span>${row.rank ? `<i>${row.rank}.</i>` : ""}${esc(countryName(row.code))}${yearOf(row.code) && yearOf(row.code) !== baseYear ? ` <small>${esc(yearOf(row.code))}</small>` : ""}</span><b><u style="width:${Math.max(0,row.value) / max * 100}%"></u></b><strong>${pct(row.value)}</strong></li>`).join("")}</ol>`;
  }
  function stack(rows){
    return `<div class="revenue-stack" aria-hidden="true">${rows.filter(row => row.value >= .05).map(row => `<div style="flex:${row.value} 0 0;background:${row.color};color:${row.text || INK}">${row.value >= 9 ? `<b${row.value < 14 ? ' class="is-narrow"' : ""}>${pct(row.value,0)}</b>` : ""}</div>`).join("")}</div>
      <dl class="revenue-stack-key">${rows.filter(row => row.value >= .05).map(row => `<div><dt><i style="background:${row.color}"></i>${esc(row.label)}</dt><dd><strong>${pct(row.value)}</strong>${row.note ? `<span>${esc(row.note)}</span>` : ""}</dd></div>`).join("")}</dl>`;
  }
  // The shared rail adds the table, CSV and citation. It leaves with the card on every redraw.
  function rail(card,slug,columns,rows,source){
    if(!window.PSDChart) return;
    const host = card.querySelector(".revenue-rail");
    window.PSDChart.register({el:host,slug,title:() => card.querySelector("h3")?.textContent || slug,accessor:{columns,rows:() => rows},exports:["csv"],embeddable:false,source});
  }
  const taxSource = () => ({name:"OECD Global Revenue Statistics",table:"DF_RSGLOBAL 2.1",url:sourceURL(current().tax_total_source || {}) || window.PSDRevenueFlow.references.oecd[1],
    definition:tr("Podíl na celkových daňových příjmech včetně povinných sociálních příspěvků","Share of total tax revenue, including compulsory social contributions"),
    excludes:tr("Poplatky, prodeje, dividendy a dotace","Fees, sales, dividends and grants")});
  const methodLink = () => `<a href="#revenue-method">${tr("Metodika a omezení","Method and limits")}</a>`;
  function taxSourceLine(profile){
    const total = profile.tax_total_source, amount = total && Number(total.value) / 1e9;
    return `<p class="revenue-source">${tr("Zdroj","Source")}: ${link(taxSource().url,"OECD Global Revenue Statistics")}, ${profile.latest_year}. ${tr("Povinné sociální příspěvky se počítají mezi daně. Poplatky, prodeje a dotace zahrnuty nejsou.","Compulsory social contributions count as taxes. Fees, sales and grants are left out.")}${Number.isFinite(amount) ? ` ${tr(`Celkem ${fmt(amount)} mld. ${total.currency === "CZK" ? "Kč" : total.currency} v běžných cenách.`,`Total: ${total.currency} ${fmt(amount)}bn in current prices.`)}` : ""} ${methodLink()}</p>`;
  }

  function renderSplit(profile){
    const {named,rest,complete,top,restKey} = split(profile), card = $("#revenue-split-card"), name = countryName(state.code);
    const lead = top || named[0];
    const rows = [...named,...(rest >= .05 ? [{key:restKey,value:rest}] : [])];
    const counts = blocks(rows);
    let neutral = 0;
    rows.forEach((row,index) => { row.count = counts[index]; row.color = row === lead ? GREEN : row.key === "unreported" ? "repeating-linear-gradient(135deg,#d2ccc1 0 3px,#f3eee3 3px 6px)" : NEUTRALS[Math.min(neutral++,NEUTRALS.length - 1)]; });
    const place = standing(p => p.tax_detail?.[lead.key],state.code);
    const verb = PLURAL.has(lead.key) ? tr("přinášejí","bring in") : tr("přináší","brings in");
    const title = top ? `${name}: ${lower(lead.key)} ${verb} ${pct(lead.value,0)} ${tr("daňových příjmů","of tax revenue")}${rankPhrase(place.rank,place.count)}`
      : `${name}: ${tr(`OECD za rok ${profile.latest_year} neuvádí úplné rozdělení daní`,`the OECD gives no complete tax breakdown for ${profile.latest_year}`)}`;
    // Cells are listed from the top row down, so the largest tax fills the square from the bottom.
    const cells = rows.flatMap(row => Array(row.count).fill(row)), order = [];
    for(let line = 9; line >= 0; line--) order.push(...cells.slice(line * 10,line * 10 + 10));
    const compared = peers(PEERS,p => p.tax_detail?.[lead.key]);
    const label = tr("100 daňových příjmů podle druhu daně","100 units of tax revenue by type of tax");
    const rounded = fmt(lead.value,0);
    const opening = `${tr(`Z každé stovky vybrané na daních připadá ${rounded} na ${czechAccusative(lead.key)}`,`Of every 100 collected in taxes, ${rounded} ${rounded === "1" ? "comes" : "come"} from ${lower(lead.key)}`)}: ${plain(lead.key)}. ${tr("Podíl ukazuje složení daní, ne jejich výši.","The share shows how taxes are made up, not how high they are.")}`;
    card.innerHTML = `<h3>${esc(title)}</h3><p class="revenue-lead">${esc(opening)}</p><div class="revenue-split">
      <figure><div class="revenue-square" role="img" aria-label="${esc(label + ": " + rows.map(row => `${t(row.key)} ${pct(row.value)}`).join(", "))}">${order.map(row => `<i style="background:${row.color}"></i>`).join("")}</div>
        <figcaption>${tr("1 čtvereček = 1 % daňových příjmů","1 block = 1% of tax revenue")}</figcaption></figure>
      <ul class="revenue-split-key">${rows.slice().reverse().map(row => `<li${row === lead ? ' class="is-lead"' : ""}><i style="background:${row.color}"></i><span>${esc(t(row.key))}</span><strong>${pct(row.value)}</strong></li>`).join("")}</ul>
      <div class="revenue-split-peers"><h4>${esc(t(lead.key))}, ${tr("% daňových příjmů","% of tax revenue")}</h4>${bars(compared,{max:Math.max(...compared.map(row => row.value)),yearOf:code => state.data.countries[code].latest_year,label:t(lead.key)})}</div></div>
      ${taxSourceLine(profile)}<div class="revenue-rail"></div>`;
    rail(card,"revenue-tax-split",[{key:"tax",label:tr("Daň","Tax")},{key:"share",label:tr("% daňových příjmů","% of tax revenue"),numeric:true},{key:"year",label:t("year")}],rows.map(row => ({tax:t(row.key),share:Number(row.value.toFixed(2)),year:profile.latest_year})),taxSource());
  }

  // Who hands the tax over and whose money it is hold for most countries; the last column is
  // each country's own published attribution.
  const CATEGORY = {social_security:"2000",vat:"5111",personal_income:"1100",corporate_income:"1200",excise:"5121",property:"4000"};
  const payers = () => ({
    social_security:[tr("Zaměstnavatelé, i za zaměstnance, a živnostníci","Employers, also for their employees, and the self-employed"),tr("Zaměstnanci a zaměstnavatelé. Část zaměstnavatele může snižovat mzdy.","Employees and employers. The employer's part can also mean lower wages.") + `<sup>1</sup>`],
    vat:[tr("Prodejci","Sellers"),tr("Zákazníci, je v ceně nákupu.","Customers, as part of the price.")],
    personal_income:[tr("Zaměstnavatelé srážkou ze mzdy, ostatní v přiznání","Employers, by deducting it from wages; others through a tax return"),tr("Lidé, kteří příjem mají.","The people who earn the income.")],
    corporate_income:[tr("Firmy","Companies"),tr("Vlastníci firem, zčásti i zaměstnanci a zákazníci. V jakém poměru, je sporné.","Company owners, partly also employees and customers. The split is disputed.") + `<sup>2</sup>`],
    excise:[tr("Výrobci a dovozci","Producers and importers"),tr("Kupující paliv, alkoholu, tabáku a podobného zboží.","Buyers of fuel, alcohol, tobacco and similar goods.")],
    property:[tr("Vlastníci, dědicové a kupující","Owners, heirs and buyers"),tr("Vlastníci. Část se může promítnout do nájmů.","Owners. Part of it can be passed on in rents.")]
  });
  function firstLevels(profile,key){
    const total = observed(profile,"S13",CATEGORY[key]);
    if(!total) return [];
    return Object.keys(LEVELS).map(level => ({level,value:observed(profile,LEVELS[level][1],CATEGORY[key])})).filter(row => row.value !== null).map(row => ({...row,value:row.value / total * 100})).filter(row => Math.abs(row.value) >= .5).sort((a,b) => b.value - a.value);
  }
  function renderPayers(profile){
    const card = $("#revenue-payers-card"), {named,rest,restKey} = split(profile), text = payers(), czech = state.code === "CZE";
    const own = czech ? {social_security:tr("Sociální pojištění státní rozpočet, zdravotní pojistné zdravotní pojišťovny","Social insurance: the state budget. Health contributions: health insurers"),vat:tr("Stát 64 %, obce 26 %, kraje 10 %","The state 64%, towns 26%, regions 10%"),personal_income:tr("Stát, část obce a kraje","The state; part goes to towns and regions"),corporate_income:tr("Stát, část obce a kraje","The state; part goes to towns and regions"),property:tr("Obce","Towns")} : {};
    const rows = named.filter(row => row.value >= .05).map(row => {
      const levels = firstLevels(profile,row.key), first = own[row.key] || (levels.length ? levels.map((item,index) => `${index ? low(levelName(item.level)) : levelName(item.level)}${levels.length > 1 ? ` ${pct(item.value,0)}` : ""}`).join(", ") : t("notAvailable"));
      return {key:row.key,value:row.value,first,remits:text[row.key][0],bears:text[row.key][1],negative:levels.some(item => item.value < 0)};
    });
    const heads = [tr("Daň a její podíl","Tax and its share"),tr("Kdo ji odvádí","Who hands it over"),tr("Kdo ji nakonec zaplatí","Who bears the cost"),tr("Kdo ji dostane jako první","Who receives it first")];
    const top = named[0];
    const title = {social_security:tr("Sociální příspěvky odvádějí zaměstnavatelé, zčásti ze mzdy zaměstnanců","Employers hand over social contributions, partly out of their employees' wages"),vat:tr("DPH odvádějí prodejci, zaplatí ji zákazníci v ceně","Sellers hand over VAT, customers pay it in the price"),personal_income:tr("Daň ze mzdy odvádí zaměstnavatel, platí ji zaměstnanec","Employers hand over the tax on wages, employees pay it"),corporate_income:tr("Daň ze zisku odvádějí firmy, nakonec ji nesou lidé","Companies hand over profit tax, people bear it in the end"),excise:tr("Spotřební daně odvádějí výrobci a dovozci, zaplatí je kupující","Producers and importers hand over excise taxes, buyers pay them"),property:tr("Majetkové daně platí hlavně vlastníci","Property taxes are paid mostly by owners")}[top.key];
    card.innerHTML = `<h3>${esc(title)}</h3><table class="revenue-payers"><thead><tr>${heads.map(head => `<th scope="col">${esc(head)}</th>`).join("")}</tr></thead><tbody>${rows.map(row => `<tr><th scope="row">${esc(t(row.key))} <strong>${pct(row.value)}</strong></th><td data-label="${esc(heads[1])}"><span>${esc(row.remits)}</span></td><td data-label="${esc(heads[2])}"><span>${row.bears}</span></td><td data-label="${esc(heads[3])}"><span>${esc(row.first)}</span></td></tr>`).join("")}</tbody></table>
      ${rest >= .05 ? `<p class="revenue-source">${esc(t(restKey))}: ${pct(rest)}.${restKey === "other" ? ` ${tr("Patří sem například cla, obecné daně z prodeje a daně z mezd mimo sociální pojištění.","These include, for example, customs duties, general sales taxes and payroll taxes outside social insurance.")}` : ""}</p>` : ""}
      <p class="revenue-source">${czech ? tr("Podíly: OECD, ROK. Příjemci DPH, pojistného a daně z nemovitostí: české rozpočty, 2023. Spotřební daně: OECD.","Shares: OECD, ROK. Recipients of VAT, contributions and property tax: Czech budgets, 2023. Excise taxes: OECD.").replace("ROK",profile.latest_year) : `${tr("Zdroj podílů a příjemců","Source of shares and recipients")}: ${link(taxSource().url,"OECD Global Revenue Statistics")}, ${profile.latest_year}.`} ${tr("První dva sloupce popisují obvyklé uspořádání, v jednotlivých zemích se může lišit.","The first two columns describe the usual arrangement, which can differ between countries.")}${rows.some(row => row.negative) ? ` ${tr("Záporný podíl je tak, jak ho uvádí OECD.","A negative share is as published by the OECD.")}` : ""}
      ${tr("Studie o tom, kdo daň nakonec nese","Studies of who bears the tax in the end")}: <sup>1</sup> ${link("https://link.springer.com/article/10.1007/s13209-012-0091-x",tr("sociální příspěvky, metaanalýza","social contributions, meta-analysis"))}, <sup>2</sup> ${link("https://www.nber.org/books-and-chapters/tax-policy-and-economy-volume-20/who-bears-corporate-tax-review-what-we-know",tr("daň ze zisku, přehled NBER","corporate tax, NBER review"))}.</p><div class="revenue-rail"></div>`;
    const strip = html => html.replace(/<sup>.*?<\/sup>/g,"");
    rail(card,"revenue-tax-payers",[{key:"tax",label:tr("Daň","Tax")},{key:"share",label:tr("% daňových příjmů","% of tax revenue"),numeric:true},{key:"remits",label:heads[1]},{key:"bears",label:heads[2]},{key:"first",label:heads[3]}],rows.map(row => ({tax:t(row.key),share:Number(row.value.toFixed(2)),remits:row.remits,bears:strip(row.bears),first:row.first})),taxSource());
  }

  function renderBase(profile){
    const base = profile.economic_base_proxy || {}, card = $("#revenue-base-card"), name = countryName(state.code);
    const keys = ["labour","consumption","capital"];
    if(!keys.every(key => finite(base[key]))){
      card.innerHTML = `<h3>${esc(name)}: ${tr("daně nelze rozdělit podle toho, z čeho se platí","taxes cannot be grouped by what they are paid on")}</h3><p>${tr("OECD pro tuto zemi neuvádí všechny druhy daní.","The OECD does not report every type of tax for this country.")}</p>`;
      return;
    }
    const top = keys.slice().sort((a,b) => base[b] - base[a])[0];
    const phrase = {labour:tr("daní se platí ze mzdy a osobních příjmů","of taxes are paid on wages and personal income"),consumption:tr("daní se platí při nákupech","of taxes are paid on purchases"),capital:tr("daní se platí ze zisků firem a z majetku","of taxes are paid on company profits and property")}[top];
    const style = {labour:[GREEN],consumption:["#c9c3b5"],capital:[DARK_GREEN,"#fff"]};
    const rows = keys.map(key => ({label:t(key),value:base[key],note:t(key + "Def"),color:style[key][0],text:style[key][1]}));
    if(finite(base.other)) rows.push({label:t("baseOther"),value:base.other,note:t("otherDef"),color:"#ece7dd"});
    card.innerHTML = `<h3>${esc(name)}: ${pct(base[top],0)} ${phrase}</h3>${stack(rows)}<p class="revenue-source">${tr("Výpočet","Calculation")}: ${link(taxSource().url,"OECD Global Revenue Statistics")}, ${profile.latest_year}. ${tr("Seskupení je naše, OECD je takto oficiálně nečlení. Daň z příjmů fyzických osob se platí i z podnikání, důchodů a výnosů z majetku, OECD tyto části neodděluje.","The grouping is ours, not an official OECD classification. Personal income tax also falls on self-employment, pensions and investment income, which these figures do not separate.")}</p>`;
  }

  async function renderHistory(profile){
    const card = $("#revenue-history-card"), code = state.code, lang = state.lang, series = profile.tax_detail_timeline || [];
    const keys = TAXES.filter(key => series.filter(row => finite(row.shares[key])).length > 1);
    if(!keys.length){card.innerHTML = `<h3>${tr("Daňový mix v čase","The tax mix over time")}</h3><p>${t("notAvailable")}</p>`;return}
    const first = series[0], last = series.at(-1);
    const moves = keys.filter(key => finite(first.shares[key]) && finite(last.shares[key])).map(key => ({key,from:first.shares[key],to:last.shares[key]})).sort((a,b) => Math.abs(b.to - b.from) - Math.abs(a.to - a.from));
    const move = moves[0];
    // Four lines at most; the table under the chart keeps the remaining taxes.
    const shown = keys.slice().sort((a,b) => (last.shares[b] ?? -1) - (last.shares[a] ?? -1)).slice(0,4);
    if(move && !shown.includes(move.key)) shown[3] = move.key;
    const colors = [GREEN,INK,"#8b8d83",DARK_GREEN];
    const title = move ? `${t(move.key)}: ${pct(move.from)} ${tr("daňových příjmů v roce","of tax revenue in")} ${first.year}, ${pct(move.to)} ${tr("v roce","in")} ${last.year}${moves.length === TAXES.length ? tr(", největší změna mixu",", the largest change in the mix") : ""}` : tr(`Daňový mix od roku ${first.year}`,`The tax mix since ${first.year}`);
    const all = [...TAXES,"other"], columns = [{key:"year",label:t("year")},...all.map(key => ({key,label:t(key),numeric:true}))];
    const rows = series.map(row => ({year:row.year,label:row.year,...Object.fromEntries(all.map(key => [key,finite(row.shares[key]) ? Number(row.shares[key].toFixed(2)) : null]))}));
    const hidden = keys.filter(key => !shown.includes(key));
    card.innerHTML = `<h3>${esc(title)}</h3><div class="revenue-line"></div><p class="revenue-source">${tr("Zdroj","Source")}: ${link(taxSource().url,"OECD Global Revenue Statistics")}, ${first.year}–${last.year}. ${tr("Podíly dávají dohromady vždy 100 %. Klesne-li podíl jedné daně, neznamená to, že se jí vybralo méně.","The shares always add up to 100%. A falling share does not mean that less was collected.")}${hidden.length ? ` ${tr("V tabulce navíc","The table adds")}: ${esc(hidden.map(lower).join(", "))}.` : ""}</p><div class="revenue-rail"></div>`;
    rail(card,"revenue-tax-mix-history",columns,rows,taxSource());
    const host = card.querySelector(".revenue-line");
    try{
      const plot = await window.PSDPlotReady;
      if(code !== state.code || lang !== state.lang || !host.isConnected) return;
      plot.render(host,{type:"line",rows,contextRows:rows,title,locale:en() ? "en-GB" : "cs-CZ",unit:tr("% daňových příjmů","% of tax revenue"),height:host.clientWidth < 600 ? 300 : 340,endLabels:true,animate:false,format:value => pct(value),axisFormat:value => fmt(value,0),fields:shown.map((key,index) => ({key,label:({personal_income:tr("Daň z příjmů osob",t(key)),corporate_income:tr("Daň z příjmů firem",t(key))})[key] || t(key),color:colors[index]}))});
    }catch(error){console.error("Revenue history",error);host.textContent = t("loadError")}
  }

  function yearSentence(){
    const years = eligibleCodes().map(code => state.data.countries[code].latest_year), latest = Math.max(...years), older = years.filter(year => year !== latest).length;
    return tr(`Podíl na daňových příjmech za rok ${latest}.`,`Share of tax revenue in ${latest}.`) + (older ? ` ${tr(`Starší údaj (počet zemí: ${older}) má rok uvedený u názvu.`,`${older} countries have an older latest year, shown next to the name.`)}` : "");
  }
  function renderRanking(){
    const tax = state.tax, card = $("#revenue-ranking-card"), place = standing(profile => profile.tax_detail?.[tax],state.code), name = countryName(state.code);
    $("#revenue-tax-picker").setAttribute("aria-label",tr("Vyberte daň","Pick a tax"));
    $("#revenue-tax-picker").innerHTML = TAXES.map(key => `<button type="button" data-revenue-tax="${key}" aria-pressed="${key === tax}">${esc(t(key))}</button>`).join("");
    const ranked = place.rows.map((row,index) => ({...row,rank:place.rows.findIndex(other => other.value === row.value) + 1,index}));
    const shown = ranked.slice(0,10), own = ranked.find(row => row.code === state.code);
    if(own && own.index >= 10){if(own.index > 10)shown.push({gap:true});shown.push(own)}
    const ordinal = value => {const tail = value % 100;return value + (tail > 10 && tail < 14 ? "th" : ({1:"st",2:"nd",3:"rd"})[value % 10] || "th")};
    const title = own ? `${t(tax)}: ${name}, ${tr(`${own.rank}. místo z ${place.count} zemí`,`${ordinal(own.rank)} of ${place.count} countries`)}` : `${t(tax)}: ${tr("údaj není dostupný, ","no figure available, ")}${name}`;
    card.innerHTML = `<h3>${esc(title)}</h3>${bars(shown,{max:place.rows[0].value,yearOf:code => state.data.countries[code].latest_year,label:t(tax)})}<p class="revenue-source">${tr("Zdroj","Source")}: ${link(taxSource().url,"OECD Global Revenue Statistics")}. ${yearSentence()}${tax === "social_security" ? ` ${tr("Nízký podíl neznamená slabé sociální pojištění: země bez příspěvků je platí z ostatních daní.","A low share does not mean weak social insurance: countries without contributions pay for it from other taxes.")}` : ""}</p><div class="revenue-rail"></div>`;
    rail(card,"revenue-tax-ranking",[{key:"rank",label:tr("Pořadí","Rank"),numeric:true},{key:"country",label:t("country")},{key:"share",label:t(tax) + ", %",numeric:true},{key:"year",label:t("year")}],ranked.map(row => ({rank:row.rank,country:countryName(row.code),share:Number(row.value.toFixed(2)),year:state.data.countries[row.code].latest_year})),taxSource());
    renderTable();
    renderCountries();
  }
  // Who is in the comparison, for which year, and who is left out.
  function renderCountries(){
    const codes = eligibleCodes(), all = Object.values(state.data.availability?.countries || {}), years = {}, names = list => list.map(code => countryName(code)).sort((a,b) => a.localeCompare(b,state.lang)).join(", ");
    codes.forEach(code => (years[state.data.countries[code].latest_year] ||= []).push(code));
    const partial = codes.filter(code => !split(state.data.countries[code]).complete), excluded = all.filter(row => !row.eligible).length;
    const transfers = standing(item => item.municipal_transfers?.local_revenue_from_transfers_pct,state.code).count, after = codes.filter(code => afterTransfers(state.data.countries[code])).length;
    $("#revenue-countries").innerHTML = [
      tr(`Porovnáváme ${codes.length} zemí. Dalších ${excluded} prověřených zemí chybí, protože jejich údaje jsou příliš staré, neúplné nebo neobsahují převody. Nejde tedy o pořadí celého světa.`,`${codes.length} countries are compared. Another ${excluded} were checked and left out because their figures are too old, incomplete or lack transfers, so this is not a world ranking.`),
      ...Object.keys(years).sort((a,b) => b - a).map(year => `${year}: ${tr(`${years[year].length} zemí`,`${years[year].length} countries`)}. ${names(years[year])}.`),
      partial.length ? `${tr("Bez úplného rozdělení daní","No complete tax breakdown")}: ${names(partial)}. ${tr("V pořadí jsou jen u daní, které vykazují.","They are ranked only for the taxes they report.")}` : "",
      tr(`Pravidla výběru: daňová data za rok 2020 nebo novější, druhy daní pokrývají 90 až 100,5 % celku, úrovně vlády 95 až 100,5 % a údaj o převodech není starší než pět let.`,`Selection rules: tax data for 2020 or later, types of tax covering 90 to 100.5% of the total, levels of government covering 95 to 100.5%, and transfer data no more than five years old.`),
      tr(`Údaje o převodech mají méně zemí: podíl převodů na příjmech místní samosprávy ${transfers}, úplné platby mezi úrovněmi vlády ${after}.`,`Fewer countries have transfer data: ${transfers} report transfers as a share of local government revenue, ${after} report all payments between levels of government.`)
    ].filter(Boolean).map(line => `<p>${esc(line)}</p>`).join("");
  }
  function renderTable(){
    const codes = eligibleCodes(), read = code => state.data.countries[code].tax_detail?.[state.tax];
    const max = Math.max(...codes.flatMap(code => TAXES.map(key => state.data.countries[code].tax_detail?.[key]).filter(finite)));
    codes.sort((a,b) => (finite(read(b)) ? read(b) : -1) - (finite(read(a)) ? read(a) : -1) || countryName(a).localeCompare(countryName(b),state.lang));
    $("#revenue-table-key").textContent = tr(`Podíl na daňových příjmech v %, seřazeno podle: ${lower(state.tax)}. Všechny pruhy mají stejné měřítko.`,`Share of tax revenue in %, sorted by ${lower(state.tax)}. All bars use the same scale.`);
    $("#revenue-comparison-head").innerHTML = [t("country"),t("year")].map(label => `<th scope="col">${esc(label)}</th>`).join("") + TAXES.map(key => `<th scope="col"${key === state.tax ? ' aria-sort="descending"' : ""}>${esc(t(key))}</th>`).join("");
    $("#revenue-comparison-body").innerHTML = codes.map(code => {
      const profile = state.data.countries[code];
      return `<tr${code === state.code ? ' class="selected" aria-current="true"' : ""}><th scope="row">${esc(countryName(code))}</th><td>${profile.latest_year}</td>${TAXES.map(key => {const value = profile.tax_detail?.[key];return finite(value) ? `<td class="revenue-share" data-share="${value.toFixed(2)}" style="--share:${(value / max * 100).toFixed(2)}%"><span>${pct(value)}</span></td>` : `<td class="revenue-share"><span>—</span></td>`}).join("")}</tr>`;
    }).join("");
  }

  function renderFirst(profile){
    const card = $("#revenue-first-card"), name = countryName(state.code), refs = window.PSDRevenueFlow.references;
    if(state.code === "CZE"){
      const vat = window.PSDRevenueFlow.build({code:"CZE",profile,lang:state.lang,source:"vat"}), part = id => vat.recipients.find(row => row.id === id);
      const bn = amount => tr(`${fmt(Number(amount))} mld. Kč`,`CZK ${fmt(Number(amount))}bn`);
      const rows = [["central",tr("Stát","State"),"#c9c3b5"],["municipal",tr("Obce","Towns"),GREEN],["regions",tr("Kraje","Regions"),DARK_GREEN,"#fff"]].map(([id,label,color,text]) => ({label,color,text,value:part(id).share,note:bn(part(id).amount)}));
      card.innerHTML = `<h3>${tr("Obce dostanou čtvrtinu DPH hned po výběru","Towns get a quarter of VAT as soon as it is collected")}</h3><p class="revenue-lead">${tr("První příjemce je rozpočet, do kterého daň přijde, než si vlády peníze přerozdělí mezi sebou.","The first recipient is the budget a tax goes into, before governments pass money on to each other.")}</p>${stack(rows)}
        <p class="revenue-source">${tr("Zdroj, rok 2023","Source, 2023")}: ${link(refs.vat[1],tr("Finanční správa, výroční zpráva, graf 1","Financial Administration, annual report, graph 1"))}. ${tr("Celkem 567,2 mld. Kč. Rozdělení ze zákona, ještě před dotacemi.","CZK 567.2bn in total. The split set by law, before any grants.")}</p>`;
      return;
    }
    const levels = profile.government_levels || {};
    const rows = Object.keys(LEVELS).filter(key => finite(levels[key])).map(key => ({key,label:levelName(key),value:levels[key],color:LEVELS[key][2],text:LEVELS[key][3]}));
    if(!rows.length){card.innerHTML = `<h3>${esc(name)}: ${tr("údaj není dostupný","no figure available")}</h3>`;return}
    const rest = 100 - rows.reduce((sum,row) => sum + row.value,0);
    const top = rows.slice().sort((a,b) => b.value - a.value)[0], local = rows.find(row => row.key === "local");
    const title = `${name}: ${low(levelName(top.key))} ${plural(top.key) ? tr("dostávají","receive") : tr("dostává","receives")} ${tr("jako první","")} ${pct(top.value,0)} ${tr("daní","of taxes first")}${local && local !== top ? `, ${low(levelName("local"))} ${pct(local.value,0)}` : ""}`.replace(/  +/g," ");
    if(rest >= .05) rows.push({key:"rest",label:t("unattributed"),value:rest,color:"#ece7dd"});
    // Germany is the only other country with its own published split of one tax.
    const german = state.code === "DEU" ? window.PSDRevenueFlow.build({code:"DEU",profile,lang:state.lang,cashExample:true}) : null;
    card.innerHTML = `<h3>${esc(title)}</h3><p class="revenue-lead">${tr("První příjemce je rozpočet, do kterého daň přijde, než si vlády peníze přerozdělí mezi sebou.","The first recipient is the budget a tax goes into, before governments pass money on to each other.")}</p>${stack(rows)}<p class="revenue-source">${tr("Zdroj","Source")}: ${link(taxSource().url,"OECD Global Revenue Statistics")}, ${profile.latest_year}. ${tr("Úroveň vlády, které OECD daň přiřazuje před dalšími převody.","The level of government to which the OECD attributes each tax, before later transfers.")}</p>
      ${german ? `<h4>${tr("DPH v Německu, 2023","VAT in Germany, 2023")}</h4>${stack(german.recipients.map(row => ({label:row.label,value:row.share,color:LEVELS[row.id][2],text:LEVELS[row.id][3]})))}<p class="revenue-source">${tr("Zdroj","Source")}: ${link(refs.germany[1],tr("německé ministerstvo financí, předběžné výsledky 2023","German finance ministry, provisional 2023 results"))}.</p>` : ""}`;
  }

  // Taxes by level before and after payments between levels: OECD attribution plus Eurostat
  // current and capital transfers (D7, D9) of the same year. Only with every payment reported.
  function afterTransfers(profile){
    const levels = Object.keys(LEVELS).filter(key => finite(profile.government_levels?.[key])), total = observed(profile,"S13","TOTALTAX"), net = Object.fromEntries(levels.map(key => [key,0]));
    if(!total || levels.length < 2 || !levels.includes("local")) return null;
    for(const from of levels) for(const to of levels) if(from !== to) for(const kind of ["D7","D9"]){
      const row = (profile.transfer_evidence || []).find(item => item.layer === "esa_transfers" && item.year === profile.latest_year && item.sector === LEVELS[from][1] && item.category === `${kind}PAY_${LEVELS[to][1]}`);
      if(!row || row.value == null || !Number.isFinite(Number(row.value))) return null;
      net[from] -= Number(row.value);net[to] += Number(row.value);
    }
    return levels.map(key => ({key,first:profile.government_levels[key],after:profile.government_levels[key] + net[key] / total * 100}));
  }
  function renderAfter(profile){
    const card = $("#revenue-after-card"), rows = afterTransfers(profile), name = countryName(state.code);
    card.hidden = !rows;
    if(!rows){card.innerHTML = "";return}
    const local = rows.find(row => row.key === "local"), draw = field => stack(rows.map(row => ({label:levelName(row.key),value:row[field],color:LEVELS[row.key][2],text:LEVELS[row.key][3]})));
    const url = sourceURL(profile.transfer_evidence.find(row => row.layer === "esa_transfers")), localTax = observed(profile,"S1313","TOTALTAX");
    const note = state.code === "CZE" ? `<p class="revenue-note">${tr(`Proč je tu na začátku jen ${pct(local.first,0)}, když obce dostávají čtvrtinu DPH: OECD připisuje celou českou DPH státu a obcím a krajům jen ${fmt(localTax / 1e9)} mld. Kč daní (2024). V českých rozpočtech je podíl na DPH daňovým příjmem obcí, jen on činil 146,6 mld. Kč (2023). Podobně OECD řadí všechny sociální příspěvky k fondům, české sociální pojištění přitom jde do státního rozpočtu.`,`Why this starts at only ${pct(local.first,0)} when towns get a quarter of VAT: the OECD assigns all Czech VAT to the state and only CZK ${fmt(localTax / 1e9)}bn of taxes to towns and regions (2024). Czech budgets count the VAT share as the towns' own tax revenue, and that share alone was CZK 146.6bn (2023). In the same way, the OECD places all social contributions in social security funds, while Czech social insurance goes into the state budget.`)}</p>` : "";
    const title = tr(`${name}: podíl na daních, ${low(levelName("local"))} nejdřív ${pct(local.first,0)}, po převodech ${pct(local.after,0)}`,`${name}: ${low(levelName("local"))} first ${plural("local") ? "receive" : "receives"} ${pct(local.first,0)} of taxes, and ${plural("local") ? "have" : "has"} ${pct(local.after,0)} after transfers`);
    card.innerHTML = `<h3>${esc(title)}</h3><p class="revenue-lead">${tr("Vlády si vybrané peníze dál posílají. Horní pruh ukazuje, komu daně připadnou jako prvnímu, dolní, kolik má každá úroveň po těchto platbách.","Governments pass on the money they collect. The upper bar shows who receives the taxes first, the lower one how much each level has after those payments.")}</p>
      <h4>${tr("První příjemce, % všech daní","First recipient, % of all taxes")}</h4>${draw("first")}<h4>${tr("Po převodech mezi úrovněmi vlády, % všech daní","After transfers between levels of government, % of all taxes")}</h4>${draw("after")}${note}
      <p class="revenue-source">${tr("Výpočet","Calculation")}, ${profile.latest_year}: ${tr("daně podle","taxes from")} ${link(taxSource().url,"OECD Global Revenue Statistics")} ${tr("plus přijaté a minus zaplacené běžné a kapitálové převody podle","plus current and capital transfers received, minus those paid, from")} ${link(url,"Eurostat, gov_10a_main")}. ${tr("Akruální účty. Poplatky, fondy EU ani půjčky zahrnuty nejsou, nejde tedy o celé rozpočty.","Accrual accounts. Fees, EU funds and borrowing are left out, so these are not whole budgets.")}${100 - rows.reduce((sum,row) => sum + row.first,0) >= .05 ? ` ${tr("Zbytek do 100 % OECD těmto úrovním nepřiřazuje.","The OECD does not attribute the remainder to 100% to these levels.")}` : ""}</p><div class="revenue-rail"></div>`;
    rail(card,"revenue-after-transfers",[{key:"level",label:tr("Úroveň vlády","Level of government")},{key:"first",label:tr("První příjemce, % daní","First recipient, % of taxes"),numeric:true},{key:"after",label:tr("Po převodech, % daní","After transfers, % of taxes"),numeric:true},{key:"year",label:t("year")}],rows.map(row => ({level:levelName(row.key),first:Number(row.first.toFixed(2)),after:Number(row.after.toFixed(2)),year:profile.latest_year})),{name:"OECD Global Revenue Statistics; Eurostat gov_10a_main",url,definition:tr("Daně podle úrovně vlády před převody a po nich","Taxes by level of government before and after transfers"),excludes:tr("Poplatky, fondy EU, půjčky","Fees, EU funds, borrowing")});
  }

  function renderTransfers(profile){
    const card = $("#revenue-transfer-card"), name = countryName(state.code), read = item => item.municipal_transfers?.local_revenue_from_transfers_pct;
    const place = standing(read,state.code), rows = peers(TRANSFER_PEERS,read), value = read(profile);
    const reference = Object.values(state.data.source_catalog || {}).find(url => /table17_intergov/.test(url)) || state.data.sources.find(source => /table17_intergov/.test(source.url))?.url;
    const source = {name:tr("OECD, databáze fiskální decentralizace, tabulka 17","OECD Fiscal Decentralisation Database, table 17"),table:"table17_intergov_rev-tot_rev",url:reference};
    const title = finite(value) ? `${name}: ${tr("převody tvoří","transfers make up")} ${pct(value,0)} ${tr("příjmů místní samosprávy","of local government revenue")}${rankPhrase(place.rank,place.count)}` : `${name}: ${tr("OECD podíl převodů neuvádí","the OECD publishes no transfer share")}`;
    const year = code => state.data.countries[code].municipal_transfers?.year;
    // Czech budgets and the OECD define a town's own tax revenue differently; state both figures.
    const note = state.code === "CZE" ? `<p class="revenue-note">${tr("České rozpočty ukazují mnohem méně převodů: u obcí 90,1 z 493,1 mld. Kč v roce 2023, tedy 18 %. Podíl obcí na státem vybíraných daních totiž počítají mezi vlastní příjmy a kraje vykazují zvlášť.","Czech budgets show far fewer transfers: CZK 90.1bn of the towns' 493.1bn in 2023, or 18%. They count the towns' share of taxes collected by the state as own revenue, and report regions separately.")} ${link(window.PSDRevenueFlow.references.local[1],tr("Ministerstvo financí, 2023","Ministry of Finance, 2023"))}</p>` : !finite(value) ? `<p>${tr("Víme proto, kdo daně dostane jako první, ale ne, kdo má peníze po převodech.","We therefore know who receives the taxes first, but not who has the money after transfers.")}</p>` : !afterTransfers(profile) ? `<p>${tr("Všechny platby mezi úrovněmi vlády pro tuto zemi v datech nejsou, rozdělení daní po převodech proto nepočítáme.","The data does not report every payment between levels of government for this country, so the split of taxes after transfers is not calculated.")}</p>` : "";
    card.innerHTML = `<h3>${esc(title)}</h3>${bars(rows,{max:100,yearOf:code => year(code),label:tr("Převody jako podíl příjmů místní samosprávy","Transfers as a share of local government revenue")})}${note}
      <p class="revenue-source">${tr("Zdroj","Source")}: ${reference ? link(reference,source.name) : esc(source.name)}${finite(value) ? `, ${year(state.code)}` : ""}. ${tr("Převody od jiných úrovní vlády v % všech příjmů místní samosprávy, včetně poplatků a prodejů. Je to jiný základ než podíl na daních výše.","Transfers from other levels of government as % of all local government revenue, including fees and sales. This is a different base from the share of taxes above.")}</p><div class="revenue-rail"></div>`;
    rail(card,"revenue-local-transfers",[{key:"country",label:t("country")},{key:"share",label:tr("Převody, % příjmů","Transfers, % of revenue"),numeric:true},{key:"year",label:t("year")}],place.rows.map(row => ({country:countryName(row.code),share:Number(row.value.toFixed(2)),year:year(row.code)})),source);
  }

  async function renderFlow(){
    // A closed panel has no width to draw into; opening it draws the map.
    if(!state.data || !$("#revenue-method").open) return;
    const code = state.code, profile = current(), PSDPlot = await window.PSDPlotReady;
    if(code !== state.code) return;
    const model = window.PSDRevenueFlow.build({code,profile,lang:state.lang,source:state.source,recipient:state.recipient,cashExample:state.cashExample,currency:state.currency,fx:state.data.fx}), host = $("#hundred-flow");
    state.flow = PSDPlot.render(host,{...model,type:"funding-flow",locale:en() ? "en-GB" : "cs-CZ",playing:state.playing,
      tableColumns:[["kind",tr("Typ","Type")],["label",tr("Položka","Item")],["amount",tr("Hodnota","Amount")],["unit",tr("Jednotka","Unit")],["year",t("year")],["source",tr("Zdroj","Source")]].map(([key,label]) => ({key,label})),
      onSelect(kind,key){state.source = kind === "source" ? (state.source === key ? null : key) : null;state.recipient = kind === "recipient" ? (state.recipient === key ? null : key) : null;redrawFlow()},
      onClear(){state.cashExample = false;state.source = null;state.recipient = null;redrawFlow()}});
    const category = {personal_income:"1100",corporate_income:"1200",vat:"5111",excise:"5121",social_security:"2000",property:"4000"}[state.source];
    const observation = code !== "CZE" && !state.cashExample && category ? profile.tax_observations?.find(row => row.sector === "S13" && row.category === category) : null;
    if(observation){
      model.details.push([tr("Původní údaj OECD","Original OECD observation"),`${observation.source_value} ${observation.source_unit} ×10^${observation.source_multiplier} · ${observation.currency || ""} · ${observation.year}`,tr("Vykázaná národní částka","Reported national amount")]);
      model.refs.push([tr("Přesný zdroj OECD","Exact OECD source"),sourceURL(observation)]);
      if(state.currency === "EUR"){
        const eur = window.PSDRevenueFlow.euros(observation.value,observation.currency,observation.year,state.data.fx);
        model.details.push([tr("Vypočtený ekvivalent EUR","Calculated EUR equivalent"),eur ? `${fmt(eur.value / 1e9,3)} ${tr("mld. EUR","EUR bn")}` : t("notAvailable"),eur ? `${observation.year} · ${eur.rate} ${eur.currency}/EUR` : tr("Nutná ověřená měna a kurz stejného roku","Verified same-year currency and rate required")]);
        if(eur?.source_url) model.refs.push(["ECB · " + observation.year,eur.source_url]);
      }
    }
    $("#revenue-flow-intro").textContent = state.cashExample ? tr("DPH v Německu za rok 2023: předběžný výnos a zaokrouhlené podíly německého ministerstva financí.","German VAT in 2023: provisional receipts and rounded shares from the German finance ministry.") : code === "CZE" ? tr("Vybrané české příjmy za rok 2023. Kliknutím na zdroj nebo příjemce zobrazíte vykázané rozdělení. Součty příjemců se překrývají, protože zahrnují i vzájemné převody.","Selected Czech receipts for 2023. Click a source or recipient to see the reported allocation. Recipient totals overlap because they include transfers between budgets.") : tr("Podíly podle OECD. Rozdělení jednotlivé daně zobrazujeme jen tam, kde pro něj existuje samostatný zdroj. Přerušované čáry jsou vykázané převody mezi úrovněmi vlády.","OECD shares. The split of a single tax is shown only where a separate source reports it. Dashed lines are reported transfers between levels of government.");
    const cash = $("#revenue-cash-example");
    cash.hidden = code !== "DEU";
    cash.textContent = state.cashExample ? tr("Zpět na podíly OECD","Return to OECD shares") : tr("Zobrazit rozdělení německé DPH za rok 2023","Show the 2023 German VAT split");
    $("#revenue-flow-note").textContent = `${model.year} · ${model.status}. ${model.note}`;
    $("#revenue-flow-details").innerHTML = `<strong>${esc(model.detailTitle)}</strong>${model.details.length ? `<table><tbody>${model.details.map(row => `<tr>${row.map(cell => `<td>${esc(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table>` : ""}<p>${model.refs.map(([label,url]) => link(url,referenceTitle(label,url))).join(" · ")}</p>`;
    $("#revenue-flow-values").innerHTML = `<summary>${tr("Všechny hodnoty mapy a zdroje","All map values and sources")}</summary>${dataTable([tr("Položka","Item"),tr("Hodnota","Amount"),tr("Jednotka","Unit"),t("year"),tr("Zdroj","Source")],model.rows.map(row => [esc(row.label),esc(row.amount ?? "—"),esc(row.unit),row.year,link(row.source,tr("Otevřít","Open"))]))}`;
  }
  const redrawFlow = () => renderFlow().catch(error => {console.error("Revenue map",error);$("#hundred-flow").textContent = t("loadError")});
  const dataTable = (head,rows) => `<div class="revenue-data-scroll" tabindex="0" role="region" aria-label="${esc(head.join(", "))}"><table><thead><tr>${head.map(label => `<th>${esc(label)}</th>`).join("")}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;

  function evidence(rows){
    if(!rows.length) return `<p>${t("notAvailable")}</p>`;
    const eurHead = state.currency === "EUR" ? [tr("Vypočtené mld. EUR","Calculated EUR bn")] : [];
    return dataTable([tr("Sektor nebo schéma","Sector or scheme"),tr("Ukazatel","Metric"),t("year"),tr("Vykázaná hodnota","Reported value"),tr("Jednotka","Unit"),tr("Báze","Basis"),...eurHead,tr("Zdroj","Source")],rows.map(row => {
      const eur = row.currency ? window.PSDRevenueFlow.euros(row.value,row.currency,row.year,state.data.fx) : null;
      return [esc(row.sector || row.financing_scheme),esc(row.category || row.financing_source),row.year,esc(row.source_value ?? "—"),esc(row.source_unit) + (row.source_multiplier ? ` ×10^${row.source_multiplier}` : ""),esc(row.basis),
        ...(eurHead.length ? [eur ? `${fmt(eur.value / 1e9,3)}<br>${esc(`${eur.year} · ${eur.rate} ${eur.currency}/EUR`)}${eur.source_url ? ` · ${link(eur.source_url,"ECB")}` : ""}` : esc(t("notAvailable"))] : []),link(sourceURL(row),tr("Otevřít","Open"))];
    }));
  }
  function renderMethod(profile){
    const coverage = coverageFor(state.code), facts = state.data.availability?.countries?.[state.code] || {}, transfers = profile.transfer_evidence || [], health = profile.health_evidence || [];
    const levelNames = {S1311:"central",S1312:"state",S1313:"local",S1314:"socialFunds",central:"central",state:"state",local:"local",social_security:"socialFunds"};
    const missingLevels = [...new Set((facts.unreported_tax_recipient_sectors || coverage.missingRecipients || []).map(key => levelNames[key]).filter(Boolean))];
    const missingTaxes = [...TAXES,"other"].filter(key => !finite(profile.tax_detail?.[key]));
    const notes = [
      tr("Podíly počítáme z původních národních částek OECD. Ostatní daně jsou zbytek do celku, ne samostatný údaj zdroje.","Shares are calculated from the original OECD national amounts. Other taxes are the remainder, not a figure from the source."),
      tr("OECD přiřazuje daně úrovním vlády. Kudy jednotlivá daň skutečně teče, z toho určit nelze.","The OECD attributes taxes to levels of government. That does not show the route a single tax takes."),
      tr("Podíl převodů se vztahuje ke všem příjmům místní samosprávy. Nelze jej použít na DPH ani na jinou jednotlivou daň.","The transfer share refers to all local government revenue. It cannot be applied to VAT or any other single tax."),
      tr("Převody podle evropských účtů ESA jsou na akruální bázi a D73 zahrnuje jen běžné převody.","Transfers under the European ESA accounts are on an accrual basis, and D73 covers current transfers only.")
    ];
    if(missingLevels.length) notes.push(`${tr("Samostatně nevykázané úrovně vlády","Levels of government not reported separately")}: ${missingLevels.map(lower).join(", ")}. ${tr("Chybějící údaj není nula.","Missing is not zero.")}`);
    if(missingTaxes.length) notes.push(`${tr("Samostatně nevykázané daně","Taxes not reported separately")}: ${missingTaxes.map(lower).join(", ")}. ${tr("Chybějící údaj není nula.","Missing is not zero.")}`);
    if(facts.tax_recipient_coverage_pct != null) notes.push(tr(`Vykázané úrovně vlády pokrývají ${pct(Number(facts.tax_recipient_coverage_pct))} daní.`,`The reported levels of government cover ${pct(Number(facts.tax_recipient_coverage_pct))} of taxes.`));
    if(transfers.some(row => row.layer === "wofi_revenue")) notes.push(tr("Světová observatoř SNG-WOFI měří dotace šířeji než OECD, hodnoty zaokrouhluje a neuvádí, která úroveň vlády je poskytla.","The SNG-WOFI world observatory measures grants more broadly than the OECD, rounds its values and does not say which level of government paid them."));
    if(health.length && facts.health_latest_year && facts.health_latest_year !== coverage.taxYear) notes.push(tr(`Údaje o financování zdravotnictví jsou za rok ${facts.health_latest_year}, daně za rok ${coverage.taxYear}.`,`Health financing data is for ${facts.health_latest_year}, taxes for ${coverage.taxYear}.`));
    $("#revenue-coverage").innerHTML = `<h3>${tr("Částečné pokrytí","Partial coverage")}</h3><p>${tr("Daňová data","Tax data")}: ${esc(coverage.taxYear)} · ${tr("Data o převodech","Transfer data")}: ${esc(coverage.transferYear ?? "—")}</p><ul>${notes.map(note => `<li>${esc(note)}</li>`).join("")}</ul>`;
    $("#revenue-transfer-evidence").innerHTML = `<summary>${tr("Vykázané převody a dotace","Reported transfers and grants")} (${transfers.length})</summary><p>${tr("Údaje mají různé základy a účetní báze. Nesčítejte je a nepřiřazujte je jednotlivým daním.","These figures have different denominators and accounting bases. Do not add them together or assign them to individual taxes.")}</p>${evidence(transfers)}`;
    $("#revenue-health-evidence").innerHTML = `<summary>${tr("Zdroje financování zdravotnictví","Health financing sources")} (${health.length})</summary><p>${tr("Kategorie se překrývají a nepatří do daňového součtu OECD.","The categories overlap and are not part of the OECD tax total.")}</p>${evidence(health)}`;
    const notice = $("#revenue-notice");
    notice.hidden = !state.excludedCode;
    notice.textContent = state.excludedCode ? tr(`${countryName(state.excludedCode)}: pokrytí daty není dostatečné. Zobrazuje se ${countryName(state.code)}.`,`${countryName(state.excludedCode)}: data coverage is insufficient. Showing ${countryName(state.code)}.`) : "";
  }

  // Reader-facing names of the documents cited by lib/revenue-flow-model.js, keyed as there.
  const referenceTitles = () => ({vat:tr("Finanční správa, výroční zpráva 2023, graf 1","Financial Administration, 2023 annual report, graph 1"),property:tr("Finanční správa, výroční zpráva 2023, tabulka 17","Financial Administration, 2023 annual report, table 17"),state:tr("Ministerstvo financí, státní závěrečný účet 2023, sešit C, tabulka 5","Ministry of Finance, 2023 state final account, volume C, table 5"),funds:tr("Ministerstvo financí, státní závěrečný účet 2023, sešit F, tabulka 6","Ministry of Finance, 2023 state final account, volume F, table 6"),local:tr("Ministerstvo financí, hospodaření územních rozpočtů 2023","Ministry of Finance, local budgets 2023"),health:tr("Ministerstva zdravotnictví a financí, zdravotní pojišťovny 2023, tabulka 1","Ministries of Health and Finance, health insurers 2023, table 1"),germany:tr("Německé ministerstvo financí, předběžné výsledky 2023","German finance ministry, provisional 2023 results"),oecd:tr("OECD, globální statistika daňových příjmů","OECD Global Revenue Statistics")});
  const referenceTitle = (label,url) => {const key = Object.entries(window.PSDRevenueFlow.references).find(([,entry]) => entry[1] === url)?.[0];return referenceTitles()[key] || label};

  function renderSources(profile){
    const kinds = {tax:tr("OECD, globální statistika daňových příjmů","OECD Global Revenue Statistics"),transfers:tr("OECD, databáze fiskální decentralizace, tabulka 17","OECD Fiscal Decentralisation Database, table 17"),esa_transfers:tr("Eurostat, příjmy a výdaje vlády (gov_10a_main)","Eurostat, government revenue and expenditure (gov_10a_main)"),health:tr("OECD, financování zdravotnictví (DF_SHA_FS)","OECD, health financing (DF_SHA_FS)"),wofi_revenue:tr("SNG-WOFI, profil země","SNG-WOFI, country profile"),cash:tr("Český národní zdroj","Czech national source")};
    const used = new Set([profile.tax_total_source,...profile.transfer_evidence || [],...profile.health_evidence || []].filter(Boolean).map(sourceURL));
    const list = state.data.sources.filter(source => used.has(source.url)).map(source => ({url:source.url,title:kinds[source.title.split(" · ")[0]] || source.title}));
    const refs = window.PSDRevenueFlow.references;
    if(state.code === "CZE") for(const [key,title] of Object.entries(referenceTitles())) if(key !== "germany" && key !== "oecd") list.push({title,url:refs[key][1]});
    if(state.code === "DEU") list.push({title:referenceTitles().germany,url:refs.germany[1]});
    if(state.data.fx) list.push({title:tr("ECB, průměrné roční kurzy","ECB, annual average exchange rates"),url:state.data.fx.source_url});
    $("#revenue-source-list").innerHTML = [...new Map(list.map(source => [source.url,source])).values()].map(source => `<li>${link(source.url,source.title)}</li>`).join("");
  }

  function applyCoverage(){
    const selector = $("#deep-dive-country"), eligible = eligibleCodes();
    if(!eligible.length) throw new Error("No country meets the revenue coverage policy");
    if(!eligible.includes(state.code)){state.excludedCode = state.code;state.code = eligible.includes("CZE") ? "CZE" : eligible[0]}
    fillPicker(selector,eligible);
    selector.value = state.code;
    selector.dispatchEvent(new Event("change",{bubbles:true}));
  }
  function fillPicker(selector,codes){
    const value = selector.value;
    selector.replaceChildren(...codes.slice().sort((a,b) => countryName(a).localeCompare(countryName(b),state.lang)).map(code => new Option(countryName(code),code)));
    selector.dataset.countryCodes = codes.join(",");
    if(codes.includes(value)) selector.value = value;
  }
  function render(){
    translateStatic();
    if(!state.data) return;
    if(!state.data.countries[state.code]) state.code = "CZE";
    const profile = current(), tasks = [renderSplit,renderPayers,renderBase,renderHistory,renderFirst,renderAfter,renderTransfers,renderMethod,renderSources];
    state.tax ||= (split(profile).top || split(profile).named[0]).key;
    tasks.forEach(task => task(profile));
    renderRanking();redrawFlow();
  }
  addEventListener("countryprofilechange",event => {
    if(state.data && event.detail.code !== state.code) state.excludedCode = null;
    Object.assign(state,{cashExample:false,source:null,recipient:null,tax:null,lang:event.detail.lang});
    // The menu starts with a short list; keep the requested country until the data arrives.
    if(state.data) state.code = event.detail.code;
    render();
  });
  new MutationObserver(() => {
    const next = document.documentElement.lang === "en" ? "en" : "cs";
    if(next === state.lang) return;
    state.lang = next;
    if(state.data) fillPicker($("#deep-dive-country"),eligibleCodes());
    render();
  }).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
  // A link such as #hundred-flow points into a closed panel, and the cards above it load late.
  function revealHash(){
    const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1)), panel = target && target.closest("details");
    if(!target) return;
    if(panel && !panel.open){panel.open = true;redrawFlow()}
    target.scrollIntoView();
  }
  addEventListener("hashchange",() => {if(state.data) revealHash()});
  let width = innerWidth, resizeTimer;
  addEventListener("resize",() => {clearTimeout(resizeTimer);resizeTimer = setTimeout(() => {if(!state.data || innerWidth === width) return;width = innerWidth;renderHistory(current())},180)});
  document.addEventListener("DOMContentLoaded",() => {
    translateStatic();
    $("#revenue-tax-picker").addEventListener("click",event => {
      const button = event.target.closest("[data-revenue-tax]");
      if(!button) return;
      state.tax = button.dataset.revenueTax;renderRanking();
      document.querySelector(`[data-revenue-tax="${state.tax}"]`).focus();
    });
    $("#revenue-method").addEventListener("toggle",redrawFlow);
    $("#revenue-currency").addEventListener("change",event => {state.currency = event.target.value;if(state.data){renderMethod(current());redrawFlow()}});
    $("#revenue-cash-example").addEventListener("click",() => {state.cashExample = !state.cashExample;state.source = state.cashExample ? "vat" : null;state.recipient = null;redrawFlow()});
    $("#revenue-motion").addEventListener("click",event => {state.playing = !state.playing;state.flow?.setPlaying(state.playing);event.currentTarget.setAttribute("aria-pressed",String(!state.playing));event.currentTarget.textContent = t(state.playing ? "pause" : "resume")});
    fetch("/api/v1/revenue/current").then(response => {if(!response.ok) throw new Error(response.status);return response.json()}).then(data => {
      state.data = data;
      Object.values(data.countries).forEach(profile => {if(profile.tax_total_source) profile.tax_total_source.source_url = sourceURL(profile.tax_total_source)});
      state.code = (new URLSearchParams(location.search).get("code") || state.code).toUpperCase();
      applyCoverage();
      revealHash();
    }).catch(error => {console.error("Revenue report",error);$("#revenue-split-card").innerHTML = `<p>${t("loadError")}</p>`});
  });
})();
