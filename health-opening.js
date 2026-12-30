/* First screen of the Health report: the finding for the chosen country, the chart behind it,
 * and four figures. The comparison itself lives in lib/health-opening-model.js. */
(() => {
  const TITLE = document.querySelector('#health-finding'), HOST = document.querySelector('#health-opening-chart'), FACTS = document.querySelector('#health-opening-facts');
  if (!TITLE || !HOST || !FACTS) return;
  const model = window.PSDHealthOpening, known = model.known;
  const state = { code: (new URLSearchParams(location.search).get('code') || 'CZE').toUpperCase(), lang: document.documentElement.lang === 'en' ? 'en' : 'cs', data: null, drawn: null, rows: [], rail: null };
  const tr = (en, cs) => state.lang === 'en' ? en : cs;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const number = (value, digits = 0) => value.toLocaleString(tr('en-GB', 'cs-CZ'), { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const name = code => window.PSDCountryNames?.name(code, state.lang) || state.data?.performance[code]?.[`name_${state.lang}`] || code;
  // Large or familiar countries named on the chart when there is room, so the plot has landmarks.
  const LANDMARKS = new Set(['USA', 'CHE', 'DEU', 'JPN', 'POL', 'HUN', 'GBR', 'IDN', 'MEX', 'BRA', 'CZE', 'ITA', 'TUR']);

  function chooseCountry(code) {
    const selector = document.querySelector('#deep-dive-country');
    if (!selector || selector.value === code) return;
    selector.value = code; selector.dispatchEvent(new Event('change', { bubbles: true }));
  }

  // Four figures the country really has, in a fixed order of preference. Each keeps its own year and group.
  function facts() {
    const { health, performance } = state.data, code = state.code, all = Object.keys(performance);
    const observed = path => key => { const item = path.split('.').reduce((value, part) => value?.[part], performance[key]); return known(item?.value) ? item : null; };
    const system = (field, year) => key => known(health[key]?.[field]) ? { value: health[key][field], year: health[key][year] } : null;
    const list = [
      { label: tr('Spending per person', 'Výdaje na osobu'), get: system('per_capita_ppp', 'year'), show: value => `intl$ ${number(value)}`, plain: value => number(value) },
      { label: tr('Hospital beds per 1,000 people', 'Nemocniční lůžka na 1 000 obyvatel'), get: system('beds_per_1000', 'bed_year'), show: value => number(value, 2) },
      { label: tr('Average hospital stay', 'Průměrná hospitalizace'), get: observed('utilisation.average_length_of_stay_days'), show: value => `${number(value, 1)} ${tr('days', 'dne')}`, plain: value => number(value, 1) },
      { label: tr('Deaths that care could have prevented', 'Úmrtí, kterým mohla péče zabránit'), get: observed('outcomes.treatable_mortality_per_100k'), show: value => `${number(value)} ${tr('per 100,000', 'na 100 tis.')}`, plain: value => number(value) },
      { label: tr('Doctors per 1,000 people', 'Lékaři na 1 000 obyvatel'), get: observed('workforce.physicians_per_1000'), show: value => number(value, 1) },
      { label: tr('Nurses per 1,000 people', 'Sestry na 1 000 obyvatel'), get: observed('workforce.nurses_per_1000'), show: value => number(value, 1) }
    ];
    return list.filter(item => item.get(code)).slice(0, 4).map(item => {
      const own = item.get(code), group = all.map(item.get).filter(Boolean).map(entry => entry.value);
      return `<article><span>${esc(item.label)}</span><strong>${esc(item.show(own.value))}</strong><small>${own.year} · ${tr(`median of ${group.length} countries`, `medián ${group.length} zemí`)}: ${esc((item.plain || item.show)(model.median(group)))}</small></article>`;
    }).join('');
  }

  function render() {
    if (!state.data) return;
    const result = model.compare(model.rows(state.data.health, state.data.performance), state.code);
    if (!result) return;
    TITLE.textContent = model.headline(result, state.lang, name);
    TITLE.removeAttribute('data-pending');
    const cards = facts();
    FACTS.innerHTML = cards; FACTS.hidden = !cards;
    draw(result);
  }

  function draw(result) {
    if (!window.PSDPlot) return;
    const peers = new Set(result.peers.map(row => row.code)), years = [...new Set(result.plotted.map(row => row.spendYear))], lifeYears = [...new Set(result.plotted.map(row => row.lifeYear))];
    const year = years.length === 1 && lifeYears.length === 1 && years[0] === lifeYears[0] ? years[0] : tr('latest year', 'poslední rok');
    const spending = tr('Health spending per person', 'Výdaje na zdravotnictví na osobu'), life = tr('Life expectancy', 'Naděje dožití');
    const title = tr(`Life expectancy and health spending per person, ${result.plotted.length} countries, ${year}`, `Naděje dožití a výdaje na zdravotnictví na osobu, ${result.plotted.length} zemí, ${year}`);
    const few = peers.size <= 7;
    const rows = result.plotted.map(row => {
      const selected = row.code === state.code, peer = peers.has(row.code), label = name(row.code), named = `${label} ${number(row.life, 1)}`;
      return { ...row, label, selected, front: selected || peer, callout: peer && few ? named : undefined, name: selected || (!peer && LANDMARKS.has(row.code)) ? named : null };
    });
    const lives = rows.map(row => row.life), low = Math.floor(Math.min(...lives) / 5) * 5, high = Math.ceil(Math.max(...lives) + 1);
    const ticks = []; for (let tick = low; tick <= high; tick += 5) ticks.push(tick);
    const spends = rows.map(row => row.spend);
    document.querySelector('#health-opening-title').textContent = title;
    const missing = document.querySelector('#health-opening-missing');
    missing.hidden = known(result.self.spend);
    missing.textContent = missing.hidden ? '' : tr(`Not on the chart: ${name(state.code)}. OECD has no spending per person for it.`, `V grafu chybí ${name(state.code)}: OECD pro tuto zemi nemá výdaje na osobu.`);
    state.drawn?.destroy();
    state.drawn = window.PSDPlot.render(HOST, {
      type: 'scatter', locale: tr('en-GB', 'cs-CZ'), title, rows, height: HOST.clientWidth < 600 ? 400 : 390,
      fields: [{ key: 'spend', label: spending, format: value => `intl$ ${number(value)}` }, { key: 'life', label: life, format: value => `${number(value, 1)} ${tr('years', 'roku')}` }],
      xScale: 'log', xDomain: { min: Math.min(...spends) * 0.85, max: Math.max(...spends) * 1.15, ticks: [] }, xTicks: [500, 1000, 2000, 4000, 8000], xTickFormat: value => number(value),
      yDomain: { min: low, max: high, ticks }, minPositiveX: Math.min(...spends) * 0.85,
      yLabel: tr('Life expectancy, years', 'Naděje dožití, roky'), xLabel: HOST.clientWidth < 600 ? tr('Spending per person, intl$ (doubling scale)', 'Výdaje na osobu, intl$ (zdvojnásobení)') : tr('Health spending per person, international dollars (each mark doubles)', 'Výdaje na zdravotnictví na osobu, mezinárodní dolary (každá značka je dvojnásobek)'),
      xBand: result.peers.length ? { ...result.band, label: HOST.clientWidth < 600 ? tr('Spending ±5%', 'Výdaje ±5 %') : tr('Same spending, within 5%', 'Stejné výdaje, do 5 %') } : null,
      dotRadius: row => row.selected ? 9 : row.front ? 6 : 4.5, rowColor: row => row.selected ? '#a8b63f' : row.front ? '#171918' : '#a9aaa1',
      onSelect: row => chooseCountry(row.code)
    });
    state.rows = rows;
    register(title, spending, life);
  }

  // Names and axis titles are chosen for a narrow or a wide chart, so crossing that line (a turned phone) redraws it.
  function onWidthChange(host, redraw) {
    let narrow = host.clientWidth < 600;
    new ResizeObserver(() => { const now = host.clientWidth < 600; if (host.isConnected && host.clientWidth && now !== narrow) { narrow = now; redraw(); } }).observe(host);
  }

  // The two lower charts of this report use the same dots, names and colours as the first one.
  // Each caller supplies its own rows ({ code, x, y, xYear, yYear }), axes and source.
  window.PSDHealthScatter = (figure, spec) => {
    const host = figure.querySelector('[data-health-chart]');
    const draw = () => {
      if (!window.PSDPlot || !host.isConnected) return;
      const narrow = host.clientWidth < 600;
      const own = spec.rows.find(row => row.code === spec.code), span = spec.y.domain.max - spec.y.domain.min;
      // On a phone the chosen country's name needs its line of the chart to itself, and Czechia and the USA meet.
      const crowds = row => narrow && (row.code === 'CZE' || Boolean(own) && Math.abs(row.y - own.y) < span * 0.07);
      const rows = spec.rows.map(row => { const selected = row.code === spec.code; return { ...row, label: name(row.code), selected, front: selected, name: selected || (LANDMARKS.has(row.code) && !crowds(row)) ? name(row.code) : null }; });
      window.PSDPlot.render(host, { type: 'scatter', locale: tr('en-GB', 'cs-CZ'), title: spec.title, rows, height: narrow ? 380 : 420,
        fields: [{ key: 'x', label: spec.x.label, format: spec.x.format }, { key: 'y', label: spec.y.label, format: spec.y.format }],
        xScale: spec.x.log ? 'log' : 'linear', xDomain: { ...spec.x.domain, ticks: spec.x.ticks }, xTicks: spec.x.ticks, xTickFormat: value => number(value), minPositiveX: spec.x.domain.min,
        yDomain: spec.y.domain, yLabel: spec.y.axis, xLabel: narrow ? spec.x.short : spec.x.axis,
        dotRadius: row => row.selected ? 9 : 4.5, rowColor: row => row.selected ? '#a8b63f' : '#a9aaa1', onSelect: row => chooseCountry(row.code) });
    };
    draw(); if (!window.PSDPlot) window.PSDPlotReady?.then(draw);
    onWidthChange(host, draw);
    window.PSDChart?.register({ slug: spec.slug, el: figure, title: () => spec.title, embeddable: false, exports: ['csv', 'png'],
      columns: [{ key: 'label', label: tr('Country', 'Země') }, { key: 'x', label: spec.x.label, numeric: true }, { key: 'xYear', label: tr(`Year: ${spec.x.label}`, `Rok: ${spec.x.label}`) }, { key: 'y', label: spec.y.label, numeric: true }, { key: 'yYear', label: tr(`Year: ${spec.y.label}`, `Rok: ${spec.y.label}`) }],
      rows: () => [...spec.rows].sort((a, b) => b.x - a.x).map(row => ({ ...row, label: name(row.code) })), source: spec.source });
  };

  // Links to sections that this country does not have are hidden, so no menu item leads nowhere.
  const rail = document.querySelector('.deep-topic-rail'), main = document.querySelector('main');
  if (rail && main) {
    let queued = false;
    const sync = () => { queued = false; rail.querySelectorAll('a[href^="#"]').forEach(link => { const target = document.getElementById(link.hash.slice(1)); link.hidden = !target || Boolean(target.closest('[hidden]')); }); };
    new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(sync); } }).observe(main, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'] });
    rail.addEventListener('click', event => { const link = event.target.closest('a[href^="#"]'), target = link && document.getElementById(link.hash.slice(1)); if (target?.tagName === 'DETAILS') target.open = true; });
  }

  // The table, download and citation row is built once per language; its data follows the chart.
  function register(title, spending, life) {
    if (!window.PSDChart) return;
    if (state.rail?.lang === state.lang) return state.rail.control.refresh();
    document.querySelectorAll('#health-opening-figure > .psd-chart-rail, #health-opening-figure > .psd-chart-panel, #health-opening-figure > .psd-chart-drawer').forEach(node => node.remove());
    state.rail = { lang: state.lang, control: window.PSDChart.register({
      slug: 'health-spending-life-expectancy', el: document.querySelector('#health-opening-figure'), title: () => title, embeddable: false, exports: ['csv', 'png'],
      columns: [{ key: 'label', label: tr('Country', 'Země') }, { key: 'spend', label: `${spending}, intl$`, numeric: true }, { key: 'spendYear', label: tr('Spending year', 'Rok výdajů') }, { key: 'life', label: `${life}, ${tr('years', 'roky')}`, numeric: true }, { key: 'lifeYear', label: tr('Life expectancy year', 'Rok naděje dožití') }],
      rows: () => [...state.rows].sort((a, b) => b.spend - a.spend).map(({ label, spend, spendYear, life: years, lifeYear }) => ({ label, spend: Math.round(spend), spendYear, life: years, lifeYear })),
      source: {
        name: tr('OECD System of Health Accounts; World Bank, life expectancy at birth', 'OECD System of Health Accounts; Světová banka, naděje dožití při narození'),
        definition: tr('Current health expenditure from all payers per person, international dollars at purchasing-power parity. Similar spending means within 5% of the selected country.', 'Běžné výdaje na zdravotnictví ze všech zdrojů na osobu, mezinárodní dolary v paritě kupní síly. Podobné výdaje znamenají rozdíl do 5 % od vybrané země.'),
        caveat: tr('Life expectancy also depends on diet, smoking, income and other conditions, not only on health care.', 'Naději dožití ovlivňuje také strava, kouření, příjmy a další podmínky, nejen zdravotní péče.')
      }
    }) };
  }

  onWidthChange(HOST, () => render());
  addEventListener('countryprofilechange', event => { state.code = event.detail.code; state.lang = event.detail.lang === 'en' ? 'en' : 'cs'; render(); });
  const read = file => fetch(`/data/countries/profiles/${file}.v2.json`).then(response => { if (!response.ok) throw new Error(`${file} ${response.status}`); return response.json(); });
  Promise.all([read('country-health'), read('country-health-performance')]).then(([health, performance]) => {
    state.data = { health: health.countries, performance: performance.countries };
    render();
    return window.PSDPlotReady;
  }).then(render).catch(error => { console.error('health opening', error); TITLE.removeAttribute('data-pending'); if (!state.data) document.querySelector('#health-opening-figure').hidden = true; });
})();
