"""Turn the Eurostat tables into the one dataset the migration report reads. Pure functions only."""

from decimal import Decimal, ROUND_HALF_UP

import sources
from sources import COUNTRIES, EU, FIRST, LAST, Table

URL = "/data/countries/profiles/eu-migration-2026-11.v1.json"
CONTRACT = "eu-migration.v1"
DECISIONS = {"refugee": "POS_RFG", "subsidiary": "POS_SPROT", "humanitarian": "POS_HUM"}
CITIZENSHIP = {"own": "NAT", "eu": "EU27_2020_FOR", "non_eu": "NEU27_2020_FOR", "unknown": "UNK"}


def rate(value, population):
    if value is None or not population:
        return None
    return float((Decimal(value) * 1000 / Decimal(population)).quantize(Decimal("0.001"), ROUND_HALF_UP))


def moves(table, geo, year, **more):
    """Age in completed years where a country reports it, age reached during the year otherwise."""
    completed = table.cell(geo=geo, time=year, agedef="COMPLET", **more)
    return completed if completed[0] is not None else table.cell(geo=geo, time=year, agedef="REACH", **more)


def flow_rows(tables, geo):
    rows = []
    for year in range(FIRST, LAST + 1):
        arrivals, arrivals_flag = moves(tables["immigration"], geo, year)
        departures, departures_flag = moves(tables["emigration"], geo, year)
        population, population_flag = tables["population"].cell(geo=geo, time=year)
        if arrivals is None and departures is None and population is None:
            continue
        net = None if arrivals is None or departures is None else arrivals - departures
        rows.append({
            "year": year, "immigration": arrivals, "emigration": departures, "net": net, "population": population,
            "immigration_per_1000": rate(arrivals, population), "emigration_per_1000": rate(departures, population), "net_per_1000": rate(net, population),
            "flags": {"immigration": arrivals_flag, "emigration": departures_flag, "population": population_flag},
        })
    return rows


def protection_rows(tables, geo):
    rows = []
    for year in range(sources.PROTECTION_FIRST, sources.PROTECTION_LAST + 1):
        row = {"year": year}
        for kind, decision in DECISIONS.items():
            cells = [tables[name].cell(geo=geo, time=year, decision=decision) for name in ("protection_first_instance", "protection_final")]
            known = [cell for cell in cells if cell[0] is not None]
            row[kind] = sum(cell[0] for cell in known) if known else None
            row[f"{kind}_flags"] = sorted({cell[1] for cell in known if cell[1]})
        available = [row[kind] for kind in DECISIONS if row[kind] is not None]
        if available:
            rows.append({**row, "total": sum(available)})
    return rows


def citizenship_rows(tables, geo):
    """Only years with all three main groups: a partial split would look like a full one."""
    table, rows = tables["arrivals_by_citizenship"], []
    for year in range(sources.CITIZENSHIP_FIRST, LAST + 1):
        total = moves(table, geo, year, citizen="TOTAL")
        parts = {name: moves(table, geo, year, citizen=code) for name, code in CITIZENSHIP.items()}
        if total[0] is None or any(parts[name][0] is None for name in ("own", "eu", "non_eu")):
            continue
        known = sum(parts[name][0] for name in ("own", "eu", "non_eu"))
        # What Eurostat leaves unassigned, its own "unknown" group included, so the parts always make the total.
        rows.append({"year": year, "total": total[0], **{name: parts[name][0] for name in ("own", "eu", "non_eu")}, "unknown": total[0] - known, "flag": total[1]})
    return rows


def residents(tables, geo):
    cell = lambda citizen: tables["residents"].cell(geo=geo, time=sources.RESIDENTS, citizen=citizen)
    (total, flag), (inside, inside_flag), (outside, _) = cell("TOTAL"), cell("EU27_2020_FOR"), cell("NEU27_2020_FOR")
    return None if None in (total, inside, outside) else {"non_eu": outside, "eu": inside, "total": total, "flag": inside_flag or flag}


def temporary_month(table):
    """The last month that every reporting country and the EU total have, so all figures share one day."""
    places = [geo for geo in table.keys("geo") if any(table.cell(geo=geo, time=month)[0] is not None for month in table.keys("time"))]
    complete = [month for month in table.keys("time") if all(table.cell(geo=geo, time=month)[0] is not None for geo in places)]
    if EU not in places or not complete:
        raise ValueError("No month has temporary protection for every reporting country")
    return complete[-1]


