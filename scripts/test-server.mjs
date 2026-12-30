import { createReadStream, existsSync } from "node:fs";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { createServer } from "node:http";
import { extname, join, normalize, resolve } from "node:path";
import { reference as municipalReference } from "../server/municipal-reference.mjs";
import { ASSET_PATH, staticAssets } from '../server/static-assets.mjs';
import { localAssetOptions, serverAccessToken } from './lib/static-asset-source.mjs';
import { countryAliases, countrySlugs as countryCodes } from './build-country-aliases.mjs';

const root = resolve(process.cwd());
const port = Number(process.env.PORT || 4173);
// Exercise the same immutable snapshots and renderer as production. A caller may
// reuse a prepared release; otherwise build one from the local serving inputs.
let temporaryRelease;
// The per-entity serving inputs left the checkout (they live in the published release).
// Without them, read the live published release from the bucket, in memory only.
const remoteRelease = !process.env.PUBLIC_SNAPSHOT_RELEASE_ROOT && !process.env.PUBLIC_SNAPSHOT_BASE_URL
  && !existsSync(join(root, "data/municipal-history/00064581.json"));
if (remoteRelease) process.env.PUBLIC_SNAPSHOT_BASE_URL = "gs://czbudget-janrezab-public-snapshots/municipal";
if (!process.env.PUBLIC_SNAPSHOT_RELEASE_ROOT && !process.env.PUBLIC_SNAPSHOT_BASE_URL) {
  temporaryRelease = await mkdtemp(join(tmpdir(), "czbudget-browser-release-"));
  execFileSync(process.execPath, ["scripts/prepare-public-serving-snapshots.mjs", "--output", temporaryRelease, "--release-id", "browser-test"], { cwd: root, stdio: "inherit" });
  process.env.PUBLIC_SNAPSHOT_RELEASE_ROOT = temporaryRelease;
}
process.env.NODE_ENV = "test";
process.env.SITE_ROOT = root;
const { handler } = await import("../server/index.mjs");
(await import("../server/demography-store.mjs")).demographyStore.token = serverAccessToken;
(await import("../server/economic-flow-store.mjs")).economicFlowStore.token = serverAccessToken;
if (remoteRelease) (await import("../server/snapshot-store.mjs")).publicSnapshotStore.tokenProvider = serverAccessToken;
// Datasets that are not in the checkout are served from the published packs: a hydrated
// DATA_ASSET_LOCK/DATA_ASSET_PACK_ROOT in Cloud Build, else the live lock read with the
// developer's gcloud credentials. Bytes stay in memory; nothing is written to disk.
staticAssets.configure(localAssetOptions(process.env, { tokenProvider: serverAccessToken }));
const lineFixtures = JSON.parse(await readFile(join(root, "tests/fixtures/municipal-lines/manifest.json"), "utf8"));
const cleanup = async () => {
  if (temporaryRelease) await rm(temporaryRelease, { recursive: true, force: true });
  process.exit(0);
};
process.on("SIGTERM", cleanup);
process.on("SIGINT", cleanup);
const countrySlugs = new Set([
  "czechia", "germany", "denmark", "france", "united-kingdom",
  "poland", "sweden", "switzerland", "ukraine", "united-states",
  "brazil", "spain", "japan", "netherlands", "norway", "finland", "greece",
]);
const nationalBudgetSlugs = new Set([
  "poland", "germany", "united-kingdom", "france", "united-states", "switzerland",
  "sweden", "denmark", "finland", "spain", "netherlands", "greece",
]);
const mimeTypes = {
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".xml": "application/xml; charset=utf-8",
};

const aliases = countryAliases(), codes = countryCodes();
const redirect = (response, location) => {
  response.writeHead(301, { Location: location });
  response.end();
};

