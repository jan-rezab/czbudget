import { ukCouncils } from "./uk-councils.mjs";
import {reference as municipalReference} from "./municipal-reference.mjs";
import {isMetadataPath} from './metadata-paths.mjs';
import {publishedMetadataStore} from './published-metadata.mjs';
import { readJSON as readEntityJSON } from './data-store.mjs';
import http from "node:http";
import {QueryAdmissionError} from './query-admission.mjs';
import {costGate,overloadHTML} from "./cost-gate.mjs";
import { ASSET_PATH, PUBLIC_ENTITY_PATH, AssetError, staticAssets, warmStaticAssetLock } from './static-assets.mjs';
import { createReportAdmin, requireReportReviewer } from "./report-admin.mjs";
import { createMiniReports, requireMiniAuthor } from './mini-reports.mjs';
const miniReports = createMiniReports();
const reportAdmin = createReportAdmin();
import { createReportService, reportConfig } from "./data-reports.mjs";
const submitDataReport = createReportService();
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { AuthError, handleAuth, requestToken, verifyIdToken } from "./auth.mjs";
import { DataError, apiIndex, capitalCity, countryModule, countryProfile, czechMunicipalityBudget, czechMunicipalityHistory, datasetIds, datasetInfo, datasetPayload, listCapitalCities, listCountries, listDatasets, listMunicipalities, listPublicEntities, municipality, publicEntity, publicEntityAggregates } from "./data-store.mjs";
import { exportDataset } from "./bulk-export.mjs";
import { EMBEDDABLE, EmbedError, embedURL, oembed } from "./embed.mjs";
import { openapi } from "./openapi.mjs";
import { FixedWindowRateLimiter } from "./rate-limit.mjs";
import { FranceLinesError, FranceMunicipalLinesStore } from "./france-municipal-lines.mjs";
import { COUNTRIES as WAREHOUSED_COUNTRIES, MunicipalLinesStore } from "./municipal-lines.mjs";
import { municipalityPage } from "./municipality-page.mjs";
import { publicSnapshotStore, SnapshotError } from "./snapshot-store.mjs";
import { cityVizorStore, CityVizorError } from "./cityvizor-store.mjs";
import { RussiaTradeStore, pageRussiaAggregate } from './russia-trade-store.mjs';
import { TradeError, TradeStore } from "./trade-store.mjs";
import { ProcessLogError, processLogStore } from "./process-log-store.mjs";
import {PrahaContractsError,prahaContractsStore} from './praha-contracts.mjs';
import {PrahaReconciliationError,prahaReconciliationStore} from './praha-reconciliation.mjs';
import {PrahaLivingCostError,prahaLivingCostStore} from './praha-living-cost.mjs';
import {RevenueError, revenueStore} from "./revenue-store.mjs";
import { JobMarketError, jobMarketStore } from "./job-market-store.mjs";
import { DemographyError, demographyStore } from "./demography-store.mjs";
import { EconomicFlowError, economicFlowStore } from "./economic-flow-store.mjs";

const PORT = Number(process.env.API_PORT || 8081);
const MAX_BODY_BYTES = 32 * 1024;
const MAX_REQUEST_URL_BYTES = integerSetting("API_MAX_REQUEST_URL_BYTES", 4 * 1024, 1024, 32 * 1024);
const MAX_RESPONSE_BYTES = integerSetting("API_MAX_RESPONSE_BYTES", 2 * 1024 * 1024, 64 * 1024, 32 * 1024 * 1024);
const MAX_REGISTERED_ENTITY_RESPONSE_BYTES = 32 * 1024 * 1024;
const MAX_IN_FLIGHT = integerSetting("API_MAX_IN_FLIGHT", 32, 1, 1_000);
const API_IP_MINUTE_LIMIT = integerSetting("API_IP_MINUTE_LIMIT", 300, 1, 100_000);
const API_USER_MINUTE_LIMIT = integerSetting("API_USER_MINUTE_LIMIT", 300, 1, 100_000);
const API_USER_DAY_LIMIT = integerSetting("API_USER_DAY_LIMIT", 10_000, 1, 10_000_000);
const API_ANON_MINUTE_LIMIT = integerSetting("API_ANON_MINUTE_LIMIT", 120, 1, 100_000);
const AUTH_IP_WINDOW_LIMIT = integerSetting("AUTH_IP_WINDOW_LIMIT", 20, 1, 100_000);
const RATE_LIMIT_BUCKETS = integerSetting("RATE_LIMIT_BUCKETS", 50_000, 100, 1_000_000);
const PAGE_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "public");
const CORS_ORIGINS = new Set((process.env.API_CORS_ORIGINS || "").split(",").map((value) => value.trim()).filter(Boolean));
const rateLimiter = new FixedWindowRateLimiter({ maxBuckets: RATE_LIMIT_BUCKETS });
const franceMunicipalLines = new FranceMunicipalLinesStore();
const municipalLines = new MunicipalLinesStore();
const trade = new TradeStore();
const russiaTrade = new RussiaTradeStore();
let apiRequestsInFlight = 0;

function integerSetting(name, fallback, minimum, maximum) {
  const raw = process.env[name];
  if (raw === undefined || raw === "") return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < minimum || value > maximum) {
    throw new Error(`${name} must be an integer between ${minimum} and ${maximum}.`);
  }
  return value;
}

function requestID(request) {
  const incoming = request.headers["x-request-id"];
  return typeof incoming === "string" && /^[A-Za-z0-9._:-]{1,100}$/.test(incoming) ? incoming : crypto.randomUUID();
}

