#!/usr/bin/env node
/**
 * The label registry for municipal line items.
 *
 * The warehouse holds facts keyed by economic_item_code; it does not hold the human name of
 * each code, because a name is a property of the classification, not of the 29 million rows
 * that reference it. Repeating it per row is exactly what made the per-municipality fan-out
 * 580 MB: the same few hundred labels written into 28,559 files.
 *
 * Extracted once per country, the whole thing is about 73 KB for 1,201 codes — small enough
 * to stay committed, and enough to render every municipal profile from warehouse facts
 * without the fan-out.
 *
 * One code can name two different things: in Italy title 1 is current revenue on one side of
 * the budget and current spending on the other. Such a code is written to `by_side` under both
 * names and never to the flat `countries` map, which older cached pages read without a side.
 *
 *   node scripts/build-municipal-item-labels.mjs --report
 *   node scripts/build-municipal-item-labels.mjs --write
 */
import { readFile, readdir, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = process.env.SITE_ROOT || process.cwd();
const UNIFORM = path.join(path.dirname(ROOT), "outputs", "municipal-expansion");
const OUT = "data/registry/municipal-item-labels.v1.json";

// Denmark and Japan are not extracted from this layer: Denmark's warehouse rows come from
// StatBank with their own labels, and Japan's are written by its own loader. Their entries in
// the registry are carried over untouched.
const SKIP = new Set(["DNK", "JPN"]);
const SIDES = ["revenue", "expenditure"];
const byCode = ([a], [b]) => a.localeCompare(b);

/**
 * Names of one country's codes, kept apart by budget side until they are known to agree.
 * `flat` holds codes that mean one thing, `bySide` the ones that do not, and `variants` the
 * codes a source names in more than one way on the same side.
 */
export function collectLabels(entities) {
  const seen = new Map();
  for (const entity of entities || []) {
    for (const row of entity.detail || []) {
      // Mirrors the loader: an item with no code is keyed by its own name.
      const name = String(row.name || "").trim();
      const code = String(row.code || "").trim() || name;
      if (!code || !name) continue;
      const side = SIDES.includes(row.side) ? row.side : "unsided";
      if (!seen.has(code)) seen.set(code, new Map());
      const sides = seen.get(code);
      if (!sides.has(side)) sides.set(side, []);
      if (!sides.get(side).includes(name)) sides.get(side).push(name);
    }
  }
  const flat = [], variants = [], bySide = { revenue: [], expenditure: [] };
  for (const [code, sides] of seen) {
    for (const [side, names] of sides) if (names.length > 1) variants.push({ code, side, names });
    // The first name a source gives stays the label, as before; the others are reported.
    const chosen = [...sides].map(([side, names]) => [side, names[0]]);
    if (new Set(chosen.map(([, name]) => name)).size === 1) flat.push([code, chosen[0][1]]);
    else if (sides.has("unsided")) variants.push({ code, side: "unsided", names: chosen.map(([, name]) => name) });
    else for (const [side, name] of chosen) bySide[side].push([code, name]);
  }
  return {
    flat: Object.fromEntries(flat.sort(byCode)),
    bySide: Object.fromEntries(SIDES.filter((side) => bySide[side].length).map((side) => [side, Object.fromEntries(bySide[side].sort(byCode))])),
    variants,
  };
}

/** Codes whose single flat name contradicts what the registry knows about a side. */
export function sideCollisions(registry) {
  const collisions = [];
  for (const [country, sides] of Object.entries(registry.by_side || {})) {
    for (const [side, labels] of Object.entries(sides)) {
      for (const [code, name] of Object.entries(labels)) {
        const flat = registry.countries?.[country]?.[code];
        if (flat !== undefined && flat !== name) collisions.push({ country, side, code, name, flat });
      }
    }
  }
  return collisions;
}

/** The name of a code on one side. Shared by every builder, so none falls back to the flat map for a two-sided code. */
export function labelFor(registry, country, side, code) {
  const translated = registry.localized?.[country]?.[side]?.[code];
  const native = translated && Object.keys(translated).find((language) => language !== "en");
  return registry.by_side?.[country]?.[side]?.[code]
    || (native ? translated[native] : null)
    || registry.countries?.[country]?.[code]
    || null;
}

/** Reader-facing translations, sources and countries this extraction does not cover survive a rebuild. */
export function mergeRegistry(existing, extracted, generatedAt) {
  const countries = { ...(existing?.countries || {}) };
  const bySide = { ...(existing?.by_side || {}) };
  for (const [country, labels] of Object.entries(extracted)) {
    countries[country] = labels.flat;
    if (Object.keys(labels.bySide).length) bySide[country] = labels.bySide;
    else delete bySide[country];
  }
  const codes = new Set(Object.entries(countries).flatMap(([country, labels]) => Object.keys(labels).map((code) => `${country}:${code}`)));
  Object.entries(bySide).forEach(([country, sides]) => Object.values(sides).forEach((labels) => Object.keys(labels).forEach((code) => codes.add(`${country}:${code}`))));
  return {
    schema_version: "1.1.0",
    registry: "municipal-item-labels",
    generated_at: generatedAt,
    note: "Native-language labels for municipal line-item codes, as published by each national source. "
      + "`countries` holds codes with one meaning; `by_side` holds codes that name different things in revenue and expenditure. "
      + "`localized` adds a reader-facing English translation to the source label, which is retained for auditability; `sources` names the official classification behind it.",
    ...(existing?.sources ? { sources: existing.sources } : {}),
    ...(existing?.localized ? { localized: existing.localized } : {}),
    by_side: bySide,
    country_count: new Set([...Object.keys(countries), ...Object.keys(bySide)]).size,
    code_count: codes.size,
    countries,
  };
}

async function main() {
  const write = process.argv.includes("--write");
  const files = (await readdir(UNIFORM))
    .filter((name) => name.endsWith(".json") && !name.includes("-shard-"))
    .sort();

  const extracted = {};
  let variantCount = 0;
  for (const file of files) {
    const alpha3 = file.replace(/\.json$/, "");
    if (SKIP.has(alpha3)) continue;
    const labels = collectLabels(JSON.parse(await readFile(path.join(UNIFORM, file), "utf8")).entities);
    variantCount += labels.variants.length;
    for (const { code, side, names } of labels.variants) console.warn(`  ${alpha3} ${code} (${side}) has several names: ${names.join(" | ")}`);
    if (Object.keys(labels.flat).length || Object.keys(labels.bySide).length) extracted[alpha3] = labels;
  }

  let existing = null;
  try {
    existing = JSON.parse(await readFile(path.join(ROOT, OUT), "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  const payload = mergeRegistry(existing, extracted, new Date().toISOString().slice(0, 10));
  const collisions = sideCollisions(payload);
  if (collisions.length) throw new Error(`Codes with one flat name for two meanings: ${JSON.stringify(collisions)}`);

  const text = `${JSON.stringify(payload, null, 2)}\n`;
  console.log(`${payload.country_count} countries, ${payload.code_count.toLocaleString("en-US")} codes, ${(Buffer.byteLength(text) / 1024).toFixed(1)} KB`);
  for (const [code, labels] of Object.entries(extracted)) {
    const sided = new Set(Object.values(labels.bySide).flatMap((side) => Object.keys(side))).size;
    console.log(`  ${code}  ${String(Object.keys(labels.flat).length).padStart(5)} code(s)${sided ? `, ${sided} named per side` : ""}`);
  }

  if (!write) {
    console.log("\nReport only. Pass --write.");
    return;
  }
  if (variantCount && !process.argv.includes("--accept-name-variants")) {
    console.error(`\n${variantCount} code(s) carry more than one name on the same side. Review them above, then pass --accept-name-variants to keep the first.`);
    process.exitCode = 1;
    return;
  }
  await mkdir(path.join(ROOT, "data", "registry"), { recursive: true });
  await writeFile(path.join(ROOT, OUT), text, "utf8");
  console.log(`\nWrote ${OUT}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
