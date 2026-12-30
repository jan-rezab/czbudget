import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, linkSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { strayText } from '../release/html-attributes.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('first-response shells carry the requested country and language', () => {
  const output = mkdtempSync(path.join(os.tmpdir(), 'psd-shell-test-'));
  try {
    const run = spawnSync('node', ['scripts/render-localized-shells.mjs', root, output], { cwd: root, encoding: 'utf8' });
    assert.equal(run.status, 0, run.stderr);
    assert.equal(readdirSync(path.join(output, 'country-shells')).length, 390);
    const manifest=JSON.parse(readFileSync(path.join(output,'localized-shells.json'),'utf8'));
    const registry=JSON.parse(readFileSync(path.join(root,'deep-dives/reports.json'),'utf8'));
    const nginx=readFileSync(path.join(root,'nginx.conf.template'),'utf8');
    for(const report of registry.reports) {
      const route='/'+report.navPath.split('?')[0];
      assert.ok(manifest.routes.some(entry=>entry.route===route), `Missing report shell: ${route}`);
      const files=manifest.routes.find(entry=>entry.route===route);
      for(const file of [files.file,files.englishFile]) {
        const html=readFileSync(path.join(output,file),'utf8');
        for(const field of ['meta property="og:title"','meta property="og:description"','meta property="og:image"','meta property="og:image:alt"','meta name="twitter:image"','meta name="description"','rel="canonical"']) {
          assert.equal(html.split(field).length,2,`${file}: ${field}`);
        }
        for(const [,json] of html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g)) JSON.parse(json);
        assert.match(html,/application\/ld\+json/,`No structured data: ${file}`);
      }
    }
    // Gaps between tags stay empty. An empty label in one report once filled them on every page.
    for(const file of manifest.files.filter(name=>name.endsWith('.html')))
      assert.deepEqual(strayText(readFileSync(path.join(output,file),'utf8')),[],`Stray text: ${file}`);
    for(const entry of manifest.routes) {
      const html=readFileSync(path.join(output,entry.englishFile),'utf8');
      assert.match(html,/<html lang="en"/);
      assert.ok(html.includes(`rel="canonical" href="https://publicspendingdata.org${entry.route}?lang=en"`),entry.route);
      for(const language of ['cs','en']) assert.ok(html.includes(`hreflang="${language}" href="https://publicspendingdata.org${entry.route}?lang=${language}"`),entry.route);
      assert.ok(nginx.includes(`"${entry.route}:en" /${entry.englishFile};`), `Unrouted shell: ${entry.route}`);
      assert.match(html,/<h1\b/);
      assert.doesNotMatch(html,/<title>[^<]*(?:Rozpočet|Výdaje|Mapa|Srovnání|Provozní)/);
    }
    // A search engine reads the same title in the first response as a visitor sees after the scripts run.
    const defense=file=>readFileSync(path.join(output,'deep-dives/defense',file),'utf8');
    assert.match(defense('index.html'),/<title>Výdaje na obranu v zemích NATO 1990–2026/);
    assert.match(defense('index.en.html'),/<title>NATO defense spending by country, 1990–2026/);
    assert.match(defense('index.en.html'),/og:image" content="https:\/\/publicspendingdata\.org\/assets\/og-defense\.png"/);
    const budget=readFileSync(path.join(output,'cesky-rozpocet.en.html'),'utf8');
    const originalBudget=readFileSync(path.join(root,'cesky-rozpocet.html'),'utf8');
    assert.match(budget,/data-rendered-language="en"/);
    const directory=readFileSync(path.join(output,'municipalities/index.en.html'),'utf8');
    assert.match(directory,/data-placeholder="searchPlaceholder" placeholder="Name or national code…"/);
    const capitalPage=readFileSync(path.join(output,'eu-capitals.en.html'),'utf8');
    assert.match(capitalPage,/data-i18n-placeholder="searchPlaceholder"/);
    assert.doesNotMatch(capitalPage,/placeholder="Praha, France…"/);
    assert.match(budget,/Czech budget over time/);
    assert.match(budget,/Most profitable strategic entities/);
    assert.match(budget,/Comparable statements 2024|Comparable 2024 statements/);
    assert.deepEqual([...budget.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]).filter(id=>!id.startsWith('alternate-')&&id!=='canonical-url').sort(),[...originalBudget.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]).filter(id=>!id.startsWith('alternate-')&&id!=='canonical-url').sort(),'The full budget retains every section, chart mount and control');
    assert.equal((budget.match(/<section\b/g)||[]).length,(originalBudget.match(/<section\b/g)||[]).length);
    assert.match(readFileSync(path.join(output,'municipalities/germany/index.en.html'),'utf8'),/<h1 id="country-title">[^<]*German/);
    assert.match(readFileSync(path.join(output,'process/log/index.en.html'),'utf8'),/<h1>Data processing and release log<\/h1>/);
    assert.match(readFileSync(path.join(output,'deep-dives/trade/index.en.html'),'utf8'),/Trade in services/);
    assert.doesNotMatch(budget,/Součty za všechny|Nejziskovější|Nový úplný rámec/);
    assert.ok(!readdirSync(path.join(output, 'country-shells')).includes('zzz.en.html'));
    for (const [slug, code, name] of [['germany', 'DEU', 'Germany'], ['chn', 'CHN', 'China']]) {
      const html = readFileSync(path.join(output, 'country-shells', `${slug}.en.html`), 'utf8');
      assert.match(html, /<html lang="en">/);
      assert.match(html, /<meta id="og-url" property="og:url"/);
      assert.match(html, new RegExp(`<h1 id="country-name">${name}</h1>`));
      assert.match(html, new RegExp(`<span class="country-code-large" id="country-code">${code}</span>`));
      assert.match(html, new RegExp(`"url":"https://publicspendingdata.org/countries/${slug}"`));
      assert.match(html, new RegExp(`"spatialCoverage":\\{"@type":"Country","name":"${name}"`));
      assert.doesNotMatch(html, /<h1 id="country-name">Česko<\/h1>|data-shell-pending/);
    }
    const home = readFileSync(path.join(output, 'index.en.html'), 'utf8');
    assert.match(home, /<html lang="en">/);
    assert.match(home, /Follow public money/);
    assert.ok(home.indexOf('class="home-path-grid"') > 0 && home.indexOf('class="home-path-grid"') < home.indexOf('id="hero-bars"'));
    assert.ok(home.includes('href="#categories"><span data-i18n="budgetSample">Sample budgets</span>'));
    const sections = ['class="home-hero"', '<h1>', 'id="home-search"', 'class="home-path-grid"', 'id="spending"', 'id="hero-bars"', 'class="home-stats"', 'id="deficits"', 'id="categories"', 'id="macro"', 'id="health-performance-compare"', 'id="countries"'];
    for (const [i, section] of sections.entries()) {
      assert.ok(home.indexOf(section) > (i ? home.indexOf(sections[i-1]) : -1), section);
    }
    assert.equal((home.match(/class="directory-path"/g) || []).length, 4);
    assert.match(home, /placeholder="Find a municipality, country or report"/);
    assert.ok(home.includes('href="/comparison.html?lang=en"'));
    assert.ok(home.includes('href="/deep-dives/capital-cities/?city=prague-cz&amp;lang=en"'));
    assert.ok(home.includes('href="/czech-sources.html?lang=en#source-datasets"'));
    assert.doesNotMatch(home, /<a\b[^>]*href="[^"]*lang=cs/);
    assert.match(home, /Itemized municipal budgets are published for only some countries/);
    assert.match(home, /Loading comparison…/);
    assert.match(home, /Loading health indicators…/);
    assert.doesNotMatch(home, /Načítám/);
    const about = readFileSync(path.join(output, 'about.en.html'), 'utf8');
    assert.match(about, /<h1 data-page-copy="aboutTitle">About Public Spending Data<\/h1>/);
    assert.match(about, /We bring together official budget data/);
    assert.match(about, /Official website ↗/);
    assert.match(about, /Results and impact ↗/);
    assert.match(about, /Support Hlidac statu, z\.u\. ↗/);
    assert.doesNotMatch(about, /Oficiální web|Výsledky a dopad|Podpořit/);
    const coverage = readFileSync(path.join(output, 'methodology.en.html'), 'utf8');
    assert.match(coverage, /<h1 data-status-copy="pageTitle">Coverage<\/h1>/);
    assert.match(coverage, /Data freshness by layer/);
    const reports = readFileSync(path.join(output, 'deep-dives/index.en.html'), 'utf8');
    assert.match(reports, /<h1 id="reports-title" data-deep-copy="indexTitle">Budgets by topic<\/h1>/);
    assert.doesNotMatch(reports, /5 zemí \/ countries|7 views \/ pohledů/);
  } finally {
    rmSync(output, { recursive: true, force: true });
  }
});


