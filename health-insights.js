/* How the chosen country's health system differs from the median country: one sentence, four cards
 * and the chart of spending against hospital beds. All figures are OECD System of Health Accounts. */
(() => {
  const ROOT = document.querySelector('#health-insights');
  if (!ROOT) return;
  const state = { data: null, code: (new URLSearchParams(location.search).get('code') || 'CZE').toUpperCase(), lang: document.documentElement.lang === 'en' ? 'en' : 'cs' };
  const tr = (en, cs) => state.lang === 'en' ? en : cs;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const nameOf = code => window.PSDCountryNames?.name(code, state.lang) || state.data?.countries?.[code]?.[`name_${state.lang}`] || code;
  const known = value => typeof value === 'number' && Number.isFinite(value);
  const number = (value, digits = 1) => value.toLocaleString(tr('en-GB', 'cs-CZ'), { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const percent = value => `${number(value)}${tr('%', ' %')}`, dollars = value => `intl$ ${number(value, 0)}`, beds = value => number(value, 2);
  const median = values => { const sorted = values.filter(known).sort((a, b) => a - b), mid = Math.floor(sorted.length / 2); return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2; };
  const GDP = row => row.health_gdp_pct, PERSON = row => row.per_capita_ppp, PUBLIC = row => row.financing?.public_compulsory, HOUSEHOLD = row => row.financing?.out_of_pocket;
  const HOSPITAL = row => row.providers?.hospitals, AMBULATORY = row => row.providers?.ambulatory, BEDS = row => row.beds_per_1000;
  const PER_BED = row => known(PERSON(row)) && known(HOSPITAL(row)) && known(BEDS(row)) && BEDS(row) > 0 ? PERSON(row) * (HOSPITAL(row) / 100) * 1000 / BEDS(row) : null;

  function render() {
    const profiles = state.data?.countries, profile = profiles?.[state.code];
    if (!profile || ![GDP, PERSON, PUBLIC, HOSPITAL, BEDS].some(get => known(get(profile)))) { ROOT.hidden = true; ROOT.innerHTML = ''; return; }
    ROOT.hidden = false;
    const rows = Object.entries(profiles).map(([code, value]) => ({ code, ...value })), country = nameOf(state.code);
    const group = get => rows.map(get).filter(known), middle = get => median(group(get));
    // Two figures that print the same are called the same: the words never contradict the numbers beside them.
    const side = (get, format) => { const own = format(get(profile)), mid = format(middle(get)); return own === mid ? 0 : get(profile) > middle(get) ? 1 : -1; };

    const line = (label, get, format, scale) => {
      const value = get(profile);
      if (!known(value)) return `<div class="health-insight-metric"><div><span>${esc(label)}</span><strong>—</strong></div><small>${tr('no figure for this country', 'pro tuto zemi údaj chybí')}</small></div>`;
      const values = group(get), top = scale || Math.max(...values), mid = middle(get), rank = values.filter(other => other > value).length + 1, where = side(get, format);
      const words = where === 0 ? tr('same as the median country', 'stejně jako mediánová země') : where > 0 ? tr(`above the median of ${format(mid)}`, `nad mediánem ${format(mid)}`) : tr(`below the median of ${format(mid)}`, `pod mediánem ${format(mid)}`);
      return `<div class="health-insight-metric"><div><span>${esc(label)}</span><strong>${format(value)}</strong></div><div class="health-insight-track"><i style="width:${Math.min(100, value / top * 100)}%"></i><b style="left:${Math.min(100, mid / top * 100)}%"></b></div><small>${words} · ${tr(`${rank} of ${values.length}`, `${rank}. z ${values.length}`)}</small></div>`;
    };

    const parts = [];
    const say = (get, format, words) => { if (known(get(profile))) { const where = side(get, format); parts.push(`${words[where + 1]} (${format(get(profile))}${where ? tr(`, median ${format(middle(get))}`, `, medián ${format(middle(get))}`) : ''})`); } };
    say(GDP, percent, tr(['it spends a smaller share of GDP on health than the median country', 'it spends the same share of GDP on health as the median country', 'it spends a larger share of GDP on health than the median country'], ['na zdravotnictví jde menší část HDP než v mediánové zemi', 'na zdravotnictví jde stejná část HDP jako v mediánové zemi', 'na zdravotnictví jde větší část HDP než v mediánové zemi']));
    say(HOUSEHOLD, percent, tr(['households pay a smaller part directly', 'households pay the same part directly', 'households pay a larger part directly'], ['domácnosti platí přímo menší díl', 'domácnosti platí přímo stejný díl', 'domácnosti platí přímo větší díl']));
    say(HOSPITAL, percent, tr(['a smaller part of the money goes to hospitals', 'the same part of the money goes to hospitals', 'a larger part of the money goes to hospitals'], ['do nemocnic míří menší díl peněz', 'do nemocnic míří stejný díl peněz', 'do nemocnic míří větší díl peněz']));
    say(BEDS, beds, tr(['there are fewer hospital beds per 1,000 people', 'there are as many hospital beds per 1,000 people', 'there are more hospital beds per 1,000 people'], ['nemocničních lůžek na 1 000 obyvatel je méně', 'nemocničních lůžek na 1 000 obyvatel je stejně', 'nemocničních lůžek na 1 000 obyvatel je více']));
    const story = parts.length > 1 ? `${parts.slice(0, -1).join('; ')}; ${tr('and', 'a')} ${parts.at(-1)}` : parts[0] || '';
    const card = (title, ...lines) => `<article><header><h3>${title}</h3></header>${lines.join('')}</article>`;

    const mapped = rows.filter(row => known(GDP(row)) && known(BEDS(row))).map(row => ({ code: row.code, x: GDP(row), y: BEDS(row), xYear: row.year, yYear: row.bed_year }));
    // Half of the countries spend a larger share of GDP, half a smaller one: what each half's middle country has.
    const sorted = [...mapped].sort((a, b) => a.x - b.x), half = Math.floor(sorted.length / 2), low = median(sorted.slice(0, half).map(row => row.y)), high = median(sorted.slice(-half).map(row => row.y));
    const chartTitle = low > high ? tr('Spending more does not mean having more hospital beds', 'Vyšší výdaje neznamenají více nemocničních lůžek') : tr('Health spending and hospital beds by country', 'Výdaje na zdravotnictví a nemocniční lůžka podle zemí');
    const maxX = Math.ceil(Math.max(...mapped.map(row => row.x)) / 2) * 2, maxY = Math.ceil(Math.max(...mapped.map(row => row.y)) + 0.5), missing = !mapped.some(row => row.code === state.code);

    ROOT.innerHTML = `<div class="detail-heading"><h2>${tr(`${esc(country)} and the median country`, `${esc(country)} a mediánová země`)}</h2><p>${tr(`The median is the middle: half of the ${rows.length} countries are above it and half below.`, `Medián je prostředek: polovina z ${rows.length} zemí je nad ním a polovina pod ním.`)}</p></div>
      <p class="health-insight-summary"><strong>${esc(country)}:</strong> ${esc(story)}.</p>
      <div class="health-insight-grid">
        ${card(tr('How much is spent', 'Kolik se vydává'), line(tr('Share of GDP', 'Podíl na HDP'), GDP, percent), line(tr('Per person, international dollars (price differences evened out)', 'Na osobu, mezinárodní dolary (vyrovnané rozdíly v cenách)'), PERSON, dollars))}
        ${card(tr('Who pays', 'Kdo platí'), line(tr('Public budgets and compulsory insurance', 'Veřejné rozpočty a povinné pojištění'), PUBLIC, percent, 100), line(tr('Households, directly', 'Domácnosti přímo'), HOUSEHOLD, percent, 100))}
        ${card(tr('Where the money goes', 'Kam peníze míří'), line(tr('Hospitals', 'Nemocnice'), HOSPITAL, percent, 100), line(tr('Doctors’ practices and other outpatient care', 'Ordinace a další ambulantní péče'), AMBULATORY, percent, 100))}
        ${card(tr('Hospital beds', 'Nemocniční lůžka'), line(tr('Beds per 1,000 people', 'Lůžka na 1 000 obyvatel'), BEDS, beds), line(tr('Hospital spending per bed, our estimate', 'Výdaje nemocnic na lůžko, náš odhad'), PER_BED, dollars))}
      </div>
      <p class="health-note">${tr('The dark mark is the median. Bars start at zero; amounts and beds run to the highest country, shares to 100%. First place means the highest value, not the best result. Spending per bed divides the hospital part of current spending by the number of beds; it is not the budget of any one hospital.', 'Tmavá značka je medián. Pruhy začínají na nule; částky a lůžka končí u nejvyšší země, podíly u 100 %. První místo znamená nejvyšší hodnotu, ne nejlepší výsledek. Výdaje na lůžko dělí nemocniční část běžných výdajů počtem lůžek; nejde o rozpočet žádné konkrétní nemocnice.')} OECD System of Health Accounts, ${profile.year}${known(BEDS(profile)) && profile.bed_year !== profile.year ? tr(`; beds ${profile.bed_year}`, `; lůžka ${profile.bed_year}`) : ''}.</p>
      <figure class="health-opening-figure health-lower-figure"><h3>${chartTitle}</h3><p>${tr(`Of ${mapped.length} countries, the half that spends less of its GDP on health has a median of ${beds(low)} beds per 1,000 people; the half that spends more has ${beds(high)}.`, `Ze ${mapped.length} zemí má polovina, která dává na zdravotnictví menší část HDP, medián ${beds(low)} lůžka na 1 000 obyvatel; polovina s vyšším podílem má ${beds(high)}.`)}${missing ? ` ${tr(`Not on the chart: ${esc(country)}. One of the two figures is missing.`, `V grafu chybí ${esc(country)}: jeden z obou údajů nemáme.`)}` : ''}</p><div data-health-chart></div></figure>`;
    window.PSDHealthScatter?.(ROOT.querySelector('.health-lower-figure'), {
      slug: 'health-spending-hospital-beds', code: state.code, title: chartTitle, rows: mapped,
      x: { label: tr('Health spending, % of GDP', 'Výdaje na zdravotnictví, % HDP'), axis: tr('Health spending from all payers, % of GDP', 'Výdaje na zdravotnictví ze všech zdrojů, % HDP'), short: tr('Health spending, % of GDP', 'Výdaje na zdravotnictví, % HDP'), format: percent, domain: { min: 0, max: maxX }, ticks: Array.from({ length: Math.floor(maxX / 4) + 1 }, (_, index) => index * 4) },
      y: { label: tr('Hospital beds per 1,000 people', 'Nemocniční lůžka na 1 000 obyvatel'), axis: tr('Hospital beds per 1,000 people', 'Nemocniční lůžka na 1 000 obyvatel'), format: beds, domain: { min: 0, max: maxY, ticks: Array.from({ length: Math.floor(maxY / 3) + 1 }, (_, index) => index * 3) } },
      source: { name: tr('OECD System of Health Accounts; OECD, hospital beds by function', 'OECD System of Health Accounts; OECD, nemocniční lůžka podle funkce'), definition: tr('Current health expenditure from all payers as a share of GDP; total hospital beds per 1,000 people. Latest year for each country. The halves are split by spending; with an odd number of countries the middle one is left out.', 'Běžné výdaje na zdravotnictví ze všech zdrojů jako podíl HDP; nemocniční lůžka celkem na 1 000 obyvatel. Poslední rok každé země. Poloviny jsou rozdělené podle výdajů; při lichém počtu zemí je prostřední vynechaná.'), caveat: tr('Neither figure says anything about the quality or availability of care.', 'Ani jeden údaj nevypovídá o kvalitě nebo dostupnosti péče.') }
    });
  }

  addEventListener('countryprofilechange', event => { state.code = event.detail.code; state.lang = event.detail.lang === 'en' ? 'en' : 'cs'; render(); });
  fetch('/data/countries/profiles/country-health.v2.json')
    .then(response => { if (!response.ok) throw new Error(response.status); return response.json(); })
    .then(data => { state.data = data; render(); })
    .catch(error => { console.error('health insights', error); ROOT.hidden = true; });
})();
