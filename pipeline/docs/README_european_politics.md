# European politics: governments, crawled programs and observed policy

Route: `/deep-dives/european-politics/`, Czech and English. Native static website stack; linked from the deep-dive index and shared navigation. Scope is **1 January 2005 to 31 December 2025** for governments and figures. The 16 countries are Czechia, the ten largest EU economies by 2025 GDP (DEU, FRA, ITA, ESP, NLD, POL, BEL, IRL, SWE, AUT), the United States, and four kept from the first version (DNK, GBR, CHE, UKR). Promises were checked for the original ten countries only (CZE, UKR, POL, DEU, GBR, FRA, USA, CHE, SWE, DNK), as of 31 December 2024; the promise card is hidden for the other six.

## Coverage and evidence

The report contains 149 government periods, 47 linked government/coalition documents, ten downloaded party election programs and 11 manually reviewed fiscal commitments. All ten party programs and all 11 outcome/baseline sources were downloaded and extracted. The wider government-document crawl has explicit download/extraction failures; a linked document is never counted as a successful download just because its URL exists.

The party selection is one governing-party program per country, including a Socialdemokratiet welfare proposal and Macron's presidential election program. It is **not** every party, historical manifesto, or fiscal commitment. Full documents are parsed for fiscal/numeric candidate passages; candidates can include background statistics and are not automatically classified as promises. Only the reviewed selection receives normalized targets and outcome commentary. Opposition programs and systematic whole-manifesto adjudication remain a coverage gap.

Reviewed topics: Czech employer contributions; German wealth tax; Danish education cuts and demographic welfare funding; French corporation tax; UK National Insurance; Polish minimum pension; Swedish incineration tax; Swiss VAT position; Ukrainian defence spending; US corporation tax. Each record has an exact short source excerpt, PDF page where applicable, original URL, government references, observation date, target/deadline, comparability status, bilingual explanation and outcome evidence.

## Reproduction

```sh
npm run crawl:european-politics
npm run audit:european-politics
npm run build:european-politics
npm run validate:european-politics
npx playwright test tests/browser/european-politics.spec.mjs
```

- `scripts/crawl-politics-programs.py` uses requests, BeautifulSoup and Poppler `pdftotext`. Defaults to the private cache `../outputs/politics-source-crawl`, outside the serving repository. It rejects cache paths inside this repository. Full PDF/HTML files, per-page text and candidate passages remain private. Distinct document bodies are preserved in SHA-256-addressed snapshots with dated retrieval metadata. Successful unchanged URLs use the cached body; `--refresh` fetches again.
- Source seeds: `pipeline/config/politics_manifestos.v1.json`, `politics_outcome_sources.v1.json`, and optional government documents from `european_politics.v1.json`.
- `data/politics-source-crawl.v1.json` publishes provenance/status/counts, not full copyrighted program text. A failed extraction is retained as failed and does not produce an invented outcome.
- `pipeline/config/politics_promises.v1.json` is the reviewed dataset. Source hashes are frozen at review. Changing a crawled body fails the serving build until the associated records have been reviewed again. Do not automatically update reviewed hashes to silence this check.
- `scripts/audit-politics-evidence.py` verifies all 22 source and outcome text/page references against the private raw bytes and frozen hashes. It needs the crawl cache; normal CI validation intentionally runs without that private cache.
- `scripts/build-european-politics.mjs` joins political records to portrait metadata and reviewed promises, emitting `data/european-politics.v1.json`. `--check` verifies byte-for-byte reproducibility. No network fetch is required to serve or validate the page.
- `scripts/fetch-politics-portraits.py` downloads 101 distinct leader thumbnails from Wikimedia, preserving source, author, license and image date. It requires Pillow in addition to requests/BeautifulSoup. Source JPEGs and credits are in `assets/politics/`. The page loads them from there; they are not embedded in the serving JSON. Five files with attribution-only or European Parliament terms are allow-listed by hand in `REVIEWED`. The report links to attribution; photographs are illustrations of the person and can postdate the plotted term. Switzerland is identified as a collective council, not by a fictitious prime minister.

## Interpretation

The 149 records represent prime minister tenures and coalition changes, US presidential terms, Swiss legislative periods and Dutch, Belgian and Italian cabinets. They do not mean 149 distinct cabinets. Consecutive records of the same person are joined into one time in office before anything is measured. Start dates are inclusive and ends exclusive. `end: null` means in office at **2025-12-31**. Outgoing caretaker time is retained until the successor takes office. France identifies presidents in the political context. Swiss annual presidential rotation does not create a new government.

47 linked government documents cover the 2015–2024 governments of the original ten countries. Governments outside that set have `program_id: null` and the page shows no commitments for them. Reused or later documents retain real publication dates and notes. Shmyhal's 2020 program was a government proposal not approved by Parliament; it predates the full-scale invasion. Summaries of these government documents are distinct from reviewed party pledges.

Dates were compared with Wikidata, and party line-ups up to 2022 with ParlGov. Line-ups after 2022 were not compared with a second dataset. Czech and Spanish cabinets use the day the cabinet was appointed, which can differ by days from the prime minister's own appointment. The Belgian history link is the federal government's page, which does not list former governments.

Promise assessments are editorial, item-specific and dated. “Implemented” means the specified measure is observed in the cited evidence, not a score for an entire party. Unspecified deadlines are not invented. The UK NI increase remains a breach during the Parliament even though it was reversed. The US pledge only specifies an increase, so 21% is a strict comparison threshold, not an invented exact target. An uncollected German wealth tax is not a statutory 0% rate. The Danish 2025 welfare envelope is outside the report and has no matching outturn. Swiss opposition to VAT increases is a party position; the 2024 rate change is subsequent context, not an individual-party mandate score. Ukraine's broad security/defence resources including guarantees do not match defence expenditure alone, so no fulfilment rating or common-scale bar chart is assigned to that comparison.

## Debt under each government

Fiscal figures are read in the browser from the already published IMF World Economic Outlook release, `/data/countries/profiles/sovereign-benchmark-slim.v2.json` (general government, % of GDP). This report stores none of its own. A new IMF release changes the page without a rebuild. IMF estimates are labelled.

`lib/government-debt.js` holds the calculation. Debt is a year-end stock, so a government is measured from the year-end nearest its first day (July or later: that year's end, otherwise the previous one) to the year-end nearest its last day. Neighbouring governments share one reading, so changes add up to the whole period. A government that starts and ends at the same year-end is shown as too short to measure, never as zero. “Typical change elsewhere” is the median change in the other 15 countries over the same years. The average yearly balance covers the years after the first reading up to the last. A missing value gives no result. All of these are calculations, not source observations, and none is a causal estimate.

The page order is: country chart with government band, one row per government, 16 countries on one scale, promises, method. The country, government, view and language persist in the URL. A link to any coalition phase opens the whole time in office.

Charts use the shared PSDChart table, CSV, citation and source rail; numerical charts also export PNG. Embedding is disabled because these charts are not registered in the public oEmbed service.

Unit tests cover membership, continuity, the measuring rule and missing values, promises and portraits. Browser tests compare the page with the published release for all 16 countries.