def build(raw):
    tables = {name: Table(raw[name]) for name in sources.TABLES}
    month = temporary_month(tables["temporary_protection"])

    def place(geo):
        population, flag = tables["population"].cell(geo=geo, time=LAST + 1)
        stock, stock_flag = tables["temporary_protection"].cell(geo=geo, time=month)
        return {
            "rows": flow_rows(tables, geo), "protection_rows": protection_rows(tables, geo), "citizenship_rows": citizenship_rows(tables, geo),
            "residents": residents(tables, geo), "temporary_protection": None if stock is None else {"value": stock, "flag": stock_flag},
            "latest_population": None if population is None else {"year": LAST + 1, "value": population, "flag": flag},
        }

    union = place(EU)
    countries = [{"iso3": iso3, "eurostat_geo": geo, "map_id": shape, "name_cs": czech, "name_en": english, "eu_member": iso3 not in sources.OUTSIDE_EU, **place(geo)}
                 for iso3, geo, shape, czech, english in COUNTRIES]
    return {
        "schema_version": "2.0.0", "contract": CONTRACT,
        "scope": {
            "membership": EU, "country_coverage": "EU-27 plus Iceland, Liechtenstein, Montenegro, Norway, Switzerland and the United Kingdom",
            "country_count": len(countries), "first_year": FIRST, "last_year": LAST,
            "latest_complete_aggregate_year": max(row["year"] for row in union["rows"] if row["net"] is not None),
            "protection_first_year": union["protection_rows"][0]["year"], "protection_last_year": union["protection_rows"][-1]["year"],
            "residents_date": f"{sources.RESIDENTS}-01-01", "temporary_protection_month": month,
        },
        "flag_legend": {"b": "break in time series", "d": "definition differs", "e": "estimated", "i": "see metadata", "p": "provisional"},
        "sources": {
            "publisher": "Eurostat",
            **{name: {"dataset": sources.TABLES[name][0], "title": table.label, "updated": table.updated, "url": sources.addresses()[name],
                      "browser_url": sources.BROWSER.format(sources.TABLES[name][0])} for name, table in tables.items()},
            "metadata_url": sources.METADATA, "protection_metadata_url": sources.PROTECTION_METADATA,
        },
        "eu27": union["rows"], "eu27_protection": union["protection_rows"],
        "eu27_citizenship": union["citizenship_rows"], "eu27_residents": union["residents"],
        "eu27_temporary_protection": union["temporary_protection"], "eu27_latest_population": union["latest_population"],
        "countries": countries,
    }


def check(dataset):
    """Stop a release that is thinner than the report needs or that breaks an identity."""
    wrong = []

    def expect(condition, message):
        if not condition:
            wrong.append(message)

    countries, union = dataset["countries"], {row["year"]: row for row in dataset["eu27"]}
    members = [country for country in countries if country["eu_member"]]
    at = lambda country, year: next((row for row in country["rows"] if row["year"] == year), {})
    expect(len(countries) == 33 and len(members) == 27, "country list")
    expect(dataset["scope"]["latest_complete_aggregate_year"] == LAST, "the EU balance does not reach the last year")
    expect(dataset["scope"]["protection_last_year"] == sources.PROTECTION_LAST, "protection does not reach its last year")
    expect(all(at(country, LAST).get("net") is not None for country in members), "a member state has no balance in the last year")
    expect(all(country["protection_rows"] for country in countries), "a country has no protection rows")
    expect(sum(country["temporary_protection"] is not None for country in countries) >= 30, "temporary protection coverage")
    expect(sum(country["residents"] is not None for country in countries) >= 31, "residents coverage")
    for metric in ("immigration", "emigration"):
        total = sum(at(country, LAST)[metric] or 0 for country in members)
        expect(total == union[LAST][metric], f"members add up to {total}, not to the EU {metric} of {union[LAST][metric]}")
    stock = sum(country["temporary_protection"]["value"] for country in members if country["temporary_protection"])
    expect(abs(stock - dataset["eu27_temporary_protection"]["value"]) <= 5 * len(members), "temporary protection does not add up to the EU total")
    for rows, name in ((dataset["eu27_citizenship"], "EU"), *((country["citizenship_rows"], country["iso3"]) for country in countries)):
        for row in rows:
            expect(row["own"] + row["eu"] + row["non_eu"] + row["unknown"] == row["total"] and row["unknown"] >= -5, f"citizenship split of {name} {row['year']}")
    split = {row["year"]: row for row in dataset["eu27_citizenship"]}
    expect(split.get(LAST, {}).get("total") == union[LAST]["immigration"], "arrivals by citizenship are from another edition")
    # The Czech and English page title states this one figure before any script runs.
    expect(round(union[LAST]["net"] / 1e6, 1) == 2.6, "the page title says 2.6 million")
    if wrong:
        raise ValueError("; ".join(wrong))
    return {"countries": len(countries), "members_with_balance": len(members), "eu_balance": union[LAST]["net"], "status": "passed"}