test('rendering staged source copies never modifies hard-linked checkout files', () => {
  // Cloud Build mounts /workspace separately from /tmp; a hard-link fixture
  // must share the source filesystem to exercise replacement of a real link.
  const output=mkdtempSync(path.join(root,'.psd-shell-links-'));
  try {
    const before=readFileSync(path.join(root,'about.html'),'utf8');
    linkSync(path.join(root,'about.html'),path.join(output,'about.html'));
    const run=spawnSync('node',['scripts/render-localized-shells.mjs',root,output],{cwd:root,encoding:'utf8'});
    assert.equal(run.status,0,run.stderr);
    assert.equal(readFileSync(path.join(root,'about.html'),'utf8'),before);
    assert.notEqual(readFileSync(path.join(output,'about.html'),'utf8'),before);
  } finally {rmSync(output,{recursive:true,force:true});}
});

test('thin countries are pre-rendered with only the sections that hold data', () => {
  const output = mkdtempSync(path.join(os.tmpdir(), 'psd-shell-basic-'));
  try {
    const run = spawnSync('node', ['scripts/render-localized-shells.mjs', root, output], { cwd: root, encoding: 'utf8' });
    assert.equal(run.status, 0, run.stderr);
    const shell = name => readFileSync(path.join(output, 'country-shells', name), 'utf8');
    const hungary = shell('hun.en.html');
    assert.match(hungary, /<body class="country-page country-profile-basic" data-profile-code="HUN">/);
    assert.match(hungary, /We have IMF figures for this country from 2005 to 2025/);
    assert.match(hungary, /<section[^>]*id="spending" data-profile-hidden/);
    assert.doesNotMatch(hungary, /<section[^>]*id="trend" data-profile-hidden/);
    assert.match(shell('hun.cs.html'), /Pro tuto zemi máme údaje IMF za roky 2005–2025/);
    const cuba = shell('cub.en.html');
    assert.match(cuba, /country-profile-none/);
    assert.match(cuba, /We have no public finance data for this country/);
    assert.doesNotMatch(cuba, /"@type":"Dataset"/);
    const germany = shell('germany.en.html');
    assert.match(germany, /<body class="country-page">/);
    assert.doesNotMatch(germany, /data-profile-hidden|country-basic-index/);
    assert.match(shell('tur.en.html'), /<h1 id="country-name">Türkiye<\/h1>/);
  } finally { rmSync(output, { recursive: true, force: true }); }
});

test('the stray text check finds text in gaps and accepts ordinary pages', () => {
  const page='<!doctype html>\n<html lang="en"><head><title>A > b</title><script>if(a<b)x="<p>"</script></head>\n<body><p>One <b>two</b></p><!-- note --><ul>\n <li>Item<br></ul><svg><path d=""/><text>5</text></svg></body></html>';
  assert.deepEqual(strayText(page),[]);
  assert.deepEqual(strayText(page.replace('<ul>\n','<ul>USD bn')),['ul: USD bn']);
  assert.deepEqual(strayText(page.replace('</head>\n','</head>USD bn')),['html: USD bn']);
  assert.deepEqual(strayText('USD bn'+page),['page: USD bn']);
});
