/**
 * Warehouse-backed municipal line items, for every country including France.
 *
 * France proved the pattern: 35,042 communes and 10.4 million line facts served from
 * BigQuery, costing the repository nothing, while countries of a fraction the size shipped
 * as tens of thousands of committed JSON files. This is that pattern generalised, so every
 * country answers on one grain through one endpoint instead of each acquiring a bespoke
 * store — France included, addressable as ?country=FRA alongside the rest.
 *
 * Generalising did not mean flattening. France reports two classifications where the others
 * report one, and resolves its codes through published nomenclature tables. A country brings
 * its own query, dimensions and labeller where it has them, and the store carries those
 * through rather than reducing every country to the poorest common shape. A country that
 * reports one classification simply omits the field instead of carrying an invented one.
 *
 * The original /public-data/france-municipality-lines route and its store are untouched, so
 * anything already linking to them keeps working unchanged.
 *
 * Adding a country is a COUNTRIES entry, not new code.
 */
import { shareInFlight } from "./in-flight.mjs";
import {
  FRANCE_MUNICIPAL_LINES_SQL,
  MUNICIPAL_LINES_MAXIMUM_BYTES_BILLED,
  FranceLinesError,
  decodeRows,
  economicLabels,
  functionalLabels,
  metadataToken,
  parameter,
  requestJSON,
} from "./france-municipal-lines.mjs";

const DEFAULT_PROJECT = "czbudget-janrezab";
const DEFAULT_LOCATION = "EU";
const CACHE_TTL_MS = 10 * 60 * 1000;
const CACHE_SIZE = 256;

// Czech FIN 2-12 M reports two independent classifications on every fact:
// - the economic item says what was bought or received;
// - the functional paragraph says which public purpose the money served.
//
// Serving one while dropping the other is a lossy migration, and combining both without a
// dimension flag would double-count the budget. Keep them as two explicitly named views over
// the same filtered leaf facts. Labels come from the warehouse classification registry so all
// 6,254 Czech entities can use the endpoint without a per-profile JSON fan-out.
// Expand the two classifications after filtering, then join labels and aggregate once.
export const CZE_MUNICIPAL_LINES_SQL = `
  WITH facts AS (
    SELECT
      fiscal_year,
      fiscal_period,
      budget_stage,
      budget_side,
      reporting_scope,
      functional_paragraph_code,
      economic_item_code,
      amount_local,
      source_id
    FROM \`czbudget-janrezab.budget_detail.municipal_budget_line_facts\`
    WHERE fiscal_year BETWEEN @min_year AND @max_year
      AND public_entity_id = @entity_id
      AND budget_side IN ('revenue', 'expenditure')
      AND NOT is_consolidation_item
      AND NOT is_summary_row
      AND reporting_scope = 'standalone_accounting_unit'
  ),
  labels AS (
    SELECT
      classification_id,
      node_code,
      ANY_VALUE(node_name_native) AS name_native,
      ANY_VALUE(node_name_en) AS name_en,
      ANY_VALUE(node_name_cs) AS name_cs
    FROM \`czbudget-janrezab.budget_detail.budget_nodes\`
    WHERE country_code = 'CZE'
      AND classification_id IN ('CZ_RS_PARAGRAPH_2025', 'CZ_RS_ITEM_2025')
    GROUP BY 1, 2
  )
  SELECT
    classification.dimension,
    fiscal_year,
    fiscal_period,
    budget_stage,
    budget_side,
    reporting_scope,
    classification.code,
    labels.name_native,
    labels.name_en,
    labels.name_cs,
    CAST(SUM(amount_local) AS STRING) AS amount_local,
    STRING_AGG(DISTINCT source_id, ',' ORDER BY source_id) AS source_ids,
    classification.functional_code,
    classification.economic_code
  FROM facts
  CROSS JOIN UNNEST([
    STRUCT('economic' AS dimension, economic_item_code AS code, 'CZ_RS_ITEM_2025' AS classification_id, CAST(NULL AS STRING) AS functional_code, CAST(NULL AS STRING) AS economic_code),
    STRUCT('functional' AS dimension, functional_paragraph_code AS code, 'CZ_RS_PARAGRAPH_2025' AS classification_id, CAST(NULL AS STRING) AS functional_code, CAST(NULL AS STRING) AS economic_code),
    STRUCT('joint' AS dimension, economic_item_code AS code, 'CZ_RS_ITEM_2025' AS classification_id, functional_paragraph_code AS functional_code, economic_item_code AS economic_code)
  ]) AS classification
  LEFT JOIN labels
    ON labels.classification_id = classification.classification_id
    AND labels.node_code = classification.code
  WHERE classification.dimension IN ('economic', 'joint') OR classification.code IS NOT NULL
  GROUP BY 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 13, 14
  ORDER BY fiscal_year, fiscal_period, dimension, budget_side, code
`;

