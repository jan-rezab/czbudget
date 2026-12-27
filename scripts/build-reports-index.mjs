#!/usr/bin/env node
// Renders the report catalogue, bilingual card copy and grouped header menu
// from deep-dives/reports.json. All three surfaces share the same registry.
//
//   node scripts/build-reports-index.mjs           rewrite the generated blocks
//   node scripts/build-reports-index.mjs --check   fail if a block is stale
//
// The generated regions are delimited by BEGIN/END markers. Edit the registry,
// never the region.
import { createHash } from "node:crypto";
import { readFile, writeFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const check = process.argv.includes("--check");
const registry = JSON.parse(await readFile(path.join(root, "deep-dives/reports.json"), "utf8"));

const LANGS = ["cs", "en"];
const cap = (value) => value.slice(0, 1).toUpperCase() + value.slice(1);
const escapeHtml = (value) => String(value).replace(/&(?![a-zA-Z#0-9]+;)/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escapeJs = (value) => JSON.stringify(String(value));
const problems = [];
// Retain page registration and copy while controlling public discovery.
const listedReports = registry.reports.filter(report => !report.listing || report.listing === "reports");
const listedShelves = registry.shelves.map(shelf => ({...shelf, clusters: shelf.clusters.filter(cluster => listedReports.some(report => report.shelf === shelf.id && report.cluster === cluster.id))})).filter(shelf => shelf.clusters.length);

// ---------------------------------------------------------------- copy keys
// One key per string the pages translate at runtime. Report titles and blurbs
// keep their historical key names so report pages that reuse them keep working.
const copy = { cs: {}, en: {} };
const put = (key, pair) => { for (const lang of LANGS) copy[lang][key] = pair[lang]; };

for (const [key, pair] of Object.entries(registry.chrome)) put(key, pair);
for (const shelf of registry.shelves) {
  put(`shelf${cap(shelf.id)}Kicker`, shelf.kicker);
  put(`shelf${cap(shelf.id)}Title`, shelf.title);
  put(`shelf${cap(shelf.id)}Intro`, shelf.intro);
  for (const cluster of shelf.clusters) {
    if (cluster.title) put(`cluster${cap(cluster.id)}Title`, cluster.title);
    if (cluster.intro) put(`cluster${cap(cluster.id)}Intro`, cluster.intro);
  }
}
for (const report of registry.reports) {
  put(report.key, report.title);
  put(`${report.key}Copy`, report.card);
  put(`source${cap(report.key)}`, report.source);
  if (report.place) put(`place${cap(report.key)}`, report.place);
}

// ------------------------------------------------------------- registry sanity
const sprite = await readFile(path.join(root,"assets/psd-icons.svg"),"utf8");
const iconsPath = "assets/psd-icons.svg?v=" + createHash("sha256").update(sprite).digest("hex");
// Separate artwork lets later additions keep the shared sprite cached.
const iconOverrides = {};
for (const slug of ["food-security"].filter(id => listedReports.some(report => report.slug === id))) {
  const name = `assets/psd-${slug}.svg`;
  const bytes = await readFile(path.join(root,name));
  iconOverrides[slug] = name+"?v="+createHash("sha256").update(bytes).digest("hex");
}
const icon = slug => `<img alt="" aria-hidden="true" width="32" height="32" src="/${iconOverrides[slug] || iconsPath+"#"+slug}">`;
const iconIds = [...sprite.matchAll(/<view id="([a-z-]+)"/g)].map(m=>m[1]);
if (new Set(iconIds).size !== iconIds.length) problems.push("Duplicate icon");
put("allTypes", {cs:"Všechny typy",en:"All types"});
for (const [id,label] of Object.entries(registry.types)) {
  if (!label.cs || !label.en || !/^[a-z]+$/.test(id)) problems.push("Invalid type "+id);
  put("type"+cap(id),label);
}
for (const r of listedReports) {
  if (!Object.hasOwn(registry.types,r.type)) problems.push("Missing type for "+r.slug);
  if (!iconIds.includes(r.slug) && !Object.hasOwn(iconOverrides,r.slug)) problems.push("Missing icon for "+r.slug);
}
const seen = new Set();
for (const report of registry.reports) {
  if (report.listing && !["reports", "stories", "hidden"].includes(report.listing)) problems.push(`${report.slug}: unknown listing ${report.listing}`);
  if (seen.has(report.slug)) problems.push(`Duplicate report slug: ${report.slug}`);
  seen.add(report.slug);
  const shelf = registry.shelves.find((entry) => entry.id === report.shelf);
  if (!shelf) problems.push(`${report.slug}: unknown shelf ${report.shelf}`);
  else if (!shelf.clusters.some((entry) => entry.id === report.cluster)) problems.push(`${report.slug}: unknown cluster ${report.cluster}`);
  const page = path.join(root, "deep-dives", report.href.split("?")[0], "index.html");
  if (!existsSync(page)) problems.push(`${report.slug}: no page at ${path.relative(root, page)}`);
  if (!report.navPath.startsWith("deep-dives/")) problems.push(`${report.slug}: navPath must start with deep-dives/`);
  if (report.preview?.unavailable) {
    if (!report.preview.reason) problems.push(`${report.slug}: unavailable preview requires a reason`);
  } else for (const lang of LANGS) {
    const asset = report.preview?.[lang];
    if (!asset?.startsWith('assets/report-previews/') || !existsSync(path.join(root, asset))) problems.push(`${report.slug}: missing ${lang} chart preview`);
    if (!report.preview?.source?.[lang]?.url || !report.preview?.source?.[lang]?.capturedAt) problems.push(`${report.slug}: missing ${lang} preview provenance`);
  }
}
// Every published page must be in the catalogue, so a new report cannot ship orphaned.
const pages = [];
const walk = async (dir) => {
  for (const entry of await readdir(path.join(root, dir), { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const next = `${dir}/${entry.name}`;
    if (existsSync(path.join(root, next, "index.html"))) pages.push(next.replace(/^deep-dives\//, ""));
    await walk(next);
  }
};
await walk("deep-dives");
const registered = new Set(registry.reports.map((report) => report.href.split("?")[0].replace(/\/$/, "")));
for (const page of pages) if (!registered.has(page)) problems.push(`Page deep-dives/${page}/ is not in reports.json`);

// ------------------------------------------------------------------ index.html
const preview = (report) => report.preview?.unavailable
  ? `<div class="report-chart-preview preview-unavailable"><span data-deep-copy="previewUnavailable">${escapeHtml(registry.chrome.previewUnavailable.cs)}</span></div>`
  : `<figure class="report-chart-preview"><img src="../${report.preview.cs}" data-report-preview="${report.key}" data-preview-cs="../${report.preview.cs}" data-preview-en="../${report.preview.en}" alt="${escapeHtml(report.title.cs)} — ${escapeHtml(registry.chrome.headlinePreview.cs)}" width="640" height="320" loading="lazy" decoding="async"><figcaption><span data-deep-copy="headlinePreview">${escapeHtml(registry.chrome.headlinePreview.cs)}</span><span><span data-deep-copy="previewSnapshot">${escapeHtml(registry.chrome.previewSnapshot.cs)}</span> · <time datetime="${report.preview.source.cs.capturedAt.slice(0, 10)}">${report.preview.source.cs.capturedAt.slice(0, 10).split("-").reverse().map(Number).join(". ")}</time></span></figcaption></figure>`;
const card = (report) => {
  const place = report.place ? `<em class="deep-card-place" data-deep-copy="place${cap(report.key)}">${escapeHtml(report.place.cs)}</em>` : "";
  return `<a class="deep-card available" id="${report.slug}" data-report-type="${report.type}" data-deep-link href="${report.href}">`
    + `<header>${icon(report.slug)}<span data-deep-copy="source${cap(report.key)}">${escapeHtml(report.source.cs)}</span><b>${escapeHtml(report.badge)}</b></header>`
    + `<small class="report-kind" data-deep-copy="type${cap(report.type)}">${escapeHtml(registry.types[report.type].cs)}</small>`
    + `${place}<h4 data-deep-copy="${report.key}">${escapeHtml(report.title.cs)}</h4>`
    + `<p data-deep-copy="${report.key}Copy">${escapeHtml(report.card.cs)}</p>`
    + preview(report)
    + `<strong data-deep-copy="open">${escapeHtml(registry.chrome.open.cs)}</strong></a>`;
};

const contractSection = () => {
  const steps = ["topic", "country", "history", "comparison", "method"];
  return `<section class="deep-contract">`
    + `<div class="deep-section-heading"><div><span class="kicker" data-deep-copy="contract">${escapeHtml(registry.chrome.contract.cs)}</span>`
    + `<h2 data-deep-copy="contractTitle">${escapeHtml(registry.chrome.contractTitle.cs)}</h2></div>`
    + `<p data-deep-copy="contractCopy">${escapeHtml(registry.chrome.contractCopy.cs)}</p></div>`
    + `<div class="deep-contract-grid">`
    + steps.map((step, index) => `<article><b>${String(index + 1).padStart(2, "0")}</b><h3 data-deep-copy="${step}">${escapeHtml(registry.chrome[step].cs)}</h3></article>`).join("")
    + `</div></section>`;
};

const shelfSection = (shelf) => {
  const clusters = shelf.clusters.map((cluster) => {
    const cards = listedReports.filter((report) => report.shelf === shelf.id && report.cluster === cluster.id);
    if (!cards.length) return "";
    const heading = cluster.title
      ? `<div class="deep-cluster-heading"><h3 data-deep-copy="cluster${cap(cluster.id)}Title">${escapeHtml(cluster.title.cs)}</h3>`
        + (cluster.intro ? `<p data-deep-copy="cluster${cap(cluster.id)}Intro">${escapeHtml(cluster.intro.cs)}</p>` : "")
        + `</div>`
      : "";
    return `<div class="deep-cluster" id="topic-${cluster.id}">${heading}<div class="deep-card-grid">${cards.map(card).join("")}</div></div>`;
  }).join("");
  return `<section class="deep-index deep-shelf" id="${shelf.id}">`
    + `<div class="deep-section-heading"><div><span class="kicker" data-deep-copy="shelf${cap(shelf.id)}Kicker">${escapeHtml(shelf.kicker.cs)}</span>`
    + `<h2 data-deep-copy="shelf${cap(shelf.id)}Title">${escapeHtml(shelf.title.cs)}</h2></div>`
    + `<p data-deep-copy="shelf${cap(shelf.id)}Intro">${escapeHtml(shelf.intro.cs)}</p></div>`
    + clusters + `</section>`;
};

// The comparison contract only describes the cross-country shelf, so it sits
// between the two shelves rather than at the end of the page.
const catalogueIntro = () => {
  const featured = listedReports.find(report => report.slug === registry.featured);
  if (!featured) throw new Error('The featured report must exist in the catalogue');
  const text = key => `<span data-deep-copy="${key}">${escapeHtml(registry.chrome[key].cs)}</span>`;
  const topics = listedShelves.flatMap(shelf => shelf.clusters);
  return `<section class="deep-hero reports-hero" aria-labelledby="reports-title"><div class="reports-intro">`
    + `<h1 id="reports-title" data-deep-copy="indexTitle">${escapeHtml(registry.chrome.indexTitle.cs)}</h1>`
    + `<p data-deep-copy="indexIntro">${escapeHtml(registry.chrome.indexIntro.cs)}</p>`
    + `<a class="reports-browse" href="#report-library">${text('browseReports')}<span aria-hidden="true">↓</span></a></div>`
    + `<a class="reports-feature" data-deep-link href="${featured.href}"><span class="reports-feature-label">${text('featuredReport')}<span aria-hidden="true">↗</span></span>`
    + `<h2 data-deep-copy="${featured.key}">${escapeHtml(featured.title.cs)}</h2>`
    + `<p data-deep-copy="${featured.key}Copy">${escapeHtml(featured.card.cs)}</p>`
    + `<span class="reports-feature-source" data-deep-copy="source${cap(featured.key)}">${escapeHtml(featured.source.cs)}</span></a></section>`
    + `<div class="reports-discovery" id="report-library"><div class="reports-tools"><p class="reports-total"><b>${listedReports.length}</b> ${text('reportLibrary')}</p>`
    + `<label class="reports-search" hidden><span data-deep-copy="searchReports">${escapeHtml(registry.chrome.searchReports.cs)}</span><input type="search" id="report-search" autocomplete="off" aria-controls="reports-results"></label></div>`
    + `<div class="report-types" hidden role="group" aria-labelledby="reports-title">${["",...Object.keys(registry.types)].map(id=>{
      const key=id?"type"+cap(id):"allTypes";
      return `<button type="button" aria-controls="reports-results" aria-pressed="${!id}" data-type="${id}"><span data-deep-copy="${key}">${escapeHtml(copy.cs[key])}</span> <b>${listedReports.filter(r=>!id||r.type===id).length}</b></button>`;
    }).join("")}</div>`
    + `<nav class="reports-topics" aria-label="${escapeHtml(registry.chrome.browseReports.cs)}">${topics.map(cluster => `<a href="#topic-${cluster.id}" data-deep-copy="cluster${cap(cluster.id)}Title">${escapeHtml(cluster.title.cs)}</a>`).join('')}</nav></div>`;
};
const indexBlock = catalogueIntro() + `<div id="reports-results">` + listedShelves
  .map((shelf) => shelfSection(shelf) + (shelf.id === "compare" ? contractSection() : ""))
  .join("\n    ") + `</div><p class="reports-empty" hidden data-deep-copy="noReports">${escapeHtml(registry.chrome.noReports.cs)}</p><p class="reports-search-status" role="status" aria-live="polite"></p>`;

// ---------------------------------------------------------------- deep-dives.js
const copyBlock = LANGS.map((lang) => {
  const entries = Object.keys(copy[lang]).map((key) => `${key}:${escapeJs(copy[lang][key])}`).join(",");
  return `  Object.assign(copy.${lang},{${entries}});`;
}).join("\n");

// ------------------------------------------------------------------- rewriting
const menuGroups = listedShelves.flatMap(shelf => shelf.clusters.map(cluster => ({
  id: cluster.id,
  title: cluster.title,
  reports: listedReports.filter(report => report.shelf === shelf.id && report.cluster === cluster.id)
    .map(report => ({ slug: report.slug, path: report.navPath, title: report.title })),
})));
const storyPaths = registry.reports.filter(report => report.listing === "stories").map(report => "/" + report.navPath.split("?")[0]);
const reportTypes=Object.entries(registry.types).map(([id,title])=>({id,title,count:listedReports.filter(r=>r.type===id).length}));
const menuBlock = `  const reportTypes = ${JSON.stringify(reportTypes)};\n  const reportIconsPath = "${iconsPath}";\n  const reportIconOverrides = ${JSON.stringify(iconOverrides)};\n  const reportMenuGroups = ${JSON.stringify(menuGroups)};\n  const storyReportPaths = ${JSON.stringify(storyPaths)};`;
const targets = [
  { file: "global-nav.js", begin: "/* BEGIN GENERATED REPORT MENU */", end: "/* END GENERATED REPORT MENU */", body: menuBlock },
  { file: "deep-dives/index.html", begin: "<!-- BEGIN GENERATED REPORTS -->", end: "<!-- END GENERATED REPORTS -->", body: indexBlock },
  { file: "deep-dives.js", begin: "/* BEGIN GENERATED REPORT COPY */", end: "/* END GENERATED REPORT COPY */", body: copyBlock },
];

let stale = 0;
for (const target of targets) {
  const file = path.join(root, target.file);
  const current = await readFile(file, "utf8");
  const start = current.indexOf(target.begin);
  const finish = current.indexOf(target.end);
  if (start < 0 || finish < 0) { problems.push(`${target.file}: generated markers are missing`); continue; }
  const next = current.slice(0, start + target.begin.length) + "\n" + target.body + "\n" + current.slice(finish);
  if (next === current) continue;
  stale += 1;
  if (check) problems.push(`${target.file}: generated block is stale, run npm run build:reports-index`);
  else { await writeFile(file, next); console.log(`rewrote ${target.file}`); }
}

// ------------------------------------------- every translated key must resolve
// deep-dives.js is a browser IIFE, so the copy tables are lifted out and
// evaluated on their own rather than imported.
const script = await readFile(path.join(root, "deep-dives.js"), "utf8");
const from = script.indexOf("const copy={");
const to = script.indexOf("const t=copy[lang];");
if (from < 0 || to < 0) problems.push("deep-dives.js: could not locate the copy tables");
else {
  const tables = new Function("document", `${script.slice(from, to)} return copy;`)({ querySelector: () => null });
  const used = new Set();
  for (const page of ["deep-dives/index.html", ...pages.map((page) => `deep-dives/${page}/index.html`)]) {
    const markup = await readFile(path.join(root, page), "utf8");
    for (const match of markup.matchAll(/data-deep-copy="([^"]+)"/g)) used.add(match[1]);
  }
  for (const key of [...used].sort()) {
    for (const lang of LANGS) if (!tables[lang]?.[key]) problems.push(`deep-dives.js: copy key "${key}" has no ${lang} translation`);
  }
  console.log(`${used.size} translated keys checked across ${pages.length + 1} pages`);
}

if (problems.length) {
  for (const problem of problems) console.error(`  ✗ ${problem}`);
  console.error(`\nreports index: ${problems.length} problem(s)`);
  process.exit(1);
}
console.log(check
  ? `reports index: ${registry.reports.length} reports in sync`
  : `reports index: ${registry.reports.length} reports, ${stale} block(s) rewritten`);
