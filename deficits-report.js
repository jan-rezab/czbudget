/* Government deficits report. Page copy and source semantics only: PSDPlot owns every
 * plotted chart, and each number comes from the published dataset. */
(function () {
  'use strict';
  const DATA = '/data/countries/profiles/government-deficits.v1.json';
  const COLOR = { deep: '#6e1216', deficit: '#c93237', surplus: '#a8b63f', neutral: '#8b8d83', ink: '#171918' };
  const SHOWN = ['IND', 'GRC', 'ITA', 'PAK', 'PRT', 'BEL', 'IRL', 'TUR', 'ZAF', 'JPN', 'GBR', 'USA', 'ESP', 'FRA', 'CAN', 'DEU', 'AUS', 'CHE'];
  const HISTORY = 'https://www.imf.org/external/datamapper/api/v1/rev', OUTLOOK = 'https://www.imf.org/external/datamapper/api/v1/GGXCNL_NGDP';
  const status = document.querySelector('#dr-status'), picker = document.querySelector('#dr-country');
  if (!status || !picker) return;
  let data = null, plot = null, country = new URLSearchParams(location.search).get('country') || 'ITA';

  const english = () => document.documentElement.lang === 'en';
  const tr = (en, cs) => english() ? en : cs;
  const locale = () => english() ? 'en-GB' : 'cs-CZ';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const finite = value => typeof value === 'number' && Number.isFinite(value);
  const num = (value, digits = 1) => finite(value) ? new Intl.NumberFormat(locale(), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value).replace(/^-/, '−') : tr('n/a', 'není');
  const pct = (value, digits = 1) => finite(value) ? num(value, digits) + (english() ? '%' : ' %') : num(value);
  const signed = value => (value > 0 ? '+' : '') + num(value, 2);
  const name = code => {
    const known = window.PSDCountryNames?.countries?.[code];
    return known ? known[english() ? 1 : 0] : data.countries[code]?.[0] || code;
  };
  const source = (extra = {}) => ({
    name: tr('International Monetary Fund', 'Mezinárodní měnový fond'), url: OUTLOOK, table: 'GGXCNL_NGDP; Public Finances in Modern History',
    edition: tr('World Economic Outlook October 2026; long-run history December 2025', 'World Economic Outlook říjen 2026; dlouhá řada prosinec 2025'), extracted: (data.generated_at || '').slice(0, 10) || null,
    definition: tr('General government net lending or borrowing, % of GDP. A negative value is a deficit.', 'Čisté půjčky nebo výpůjčky sektoru vládních institucí, % HDP. Záporná hodnota je schodek.'),
    caveat: tr('For early years and some poorer countries the figures can cover central government only. 2025 is partly an IMF estimate.', 'U starších let a některých chudších zemí mohou údaje pokrývat jen ústřední vládu. Rok 2025 je zčásti odhad MMF.'), ...extra });

  // Every chart gets a fresh element, so a language change replaces the rail with it.
  function mount(id) {
    const host = document.querySelector(`[data-dr-chart="${id}"]`), box = document.createElement('div');
    host.querySelectorAll('.psd-shared-plot').forEach(node => node.__psdChartCleanup?.());
    host.replaceChildren(box);
    return box;
  }
  function register(id, box, columns, rows, note, exports) {
    window.PSDChart?.register({ slug: `deficits-${id}`, el: box, title: () => document.querySelector(`#${id} h3`)?.innerText.trim() || id, unit: tr('% of GDP', '% HDP'),
      columns, rows: () => rows, source: source(note), embeddable: false, exports: exports || ['csv', 'png'] });
  }
  function chart(id, spec, options = {}) {
    const box = options.box || mount(id), area = document.createElement('div');
    box.append(area);
    const drawn = plot.render(area, { locale: locale(), title: document.querySelector(`#${id} h3`)?.innerText.trim(), labelTitle: tr('Year', 'Rok'), ...spec });
    if (options.register !== false) register(id, box, options.columns || drawn.accessor.columns, options.rows || drawn.accessor.rows(), options.note);
    return area;
  }
  function table(id, columns, rows, note) {
    const box = mount(id);
    box.innerHTML = `<div class="dr-scroll" tabindex="0" role="region" aria-label="${esc(document.querySelector(`#${id} h3`)?.innerText.trim())}"><table><thead><tr>${columns.map(c => `<th scope="col">${esc(c.label)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${columns.map((c, i) => i ? `<td>${esc(c.show ? c.show(row[c.key]) : row[c.key])}</td>` : `<th scope="row">${esc(row[c.key])}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    register(id, box, columns.map(({ key, label }, i) => ({ key, label, numeric: i > 0 })), rows, note, ['csv']);
  }

  // One cell is one government in one year. The grid is HTML, like the homepage grid.
  function budgetGrid() {
    const box = mount('every-budget'), rows = data.grid.map(([year, deep, shallow, surplus]) => ({ year, n: deep + shallow + surplus, deficits: deep + shallow, deep, shallow, surplus }));
    const say = r => tr(`${r.year}: ${r.deficits} of ${r.n} governments in deficit, ${r.deep} of them over 5% of GDP; ${r.surplus} in surplus or balance`, `${r.year}: ${r.deficits} z ${r.n} vlád ve schodku, z toho ${r.deep} přes 5 % HDP; ${r.surplus} s přebytkem nebo vyrovnaně`);
    const share = r => r.deficits / r.n, few = rows.reduce((a, b) => share(b) < share(a) ? b : a), many = rows.reduce((a, b) => share(b) > share(a) ? b : a);
    const rest = tr(`Fewest deficits: ${few.year}, ${few.deficits} of ${few.n}. Most: ${many.year}, ${many.deficits} of ${many.n}.`, `Nejméně schodků: ${few.year}, ${few.deficits} z ${few.n}. Nejvíc: ${many.year}, ${many.deficits} z ${many.n}.`);
    box.innerHTML = `<ul class="dr-legend"><li><i class="is-deep"></i>${tr('Deficit over 5% of GDP', 'Schodek přes 5 % HDP')}</li><li><i class="is-deficit"></i>${tr('Deficit up to 5% of GDP', 'Schodek do 5 % HDP')}</li><li><i class="is-surplus"></i>${tr('Surplus or balanced', 'Přebytek nebo vyrovnaný rozpočet')}</li></ul>`
      + `<div class="dr-grid" role="group" aria-label="${esc(tr('Budgets by year. Use the arrow keys to move between years.', 'Rozpočty podle let. Mezi roky se pohybujte šipkami.'))}">${rows.map((r, i) => `<div class="dr-year" data-year="${i}" role="img" tabindex="${i ? -1 : 0}" aria-label="${esc(say(r))}">${'<i class="is-surplus"></i>'.repeat(r.surplus)}${'<i class="is-deficit"></i>'.repeat(r.shallow)}${'<i class="is-deep"></i>'.repeat(r.deep)}</div>`).join('')}</div>`
      + `<div class="dr-grid-years" aria-hidden="true">${rows.filter(r => r.year % 10 === 0).map(r => `<span${r.year % 20 ? ' class="is-minor"' : ''} style="grid-column:${r.year - 1949}/span 6">${r.year}</span>`).join('')}</div><p class="dr-readout"></p>`;
    const grid = box.querySelector('.dr-grid'), readout = box.querySelector('.dr-readout'), years = [...grid.children];
    let pinned = null;
    const show = index => { years.forEach((node, i) => node.classList.toggle('is-active', i === index)); readout.textContent = index === null ? rest : say(rows[index]); };
    const at = event => { const node = event.target.closest('.dr-year'); return node ? Number(node.dataset.year) : null; };
    grid.addEventListener('pointerover', event => { const i = at(event); if (i !== null && pinned === null) show(i); });
    grid.addEventListener('pointerleave', () => { if (pinned === null) show(null); });
    grid.addEventListener('click', event => { const i = at(event); if (i === null) return; pinned = pinned === i ? null : i; show(i); });
    grid.addEventListener('focusin', event => show(at(event)));
    grid.addEventListener('focusout', event => { if (!grid.contains(event.relatedTarget)) { pinned = null; show(null); } });
    grid.addEventListener('keydown', event => {
      if (event.key === 'Escape') { pinned = null; show(null); return; }
      const i = at(event), next = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: years.length - 1 }[event.key];
      if (i === null || next === undefined) return;
      event.preventDefault();
      const target = years[Math.max(0, Math.min(years.length - 1, next))];
      years[i].tabIndex = -1; target.tabIndex = 0; target.focus();
    });
    show(null);
    register('every-budget', box, [{ key: 'year', label: tr('Year', 'Rok') }, { key: 'n', label: tr('Budgets', 'Rozpočty'), numeric: true }, { key: 'surplus', label: tr('Surplus or balanced', 'Přebytek nebo vyrovnaný'), numeric: true }, { key: 'shallow', label: tr('Deficit up to 5% of GDP', 'Schodek do 5 % HDP'), numeric: true }, { key: 'deep', label: tr('Deficit over 5% of GDP', 'Schodek přes 5 % HDP'), numeric: true }], rows, {}, ['csv']);
  }

  function record() {
    const years = data.panel.map(row => Object.fromEntries(data.panel_columns.map((key, i) => [key, row[i]]))).map(row => ({ ...row, label: String(row.year) }));
    const format = value => pct(value), axisFormat = value => pct(value, 0), column = (key, label) => ({ key, label, numeric: true }), year = { key: 'year', label: tr('Year', 'Rok') };
    const average = tr('Average of 40 countries', 'Průměr 40 zemí'), middle = tr('Middle country (median)', 'Prostřední země (medián)');
    chart('accumulated', { type: 'line', rows: years, format, axisFormat, endLabels: true, height: 380, fields: [{ key: 'accumulated', label: average, color: COLOR.deficit }, { key: 'accumulated_median', label: middle, color: COLOR.neutral }], tableColumns: [year, column('accumulated', average), column('accumulated_median', middle)] });
    const balance = tr('Average balance', 'Průměrné saldo');
    chart('yearly', { type: 'column', rows: years, format: value => pct(value, 2), axisFormat, height: 300, fields: [{ key: 'average', label: balance, color: COLOR.deficit }], rowColor: row => row.average < 0 ? COLOR.deficit : COLOR.surplus,
      tableColumns: [year, column('budgets', tr('Budgets', 'Rozpočty')), column('deficits', tr('In deficit', 'Ve schodku')), column('average', balance), column('median', tr('Median balance', 'Medián salda'))] });
    chart('running', { type: 'line', rows: years, format: value => pct(value, 2), axisFormat: value => pct(value, 1), yDomain: { min: -3, max: 0, ticks: [-3, -2, -1, 0] }, height: 260, fields: [{ key: 'running_average', label: tr('Average since 1950', 'Průměr od roku 1950'), color: COLOR.ink }], tableColumns: [year, column('running_average', tr('Average since 1950', 'Průměr od roku 1950'))] });
    const whole = value => num(value, 0), share = value => pct(value, 0), one = value => num(value, 1);
    const period = { ww1: tr('First World War, 1914–1918', 'První světová válka, 1914–1918'), ww2: tr('Second World War, 1939–1945', 'Druhá světová válka, 1939–1945') };
    table('periods', [{ key: 'period', label: tr('Period', 'Období') }, { key: 'countries', label: tr('Countries', 'Země'), show: whole }, { key: 'budgets', label: tr('Budgets', 'Rozpočty'), show: whole }, { key: 'share', label: tr('In deficit', 'Ve schodku'), show: share }, { key: 'median', label: tr('Median', 'Medián'), show: one }, { key: 'average', label: tr('Average', 'Průměr'), show: one }],
      data.eras.map(([key, countries, budgets, part, median, mean]) => ({ period: period[key] || key.replace('-', '–'), countries, budgets, share: part, median, average: mean })));
    table('decades', [{ key: 'decade', label: tr('Decade', 'Desetiletí') }, { key: 'average', label: tr('Average', 'Průměr'), show: one }, { key: 'median', label: tr('Median', 'Medián'), show: one }, { key: 'share', label: tr('In deficit', 'Ve schodku'), show: share }, { key: 'added', label: tr('Added up', 'Sečteno'), show: whole }],
      data.decades.map(([start, mean, median, part, added]) => ({ decade: start === 2020 ? '2020–2025' : `${start}–${start + 9}`, average: mean, median, share: part, added })));
  }

  function countryView() {
    const [, start, values] = data.countries[country], box = mount('country');
    let sum = 0;
    const rows = values.map((balance, i) => { sum -= balance; return { label: String(start + i), year: start + i, balance, accumulated: Math.round(sum * 10) / 10 }; });
    const deficits = values.filter(value => value < 0).length, average = -sum / values.length;
    document.querySelector('#dr-country-summary').textContent = tr(
      `${name(country)}, ${start}–${start + values.length - 1}: ${deficits} deficits in ${values.length} years. Average balance ${pct(average)} of GDP. ${sum >= 0 ? 'Accumulated deficits' : 'Accumulated surpluses'}: ${pct(Math.abs(sum), 0)} of GDP.`,
      `${name(country)}, ${start}–${start + values.length - 1}: schodek v ${deficits} letech z ${values.length}. Průměrné saldo ${pct(average)} HDP. ${sum >= 0 ? 'Sečtené schodky' : 'Sečtené přebytky'}: ${pct(Math.abs(sum), 0)} HDP.`);
    const format = value => pct(value), axisFormat = value => pct(value, Number.isInteger(value) ? 0 : 1), balance = tr('Yearly balance', 'Roční saldo'), added = tr('Deficits added up', 'Sečtené schodky');
    chart('country', { type: 'column', rows, format, axisFormat, height: 250, unit: tr('Yearly balance, % of GDP', 'Roční saldo, % HDP'), fields: [{ key: 'balance', label: balance, color: COLOR.deficit }], rowColor: row => row.balance < 0 ? COLOR.deficit : COLOR.surplus }, { box, register: false });
    chart('country', { type: 'line', rows, format, axisFormat, height: 250, unit: tr('Deficits added up, % of GDP', 'Sečtené schodky, % HDP'), fields: [{ key: 'accumulated', label: added, color: COLOR.deficit }] }, { box, register: false });
    register('country', box, [{ key: 'year', label: tr('Year', 'Rok') }, { key: 'balance', label: balance, numeric: true }, { key: 'accumulated', label: added, numeric: true }], rows, {}, ['csv']);
  }
  function fillPicker() {
    const collator = new Intl.Collator(locale());
    picker.innerHTML = Object.keys(data.countries).map(code => [code, name(code)]).sort((a, b) => collator.compare(a[1], b[1])).map(([code, label]) => `<option value="${code}">${esc(label)}</option>`).join('');
    if (!data.countries[country]) country = 'ITA';
    picker.value = country; picker.disabled = false;
  }

  function measures() {
    const both = { name: tr('International Monetary Fund and World Bank', 'Mezinárodní měnový fond a Světová banka'), table: 'GGXCNL_NGDP; rev, exp; NY.GDP.MKTP.CN' };
    const rows = data.accumulation.map(row => ({ ...row, label: name(row.code) }));
    const simple = tr('Simple sum, % of each year’s GDP', 'Prostý součet, % HDP každého roku'), today = tr('Same borrowing, % of 2024 GDP', 'Stejné půjčky, % HDP roku 2024');
    chart('two-measures', { type: 'bar', rows: rows.filter(row => SHOWN.includes(row.code)), format: value => pct(value, 0), axisFormat: value => pct(value, 0), valueLabels: true, labelTitle: tr('Country', 'Země'), fields: [{ key: 'simple', label: simple, color: '#e39a93' }, { key: 'today', label: today, color: COLOR.deficit }] },
      { note: both, rows, columns: [{ key: 'label', label: tr('Country', 'Země') }, { key: 'average', label: tr('Average balance', 'Průměrné saldo'), numeric: true }, { key: 'deficits', label: tr('Deficits in 55 years', 'Schodky za 55 let'), numeric: true }, { key: 'simple', label: simple, numeric: true }, { key: 'today', label: today, numeric: true }, { key: 'debt_1969', label: tr('Debt 1969, % of GDP', 'Dluh 1969, % HDP'), numeric: true }, { key: 'debt_2024', label: tr('Debt 2024, % of GDP', 'Dluh 2024, % HDP'), numeric: true }] });
    const flow = data.stock_flow;
    chart('debt-sources', { type: 'stacked', stackMode: 'absolute', height: 320, format: value => num(value, 1), labelTitle: tr('Group', 'Skupina'), rows: [['all', tr('All', 'Všechny')], ['advanced', tr('Advanced', 'Vyspělé')], ['other', tr('Other', 'Ostatní')]].map(([key, label]) => ({ label: `${label} (${flow[key].countries})`, ...flow[key] })),
      fields: [{ key: 'deficit', label: tr('Deficit', 'Schodek'), color: COLOR.deficit }, { key: 'other', label: tr('Everything else', 'Vše ostatní'), color: COLOR.neutral }] }, { note: both });
    const phase = { contraction: tr('Shrank', 'Pokles'), weaker: tr('Weaker', 'Slabší'), stronger: tr('Stronger', 'Silnější') }, full = { min: 0, max: 100, ticks: [0, 25, 50, 75, 100] }, axisFormat = value => pct(value, 0);
    chart('growth-years', { type: 'bar', valueLabels: true, yDomain: full, axisFormat, format: value => pct(value), labelTitle: tr('Growth', 'Růst'), rows: data.cycle.map(row => ({ ...row, label: phase[row.phase] })), fields: [{ key: 'share', label: tr('Budgets in deficit', 'Rozpočty ve schodku'), color: COLOR.deficit }],
      tableColumns: [{ key: 'label', label: tr('Growth', 'Růst') }, { key: 'n', label: tr('Budgets', 'Rozpočty'), numeric: true }, { key: 'share', label: tr('In deficit, %', 'Ve schodku, %'), numeric: true }, { key: 'median', label: tr('Median balance, % of GDP', 'Medián salda, % HDP'), numeric: true }] });
    const debt = data.growth_by_debt;
    chart('growth-debt', { type: 'bar', valueLabels: true, rowColor: (row, field) => field.color, format: signed, axisFormat: value => num(value, 1), labelTitle: tr('Debt, % of GDP', 'Dluh, % HDP'), rows: debt.bins.map((bin, i) => ({ label: { '0-30': '≤30 %', '30-60': '30–60 %', '60-90': '60–90 %', '90+': '>90 %' }[bin].replace(' ', english() ? '' : ' '), same: debt.same_year[i], next: debt.next_five_years[i] })),
      fields: [{ key: 'same', label: tr('Same year', 'Stejný rok'), color: COLOR.neutral }, { key: 'next', label: tr('Average of the next five years', 'Průměr dalších pěti let'), color: COLOR.deficit }] });
    chart('interest-growth', { type: 'bar', valueLabels: true, yDomain: full, axisFormat, format: value => pct(value), labelTitle: tr('Period', 'Období'), rows: data.interest_below_growth.map(row => ({ ...row, label: `${row.from}–${row.to}` })), fields: [{ key: 'share', label: tr('Years with interest below growth', 'Roky s úroky pod růstem'), color: COLOR.surplus }],
      tableColumns: [{ key: 'label', label: tr('Period', 'Období') }, { key: 'countries', label: tr('Economies', 'Ekonomiky'), numeric: true }, { key: 'n', label: tr('Country-years', 'Pozorování země-rok'), numeric: true }, { key: 'share', label: tr('Interest below growth, %', 'Úroky pod růstem, %'), numeric: true }] }, { note: { ...both, url: HISTORY, table: 'ie, d; NY.GDP.MKTP.CN', definition: tr('Interest paid divided by the previous year’s debt, compared with nominal GDP growth.', 'Zaplacené úroky dělené dluhem předchozího roku, v porovnání s růstem nominálního HDP.') } });
    table('debt-response', [{ key: 'period', label: tr('Period', 'Období') }, { key: 'response', label: tr('Response, points of GDP', 'Reakce, body HDP'), show: value => num(value, 2) }, { key: 'range', label: tr('95% range', '95% rozpětí') }],
      data.debt_response.map(row => ({ period: `${row.from}–${row.to}`, response: row.per_10_points, range: `${num(row.low, 2)} ${tr('to', 'až')} ${num(row.high, 2)}` })), { url: HISTORY, table: 'pb, d, rgc', definition: tr('Primary balance: the balance before interest, % of GDP.', 'Primární saldo: saldo bez úroků, % HDP.') });
  }

  function draw() {
    document.title = tr('Government deficits since 1950 — Public Spending Data', 'Schodky vlád od roku 1950 — Public Spending Data');
    if (!data || !plot) return;
    fillPicker(); budgetGrid(); record(); countryView(); measures();
  }
  function failed() {
    status.hidden = false; status.classList.add('is-error');
    status.innerHTML = `${esc(tr('The data did not load. The text and sources below remain available.', 'Data se nepodařilo načíst. Text a zdroje níže zůstávají dostupné.'))} <button type="button">${esc(tr('Try again', 'Zkusit znovu'))}</button>`;
    status.querySelector('button').addEventListener('click', load);
  }
  async function load() {
    status.classList.remove('is-error'); status.textContent = tr('Loading data…', 'Načítám data…');
    try {
      const [response] = await Promise.all([fetch(DATA), window.PSDPlotReady]);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const body = await response.json();
      if (body.contract !== 'government-deficits.v1' || body.grid?.length !== body.panel?.length) throw new Error('Unexpected data contract');
      data = body; plot = window.PSDPlot;
      status.hidden = true; draw();
      document.querySelector('main').dataset.ready = 'true';
    } catch (error) { console.warn('Deficits report data:', error.message); failed(); }
  }
  picker.addEventListener('change', () => {
    country = picker.value; countryView();
    const url = new URL(location.href); url.searchParams.set('country', country); history.replaceState(history.state, '', url);
  });
  function markLanguage() {
    for (const button of document.querySelectorAll('.lang-switch [data-lang]')) {
      const selected = button.dataset.lang === (english() ? 'en' : 'cs');
      button.classList.toggle('active', selected); button.setAttribute('aria-pressed', String(selected));
    }
  }
  document.addEventListener('click', event => {
    const button = event.target.closest?.('.lang-switch [data-lang]');
    if (!button) return;
    const url = new URL(location.href); url.searchParams.set('lang', button.dataset.lang); history.replaceState(history.state, '', url);
    window.PSDLanguage?.set(button.dataset.lang, { persist: true });
  });
  addEventListener('psdlanguagechange', () => { draw(); markLanguage(); if (status.classList.contains('is-error')) failed(); });
  document.addEventListener('psd:shared-header-ready', markLanguage);
  window.psdLanguageReady?.();
  markLanguage();
  draw();
  load();
})();