/**
 * One entry per warehouse-backed country. `prefix` is the entity-id namespace the warehouse
 * uses — alpha-2 by its own established convention, which is why the entity registry exists
 * to map it to the canonical alpha-3 the artifacts carry.
 */
export const COUNTRIES = {
  USA: {
    prefix: "US",
    currency: "USD",
    codePattern: /^\d{12}$/,
    codeHint: "Expected a twelve-digit Census government identifier.",
    scopes: ["standalone_accounting_unit"],
    years: [2023, 2024],
    nativeLanguage: "en",
    sourceUrl: "https://www.census.gov/programs-surveys/gov-finances.html",
    methodology:
      "U.S. Census Bureau individual-unit State and Local Government Finances records for the 39 reviewed cities above 500,000 residents. " +
      "Amounts are actual finance observations reported in thousands of dollars and scaled to dollars; Census item and imputation codes are preserved.",
  },
  CZE: {
    prefix: "CZ",
    currency: "CZK",
    codePattern: /^\d{8}$/,
    codeHint: "Expected an eight-digit Czech accounting-unit IČO.",
    scopes: ["standalone_accounting_unit"],
    years: [2025, 2025],
    sql: CZE_MUNICIPAL_LINES_SQL,
    dimensions: ["economic", "functional"],
    nativeLanguage: "cs",
    sourceUrl: "https://monitor.statnipokladna.gov.cz/datovy-katalog/",
    methodology:
      "Czech Ministry of Finance FIN 2-12 M municipal returns for December 2025. Economic items " +
      "describe the kind of receipt or expenditure; functional paragraphs describe public purpose. " +
      "Published totals and consolidation transfers are excluded from both views.",
  },
  // France reports two classifications where every other country reports one, and its codes
  // resolve through published nomenclature tables. Rather than flatten that away for the
  // sake of a uniform shape, the country brings its own query and its own labeller; the
  // store carries them through. Its original route stays exactly as it was.
  FRA: {
    prefix: "FR",
    currency: "EUR",
    codePattern: /^(?:\d{5}|2[AB]\d{3})$/,
    codeHint: "Expected a five-character French INSEE commune code.",
    scopes: ["main_budget"],
    years: [2024, 2026],
    sql: FRANCE_MUNICIPAL_LINES_SQL,
    dimensions: ["economic", "functional"],
    label: (dimension, code) => (dimension === "functional" ? functionalLabels(code) : economicLabels(code)),
    nativeLanguage: "fr",
    sourceUrl: "https://data.economie.gouv.fr/explore/dataset/balances-comptables-des-communes-en-2025/",
    methodology:
      "Amounts are official DGFiP executed-account entries. Economic accounts describe what kind of input " +
      "or asset was paid for. Functional codes describe the public purpose, only where the commune reports " +
      "that classification.",
  },
  BOL: {
    prefix: "BO",
    currency: "BOB",
    codePattern: /^\d{4}$/,
    codeHint: "Expected a four-digit Bolivian local-government code.",
    scopes: ["standalone_municipality"],
    years: [2025, 2025],
    sourceUrl: "https://abierto.economiayfinanzas.gob.bo/descargas",
    methodology:
      "Bolivian Ministry of Economy open budget data: 2025 budget and execution for all 343 active " +
      "local governments, municipal and Indigenous autonomous.",
  },
  CHL: {
    prefix: "CL",
    currency: "CLP",
    codePattern: /^\d{5}$/,
    codeHint: "Expected a five-digit Chilean SINIM municipality code.",
    scopes: ["standalone_municipality"],
    years: [2025, 2025],
    sourceUrl: "https://datos.sinim.gov.cl/evolucion_presupuestaria.php",
    methodology:
      "Chilean SINIM budget execution. The source publishes a three-level hierarchy; only leaf rows " +
      "(N3) are served as facts, so summing returns the total once rather than three times.",
  },
  COL: {
    prefix: "CO",
    currency: "COP",
    codePattern: /^\d{8,9}$/,
    codeHint: "Expected a eight or nine digit Colombian CUIPO entity code.",
    scopes: ["standalone_municipality"],
    years: [2025, 2025],
    sourceUrl: "https://www.datos.gov.co/browse?q=OVCF%20CUIPO",
    methodology:
      "Colombian CUIPO reporting: initial and definitive plans plus execution for all reporting " +
      "municipalities.",
  },
  CRI: {
    prefix: "CR",
    currency: "CRC",
    codePattern: /^[A-Z]+(?:-[A-Z]+)+$/,
    codeHint: "Expected a Costa Rican SIPP institution code, e.g. SIPP-ABANGARES.",
    scopes: ["standalone_municipality"],
    years: [2025, 2025],
    sourceUrl: "https://cgrweb.cgr.go.cr/apex/f?p=150220:2",
    methodology:
      "Costa Rican Contraloría General SIPP filings.",
  },
  ESP: {
    prefix: "ES",
    currency: "EUR",
    codePattern: /^\d{5}[A-Z]{2}\d{3}$/,
    codeHint: "Expected a ten-character Spanish CONPREL entity code, e.g. 44001AA000.",
    scopes: ["standalone_municipality"],
    years: [2025, 2026],
    sourceUrl: "https://serviciostelematicosext.hacienda.gob.es/sgfal/conprel",
    methodology:
      "Spanish CONPREL: 2026 adopted budgets and 2025 liquidations with economic accounts, plus a " +
      "cash measure served as `paid`.",
  },
  GEO: {
    prefix: "GE",
    currency: "GEL",
    codePattern: /^[A-Z]{3}-\d{3}$/,
    codeHint: "Expected a Georgian Ministry of Finance workbook code, e.g. MOF-033.",
    scopes: ["standalone_municipality"],
    years: [2025, 2026],
    sourceUrl: "https://www.mof.ge/ka/page/budget-of-autonomous-republics-and-municipalities",
    methodology:
      "Georgian Ministry of Finance workbooks: 2025 actuals and the 2026 approved plan.",
  },
  GTM: {
    prefix: "GT",
    currency: "GTQ",
    codePattern: /^\d{8}$/,
    codeHint: "Expected a eight-digit Guatemalan municipality code.",
    scopes: ["standalone_municipality"],
    years: [2025, 2025],
    sourceUrl: "https://datos.minfin.gob.gt/es/dataset/informacion-municipal",
    methodology:
      "Guatemalan Ministry of Finance municipal reporting. A small number of items are published " +
      "without a code and are keyed by their official name, flagged item_code_derived_from_name.",
  },
  ITA: {
    prefix: "IT",
    currency: "EUR",
    codePattern: /^\d{9}$/,
    codeHint: "Expected a nine-digit Italian SIOPE entity code.",
    scopes: ["standalone_municipality"],
    years: [2025, 2025],
    sourceUrl: "https://www.siope.it/Siope/",
    methodology:
      "Italian SIOPE cash receipts and payments for 2025, grouped by native titles. SIOPE is a " +
      "cash-basis source, so every row is served as `paid`.",
  },
  KOR: {
    prefix: "KR",
    currency: "KRW",
    codePattern: /^\d{7}$/,
    codeHint: "Expected a seven-digit Korean local-finance code.",
    scopes: ["standalone_municipality"],
    years: [2024, 2024],
    sourceUrl: "https://www.lofin365.go.kr/portal/LF5100000.do",
    methodology:
      "Korean LOFIN local finance reporting for 2024.",
  },
  MEX: {
    prefix: "MX",
    currency: "MXN",
    codePattern: /^\d{5}$/,
    codeHint: "Expected a five-digit INEGI municipality code.",
    scopes: ["standalone_municipality"],
    years: [2024, 2024],
    sourceUrl: "https://www.inegi.org.mx/programas/finanzas/",
    methodology:
      "Mexican INEGI state and municipal public finance statistics for 2024. The source balance is " +
      "a reporting construct, not a fiscal-performance indicator.",
  },
  PER: {
    prefix: "PE",
    currency: "PEN",
    codePattern: /^\d{6}$/,
    codeHint: "Expected a six-digit Peruvian MEF entity code.",
    scopes: ["standalone_municipality"],
    years: [2024, 2024],
    sourceUrl: "https://datosabiertos.mef.gob.pe/dataset/presupuesto",
    methodology:
      "Peruvian MEF open budget data for 2024, including a cash measure served as `paid`.",
  },
  SLV: {
    prefix: "SV",
    currency: "USD",
    codePattern: /^\d{4}$/,
    codeHint: "Expected a four-digit Salvadoran municipality code.",
    scopes: ["standalone_municipality"],
    years: [2023, 2023],
    sourceUrl: "https://www.transparenciafiscal.gob.sv/ptf/es/PTF2-Gastos.html",
    methodology:
      "Salvadoran fiscal transparency portal, 2023 municipal budgets. Reported in US dollars, the " +
      "country’s legal tender.",
  },
  JPN: {
    prefix: "JP",
    currency: "JPY",
    codePattern: /^\d{6}$/,
    codeHint: "Expected a six-digit Japanese municipality code.",
    // The e-Stat loader writes this scope, not standalone_municipality.
    scopes: ["municipal_general_budget"],
    years: [2024, 2024],
    sourceUrl: "https://www.e-stat.go.jp/stat-search/files?toukei=00200251&tstat=000001077755",
    methodology:
      "Japan's 地方財政状況調査 settlement survey for FY2024: revenue by category from 収入の状況 " +
      "and expenditure by nature from 歳出内訳及び財源内訳, both reconciled against the 歳入総額 " +
      "and 歳出総額 that 決算収支の状況 prints — exactly, for all 3,063 reporting bodies. Rows " +
      "outside the leaf set that sums to those totals are marked as summary rows.",
  },
  POL: {
    prefix: "PL",
    currency: "PLN",
    codePattern: /^\d{4,7}$/,
    codeHint: "Expected a Polish TERYT local-government code.",
    scopes: ["standalone_municipality"],
    years: [2024, 2025],
    sourceUrl: "https://www.gov.pl/web/finanse",
    methodology:
      "Polish Ministry of Finance Rb-27S and Rb-28S quarterly reports at year end, carrying the " +
      "native functional and economic classification. Poland publishes no per-municipality " +
      "headline on this site, so its headline rule is authored rather than derived: the gross " +
      "sum of each side at the actual stage, excluding financing.",
  },
  DNK: {
    prefix: "DK",
    currency: "DKK",
    codePattern: /^\d{3}$/,
    codeHint: "Expected a three-digit Danish municipality code.",
    scopes: ["standalone_municipality"],
    years: [2024, 2025],
    sourceUrl: "https://www.statbank.dk/BUDK100",
    methodology:
      "Statistics Denmark StatBank: BUDK100 adopted budgets and REGK100 final accounts at the " +
      "authorised functional and economic detail, for all 98 municipalities. Denmark is the one " +
      "country loaded from a national statistics office rather than from a ministry filing, so its " +
      "classification is the authorised account structure rather than a budget-document layout.",
  },
  BRA: {
    prefix: "BR",
    currency: "BRL",
    codePattern: /^\d{7}$/,
    codeHint: "Expected a seven-digit IBGE municipality code.",
    scopes: ["standalone_municipality"],
    years: [2024, 2025],
    sourceUrl: "https://apidatalake.tesouro.gov.br/docs/siconfi",
    methodology:
      "Amounts are official SICONFI RREO filings. Brazil runs expenditure through three execution " +
      "phases and reports all of them: committed (empenhada), actual (liquidada, the accrual measure " +
      "comparable with other countries) and paid (paga, the cash measure). They describe the same money " +
      "at different points, so do not add them together — pick the phase that answers your question. " +
      "carried_over is restos a pagar, payables carried into the next year. Rows with period FY cover " +
      "the whole year; period B6 is the sixth bimester alone, a slice of it, so those must not be summed " +
      "with FY either. The published SALDO columns are forecast minus realised — derivable from the rows " +
      "here rather than separately reported, so they are not stored.",
  },
};

