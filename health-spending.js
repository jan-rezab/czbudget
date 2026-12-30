/* Public health spending on the Health report: what government budgets spend, how that has changed,
 * and why it can be larger than the OECD total shown elsewhere on the page. */
(() => {
  const ROOT = document.querySelector('#country-function-health');
  if (!ROOT) return;
  const state = { code: (new URLSearchParams(location.search).get('code') || 'CZE').toUpperCase(), lang: document.documentElement.lang === 'en' ? 'en' : 'cs', budgets: null, system: {} };
  const tr = (en, cs) => state.lang === 'en' ? en : cs;
  const locale = () => tr('en-GB', 'cs-CZ');
  const known = value => typeof value === 'number' && Number.isFinite(value);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const number = (value, digits = 1) => value.toLocaleString(locale(), { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const share = value => `${number(value)}${tr('%', ' %')}`;
  const round = value => Math.round(value * 10) / 10;
  const signed = value => { const shown = round(value); return `${shown > 0 ? '+' : shown < 0 ? '−' : ''}${number(Math.abs(shown))}`; };
  const name = code => window.PSDCountryNames?.name(code, state.lang) || state.budgets.countries[code]?.[`name_${state.lang}`] || code;
  const series = code => state.budgets.countries[code].categories.health.filter(point => known(point.pct_gdp));
  const EUROSTAT = 'https://ec.europa.eu/eurostat/documents/7870049/11014840/KS-FT-20-004-EN-N.pdf';

  function lead(points) {
    const first = points[0], last = points.at(-1), change = round(last.pct_gdp - first.pct_gdp), size = number(Math.abs(change));
    const compared = change === 0 ? tr(`the same share as in ${first.year}`, `stejný podíl jako v roce ${first.year}`)
      : tr(`${size} percentage points ${change > 0 ? 'more' : 'less'} than in ${first.year}`, `o ${size} procentního bodu ${change > 0 ? 'více' : 'méně'} než v roce ${first.year}`);
    return tr(`${name(state.code)}: public budgets spent ${share(last.pct_gdp)} of GDP on health in ${last.year}, ${compared}. GDP is the value of everything the economy produces in a year.`,
      `${name(state.code)}: veřejné rozpočty daly v roce ${last.year} na zdravotnictví ${share(last.pct_gdp)} HDP, ${compared}. HDP je hodnota všeho, co ekonomika za rok vytvoří.`);
  }

  // Government accounts and OECD health accounts draw the line around "health" differently, so the
  // government figure can be the larger one. Both are shown with the reason, on one zero-based scale.
  function twoCounts(budget) {
    const system = state.system[state.code], total = system?.health_gdp_pct, paid = system?.financing?.public_compulsory;
    if (!known(total)) return '';
    const publicPart = known(paid) ? total * paid / 100 : null, max = Math.max(budget.pct_gdp, total);
    const row = (label, value, year, text) => `<li><div><span>${esc(label)}</span><strong>${share(value)}</strong></div><i><b style="width:${value / max * 100}%"></b></i><p>${esc(text)} ${year}.</p></li>`;
    const larger = round(budget.pct_gdp) > round(total);
    return `<section class="health-two-counts" aria-labelledby="health-two-counts-title"><h3 id="health-two-counts-title">${larger
      ? tr('Why public spending looks higher than the total', 'Proč veřejné výdaje vypadají vyšší než celkové')
      : tr('Two ways to count health spending', 'Dva způsoby, jak výdaje na zdravotnictví počítat')}</h3>
      <p>${tr('They come from two different sets of accounts, so neither figure is a part of the other. All are shares of GDP.', 'Pocházejí ze dvou různých účetních soustav, takže jeden údaj není částí druhého. Všechny jsou podílem na HDP.')}</p>
      <ul>${row(tr('Public budgets', 'Veřejné rozpočty'), budget.pct_gdp, budget.year, tr('Everything budgets pay for health, including buildings, equipment and research. Government accounts (COFOG),', 'Vše, co rozpočty na zdravotnictví vydají, včetně budov, vybavení a výzkumu. Vládní účty (COFOG),'))}
      ${row(tr('All payers together', 'Všichni plátci dohromady'), total, system.year, tr('Care that people use, whoever pays for it, without buildings and equipment. OECD health accounts, used in the rest of this page,', 'Péče, kterou lidé využijí, ať ji platí kdokoli, bez budov a vybavení. Zdravotnické účty OECD, z nich je zbytek stránky,'))}
      ${known(publicPart) ? row(tr('Public and compulsory part of it', 'Z toho veřejné a povinné platby'), publicPart, system.year, tr(`Our calculation: ${share(paid)} of ${share(total)}. OECD health accounts,`, `Náš výpočet: ${share(paid)} z ${share(total)}. Zdravotnické účty OECD,`)) : ''}</ul>
      <p class="health-two-counts-source">${state.code === 'CZE' ? tr('For Czechia, Eurostat names the same reason: government accounts also count most costs of the central health authorities and purchases of buildings, vehicles and software. ', 'U Česka uvádí stejný důvod i Eurostat: vládní účty počítají také většinu nákladů ústředních zdravotnických úřadů a nákupy budov, vozidel a softwaru. ') : tr('On how the two sets of accounts differ: ', 'O rozdílech mezi oběma soustavami: ')}<a href="${EUROSTAT}" target="_blank" rel="noreferrer">${tr('Eurostat, quality report on healthcare expenditure, 2020 (PDF, English)', 'Eurostat, zpráva o kvalitě statistiky výdajů na zdravotní péči, 2020 (PDF, anglicky)')} ↗</a></p></section>`;
  }

  function bars(points) {
    const max = Math.max(...points.map(point => point.pct_gdp));
    return `<div class="function-bars" role="img" aria-label="${esc(points.map(point => `${point.year}: ${share(point.pct_gdp)}`).join(', '))}">${points.map(point => `<div class="function-bar-column"><span class="function-bar-value">${number(point.pct_gdp)}</span><i style="height:${point.pct_gdp / max * 100}%" title="${point.year}: ${share(point.pct_gdp)}"></i><b>${point.year}</b></div>`).join('')}</div>`;
  }

  function table(rows) {
    const provisional = tr('provisional', 'předběžné');
    return `<article class="function-ranking"><header><h3>${tr(`${rows.length} countries, public health spending`, `${rows.length} zemí, veřejné výdaje na zdravotnictví`)}</h3></header><div class="function-table-wrap"><table><thead><tr><th>${tr('Country', 'Země')}</th><th>${tr('% of GDP', '% HDP')}</th><th>${tr('Change since 2015, points', 'Změna od 2015, body')}</th><th>${tr('Year', 'Rok')}</th></tr></thead><tbody>${rows.map(row => `<tr class="${row.code === state.code ? 'selected' : ''}${row.apart ? ' scope-exception' : ''}"><td data-sort-value="${esc(name(row.code))}"><b>${esc(name(row.code))}</b>${row.apart ? `<small>${tr('counted differently, not ranked', 'počítáno jinak, bez pořadí')}</small>` : ''}</td><td data-sort-value="${row.last.pct_gdp}">${number(row.last.pct_gdp)}</td><td data-sort-value="${row.change}">${signed(row.change)}</td><td data-sort-value="${row.last.year}">${row.last.year}${row.last.status === 'P' ? `<small>${provisional}</small>` : ''}</td></tr>`).join('')}</tbody></table></div></article>`;
  }

  function render() {
    if (!state.budgets) return;
    const country = state.budgets.countries[state.code];
    const rows = Object.keys(state.budgets.countries).map(code => {
      const points = series(code), notes = state.budgets.countries[code].comparability_notes?.health;
      return { code, last: points.at(-1), change: points.at(-1).pct_gdp - points[0].pct_gdp, note: notes?.boundary_mismatch ? notes : null, apart: Boolean(notes?.boundary_mismatch) || state.budgets.countries[code].scope === 'consolidated_budget' };
    }).sort((a, b) => b.last.pct_gdp - a.last.pct_gdp);
    const heading = `<div class="detail-heading"><h2 id="country-function-health-title">${tr('Public spending on health, 2015–2024', 'Veřejné výdaje na zdravotnictví 2015–2024')}</h2>`;
    const method = `<details class="function-method"><summary>${tr('Method and sources', 'Metodika a zdroje')}</summary><p>${esc(state.budgets.methodology[state.lang])}</p><p>${tr('Share of GDP = spending in the health function (COFOG 07) divided by nominal GDP from the IMF World Economic Outlook, April 2026.', 'Podíl HDP = výdaje ve funkci zdravotnictví (COFOG 07) dělené nominálním HDP z databáze MMF World Economic Outlook, duben 2026.')}</p><div>${state.budgets.sources.filter(source => source.id !== 'us-omb').map(source => `<a href="${esc(source.url)}" target="_blank" rel="noreferrer">${esc(source.title)} ↗</a>`).join('')}<a href="/data/countries/profiles/country-functional-budgets.v2.json">${tr('Data (JSON)', 'Data (JSON)')}</a></div></details>`;
    if (!country) {
      ROOT.innerHTML = `${heading}<p>${tr(`We have no comparable series of public health spending for ${name(state.code)}. The table shows the countries that have one.`, `${name(state.code)}: srovnatelnou řadu veřejných výdajů na zdravotnictví nemáme. V tabulce jsou země, které ji mají.`)}</p></div><div class="function-grid function-grid-single">${table(rows)}</div>${method}`;
      return;
    }
    const points = series(state.code), last = points.at(-1), first = points[0], own = rows.find(row => row.code === state.code);
    const compared = rows.filter(row => !row.apart), place = compared.findIndex(row => row.code === state.code) + 1;
    const amount = known(last.amount_local_mn) ? new Intl.NumberFormat(locale(), { style: 'currency', currency: country.currency, notation: 'compact', maximumSignificantDigits: 3 }).format(last.amount_local_mn * 1e6) : '';
    const breaks = points.filter(point => point.status === 'B').map(point => point.year);
    const tile = (label, value, note) => `<article><span>${label}</span><strong>${value}</strong><small>${note}</small></article>`;
    const tiles = [
      tile(tr(`In ${last.year}`, `V roce ${last.year}`), share(last.pct_gdp), `${tr('of GDP', 'HDP')}${amount ? ` · ${amount}` : ''}${last.status === 'P' ? ` · ${tr('provisional', 'předběžné')}` : ''}`),
      tile(tr(`Change since ${first.year}`, `Změna od roku ${first.year}`), signed(last.pct_gdp - first.pct_gdp), tr('percentage points of GDP', 'procentního bodu HDP')),
      tile(tr('Average', 'Průměr'), share(points.reduce((sum, point) => sum + point.pct_gdp, 0) / points.length), `${tr('of GDP', 'HDP')} · ${first.year}–${last.year}`),
      place ? tile(tr('Place', 'Pořadí'), tr(`${place} of ${compared.length}`, `${place}. z ${compared.length}`), tr('1 = highest share of GDP, comparable countries', '1 = nejvyšší podíl HDP, srovnatelné země')) : tile(tr('Place', 'Pořadí'), '—', tr('counted differently, not ranked', 'počítáno jinak, bez pořadí'))
    ].join('');
    const warnings = [own.note ? esc(own.note[state.lang]) : '',
      country.scope === 'consolidated_budget' ? tr('Counted from the consolidated state and local budget, not from COFOG accounts.', 'Počítáno z konsolidovaného státního a místního rozpočtu, ne z účtů COFOG.') : '',
      breaks.length ? tr(`The method changed in ${breaks.join(', ')}, so earlier years are not fully comparable.`, `Metodika se změnila v roce ${breaks.join(', ')}, dřívější roky proto nejsou plně srovnatelné.`) : ''].filter(Boolean);
    ROOT.innerHTML = `${heading}<p>${esc(lead(points))}</p></div><div class="function-kpis">${tiles}</div>${warnings.map(text => `<p class="health-warning">${text}</p>`).join('')}${twoCounts(last)}
      <div class="function-grid"><article class="function-trend"><header><h3>${esc(name(state.code))}: ${tr('public health spending, % of GDP', 'veřejné výdaje na zdravotnictví, % HDP')}</h3></header>${bars(points)}</article>${table(rows)}</div>${method}`;
  }

  addEventListener('countryprofilechange', event => { state.code = event.detail.code; state.lang = event.detail.lang === 'en' ? 'en' : 'cs'; render(); });
  const read = file => fetch(`/data/countries/profiles/${file}.v2.json`).then(response => { if (!response.ok) throw new Error(`${file} ${response.status}`); return response.json(); });
  // The section stands on the budget file alone; without the OECD file only the comparison of the two counts is missing.
  Promise.all([read('country-functional-budgets'), read('country-health').catch(() => ({ countries: {} }))]).then(([budgets, system]) => { state.budgets = budgets; state.system = system.countries; render(); }).catch(error => console.error('health spending', error));
})();
