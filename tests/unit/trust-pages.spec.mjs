import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { extractCopy } from '../../scripts/localized-shell-copy.mjs';
import { countryAliases, countrySlugs, renderCountryAliases } from '../../scripts/build-country-aliases.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const read = file => readFileSync(path.join(root, file), 'utf8');
const source = read('trust-pages.js');
const pages = ['404.html'];

test('the Czech HTML matches the dictionary and both languages have the same keys', () => {
  const cs = extractCopy(source, 'copy', 'cs'), en = extractCopy(source, 'copy', 'en');
  assert.deepEqual(Object.keys(cs), Object.keys(en));
  const used = new Set();
  for (const page of pages) for (const [, , key, text] of read(page).matchAll(/<([a-z0-9]+)\b[^>]*data-page-copy="([^"]+)"[^>]*>([\s\S]*?)<\/\1>/g)) {
    used.add(key);
    assert.equal(text, cs[key], `${page}: ${key}`);
  }
  assert.deepEqual(Object.keys(cs).filter(key => !used.has(key)), [], 'every text is used');
});

test('the 404 page works at any address and stays out of search', () => {
  const html = read('404.html');
  for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) assert.match(url, /^(?:\/|https:|mailto:)/, url);
  assert.match(html, /<meta name="robots" content="noindex">/);
  assert.ok(!read('sitemap.xml').includes('/404.html'));
});

test('country redirects are current and cannot catch a published route', () => {
  const nginx = read('nginx.conf.template');
  assert.equal(renderCountryAliases(nginx), nginx, 'run node scripts/build-country-aliases.mjs');
  const aliases = countryAliases();
  const route = new RegExp(nginx.match(/location ~ (\^\/countries\/\(\?<country_slug>[^ ]+)/)[1]);
  const named = new Set(nginx.match(/\?<country_slug>([^)]+)\)/)[1].split('|').filter(name => !name.includes('[')));
  assert.equal(aliases.get('hungary'), 'hun');
  assert.equal(aliases.get('deu'), 'germany');
  for (const [guess, target] of aliases) {
    assert.match(`/countries/${target}`, route, `${guess} must lead to a real route`);
    assert.ok(!aliases.has(target), `${guess} -> ${target} must not redirect twice`);
    assert.ok(!named.has(guess), `${guess} is a published route`);
  }
});

test('a renamed country keeps its old address', () => {
  const aliases = countryAliases();
  for (const [guess, slug] of Object.entries({ turkey: 'tur', turkiye: 'tur', macedonia: 'mkd', swaziland: 'swz', 'cape-verde': 'cpv',
    'democratic-republic-of-congo': 'cod', 'republic-of-congo': 'cog', burma: 'mmr' })) assert.equal(aliases.get(guess), slug, guess);
});

test('every country code leads to its own profile and an unknown code to no country', () => {
  const nginx = read('nginx.conf.template'), aliases = countryAliases(), slugs = countrySlugs();
  const block = nginx.match(/map \$arg_code \$legacy_country_path \{([\s\S]*?)\n\}/)[1];
  assert.equal(slugs.size, 195);
  assert.equal(new Set(slugs.values()).size, 195);
  for (const [code, slug] of slugs) {
    assert.ok(!aliases.has(slug), slug);
    assert.ok(block.includes(`\n  ${code} /countries/${slug};`), code);
  }
  assert.match(block, /default "";/);
  assert.match(nginx, /if \(\$legacy_country_path = ""\) \{\s+return 404;/);
});

test('404 handling keeps the cost gate and the API answers', () => {
  const nginx = read('nginx.conf.template');
  const blocks = [...nginx.matchAll(/^  location ([^\n]+) \{\n([\s\S]*?)^  \}/gm)].map(([, name, body]) => ({ name, body }));
  // error_page is inherited all or nothing: a location that sets one must repeat the gate.
  for (const { name, body } of blocks.filter(block => /^\s*error_page/m.test(block.body))) assert.match(body, /error_page 403 =503 \/_cost-(?:api-)?overload;/, name);
  assert.deepEqual(blocks.filter(block => block.body.includes('proxy_intercept_errors on')).map(block => block.name), ['~ ^/(?:municipalities/[^/]+/[^/]+|cz/municipalities/[^/]+)/$']);
  assert.match(nginx, /^  error_page 403 =503 \/_cost-overload;$/m);
  assert.match(nginx, /^  error_page 404 \$psd_not_found_page;$/m);
  assert.match(nginx, /try_files \$psd_route_file \$uri \$psd_index_file \$psd_directory\/ =404;/);
});