export function resolveCountry(value) {
  const code = String(value || "").trim().toUpperCase();
  const country = COUNTRIES[code];
  if (!country) {
    throw new FranceLinesError(
      404,
      "country_not_warehoused",
      `No warehouse-backed municipal line detail for "${code}". Available: ${Object.keys(COUNTRIES).sort().join(", ")}.`,
    );
  }
  return { code, ...country };
}

function normaliseCode(country, value) {
  const code = String(value || "").trim().toUpperCase();
  if (!country.codePattern.test(code)) {
    throw new FranceLinesError(400, "invalid_municipality_code", country.codeHint);
  }
  return code;
}

/** Scope filter is per country: France reports main_budget, Brazil standalone_municipality. */
function sqlFor(scopes) {
  const list = scopes.map((scope) => `'${scope}'`).join(", ");
  return `
    SELECT
      fiscal_year,
      fiscal_period,
      budget_stage,
      budget_side,
      reporting_scope,
      economic_item_code AS code,
      source_budget_item_type_code AS column_label,
      CAST(SUM(amount_local) AS STRING) AS amount_local,
      STRING_AGG(DISTINCT source_id, ',' ORDER BY source_id) AS source_ids
    FROM \`czbudget-janrezab.budget_detail.municipal_budget_line_facts\`
    WHERE fiscal_year BETWEEN @min_year AND @max_year
      AND public_entity_id = @entity_id
      AND budget_side IN ('revenue', 'expenditure')
      AND NOT is_consolidation_item
      AND NOT is_summary_row
      AND reporting_scope IN (${list})
    -- fiscal_period must group, not collapse: a within-year slice (a bimester) and the
    -- full year are different facts about the same code, and adding them double-counts.
    GROUP BY 1, 2, 3, 4, 5, 6, 7
    ORDER BY fiscal_year, fiscal_period, budget_side, code
  `;
}

