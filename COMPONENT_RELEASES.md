# Shared components and bounded releases

## The contract

Change one shared component and release it once. Every consuming municipality
uses it; do not rebuild municipal datasets or regenerate per-city HTML to change
chart presentation. Country adapters preserve original values and accounting
boundaries. Page layout, titles, tables and sources remain owned by the page.

`lib/chart-renderer.js` owns line, column, percentage-stack and horizontal-bar
geometry, signed axes, gaps, hover/focus/touch tooltips and keyboard movement.
`shared-charts.css` styles only chart panels. `psd-chart.js` remains the existing
table/CSV/PNG/citation/source wrapper, not a second plotting implementation.

`chart-components.json` is the single source for shared consumers, chart families,
consumer tests, release adapters and every classified legacy drawing file. The
generated `chart-coverage.json` reports the remaining migration queue. A registry
entry does not magically make a legacy chart shared: only adapters calling
`PSDPlot` count. The validator rejects undeclared drawing growth and incomplete
consumer contracts.

## Migrated consumers

- `municipal-expanded-profile.js`: Czech and international municipality profile
  history (the shared runtime template, plus France/Germany query profiles).
- `cz-history.js`: large-city history, plan/actual, per-person and composition.
- `municipalities-czechia.js`: nationwide Czech municipal history.
- `stories/tariff-charts.js`: trade lines, monthly customs bars and tariff
  comparisons. Tooltips show reported observations, never interpolated actuals.
- `ageing-bill.js`, `demographic-pressure.js`, and `pensions-today.js`:
  population indices, fertility history/projection, and pension payment bars
  and cohorts. The selected year, replacement reference, source tables, and
  reported-only boundaries remain page-owned semantics.
- `economy-deep-dive.js`, `country-health-performance.js`, and `oecd-charts.js`:
  ordinary economic, health, and OECD line trends. OECD scatter and editorial
  comparisons remain specialized.
- `automotive-deep-dive.js` and `energy-trade-deep-dive.js`: monthly trade
  trends and observed import columns. Selecting a period still drives their
  specialized flow/map views; those views are not rebuilt by the plotter.

Country-specific normalization, currency conversion, methodological warnings,
source links and tables stay in adapters. Migration must not turn cash into debt,
plans into actuals or a missing year into zero. Independent specialized charts
remain legacy until their semantics have a tested shared adapter; never migrate
them by scraping rendered text or guessing the intended denominator.

## Asset release

1. Edit renderer/style source, not generated copies.
2. Run `npm run build:chart-assets` and commit the generated manifest and new files.
3. `npm run check:chart-assets` verifies current content and every retained hash.
4. `chart-runtime.js` revalidates `assets/chart-releases/current.json`, then loads
   exactly the JS/CSS pair it names with browser subresource integrity checks.
5. Prior content-addressed files are retained across releases. Rollback uses the
   previous image/manifest. Inspect public CDN headers for stable legacy JS/CSS;
   do not assume it revalidates. On 29 September the public-employment adapter
   returned four-hour freshness despite `must-revalidate`. Changed legacy assets
   need deterministic versioned references in the same candidate as their code.
   Verify public cache headers for runtime municipal HTML as well.
6. Runtime staging adds the full content hash to every registered adapter URL,
   including server-rendered municipal pages. This handles CDN/browser caches even
   when an intermediary overrides the origin's revalidation header.
7. Complete the pre-push cache checklist in the workspace's
   `DELIVERY_GUARDRAILS.md`: changed assets and every consumer/import, actual old/new
   URLs, public CDN headers, and passing checks of candidate references/served bytes.
   A changed HTML query is not a changed JavaScript/CSS cache key. Registered adapter
   status alone does not prove runtime staging versions an asset; check the output.
8. Preserve the pre-release built-in browser session. After deployment, ordinarily
   reload it, confirm the loaded asset URL and requested behavior, and also check a
   fresh page load. Do not clear caches to make a stale-asset failure disappear.
   Record live acceptance failures even when the cloud suite passed.

`PSDPlot.render()` exposes one canonical accessor used by its values and available
to `PSDChart.register({accessor})`. Table and CSV rows therefore come from the same
normalized observations as the plot; missing values remain empty rather than zero.