export function sendJSON(response, status, payload, extraHeaders = {}, responsePath = "") {
  let body = JSON.stringify(payload);
  if(status>=400){response.setHeader("Cache-Control","no-store");response.removeHeader("ETag");}
  // Registered immutable dataset downloads have their own bounded file contract.
  // Paginated API calls keep the existing API safety limit.
  const byteLimit = responsePath === "/api/v1/trade/russia-report" ? 24*1024*1024 : PUBLIC_ENTITY_PATH.test(responsePath) ? MAX_REGISTERED_ENTITY_RESPONSE_BYTES : MAX_RESPONSE_BYTES;
  if (status < 400 && Buffer.byteLength(body) > byteLimit) {
    status = 500;
    body = JSON.stringify({
      error: {
        code: "response_limit_exceeded",
        message: "The response exceeds the API safety limit. Use a paginated or narrower endpoint.",
        request_id: String(response.getHeader("X-Request-ID") || ""),
      },
    });
  }
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(body),
    "x-content-type-options": "nosniff",
    ...extraHeaders,
  });
  response.end(body);
  return true;
}

function sendPublicJSON(request, response, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(body),
    "cache-control": "public, max-age=300, stale-while-revalidate=3600",
    "x-content-type-options": "nosniff",
    ...extraHeaders,
  });
  response.end(request.method === "HEAD" ? undefined : body);
  return true;
}

function sendHTML(request, response, body) {
  response.writeHead(200, {
    "content-type": "text/html; charset=utf-8",
    "content-length": Buffer.byteLength(body),
    "cache-control": "no-cache, must-revalidate",
    "x-content-type-options": "nosniff",
  });
  response.end(request.method === "HEAD" ? undefined : body);
  return true;
}

function sendError(response, status, code, message, id) {
  return sendJSON(response, status, { error: { code, message, request_id: id } });
}

function setCors(request, response) {
  const origin = request.headers.origin;
  if (!origin || !CORS_ORIGINS.has(origin)) return;
  response.setHeader("Access-Control-Allow-Origin", origin);
  response.setHeader("Access-Control-Allow-Credentials", "true");
  response.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type, X-Request-ID");
  response.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  response.setHeader("Vary", "Origin");
}

function clientIP(request) {
  return String(request.headers["x-forwarded-for"] || request.socket.remoteAddress || "unknown").split(",")[0].trim();
}

function enforceRateLimit(response, id, { key, limit, windowMs, group }) {
  const now = Date.now();
  const result = rateLimiter.consume(`${group}:${key}`, { limit, windowMs }, now);
  response.setHeader("RateLimit-Limit", String(result.limit));
  response.setHeader("RateLimit-Remaining", String(result.remaining));
  response.setHeader("RateLimit-Reset", String(Math.ceil(result.resetAt / 1000)));
  response.setHeader("RateLimit-Policy", `\"${group}\";q=${limit};w=${Math.ceil(windowMs / 1000)}`);
  if (result.allowed) return true;
  response.setHeader("Retry-After", String(Math.max(1, Math.ceil((result.resetAt - now) / 1000))));
  sendError(response, 429, "rate_limit_exceeded", "Too many requests. Try again after the rate-limit window resets.", id);
  return false;
}

function acquireAPISlot(response, id) {
  if (apiRequestsInFlight >= MAX_IN_FLIGHT) {
    response.setHeader("Retry-After", "1");
    sendError(response, 503, "api_capacity_exceeded", "The API is temporarily at capacity. Try again shortly.", id);
    return false;
  }
  apiRequestsInFlight += 1;
  return true;
}

async function readBody(request) {
  if (!["POST", "PUT", "PATCH"].includes(request.method)) return {};
  const contentType = request.headers["content-type"] || "";
  if (!contentType && !request.headers["transfer-encoding"] && Number(request.headers["content-length"] || 0) === 0) return {};
  if (!contentType.toLowerCase().startsWith("application/json")) throw new DataError(415, "unsupported_media_type", "Use application/json for request bodies.");
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new DataError(413, "request_too_large", "Request body exceeds 32 KiB.");
    chunks.push(chunk);
  }
  if (!size) return {};
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!value || Array.isArray(value) || typeof value !== "object") throw new Error("body must be an object");
    return value;
  } catch {
    throw new DataError(400, "invalid_json", "Request body must be a valid JSON object.");
  }
}

async function sendPage(response, fileName, contentType) {
  const body = await fs.readFile(path.join(PAGE_ROOT, fileName));
  response.writeHead(200, {
    "content-type": contentType,
    "content-length": body.length,
    "cache-control": fileName.endsWith(".html") ? "no-store" : "private, max-age=3600",
    "x-content-type-options": "nosniff",
  });
  response.end(body);
  return true;
}

/**
 * The public origin to write into embed snippets. Taken from configuration, not from the
 * request's Host header: a snippet built from an attacker-supplied Host would point every
 * embedded chart at their domain while looking like ours. The request origin is used only
 * where nothing is configured, which is local development and the tests.
 */
function originOf(request, url) {
  if (process.env.PUBLIC_ORIGIN) return process.env.PUBLIC_ORIGIN.replace(/\/$/, "");
  return url.origin;
}

