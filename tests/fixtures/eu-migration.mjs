// Synthetic fixture only. These values must never be published as observations.
export const EU_MIGRATION_URL = "**/data/countries/profiles/eu-migration-2026-11.v1.json";
const COUNTRIES = "AUT at Austria,BEL be Belgium,BGR bg Bulgaria,HRV hr Croatia,CYP cy Cyprus,CZE cz Czechia,DNK dk Denmark,EST ee Estonia,FIN fi Finland,FRA fr France,DEU de Germany,GRC gr Greece,HUN hu Hungary,IRL ie Ireland,ITA it Italy,LVA lv Latvia,LTU lt Lithuania,LUX lu Luxembourg,MLT mt Malta,NLD nl Netherlands,POL pl Poland,PRT pt Portugal,ROU ro Romania,SVK sk Slovakia,SVN si Slovenia,ESP es Spain,SWE se Sweden,CHE ch Switzerland,GBR gb United Kingdom,ISL is Iceland,LIE li Liechtenstein,MNE me Montenegro,NOR no Norway".split(",");
const OUTSIDE = new Set(["CHE", "GBR", "ISL", "LIE", "MNE", "NOR"]);
const range = (from, to) => Array.from({ length:to - from + 1 }, (_, index) => from + index);

function flow(year, immigration, emigration, population, flag = null) {
  const net = immigration == null || emigration == null ? null : immigration - emigration;
  const rate = (value) => value == null ? null : Number((value / population * 1000).toFixed(3));
  return { year, immigration, emigration, net, population, immigration_per_1000:rate(immigration), emigration_per_1000:rate(emigration), net_per_1000:rate(net), flags:{ immigration:flag, emigration:null, population:null } };
}
const protection = (scale) => range(2012, 2025).map((year) => ({ year, refugee:50 * scale, refugee_flags:[], subsidiary:30 * scale, subsidiary_flags:[], humanitarian:20 * scale, humanitarian_flags:[], total:100 * scale }));
const split = (rows) => rows.filter((row) => row.year >= 2020 && row.immigration).map(({ year, immigration:total }) => {
  const own = Math.round(total * .2), eu = Math.round(total * .15), non_eu = Math.round(total * .64);
  return { year, total, own, eu, non_eu, unknown:total - own - eu - non_eu, flag:null };
});

export function fixture() {
  const countries = COUNTRIES.map((line, index) => {
    const [iso3, map_id, ...name] = line.split(" "), population = (index + 2) * 1e6;
    const rows = range(2005, 2024).map((year) => {
      // Czechia has four years with more departures and three breaks; the United Kingdom stops in 2019; Montenegro has arrivals only.
      const negative = iso3 === "CZE" && year >= 2009 && year <= 2012, ended = iso3 === "GBR" && year > 2019;
      return flow(year, ended ? null : 20_000 + index * 1_000, ended || iso3 === "MNE" ? null : negative ? 40_000 : 12_000, population, iso3 === "CZE" && [2008, 2011, 2013].includes(year) ? "b" : null);
    });
    return {
      iso3, map_id, eurostat_geo:map_id.toUpperCase(), name_en:name.join(" "), name_cs:iso3 === "CZE" ? "Česko" : name.join(" "), eu_member:!OUTSIDE.has(iso3), rows,
      protection_rows:protection(index + 1), citizenship_rows:split(rows),
      residents:["GBR", "MNE"].includes(iso3) ? null : { non_eu:700_000, eu:300_000, total:population, flag:iso3 === "POL" ? "ep" : null },
      temporary_protection:["GBR", "ISL", "MNE"].includes(iso3) ? null : { value:iso3 === "DEU" ? 1_200_000 : 10_000 + index * 100, flag:iso3 === "ESP" ? "dp" : null },
      latest_population:{ year:2025, value:population, flag:null },
    };
  });
  const eu27 = range(2013, 2024).map((year) => flow(year, year === 2022 ? 7_300_000 : 5_890_000, year === 2022 ? 2_780_000 : 3_320_000, 450_000_000, "e"));
  const source = (dataset) => ({ dataset, title:"Synthetic", updated:"2026-11-28T23:00:00+0100", url:"https://example.org/source", browser_url:`https://ec.europa.eu/eurostat/databrowser/view/${dataset}/default/table` });
  return {
    schema_version:"2.0.0", contract:"eu-migration.v1", release_id:"synthetic-20261230",
    scope:{ country_count:33, first_year:2000, last_year:2024, latest_complete_aggregate_year:2024, protection_first_year:2012, protection_last_year:2025, residents_date:"2025-01-01", temporary_protection_month:"2026-09" },
    sources:{ publisher:"Eurostat", immigration:source("migr_imm8"), emigration:source("migr_emi2"), protection_first_instance:source("migr_asydcfsta"), protection_final:source("migr_asydcfina"), metadata_url:"https://example.org/method" },
    eu27, eu27_protection:protection(3_000), eu27_citizenship:split(eu27), eu27_residents:{ non_eu:31_000_000, eu:14_000_000, total:450_000_000, flag:"ep" },
    eu27_temporary_protection:{ value:4_300_000, flag:null }, eu27_latest_population:{ year:2025, value:450_000_000, flag:null }, countries,
  };
}