One production promotion updates new loads across all routes. Existing open tabs
keep their loaded version until refresh; no forced mid-interaction replacement.
The first release cannot revoke responses already cached under an older policy.

## Verification selection

`node scripts/verification-plan.mjs <base-sha> <head-sha>` computes the affected
families from an explicit ancestor base. The component lane covers registered charts, stories, the shared shell, the reports
index and the trade report components listed in verification-plan.mjs. Product markets
and trade services select trade, chart explorer and navigation tests on desktop and mobile. Navigation smoke is always included. For routine releases, push
the committed component change after local checks: production runs this lane
alongside image creation and blocks rollout on any failure. A separate
`submit-ui-verification.sh` run is optional preview work, not a release prerequisite.
Production computes the diff against the live revision, so pending failed changes
are included. Missing deployment provenance requires full verification. Unknown files, global styles,
server/routing, country directories and CI changes select the full lane.

`node scripts/run-component-gate.mjs [plan.json]` runs model contracts followed
by the selected desktop/mobile browser checks with immediate line reporting,
zero automatic retries and a five-failure diagnostic limit. Any failure blocks
promotion. The production image and exhaustive browser suites use the same limit. Without a plan it runs all
component groups; it cannot silently run an empty test set.

The full gate still exercises published-data integration. Data releases remain
separate in europe-west4; web verification/promotion stays in europe-west1.
Small synthetic chart fixtures are local; no bulk restores for UI tests.
`chart-legacy-inventory.json` records existing drawing sites (including icons).
The ownership validator rejects new page-owned SVG sites. It is a migration
inventory, not a claim that every historical visualization has been migrated.
Never raise its ceilings simply to make a new renderer pass.

## Timing and evidence

Routine gate target: <=180 seconds execution, excluding cloud queue/startup.
Record actual timing before claiming a speedup. Full structural migrations can
take longer and must not be disguised as routine component changes. Evidence
must identify exact SHA, base, test contract and active fixture releases.

Production runs the full browser suite after the image checks, with 16 workers,
zero retries and a seven-minute Playwright timeout. The component suite runs
alongside image creation. Record queue, execution, promotion and live acceptance
separately. A missing selected browser spec blocks component verification.

Do not start duplicate builds for the same candidate. A failed candidate needs a
new commit and new verification. The production image is tested before immutable
promotion; no data processing or alternate hosting is introduced.

## Full verification performance

The source and browser steps share read-only published inputs. The source branch
runs the complete API glob with two workers, validation, funding and industrial
tests. The browser branch waits for the image browser contract. Both must finish
successfully before the main check and rollout. A component release still runs
its selected tests and the image contract. Look for `browser_case` records and
the longest 12 attempts in `browser_summary` in each step's log.

In a clean worktree the queue runs `python3 -B scripts/prepush-evidence.py prepare`
under the serial guard. Only the validator batch in `scripts/prepush-validators.sh`
can be reused for 24 hours. An alternate local input, dirty or ignored file, stale
receipt, changed commit, toolchain, dependency lock or published pointer forces
live validation. All identity, visibility, privacy, cache, trigger, admission and
cloud gates remain mandatory.

## Preparing verification images

Image creation requires separate approval. No release trigger creates these images.
The baseline uses pinned upstream images with fresh dependency installs.
To prepare a refresh, run `node scripts/verification-images.mjs context NEW_DIRECTORY`
with a new destination outside the checkout. Review the seven files, including
the generated Cloud Build configuration. Use that directory alone as source
with its `cloudbuild.json` after the delivery guard and explicit environment
build authorization. Use the website project in europe-west1 with an approved
verification image writer. No service deployment, data jobs or runtime source
belong in this build.

Review the successful build, exact source, identity, region and returned image
digests. Save its Cloud Build description as JSON outside the checkout.
Run `node scripts/verification-images.mjs pin BUILD_JSON PROJECT_ID` from the
worktree and review both config changes. The worker contains the locked Node
installation and Python packages. The second image mirrors the pinned Cloud SDK
for admission and subsequent SDK steps. Run `node scripts/verification-images.mjs verify`
and the image contract unit tests, then queue the changed config for a full
release. Never deploy a mutable tag. Changed inputs invalidate the pins.
Until new images are approved, revert the pin change to resume fresh installs.
Time pull, preparation, browser execution and overall release before evaluating
savings, including any extra time spent downloading the larger image.
