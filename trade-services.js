(() => {
  const section = document.getElementById('services');
  const country = document.getElementById('trade-country');
  if (!section || !country) return;
  const $ = (id) => document.getElementById(id);
  const en = new URLSearchParams(location.search).get('lang') === 'en' || document.documentElement.lang === 'en';
  const copy = en ? {
    nav: 'Services', title: 'Trade in services', surplus: 'Surplus', deficit: 'Deficit', source: 'Services figures (JSON) ↗',
    loading: 'Loading annual services…', select: 'Select a country to inspect its annual services.', absent: 'No annual services figures are available here for this country. That does not mean it has no trade in services.',
    error: 'The verified services report is temporarily unavailable.', export: 'Exports', import: 'Imports', balance: 'Balance',
    trend: 'Annual services trend', categories: 'Largest service groups', partners: 'Largest partners',
    coverage: (a, b) => `Figures reported for ${a} of the ${b} years since 2000`,
    note: 'Source: UN Comtrade, reported by the selected country, current US dollars. Services come from the balance of payments and goods from customs records, so the two balances are not added together. The world total is a reported figure, not a sum of partners. A missing year is not zero.',
    none: 'No reported observations', noPartners: 'The country did not report a split by partner for this year.', year: 'Year', table: 'Annual values in a table',
    euScope: 'This EU total also counts trade between member states, unlike the goods figures above, which cover only trade with the rest of the world. It is therefore much larger than what the EU sells and buys outside its borders. The partners listed are all outside the EU.',
    classChange: year => `Services were grouped differently before ${year}, so compare older years with care.`
  } : {
    nav: 'Služby', title: 'Obchod se službami', surplus: 'Přebytek', deficit: 'Schodek', source: 'Údaje o službách (JSON) ↗',
    loading: 'Načítání ročních služeb…', select: 'Vyberte zemi pro zobrazení ročního obchodu se službami.', absent: 'Roční údaje o službách pro tuto zemi tu nejsou. Neznamená to, že se službami neobchoduje.',
    error: 'Ověřená zpráva o službách je dočasně nedostupná.', export: 'Vývoz', import: 'Dovoz', balance: 'Bilance',
    trend: 'Roční vývoj služeb', categories: 'Největší skupiny služeb', partners: 'Největší partneři',
    coverage: (a, b) => `Údaje jsou hlášeny za ${a} z ${b} let od roku 2000`,
    note: 'Zdroj: UN Comtrade, hlášení vybrané země, běžné USD. Služby vycházejí z platební bilance, zboží z celních záznamů, proto obě bilance nesčítáme. Součet za celý svět je hlášený údaj, ne součet partnerů. Chybějící rok není nula.',
    none: 'Žádná hlášená pozorování', noPartners: 'Rozdělení podle partnerů země za tento rok neuvedla.', year: 'Rok', table: 'Roční hodnoty v tabulce',
    euScope: 'Tento součet za EU zahrnuje i obchod mezi členskými státy, na rozdíl od údajů o zboží výše, které počítají jen obchod se zbytkem světa. Je proto mnohem vyšší než to, co EU prodá a nakoupí za svými hranicemi. Uvedení partneři jsou všichni mimo EU.',
    classChange: year => `Před rokem ${year} se služby třídily jinak, starší roky proto srovnávejte opatrně.`
  };
  const number = new Intl.NumberFormat(en ? 'en-US' : 'cs-CZ', {notation: 'compact', minimumSignificantDigits: 3, maximumSignificantDigits: 3, style: 'currency', currency: 'USD', currencyDisplay: en ? 'symbol' : 'code'});
  const exact = new Intl.NumberFormat(en ? 'en-US' : 'cs-CZ', {maximumFractionDigits: 0});
  const money = value => number.format(value).replace(/^-/, '−');
  const signed = value => `${value > 0 ? '+' : ''}${money(value)}`;
  // Short names for the twelve top-level service categories.
  const categoryNames = {
    SA: ['Zpracování cizího zboží', 'Processing of goods for others'], SB: ['Údržba a opravy', 'Maintenance and repair'], SC: ['Doprava', 'Transport'],
    SD: ['Cestovní ruch', 'Travel'], SE: ['Stavebnictví', 'Construction'], SF: ['Pojištění a penze', 'Insurance and pensions'],
    SG: ['Finanční služby', 'Financial services'], SH: ['Licence a duševní vlastnictví', 'Licences and intellectual property'], SI: ['Telekomunikace a IT', 'Telecoms and IT'],
    SJ: ['Ostatní služby pro firmy', 'Other business services'], SK: ['Osobní, kulturní a rekreační služby', 'Personal, cultural and recreational services'], SL: ['Vládní služby', 'Government services']
  };
  // The source codes the same groups differently in EBOPS 2010 (1–12) and EBOPS 2002 (205–291).
  'SA SB SC SD SE SF SG SH SI SJ SK SL'.split(' ').forEach((code, index) => {categoryNames[index + 1] = categoryNames[code];});
  Object.assign(categoryNames, {
    205: categoryNames.SC, 236: categoryNames.SD, 245: ['Pošty a telekomunikace', 'Post and telecoms'], 249: categoryNames.SE,
    253: ['Pojištění', 'Insurance'], 260: categoryNames.SG, 262: ['IT a informační služby', 'IT and information services'],
    266: ['Licence a autorské poplatky', 'Royalties and licence fees'], 268: categoryNames.SJ, 287: categoryNames.SK, 291: categoryNames.SL
  });
  const label = (row, kind) => (kind === 'category' ? categoryNames[row.code]?.[en ? 1 : 0] : window.PSDTradePlaceName?.(row.code, row.name)) || row.name || row.code || '—';
  const state = {data: null, flow: 'export', serial: 0};
  const setText = (id, value) => {$(id).textContent = value;};
  setText('trade-services-nav', copy.nav);
  setText('trade-services-title', copy.title);
  setText('trade-services-api', copy.source);
  setText('trade-services-trend-title', copy.trend);
  setText('trade-services-categories-title', copy.categories);
  setText('trade-services-partners-title', copy.partners);
  setText('trade-services-note-copy', copy.note);
  setText('trade-services-table-title', copy.table);
  setText('trade-services-table-year', copy.year);
  setText('trade-services-table-export', `${copy.export} · USD`);
  setText('trade-services-table-import', `${copy.import} · USD`);
  setText('trade-services-status', copy.select);
  const buttons = [...$('trade-services-flow').querySelectorAll('button')];
  buttons.forEach(button => {
    button.textContent = copy[button.dataset.flow];
    button.addEventListener('click', () => {
      state.flow = button.dataset.flow;
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      section.dataset.flow = state.flow;
      if (state.data) renderRanks(state.data);
    });
  });

  function renderRank(target, rows, kind) {
    target.replaceChildren();
    const ranked = rows.filter(row => row.flow === state.flow && row.value_usd > 0)
      .sort((a, b) => b.value_usd - a.value_usd).slice(0, 7);
    if (!ranked.length) {const p = document.createElement('p'); p.className = 'trade-services-empty'; p.textContent = kind === 'partner' ? copy.noPartners : copy.none; target.append(p); return;}
    const max = ranked[0].value_usd;
    ranked.forEach(row => {
      const item = document.createElement('div'); item.className = 'trade-services-rank';
      const head = document.createElement('div'); head.className = 'trade-services-rank-head';
      const name = document.createElement('span'); name.textContent = label(row, kind);
      const amount = document.createElement('strong'); amount.textContent = money(row.value_usd);
      amount.title = `${exact.format(row.value_usd)} USD`;
      const bar = document.createElement('div'); bar.className = 'trade-services-rank-bar';
      const fill = document.createElement('i'); fill.style.width = `${Math.max(1, 100 * row.value_usd / max)}%`;
      head.append(name, amount); bar.append(fill); item.append(head, bar); target.append(item);
    });
  }
  function renderRanks(data) {
    renderRank($('trade-services-categories'), data.categories || [], 'category');
    // The export/import switch sits in the neighbouring card, so this heading names the direction.
    setText('trade-services-partners-title', `${copy.partners}: ${copy[state.flow].toLowerCase()}`);
    renderRank($('trade-services-partners'), data.partners || [], 'partner');
  }
  // Most countries end in 2024 or earlier; a few already report the following year.
  const lastYear = data => Math.max(2024, data.latest_year);
  const span = data => lastYear(data) - 1999;
  function classificationChange(data) {
    const isNew = row => String(row.classification || '').startsWith('EB10');
    const older = data.totals.some(row => !isNew(row));
    const newer = data.totals.filter(isNew).map(row => row.year);
    return older && newer.length ? Math.min(...newer) : null;
  }
  function drawTrend(data) {
    const target = $('trade-services-chart');
    const table = $('trade-services-table-body');
    const totals = new Map((data.totals || []).map(row => [`${row.year}:${row.flow}`, row]));
    const rows = Array.from({length: span(data)}, (_, index) => {
      const year = 2000 + index;
      const exports = totals.get(`${year}:export`);
      const imports = totals.get(`${year}:import`);
      return {year, export: exports?.value_usd ?? null, import: imports?.value_usd ?? null,
        source_export: exports?.source_value_usd ?? null, source_import: imports?.source_value_usd ?? null};
    });
    table.replaceChildren();
    rows.slice().reverse().forEach(row => {
      const tr = document.createElement('tr');
      const year = document.createElement('th'); year.scope = 'row'; year.textContent = String(row.year); tr.append(year);
      for (const flow of ['export', 'import']) {
        const cell = document.createElement('td');
        cell.textContent = row[`source_${flow}`] == null ? '—' : `${row[`source_${flow}`]} USD`;
        tr.append(cell);
      }
      table.append(tr);
    });
    target.setAttribute('aria-label', `${copy.trend}, 2000–${lastYear(data)}. ${copy.coverage(data.available_years.length, span(data))}`);
    window.PSDPlotReady.then(plot => {
      if (state.data !== data) return;
      plot.render(target, {type:'line',rows,unit:'USD',locale:en?'en-GB':'cs-CZ',compact:true,height:250,
        title:copy.trend,showPoints:true,
        fields:[
          {key:'export',label:copy.export,color:'#a8b63f',format:(_value,row)=>`${row.source_export} USD`},
          {key:'import',label:copy.import,color:'#6d7068',format:(_value,row)=>`${row.source_import} USD`},
        ],
      });
    }).catch(() => {if (state.data === data) target.textContent = copy.error;});
  }
  function render(data) {
    state.data = data;
    $('trade-services-status').hidden = true;
    $('trade-services-content').hidden = false;
    const latest = data.latest_year;
    setText('trade-services-year', String(latest));
    const changed = classificationChange(data);
    setText('trade-services-coverage', `${copy.coverage(data.available_years.length, span(data))}${changed ? `. ${copy.classChange(changed)}` : ''}`);
    const includesInternal = data.country === 'EUR';
    $('trade-services-scope').hidden = !includesInternal;
    setText('trade-services-scope', includesInternal ? copy.euScope : '');
    const kpis = $('trade-services-kpis'); kpis.replaceChildren();
    for (const flow of ['export', 'import']) {
      const row = data.totals.find(item => item.year === latest && item.flow === flow);
      const card = document.createElement('div'); card.className = 'trade-services-kpi';
      const label = document.createElement('span'); label.textContent = `${copy[flow]} · ${latest}`;
      const value = document.createElement('strong'); value.textContent = row ? money(row.value_usd) : '—';
      if (row) value.title = `${exact.format(row.value_usd)} USD`;
      card.append(label, value); kpis.append(card);
    }
    const exports = data.totals.find(item => item.year === latest && item.flow === 'export');
    const imports = data.totals.find(item => item.year === latest && item.flow === 'import');
    // Trade between members does not cancel out in the EU total, so its balance would mislead.
    if (exports && imports && !includesInternal) {
      const difference = exports.value_usd - imports.value_usd;
      const card = document.createElement('div'); card.className = 'trade-services-kpi';
      const label = document.createElement('span'); label.textContent = `${difference >= 0 ? copy.surplus : copy.deficit} · ${latest}`;
      const value = document.createElement('strong'); value.textContent = signed(difference);
      value.title = `${exact.format(difference)} USD`;
      card.append(label, value); kpis.append(card);
      const headline = $('trade-services-headline');
      headline.dataset.year = String(latest); headline.dataset.balance = String(difference);
      window.PSDTradeServicesLine?.();
    }
    drawTrend(data); renderRanks(data);
  }
  async function load() {
    const code = country.value;
    if (!code) return;
    const serial = ++state.serial;
    $('trade-services-content').hidden = true;
    const line = $('trade-services-headline'); line.hidden = true; delete line.dataset.year; delete line.dataset.balance;
    if (!/^[A-Z]{3}$/.test(code)) {const gone = $('trade-services-status'); gone.hidden = false; gone.textContent = copy.absent; return;}
    $('trade-services-api').href = `/api/v1/trade/services?country=${encodeURIComponent(code)}`;
    const status = $('trade-services-status'); status.hidden = false; status.textContent = copy.loading;
    try {
      const response = await fetch(`/api/v1/trade/services?country=${encodeURIComponent(code)}`, {headers:{Accept:'application/json'}});
      if (!response.ok) throw Error('services_unavailable');
      const payload = await response.json();
      if (serial !== state.serial) return;
      const data = payload.data;
      if (!data || data.country !== code || !data.latest_year || !Array.isArray(data.totals) || !Array.isArray(data.available_years)) {
        status.textContent = copy.absent; return;
      }
      render(data);
    } catch {
      if (serial === state.serial) status.textContent = copy.error;
    }
  }
  country.addEventListener('change', load);
  const observer = new MutationObserver(() => {if (/^[A-Z]{3}$/.test(country.value)) {observer.disconnect(); load();}});
  observer.observe(country, {childList:true});
  if (/^[A-Z]{3}$/.test(country.value)) {observer.disconnect(); load();}
})();