async function routeAPI(request, response, url) {
  if (request.method !== "GET") throw new DataError(405, "method_not_allowed", "This endpoint only supports GET.");
  const pathname = url.pathname.replace(/\/$/, "") || "/";
  let match;

  if (pathname === "/api/v1") return sendJSON(response, 200, { data: await apiIndex() });
  if (pathname === "/api/v1/datasets") return sendJSON(response, 200, { data: await listDatasets() });
  if (pathname === "/api/v1/process-log/deployments") return sendJSON(response, 200, { data: await processLogStore.deployments() }, { "cache-control": "public, max-age=60" });
  if (pathname === "/api/v1/process-log/data-runs") return sendJSON(response, 200, { data: await processLogStore.dataRuns() }, { "cache-control": "public, max-age=60" });
  if (pathname === "/api/v1/praha/related-contracts") return sendJSON(response, 200, await prahaContractsStore.related({payer:url.searchParams.get("payer"),supplier:url.searchParams.get("supplier"),date:url.searchParams.get("date")||"",term:url.searchParams.get("term")||""}));
  if (pathname === "/api/v1/revenue/current") return sendJSON(response, 200, await revenueStore.current());
  if (pathname === "/api/v1/praha/living-cost") { const report = await prahaLivingCostStore.current(); return sendJSON(response, 200, report, {"cache-control": report.status === "available" ? "public, max-age=60, s-maxage=60" : "no-store"}); }
  if (pathname === "/api/v1/praha/reconciliation/2025") { const report = await prahaReconciliationStore.current(); return sendJSON(response, 200, report, {"cache-control": report.status === "available" ? "public, max-age=60, s-maxage=60" : "no-store"}); }
  if (pathname === "/api/v1/demography/worldwide") return sendJSON(response, 200, await demographyStore.current(), {"cache-control":"public, max-age=60"});
  if (pathname === "/api/v1/economy/czech-flows") return sendJSON(response, 200, await economicFlowStore.current(), {"cache-control":"public, max-age=60"});
  if (pathname === "/api/v1/job-market/2024") return sendJSON(response, 200, await jobMarketStore.current());
  if ((match = pathname.match(/^\/api\/v1\/datasets\/([^/]+)$/))) return sendJSON(response, 200, { data: await datasetInfo(decodeURIComponent(match[1])) });
  if (pathname === "/api/v1/countries") return sendJSON(response, 200, { data: await listCountries() });
  if ((match = pathname.match(/^\/api\/v1\/countries\/([^/]+)$/))) return sendJSON(response, 200, { data: await countryProfile(match[1]) });
  if (pathname === "/api/v1/trade/russia-bilateral") return sendJSON(response, 200, {data:pageRussiaAggregate(await russiaTrade.bilateral(url.searchParams.get("country")),url.searchParams.get("page") || "0")});
  if (pathname === "/api/v1/trade/russia-report") return sendJSON(response,200,{data:await russiaTrade.aggregate(url.searchParams.get("frequency"),url.searchParams.get("product"))},{},pathname);
  if (pathname === "/api/v1/trade/russia-aggregate") return sendJSON(response, 200, { data: pageRussiaAggregate(await russiaTrade.aggregate(url.searchParams.get("frequency"), url.searchParams.get("product")),url.searchParams.get("page") || "0") });
  if (pathname === "/api/v1/trade/russia-routes") return sendJSON(response, 200, { data: await russiaTrade.routes(url.searchParams.get("exporter"), url.searchParams.get("via"), url.searchParams.get("product")) });
  if (pathname === "/api/v1/trade/explorer") return sendJSON(response, 200, { data: await trade.explorer(url.searchParams.get("countries")) }, {});
  if (pathname === "/api/v1/trade/countries") return sendJSON(response, 200, { data: await trade.countries() });
  if (pathname === "/api/v1/trade/services") return sendJSON(response, 200, { data: await trade.services(url.searchParams.get("country")) });
  if (pathname === "/api/v1/trade/energy/periods") return sendJSON(response, 200, { data: await trade.energyPeriods() });
  if (pathname === "/api/v1/trade/energy/flows") return sendJSON(response, 200, { data: await trade.energyFlows(url.searchParams.get("product"), url.searchParams.get("frequency"), url.searchParams.get("period")) });
  if (pathname === "/api/v1/trade/product-partners") return sendJSON(response, 200, { data: await trade.productPartners(url.searchParams.get("country"), url.searchParams.get("product")) });
  if (pathname === "/api/v1/trade") return sendJSON(response, 200, { data: await trade.profile(url.searchParams.get("country")) });

  const countryModules = [
    ["fiscal", "fiscal"],
    ["spending", "spending"],
    ["spending/comparison", "spending-comparison"],
    ["spending/functions", "functional-spending"],
    ["revenue", "revenue"],
    ["health", "health"],
    ["health/performance", "health-performance"],
    ["demography", "demography"],
    ["transport", "transport"],
  ];
  for (const [route, module] of countryModules) {
    match = pathname.match(new RegExp(`^/api/v1/countries/([^/]+)/${route}$`));
    if (match) return sendJSON(response, 200, await countryModule(match[1], module));
  }

  if (pathname === "/api/v1/capital-cities") return sendJSON(response, 200, await listCapitalCities(url.searchParams));
  if ((match = pathname.match(/^\/api\/v1\/capital-cities\/([^/]+)$/))) return sendJSON(response, 200, { data: await capitalCity(decodeURIComponent(match[1])) });
  if (pathname === "/api/v1/municipalities") return sendJSON(response, 200, await listMunicipalities(url.searchParams));
  if ((match = pathname.match(/^\/api\/v1\/municipalities\/CZE\/(\d{8})\/cityvizor$/))) return sendJSON(response, 200, { data: (await cityVizorStore.municipality(match[1])).payload });
  if ((match = pathname.match(/^\/api\/v1\/municipalities\/CZE\/(\d{8})\/budget$/))) return sendJSON(response, 200, { data: await czechMunicipalityBudget(match[1]) });
  if ((match = pathname.match(/^\/api\/v1\/municipalities\/CZE\/(\d{8})\/history$/))) return sendJSON(response, 200, { data: await czechMunicipalityHistory(match[1]) });
  if ((match = pathname.match(/^\/api\/v1\/municipalities\/([^/]+)\/([^/]+)$/))) return sendJSON(response, 200, { data: await municipality(match[1], decodeURIComponent(match[2])) });
  if (pathname === "/api/v1/public-entities/aggregates") return sendJSON(response, 200, await publicEntityAggregates(url.searchParams));
  if (pathname === "/api/v1/public-entities") return sendJSON(response, 200, await listPublicEntities(url.searchParams));
  if ((match = pathname.match(/^\/api\/v1\/public-entities\/([^/]+)\/(.+)$/))) return sendJSON(response, 200, { data: await publicEntity(match[1], decodeURIComponent(match[2])) });

  // A2 — oEmbed. A CMS pasting a chart link should get the chart, not a bare URL. This is the
  // one API route consumers reach cross-origin by design, so it answers publicly and caches.
  if (pathname === "/api/v1/oembed") {
    try {
      return sendPublicJSON(request, response, 200, oembed(url.searchParams, originOf(request, url)), {
        "Cache-Control": "public, max-age=3600",
      });
    } catch (error) {
      if (error instanceof EmbedError) throw new DataError(error.status, error.code, error.message);
      throw error;
    }
  }

  // A3b — bulk. A reader wanting the whole series should not have to paginate an endpoint to
  // rebuild a file that already exists.
  if (pathname === "/api/v1/bulk") {
    const datasets = [];
    for (const id of datasetIds()) {
      try {
        const { path: source, payload } = await datasetPayload(id);
        const exported = exportDataset(payload);
        datasets.push({
          id,
          source_artifact: source,
          csv: `/api/v1/bulk/${id}.csv`,
          rows: exported.rows,
          columns: exported.columns,
          sha256: exported.sha256,
          vintage: exported.vintage,
          schema_version: exported.schema_version,
        });
      } catch {
        // A dataset the registry names but the tree does not carry is reported as absent
        // rather than silently omitted, so the manifest and the registry cannot disagree.
        datasets.push({ id, source_artifact: null, csv: null, available: false });
      }
    }
    return sendJSON(response, 200, {
      schema_version: "1.0.0",
      note: "One CSV per published dataset. sha256 is of the exact bytes served, so a "
          + "downloaded file can be matched to the release that produced it. vintage is the "
          + "source artifact's publication date, not the moment the CSV was rendered.",
      dataset_count: datasets.length,
      datasets,
    }, { "cache-control": "public, max-age=300" });
  }

  if ((match = pathname.match(/^\/api\/v1\/bulk\/([A-Za-z0-9-]+)\.csv$/))) {
    const { payload } = await datasetPayload(match[1]);
    const exported = exportDataset(payload);
    const body = Buffer.from(exported.body, "utf8");
    response.writeHead(200, {
      "content-type": "text/csv; charset=utf-8",
      "content-length": body.length,
      "content-disposition": `attachment; filename="${match[1]}.csv"`,
      "cache-control": "public, max-age=300",
      "x-content-type-options": "nosniff",
      ETag: `"${exported.sha256.slice(0, 32)}"`,
      "x-dataset-vintage": exported.vintage || "",
      "x-dataset-rows": String(exported.rows),
    });
    response.end(request.method === "HEAD" ? undefined : body);
    return true;
  }

  throw new DataError(404, "endpoint_not_found", "API endpoint does not exist.");
}

