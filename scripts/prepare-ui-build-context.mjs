#!/usr/bin/env node

import { mkdir, readdir, rm, stat, writeFile } from "node:fs/promises";
import { basename, join, resolve } from "node:path";
import process from "node:process";
import { copyTrackedContext } from "./lib/copy-tracked-context.mjs";

const root = resolve(import.meta.dirname, "..");
const destination = resolve(process.argv[2] || "");
if (!process.argv[2]) throw new Error("Usage: node scripts/prepare-ui-build-context.mjs DESTINATION");
if (destination === root || !destination.startsWith(resolve(process.env.TMPDIR || "/tmp"))) {
  throw new Error("The UI build context must be a dedicated temporary directory");
}

await assertEmpty(destination);
await mkdir(destination, { recursive: true });

const files = [
  "deep-dives/deficits/index.html",
  "deficits-report.js",
  "deficits-report.css",
  "tests/browser/deficits-report.spec.mjs",
  "tests/fixtures/government-deficits.mjs",
  "deep-dives/economic-flows/index.html",
  "economic-flows.js",
  "economic-atlas-overview.js",
  "lib/economic-circuit-model.mjs",
  "tests/unit/economic-circuit.spec.mjs",
  "economic-flows.css",
  "lib/economic-flow-model.mjs",
  "tests/browser/economic-flows.spec.mjs",
  "tests/unit/economic-flows.spec.mjs",
  "tests/fixtures/economic-flows.mjs",
  "deep-dives/rosling/index.html",
  "rosling-tribute.js",
  "rosling-tribute.css",
  "lib/rosling-model.js",
  "tests/browser/rosling-tribute.spec.mjs",
  "tests/unit/rosling-model.spec.mjs",
  "chart-explorer.html",
  "tests/browser/trade.spec.mjs",
  "tests/fixtures/trade-explorer.mjs",
  "tests/fixtures/trade-report.mjs",
  "deep-dives/trade/index.html",
  "trade-deep-dive.js",
  "trade-deep-dive.css",
  "trade-services.js",
  "trade-services.css",
  "deep-dives/product-markets/index.html",
  "trade-product-intelligence.js",
  "trade-product-intelligence.css",
  "data/trade/product-intelligence.v1.json",
  "chart-explorer.js",
  "chart-explorer.css",
  "lib/chart-explorer-model.js",
  "lib/fiscal-values.js",
  "tests/unit/chart-explorer.spec.mjs",
  "tests/browser/chart-explorer.spec.mjs",
  "scripts/verification-plan.mjs",
  "scripts/release-verification.mjs",
  "scripts/prepare-production-verification.mjs",
  "scripts/chart-registry.mjs",
  "scripts/validate-ui-environment.mjs",
  "scripts/validate-release-contract.mjs",
  "scripts/build-chart-coverage.mjs",
  "scripts/stage-runtime.py",
  "chart-components.json",
  "chart-legacy-inventory.json",
  "chart-coverage.json",
  "ui-environment.json",
  "chart-runtime.js",
  "scripts/run-component-gate.mjs",
  "scripts/browser-timings.mjs",
  "tests/unit/chart-renderer.spec.mjs",
  "tests/unit/verification-plan.spec.mjs",
  "tests/unit/verification-plan-sparse.spec.mjs",
  "tests/unit/chart-registry.spec.mjs",
  "tests/unit/release-contract.spec.mjs",
  "tests/release/image.spec.mjs",
  "tests/browser/shared-charts.spec.mjs",
  "tests/browser/shared-navigation.spec.mjs",
  "tests/browser/national-budget.spec.mjs",
  "lib/chart-renderer.js",
  "shared-charts.css",
  "psd-chart.js",
  "psd-chart.css",
  "municipalities-czechia.js",
  "municipal-expanded-profile.js",
  "lib/cz-budget-labels.js",
  "lib/municipal-peers.mjs",
  "lib/municipal-peer-panel.mjs",
  "lib/municipal-budget-views.js",
  "lib/praha-budget-model.js",
  "municipal-peer-panel.css",
  "lib/municipal-grants.mjs",
  "municipal-grants.css",
  "municipal-compare.html",
  "municipal-compare.css",
  "municipal-compare.js",
  "lib/municipal-example.mjs",
  "lib/municipal-comparison.mjs",
  "lib/municipal-releases.mjs",
  "tests/browser/municipal-comparison.spec.mjs",
  "municipal-expanded-profile.css",
  "cz-history.js",
  "tests/browser/stories.spec.mjs",
  "deep-dives/energy-trade/index.html",
  "energy-trade-deep-dive.js",
  "energy-trade-deep-dive.css",
  "tests/browser/energy-trade.spec.mjs",
  "tests/browser/russia-trade.spec.mjs",
  "deep-dives/russia-trade/index.html",
  "russia-trade.js",
  "russia-trade.css",
  "lib/russia-trade-model.mjs",
  "nginx.conf.template",
  "site-country-picker.js",
  "site-country-picker.css",
  "portal-ui.js",
  "portal-ui.css",
  "ux-refinements.css",
  "reports-menu.css",
  "data-report.js",
  "data-report.css",
  "data-loader.js",
  "comparison.html",
  "national-budget.html",
  "national-budget.js",
  "national-budget.css",
  "compare-contract.js",
  "compare-contract.css",
  "homepage-v2.js",
  "demographic-pressure.js",
  "demographic-pressure.css",
  "oecd-charts.css",
  "education-deep-dive.js",
  "education-deep-dive.css",
  "deep-dives/education/index.html",
  "deep-dives.css",
  "chart-system.css",
  "psd-chart.js",
  "psd-chart.css",
  "tests/browser/compare-contract.spec.mjs",
  "tests/browser/education-capacity.spec.mjs",
  "tests/browser/loading-recovery.spec.mjs",
  "data/compare-metrics.v1.json",
  "data/health-system-assignments.v1.json",
  "lib/data/sovereign-benchmark.v1.json",
  "data/country-health.v1.json",
  "data/country-revenue.v1.json",
  "data/country-spending-2025-2026.v1.json",
  "data/country-demography.v1.json",
  "data/hospital-ownership.v1.json",
  "data/country-provider-networks.v1.json",
  "data/oecd-key-metrics.v1.json",
  "data/fx-eur-annual.v1.json",
  "data/europe-demographic-pressure.v1.json",
  "data/education-deep-dive.v1.json",
  "data/education-capacity-international.v1.json",
  "data/education-regional-learners.v1.json",
  "data/cze-school-funding-2026-summary.v1.json",

  "package.json",
  "package-lock.json",
  "cloudbuild.ui.yaml",
  "cloudbuild.verify.yaml",
  "cloudbuild.yaml",
  "Dockerfile",
  "Dockerfile.slim",
  "playwright.ui.config.mjs",
  "map.html",
  "methodology.html",
  "language-bootstrap.js",
  "country-routes.js",
  "country-names.js",
  "global-footer.js",
  "global-nav.js",
  "map-view.js",
  "coverage-accounting-boundaries.js",
  "coverage-map.js",
  "published-coverage.js",
  "tests/fixtures/published-coverage.mjs",
  "tests/unit/published-coverage.spec.mjs",
  "deep-dives/reports.json",
  "deep-dives/money/cze/index.html",
  "deep-dives/money/usa/index.html",
  "deep-dives/digital-spillover/index.html",
  "data/money-reports/cze.v1.json",
  "data/money-reports/usa.v1.json",
  "data/digital-spillover.v1.json",
  "money-report.js",
  "money-report.css",
  "digital-spillover.js",
  "digital-spillover.css",
  "data-freshness.js",
  "municipal-transparency.js",
  "site-pages.js",
  "run-log.js",
  "global-footer.css",
  "map-view.css",
  "site-header.css",
  "styles-v2.css",
  "styles.css",
  "coverage-map.css",
  "data-freshness.css",
  "municipal-transparency.css",
  "site-pages.css",
  "run-log.css",
  "scripts/ui-test-server.mjs",
  // The UI server streams datasets that left the repository from the published packs.
  "server/static-assets.mjs",
  "server/metadata-paths.mjs",
  "scripts/lib/static-asset-source.mjs",
  "tests/browser/map-view.spec.mjs",
  "tests/browser/process-log.spec.mjs",
  "data/world-map.v1.json",
  "data/global-budget-transparency.v1.json",
  "data/country-spending-comparison.v1.json",
  "data/country-functional-budgets.v1.json",
  "data/country-parity.v1.json",
  "data/data-quality-report.v1.json",
  "data/release-manifest.v1.json",
  "data/municipal-itemized-coverage.v1.json",
  "data/transport-performance.v1.json",
  "data/transport-budget-detail.v1.json",
  "data/coverage-source-research.v1.json",
  "data/coverage-metrics.v1.json",
  "data/data-freshness.v1.json",
  "data/registry/run-log.v1.json",
];
const directories = ["explore", "assets", "process", "stories", "tests/fixtures/charts"];