// Read only the published FY facts. The directory supplies the municipality
// allowlist and names. Never reconstruct a country from per-profile requests.
const comparisons = {
  POL:["PL","PLN","standalone_municipality","pl-mf-rb28s-2025q4","pl-mf-rb27s-2025q4"],
  DNK:["DK","DKK","municipal_general_budget","dk-statbank-regk100","dk-statbank-regk100"],
  SWE:["SE","SEK","standalone_municipality","se-scb-municipal-costs"],
  UKR:["UA","UAH","standalone_municipality","ua-openbudget-expenses-2025"],
};

function comparisonSQL(iso) {
  const [prefix,currency,scope,cost,income] = comparisons[iso];
  // SCB VerksKostn 887 is the published operating cost total. VerksInt
  // excludes municipal tax. Ukraine is a single civilian cell, total fund
  // only. Repeated cells are ambiguous, and are not added together.
  const cell = iso === "SWE" ? "AND economic_item_code='887'" :
    iso === "UKR" ? `AND economic_item_code='2230' AND functional_paragraph_code='0910'
      AND source_budget_item_type_code='T' AND NOT is_summary_row AND NOT is_imputed
      AND 'year_end_cumulative_quarter' IN UNNEST(quality_flags)` : "";
  return `SELECT SUBSTR(public_entity_id,4) AS code,
    CAST(SUM(IF(budget_side='expenditure',amount_local,NULL)) AS STRING) AS expenditure,
    CAST(SUM(IF(budget_side='revenue',amount_local,NULL)) AS STRING) AS revenue
  FROM \`${DEFAULT_PROJECT}.budget_detail.municipal_budget_line_facts\`
  WHERE public_entity_id BETWEEN '${prefix}:0' AND '${prefix}:${"9".repeat(10)}' AND fiscal_year=2025
    AND fiscal_period='FY' AND budget_stage='actual' AND reporting_scope='${scope}'
    AND currency_code='${currency}' AND NOT is_consolidation_item AND NOT is_financing
    AND ((source_id='${cost}' AND budget_side='expenditure')
      ${income ? `OR (source_id='${income}' AND budget_side='revenue')` : ""})
    ${cell}
  GROUP BY 1 HAVING ${income ? "COUNTIF(budget_side='expenditure')>0 AND COUNTIF(budget_side='revenue')>0" : "COUNT(*)=1"}
  ORDER BY 1`;
}

