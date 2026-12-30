/* Tax burden report. Every figure comes from the published OECD dataset; the three parts of
 * the tax wedge are a labelled calculation (each rate divided by total labour cost). */
(() => {
  'use strict';
  const DATA = '/data/countries/profiles/oecd-key-metrics.v2.json';
  const $ = selector => document.querySelector(selector);
  if (!$('#tb-headline')) return;
  // The short lists open with these countries and the selected one; ranks always count every country with data.
  const SHORT = ['BEL', 'DEU', 'FRA', 'AUT', 'SVK', 'CZE', 'POL', 'GBR', 'USA', 'CHE'];
  const HOMES = [
    ['S_C0', 'AW67', '_Z', 'Single, no children, two thirds of the average wage', 'Jednotlivec bez dětí, 67 % průměrné mzdy'],
    ['S_C0', 'AW100', '_Z', 'Single, no children, average wage', 'Jednotlivec bez dětí, průměrná mzda'],
    ['S_C0', 'AW167', '_Z', 'Single, no children, 167 % of the average wage', 'Jednotlivec bez dětí, 167 % průměrné mzdy'],
    ['S_C2', 'AW67', '_Z', 'Single parent, two children, two thirds of the average wage', 'Samoživitel/ka, dvě děti, 67 % průměrné mzdy'],
    ['C_C2', 'AW100', 'NOEARN_UNEMP', 'Couple, two children, one average wage', 'Pár, dvě děti, jedna průměrná mzda'],
    ['C_C2', 'AW100', 'AW67', 'Couple, two children, second earner on 67 %', 'Pár, dvě děti, druhý příjem 67 %'],
    ['C_C2', 'AW100', 'AW100', 'Couple, two children, two average wages', 'Pár, dvě děti, dvě průměrné mzdy'],
    ['C_C0', 'AW100', 'AW67', 'Couple, no children, second earner on 67 %', 'Pár bez dětí, druhý příjem 67 %'],
  ];
  const ARTICLE = new Set(['USA', 'GBR', 'NLD']);
  // Tax wedge plus compulsory payments to private funds, single worker on 67, 100 and 167 % of the average wage, 2025,
  // % of labour cost including those payments: OECD, Taxing Wages: Non-tax compulsory payments (2026), table 1.
  // Only countries where it differs from the tax wedge are listed.
  const PRIVATE = { AUS: [31.4, 35.0, 39.4], CHL: [22.9, 23.0, 24.2], COL: [18.2, 18.2, 18.2], DNK: [34.5, 36.6, 42.3], EST: [38.2, 43.8, 43.8], ISL: [37.7, 41.6, 46.1], ISR: [33.0, 36.1, 41.2], MEX: [28.6, 31.0, 33.5], NLD: [42.2, 49.9, 55.3], NOR: [33.2, 37.3, 43.5], POL: [38.5, 40.0, 44.1], SVK: [42.6, 44.6, 46.6], SWE: [39.3, 41.5, 49.1], CHE: [37.7, 40.2, 43.1] };
  const PAYS = ['AW67', 'AW100', 'AW167'];
  let data = null, failed = false, code = 'CZE', pay = 'AW100', home = 4;
  const expanded = new Set(), opened = new Set();

  const english = () => document.documentElement.lang === 'en';
  const tr = (en, cs) => english() ? en : cs;
  const locale = () => english() ? 'en-GB' : 'cs-CZ';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const finite = value => typeof value === 'number' && Number.isFinite(value);
  const num = value => finite(value) ? new Intl.NumberFormat(locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(Math.round(value * 10) / 10 || 0).replace(/^-/, '−') : '—';
  const pct = value => finite(value) ? `${num(value)}\u00a0%` : '—';
  const euro = value => `${num(value)}\u00a0€`;
  const name = c => window.PSDCountryNames?.name(c, english() ? 'en' : 'cs') || c;
  const place = c => (ARTICLE.has(c) ? 'the ' : '') + name(c);
  const ordinal = n => english() ? n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th') : `${n}.`;
  const position = row => row.rank === 1 ? tr(`highest of ${row.of}`, `nejvyšší z ${row.of}`) : row.rank === row.of ? tr(`lowest of ${row.of}`, `nejnižší z ${row.of}`) : tr(`${ordinal(row.rank)} highest of ${row.of}`, `${row.rank}.\u00a0nejvyšší z\u00a0${row.of}`);

  const tax = c => data.countries[c]?.tax || {};
  const worker = (c, [type, wage, spouse]) => tax(c).labour?.scenarios?.find(s => s.household_type === type && s.principal_income === wage && s.spouse_income === spouse)?.metrics;
  // Ranks compare unrounded values, so two countries showing the same decimal can still differ.
  function ranked(read) {
    const rows = Object.keys(data.countries).map(c => ({ c, ...read(c) })).filter(row => finite(row.v));
    rows.sort((a, b) => b.v - a.v || name(a.c).localeCompare(name(b.c), locale()));
    return rows.map(row => ({ ...row, rank: 1 + rows.filter(other => other.v > row.v).length, of: rows.length }));
  }
  const wages = (wage = pay) => ranked(c => {
    const m = worker(c, ['S_C0', wage, '_Z']);
    if (!m) return {};
    const cost = 100 + m.av_r_emper_ssc;
    return { v: m.av_tw, m, er: m.av_r_emper_ssc / cost * 100, ee: m.av_r_empee_ssc / cost * 100, it: m.av_itr / cost * 100 };
  });
  const observation = key => ranked(c => {
    const o = { gdp: tax(c).tax_to_gdp, legal: tax(c).corporate?.statutory_combined, carbon: tax(c).carbon?.net_effective_rate }[key];
    return o ? { v: o.value, year: o.year } : {};
  });
  const local = () => ranked(c => ({ v: tax(c).autonomy?.local?.autonomous_share_pct, year: tax(c).autonomy?.local?.year }));
  const mine = rows => rows.find(row => row.c === code);

  const source = (key, label) => `<a href="${esc($(`[data-tb-source="${key}"]`).href)}" target="_blank" rel="noopener">${esc(label)}</a>`;
  const absent = rows => { const gone = Object.keys(data.countries).filter(c => !rows.some(row => row.c === c)); return gone.length ? tr(`No figure: ${gone.map(name).join(', ')}`, `Údaj chybí: ${gone.map(name).join(', ')}`) : ''; };
  const scope = (selector, parts) => paint(selector, parts.filter(Boolean).join(' · '));
  const wageText = () => ({ AW67: tr('two thirds (67 %) of the average wage', 'dvě třetiny (67 %) průměrné mzdy'), AW100: tr('average wage', 'průměrná mzda'), AW167: tr('167 % of the average wage', '167 % průměrné mzdy') })[pay];
  const paint = (selector, html) => { $(selector).innerHTML = html; };
  const width = value => `width:${Math.max(0, Math.min(100, value)).toFixed(2)}%`;
  const plainBar = max => row => `<span class="tb-bar" aria-hidden="true"><i style="${width(row.v / max * 100)}"></i></span>`;
  const usual = rows => Number([...rows.reduce((m, r) => m.set(r.year, (m.get(r.year) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1])[0]?.[0]);

  function ranking(id, rows, { bar, value = row => pct(row.v), plain = true, free = false, head = '', label }) {
    const all = expanded.has(id), shown = all ? rows : rows.filter(row => SHORT.includes(row.c) || row.c === code);
    const year = usual(rows);
    paint(`#${id}`, `${head ? `<p class="tb-head" aria-hidden="true">${head}</p>` : ''}<ol class="tb-rank${plain ? ' is-plain' : ''}${free ? ' is-free' : ''}" aria-label="${esc(label)}">${shown.map(row => `<li data-code="${row.c}"${row.c === code ? ' class="is-selected" aria-current="true"' : ''}><small>${row.rank}</small><span>${esc(name(row.c))}</span>${bar(row)}<b>${value(row)}${row.year && row.year !== year ? `<small>${row.year}</small>` : ''}</b></li>`).join('')}</ol>`
      + `<button type="button" class="tb-more" data-tb-all="${id}" aria-expanded="${all}">${all ? tr('Show fewer countries', 'Zobrazit méně zemí') : tr(`Show all ${rows.length} countries`, `Zobrazit všechny země (${rows.length})`)}</button>`);
  }
  function table(id, title, columns, rows, note) {
    paint(`#${id}`, `<details class="tb-table" data-tb-table="${id}"${opened.has(id) ? ' open' : ''}><summary>${esc(title)}</summary><div class="tb-scroll" tabindex="0" role="region" aria-label="${esc(title)}"><table><thead><tr>${columns.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(({ c, cells }) => `<tr${c === code ? ' class="is-selected"' : ''}><th scope="row">${esc(name(c))}</th>${cells.join('')}</tr>`).join('')}</tbody></table></div>${note ? `<p class="tb-note">${esc(note)}</p>` : ''}</details>`);
  }
  const cell = text => `<td>${text}</td>`;
  function headline() {
    const row = mine(wages('AW100')), gdp = mine(observation('gdp'));
    const text = row ? tr(`${pct(row.v)} of the cost of an average job in ${place(code)}`, `${name(code)}, ${pct(row.v)} ceny průměrné práce`)
      : gdp ? tr(`${pct(gdp.v)} of GDP in ${place(code)}`, `${name(code)}, ${pct(gdp.v)} HDP`) : name(code);
    $('#tb-headline').textContent = `: ${text}`;
  }

  function work() {
    const rows = wages(), row = mine(rows), step = PAYS.indexOf(pay), more = PRIVATE[code]?.[step];
    paint('#tb-pay', `<legend>${tr('This worker earns, % of the average wage', 'Pracovník bere, % průměrné mzdy')}</legend><span>${PAYS.map(v => `<button type="button" data-tb-pay="${v}" aria-pressed="${v === pay}">${v.slice(2)}\u00a0%</button>`).join('')}</span>`);
    if (row) {
      const parts = [[row.er, 'er'], [row.ee, 'ee'], [row.it, 'it']], net = 100 - row.v;
      const kept = more ? tr('Left after tax', 'Zbude po zdanění') : tr('Lands in the account', 'Přijde na účet');
      const steps = [
        ['', tr('The employer pays', 'Zaměstnavatel zaplatí'), 100, 'is-sum'],
        ['er', tr('Employer contributions', 'Odvody zaměstnavatele'), -row.er],
        ['', tr('Gross pay, as in the contract', 'Hrubá mzda ve smlouvě'), 100 - row.er, 'is-sum'],
        ['ee', tr('Employee contributions', 'Odvody zaměstnance'), -row.ee],
        ['it', tr('Income tax', 'Daň z příjmu'), -row.it],
        ['net', kept, net, 'is-sum'],
      ];
      paint('#tb-square', `<h2 class="tb-small">${tr('Out of every 100 the employer pays for this worker', 'Z každé stovky, kterou zaměstnavatel za pracovníka zaplatí')}</h2>`
        + `<dl class="tb-split"><div><dt>${tr('The state takes', 'Stát si vezme')}</dt><dd>${num(row.v)}</dd></div><div><dt>${kept}</dt><dd>${num(net)}</dd></div></dl>`
        + (more ? `<p class="tb-note tb-private">${tr(`Compulsory payments to private pension or insurance funds are not counted here. With them the share is ${pct(more)}.`, `Povinné platby soukromým penzijním nebo pojistným fondům tu nejsou. S nimi je podíl ${pct(more)}.`)}</p>` : '')
        + `<div class="tb-square-wrap"><div class="tb-square" role="img" aria-label="${esc(tr(`100 cells: ${num(row.v)} go to the state, ${num(net)} stay with the worker`, `100 polí: ${num(row.v)} jde státu, ${num(net)} zůstane pracovníkovi`))}">${cells(parts)}</div>`
        + `<ul class="tb-key">${steps.map(([key, label, v, kind]) => `<li${kind ? ` class="${kind}"` : ''}><i${key ? ` class="is-${key}"` : ''}></i><span>${label}</span><b>${num(v)}</b></li>`).join('')}</ul></div>`);
    } else paint('#tb-square', `<p class="tb-empty">${esc(tr(`The OECD does not publish taxes on wages for ${place(code)}. The ranking shows the ${rows.length} countries it covers.`, `OECD pro tuto zemi (${name(code)}) zdanění mezd nezveřejňuje. Pořadí ukazuje ${rows.length} zemí, které pokrývá.`))}</p><ul class="tb-inline">${[['er', 'Employer contributions', 'Odvody zaměstnavatele'], ['ee', 'Employee contributions', 'Odvody zaměstnance'], ['it', 'Income tax', 'Daň z příjmu']].map(([key, en, cs]) => `<li><i class="is-${key}"></i>${tr(en, cs)}</li>`).join('')}</ul>`);
    paint('#tb-work-title', row ? tr(`Tax and contributions: ${name(code)} is ${position(row)} countries`, `Daň a odvody: ${name(code)} je ${row.rank}. z ${row.of} zemí`) : tr('Tax and contributions, % of labour cost', 'Daň a odvody, % nákladů práce'));
    $('#tb-work-line').textContent = tr('Share of the employer’s cost that goes to the state. Economists call it the tax wedge.', 'Část nákladů zaměstnavatele, která jde státu. Ekonomové jí říkají daňový klín.');
    const starred = r => `${pct(r.v)}${PRIVATE[r.c] ? '*' : ''}`;
    ranking('tb-work-rank', rows, { plain: false, value: starred, label: tr('Tax and contributions as % of labour cost', 'Daň a odvody v % nákladů práce'),
      bar: r => `<span class="tb-bar" aria-hidden="true">${['er', 'ee', 'it'].map(k => `<i class="is-${k}" style="${width(r[k])}"></i>`).join('')}</span>` });
    const deducted = mine(ranked(c => ({ v: worker(c, ['S_C0', pay, '_Z'])?.av_riteessc }))), onTop = mine(ranked(c => ({ v: worker(c, ['S_C0', pay, '_Z'])?.av_r_emper_ssc })));
    paint('#tb-facts', row ? `<div><dt>${tr('Deducted from gross pay, % of gross pay', 'Sráží se z hrubé mzdy, % hrubé mzdy')}</dt><dd>${pct(deducted.v)}<small>${position(deducted)}</small></dd></div><div><dt>${tr('Employer pays on top, % of gross pay', 'Zaměstnavatel platí navíc, % hrubé mzdy')}</dt><dd>${pct(onTop.v)}<small>${position(onTop)}</small></dd></div>` : '');
    const year = tax(row ? code : rows[0].c).labour.year, swiss = rows.find(r => r.c === 'CHE');
    scope('#tb-work-scope', [tr('Single worker, no children', 'Jednotlivec bez dětí'), wageText(), year, tr('% of total labour cost', '% celkových nákladů práce'), source('wages', 'OECD Taxing Wages 2026')]);
    const shown = more ? [name(code), row.v, more] : swiss ? [name('CHE'), swiss.v, PRIVATE.CHE[step]] : null;
    paint('#tb-work-note', `${tr('Contributions pay for public insurance such as pensions, health care and unemployment benefits. The three coloured parts are calculated from OECD rates and may not add up exactly because of rounding.', 'Odvody platí veřejné pojištění, například důchody, zdravotní péči a podporu v nezaměstnanosti. Tři barevné složky jsou vypočtené ze sazeb OECD a kvůli zaokrouhlení nemusí sedět přesně.')}</p><p class="tb-note"><b>*</b> ${tr('Payments to private pension or insurance funds are also compulsory here. The OECD does not count them as tax.', 'Povinné jsou tu i platby soukromým penzijním nebo pojistným fondům. OECD je mezi daně nepočítá.')} ${shown ? tr(`With them, ${shown[0]} goes from ${pct(shown[1])} to ${pct(shown[2])}.`, `S nimi se ${shown[0]} posune z ${pct(shown[1])} na ${pct(shown[2])}.`) : ''}${code === 'COL' ? tr(' This worker pays no income tax in Colombia.', ' Tento pracovník v Kolumbii daň z příjmu neplatí.') : ''} <a href="https://www.oecd.org/content/dam/oecd/en/topics/policy-issues/tax-policy/non-tax-compulsory-payments.pdf" target="_blank" rel="noopener">${tr('OECD paper, table 1', 'Studie OECD, tabulka 1')}</a>`);
    table('tb-work-table', tr('Table: every country, with the marginal rate and private payments', 'Tabulka: všechny země, s mezní sazbou a soukromými platbami'),
      tr(['Country', 'Income tax', 'Employee contributions', 'Deducted in total', 'Employer contributions', 'Tax wedge', 'Marginal tax wedge', 'With compulsory private payments'], ['Země', 'Daň z příjmu', 'Odvody zaměstnance', 'Srážky celkem', 'Odvody zaměstnavatele', 'Daňový klín', 'Mezní daňový klín', 'Včetně povinných soukromých plateb']),
      rows.map(({ c, m, v }) => ({ c, cells: [m.av_itr, m.av_r_empee_ssc, m.av_riteessc, m.av_r_emper_ssc, m.av_tw, m.mr_tw_pe, PRIVATE[c]?.[step] ?? v].map(x => cell(pct(x))) })),
      tr('The first four columns are % of gross pay, the tax wedge is % of labour cost, so it is not their sum. The marginal wedge is the share of one more unit of labour cost that goes to the state. The last column also counts private payments in the labour cost.', 'První čtyři sloupce jsou v % hrubé mzdy, daňový klín v % nákladů práce, není tedy jejich součtem. Mezní klín říká, kolik jde státu z další jednotky nákladů práce. Poslední sloupec počítá soukromé platby i do nákladů práce.'));
  }
  // Filled from the bottom row up; a boundary inside a cell is drawn to the decimal.
  function cells(parts) {
    const edges = []; let sum = 0;
    for (const [value, key] of parts) { edges.push([sum, sum += Math.max(0, value), `var(--tb-${key})`]); }
    return Array.from({ length: 100 }, (_, i) => {
      const n = (9 - Math.floor(i / 10)) * 10 + i % 10;
      const stops = edges.filter(([from, to]) => to > n && from < n + 1).map(([from, to, color]) => `${color} ${(Math.max(from, n) - n) * 100}% ${(Math.min(to, n + 1) - n) * 100}%`);
      if (!stops.length) return '<i></i>';
      return `<i style="background:linear-gradient(90deg,${stops.join(',')},transparent ${Math.min(100, (sum - n) * 100)}%)"></i>`;
    }).join('');
  }

  function cards() {
    const items = [['gdp', '#all-taxes', tr('All taxes', 'Všechny daně'), row => tr(`${pct(row.v)} of GDP`, `${pct(row.v)} HDP`)], ['legal', '#corporate', tr('Company tax set by law', 'Daň firem podle zákona'), row => pct(row.v)], ['carbon', '#carbon', tr('Charges on a tonne of greenhouse gas', 'Zpoplatnění tuny skleníkových plynů'), row => euro(row.v)], ['local', '#local', tr('Local tax that councils can change', 'Místní daně, které obce mohou měnit'), row => pct(row.v)]];
    $('#tb-cards-title').textContent = tr(`Key rates in ${place(code)}`, `Hlavní sazby: ${name(code)}`);
    paint('#tb-cards', items.map(([key, href, label, value]) => {
      const row = mine(key === 'local' ? local() : observation(key));
      return `<a href="${href}"><span>${label}</span><strong>${row ? value(row) : '—'}</strong><small>${row ? `${position(row)}, ${row.year}${key === 'local' && code === 'CZE' ? tr('. Local tax is about 1 % of all tax.', '. Místní daně jsou asi 1 % všech daní.') : ''}` : tr('No OECD figure', 'OECD údaj neuvádí')}</small></a>`;
    }).join(''));
  }

  function households() {
    const list = HOMES.map((h, i) => ({ i, label: tr(h[3], h[4]).replace(' %', '\u00a0%'), v: worker(code, h)?.av_tw }));
    const has = list.some(item => finite(item.v));
    $('#tb-homes-title').textContent = has ? tr(`${name(code)}: choose a household`, `${name(code)}: vyberte domácnost`) : tr('Choose a household', 'Vyberte domácnost');
    paint('#tb-homes', `${has ? '' : `<p class="tb-note">${esc(tr(`No OECD wage data for ${place(code)}.`, `Pro tuto zemi (${name(code)}) OECD údaje o mzdách nemá.`))}</p>`}<ul class="tb-homes">${list.map(item => `<li><button type="button" data-tb-home="${item.i}" aria-pressed="${item.i === home}"><span>${item.label}</span><span class="tb-bar" aria-hidden="true"><i style="${width(item.v || 0)}"></i></span><b>${pct(item.v)}</b></button></li>`).join('')}</ul>`);
    const rows = ranked(c => ({ v: worker(c, HOMES[home])?.av_tw })), row = mine(rows), [single, family] = [list[1].v, list[4].v];
    $('#tb-homes-line').textContent = !has ? tr('Children and cash benefits usually lower the share that goes to the state.', 'Děti a peněžní dávky obvykle snižují část, která jde státu.')
      : tr(`On one average wage, the state takes ${pct(single)} from a single worker in ${place(code)} and ${pct(family)} from a couple with two children.`, `${name(code)}: z jedné průměrné mzdy si stát vezme ${pct(single)} u jednotlivce a ${pct(family)} u páru se dvěma dětmi.`)
        + (list.some(item => item.v < 0) ? tr(' Below zero, the family gets more in benefits than is paid in tax.', ' Hodnota pod nulou znamená, že rodina dostane na dávkách víc, než se odvede na daních.') : '');
    scope('#tb-homes-scope', [tr('Income tax and contributions less cash benefits', 'Daň z příjmu a odvody po odečtení peněžních dávek'), tr('% of total labour cost', '% celkových nákladů práce'), 2025, tr('model households, not averages of real families', 'modelové domácnosti, ne průměr skutečných rodin'), source('wages', 'OECD Taxing Wages 2026')]);
    $('#tb-homes-rank-title').textContent = list[home].label + (row ? `: ${position(row)}` : '');
    ranking('tb-homes-rank', rows, { bar: plainBar(100), label: list[home].label });
    const columns = [0, 1, 2, 4], values = Object.keys(data.countries).map(c => ({ c, v: columns.map(i => worker(c, HOMES[i])?.av_tw) })).filter(r => r.v.some(finite)).sort((a, b) => name(a.c).localeCompare(name(b.c), locale()));
    const range = columns.map((_, i) => { const all = values.map(r => r.v[i]).filter(finite); return [Math.min(...all), Math.max(...all)]; });
    const heat = (v, [low, high]) => `color-mix(in srgb,#7fa3c7 ${Math.round((v - low) / (high - low || 1) * 100)}%,#fff)`;
    table('tb-homes-table', tr('Table: four households in every country', 'Tabulka: čtyři domácnosti ve všech zemích'),
      [tr('Country', 'Země'), ...tr(['Single, 67 %', 'Single, 100 %', 'Single, 167 %', 'Couple, two children, one earner'], ['Jednotlivec, 67 %', 'Jednotlivec, 100 %', 'Jednotlivec, 167 %', 'Pár, dvě děti, jeden příjem'])],
      values.map(({ c, v }) => ({ c, cells: v.map((x, i) => finite(x) ? `<td class="is-heat" style="--heat:${heat(x, range[i])}">${pct(x)}</td>` : cell('—')) })),
      tr('Tax wedge, % of labour cost, 2025. Darker means higher within the column.', 'Daňový klín, % nákladů práce, rok 2025. Tmavší pole znamená vyšší hodnotu ve sloupci.'));
  }

  function others() {
    const gdp = observation('gdp'), legal = observation('legal'), carbon = observation('carbon'), council = local();
    const missing = tr(`No OECD figure for ${place(code)}.`, `Pro tuto zemi (${name(code)}) OECD údaj neuvádí.`);
    const say = (selector, row, text) => { $(selector).textContent = row ? text(row) : missing; };
    const older = rows => rows.some(row => row.year !== usual(rows)) ? tr(`${usual(rows)}, other years marked`, `${usual(rows)}, jiné roky vyznačené`) : usual(rows);
    say('#tb-gdp-line', mine(gdp), row => tr(`Taxes in ${place(code)} equal ${pct(row.v)} of everything the economy produces in a year (GDP), ${position(row)}. This counts every tax, from VAT to company tax, so it does not compare with the share taken from one job.`, `${name(code)}: daně se rovnají ${pct(row.v)} všeho, co ekonomika za rok vyrobí (HDP), ${position(row)}. Počítá se každá daň, od DPH po daň firem, takže to nejde srovnávat s podílem z jedné mzdy.`));
    ranking('tb-gdp', gdp, { bar: plainBar(Math.max(...gdp.map(r => r.v))), free: true, label: tr('Tax revenue as % of GDP', 'Daňové příjmy v % HDP') });
    scope('#tb-gdp-scope', [tr('All levels of government, including social security contributions', 'Všechny úrovně vlády včetně sociálních odvodů'), '% ' + tr('of GDP', 'HDP'), older(gdp), source('revenue', 'OECD Global Revenue Statistics')]);
    const model = c => tax(c).corporate?.eatr, marginal = c => tax(c).corporate?.emtr;
    say('#tb-corporate-line', mine(legal), row => {
      const m = model(code)?.value;
      const why = !finite(m) ? '' : m < row.v ? tr(`For a typical profitable investment, the OECD’s model gives ${pct(m)}, because write-offs and other rules change what is taxed.`, `U typické ziskové investice vychází v modelu OECD ${pct(m)}, protože odpisy a další pravidla mění, co se daní.`)
        : tr(`For a typical profitable investment, the OECD’s model gives ${pct(m)}.`, `U typické ziskové investice vychází v modelu OECD ${pct(m)}.`) + (code === 'HUN' ? tr(' The rate in law leaves out Hungary’s local business tax.', ' Zákonná sazba nezahrnuje maďarskou místní podnikatelskou daň.') : '');
      return tr(`The law in ${place(code)} sets ${pct(row.v)} of profit, ${position(row)}. ${why} These rates do not show the tax companies actually paid.`, `${name(code)}: zákon stanoví ${pct(row.v)} ze zisku, ${position(row)}. ${why} Sazby neukazují, kolik firmy na dani opravdu zaplatily.`);
    });
    ranking('tb-corporate', legal, { label: tr('Company tax: legal and modelled rate', 'Daň firem: zákonná a modelová sazba'), value: row => `${num(row.v)} / ${num(model(row.c)?.value)}\u00a0%`,
      head: `<span>0\u00a0%</span><span>40\u00a0%</span><b>${tr('law / model', 'zákon / model')}</b>`,
      bar: row => { const x = row.v / 40 * 100, y = finite(model(row.c)?.value) ? model(row.c).value / 40 * 100 : null; return `<span class="tb-dots" aria-hidden="true">${y === null ? '' : `<u style="left:${Math.min(x, y)}%;width:${Math.abs(x - y)}%"></u><i class="is-model" style="left:${y}%"></i>`}<i class="is-er" style="left:${x}%"></i></span>`; } });
    scope('#tb-corporate-scope', [tr('Ranked by the rate in law, central and local combined', 'Řazeno podle zákonné sazby, ústřední a místní dohromady'), older(legal), source('corporate', tr('OECD rates in law', 'OECD, zákonné sazby')), source('effective', tr('OECD model, effective average rate', 'OECD, model efektivní průměrné sazby'))]);
    const dated = o => cell(o && finite(o.value) ? `${pct(o.value)}${o.year !== 2025 ? ` (${o.year})` : ''}` : '—');
    table('tb-corporate-table', tr('Table: rate in law, average and marginal modelled rates', 'Tabulka: zákonná, průměrná a mezní modelová sazba'),
      tr(['Country', 'Rate in law', 'Effective average rate (EATR)', 'Effective marginal rate (EMTR)'], ['Země', 'Zákonná sazba', 'Efektivní průměrná sazba (EATR)', 'Efektivní mezní sazba (EMTR)']),
      legal.map(({ c }) => ({ c, cells: [tax(c).corporate?.statutory_combined, model(c), marginal(c)].map(dated) })),
      tr('2025 unless a year is shown. The average rate models a profitable investment; the marginal rate models one that only just breaks even, and can be negative.', 'Rok 2025, pokud není uveden jiný. Průměrná sazba modeluje ziskovou investici, mezní sazba investici na hraně rentability a může být záporná.'));
    say('#tb-carbon-line', mine(carbon), row => row.v < 0
      ? tr(`In ${place(code)}, fossil fuel subsidies outweigh fuel tax, carbon tax and emission permits by ${euro(-row.v)} per tonne, ${position(row)}.`, `${name(code)}: dotace na fosilní paliva převyšují daně z paliv, uhlíkovou daň a povolenky o ${euro(-row.v)} na tunu, ${position(row)}.`)
      : tr(`Fuel tax, carbon tax and emission permits, less fossil fuel subsidies, average ${euro(row.v)} per tonne in ${place(code)}, ${position(row)}.`, `${name(code)}: daně z paliv, uhlíková daň a povolenky po odečtení dotací na fosilní paliva vycházejí průměrně na ${euro(row.v)} za tunu, ${position(row)}.`));
    ranking('tb-carbon', carbon, { bar: plainBar(Math.max(...carbon.map(r => r.v))), free: true, value: row => euro(row.v), label: tr('Net effective carbon rate, euros per tonne of CO₂ equivalent', 'Čistá efektivní cena uhlíku, eura za tunu ekvivalentu CO₂') });
    scope('#tb-carbon-scope', [tr('Euros per tonne of CO₂ equivalent, constant 2023 prices', 'Eura za tunu ekvivalentu CO₂, stálé ceny roku 2023'), tr(`data for ${usual(carbon)}`, `údaje za rok ${usual(carbon)}`), absent(carbon), source('carbon', 'OECD Net Effective Carbon Rates')]);
    say('#tb-local-line', mine(council), row => tr(`In ${place(code)}, councils can change the rate or base of ${pct(row.v)} of local tax, ${position(row)}.`, `${name(code)}: obce mohou měnit sazbu nebo základ u ${pct(row.v)} místních daní, ${position(row)}.`)
      + (code === 'CZE' ? tr(' That local tax is only about 1 % of all tax. Czech councils live mostly on shares of national taxes, which they cannot change.', ' Místní daně jsou ale jen asi 1 % všech daní. České obce žijí hlavně z podílu na celostátních daních, které měnit nemohou.') : ''));
    ranking('tb-local', council, { bar: plainBar(100), label: tr('Share of local tax revenue councils can change', 'Podíl místních daní, které obce mohou měnit') });
    scope('#tb-local-scope', ['% ' + tr('of local tax revenue', 'místních daňových příjmů'), older(council), absent(council), source('local', 'OECD Fiscal Decentralisation Database'), code === 'CZE' ? `<a href="https://www.oecd.org/content/dam/oecd/en/publications/reports/2021/01/enhancing-administrative-and-fiscal-decentralisation-in-the-czech-republic_307826f4/c1d0c9bb-en.pdf" target="_blank" rel="noopener">${tr('1 %: OECD paper 1652 (2021), p. 28', '1 %: studie OECD č. 1652 (2021), s. 28')}</a>` : '']);
  }

  // Every figure behind the charts, one row per observation, with the source's own indicator names.
  function csv() {
    const out = [['country_code', 'country', 'indicator', 'household', 'value', 'unit', 'year', 'source']];
    const add = (c, indicator, household, o, unit, from) => { if (o && finite(o.value)) out.push([c, name(c), indicator, household, o.value, unit, o.year, from]); };
    for (const c of Object.keys(data.countries)) {
      const t = tax(c), year = t.labour?.year;
      for (const h of HOMES) for (const [key, value] of Object.entries(worker(c, h) || {})) add(c, key, h.slice(0, 3).join(' '), { value, year }, ['av_tw', 'mr_tw_pe'].includes(key) ? '% of labour cost' : '% of gross pay', 'OECD Taxing Wages 2026');
      PAYS.forEach((wage, i) => add(c, 'compulsory_payment_wedge', `S_C0 ${wage} _Z`, { value: PRIVATE[c]?.[i], year: 2025 }, '% of labour cost including private payments', 'OECD Non-tax compulsory payments 2026, table 1'));
      add(c, 'tax_to_gdp', '', t.tax_to_gdp, '% of GDP', 'OECD Global Revenue Statistics');
      add(c, 'statutory_combined', '', t.corporate?.statutory_combined, '% of taxable profit', 'OECD Corporate Tax Statistics');
      for (const key of ['eatr', 'emtr']) add(c, key, '', t.corporate?.[key], '%, model', 'OECD Corporate effective tax rates');
      add(c, 'net_effective_carbon_rate', '', t.carbon?.net_effective_rate, 'EUR per tonne CO2e, 2023 prices', 'OECD Net Effective Carbon Rates');
      add(c, 'local_tax_autonomy', '', { value: t.autonomy?.local?.autonomous_share_pct, year: t.autonomy?.local?.year }, '% of local tax revenue', 'OECD Fiscal Decentralisation Database');
    }
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob(['\ufeff' + out.map(row => row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    link.download = 'tax-burden-oecd.csv'; link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  function render() {
    if (failed) { paint('#tb-square', `<p class="tb-empty" role="alert">${tr('The OECD data did not load.', 'Data OECD se nenačetla.')} <button type="button" class="tb-more" data-tb-retry>${tr('Try again', 'Zkusit znovu')}</button></p>`); return; }
    if (!data) return;
    headline(); work(); cards(); households(); others();
    $('main').dataset.ready = 'true';
  }
  // A redraw replaces the pressed button, so focus and scroll position are put back.
  function redraw(selector) {
    const before = $(selector)?.getBoundingClientRect().top;
    render();
    const after = $(selector);
    if (!after) return;
    scrollBy(0, after.getBoundingClientRect().top - before);
    after.focus({ preventScroll: true });
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-tb-pay],[data-tb-home],[data-tb-all],[data-tb-retry],[data-tb-csv]');
    if (!button) return;
    const { tbPay, tbHome, tbAll } = button.dataset;
    if (button.matches('[data-tb-csv]')) { if (data) csv(); return; }
    if (tbPay) { pay = tbPay; redraw(`[data-tb-pay="${pay}"]`); }
    else if (tbHome) { home = Number(tbHome); redraw(`[data-tb-home="${home}"]`); }
    else if (tbAll) { expanded.has(tbAll) ? expanded.delete(tbAll) : expanded.add(tbAll); redraw(`[data-tb-all="${tbAll}"]`); }
    else load();
  });
  document.addEventListener('toggle', event => {
    const id = event.target.dataset?.tbTable;
    if (id) event.target.open ? opened.add(id) : opened.delete(id);
  }, true);
  addEventListener('countryprofilechange', event => { code = event.detail.code; render(); });
  addEventListener('psdlanguagechange', () => render());
  function load() {
    failed = false;
    return fetch(DATA).then(response => { if (!response.ok) throw new Error(`OECD data HTTP ${response.status}`); return response.json(); })
      .then(payload => { data = payload; }).catch(error => { console.error(error); failed = true; }).then(render);
  }
  load();
})();
