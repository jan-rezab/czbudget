// Synthetic API responses shared by browser tests and the local accessibility check.
const catalog = { data: { countries: [{ code: "CZE", name: "Czechia", latest_annual_period: "2025", latest_monthly_period: "202506" }] } };
const profile = { data: {
  country: "CZE", currency: "USD", valuation: { imports: "CIF", exports: "FOB" },
  totals: [
    { period:"2024",period_start:"2024-01-01",year:2024,month:52,frequency:"A",flow:"import",value_usd:100 },
    { period:"2024",period_start:"2024-01-01",year:2024,month:52,frequency:"A",flow:"export",value_usd:120 },
    { period:"2025",period_start:"2025-01-01",year:2025,month:52,frequency:"A",flow:"import",value_usd:150 },
    { period:"2025",period_start:"2025-01-01",year:2025,month:52,frequency:"A",flow:"export",value_usd:125 },
    { period:"202505",period_start:"2025-05-01",year:2025,month:5,frequency:"M",flow:"import",value_usd:12 },
    { period:"202505",period_start:"2025-05-01",year:2025,month:5,frequency:"M",flow:"export",value_usd:14 },
    { period:"202506",period_start:"2025-06-01",year:2025,month:6,frequency:"M",flow:"import",value_usd:15 },
    { period:"202506",period_start:"2025-06-01",year:2025,month:6,frequency:"M",flow:"export",value_usd:13 },
  ],
  partners: [
    {year:2025,flow:"export",code:"DEU",name:"Germany",value_usd:50},
    {year:2025,flow:"import",code:"DEU",name:"Germany",value_usd:60},
    {year:2025,flow:"export",code:"USA",name:"United States",value_usd:38},
    {year:2025,flow:"import",code:"USA",name:"United States",value_usd:18},
    {year:2025,flow:"export",code:"FRA",name:"France",value_usd:22},
    {year:2025,flow:"import",code:"CHN",name:"China",value_usd:44},
    {year:2025,flow:"import",code:"POL",name:"Poland",value_usd:28},
  ],
  products: [
    {year:2025,flow:"export",code:"87",name:"Vehicles",value_usd:40},
    {year:2025,flow:"import",code:"87",name:"Vehicles",value_usd:30},
    {year:2025,flow:"export",code:"84",name:"Machinery",value_usd:34},
    {year:2025,flow:"import",code:"84",name:"Machinery",value_usd:48},
    {year:2025,flow:"export",code:"85",name:"Electrical equipment",value_usd:22},
    {year:2025,flow:"import",code:"85",name:"Electrical equipment",value_usd:37},
    {year:2025,flow:"export",code:"27",name:"Mineral fuels",value_usd:8},
    {year:2025,flow:"import",code:"27",name:"Mineral fuels",value_usd:31},
    {year:2025,flow:"export",code:"30",name:"Pharmaceutical products",value_usd:18},
    {year:2025,flow:"import",code:"30",name:"Pharmaceutical products",value_usd:12},
    {year:2025,flow:"export",code:"93",name:"Arms and ammunition",value_usd:0.001},
    {year:2025,flow:"import",code:"93",name:"Arms and ammunition",value_usd:0.001},
  ],
  source: { retrieved_at:"2026-08-31T00:00:00Z" },
} };
const productPartners = { data: { country:"CZE", product_code:"87", year:2025, partners:[
  {year:2025,flow:"export",code:"DEU",name:"Germany",value_usd:20},
  {year:2025,flow:"import",code:"CHN",name:"China",value_usd:18},
] } };
const services = { data: {
  country: "CZE", latest_year: 2024, available_years: [2023, 2024],
  totals: [
    {year:2023,flow:"export",value_usd:100.25,source_value_usd:"100.25"},
    {year:2023,flow:"import",value_usd:90.5,source_value_usd:"90.5"},
    {year:2024,flow:"export",value_usd:125.125,source_value_usd:"125.125"},
    {year:2024,flow:"import",value_usd:110.75,source_value_usd:"110.75"},
  ],
  categories: [{year:2024,flow:"export",code:"S2",name:"Transport services and other very long classification descriptions",value_usd:40}],
  partners: [{year:2024,flow:"export",code:"DEU",name:"Germany",value_usd:32}],
} };

export { catalog, profile, productPartners, services };