export class MunicipalLinesStore {
  constructor({
    fetchImpl = globalThis.fetch,
    tokenProvider = null,
    project = process.env.BQ_PROJECT_ID || process.env.GOOGLE_CLOUD_PROJECT || DEFAULT_PROJECT,
    location = process.env.BQ_LOCATION || DEFAULT_LOCATION,
    now = () => Date.now(),
  } = {}) {
    this.fetchImpl = fetchImpl;
    this.tokenProvider = tokenProvider || (() => metadataToken(this.fetchImpl));
    this.project = project;
    this.location = location;
    this.now = now;
    this.cache = new Map();
    this.pending = new Map();
  }

  async accounts(iso) {
    if (!Object.hasOwn(comparisons,iso)) throw new FranceLinesError(400,"invalid_country","Unknown comparison series.");
    const key = "accounts:"+iso;
    const cached = this.cache.get(key);
    if (cached?.expiresAt > this.now()) return cached.value;
    return shareInFlight(this.pending,key,async()=>{
      const rows = await this.runQuery(comparisonSQL(iso),[],true);
      const [,currency,scope,cost,income] = comparisons[iso];
      const seen = new Set();
      const entities = rows.map(r=>{
        const revenue = income && r.revenue != null ? Number(r.revenue) : null;
        const expenditure = r.expenditure != null ? Number(r.expenditure) : null;
        if (!/^\d{3,10}$/.test(r.code) || seen.has(r.code) || !Number.isFinite(expenditure) ||
            income && !Number.isFinite(revenue)) throw new FranceLinesError(502,"invalid_accounts","Invalid annual observation.");
        seen.add(r.code);
        return {code:r.code,expenditure,revenue:iso==="DNK"?Math.abs(revenue):revenue};
      });
      if (!entities.length) throw new FranceLinesError(503,"absent_accounts","Annual accounts unavailable.");
      const value = {country:iso,currency,scope,year:2025,period:"FY",stage:"actual",
        sources:[...new Set([cost,income].filter(Boolean))],entities};
      this.cache.set(key,{value,expiresAt:this.now()+CACHE_TTL_MS});
      while (this.cache.size>CACHE_SIZE) this.cache.delete(this.cache.keys().next().value);
      return value;
    });
  }