await copyTrackedContext({ root, destination, files, directories });

const inventory = [];
await walk(destination, inventory);
const totalBytes = inventory.reduce((sum, item) => sum + item.bytes, 0);
await writeFile(join(destination, "ui-build-context.json"), `${JSON.stringify({
  schema_version: "1.0.0",
  purpose: "code-only UI verification",
  file_count: inventory.length,
  bytes: totalBytes,
  excluded_planes: ["data-ingestion", "data-transformation", "data-publication", "deployment"],
}, null, 2)}\n`);

process.stdout.write(`${JSON.stringify({ destination, file_count: inventory.length + 1, bytes: totalBytes })}\n`);

async function assertEmpty(target) {
  try {
    const details = await stat(target);
    if (!details.isDirectory()) throw new Error(`${target} is not a directory`);
    if ((await readdir(target)).length) throw new Error(`${target} is not empty`);
    await rm(target, { recursive: true });
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
  }
}

async function walk(directory, inventory, relative = "") {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const entryRelative = join(relative, entry.name);
    const entryPath = join(directory, entry.name);
    if (entry.isDirectory()) await walk(entryPath, inventory, entryRelative);
    else if (entry.isFile()) inventory.push({ path: entryRelative, bytes: (await stat(entryPath)).size });
    else throw new Error(`Unsupported build-context entry: ${basename(entryPath)}`);
  }
}