export async function handler(request, response) {
  const id = requestID(request);
  response.setHeader("X-Request-ID", id);
  setCors(request, response);
  if (request.method === "OPTIONS") {
    response.writeHead(204);
    response.end();
    return;
  }

  if (Buffer.byteLength(request.url || "") > MAX_REQUEST_URL_BYTES) {
    return sendError(response, 414, "request_uri_too_long", "The request URL exceeds the API safety limit.", id);
  }
  let url;
  try {
    url = new URL(request.url, "http://api.internal");
  } catch {
    return sendError(response, 400, "invalid_request_url", "The request URL is invalid.", id);
  }
  try {
    if(url.pathname==='/_cost-gate'){
      const state=await costGate.status();response.writeHead(state.paused?403:204,{'Cache-Control':'no-store'});return response.end();
    }
    if(url.pathname==='/_cost-api-overload'){response.setHeader('Retry-After','900');return sendError(response,503,'service_budget_paused','The site is temporarily paused to protect its operating budget. Please try again later.',id);}
    if(url.pathname==='/_cost-overload'){
      response.writeHead(503,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'public, max-age=30','Retry-After':'900'});return response.end(request.method==='HEAD'?undefined:overloadHTML);
    }
    if(url.pathname==='/public-data/service-status'){
      const state=await costGate.status();return sendJSON(response,200,{paused:state.paused},{'Cache-Control':'no-store'});
    }
    if(url.pathname!=='/healthz'&&(await costGate.status()).paused){
      response.setHeader('Retry-After','900');return sendError(response,503,'service_budget_paused','The site is temporarily paused to protect its operating budget. Please try again later.',id);
    }
    if (isMetadataPath(url.pathname)) return await publishedMetadataStore.serve(request, response, url.pathname);
    if (PUBLIC_ENTITY_PATH.test(url.pathname)) {
      if (!['GET', 'HEAD'].includes(request.method)) throw new DataError(405, 'method_not_allowed', 'Use GET or HEAD.');
      const value = await readEntityJSON(url.pathname.slice(1));
      response.setHeader('Cache-Control', 'public, max-age=60, must-revalidate');
      if (request.method === 'HEAD') { response.writeHead(200, {'Content-Type': 'application/json; charset=utf-8'}); return response.end(); }
      return sendJSON(response, 200, value, {}, url.pathname);
    }
    if (url.pathname === '/data/defense-outlook.v1.json') {
      if (!['GET', 'HEAD'].includes(request.method)) throw new AssetError(405, 'method_not_allowed');
      try {
        return sendJSON(response, 200, await staticAssets.readJSON(url.pathname), {'Cache-Control': 'public, max-age=60, must-revalidate'});
      } catch (error) {
        if (!(error instanceof AssetError) || error.status !== 404) throw error;
        return sendJSON(response, 200, null, {'Cache-Control': 'no-store'});
      }
    }
    if (ASSET_PATH.test(url.pathname)) return await staticAssets.serve(request, response, url.pathname);
    if (url.pathname === '/mini-reports' || url.pathname.startsWith('/mini-reports/') || url.pathname === '/api/mini-reports' || url.pathname.startsWith('/api/mini-reports/')) {
      response.setHeader('Cache-Control', 'no-store');
      response.setHeader('X-Robots-Tag', 'noindex, nofollow');
      response.setHeader('Vary', 'Cookie, Authorization');
      const page = ['/mini-reports', '/mini-reports/'].includes(url.pathname);
      let author;
      try { author = requireMiniAuthor(await verifyIdToken(requestToken(request))); }
      catch (error) {
        if (page && error.status === 401) { response.writeHead(302, { Location: '/developers/login?next=/mini-reports' }); return response.end(); }
        throw error;
      }
      if (!enforceRateLimit(response, id, { key: author.sub, limit: 60, windowMs: 60000, group: 'mini-reports-author' })) return;
      if (request.method === 'GET') {
        const file = page ? ['mini-reports.html', 'text/html'] : url.pathname === '/mini-reports/app.js' ? ['mini-reports.js', 'application/javascript'] : url.pathname === '/mini-reports/style.css' ? ['mini-reports.css', 'text/css'] : null;
        if (file) {
          const body = await fs.readFile(path.join(PAGE_ROOT, file[0]));
          response.writeHead(200, { 'Content-Type': `${file[1]}; charset=utf-8`, 'X-Content-Type-Options': 'nosniff', 'Content-Length': body.length });
          return response.end(body);
        }
      }
      if (!acquireAPISlot(response, id)) return;
      try {
        if (url.pathname === '/api/mini-reports' && request.method === 'GET') return sendJSON(response, 200, await miniReports.list(author, url.searchParams.get('cursor') || ''));
        const match = /^\/api\/mini-reports(?:\/([a-z0-9][a-z0-9-]{0,79}))?$/.exec(url.pathname);
        if (!match) throw new DataError(404, 'not_found', 'Mini Reports route not found.');
        if (request.method !== 'POST') throw new DataError(405, 'method_not_allowed', 'Method not allowed.');
        if (request.headers.origin !== (process.env.PUBLIC_ORIGIN || 'https://publicspendingdata.org')) throw new DataError(403, 'invalid_origin', 'Publish from the website.');
        return sendJSON(response, match[1] ? 200 : 201, await miniReports.save(match[1], await readBody(request), author));
      } finally { apiRequestsInFlight -= 1; }
    }
    if (url.pathname === "/admin/reports" || url.pathname.startsWith("/admin/reports/") || url.pathname === "/api/admin/data-reports" || url.pathname.startsWith("/api/admin/data-reports/")) {
      response.setHeader("Cache-Control", "no-store");
      response.setHeader("X-Robots-Tag", "noindex, nofollow");
      const page = url.pathname === "/admin/reports" || url.pathname === "/admin/reports/";
      let reviewer;
      try { reviewer = requireReportReviewer(await verifyIdToken(requestToken(request))); }
      catch (error) {
        if (page && error.status === 401) { response.writeHead(302, { Location: "/developers/login?next=/admin/reports" }); return response.end(); }
        throw error;
      }
      if (!enforceRateLimit(response, id, { key: reviewer.sub, limit: 60, windowMs: 60000, group: "report-reviewer" })) return;
      if (request.method === "GET") {
        if (page) return sendPage(response, "report-admin.html", "text/html; charset=utf-8");
        if (url.pathname === "/admin/reports/style.css") return sendPage(response, "report-admin.css", "text/css; charset=utf-8");
        if (url.pathname === "/admin/reports/app.js") return sendPage(response, "report-admin.js", "application/javascript; charset=utf-8");
      }
      if (!acquireAPISlot(response, id)) return;
      try {
        if (url.pathname === "/api/admin/data-reports" && request.method === "GET") return sendJSON(response, 200, await reportAdmin.list(url.searchParams.get("cursor") || ""));
        const match = /^\/api\/admin\/data-reports\/([a-f0-9-]{36})$/.exec(url.pathname);
        if (!match) throw new DataError(404, "not_found", "Report route not found.");
        if (request.method === "GET") return sendJSON(response, 200, await reportAdmin.detail(match[1]));
        if (request.method !== "POST") throw new DataError(405, "method_not_allowed", "Method not allowed.");
        if (request.headers.origin !== (process.env.PUBLIC_ORIGIN || "https://publicspendingdata.org")) throw new DataError(403, "invalid_origin", "Submit reviews from the website.");
        return sendJSON(response, 200, await reportAdmin.decide(match[1], await readBody(request), reviewer));
      } finally { apiRequestsInFlight -= 1; }
    }

    if (url.pathname === "/api/data-reports/config" || url.pathname === "/api/data-reports") {
      response.setHeader("Cache-Control", "no-store");
      if (url.pathname.endsWith("/config") && request.method === "GET") return sendJSON(response, 200, reportConfig());
      if (url.pathname.endsWith("/config") || request.method !== "POST") throw new DataError(405, "method_not_allowed", "Method not allowed.");
      const origin = process.env.PUBLIC_ORIGIN || "https://publicspendingdata.org";
      if (request.headers.origin !== origin) throw new DataError(403, "invalid_origin", "Submit reports from the website.");
      if (!String(request.headers["content-type"] || "").startsWith("application/json")) throw new DataError(415, "invalid_content_type", "Use JSON.");
      if (!enforceRateLimit(response, id, { key: "global", limit: 30, windowMs: 60000, group: "reports-global" })) return;
      if (!acquireAPISlot(response, id)) return;
      try { return sendJSON(response, 201, await submitDataReport(await readBody(request), origin)); }
      finally { apiRequestsInFlight -= 1; }
    }

    if (url.pathname.startsWith("/auth/")) {
      if (!enforceRateLimit(response, id, { key: clientIP(request), limit: AUTH_IP_WINDOW_LIMIT, windowMs: 15 * 60 * 1000, group: "auth-ip" })) return;
      const handled = await handleAuth(request, response, url.pathname.replace(/\/$/, ""), await readBody(request), sendJSON);
      if (handled) return;
      throw new DataError(404, "endpoint_not_found", "Authentication endpoint does not exist.");
    }

    if (url.pathname === "/developers" || url.pathname === "/developers/" || url.pathname === "/developers/login") {
      return sendPage(response, "login.html", "text/html; charset=utf-8");
    }

    // A2 — the tidy embed URL. The snippet itself points at the query form, which works on
    // plain static hosting where this server is not in front of the pages; this redirect
    // exists so a hand-typed /embed/<slug> still lands somewhere sensible.
    if (url.pathname.startsWith("/embed/")) {
      const slug = url.pathname.slice("/embed/".length).replace(/\/$/, "");
      if (!Object.prototype.hasOwnProperty.call(EMBEDDABLE, slug)) {
        return sendJSON(response, 404, { error: { code: "chart_not_embeddable", message: `No embeddable chart named '${slug}'` } });
      }
      const lang = url.searchParams.get("lang") === "en" ? "en" : undefined;
      response.writeHead(302, { Location: embedURL(slug, "", lang), "Cache-Control": "public, max-age=3600" });
      return response.end();
    }

    if (url.pathname === "/healthz") return sendJSON(response, 200, {
      status: "ok",
      public_snapshots: await publicSnapshotStore.status(),
      cityvizor: await cityVizorStore.status(),
    });

    if (url.pathname === "/public-data/uk-councils") {
      if (!["GET", "HEAD"].includes(request.method)) throw new DataError(405, "method_not_allowed", "Use GET or HEAD.");
      if (!enforceRateLimit(response, id, {key:"global",limit:600,windowMs:60000,group:"uk-councils-global"})) return;
      if (!enforceRateLimit(response, id, {key:clientIP(request),limit:90,windowMs:60000,group:"uk-councils-ip"})) return;
      if (!acquireAPISlot(response, id)) return;
      try {
        const payload = await ukCouncils(url.searchParams);
        return sendPublicJSON(request, response, 200, payload, {
          "cache-control": payload.available === false ? "no-store" : "public, max-age=60, must-revalidate"
        });
      } finally { apiRequestsInFlight -= 1; }
    }

    if (url.pathname === "/public-data/cityvizor/index" || url.pathname === "/public-data/cityvizor/codelists" || url.pathname === "/public-data/cityvizor/profile" || url.pathname === "/public-data/cityvizor/shard" || url.pathname === "/public-data/municipality-cityvizor") {
      if (!["GET", "HEAD"].includes(request.method)) throw new DataError(405, "method_not_allowed", "This endpoint only supports GET and HEAD.");
      if (!enforceRateLimit(response, id, { key: "global", limit: 600, windowMs: 60 * 1000, group: "cityvizor-global" })) return;
      if (!enforceRateLimit(response, id, { key: clientIP(request), limit: 120, windowMs: 60 * 1000, group: "cityvizor-ip" })) return;
      if (!acquireAPISlot(response, id)) return;
      try {
        const result = url.pathname.endsWith("/index")
          ? await cityVizorStore.index()
          : url.pathname.endsWith("/codelists")
            ? await cityVizorStore.codelists()
          : url.pathname.endsWith("municipality-cityvizor")
            ? await cityVizorStore.municipality(url.searchParams.get("ico"))
          : url.pathname.endsWith("/profile")
            ? await cityVizorStore.profile(url.searchParams.get("key"), url.searchParams.get("year"))
            : await cityVizorStore.shard(url.searchParams.get("key"), url.searchParams.get("year"), url.searchParams.get("layer"), url.searchParams.get("part"));
        return sendPublicJSON(request, response, 200, result.payload, { ETag: `"${result.etag}"` });
      } finally { apiRequestsInFlight -= 1; }
    }

    if (url.pathname === "/public-data/france-municipality-lines") {
      if (!["GET", "HEAD"].includes(request.method)) throw new DataError(405, "method_not_allowed", "This endpoint only supports GET and HEAD.");
      if (!enforceRateLimit(response, id, { key: "global", limit: 60, windowMs: 60 * 1000, group: "france-lines-global" })) return;
      if (!enforceRateLimit(response, id, { key: clientIP(request), limit: 30, windowMs: 60 * 1000, group: "france-lines-ip" })) return;
      if (!acquireAPISlot(response, id)) return;
      try {
        const payload = await franceMunicipalLines.profile(url.searchParams.get("code"));
        return sendPublicJSON(request, response, 200, payload, { ETag: `W/\"france-${payload.entity_code}-${payload.years.join("-")}\"` });
      } finally {
        apiRequestsInFlight -= 1;
      }
    }

    // The same job as the France route above, for every other warehoused country. France
    // keeps its own because it carries a nomenclature dimension and label tables no other
    // country reports; adding a country here is a config entry, not a new endpoint.
    if (url.pathname === "/public-data/municipality-lines" || url.pathname === "/public-data/municipal-accounts" || url.pathname === "/public-data/municipal-reference") {
      if (!["GET", "HEAD"].includes(request.method)) throw new DataError(405, "method_not_allowed", "This endpoint only supports GET and HEAD.");
      if (!enforceRateLimit(response, id, { key: "global", limit: 60, windowMs: 60 * 1000, group: "municipal-lines-global" })) return;
      if (!enforceRateLimit(response, id, { key: clientIP(request), limit: 30, windowMs: 60 * 1000, group: "municipal-lines-ip" })) return;
      if (!acquireAPISlot(response, id)) return;
      try {
        if (url.pathname === "/public-data/municipal-reference") {
          const ref=await municipalReference(url.searchParams.get("country"),Number(url.searchParams.get("year") || 2025));
          return sendPublicJSON(request,response,200,ref,ref.unavailable?{"cache-control":"no-store"}:{});
        }
        if (url.pathname === "/public-data/municipal-accounts") {
          return sendPublicJSON(request,response,200,await municipalLines.accounts(url.searchParams.get("country")));
        }
        const payload = await municipalLines.profile(url.searchParams.get("country"), url.searchParams.get("code"));
        return sendPublicJSON(request, response, 200, payload, {
          ETag: `W/"${payload.country}-${payload.entity_code}-${payload.years.join("-")}"`,
        });
      } finally {
        apiRequestsInFlight -= 1;
      }
    }

    if (url.pathname === "/public-data/municipality-lines/countries") {
      if (!["GET", "HEAD"].includes(request.method)) throw new DataError(405, "method_not_allowed", "This endpoint only supports GET and HEAD.");
      return sendPublicJSON(request, response, 200, {
        schema_version: "1.0.0",
        countries: Object.entries(WAREHOUSED_COUNTRIES).map(([code, country]) => ({
          country_code: code,
          currency: country.currency,
          years: country.years,
          source_url: country.sourceUrl,
        })),
      });
    }

    if (url.pathname === "/public-data/municipality-profile" || url.pathname === "/public-data/municipality-history") {
      if (!["GET", "HEAD"].includes(request.method)) throw new DataError(405, "method_not_allowed", "This endpoint only supports GET and HEAD.");
      const snapshot = await publicSnapshotStore.profileForPath(url.searchParams.get("path"));
      if (url.pathname.endsWith("-history")) {
        if (snapshot.history === null) throw new DataError(404, "municipality_history_not_found", "A separate history payload is not available for this profile.");
        return sendPublicJSON(request, response, 200, snapshot.history, { ETag: `"${snapshot.route.payload_sha256}-history"` });
      }
      let payload = snapshot.profile;
      let etag = snapshot.route.payload_sha256;
      const ico = snapshot.route.country_code === "CZE" ? snapshot.profile?.entity?.national_id : null;
      if (cityVizorStore.enabled && /^\d{8}$/.test(String(ico || ""))) {
        try {
          const related = await cityVizorStore.municipality(ico);
          payload = {
            ...snapshot.profile,
            related_sources: {
              ...(snapshot.profile.related_sources || {}),
              cityvizor: related.payload,
            },
          };
          etag = `${etag}-${related.etag}`;
        } catch (error) {
          if (!(error instanceof CityVizorError)) throw error;
          payload = {
            ...snapshot.profile,
            related_sources: {
              ...(snapshot.profile.related_sources || {}),
              cityvizor: { schema_version: "1.0.0", dataset_id: "cityvizor-municipality-integration", municipality_ico: ico, status: "unavailable", matched: false },
            },
          };
        }
      }
      return sendPublicJSON(request, response, 200, payload, { ETag: `"${etag}"` });
    }

    if (/^\/(?:municipalities\/[^/]+\/[^/]+|cz\/municipalities\/[^/]+)\/?$/.test(url.pathname)) {
      if (!["GET", "HEAD"].includes(request.method)) throw new DataError(405, "method_not_allowed", "This endpoint only supports GET and HEAD.");
      const snapshot = await publicSnapshotStore.profileForPath(url.pathname);
      return sendHTML(request, response, municipalityPage(snapshot, url.searchParams.get("lang")));
    }

    // Per-profile JSON payloads — expansion profiles, Czech entities, and their annual
    // histories — are answered from the release instead of from the image. The pages
    // above already fall back this way; these are the same objects under the names the client
    // asks for. municipal-expanded-profile.js reads the first, municipal-i18n.js the second.
    //
    // The route index is keyed by profile_id, which is exactly the country and code the path
    // carries, so this is a lookup rather than a second index.
    const expansionFile = /^\/(?:data\/)?municipal-expansion\/([a-z]{3})\/([^/]+)\.json$/.exec(url.pathname);
    const entityFile = /^\/data\/entities\/(\d{8})\.json$/.exec(url.pathname);
    const historyFile = /^\/data\/municipal-history\/(\d{8})\.json$/.exec(url.pathname);
    const payloadFile = expansionFile
      ? { country: expansionFile[1].toUpperCase(), code: expansionFile[2] }
      : entityFile ? { country: "CZE", code: entityFile[1] }
      : historyFile ? { country: "CZE", code: historyFile[1] } : null;
    if (payloadFile) {
      if (!["GET", "HEAD"].includes(request.method)) throw new DataError(405, "method_not_allowed", "This endpoint only supports GET and HEAD.");
      const snapshot = await publicSnapshotStore.profileForId(`${payloadFile.country}:${decodeURIComponent(payloadFile.code)}`);
      if (historyFile) {
        if (snapshot.history === null) throw new DataError(404, "municipality_history_not_found", "Municipality history does not exist.");
        return sendPublicJSON(request, response, 200, snapshot.history, { ETag: `"${snapshot.route.payload_sha256}-history"` });
      }
      return sendPublicJSON(request, response, 200, snapshot.profile, { ETag: `"${snapshot.route.payload_sha256}"` });
    }

    // A3a — the contract is public. A specification nobody can read is not a contract, so the
    // docs page, the OpenAPI document and their assets answer without a session.
    if (url.pathname === "/docs" || url.pathname === "/docs/") {
      return sendPage(response, "docs.html", "text/html; charset=utf-8");
    }
    if (url.pathname === "/docs/openapi.json") {
      return sendJSON(response, 200, openapi, { "cache-control": "public, max-age=300" });
    }
    if (url.pathname === "/docs/assets/docs.css") {
      return sendPage(response, "docs.css", "text/css; charset=utf-8");
    }
    if (url.pathname === "/docs/assets/docs.js") {
      return sendPage(response, "docs.js", "application/javascript; charset=utf-8");
    }

    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
      if (!enforceRateLimit(response, id, { key: clientIP(request), limit: API_IP_MINUTE_LIMIT, windowMs: 60 * 1000, group: "api-ip" })) return;

      // A3a — read-only routes answer anonymously. A token is no longer the door, only the
      // higher quota. A token that is presented but invalid still fails loudly rather than
      // silently downgrading to anonymous, so client auth bugs stay visible.
      const presentedToken = requestToken(request);
      const claims = presentedToken ? await verifyIdToken(presentedToken) : null;

      if (claims) {
        const userID = String(claims.user_id || claims.sub);
        if (!enforceRateLimit(response, id, { key: userID, limit: API_USER_DAY_LIMIT, windowMs: 24 * 60 * 60 * 1000, group: "api-user-day" })) return;
        if (!enforceRateLimit(response, id, { key: userID, limit: API_USER_MINUTE_LIMIT, windowMs: 60 * 1000, group: "api-user-minute" })) return;
        response.setHeader("X-Authenticated-User", claims.user_id || claims.sub);
        response.setHeader("Vary", [response.getHeader("Vary"),"Cookie, Authorization"].filter(Boolean).join(", "));
        response.setHeader("Cache-Control", "private, max-age=60");
      } else {
        if (!enforceRateLimit(response, id, { key: clientIP(request), limit: API_ANON_MINUTE_LIMIT, windowMs: 60 * 1000, group: "api-anon" })) return;
        // Anonymous answers are identical for every caller, so shared caches may hold them.
        response.setHeader("Vary", [response.getHeader("Vary"),"Cookie, Authorization"].filter(Boolean).join(", "));
        response.setHeader("Cache-Control", "public, max-age=300, s-maxage=1800, stale-while-revalidate=3600");
      }
      if (!acquireAPISlot(response, id)) return;
      try {
        return await routeAPI(request, response, url);
      } finally {
        apiRequestsInFlight -= 1;
      }
    }

    throw new DataError(404, "not_found", "Resource does not exist.");
  } catch (error) {
    if (response.headersSent) { response.destroy(error); return; }
    if (ASSET_PATH.test(url.pathname) || PUBLIC_ENTITY_PATH.test(url.pathname) || error instanceof AssetError) {
      response.setHeader('Cache-Control', 'no-store');
      response.removeHeader('ETag');
      if (error instanceof AssetError) return sendError(response, error.status, error.code, error.message, id);
    }
    if (error instanceof QueryAdmissionError || error instanceof AuthError || error instanceof DataError || error instanceof SnapshotError || error instanceof CityVizorError || error instanceof FranceLinesError || error instanceof TradeError || error instanceof ProcessLogError || error instanceof JobMarketError || error instanceof DemographyError || error instanceof EconomicFlowError || error instanceof RevenueError || error instanceof PrahaContractsError || error instanceof PrahaReconciliationError || error instanceof PrahaLivingCostError) return sendError(response, error.status, error.code, error.message, id);
    console.error(JSON.stringify({ severity: "ERROR", request_id: id, path: url.pathname, message: error?.message, stack: error?.stack }));
    return sendError(response, 500, "internal_error", "The request could not be completed.", id);
  }
}

if (process.env.NODE_ENV !== "test") {
  const server = http.createServer(handler);
  server.requestTimeout = 15_000;
  server.headersTimeout = 10_000;
  server.listen(PORT, "0.0.0.0", async () => {
    try {
      if (process.env.API_READY_FILE) await fs.writeFile(process.env.API_READY_FILE, `${process.pid}\n`, { mode: 0o600 });
      console.log(JSON.stringify({ severity: "INFO", message: "API server ready", port: PORT }));
    } catch (error) {
      console.error(JSON.stringify({ severity: "ERROR", message: "API readiness marker failed", error: error?.message }));
      server.close(() => process.exit(1));
    }
  });
  void warmStaticAssetLock(staticAssets, (error) => {
    console.error(JSON.stringify({
      severity: "WARNING",
      message: "Static asset lock warm-up failed; asset requests will retry",
      code: error?.code || "asset_lock_failed",
    }));
  });
}