  async profile(countryCode, code) {
    const country = resolveCountry(countryCode);
    const normalised = normaliseCode(country, code);
    const key = `${country.code}:${normalised}`;

    const cached = this.cache.get(key);
    if (cached && cached.expiresAt > this.now()) {
      this.cache.delete(key);
      this.cache.set(key, cached);
      return cached.value;
    }

    return shareInFlight(this.pending, key, () => this.loadProfile(country, normalised, key));
  }

  async loadProfile(country, normalised, key) {
    const rows = await this.query(country, `${country.prefix}:${normalised}`);
    const lines = [];
    const jointLines = [];
    const sources = new Set();
    const years = new Set();

    for (const row of rows) {
      const amount = Number(row.amount_local);
      if (!Number.isFinite(amount) || !row.code) continue;
      // A country that reports more than one classification says which this row belongs to;
      // one that reports a single classification leaves the field off rather than inventing it.
      const isJoint = country.code === "CZE" && row.dimension === "joint";
      const dimension = isJoint ? "joint" : country.dimensions
        ? (country.dimensions.includes(row.dimension) ? row.dimension : country.dimensions[0])
        : null;
      const labels = country.label ? country.label(dimension, row.code) : null;
      const item = {
        year: Number(row.fiscal_year),
        // "FY" is the whole year; anything else is a slice of it (Brazil files bimesters).
        period: row.fiscal_period || "FY",
        stage: row.budget_stage,
        side: row.budget_side,
        reporting_scope: row.reporting_scope,
        ...(dimension ? { dimension } : {}),
        code: row.code,
        ...(row.nomenclature ? { nomenclature: row.nomenclature } : {}),
        ...((row.name_native || row.name_en || row.name_cs || labels) ? {
          name_native: row.name_native || labels?.[country.nativeLanguage] || labels?.en || null,
          name_en: row.name_en || labels?.en || null,
          name_cs: row.name_cs || labels?.cs || null,
        } : {}),
        // The source's own column heading, kept verbatim: it is the only label the
        // upstream filing provides, and inventing a translation would misreport it.
        ...(row.column_label ? { source_column: row.column_label } : {}),
        amount,
        amount_exact: String(row.amount_local),
        ...(isJoint ? { functional_code: row.functional_code || null, economic_code: row.economic_code || row.code } : {}),
        currency: country.currency,
        source_ids: String(row.source_ids || "").split(",").filter(Boolean),
      };
      item.source_ids.forEach((source) => sources.add(source));
      years.add(item.year);
      if (isJoint) jointLines.push(item);
      else lines.push(item);
    }

    const value = {
      schema_version: "1.0.0",
      country: country.code,
      entity_code: normalised,
      currency: country.currency,
      years: [...years].sort((a, b) => a - b),
      coverage: {
        line_count: lines.length,
        stages: [...new Set(lines.map((line) => line.stage))].sort(),
        ...(country.dimensions ? {
          dimensions: Object.fromEntries(country.dimensions.map((name) => [
            name, lines.filter((line) => line.dimension === name).length,
          ])),
        } : {}),
        note: lines.length
          ? "Official line items as filed, excluding published totals and intra-budgetary transfers."
          : "No line detail is warehoused for this municipality.",
      },
      lines,
      ...(country.code === "CZE" ? { joint_lines: jointLines, joint_methodology: "Purpose and economic item on the same reported fact; joint rows and the two marginal views overlap and must never be added." } : {}),
      sources: [...sources].sort(),
      source_url: country.sourceUrl,
      methodology: country.methodology,
    };

    this.cache.set(key, { value, expiresAt: this.now() + CACHE_TTL_MS });
    while (this.cache.size > CACHE_SIZE) this.cache.delete(this.cache.keys().next().value);
    return value;
  }

