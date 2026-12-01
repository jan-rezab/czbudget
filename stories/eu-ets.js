(() => {
  const host = document.querySelector('#ets-flow');
  if (!host) return;
  const model = JSON.parse(document.querySelector('#ets-flow-model').textContent);
  const query = new URLSearchParams(location.search);
  let mode = Object.hasOwn(model, query.get('flow')) ? query.get('flow') : 'money';
  let selected = Object.hasOwn(model[mode].nodes, query.get('node')) ? query.get('node') : model[mode].default;
  const lang = () => document.documentElement.lang === 'cs' ? 'cs' : 'en';
  const text = value => value[lang()];
  const ranks = host.querySelector('.ets-ranks');
  const controls = host.querySelector('.ets-controls');
  const receiptsPath = '/data/economy/eu-ets1-auction-revenue-2025-2026.v1.json';
  const latestReceipts = document.querySelector('#ets-latest-receipts');
  let receiptRows = [], receiptSource, diagramYear = '2024';
  const recipientLabels = {
    total: {en:'Total auction receipts',cs:'Aukční výnosy celkem'},
    participating_national_budgets: {en:'Participating national budgets',cs:'Rozpočty zúčastněných států'},
    innovation_fund: {en:'Innovation Fund',cs:'Inovační fond'},
    modernisation_fund: {en:'Modernisation Fund',cs:'Modernizační fond'},
    recovery_and_resilience_facility: {en:'Recovery and Resilience Facility',cs:'Nástroj pro oživení a odolnost'},
    social_climate_fund: {en:'Social Climate Fund',cs:'Sociální klimatický fond'},
  };
  controls.hidden = false;

  function renderReceipts() {
    if (!receiptRows.length) return;
    const table = latestReceipts.querySelector('table');
    const money = lang() === 'cs' ? 'mld. EUR' : 'EUR bn';
    table.caption.textContent = text({en:'Auction receipts · EUR billions',cs:'Aukční výnosy · mld. EUR'});
    table.tHead.rows[0].cells[0].textContent = text({en:'Reported destination',cs:'Vykázaný příjemce'});
    table.tHead.rows[0].cells[2].textContent = text({en:'2026 H1',cs:'2026 · 1. pololetí'});
    const body = table.tBodies[0];
    body.replaceChildren();
    for (const [recipient, labels] of Object.entries(recipientLabels)) {
      const row = body.insertRow(), label = document.createElement('th');
      label.scope = 'row'; label.textContent = text(labels); row.append(label);
      for (const period of ['2025', '2026-H1']) {
        const value = receiptRows.find((entry) => entry.recipient === recipient && entry.period === period)?.source_value;
        row.insertCell().textContent = value == null ? '—' : lang() === 'cs' ? value.replace('.', ',') : value;
      }
    }
    latestReceipts.querySelector('p').textContent = text({en:`European Commission, Table 3. Figures in ${money}. The 2026 column covers January–June.`,cs:`Evropská komise, tabulka 3. Částky v ${money}. Sloupec 2026 pokrývá leden až červen.`});
    latestReceipts.querySelector('a').href = receiptSource;
    latestReceipts.querySelector('a').textContent = text({en:'European Commission · Table 3 ↗',cs:'Evropská komise · tabulka 3 ↗'});
    latestReceipts.hidden = false;
  }

  function updateMoneyDiagram() {
    const observed = Object.fromEntries(receiptRows.filter((row) => row.period === '2025').map((row) => [row.recipient, row.source_value]));
    if (!Object.keys(recipientLabels).every((key) => typeof observed[key] === 'string')) return;
    const nodes = model.money.nodes;
    const number = (key, locale) => locale === 'cs' ? observed[key].replace('.', ',') : observed[key];
    const amount = (key, suffix = '') => ({en:`EUR ${number(key,'en')}bn${suffix}`,cs:`${number(key,'cs')} mld. EUR${suffix}`});
    diagramYear = '2025';
    nodes.auctions.value = amount('total', ' · 2025');
    nodes.auctions.detail = {en:'Total reported by the European Commission for 2025 in Table 3.',cs:'Celkové výnosy za rok 2025 podle tabulky 3 Evropské komise.'};
    nodes.states.label = recipientLabels.participating_national_budgets;
    nodes.states.value = amount('participating_national_budgets');
    nodes.states.detail = {en:'Receipts attributed to participating national budgets in Table 3.',cs:'Výnosy přiřazené rozpočtům zúčastněných států v tabulce 3.'};
    nodes.funds.value = {en:`Innovation ${number('innovation_fund','en')} · Modernisation ${number('modernisation_fund','en')}`,cs:`Inovační ${number('innovation_fund','cs')} · Modernizační ${number('modernisation_fund','cs')}`};
    nodes.funds.detail = {en:'The Commission reports the Innovation and Modernisation Funds as separate recipients.',cs:'Evropská komise vykazuje Inovační a Modernizační fond jako samostatné příjemce.'};
    nodes.other.value = {en:`RRF ${number('recovery_and_resilience_facility','en')} · SCF ${number('social_climate_fund','en')}`,cs:`RRF ${number('recovery_and_resilience_facility','cs')} · SCF ${number('social_climate_fund','cs')}`};
    nodes.other.detail = {en:'Table 3 reports receipts for the Recovery and Resilience Facility and the Social Climate Fund separately.',cs:'Tabulka 3 vykazuje výnosy Nástroje pro oživení a odolnost a Sociálního klimatického fondu zvlášť.'};
    for (const key of ['auctions', 'states', 'funds', 'other']) nodes[key].source = receiptSource;
  }
  function persist() {
    const url = new URL(location.href);
    url.searchParams.set('flow', mode); url.searchParams.set('node', selected);
    history.replaceState(null, '', url);
  }
  function inspect(key, save = false) {
    selected = key;
    const node = model[mode].nodes[key];
    host.querySelectorAll('[data-node]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.node === key)));
    host.querySelector('#ets-inspection-title').textContent = text(node.label);
    host.querySelector('#ets-inspection-copy').textContent = text(node.detail);
    host.querySelector('#ets-inspection-source').href = node.source;
    const targets = model[mode].edges.filter(([from]) => from === key).map(([,to]) => to);
    const routes = host.querySelector('#ets-routes');
    routes.replaceChildren();
    targets.forEach(target => {
      const link = document.createElement('button'); link.type = 'button'; link.dataset.flowTarget = target;
      link.textContent = '→ ' + text(model[mode].nodes[target].label); routes.append(link);
    });
    host.querySelectorAll('[data-node]').forEach(button => button.dataset.linked = String(targets.includes(button.dataset.node)));

    if (save) persist();
  }
  function render() {
    host.dataset.flow = mode;
    host.querySelectorAll('[data-flow-mode]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.flowMode === mode)));
    host.querySelector('#ets-flow-scope').textContent = mode === 'money'
      ? (lang() === 'cs' ? `EU ETS1 · aukční výnosy ${diagramYear} · šipky vyjadřují směr` : `EU ETS1 · auction receipts in ${diagramYear} · arrows show direction`)
      : (lang() === 'cs' ? 'EU ETS1 · povolenky · stavy a roční toky se nesčítají' : 'EU ETS1 · allowances · stocks and annual flows stay separate');
    ranks.replaceChildren(...model[mode].ranks.map(keys => {
      const rank = document.createElement('div'); rank.className = 'ets-rank';
      keys.forEach(key => {
        const node = model[mode].nodes[key];
        const button = document.createElement('button'); button.type = 'button'; button.className = 'ets-node'; button.dataset.node = key;
        const label = document.createElement('span'); label.textContent = text(node.label);
        const value = document.createElement('strong'); value.textContent = text(node.value);
        button.append(label, value); rank.append(button);
      });
      return rank;
    }));
    inspect(selected);
    renderReceipts();
  }
  host.addEventListener('click', event => {
    const switcher = event.target.closest('[data-flow-mode]');
    if (switcher) { mode = switcher.dataset.flowMode; selected = model[mode].default; render(); persist(); return; }
    const route = event.target.closest('[data-flow-target]');
    if (route) { inspect(route.dataset.flowTarget, true); ranks.querySelector(`[data-node="${selected}"]`).focus(); return; }
    const button = event.target.closest('[data-node]');
    if (button) inspect(button.dataset.node, true);
  });
  ranks.addEventListener('keydown', event => {
    const button = event.target.closest('[data-node]');
    if (!button) return;
    const keys = model[mode].ranks.flat(), index = keys.indexOf(button.dataset.node);
    let key;
    if (['ArrowRight', 'ArrowDown'].includes(event.key)) key = keys[(index + 1) % keys.length];
    if (['ArrowLeft', 'ArrowUp'].includes(event.key)) key = keys[(index + keys.length - 1) % keys.length];
    if (event.key === 'Home' || event.key === 'Escape') key = model[mode].default;
    if (event.key === 'End') key = keys.at(-1);
    if (key) { event.preventDefault(); inspect(key, true); ranks.querySelector(`[data-node="${key}"]`).focus(); }
  });
  window.addEventListener('psdlanguagechange', render);
  render(); host.dataset.ready = 'true';
  fetch(receiptsPath).then((response) => {
    if (!response.ok) throw new Error(response.status);
    return response.json();
  }).then((data) => {
    if (!latestReceipts || !Array.isArray(data.rows) || !data.sources?.commission_carbon_market_report?.url) return;
    receiptRows = data.rows;
    receiptSource = data.sources.commission_carbon_market_report.url;
    updateMoneyDiagram();
    render();
  }).catch(() => {});
})();