createServer(async (request, response) => {
  try {
    const url = new URL(request.url || "/", `http://127.0.0.1:${port}`);
    let pathname = decodeURIComponent(url.pathname);
    if (["/demo/", "/studio/data-in-one-place", "/studio/data-in-one-place/", "/studio/data-in-one-place/index.html"].includes(pathname)) {
      redirect(response, `/demo${url.search}`);
      return;
    }
    if (pathname === "/demo") pathname = "/studio/data-in-one-place/index.html";
    // Parallel browser workers share one loopback IP. Reuse the real
    // reference reader and its in-flight cache for this fixed public lookup,
    // without charging every independent page to one production IP bucket.
    if (request.method === "GET" && pathname === "/public-data/municipal-reference"
        && url.search === "?country=CZE&year=2025") {
      const ref = await municipalReference("CZE", 2025);
      response.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      response.end(JSON.stringify(ref));
      return;
    }
    // BigQuery has its own API contract tests. Browser tests replay recorded
    // public responses so they neither need cloud credentials nor spend quota.
    if (pathname === "/public-data/municipality-lines") {
      const fixture = lineFixtures.responses.find((item) => item.country === url.searchParams.get("country") && item.code === url.searchParams.get("code"));
      if (!fixture) {
        response.writeHead(503, { "Content-Type": "application/json" });
        response.end(JSON.stringify({ error: { code: "missing_browser_fixture", message: "Record this municipality response before testing its detail." } }));
        return;
      }
      response.writeHead(200, { "Content-Type": "application/json" });
      response.end(gunzipSync(await readFile(join(root, "tests/fixtures/municipal-lines", fixture.file))));
      return;
    }
    if (pathname === "/public-data/uk-councils") {
      const release="eeeeeeee-abcd-abcd-abcd-eeeeeeeeeeee";
      const code="E07000223", month="2026-04";
      const rows=Array.from({length:24},(_,i)=>["2026-04-04",i?"invoice":"payment",i?"-14.56":"1512.40",
        i?"Example Limited":"Sample PLC","Transport","net",false,0,String(i+1)]);
      const index={release,sources:{ENG:[["Sample","https://example.org/budget"]]},councils:[
        {code,name:"Adur (test)",nation:"ENG",budget:{revenue:"52000",services:"42000",capital:"3000"},months:{[month]:24,"2026-03":1}},
        {code:"E07000032",name:"Amber Valley (test)",nation:"ENG",budget:{capital:"5000"},months:{},
          observations:[{period:"2026-27",metric:"service_expenditure_forecast",stage:"q2_forecast",
            amount_gbp:"6321",url:"https://example.org/forecast",source:"Sample Q2",locator:"Annual_forecast_and_service_expenditure!H2"},
            {period:"2026-27",metric:"local_budget_requirement",stage:"local_budget",amount_gbp:"1234.50",
              qualifier_en:"Includes local precepts",qualifier_cs:"Zahrnuje místní přirážky",
              url:"https://example.org/local",source:"Sample council"}]}]};
      index.councils.push({code:"W06000001",name:"Welsh council (test)",nation:"WLS",
        budget:{revenue:"52000.00",capital:"3000.80"},months:{}});
      const chosen=url.searchParams.get("month");
      response.writeHead(200,{"content-type":"application/json"});
      response.end(JSON.stringify(chosen ? {release,code,month:chosen,part:0,rows:chosen===month?rows:rows.slice(0,1),
        sources:["https://example.org/disclosure.csv"]} : index));
      return;
    }
    const queryProfile = /^\/municipalities\/(?:france|germany)\/profile\/$/.test(pathname);
    if ((!queryProfile && /^\/(?:municipalities\/[^/]+\/[^/]+|cz\/municipalities\/[^/]+)\/?$/.test(pathname))
      // Like nginx in production: a file in the checkout wins; published packs serve the rest.
      || (ASSET_PATH.test(pathname) && !existsSync(join(root, pathname.slice(1))))
      || /^\/(?:public-data|api|auth|docs|developers)(?:\/|$)/.test(pathname)
      || /^\/(?:data\/)?municipal-expansion\/[a-z]{3}\/[^/]+\.json$/.test(pathname)
      || /^\/data\/(?:entities|municipal-history)\/\d{8}\.json$/.test(pathname)
      || pathname === "/healthz") {
      await handler(request, response);
      return;
    }
    const budgetMatch = pathname.match(/^\/national-budgets\/([^/]+)(\/?)$/);
    if (budgetMatch && nationalBudgetSlugs.has(budgetMatch[1])) {
      if (budgetMatch[2]) {
        redirect(response, `/national-budgets/${budgetMatch[1]}${url.search}`);
        return;
      }
      pathname = "/national-budget.html";
    }
    const alias = aliases.get(pathname.match(/^\/countries\/([^/]+)\/?$/)?.[1].toLowerCase());
    if (alias) {
      redirect(response, `/countries/${alias}${url.search}`);
      return;
    }
    const countryMatch = pathname.match(/^\/countries\/([^/]+)(\/?)$/);

    if (countryMatch && (countrySlugs.has(countryMatch[1]) || /^[a-z]{3}$/.test(countryMatch[1]))) {
      if (countryMatch[2]) {
        redirect(response, `/countries/${countryMatch[1]}${url.search}`);
        return;
      }
      pathname = "/country.html";
    } else if (pathname === "/country.html") {
      const slug = codes.get((url.searchParams.get("code") || "CZE").toUpperCase());
      if (!slug) {
        response.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
        response.end(await readFile(join(root, "404.html")));
        return;
      }
      const lang = url.searchParams.get("lang");
      redirect(response, `/countries/${slug}${lang === "cs" || lang === "en" ? `?lang=${lang}` : ""}`);
      return;
    } else if (pathname === "/cz-obce.html" || pathname === "/cz/obce") {
      redirect(response, `/cz/municipalities/${url.search}`);
      return;
    } else if (pathname.startsWith("/cz/obce/")) {
      redirect(response, `/cz/municipalities/${pathname.slice("/cz/obce/".length)}${url.search}`);
      return;
    }

    const relative = normalize(pathname).replace(/^[/\\]+/, "");
    let filePath = join(root, relative || "index.html");
    if (!filePath.startsWith(root)) throw new Error("Invalid path");

    let details;
    try {
      details = await stat(filePath);
    } catch {
      details = null;
    }
    if (details?.isDirectory()) {
      filePath = join(filePath, "index.html");
      try {
        details = await stat(filePath);
      } catch {
        details = null;
      }
    }
    if (!details?.isFile()) {
      // Like nginx: pages get the shared 404 page, missing assets a short answer.
      if (/\.(?:css|js|mjs|svg|png|jpe?g|webp|json)$/i.test(pathname)) {
        response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        response.end("Not found");
        return;
      }
      response.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
      response.end(await readFile(join(root, "404.html")));
      return;
    }

    response.writeHead(200, {
      "Content-Length": details.size,
      "Content-Type": mimeTypes[extname(filePath).toLowerCase()] || "application/octet-stream",
    });
    if (request.method === "HEAD") {
      response.end();
      return;
    }
    createReadStream(filePath).pipe(response);
  } catch (error) {
    response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    response.end(error instanceof Error ? error.message : "Server error");
  }
}).listen(port, "127.0.0.1");
