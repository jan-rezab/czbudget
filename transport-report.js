/* Transport spending report. Page copy and source semantics only: PSDPlot owns every plotted
 * chart, and each number comes from the four published datasets named in FILES. */
(function () {
  'use strict';
  const FILES = {
    spending: '/data/countries/profiles/country-functional-budgets.v2.json',
    detail: '/data/countries/profiles/transport-budget-detail.v2.json',
    roads: '/data/road-network-history.v1.json',
    works: '/data/transport-performance.v1.json',
  };
  const COLOR = { selected: '#c93237', bar: '#171918', older: '#c4beb1', road: '#171918', rail: '#a8b63f' };
  const root = document.querySelector('#country-function-transport'), picker = document.querySelector('#deep-dive-country');
  const title = document.querySelector('#tr-title'), status = document.querySelector('#tr-status');
  if (!root || !picker) return;
  let data = null, plot = null, code = '', expanded = false;

  const english = () => document.documentElement.lang === 'en';
  const tr = (en, cs) => english() ? en : cs;
  const lang = () => english() ? 'en' : 'cs';
  const locale = () => english() ? 'en-GB' : 'cs-CZ';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const finite = value => typeof value === 'number' && Number.isFinite(value);
  const num = (value, digits = 1) => new Intl.NumberFormat(locale(), { minimumFractionDigits: digits, maximumFractionDigits: digits, signDisplay: 'negative' }).format(value).replace(/^-/, '−');
  const pct = (value, digits = 1) => num(value, digits) + (english() ? '%' : '\u00a0%');
  const plus = (value, digits = 1) => (Number(value.toFixed(digits)) > 0 ? '+' : '') + num(value, digits);
  const km = value => `${num(value, 0)} km`;
  const last = series => series?.at(-1) ?? null;
  const at = (series, year) => series?.find(point => point.year === year) ?? null;
  const text = (selector, value) => { const node = document.querySelector(selector); if (node) node.textContent = value; };
  const html = (selector, value) => { const node = document.querySelector(selector); if (node) node.innerHTML = value; };

  const name = key => window.PSDCountryNames?.name?.(key, lang()) || data?.spending.countries[key]?.[`name_${lang()}`] || key;
  const the = key => (english() && ['GBR', 'USA', 'NLD'].includes(key) ? 'the ' : '') + name(key);
  const The = key => the(key).replace(/^./, letter => letter.toUpperCase());
  const plural = key => key === 'USA' && !english();

  // ---- What the published files say -------------------------------------------------------
  const spendingOf = key => data.spending.countries[key]?.categories?.transport ?? [];
  const comparable = key => data.spending.countries[key]?.scope === 'general_government';
  const roadOf = key => data.roads.countries.find(country => country.code === key);
  const broken = point => point?.status === 'b' || Boolean(point?.quality_flags?.length);
  const provisional = point => point?.status === 'P';
  const listed = keys => new Intl.ListFormat(locale(), { type: 'conjunction' }).format(keys.map(the).sort((a, b) => a.localeCompare(b, locale())));
  function ranking() {
    const all = Object.keys(data.spending.countries).filter(key => comparable(key) && last(spendingOf(key)));
    const year = Math.max(...all.map(key => last(spendingOf(key)).year));
    return { year, rows: all.filter(key => last(spendingOf(key)).year === year).map(key => ({ code: key, value: last(spendingOf(key)).pct_gdp, early: provisional(last(spendingOf(key))) }))
      .sort((a, b) => b.value - a.value).map((row, index) => ({ ...row, rank: index + 1 })) };
  }
  // A growth figure may never cross a year in which the counting method changed.
  function motorwayGrowth(series, from) {
    const end = last(series); if (!end) return null;
    const lastBreak = series.filter(point => broken(point) && point.year > from).at(-1);
    const start = lastBreak || at(series, from);
    return start && start.km && start.year < end.year ? { from: start.year, to: end.year, pct: (end.km / start.km - 1) * 100, cut: Boolean(lastBreak), marked: lastBreak?.status === 'b', jump: lastBreak?.annual_net_change_km ?? null } : null;
  }
  function motorways(key) {
    const road = roadOf(key), series = road?.motorways?.series ?? [], end = last(series); if (!end) return null;
    const roads = last(road.road_network?.series), usable = roads && road.road_network.freshness === 'current' && !broken(roads) && Math.abs(roads.year - end.year) <= 1;
    const five = at(series, end.year - 5), crossed = series.some(point => broken(point) && point.year > end.year - 5);
    return { code: key, end, series, net: broken(end) || !at(series, end.year - 1) ? null : end.annual_net_change_km, five: five?.km && !crossed ? (end.km / five.km - 1) * 100 : null, share: usable ? end.km / roads.km * 100 : null };
  }
  function works(key) {
    const money = data.works.countries[key]?.infrastructure_spending; if (!money) return null;
    const series = mode => ({ build: money[mode].investment_constant_eur ?? [], keep: money[mode].maintenance_constant_eur ?? [] });
    const road = series('road'), rail = series('rail');
    const pair = mode => mode.build.map(point => point.year).filter(year => at(mode.keep, year)).at(-1) ?? null;
    const roadYear = pair(road), railYear = pair(rail);
    const both = road.build.map(point => point.year).filter(year => at(road.keep, year) && at(rail.build, year) && at(rail.keep, year)).at(-1) ?? null;
    return { road, rail, roadYear, railYear, both };
  }
  const NEWEST = () => Math.max(...Object.keys(data.works.countries).map(key => works(key)?.both ?? 0));
  // Investment and upkeep are compared only within one year. Roads and rail are combined when
  // one recent year has all four figures; otherwise the page shows the mode that has a pair.
  function balance(key) {
    const w = works(key); if (!w) return null;
    const newest = NEWEST(), recent = year => year && year >= newest - 5;
    const make = (modes, year) => {
      const value = (mode, side) => modes.includes(mode) ? at(w[mode][side], year).value / 1e9 : null;
      const parts = { build: { road: value('road', 'build'), rail: value('rail', 'build') }, keep: { road: value('road', 'keep'), rail: value('rail', 'keep') } };
      const sum = side => (parts[side].road ?? 0) + (parts[side].rail ?? 0);
      return { modes, year, parts, build: sum('build'), keep: sum('keep'), ratio: sum('build') / sum('keep'), share: sum('keep') / (sum('build') + sum('keep')) * 100, old: year < newest - 2 };
    };
    if (recent(w.both)) return make(['road', 'rail'], w.both);
    const single = [['road', w.roadYear], ['rail', w.railYear]].filter(([, year]) => year).sort((a, b) => b[1] - a[1])[0];
    if (single) return make([single[0]], single[1]);
    const road = last(w.road.build), rail = last(w.rail.build);
    return road || rail ? { investmentOnly: true, road, rail } : null;
  }

  // ---- Words that depend on the figures ----------------------------------------------------
  const EN_ORDER = ['', '', 'second-', 'third-', 'fourth-', 'fifth-', 'sixth-', 'seventh-', 'eighth-', 'ninth-', 'tenth-'];
  const CS_ORDER = ['', '', 'druhý ', 'třetí ', 'čtvrtý ', 'pátý ', 'šestý ', 'sedmý ', 'osmý ', 'devátý ', 'desátý '];
  const suffix = n => n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th';
  function place(rank, count) {
    const low = count - rank + 1;
    if (low <= 3) return tr(`the ${EN_ORDER[low]}lowest share`, `${CS_ORDER[low]}nejnižší podíl`);
    if (rank <= 10) return tr(`the ${EN_ORDER[rank]}highest share`, `${CS_ORDER[rank]}nejvyšší podíl`);
    return tr(`the ${rank}${suffix(rank)}-highest share`, `${rank}. nejvyšší podíl`);
  }
  const scopeNote = key => key === 'USA' ? tr('federal budget only', 'jen federální rozpočet') : key === 'UKR' ? tr('consolidated state and local budgets', 'konsolidovaný státní a místní rozpočet') : tr('different scope', 'jiný rozsah');
  function headline(list) {
    const row = list.rows.find(item => item.code === code), point = last(spendingOf(code));
    if (!point) return tr(`No comparable transport spending for ${the(code)} yet`, `${name(code)}: srovnatelné výdaje na dopravu zatím chybí`);
    const spends = tr(`${The(code)} spends ${pct(point.pct_gdp)} of GDP on transport`, `${name(code)} ${plural(code) ? 'vydávají' : 'vydává'} na dopravu ${pct(point.pct_gdp)} HDP`);
    if (row) return tr(`${spends}, ${place(row.rank, list.rows.length)} of ${list.rows.length} countries`, `${spends}, ${place(row.rank, list.rows.length)} z ${list.rows.length} zemí`);
    return code === 'USA' ? tr('The US federal budget spends ' + pct(point.pct_gdp) + ' of GDP on transport', 'Federální rozpočet USA vydává na dopravu ' + pct(point.pct_gdp) + ' HDP') : spends;
  }
  // Amounts arrive in millions; a part is written on the same scale as its total.
  const scaled = (value, reference) => Math.abs(reference) >= 1000 ? num(value / 1000, Math.abs(reference) < 10000 ? 2 : 1) : num(value, 0);
  const money = (value, currency, reference = value) => {
    const unit = Math.abs(reference) >= 1000 ? tr('bn', 'mld.') : tr('m', 'mil.');
    return currency === 'EUR' && english() ? `€${scaled(value, reference)}${unit}`.replace('€−', '−€') : `${scaled(value, reference)}\u00a0${unit}\u00a0${currency === 'EUR' ? '€' : currency}`;
  };
  const euros = value => tr(`€${num(value, 2)}bn`, `${num(value, 2)} mld. €`);
  const modeName = mode => mode === 'road' ? tr('Roads', 'Silnice') : tr('Rail', 'Železnice');
  function balanceTitle(b) {
    if (!b) return tr('Investment and upkeep', 'Investice a údržba');
    if (b.investmentOnly) return tr('Upkeep spending is missing', 'Výdaje na údržbu chybí');
    const r = b.ratio, lead = b.modes.length === 1 ? `${modeName(b.modes[0])}: ` : '';
    const words = r < 0.87 ? tr('upkeep gets more than investment', 'údržba dostává víc než investice')
      : r <= 1.15 ? tr('investment and upkeep get about the same', 'investice a údržba dostávají přibližně stejně')
      : r > 1.85 && r < 2.15 ? tr('investment gets about twice as much as upkeep', 'investice dostávají asi dvakrát víc než údržba')
      : tr(`investment gets ${num(r)} times as much as upkeep`, `investice dostávají ${num(r)}krát víc než údržba`);
    const whole = lead + words + (b.old ? `, ${b.year}` : '');
    return whole.replace(/^./, letter => letter.toUpperCase());
  }

  // ---- Source names in the language of the page --------------------------------------------
  const SOURCE_WORDS = [
    ['Annual government expenditure by function (COFOG)', 'Roční vládní výdaje podle funkce (COFOG)'], ['General government expenditure by function (COFOG)', 'Výdaje vládních institucí podle funkce (COFOG)'],
    ['General government expenditure by function', 'Výdaje vládních institucí podle funkce'], ['functional expenditure API', 'API výdajů podle funkce'], ['Budget of Ukraine 2015–2017', 'Rozpočet Ukrajiny 2015–2017'],
    ['Historical Tables, Table 3.1', 'Historické tabulky, tabulka 3.1'], ['Historical Tables', 'Historické tabulky'], ['nominal GDP', 'nominální HDP'],
    ['Transport infrastructure investment and maintenance spending', 'Investice do dopravní infrastruktury a její údržba'], ['railway transport database', 'databáze železniční dopravy'], ['Rail Market Monitoring', 'Sledování železničního trhu'],
    ['length of road network by category', 'délka silniční sítě podle kategorie'], ['length of motorways and E-roads', 'délka dálnic a evropských silnic'],
    ['strategic data panels', 'přehledy strategických dat'], ['annual construction programmes', 'roční stavební programy'], ['national-road condition report', 'zpráva o stavu národních silnic'], ['financing plans', 'finanční plány'],
    ['transport project pipeline', 'přehled dopravních projektů'], ['expenditure by COFOG function', 'výdaje podle COFOG'], ['road condition and maintenance tables', 'tabulky stavu a údržby silnic'], ['transport expenditure TSGB13', 'výdaje na dopravu TSGB13'],
    ['ZEB road-condition assessment', 'hodnocení stavu vozovek ZEB'], ['national rail GIS and APIs', 'národní železniční GIS a API'], ['indexed unit costs', 'indexované jednotkové náklady'], ['pavement-condition reports', 'zprávy o stavu vozovek'],
    ['mobility open data', 'otevřená data o mobilitě'], ['Country and Regional Analysis', 'analýza zemí a regionů'], ['transport', 'doprava'], ['expenditure by function', 'výdaje podle funkce'], ['railway statistics', 'železniční statistika'], ['statistics', 'statistika'],
    ['budget statistics', 'rozpočtová statistika'], ['road-project ex-post evaluations', 'zpětná hodnocení silničních projektů'], ['open data', 'otevřená data'], ['infrastructure investment and maintenance', 'investice do infrastruktury a údržba'],
    ['Network Rail finance', 'finance Network Rail'], ['procurement API', 'API veřejných zakázek'], ['Mobility Fund budget 2026', 'rozpočet Fondu mobility 2026'], ['public finance', 'veřejné finance'], ['general government revenue and expenditure', 'příjmy a výdaje vládních institucí'],
    ['Local Data Bank', 'Banka místních dat'], ['financial-statistics open data', 'otevřená data finanční statistiky'], ['harmonised fiscal statistics', 'harmonizovaná fiskální statistika'], ['open traffic API', 'otevřené dopravní API'], ['pavement condition PMS', 'stav vozovek PMS'],
    ['state and local finances', 'finance států a obcí'], ['classification and API', 'klasifikace a API'], ['expenditure', 'výdaje'], ['municipal maintenance guidance', 'metodika údržby pro obce'], ['road projects', 'silniční projekty'], ['national-road maintenance spending', 'výdaje na údržbu národních silnic'],
    ['Government finance statistics', 'Vládní finanční statistika'], ['construction project leaflets', 'informační letáky staveb'], ['signed construction contract', 'podepsaná smlouva o stavbě'], ['construction start and contract value', 'zahájení stavby a cena smlouvy'],
    ['northern Prague ring preparation', 'příprava severní části Pražského okruhu'], ['contract announcement', 'oznámení smlouvy'], ['projects in construction', 'projekty ve výstavbě'], ['Roads and Traffic 2017', 'Silnice a doprava 2017'],
  ];
  const PUBLISHERS = [['Government of the Netherlands', 'Vláda Nizozemska'], ['Hellenic Statistical Authority', 'Řecký statistický úřad'], ['Ministry of Finance Japan', 'Ministerstvo financí Japonska'], ['Ministry of Finance of Ukraine', 'Ministerstvo financí Ukrajiny'], ['Ministry of Infrastructure and Transport Greece', 'Ministerstvo infrastruktury a dopravy Řecka'], ['Ministry of Transport', 'Ministerstvo dopravy'], ['Ministry', 'Ministerstvo'], ['National Transport Plan', 'Národní dopravní plán'], ['European Commission', 'Evropská komise'], ['IMF World Economic Outlook', 'MMF World Economic Outlook']];
  function sourceName(raw) {
    const from = english() ? 1 : 0, to = english() ? 0 : 1, swap = (list, value) => list.find(item => item[from].toLocaleLowerCase() === value.toLocaleLowerCase())?.[to] ?? value;
    const [publisher, ...rest] = String(raw).split(/ (?:·|—) /);
    return [swap(PUBLISHERS, publisher), ...rest.map(part => swap(SOURCE_WORDS, part))].join(' · ');
  }
  const link = (url, label) => `<a href="${esc(url)}" target="_blank" rel="noreferrer">${esc(label)}</a>`;
  const links = sources => [...new Map((sources ?? []).filter(item => item.url).map(item => [item.url, item])).values()].map(item => `<li>${link(item.url, sourceName(item.title))}</li>`).join('');

  // ---- Shared drawing helpers --------------------------------------------------------------
  const SPENDING_SOURCE = () => ({ name: 'OECD, Eurostat', url: 'https://ec.europa.eu/eurostat/databrowser/view/gov_10a_exp/default/table', table: 'COFOG 04.5 · DF_TABLE11, gov_10a_exp', extracted: (data.spending.generated_at || '').slice(0, 10) || null,
    definition: tr('General government expenditure on transport: roads, rail, water, air and other transport.', 'Výdaje vládních institucí na dopravu: silniční, železniční, vodní, leteckou a další.'),
    caveat: tr('GDP comes from the IMF World Economic Outlook. The United States and Ukraine use a different scope and are not ranked.', 'HDP je z MMF World Economic Outlook. USA a Ukrajina mají jiný rozsah dat a do pořadí nepatří.') });
  const WORKS_SOURCE = () => ({ name: 'OECD ITF', url: data.works.sources?.[0]?.url, table: tr('Transport infrastructure investment and maintenance spending', 'Investice do dopravní infrastruktury a její údržba'), extracted: (data.works.generated_at || '').slice(0, 10) || null,
    definition: tr('Investment and maintenance of road and rail infrastructure, constant 2015 euros.', 'Investice do silniční a železniční infrastruktury a její údržba, stálé ceny roku 2015 v eurech.'), caveat: tr('Shares are calculated by Public Spending Data.', 'Podíly počítá Public Spending Data.') });
  const ROAD_SOURCE = () => ({ name: 'Eurostat, FHWA', url: data.roads.sources?.[1]?.url || data.roads.sources?.[0]?.url, table: tr('Length of motorways', 'Délka dálnic'), extracted: (data.roads.generated_at || '').slice(0, 10) || null,
    definition: tr('Reported length of motorways at the end of the year.', 'Vykázaná délka dálnic na konci roku.'), caveat: tr('The United States figure is the Interstate network.', 'Údaj USA je síť mezistátních dálnic (Interstate).') });
  function mount(id) {
    const host = document.querySelector(`[data-tr-chart="${id}"]`), box = document.createElement('div');
    host.querySelectorAll('.psd-shared-plot').forEach(node => node.__psdChartCleanup?.());
    host.replaceChildren(box);
    return box;
  }
  function clear(id) { const host = document.querySelector(`[data-tr-chart="${id}"]`); host.querySelectorAll('.psd-shared-plot').forEach(node => node.__psdChartCleanup?.()); host.replaceChildren(); }
  const show = (selector, on) => { const node = document.querySelector(selector); if (node) node.hidden = !on; };
  function register(id, box, label, unit, columns, rows, source, exports = ['csv']) {
    window.PSDChart?.register({ slug: `transport-${id}`, el: box, title: () => label, unit, columns, rows: () => rows, source, embeddable: false, exports });
  }
  function columnsChart(id, label, unit, rows, field, format, source, extra = {}) {
    const box = mount(id), area = document.createElement('div'); box.append(area);
    const drawn = plot.render(area, { type: 'column', rows, fields: [{ key: field.key, label: field.label, color: COLOR.bar }], locale: locale(), title: label, labelTitle: tr('Year', 'Rok'), unit, height: 300, format, ...extra });
    register(id, box, label, unit, drawn.accessor.columns, drawn.accessor.rows(), source, ['csv', 'png']);
  }
  // Horizontal bars with every value printed. The figures are the text, the bar is decoration.
  const bars = rows => {
    const top = Math.max(...rows.map(row => row.value), 0) || 1;
    return `<ul class="tr-bars">${rows.map(row => `<li${row.selected ? ' class="is-selected"' : ''}><span>${esc(row.label)}${row.hint ? `<small>${esc(row.hint)}</small>` : ''}</span><i aria-hidden="true"><b style="width:${Math.max(0, row.value / top * 100).toFixed(2)}%"></b></i><strong>${esc(row.show)}</strong>${row.extra ? `<em>${esc(row.extra)}</em>` : ''}</li>`).join('')}</ul>`;
  };
  function table(columns, rows, label) {
    return `<div class="tr-scroll" tabindex="0" role="region" aria-label="${esc(label)}"><table><thead><tr>${columns.map(column => `<th scope="col">${esc(column.label)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr${row.code === code ? ' class="is-selected"' : ''}>${columns.map((column, index) => {
      const value = row[column.key], shown = value == null ? '—' : column.show ? column.show(value, row) : value;
      const order = finite(value) ? value : value?.value;
      return index ? `<td${finite(order) ? ` data-sort-value="${order}"` : ''}>${esc(shown)}</td>` : `<th scope="row" data-sort-value="${esc(shown)}">${esc(shown)}</th>`;
    }).join('')}</tr>`).join('')}</tbody></table></div>`;
  }

  // ---- 1 Country ranking ---------------------------------------------------------------------
  function drawRanking(list) {
    const label = tr(`Transport spending, % of GDP, ${list.year}`, `Výdaje na dopravu, % HDP, ${list.year}`), focused = document.activeElement?.closest?.('.tr-rank')?.dataset.code;
    text('#tr-ranking-title', label);
    const box = mount('ranking'), top = list.rows[0].value, mine = list.rows.find(row => row.code === code), count = list.rows.length;
    const near = row => row.rank <= 3 || mine && Math.abs(row.rank - mine.rank) <= 1;
    const say = row => tr(`${The(row.code)}: ${pct(row.value)} of GDP, ${row.rank}${suffix(row.rank)} of ${count}${row.early ? ', provisional' : ''}`, `${name(row.code)}: ${pct(row.value)} HDP, ${row.rank}. z ${count}${row.early ? ', předběžný údaj' : ''}`);
    const point = last(spendingOf(code));
    const rest = mine ? say(mine) : point ? tr(`${The(code)}: ${pct(point.pct_gdp)} of GDP, ${scopeNote(code)}, not ranked`, `${name(code)}: ${pct(point.pct_gdp)} HDP, ${scopeNote(code)}, mimo pořadí`) : tr(`${The(code)}: no comparable figure`, `${name(code)}: srovnatelný údaj chybí`);
    box.innerHTML = `<div class="tr-ranking${expanded ? ' is-expanded' : ''}" role="group" aria-label="${esc(label)}" style="--count:${count}">${list.rows.map((row, index) => `<button type="button" class="tr-rank${row.code === code ? ' is-selected' : ''}${near(row) ? '' : ' is-far'}" data-code="${row.code}" aria-pressed="${row.code === code}" aria-label="${esc(say(row))}" tabindex="${(mine ? row.code === code : !index) ? 0 : -1}" style="--v:${(row.value / top).toFixed(4)}"><span class="tr-rank-place">${row.rank}.</span><span class="tr-rank-name">${esc(name(row.code))}</span><span class="tr-rank-track"><i></i></span><b>${num(row.value)}</b></button>`).join('')}</div>
      <button type="button" class="tr-more">${esc(expanded ? tr('Show fewer', 'Zobrazit méně') : tr(`Show all ${count}`, `Zobrazit všech ${count}`))}</button><p class="tr-readout">${esc(rest)}</p>`;
    const items = [...box.querySelectorAll('.tr-rank')], readout = box.querySelector('.tr-readout');
    const inspect = item => { readout.textContent = item ? say(list.rows.find(row => row.code === item.dataset.code)) : rest; };
    for (const item of items) {
      item.addEventListener('pointerenter', () => inspect(item)); item.addEventListener('pointerleave', () => inspect(null));
      item.addEventListener('focus', () => inspect(item)); item.addEventListener('blur', () => inspect(null));
      item.addEventListener('click', () => { picker.value = item.dataset.code; picker.dispatchEvent(new Event('change', { bubbles: true })); });
      item.addEventListener('keydown', event => {
        if (event.key === 'Escape') { inspect(null); return; }
        const shown = items.filter(node => node.offsetParent), here = shown.indexOf(item);
        const next = { ArrowRight: here + 1, ArrowDown: here + 1, ArrowLeft: here - 1, ArrowUp: here - 1, Home: 0, End: shown.length - 1 }[event.key];
        if (next === undefined || !shown[next]) return;
        event.preventDefault(); items.forEach(node => { node.tabIndex = -1; }); shown[next].tabIndex = 0; shown[next].focus();
      });
    }
    box.querySelector('.tr-more').addEventListener('click', event => {
      expanded = !expanded; box.querySelector('.tr-ranking').classList.toggle('is-expanded', expanded);
      event.target.textContent = expanded ? tr('Show fewer', 'Zobrazit méně') : tr(`Show all ${count}`, `Zobrazit všech ${count}`);
    });
    register('ranking', box, label, tr('% of GDP', '% HDP'), [{ key: 'rank', label: tr('Rank', 'Pořadí'), numeric: true }, { key: 'name', label: tr('Country', 'Země') }, { key: 'value', label: tr('% of GDP', '% HDP'), numeric: true }], list.rows.map(row => ({ rank: row.rank, name: name(row.code), value: row.value })), SPENDING_SOURCE());
    const early = list.rows.filter(row => row.early).map(row => row.code), edition = (last(spendingOf('CZE'))?.gdp_source?.dataset || '').match(/(\w+) (\d{4})$/), months = { April: 'duben', October: 'říjen' };
    text('#tr-ranking-note', tr(`Central, regional and local government together. Order based on unrounded values.${early.length ? ` Provisional: ${listed(early)}.` : ''} The United States and Ukraine are not ranked, because their figures cover something else. Sources: OECD, Eurostat; GDP from the IMF${edition ? ` (${edition[1]} ${edition[2]})` : ''}.`, `Stát, kraje a obce dohromady. Pořadí podle nezaokrouhlených hodnot.${early.length ? ` Předběžné údaje: ${listed(early)}.` : ''} USA a Ukrajina v pořadí nejsou, jejich údaje mají jiný rozsah. Zdroje: OECD, Eurostat; HDP z MMF${edition ? ` (${months[edition[1]] || edition[1]} ${edition[2]})` : ''}.`));
    if (focused) box.querySelector(`.tr-rank[data-code="${focused}"]`)?.focus({ preventScroll: true });
  }
  function drawIntro() {
    const gdp = tr('GDP is the value of everything the economy produces in a year.', 'HDP je hodnota všeho, co ekonomika za rok vyprodukuje.');
    const covers = !last(spendingOf(code)) ? tr('The chart shows the countries that report transport spending in the same way.', 'Graf ukazuje země, které výdaje na dopravu vykazují stejným způsobem.')
      : code === 'USA' ? tr('The figure covers the federal budget only. What states and cities spend is not included.', 'Údaj zahrnuje jen federální rozpočet. Výdaje států a měst v něm nejsou.')
      : code === 'UKR' ? tr('The figure covers the combined state and local budgets, not the full public sector used for the other countries.', 'Údaj zahrnuje spojený státní a místní rozpočet, ne celý veřejný sektor jako u ostatních zemí.')
      : tr('The figure covers all public spending on roads, railways and other transport: investment, running costs, pay and subsidies.', 'Údaj zahrnuje všechny veřejné výdaje na silnice, železnice a další dopravu: investice, provoz, mzdy i dotace.');
    text('#tr-intro', `${covers} ${gdp}`);
  }
  function drawFacts(b, m) {
    const facts = [], record = last(data.detail.countries[code]?.records);
    if (record?.components.investment > 0) facts.push(['#budget-detail', pct(record.components.investment / record.total * 100), tr(`of the money is direct investment: ${data.detail.countries[code].currency === 'EUR' ? money(record.components.investment, 'EUR', record.total) : scaled(record.components.investment, record.total)} of ${money(record.total, data.detail.countries[code].currency)}, ${record.year}`, `peněz jsou přímé investice: ${scaled(record.components.investment, record.total)} z ${money(record.total, data.detail.countries[code].currency)}, ${record.year}`)]);
    if (b && !b.investmentOnly) {
      const what = b.modes.length === 2 ? tr('roads and rail', 'silnic a železnic') : b.modes[0] === 'road' ? tr('roads', 'silnic') : tr('railways', 'železnic');
      facts.push(['#build-maintain', tr(`€${num(b.build, 2)}bn vs €${num(b.keep, 2)}bn`, `${num(b.build, 2)} vs. ${num(b.keep, 2)} mld. €`), tr(`investment against upkeep of ${what}, ${b.year}, in 2015 prices`, `investice proti údržbě ${what}, ${b.year}, v cenách roku 2015`)]);
    }
    if (m) facts.push(['#performance', km(m.end.km), (code === 'USA' ? tr(`of Interstate motorways in ${m.end.year}`, `mezistátních dálnic v roce ${m.end.year}`) : tr(`of motorways in ${m.end.year}`, `dálnic v roce ${m.end.year}`)) + (finite(m.net) && Math.abs(m.net) >= 0.5 ? m.net > 0 ? tr(`, a net ${num(m.net, 0)} km more than in ${m.end.year - 1}`, `, čistě o ${num(m.net, 0)} km víc než v roce ${m.end.year - 1}`) : tr(`, a net ${num(-m.net, 0)} km less than in ${m.end.year - 1}`, `, čistě o ${num(-m.net, 0)} km méně než v roce ${m.end.year - 1}`) : finite(m.net) ? tr(', the same as a year earlier', ', stejně jako o rok dřív') : '')]);
    const series = spendingOf(code), end = last(series);
    if (facts.length < 3 && end) { const change = end.pct_gdp - series[0].pct_gdp; facts.push(['#trend', `${plus(change)} ${tr('pp', 'p. b.')}`, tr(`change in the share of GDP since ${series[0].year}`, `změna podílu na HDP od roku ${series[0].year}`)]); }
    html('#tr-facts', facts.map(([href, value, label]) => `<a href="${href}"><strong>${esc(value)}</strong><span>${esc(label)}</span></a>`).join(''));
    show('#tr-facts', facts.length > 0);
  }

  // ---- 2 Ten years ---------------------------------------------------------------------------
  function drawTrend() {
    const series = spendingOf(code), first = series[0], end = last(series);
    show('#trend .tr-figure', Boolean(end));
    if (!end) { clear('trend'); html('#tr-trend-copy', esc(tr(`We have no comparable ten-year series for ${the(code)}.`, `${name(code)}: srovnatelnou desetiletou řadu nemáme.`))); return; }
    const span = `${name(code)}, ${tr('% of GDP', '% HDP')}, ${first.year}–${end.year}`, early = series.filter(provisional).map(point => point.year);
    text('#tr-trend-title', span);
    text('#tr-trend-note', tr('The share can rise because spending grew or because the economy shrank.', 'Podíl může vzrůst proto, že výdaje stouply, nebo proto, že se ekonomika zmenšila.') + (early.length ? ' ' + tr(`Provisional: ${early.length > 1 ? `${early[0]}–${early.at(-1)}` : early[0]}.`, `Předběžné údaje: ${early.length > 1 ? `${early[0]}–${early.at(-1)}` : early[0]}.`) : '') + ' ' + (code === 'USA' ? tr('Source: US Office of Management and Budget.', 'Zdroj: rozpočtový úřad USA (OMB).') : code === 'UKR' ? tr('Source: Ministry of Finance of Ukraine, Open Budget.', 'Zdroj: Ministerstvo financí Ukrajiny, Open Budget.') : tr('Sources: OECD, Eurostat; GDP from the IMF.', 'Zdroje: OECD, Eurostat; HDP z MMF.')));
    const change = Number((end.pct_gdp - first.pct_gdp).toFixed(1)), average = series.reduce((sum, point) => sum + point.pct_gdp, 0) / series.length;
    const moved = change === 0 ? tr(`the same as in ${first.year}`, `stejně jako v roce ${first.year}`) : tr(`${num(Math.abs(change))} percentage points ${change > 0 ? 'more' : 'less'} than in ${first.year}`, `o ${num(Math.abs(change))} procentního bodu ${change > 0 ? 'víc' : 'méně'} než v roce ${first.year}`);
    const scope = comparable(code) ? '' : ' ' + tr(`The figure covers the ${scopeNote(code)}, so it is not ranked with the other countries.`, `Údaj zahrnuje ${scopeNote(code)}, proto do pořadí ostatních zemí nepatří.`);
    html('#tr-trend-copy', esc(tr(`${The(code)} spent ${pct(end.pct_gdp)} of GDP in ${end.year}, ${moved}. The average for the ten years is ${pct(average)}.`, `${name(code)}: v roce ${end.year} výdaje ${pct(end.pct_gdp)} HDP, ${moved}. Průměr za deset let je ${pct(average)}.`) + scope));
    columnsChart('trend', `${name(code)}, ${first.year}–${end.year}`, tr('% of GDP', '% HDP'), series.map(point => ({ label: point.year, share: point.pct_gdp })), { key: 'share', label: tr('Share of GDP', 'Podíl na HDP') }, value => pct(value), SPENDING_SOURCE(), { axisFormat: value => pct(value, Number.isInteger(value) ? 0 : 1) });
  }

  // ---- 3 What the money buys -----------------------------------------------------------------
  function drawBudget() {
    const country = data.detail.countries[code], record = last(country?.records), ok = country?.coverage === 'available' && record;
    show('#tr-budget', Boolean(ok));
    if (!ok) {
      clear('levels'); clear('components'); clear('investment');
      html('#tr-budget-copy', esc(tr(`Eurostat has no breakdown for ${the(code)}.`, `${name(code)}: Eurostat členění výdajů nemá.`)));
      return;
    }
    const names = { investment: tr('Direct investment', 'Přímé investice'), operations: tr('Purchases and running costs', 'Nákupy a provoz'), payroll: tr('Pay', 'Mzdy'), subsidies: tr('Subsidies', 'Dotace'), capital_transfers: tr('Investment grants to others', 'Investiční transfery jiným'), other: tr('Other', 'Ostatní') };
    const hints = { investment: tr('assets the public sector buys or builds itself', 'majetek, který veřejný sektor sám staví nebo kupuje'), operations: tr('goods and services for day-to-day work', 'zboží a služby pro běžný chod'), payroll: tr('public employees, with contributions', 'zaměstnanci veřejného sektoru včetně odvodů'), subsidies: tr('current payments to companies', 'běžné platby firmám'), capital_transfers: tr('money for investment by someone else', 'peníze na investice někoho jiného'), other: tr('the rest of the total', 'zbytek do celku') };
    const parts = Object.keys(names).filter(key => finite(record.components[key])).map(key => ({ key, label: names[key], value: record.components[key], share: record.components[key] / record.total * 100 })).sort((a, b) => (a.key === 'other') - (b.key === 'other') || b.value - a.value);
    const [one, two, three] = parts, lower = value => value.replace(/^./, letter => letter.toLowerCase());
    html('#tr-budget-copy', esc(tr(`Of ${money(record.total, country.currency)} in ${record.year}, ${pct(one.share)} went on ${lower(one.label)}, ${pct(two.share)} on ${lower(two.label)} and ${pct(three.share)} on ${lower(three.label)}.`, `Rok ${record.year}, celkem ${money(record.total, country.currency)}: ${lower(one.label)} ${pct(one.share)}, ${lower(two.label)} ${pct(two.share)}, ${lower(three.label)} ${pct(three.share)}.`)));
    const amount = value => money(value, country.currency, record.total), box = mount('components'), label = tr(`Transport spending by type, ${record.year}`, `Výdaje na dopravu podle druhu, ${record.year}`);
    text('#tr-components-title', label);
    box.innerHTML = bars(parts.map(part => ({ label: part.label, hint: hints[part.key], value: part.value, show: amount(part.value), extra: pct(part.share) })));
    register('components', box, label, `${tr('million', 'mil.')} ${country.currency}`, [{ key: 'label', label: tr('Type', 'Druh') }, { key: 'value', label: `${tr('million', 'mil.')} ${country.currency}`, numeric: true }, { key: 'share', label: tr('% of total', '% celku'), numeric: true }], parts.map(part => ({ label: part.label, value: part.value, share: Number(part.share.toFixed(2)) })), SPENDING_SOURCE());

    const levelNames = { central: tr('Central government', 'Ústřední vláda'), state: tr('State governments', 'Vlády spolkových zemí a regionů'), local: tr('Local government', 'Obce a kraje'), social_security: tr('Social security funds', 'Fondy sociálního zabezpečení') };
    const levels = Object.entries(record.levels ?? {}).filter(([, value]) => finite(value) && value !== 0).map(([key, value]) => ({ label: levelNames[key], value })), sum = levels.reduce((total, level) => total + level.value, 0), over = sum - record.total;
    text('#tr-levels-title', tr(`Who spends it, ${record.year}`, `Kdo peníze vydává, ${record.year}`));
    if (levels.length) {
      const levelBox = mount('levels'); levelBox.innerHTML = bars(levels.map(level => ({ ...level, show: amount(level.value) })));
      register('levels', levelBox, tr('Transport spending by level of government', 'Výdaje na dopravu podle úrovně vlády'), `${tr('million', 'mil.')} ${country.currency}`, [{ key: 'label', label: tr('Level', 'Úroveň') }, { key: 'value', label: `${tr('million', 'mil.')} ${country.currency}`, numeric: true }], levels, SPENDING_SOURCE());
    } else clear('levels');
    html('#tr-levels-note', esc(!levels.length ? tr('Eurostat has no split by level of government here.', 'Eurostat zde členění podle úrovně vlády nemá.')
      : over / record.total > 0.005 ? tr(`The levels add up to ${amount(sum)}, which is ${amount(over)} more than the total. Money that one level passes to another is counted at both.`, `Součet úrovní je ${amount(sum)}, o ${amount(over)} víc než celek. Peníze, které jedna úroveň převede druhé, se počítají u obou.`)
      : tr('The levels add up to the total.', 'Součet úrovní odpovídá celku.')));

    const history = country.records.filter(item => finite(item.components.investment)), pace = tr('Direct investment, % of transport spending', 'Přímé investice, % výdajů na dopravu');
    text('#tr-investment-title', pace);
    columnsChart('investment', pace, '%', history.map(item => ({ label: item.year, share: item.components.investment / item.total * 100 })), { key: 'share', label: tr('Direct investment', 'Přímé investice') }, value => pct(value), SPENDING_SOURCE(), { height: 250, axisFormat: value => pct(value, 0) });
  }

  // ---- 4 Build or maintain -------------------------------------------------------------------
  function drawBalance(b) {
    text('#tr-balance-title', balanceTitle(b));
    const drawable = b && !b.investmentOnly; show('#tr-balance-figure', Boolean(drawable));
    if (!b) html('#tr-balance-copy', esc(tr(`We have no figures on investment and upkeep of roads and rail for ${the(code)}.`, `${name(code)}: údaje o investicích do silnic a železnic a o jejich údržbě nemáme.`)));
    else if (b.investmentOnly) html('#tr-balance-copy', esc([[b.road, 'road'], [b.rail, 'rail']].filter(([point]) => point).map(([point, mode]) => `${modeName(mode)}: ${euros(point.value / 1e9)} ${tr('of investment in', 'investic v roce')} ${point.year}.`).join(' ') + ' ' + tr('There is no upkeep figure for a comparable year. Constant 2015 prices.', 'Údaj o údržbě za srovnatelný rok chybí. Stálé ceny roku 2015.')));
    else html('#tr-balance-copy', esc(tr(`${The(code)}, ${b.year}: ${euros(b.build)} went on investment and ${euros(b.keep)} on upkeep, in constant 2015 prices. Upkeep keeps the existing network usable. Investment builds new roads and lines, and it also pays for renewal and major repairs.`, `${name(code)}, ${b.year}: na investice ${euros(b.build)}, na údržbu ${euros(b.keep)}, ve stálých cenách roku 2015. Údržba drží stávající síť v provozu. Investice jsou nové silnice a tratě, ale i obnova a velké opravy.`) + (b.modes.length === 1 ? ' ' + tr(`No recent year has all the figures for both roads and rail, so only ${b.modes[0] === 'road' ? 'roads' : 'rail'} can be compared.`, `Žádný nedávný rok nemá všechny údaje pro silnice i železnice, srovnat jde jen ${b.modes[0] === 'road' ? 'silnice' : 'železnici'}.`) : '')));
    if (drawable) {
      const label = tr(`Investment and upkeep, € billion in 2015 prices, ${b.year}`, `Investice a údržba, mld. € v cenách roku 2015, ${b.year}`), top = Math.max(b.build, b.keep), box = mount('balance');
      text('#tr-balance-chart-title', label);
      const line = (side, heading, total) => `<li><span>${esc(heading)}</span><div style="width:${(total / top * 100).toFixed(2)}%">${b.modes.map((mode, index) => {
        // A figure is never cut short: a narrow last part prints past its end, any other narrow part leaves it to the table.
        const narrow = b.parts[side][mode] / top < 0.16, room = index === b.modes.length - 1 && total / top < 0.8;
        return `<i class="is-${mode}${narrow && room ? ' is-narrow' : ''}" style="flex:${b.parts[side][mode].toFixed(4)}">${narrow && !room ? '' : `<b>${num(b.parts[side][mode], 2)}</b>`}</i>`;
      }).join('')}</div><strong>${esc(euros(total))}</strong></li>`;
      box.innerHTML = `<ul class="tr-legend">${b.modes.map(mode => `<li><i class="is-${mode}"></i>${esc(modeName(mode))}</li>`).join('')}</ul><ul class="tr-stack">${line('build', tr('Investment', 'Investice'), b.build)}${line('keep', tr('Upkeep', 'Údržba'), b.keep)}</ul>`;
      const field = side => ({ road: b.parts[side].road, rail: b.parts[side].rail });
      register('balance', box, label, tr('€ billion, 2015 prices', 'mld. €, ceny 2015'), [{ key: 'label', label: tr('Use', 'Účel') }, { key: 'road', label: modeName('road'), numeric: true }, { key: 'rail', label: modeName('rail'), numeric: true }], [{ label: tr('Investment', 'Investice'), ...field('build') }, { label: tr('Upkeep', 'Údržba'), ...field('keep') }], WORKS_SOURCE());
      const states = b.modes.flatMap(mode => ['build', 'keep'].map(side => at(works(code)[mode][side], b.year)?.status));
      const caution = states.includes('E') ? tr('Estimated figures. ', 'Odhadované údaje. ') : states.includes('P') ? tr('Provisional figures. ', 'Předběžné údaje. ') : '';
      text('#tr-balance-note', caution + tr('Only the infrastructure, without the cost of running trains and buses, so the sum is smaller than total transport spending above. It counts money from all sources, not only public budgets. Source: OECD ITF.', 'Jen infrastruktura, bez provozu vlaků a autobusů, proto je částka menší než celkové výdaje na dopravu výše. Počítají se peníze ze všech zdrojů, nejen z veřejných rozpočtů. Zdroj: OECD ITF.'));
    } else clear('balance');
    const year = NEWEST(), peers = Object.keys(data.works.countries).map(key => ({ key, b: works(key)?.both === year ? balance(key) : null })).filter(item => item.b).map(item => ({ code: item.key, label: name(item.key), value: item.b.share, show: pct(item.b.share, 0), selected: item.key === code })).sort((x, y) => y.value - x.value);
    const label = tr(`Upkeep as a share of road and rail spending, ${year}`, `Podíl údržby na výdajích na silnice a železnice, ${year}`), box = mount('upkeep');
    text('#tr-upkeep-title', label); box.innerHTML = bars(peers);
    const flagged = value => peers.filter(row => [['road', 'build'], ['road', 'keep'], ['rail', 'build'], ['rail', 'keep']].some(([mode, side]) => at(works(row.code)[mode][side], year)?.status === value)).map(row => row.code), early = flagged('P'), estimated = flagged('E');
    const state = (early.length ? ' ' + tr(`Provisional: ${listed(early)}.`, `Předběžné: ${listed(early)}.`) : '') + (estimated.length ? ' ' + tr(`Estimates: ${listed(estimated)}.`, `Odhady: ${listed(estimated)}.`) : '');
    text('#tr-upkeep-note', tr(`A higher share does not prove a network is better looked after, because renewal and major repairs count as investment. Upkeep divided by investment plus upkeep. Of the ${Object.keys(data.works.countries).length} countries covered, these ${peers.length} have all four figures for ${year}.${state} Constant 2015 prices. Source: OECD ITF. Calculation by Public Spending Data.`, `Vyšší podíl neznamená, že je síť v lepším stavu: obnova a velké opravy se počítají mezi investice. Údržba dělená součtem investic a údržby. Ze ${Object.keys(data.works.countries).length} sledovaných zemí má všechny čtyři údaje za rok ${year} jen těchto ${peers.length}.${state} Stálé ceny roku 2015. Zdroj: OECD ITF. Výpočet: Public Spending Data.`));
    register('upkeep', box, label, '%', [{ key: 'label', label: tr('Country', 'Země') }, { key: 'value', label: tr('Upkeep, %', 'Údržba, %'), numeric: true }], peers.map(row => ({ label: row.label, value: Number(row.value.toFixed(2)) })), WORKS_SOURCE());
  }

  // ---- 5 Roads and rail ----------------------------------------------------------------------
  function drawNetwork(m) {
    const road = roadOf(code), network = last(road?.road_network?.series), perf = data.works.countries[code], rail = perf?.rail, w = works(code);
    const tracks = last(rail?.network), people = last(rail?.passenger_km), goods = last(rail?.freight_tonne_km), rows = [], missing = [];
    const add = (label, value, year, note = '') => { if (value) rows.push([label, value, year, note]); else missing.push(label); };
    const perKm = (point, length) => point && length && Math.abs(point.year - length.year) <= 2 ? tr(`€${num(Math.round(point.value / (length.km ?? length.value) / 100) * 100, 0)}`, `${num(Math.round(point.value / (length.km ?? length.value) / 100) * 100, 0)} €`) : '';
    const stale = network && last(data.spending.countries.CZE.categories.transport).year - network.year > 5;
    add(tr('All roads', 'Všechny silnice'), network && km(network.km), network?.year, stale ? tr('old figure, not comparable', 'starý údaj, nelze srovnávat') : tr('from motorways to local roads', 'od dálnic po místní silnice'));
    add(code === 'USA' ? tr('Motorways (Interstate)', 'Dálnice (Interstate)') : tr('Motorways', 'Dálnice'), m && km(m.end.km), m?.end.year);
    add(tr('Road upkeep per km of road', 'Údržba silnic na km sítě'), perKm(last(w?.road.keep), stale ? null : network), last(w?.road.keep)?.year, tr('calculated, 2015 prices', 'výpočet, ceny 2015'));
    add(tr('Railway lines', 'Železniční tratě'), tracks && km(tracks.value), tracks?.year, finite(tracks?.electrified_share_pct) ? tr(`${pct(tracks.electrified_share_pct, 0)} electrified`, `elektrifikováno ${pct(tracks.electrified_share_pct, 0)}`) : '');
    add(tr('Rail upkeep per km of line', 'Údržba železnice na km tratí'), perKm(last(w?.rail.keep), tracks), last(w?.rail.keep)?.year, tr('calculated, 2015 prices', 'výpočet, ceny 2015'));
    add(tr('Rail passengers', 'Cestující na železnici'), people && `${num(people.value / 1000)} ${tr('bn passenger-km', 'mld. osobokm')}`, people?.year, tr('1 = one person, one km', '1 = jeden člověk, jeden km'));
    add(tr('Rail freight', 'Náklad na železnici'), goods && `${num(goods.value / 1000)} ${tr('bn tonne-km', 'mld. tunokm')}`, goods?.year, tr('1 = one tonne, one km', '1 = jedna tuna, jeden km'));
    html('#tr-network', rows.length ? `<table class="tr-ledger" data-no-sort="true"><tbody>${rows.map(([label, value, year, note]) => `<tr><th scope="row">${esc(label)}</th><td>${esc(value)}</td><td>${esc(year)}${note ? `<small>${esc(note)}</small>` : ''}</td></tr>`).join('')}</tbody></table>` : '');
    html('#tr-network-missing', esc(rows.length && missing.length ? `${tr('No data', 'Bez údajů')}: ${missing.map((item, i) => i ? item.replace(/^./, c => c.toLowerCase()) : item.replace(/^./, c => c.toLowerCase())).join(', ')}.` : rows.length ? '' : tr(`We have no road or rail figures for ${the(code)}.`, `${name(code)}: údaje o silnicích a železnicích nemáme.`)));
    show('#tr-motorway-figure', Boolean(m));
    if (m) {
      const shown = m.series.filter(point => point.year >= 2015), growth = motorwayGrowth(m.series, 2015), label = tr(`Motorways, km, ${shown[0].year}–${m.end.year}`, `Dálnice, km, ${shown[0].year}–${m.end.year}`), cut = growth?.cut ? growth.from : null;
      text('#tr-motorway-title', label);
      columnsChart('motorways', label, 'km', shown.map(point => ({ label: point.year, km: point.km })), { key: 'km', label: tr('Motorways', 'Dálnice') }, value => km(value), ROAD_SOURCE(), { height: 280, rowColor: row => cut && row.label < cut ? COLOR.older : COLOR.bar, axisFormat: value => num(value, 0) });
      const gap = shown.length < m.end.year - shown[0].year + 1 ? ' ' + tr('Some years are missing.', 'Některé roky chybí.') : '';
      text('#tr-motorway-note', (growth ? tr(`${plus(growth.pct)}% since ${growth.from}.`, `${plus(growth.pct)} % od roku ${growth.from}.`) : '') + (cut ? ' ' + (growth.marked ? tr(`Eurostat marks a break in the series in ${cut}${growth.jump > 0 ? `, when the recorded length jumped by ${num(growth.jump, 0)} km` : ''}. Earlier years (grey) cannot be compared.`, `Eurostat v roce ${cut} označuje zlom v řadě${growth.jump > 0 ? `: vykázaná délka skočila o ${num(growth.jump, 0)} km` : ''}. Dřívější roky (šedě) proto srovnat nejde.`) : tr(`The recorded length jumps in ${cut}, which points to a change in counting. Earlier years (grey) cannot be compared.`, `Vykázaná délka v roce ${cut} skočila, což ukazuje na změnu vykazování. Dřívější roky (šedě) proto srovnat nejde.`)) : '') + gap + ' ' + tr('Net change also includes reclassified and closed sections. Source: ', 'Čistá změna zahrnuje i přeřazené a zrušené úseky. Zdroj: ') + (code === 'USA' ? 'FHWA.' : 'Eurostat.'));
    } else clear('motorways');
    const head = perf?.condition_and_repairs?.headline;
    text('#tr-condition', (head ? `${head[`label_${lang()}`]}: ${pct(head.value, 0)}, ${head.year}. ` : '') + tr('There is no comparable figure for how much of the network is in good condition or was repaired. Countries that measure it use their own definitions.', 'Srovnatelný údaj o tom, jaká část sítě je v dobrém stavu nebo prošla opravou, neexistuje. Země, které stav měří, používají vlastní definice.'));
    const peers = data.roads.countries.map(country => motorways(country.code)).filter(Boolean).sort((a, b) => (a.code === 'USA') - (b.code === 'USA') || b.end.km - a.end.km).map(item => ({ code: item.code, name: name(item.code) + (item.code === 'USA' ? tr(' (Interstate only)', ' (jen Interstate)') : ''), km: item.end.km, year: item.end.year, net: item.net, five: item.five, share: item.share }));
    const label = tr(`Motorways in ${peers.length} countries`, `Dálnice v ${peers.length} zemích`);
    text('#tr-motorway-table-title', label);
    html('#tr-motorway-table', table([{ key: 'name', label: tr('Country', 'Země') }, { key: 'km', label: 'km', show: value => num(value, 0) }, { key: 'year', label: tr('Year', 'Rok'), show: String }, { key: 'net', label: tr('Change in a year, km', 'Změna za rok, km'), show: value => plus(value, 0) }, { key: 'five', label: tr('Change in 5 years', 'Změna za 5 let'), show: value => plus(value) + (english() ? '%' : ' %') }, { key: 'share', label: tr('Share of all roads', 'Podíl na všech silnicích'), show: value => pct(value) }], peers, label));
  }

  // ---- 6 All countries, 7 Sources ------------------------------------------------------------
  const details = (id, summary, body) => `<details id="${id}"><summary>${esc(summary)}</summary>${body}</details>`;
  const byName = (a, b) => a.name.localeCompare(b.name, locale());
  function drawCompared(list) {
    const open = new Set([...document.querySelectorAll('#country-function-transport details[open]')].map(node => node.id)), country = { key: 'name', label: tr('Country', 'Země') };
    const spending = Object.keys(data.spending.countries).filter(key => last(spendingOf(key))).map(key => { const series = spendingOf(key), rank = list.rows.find(row => row.code === key); return { code: key, name: name(key), rank: rank?.rank ?? null, value: last(series).pct_gdp, change: last(series).pct_gdp - series[0].pct_gdp, scope: comparable(key) ? tr('General government', 'Vládní instituce') + (provisional(last(series)) ? tr(', provisional', ', předběžné') : '') : scopeNote(key).replace(/^./, c => c.toUpperCase()) }; }).sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99));
    const spendingTable = table([country, { key: 'rank', label: tr('Rank', 'Pořadí') }, { key: 'value', label: tr(`% of GDP, ${list.year}`, `% HDP, ${list.year}`), show: value => pct(value) }, { key: 'change', label: tr('Since 2015, pp', 'Od roku 2015, p. b.'), show: value => plus(value) }, { key: 'scope', label: tr('Covers', 'Zahrnuje') }], spending, tr('Transport spending', 'Výdaje na dopravu'));
    const cell = point => point ? `${num(point.value / 1e9, 2)} (${point.year})` : null;
    const infra = Object.keys(data.works.countries).map(key => { const w = works(key); return { code: key, name: name(key), a: last(w?.road.build), b: last(w?.road.keep), c: last(w?.rail.build), d: last(w?.rail.keep) }; }).filter(row => row.a || row.b || row.c || row.d).sort(byName);
    const infraTable = table([country, { key: 'a', label: tr('Road investment', 'Investice do silnic'), show: cell }, { key: 'b', label: tr('Road upkeep', 'Údržba silnic'), show: cell }, { key: 'c', label: tr('Rail investment', 'Investice do železnice'), show: cell }, { key: 'd', label: tr('Rail upkeep', 'Údržba železnice'), show: cell }], infra, tr('Road and rail investment and upkeep', 'Investice do silnic a železnic a údržba')) + `<p class="tr-note">${esc(tr('€ billion, constant 2015 prices, latest year in brackets. Source: OECD ITF.', 'Mld. €, stálé ceny roku 2015, poslední rok v závorce. Zdroj: OECD ITF.'))}</p>`;
    const stage = { contract_award: tr('contract price', 'smluvní cena'), official_estimate: tr('official estimate', 'oficiální odhad'), final_outturn: tr('final cost', 'konečný náklad') };
    const projects = [...data.works.projects].sort((a, b) => (b.country === code) - (a.country === code)), here = projects.filter(project => project.country === code).length;
    const projectTable = `<div class="tr-scroll" tabindex="0" role="region" aria-label="${esc(tr('Project cost per kilometre', 'Náklady projektů na kilometr'))}"><table data-no-sort="true"><thead><tr>${[tr('Project', 'Projekt'), tr('Country', 'Země'), tr('Length', 'Délka'), tr('Tunnels', 'Tunely'), tr('Cost per km', 'Náklad na km'), tr('Price', 'Cena')].map(label => `<th scope="col">${esc(label)}</th>`).join('')}</tr></thead><tbody>${projects.map(project => `<tr${project.country === code ? ' class="is-selected"' : ''}><th scope="row">${link(project.source.url, project.project_name)}</th><td>${esc(name(project.country))}</td><td>${num(project.route_km)} km</td><td>${project.tunnel_km ? `${num(project.tunnel_km)} km` : '—'}</td><td>${esc(money(project.cost_per_route_km_local_million, project.currency, 1))}</td><td>${esc(stage[project.cost_stage] || project.cost_stage)}, ${project.price_year}</td></tr>`).join('')}</tbody></table></div><p class="tr-note">${esc(tr('Not a ranking: tunnels, bridges, land and the number of lanes change the cost.', 'Není to žebříček: cenu mění tunely, mosty, pozemky a počet pruhů.'))}${here ? '' : ' ' + esc(tr(`None of these projects is in ${the(code)}.`, `${name(code)}: žádný z projektů není z této země.`))}</p>`;
    html('#tr-compared', details('compare-spending', tr(`Transport spending, ${spending.length} countries`, `Výdaje na dopravu, ${spending.length} zemí`), spendingTable) + details('compare-works', tr(`Road and rail investment and upkeep, ${infra.length} countries`, `Investice do silnic a železnic a jejich údržba, ${infra.length} zemí`), infraTable) + details('project-costs', tr(`Project cost per kilometre, ${projects.length} projects in ${new Set(projects.map(project => project.country)).size} countries`, `Náklady na kilometr, ${projects.length} projektů ze ${new Set(projects.map(project => project.country)).size} zemí`), projectTable));

    const all = [...new Set([...Object.keys(data.spending.countries), ...Object.keys(data.works.countries)])].map(key => { const w = works(key), detail = data.detail.countries[key], road = roadOf(key); return { code: key, name: name(key), spending: last(spendingOf(key))?.year ?? null, split: detail?.coverage === 'available' ? last(detail.records)?.year ?? null : null, levels: detail?.level_coverage === 'available' ? last(detail.records)?.year ?? null : null, motorways: last(road?.motorways?.series)?.year ?? null, roads: last(road?.road_network?.series)?.year ?? null, works: Math.max(last(w?.road.build)?.year ?? 0, last(w?.rail.build)?.year ?? 0) || null, rail: last(data.works.countries[key]?.rail?.network)?.year ?? null }; }).sort(byName);
    const coverage = table([country, { key: 'spending', label: tr('Spending', 'Výdaje') }, { key: 'split', label: tr('By type', 'Podle druhu') }, { key: 'levels', label: tr('By level', 'Podle úrovně') }, { key: 'works', label: tr('Investment', 'Investice') }, { key: 'motorways', label: tr('Motorways', 'Dálnice') }, { key: 'roads', label: tr('All roads', 'Silnice') }, { key: 'rail', label: tr('Railways', 'Železnice') }].map((column, index) => index ? { ...column, show: String } : column), all, tr('Data by country', 'Data podle zemí'));
    const own = data.detail.countries[code]?.public_data?.sources, condition = data.works.countries[code]?.condition_and_repairs?.sources;
    html('#tr-sources', `<ul class="tr-links">${links([...data.spending.sources.filter(source => source.id !== 'us-omb' && !source.id.startsWith('ukraine') || code === 'USA' && source.id === 'us-omb' || code === 'UKR' && source.id.startsWith('ukraine')), ...data.works.sources, ...data.roads.sources])}</ul>${own?.length ? `<h3>${esc(tr('National sources: ', 'Národní zdroje: ') + name(code))}</h3><ul class="tr-links">${links([...own, ...(condition ?? [])])}</ul>` : ''}` + details('coverage', tr(`Latest year of data for all ${all.length} countries`, `Poslední rok dat pro všech ${all.length} zemí`), coverage) + details('method', tr('Method', 'Metodika'), [data.spending.methodology[lang()], data.detail.methodology?.[lang()], data.works.methodology?.[lang()], data.roads[`methodology_${lang()}`]].filter(Boolean).map(paragraph => `<p>${esc(paragraph)}</p>`).join('')));
    open.forEach(id => { const node = document.getElementById(id); if (node) node.open = true; });
  }

  function draw() {
    if (!data || !plot) return;
    // The URL names the country; the picker may still be waiting for its full list.
    const asked = (new URLSearchParams(location.search).get('code') || '').toUpperCase();
    code = data.spending.countries[asked] || data.works.countries[asked] ? asked : picker.value || 'CZE';
    // A shorter or longer country must not move the section the reader is looking at.
    const anchor = [...root.querySelectorAll('section[id]')].filter(node => node.getBoundingClientRect().top < innerHeight / 3).at(-1), before = anchor?.getBoundingClientRect().top;
    const list = ranking(), b = balance(code), m = motorways(code);
    title.textContent = headline(list).replace(' HDP', '\u00a0HDP').replace(' of GDP', '\u00a0of\u00a0GDP');
    drawIntro(); drawRanking(list); drawFacts(b, m); drawTrend(); drawBudget(); drawBalance(b); drawNetwork(m); drawCompared(list);
    if (anchor && scrollY > 0) scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: 'instant' });
  }
  function failed() {
    status.hidden = false; status.classList.add('is-error');
    status.innerHTML = `${esc(tr('The data did not load.', 'Data se nepodařilo načíst.'))} <button type="button">${esc(tr('Try again', 'Zkusit znovu'))}</button>`;
    status.querySelector('button').addEventListener('click', load);
  }
  async function load() {
    status.hidden = false; status.classList.remove('is-error'); status.textContent = tr('Loading data…', 'Načítám data…');
    try {
      const [bodies] = await Promise.all([Promise.all(Object.entries(FILES).map(async ([key, url]) => { const response = await fetch(url); if (!response.ok) throw new Error(`${url} ${response.status}`); return [key, await response.json()]; })), window.PSDPlotReady]);
      data = Object.fromEntries(bodies); plot = window.PSDPlot; status.hidden = true; root.dataset.ready = 'true'; draw();
    } catch (error) { console.warn('Transport report data:', error.message); data = null; delete root.dataset.ready; failed(); }
  }
  addEventListener('countryprofilechange', () => draw());
  addEventListener('psdlanguagechange', () => { draw(); if (status.classList.contains('is-error')) failed(); });
  // The section bar repeats the picker only once the picker in the chart has scrolled away.
  new IntersectionObserver(([entry]) => document.body.classList.toggle('tr-picker-visible', entry.isIntersecting)).observe(picker.closest('.tr-picker'));
  load();
})();
