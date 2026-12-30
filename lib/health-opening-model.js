/* What the Health report opens with: which countries spend about the same per person,
 * how life expectancy compares, and the sentence that says so. No drawing, no DOM. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.PSDHealthOpening = api;
})(typeof window === 'undefined' ? globalThis : window, function () {
  const BAND = 0.05;
  const known = value => typeof value === 'number' && Number.isFinite(value);
  const tenth = value => Math.round(value * 10) / 10;
  const median = values => {
    const sorted = values.filter(known).sort((a, b) => a - b), mid = Math.floor(sorted.length / 2);
    return sorted.length ? (sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2) : null;
  };

  // One row per country in the life-expectancy file. Spending is OECD System of Health Accounts only.
  function rows(health, performance) {
    return Object.keys(performance).sort().map(code => {
      const system = health[code], life = performance[code].outcomes?.life_expectancy_years;
      return { code, spend: known(system?.per_capita_ppp) ? system.per_capita_ppp : null, spendYear: system?.year ?? null, life: known(life?.value) ? tenth(life.value) : null, lifeYear: life?.year ?? null };
    });
  }

  function compare(all, code) {
    const self = all.find(row => row.code === code), plotted = all.filter(row => known(row.spend) && known(row.life));
    if (!self) return null;
    const lives = all.filter(row => known(row.life));
    const base = { self, plotted, countries: lives.length, rank: known(self.life) ? lives.filter(row => row.life > self.life).length + 1 : null, peers: [] };
    if (!known(self.life)) return { ...base, kind: 'none' };
    if (!known(self.spend)) return { ...base, kind: 'life' };
    const peers = plotted.filter(row => row.code !== code && Math.abs(row.spend / self.spend - 1) <= BAND + 1e-9);
    const band = { from: self.spend * (1 - BAND), to: self.spend * (1 + BAND) };
    if (!peers.length) return { ...base, kind: 'median', ratio: self.spend / median(plotted.map(row => row.spend)), gap: tenth(self.life - median(plotted.map(row => row.life))) };
    const gaps = peers.map(row => tenth(row.life - self.life));
    const low = Math.min(...gaps), high = Math.max(...gaps);
    const kind = low > 0 ? 'longer' : high < 0 ? 'shorter' : peers.length === 1 ? 'same' : 'mixed';
    const near = Math.min(Math.abs(low), Math.abs(high)), far = Math.max(Math.abs(low), Math.abs(high));
    return { ...base, kind, peers, band, near, far, place: peers.filter(row => row.life > self.life).length + 1 };
  }

  const THE = new Set(['USA', 'GBR', 'NLD']);
  function headline(result, lang, name) {
    const en = lang === 'en', code = result.self.code, called = item => (en && THE.has(item) ? 'the ' : '') + name(item);
    const country = called(code), format = (value, digits, least = digits) => value.toLocaleString(en ? 'en-GB' : 'cs-CZ', { minimumFractionDigits: least, maximumFractionDigits: digits });
    // Whole years read faster; below one year the decimal is the whole message.
    const figure = value => value >= 1 ? format(Math.round(value), 0) : format(value, 1);
    const word = text => en ? (text === '1' ? 'year' : 'years') : (/[.,]/.test(text) ? 'roku' : text === '1' ? 'rok' : /^[234]$/.test(text) ? 'roky' : 'let');
    const a = known(result.near) ? figure(result.near) : '', b = known(result.far) ? figure(result.far) : '';
    const about = en ? '' : 'o ';
    // A gap that starts under a year would mix 0.6 with whole years, so only its far end is named.
    const span = a === b ? `${about}${b} ${word(b)}` : result.near < 1 ? (en ? `up to ${b} ${word(b)}` : `až o ${b} ${word(b)}`) : en ? `${a} to ${b} years` : `o ${a} až ${b} ${word(b)}`;
    const more = result.kind === 'longer', one = result.peers.length === 1 ? called(result.peers[0].code) : '';
    if (result.kind === 'longer' || result.kind === 'shorter') {
      if (one) return en ? `Health: ${one} spends what ${country} spends, and people live ${span} ${more ? 'longer' : 'less'}` : `Zdraví: ${one} vydává na osobu tolik co ${country} a lidé tam žijí ${span} ${more ? 'déle' : 'méně'}`;
      return en ? `Health: countries that spend what ${country} spends live ${span} ${more ? 'longer' : 'less'}` : `Zdraví: v zemích, které vydávají na osobu tolik co ${country}, se žije ${span} ${more ? 'déle' : 'méně'}`;
    }
    if (result.kind === 'same') return en ? `Health: ${one} spends what ${country} spends, and people live just as long` : `Zdraví: ${one} vydává na osobu tolik co ${country} a lidé tam žijí stejně dlouho`;
    const nth = n => en ? n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th') : `${n}.`;
    if (result.kind === 'mixed') return en ? `Health: for life expectancy, ${country} is ${nth(result.place)} of ${result.peers.length + 1} countries that spend about the same` : `Zdraví: ${country} je v naději dožití ${nth(result.place)} mezi ${result.peers.length + 1} zeměmi s podobnými výdaji`;
    if (result.kind === 'median') {
      const ratio = result.ratio, close = Math.abs(ratio - 1) < 0.05, gap = format(Math.abs(result.gap), 1, 0);
      const spends = en ? (close ? 'about the median' : ratio >= 1.95 ? `${format(ratio, 1, 0)} times the median` : `${format(Math.abs(ratio - 1) * 100, 0)}% ${ratio > 1 ? 'more' : 'less'} than the median`)
        : (close ? 'výdaje kolem mediánu' : ratio >= 1.95 ? `výdaje ${format(ratio, 1, 0)}× medián` : `výdaje o ${format(Math.abs(ratio - 1) * 100, 0)} % ${ratio > 1 ? 'nad' : 'pod'} mediánem`);
      if (en) return `Health: ${country} spends ${spends} per person, and people live ${result.gap === 0 ? 'as long as the median' : `${gap} ${word(gap)} ${result.gap > 0 ? 'longer' : 'less'}`}`;
      return `Zdraví, ${country}: ${spends}, naděje dožití ${result.gap === 0 ? 'na mediánu' : `o ${gap} ${word(gap)} ${result.gap > 0 ? 'vyšší' : 'nižší'}`}`;
    }
    if (result.kind === 'life') return en ? `Health: life expectancy in ${country} is ${format(result.self.life, 1)} years, ${nth(result.rank)} of ${result.countries} countries` : `Zdraví, ${country}: naděje dožití ${format(result.self.life, 1)} roku, ${nth(result.rank)} z ${result.countries} zemí`;
    return en ? `Health in ${country}` : `Zdraví: ${country}`;
  }
  return { BAND, known, median, rows, compare, headline };
});
