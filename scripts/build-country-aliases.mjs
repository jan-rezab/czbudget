// Redirect guesses such as /countries/hungary, and old /country.html?code=HUN links, to
// the published /countries/hun. Both lists come from country-names.js and
// country-routes.js, the same two files the pages use, and are written between the
// markers in nginx.conf.template.
//   node scripts/build-country-aliases.mjs          rewrite the block
//   node scripts/build-country-aliases.mjs --check  fail when the block is out of date
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = resolve(import.meta.dirname, '..');

// Everyday names that differ from the name used on the site.
const OTHER_NAMES = {
  'brunei': 'BRN', 'cabo-verde': 'CPV', 'czech-republic': 'CZE',
  'democratic-republic-of-the-congo': 'COD', 'east-timor': 'TLS', 'eswatini': 'SWZ',
  'great-britain': 'GBR', 'ivory-coast': 'CIV', 'laos': 'LAO', 'micronesia': 'FSM',
  'north-macedonia': 'MKD', 'palestine': 'PSE', 'republic-of-the-congo': 'COG',
  'turkiye': 'TUR', 'uk': 'GBR', 'us': 'USA', 'vatican': 'VAT',
};

const browserGlobal = (file, name) => {
  const context = { window: {}, location: { pathname: '/', search: '' }, URLSearchParams };
  vm.runInNewContext(readFileSync(resolve(root, file), 'utf8'), context, { timeout: 1000 });
  return context.window[name];
};
const slugify = value => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const { countries, formerNames } = browserGlobal('country-names.js', 'PSDCountryNames');
const { slugs } = browserGlobal('country-routes.js', 'PSDCountryRoutes');
const published = code => slugs[code] || code.toLowerCase();

/** Map of ISO3 code -> published slug, for every country on the site. */
export const countrySlugs = () => new Map(Object.keys(countries).sort().map(code => [code, published(code)]));

/** Map of guess -> published slug. A published slug is never a key. */
export function countryAliases() {
  const valid = new Set(countrySlugs().values());
  const aliases = new Map();
  const add = (guess, code) => {
    if (!countries[code]) throw new Error(`Unknown country ${code}`);
    if (valid.has(guess)) return;
    if (aliases.has(guess) && aliases.get(guess) !== published(code)) throw new Error(`Ambiguous country alias ${guess}`);
    aliases.set(guess, published(code));
  };
  for (const [code, names] of Object.entries(countries)) {
    add(slugify(names[1]), code);
    add(code.toLowerCase(), code);
  }
  // A renamed country keeps the address people already use, for example /countries/turkey.
  for (const [code, former] of Object.entries(formerNames)) for (const name of former) add(slugify(name), code);
  for (const [guess, code] of Object.entries(OTHER_NAMES)) add(guess, code);
  return new Map([...aliases].sort(([a], [b]) => a < b ? -1 : 1));
}

function fill(template, name, lines) {
  const start = `  # generated:${name}:start (node scripts/build-country-aliases.mjs)\n`;
  const from = template.indexOf(start), to = template.indexOf(`  # generated:${name}:end`);
  if (from < 0 || to < from) throw new Error(`nginx.conf.template has no ${name} markers`);
  return template.slice(0, from) + start + lines.map(line => `  ${line};\n`).join('') + template.slice(to);
}
export function renderCountryAliases(template) {
  const codes = fill(template, 'country-codes', [...countrySlugs()].map(([code, slug]) => `${code} /countries/${slug}`));
  return fill(codes, 'country-aliases', [...countryAliases()].map(([guess, slug]) => `${guess} ${slug}`));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const file = resolve(root, 'nginx.conf.template');
  const current = readFileSync(file, 'utf8'), next = renderCountryAliases(current);
  if (process.argv.includes('--check')) {
    if (current !== next) throw new Error('Country aliases are out of date: run node scripts/build-country-aliases.mjs');
    console.log(`Country redirects are current: ${countryAliases().size} names, ${countrySlugs().size} codes`);
  } else {
    writeFileSync(file, next);
    console.log(`Wrote ${countryAliases().size} names and ${countrySlugs().size} codes to nginx.conf.template`);
  }
}