  async query(country, entityID) {
    return this.runQuery(country.sql || sqlFor(country.scopes),[
        parameter("entity_id", "STRING", entityID),
        parameter("min_year", "INT64", String(country.years[0])),
        parameter("max_year", "INT64", String(country.years[country.years.length - 1])),
      ]);
  }

  async runQuery(query,queryParameters,accounts=false) {
    const token = await this.tokenProvider();
    const body = {
      query, useLegacySql: false, location:this.location, timeoutMs:8_000, maxResults:"20000",
      maximumBytesBilled: MUNICIPAL_LINES_MAXIMUM_BYTES_BILLED,
      labels: {plane:"web", dataset:"municipal", purpose:accounts?"municipal-accounts":"municipal-lines"},
      ...(queryParameters.length ? {parameterMode:"NAMED",queryParameters} : {}),
    };
    const endpoint = `https://bigquery.googleapis.com/bigquery/v2/projects/${encodeURIComponent(this.project)}/queries`;
    let payload = await requestJSON(this.fetchImpl, endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!payload.jobComplete) {
      const job = payload.jobReference;
      if (!job?.jobId) {
        throw new FranceLinesError(504, "municipal_lines_timeout", "The detailed municipal query did not complete in time.");
      }
      payload = await requestJSON(
        this.fetchImpl,
        `${endpoint}/${encodeURIComponent(job.jobId)}?location=${encodeURIComponent(job.location || this.location)}&timeoutMs=5000&maxResults=20000`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
    }
    if (!payload.jobComplete) {
      throw new FranceLinesError(504, "municipal_lines_timeout", "The detailed municipal query did not complete in time.");
    }
    if (accounts && (payload.pageToken || Number(payload.totalRows) !== payload.rows?.length))
      throw new FranceLinesError(502,"partial_accounts","Incomplete annual accounts.");
    return decodeRows(payload);
  }
}
