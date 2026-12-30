/* Capital cities report. Every figure comes from data/eu-capital-budgets.v1.json; the
 * rankings are HTML rows, and PSDChart supplies their table, download and sources. */
(() => {
  const DATA_URL = "../../data/eu-capital-budgets.v1.json";
  const params = new URLSearchParams(location.search);
  const lang = params.get("lang") === "en" || document.documentElement.lang === "en" ? "en" : "cs";
  const G = window.PSDCapitalGroups;
  // Below this share of day-to-day spending, a total is not a normal yearly budget.
  const LOW_CURRENT_SHARE = 50;
  const CZECH_CITIES = {"amsterdam-nl":"Amsterdam","athens-gr":"Athény","berlin-de":"Berlín","bratislava-sk":"Bratislava","brussels-be":"Brusel","bucharest-ro":"Bukurešť","budapest-hu":"Budapešť","copenhagen-dk":"Kodaň","dublin-ie":"Dublin","helsinki-fi":"Helsinky","lisbon-pt":"Lisabon","ljubljana-si":"Lublaň","luxembourg-lu":"Lucemburk","madrid-es":"Madrid","nicosia-cy":"Nikósie","paris-fr":"Paříž","prague-cz":"Praha","riga-lv":"Riga","rome-it":"Řím","sofia-bg":"Sofie","stockholm-se":"Stockholm","tallinn-ee":"Tallinn","valletta-mt":"Valletta","vienna-at":"Vídeň","vilnius-lt":"Vilnius","warsaw-pl":"Varšava","zagreb-hr":"Záhřeb","london-gb":"Londýn"};
  const CZECH_PLURAL = ["athens-gr","helsinki-fi"];
  const copy = {
    cs:{
      title:"Hlavní města: rozpočty a hosté na noc", cityLabel:"Město",
      rankTitle:"Hosté na noc na 100 obyvatel", rankUnit:"Kolik turistů v průměrnou noc roku 2024 spalo ve městě na každých 100 obyvatel", rankYear:"Rok počtu obyvatel",
      rankNote:"Červeně vybrané město, zeleně města s podobným rozpočtem. Kliknutím vyberete jiné. Obrysové sloupce se srovnávají hůř: širší průzkum návštěvníků (Dublin, Londýn), nebo počet obyvatel z roku 2018 či staršího.",
      guestsTitle:"Hosté na noc na 100 obyvatel, 2024", budgetTitle:"Plánované výdaje města na obyvatele, 2026",
      planNote:"Výdaje jsou plány, ne skutečnost. Přepočet na eura kurzem Evropské centrální banky z 20. srpna 2026, bez úpravy o rozdílné ceny v jednotlivých zemích.",
      railRank:"Všechna města", railSimilar:"Podobná města", railTypes:"Typy rozpočtů", railFacts:"Údaje o městě", railBalance:"Saldo", railMethod:"Metodika",
      typesTitle:"Co který rozpočet platí", typesCopy:"Plánované výdaje na obyvatele, 2026. Sloupce srovnávejte jen uvnitř jednoho typu. Údaj má 12 z 28 měst: u ostatních nemáme počet obyvatel přesně pro území rozpočtu.",
      balanceTitle:"Plánované saldo", balanceAtlas:"Salda všech 28 měst i s definicemi →",
      methodTitle:"Odkud data jsou",
      methodBudgetTitle:"Rozpočty", methodBudgetText:"Nejširší oficiální plán výdajů dostupný 20. srpna 2026, převedený kurzem ECB ze stejného dne a v běžných cenách. Většina plánů je na rok 2026, Londýn má rok 2026–27 a Valletta 2025.",
      methodPopulationTitle:"Obyvatelé", methodPopulationText:"Kde známe počet obyvatel přesně pro území rozpočtu, používáme ho pro hosty i výdaje. Jinde jde o údaj Eurostatu, většinou za město s okolím: Paříž je tu Velká Paříž s 10,4 milionu obyvatel. Hosté se pak počítají za stejné území a výdaje na obyvatele neuvádíme.",
      methodTourismTitle:"Hosté", methodTourismText:"Přenocování v hromadných ubytovacích zařízeních za rok 2024 podle Eurostatu, dělená 365 dny. Dublin a Londýn mají širší průzkumy návštěvníků. Jednodenní návštěvníky a dojíždějící data nezahrnují.",
      methodGroupsTitle:"Podobná města", methodGroupsText:"Skupiny jsme sestavili ručně podle toho, které úkoly rozpočet platí. Města jen s vlastním rozpočtem dělíme ještě podle toho, zda mají podle Eurostatu milion obyvatel.",
      openAtlas:"Podrobný atlas 28 měst →", openMethod:"Metodika a zdroje →", footer:"Hlavní města · oficiální rozpočtové plány, Eurostat a místní turistické zdroje",
      headline:(city,guests,median,plural,year)=>`${city} denně ${plural?"ubytují":"ubytuje"} ${guests} hosta na 100 obyvatel${year?` (počet obyvatel z roku ${year})`:""}, medián hlavních měst je ${median}`,
      headlinePair:(city,times,peer)=>`${city} má na obyvatele ${times} víc hostů na noc než ${peer} a plánuje podobné výdaje`,
      times:{2:"dvakrát",3:"třikrát",4:"čtyřikrát"}, timesOther:(n)=>`${n}krát`,
      similar:(city,n)=>`${city} a ${({2:"dvě podobná města",3:"tři podobná města",7:"sedm podobných měst",8:"osm podobných měst"})[n]}`,
      compareStatic:"Výdaje srovnávejte jen mezi městy se stejným typem rozpočtu.",
      compare:(berlin,prague)=>`Výdaje srovnávejte jen mezi městy se stejným typem rozpočtu. Berlín platí i vlastní policii a vysoké školy, takže jeho ${berlin} na obyvatele nelze srovnávat s pražskými ${prague}.`,
      large:"nad milion obyvatel", small:"pod milion obyvatel",
      budgetFew:(have,total)=>`Údaj o výdajích na obyvatele má ${have} z ${total} těchto měst.`, seeTypes:"Co který rozpočet platí ↓",
      lowCurrent:(city,share)=>`${city}: běžné výdaje tvoří jen ${share} celkové částky, proto je sloupec obrysový.`,
      noFigure:"Bez údaje na obyvatele", interim:"průběžný výpočet", rate:(local,rate,currency)=>`${local}, kurz ${rate} ${currency} za euro`,
      budgetMissing:(city)=>`${city}: údaj chybí, protože nemáme počet obyvatel přesně pro území rozpočtu.`,
      noData:"bez údaje",
      pragueLink:"Za co Praha utrácí →", atlasLink:(city)=>`Zdroje a podrobnosti: ${city} →`,
      factsTitle:(city)=>`${city} v číslech`, factTotal:"Plánované výdaje celkem", factPer:"Plánované výdaje na obyvatele", factPeople:"Obyvatelé", factNights:"Přenocování za rok", factGuests:"Hosté v průměrný den", factScope:"Co rozpočet zahrnuje", factSource:"Rozpočet na webu města ↗",
      peopleMatched:(y)=>`${y}, území rozpočtu`, peopleWider:(y)=>`${y}, neověřeno pro území rozpočtu`, survey:"širší průzkum návštěvníků",
      status:{adopted:"schválený plán",official_interim_calculation:"oficiální průběžný výpočet",adopted_initial:"schválený počáteční plán",latest_complete_official_budget:"nejnovější úplný oficiální plán"},
      balanceMore:(city,pct)=>`${city} plánuje výdaje o ${pct} vyšší než příjmy.`, balancePrague:(pct)=>`Praha plánuje výdaje o ${pct} vyšší než příjmy a rozdíl kryje penězi z minulých let.`,
      balanceOwn:(city,pct)=>`${city}: plánovaný výsledek je ${pct} příjmů podle vlastní definice města.`, balanceZero:(city)=>`${city}: rozpočet je podle definice města vyrovnaný.`, balanceSurplus:(city)=>`${city}: rozpočet počítá podle definice města s přebytkem.`, balanceNone:(city)=>`${city}: srovnatelné saldo nemáme.`,
      balanceNote:"Každé město počítá saldo jinak, proto je tu neřadíme.",
      columns:{city:"Město",guests:"Hosté na noc na 100 obyvatel, 2024",nights:"Přenocování, 2024",people:"Obyvatelé",year:"Obyvatelé z roku",budget:"Plánované výdaje na obyvatele, EUR",plan:"Rok plánu",status:"Stav plánu",total:"Plánované výdaje, místní měna",currency:"Měna",rate:"Místní měna za 1 EUR, ECB 20. 8. 2026",type:"Typ rozpočtu",basis:"Zdroj přenocování"},
      basisRegistered:"Eurostat, registrované ubytování", basisSurvey:"místní průzkum návštěvníků",
      typesSource:"Oficiální rozpočty měst, odkazy na dokumenty jsou v atlasu měst", sourceName:"Oficiální rozpočty měst, Eurostat a místní turistické statistiky", sourceDefinition:"Přenocování za rok 2024 dělená 365 a počtem obyvatel, krát 100. Výdaje na obyvatele jsou plánované výdaje v eurech dělené počtem obyvatel území rozpočtu.", sourceCaveat:"Roky počtu obyvatel se liší. Dublin a Londýn používají širší průzkumy. Rozpočty měst platí různé služby.",
      rowLabel:(city,value,year)=>`${city}: ${value} hosta na 100 obyvatel, obyvatelé z roku ${year}`,
      failed:"Data se nepodařilo načíst. Zkuste stránku obnovit."
    },
    en:{
      title:"Capital cities: budgets and overnight guests", cityLabel:"City",
      rankTitle:"Overnight guests per 100 residents", rankUnit:"For every 100 residents, the tourists staying on an average night in 2024", rankYear:"Population year",
      rankNote:"Red is the chosen city, green are cities with a similar budget. Click a city to choose it. Outlined bars are less comparable: a wider visitor survey (Dublin, London), or a population from 2018 or earlier.",
      guestsTitle:"Overnight guests per 100 residents, 2024", budgetTitle:"Planned city spending per resident, 2026",
      planNote:"Spending figures are plans, not actual spending. Converted to euros at the European Central Bank rate of 20 August 2026, with no adjustment for price differences between countries.",
      railRank:"All cities", railSimilar:"Similar cities", railTypes:"Types of budget", railFacts:"City figures", railBalance:"Balance", railMethod:"Method",
      typesTitle:"What each budget pays for", typesCopy:"Planned spending per resident, 2026. Compare bars only within one type. 12 of the 28 cities have a figure: for the others we have no resident count for the exact area of the budget.",
      balanceTitle:"Planned balance", balanceAtlas:"Balances of all 28 cities, with definitions →",
      methodTitle:"Where the data comes from",
      methodBudgetTitle:"Budgets", methodBudgetText:"The broadest official spending plan available on 20 August 2026, converted at that day's ECB rate, in current prices. Most plans are for 2026; London's is for 2026–27 and Valletta's for 2025.",
      methodPopulationTitle:"Residents", methodPopulationText:"Where a resident count matches the area of the budget, we use it for both guests and spending. Elsewhere it is Eurostat's figure, mostly for the city with its surroundings: Paris here means Greater Paris, with 10.4 million residents. Guests are then counted for the same area, and we show no spending per resident.",
      methodTourismTitle:"Guests", methodTourismText:"Nights in tourist accommodation in 2024 from Eurostat, divided by 365 days. Dublin and London use wider visitor surveys. Day visitors and commuters are not included.",
      methodGroupsTitle:"Similar cities", methodGroupsText:"We set the groups by hand from the duties each budget pays for. Cities with only their own budget are split again by whether Eurostat counts at least 1 million residents.",
      openAtlas:"Detailed 28-city atlas →", openMethod:"Methodology and sources →", footer:"Capital cities · official budget plans, Eurostat and local tourism sources",
      headline:(city,guests,median,plural,year)=>`${city} hosts ${guests} overnight guests a day per 100 residents${year?` (${year} population)`:""}; the median capital hosts ${median}`,
      headlinePair:(city,times,peer)=>`${city} hosts ${times} as many overnight guests per resident as ${peer}, with similar planned spending`,
      times:{2:"twice",3:"three times",4:"four times"}, timesOther:(n)=>`${n} times`,
      similar:(city,n)=>`${city} and ${({2:"two",3:"three",7:"seven",8:"eight"})[n]} similar cities`,
      compareStatic:"Compare spending only between cities with the same type of budget.",
      compare:(berlin,prague)=>`Compare spending only between cities with the same type of budget. Berlin also pays for its own police and universities, so its ${berlin} per resident cannot be compared with Prague's ${prague}.`,
      large:"more than 1 million residents", small:"fewer than 1 million residents",
      budgetFew:(have,total)=>`${have} of these ${total} cities ${have===1?"has":"have"} a figure for spending per resident.`, seeTypes:"What each budget pays for ↓",
      lowCurrent:(city,share)=>`${city}: day-to-day spending is only ${share} of the total, so its bar is outlined.`,
      noFigure:"No figure per resident", interim:"interim calculation", rate:(local,rate,currency)=>`${local}, at ${rate} ${currency} per euro`,
      budgetMissing:(city)=>`${city} has no figure: we have no resident count for the exact area of its budget.`,
      noData:"no data",
      pragueLink:"See what Prague spends it on →", atlasLink:(city)=>`${city}: sources and details →`,
      factsTitle:(city)=>`${city} in figures`, factTotal:"Planned spending, total", factPer:"Planned spending per resident", factPeople:"Residents", factNights:"Tourist nights a year", factGuests:"Guests on an average day", factScope:"What the budget covers", factSource:"Budget on the city's website ↗",
      peopleMatched:(y)=>`${y}, area of the budget`, peopleWider:(y)=>`${y}, not confirmed for the area of the budget`, survey:"wider visitor survey",
      status:{adopted:"adopted plan",official_interim_calculation:"official interim calculation",adopted_initial:"adopted initial plan",latest_complete_official_budget:"latest complete official plan"},
      balanceMore:(city,pct)=>`${city} plans to spend ${pct} more than its revenue.`, balancePrague:(pct)=>`Prague plans to spend ${pct} more than its revenue and covers the gap with money from earlier years.`,
      balanceOwn:(city,pct)=>`${city}'s planned result is ${pct} of revenue, by the city's own definition.`, balanceZero:(city)=>`${city}'s budget balances, by the city's own definition.`, balanceSurplus:(city)=>`${city} plans a surplus, by the city's own definition.`, balanceNone:(city)=>`We have no comparable balance for ${city}.`,
      balanceNote:"Each city works out its balance differently, so we do not rank them here.",
      columns:{city:"City",guests:"Overnight guests per 100 residents, 2024",nights:"Tourist nights, 2024",people:"Residents",year:"Residents in",budget:"Planned spending per resident, EUR",plan:"Plan year",status:"Plan status",total:"Planned spending, local currency",currency:"Currency",rate:"Local currency per EUR 1, ECB 20 Aug 2026",type:"Type of budget",basis:"Source of tourist nights"},
      basisRegistered:"Eurostat, registered accommodation", basisSurvey:"local visitor survey",
      typesSource:"Official city budgets, with links to each document in the city atlas", sourceName:"Official city budgets, Eurostat and local tourism statistics", sourceDefinition:"Tourist nights in 2024 divided by 365 and by residents, times 100. Spending per resident is planned spending in euros divided by the residents of the area the budget covers.", sourceCaveat:"Population years differ. Dublin and London use wider visitor surveys. City budgets pay for different services.",
      rowLabel:(city,value,year)=>`${city}: ${value} guests per 100 residents, population of ${year}`,
      failed:"The data did not load. Please reload the page."
    }
  };
  const t = copy[lang];
  const state = {cities:[], selected:params.get("city") || "prague-cz"};
  const $ = (selector) => document.querySelector(selector);
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[character]);
  const locale = lang === "en" ? "en-GB" : "cs-CZ";
  const number = (value, digits=0) => new Intl.NumberFormat(locale,{maximumFractionDigits:digits,minimumFractionDigits:digits}).format(value);
  const compact = (value) => new Intl.NumberFormat(locale,{notation:"compact",maximumFractionDigits:1}).format(value);
  const euros = (value, options={maximumFractionDigits:0}) => new Intl.NumberFormat(locale,{style:"currency",currency:"EUR",...options}).format(value);
  const percent = (value) => `${number(value,1)}${lang === "en" ? "" : " "}%`;
  const median = (values) => {const sorted=[...values].sort((a,b)=>a-b);const middle=Math.floor(sorted.length/2);return sorted.length%2?sorted[middle]:(sorted[middle-1]+sorted[middle])/2};

  const cityName = (city) => lang === "cs" ? CZECH_CITIES[city.city_id] || city.city : city.city;
  const {matched, residents, typeOf} = G;
  const guestLoad = (city) => G.nightsPerResident(city) / 365 * 100;
  const budgetPerResident = (city) => matched(city) ? city.budget.eur_amount / matched(city).value : null;
  const isSurvey = (city) => !city.benchmarks.tourism.comparability_group.startsWith("eurostat");
  const isWeakGuests = (city) => isSurvey(city) || G.isOldPopulation(city);
  const isWeakBudget = (city) => G.currentShare(city) !== null && G.currentShare(city) < LOW_CURRENT_SHARE;
  const cityById = (id) => state.cities.find((city) => city.city_id === id);
  const similarTo = (city) => state.cities.filter((peer) => peer !== city && G.isSimilar(peer, city));
  const byGuests = (a, b) => guestLoad(b) - guestLoad(a);
  const planYear = (city) => city.period.replace("-", "–");

  function headline(city) {
    const mine = budgetPerResident(city);
    if (mine) {
      const near = similarTo(city).filter((peer) => budgetPerResident(peer) && !isWeakBudget(peer))
        .map((peer) => ({peer, gap:Math.abs(budgetPerResident(peer) / mine - 1)})).sort((a,b)=>a.gap-b.gap)[0];
      const ratio = near ? guestLoad(city) / guestLoad(near.peer) : 0;
      if (near && near.gap <= .1 && ratio >= 1.5 && !isWeakBudget(city) && !isWeakGuests(city) && !isWeakGuests(near.peer)) {
        const whole = Math.round(ratio);
        const times = Math.abs(ratio - whole) <= .15 && t.times[whole] ? t.times[whole] : t.timesOther(number(ratio,1));
        return t.headlinePair(cityName(city), times, cityName(near.peer));
      }
    }
    return t.headline(cityName(city), number(guestLoad(city),1), number(median(state.cities.map(guestLoad)),1), CZECH_PLURAL.includes(city.city_id), G.isOldPopulation(city) ? residents(city).reference_year : null);
  }

  // One row per city. Values are printed beside every bar, so nothing depends on hover.
  function rows(host, items, {value, format, label, extra, tag, weak, max = Math.max(...items.map(value).filter(Number.isFinite), 0)}) {
    const peers = similarTo(cityById(state.selected)).map((city) => city.city_id);
    const focused = host.contains(document.activeElement) ? document.activeElement.dataset.selectCity : null;
    host.innerHTML = items.map((city) => {
      const amount = value(city), known = Number.isFinite(amount), id = city.city_id;
      const relation = id === state.selected ? "is-selected" : peers.includes(id) ? "is-peer" : "";
      return `<li><button type="button" class="cap-row ${relation}${weak && weak(city) ? " is-weak" : ""}" data-select-city="${esc(id)}" tabindex="${id === state.selected ? 0 : -1}" aria-pressed="${id === state.selected}" aria-label="${esc(label(city))}">`
        + `<span class="cap-name">${esc(cityName(city))}${tag ? ` <small>${esc(tag(city))}</small>` : ""}</span><span class="cap-track"><i style="width:${known ? amount / max * 100 : 0}%"></i></span>`
        + `<b>${esc(known ? format(amount) : t.noData)}</b>${extra ? `<small class="cap-extra">${esc(extra(city))}</small>` : ""}</button></li>`;
    }).join("");
    const buttons = [...host.querySelectorAll("button")];
    if (!buttons.some((button) => button.tabIndex === 0)) buttons[0].tabIndex = 0;
    if (focused) host.querySelector(`[data-select-city="${focused}"]`)?.focus({preventScroll:true});
  }
  function moveFocus(event) {
    const button = event.target.closest(".cap-row");
    if (!button) return;
    if (event.key === "Escape") { button.blur(); return; }
    const all = [...button.closest("ol").querySelectorAll(".cap-row")], at = all.indexOf(button);
    const next = {ArrowUp:at-1, ArrowLeft:at-1, ArrowDown:at+1, ArrowRight:at+1, Home:0, End:all.length-1}[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const target = all[Math.max(0, Math.min(all.length-1, next))];
    button.tabIndex = -1; target.tabIndex = 0; target.focus();
  }

  const guestLabel = (city) => t.rowLabel(cityName(city), number(guestLoad(city),1), residents(city).reference_year);
  function renderRanking() {
    rows($("#capital-ranking"), [...state.cities].sort(byGuests), {value:guestLoad, format:(value)=>number(value,1), label:guestLabel, extra:(city)=>residents(city).reference_year, weak:isWeakGuests});
  }
  const withBudget = (cities) => cities.filter((city) => budgetPerResident(city));
  function peerRows() {
    const city = cityById(state.selected);
    return [city, ...similarTo(city).sort(byGuests)];
  }
  const money = (city) => budgetPerResident(city) ? euros(budgetPerResident(city)) : t.noData;
  const budgetLabel = (city) => `${cityName(city)}: ${money(city)}`;
  // Only what differs from a plain 2026 plan is worth a tag.
  const budgetTag = (city) => [city.period === "2026" ? "" : planYear(city), city.status === "official_interim_calculation" ? t.interim : ""].filter(Boolean).join(", ");
  const lowCurrentNotes = (cities) => cities.filter((city) => budgetPerResident(city) && isWeakBudget(city)).map((city) => t.lowCurrent(cityName(city), `${number(G.currentShare(city))}${lang === "en" ? "" : " "}%`));
  function renderSimilar() {
    const city = cityById(state.selected), type = typeOf(city), peers = peerRows(), name = cityName(city), have = withBudget(peers).length;
    $("#similar-title").textContent = t.similar(name, peers.length-1);
    $("#similar-why").textContent = `${type.label[lang]}${type.id === "city" ? `, ${G.isLarge(city) ? t.large : t.small}` : ""}`;
    rows($("#similar-guests"), peers, {value:guestLoad, format:(value)=>number(value,1), label:guestLabel, extra:(item)=>residents(item).reference_year, weak:isWeakGuests});
    rows($("#similar-budgets"), withBudget(peers), {value:budgetPerResident, format:euros, label:budgetLabel, tag:budgetTag, weak:isWeakBudget});
    $("#capital-similar-chart").classList.toggle("is-roomy", peers.length <= 5);
    const note = [have < peers.length ? t.budgetFew(have, peers.length) : "", budgetPerResident(city) ? "" : t.budgetMissing(name), ...lowCurrentNotes(peers)].filter(Boolean).join(" ");
    $("#similar-note").textContent = note; $("#similar-note").hidden = !note;
    const link = $("#capital-next");
    link.textContent = city.city_id === "prague-cz" ? t.pragueLink : t.atlasLink(name);
    link.href = city.city_id === "prague-cz" ? `../../praha-budget.html?lang=${lang}` : `../../eu-capitals.html?city=${encodeURIComponent(city.city_id)}&lang=${lang}`;
  }
  function renderFacts() {
    const city = cityById(state.selected), people = residents(city), type = typeOf(city);
    $("#facts-title").textContent = t.factsTitle(cityName(city));
    const facts = [
      [t.factTotal, euros(city.budget.eur_amount,{notation:"compact",maximumFractionDigits:1}), `${planYear(city)}, ${t.status[city.status] || ""}${city.budget.local_currency === "EUR" ? "" : `; ${t.rate(new Intl.NumberFormat(locale,{style:"currency",currency:city.budget.local_currency,notation:"compact",maximumFractionDigits:1}).format(city.budget.local_amount), new Intl.NumberFormat(locale,{maximumFractionDigits:5}).format(city.budget.eur_conversion_rate), city.budget.local_currency)}`}`],
      [t.factPer, budgetPerResident(city) ? euros(budgetPerResident(city)) : t.noData, budgetPerResident(city) ? planYear(city) : ""],
      [t.factPeople, number(people.value), matched(city) ? t.peopleMatched(people.reference_year) : t.peopleWider(people.reference_year)],
      [t.factNights, compact(city.benchmarks.tourism.nights_total), `${city.benchmarks.tourism.reference_year}${isSurvey(city) ? `, ${t.survey}` : ""}`],
      [t.factGuests, compact(city.benchmarks.tourism.nights_total / 365), String(city.benchmarks.tourism.reference_year)]
    ];
    $("#capital-city-readout").innerHTML = facts.map(([label,value,note]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd><dd class="note">${esc(note)}</dd></div>`).join("")
      + `<div class="is-wide"><dt>${esc(t.factScope)}</dt><dd>${esc(lang === "en" ? city.scope : type.label.cs)}. <a href="${esc(city.landing_page_url)}" target="_blank" rel="noopener">${esc(t.factSource)}</a></dd></div>`;
  }
  function renderTypes() {
    const max = Math.max(...withBudget(state.cities).map(budgetPerResident)), current = typeOf(cityById(state.selected));
    G.types.forEach((type) => {
      const cities = state.cities.filter((city) => typeOf(city) === type), block = $(`#budget-type-${type.id}`);
      const known = withBudget(cities).sort((a,b)=>budgetPerResident(b)-budgetPerResident(a)), unknown = cities.filter((city) => !budgetPerResident(city)).sort((a,b)=>cityName(a).localeCompare(cityName(b),locale));
      block.classList.toggle("is-current", type === current);
      block.innerHTML = `<div><h3>${esc(type.label[lang])}</h3><p>${esc(type.why[lang])}</p>${type.sources.length ? `<p class="capital-sources">${type.sources.map((source) => `<a href="${esc(source.url)}" target="_blank" rel="noopener">${esc(source.name[lang])}</a>`).join(" · ")}</p>` : ""}</div>`
        + `<div><ol class="cap-rows is-types"></ol>${lowCurrentNotes(known).map((text) => `<p class="capital-note">${esc(text)}</p>`).join("")}${unknown.length ? `<p class="capital-nofigure"><span>${esc(t.noFigure)}:</span> ${unknown.map((city) => `<button type="button" data-select-city="${esc(city.city_id)}" aria-pressed="${city.city_id === state.selected}">${esc(cityName(city))}</button>`).join(" ")}</p>` : ""}</div>`;
      rows(block.querySelector("ol"), known, {value:budgetPerResident, format:euros, label:budgetLabel, tag:budgetTag, weak:isWeakBudget, max});
    });
  }
  // These bases are planned revenue minus planned spending, so a gap reads as "more than revenue".
  const GAP = /revenue_expenditure_gap|revenue_minus|reported_deficit|balance_before_reserve/;
  function renderBalance() {
    const city = cityById(state.selected), fiscal = city.fiscal_details, margin = fiscal.balance_margin_pct, name = cityName(city);
    const kind = fiscal.balance_classification;
    const lead = kind === "unavailable" ? t.balanceNone(name)
      : margin === 0 || kind === "balanced" ? t.balanceZero(name)
      : !Number.isFinite(margin) ? (kind === "surplus" ? t.balanceSurplus(name) : t.balanceNone(name))
      : margin < 0 && city.city_id === "prague-cz" ? t.balancePrague(percent(-margin))
      : margin < 0 && GAP.test(fiscal.balance_basis) ? t.balanceMore(name, percent(-margin))
      : t.balanceOwn(name, `${margin > 0 ? "+" : "−"}${percent(Math.abs(margin))}`);
    $("#balance-lead").textContent = lead;
    $("#balance-detail").textContent = fiscal[`balance_note_${lang}`] || "";
  }

  const record = (city) => ({city:cityName(city), guests:Math.round(guestLoad(city)*100)/100, nights:city.benchmarks.tourism.nights_total, people:residents(city).value, year:residents(city).reference_year, budget:budgetPerResident(city) ? Math.round(budgetPerResident(city)) : null, plan:planYear(city), status:t.status[city.status] || "", total:city.budget.local_amount, currency:city.budget.local_currency, rate:city.budget.eur_conversion_rate, type:typeOf(city).label[lang], basis:isSurvey(city) ? t.basisSurvey : t.basisRegistered});
  const column = (key, numeric=true) => ({key, label:t.columns[key], numeric});
  function registerCharts() {
    const source = {name:t.sourceName, url:"https://ec.europa.eu/eurostat/databrowser/view/tour_occ_ninc/default/table", table:"tour_occ_ninc; urb_cpop1", extracted:(state.generated || "").slice(0,10) || null, vintage:"plan", definition:t.sourceDefinition, caveat:t.sourceCaveat};
    const columns = [column("city",false), column("guests"), column("nights"), column("people"), column("year"), column("budget"), column("plan",false), column("status",false), column("total"), column("currency",false), column("rate"), column("type",false), column("basis",false)];
    window.PSDChart?.register({slug:"capital-cities-guests-ranking", el:$("#capital-ranking-chart"), title:()=>t.rankTitle, unit:t.rankUnit, columns, rows:()=>[...state.cities].sort(byGuests).map(record), source, embeddable:false, exports:["csv"]});
    window.PSDChart?.register({slug:"capital-cities-budget-types", el:$("#capital-types-chart"), title:()=>t.typesTitle, unit:t.budgetTitle, columns, rows:()=>G.types.flatMap((type)=>state.cities.filter((city)=>typeOf(city)===type)).map(record), source:{...source, name:t.typesSource, url:"https://publicspendingdata.org/eu-capitals.html", table:null}, embeddable:false, exports:["csv"]});
    state.similar = window.PSDChart?.register({slug:"capital-cities-similar-cities", el:$("#capital-similar-chart"), title:()=>$("#similar-title").textContent, unit:t.budgetTitle, columns, rows:()=>peerRows().map(record), source, embeddable:false, exports:["csv"]});
  }

  function render() {
    $("#capital-compare").textContent = t.compare(euros(budgetPerResident(cityById("berlin-de"))), euros(budgetPerResident(cityById("prague-cz"))));
    $("#capital-headline").textContent = headline(cityById(state.selected));
    renderRanking(); renderSimilar(); renderTypes(); renderFacts(); renderBalance();
    state.similar?.refresh();
  }
  function setSelected(id) {
    if (!cityById(id)) return;
    state.selected = id;
    $("#capital-pressure-city").value = id;
    dispatchEvent(new Event("deepfilterchange"));
    const url = new URL(location.href); url.searchParams.set("city", id); url.searchParams.set("lang", lang);
    history.replaceState(history.state, "", url);
    render();
  }
  function bind() {
    $("#capital-pressure-city").addEventListener("change", (event) => setSelected(event.target.value));
    const main = $("main");
    main.addEventListener("click", (event) => {
      const button = event.target.closest("[data-select-city]");
      if (!button) return;
      const block = button.closest(".capital-type")?.id, id = button.dataset.selectCity;
      setSelected(id);
      if (block) $(`#${block} [data-select-city="${id}"]`)?.focus({preventScroll:true});
    });
    main.addEventListener("keydown", moveFocus);
  }

  document.documentElement.lang = lang;
  document.querySelectorAll("[data-cap-copy]").forEach((node) => { const value = t[node.dataset.capCopy]; if (typeof value === "string") node.textContent = value; });
  fetch(DATA_URL).then((response) => { if (!response.ok) throw new Error(`Capital data HTTP ${response.status}`); return response.json(); }).then((data) => {
    state.cities = data.cities; state.generated = data.generated_at;
    if (!cityById(state.selected)) state.selected = "prague-cz";
    $("#capital-pressure-city").innerHTML = [...data.cities].sort((a,b)=>cityName(a).localeCompare(cityName(b),locale)).map((city)=>`<option value="${esc(city.city_id)}">${esc(cityName(city))}</option>`).join("");
    $("#capital-pressure-city").value = state.selected;
    render(); bind(); registerCharts();
    $("main").dataset.ready = "true";
  }).catch((error) => { console.error(error); const status = $("#capital-status"); status.textContent = t.failed; status.hidden = false; });
})();
