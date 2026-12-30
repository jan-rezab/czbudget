"""The Eurostat tables behind the migration report, and how a response is read."""

from urllib.parse import urlencode

API = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data"
BROWSER = "https://ec.europa.eu/eurostat/databrowser/view/{}/default/table"
FIRST, LAST = 2000, 2024                        # arrivals, departures and the balance
PROTECTION_FIRST, PROTECTION_LAST = 2008, 2025
CITIZENSHIP_FIRST = 2013                        # first year with an EU total by citizenship
RESIDENTS = 2025                                # population by citizenship on 1 January
TEMPORARY_FROM = "2026-07"                      # months offered to the "last complete month" rule

TOTALS = {"freq": "A", "age": "TOTAL", "sex": "T"}
TABLES = {
    "immigration": ("migr_imm8", {**TOTALS, "unit": "NR", "sinceTimePeriod": FIRST, "untilTimePeriod": LAST}),
    "emigration": ("migr_emi2", {**TOTALS, "unit": "NR", "sinceTimePeriod": FIRST, "untilTimePeriod": LAST}),
    "population": ("demo_gind", {"freq": "A", "indic_de": "AVG", "sinceTimePeriod": FIRST, "untilTimePeriod": LAST + 1}),
    "protection_first_instance": ("migr_asydcfsta", {**TOTALS, "unit": "PER", "citizen": "TOTAL", "sinceTimePeriod": PROTECTION_FIRST, "untilTimePeriod": PROTECTION_LAST}),
    "protection_final": ("migr_asydcfina", {**TOTALS, "unit": "PER", "citizen": "TOTAL", "sinceTimePeriod": PROTECTION_FIRST, "untilTimePeriod": PROTECTION_LAST}),
    "arrivals_by_citizenship": ("migr_imm1ctz", {**TOTALS, "unit": "NR", "sinceTimePeriod": CITIZENSHIP_FIRST, "untilTimePeriod": LAST,
                                                 "citizen": ["TOTAL", "NAT", "EU27_2020_FOR", "NEU27_2020_FOR", "UNK"]}),
    "residents": ("migr_pop1ctz", {**TOTALS, "unit": "NR", "sinceTimePeriod": RESIDENTS, "untilTimePeriod": RESIDENTS,
                                   "citizen": ["TOTAL", "EU27_2020_FOR", "NEU27_2020_FOR"]}),
    "temporary_protection": ("migr_asytpsm", {**TOTALS, "freq": "M", "unit": "PER", "citizen": "TOTAL", "sinceTimePeriod": TEMPORARY_FROM}),
}
METADATA = "https://ec.europa.eu/eurostat/cache/metadata/en/migr_immi_esms.htm"
PROTECTION_METADATA = "https://ec.europa.eu/eurostat/cache/metadata/en/migr_asydec_esms.htm"

# ISO code, Eurostat code, map shape, Czech and English name.
COUNTRIES = [line.split("|") for line in """AUT|AT|at|Rakousko|Austria
BEL|BE|be|Belgie|Belgium
BGR|BG|bg|Bulharsko|Bulgaria
HRV|HR|hr|Chorvatsko|Croatia
CYP|CY|cy|Kypr|Cyprus
CZE|CZ|cz|Česko|Czechia
DNK|DK|dk|Dánsko|Denmark
EST|EE|ee|Estonsko|Estonia
FIN|FI|fi|Finsko|Finland
FRA|FR|fr|Francie|France
DEU|DE|de|Německo|Germany
GRC|EL|gr|Řecko|Greece
HUN|HU|hu|Maďarsko|Hungary
IRL|IE|ie|Irsko|Ireland
ITA|IT|it|Itálie|Italy
LVA|LV|lv|Lotyšsko|Latvia
LTU|LT|lt|Litva|Lithuania
LUX|LU|lu|Lucembursko|Luxembourg
MLT|MT|mt|Malta|Malta
NLD|NL|nl|Nizozemsko|Netherlands
POL|PL|pl|Polsko|Poland
PRT|PT|pt|Portugalsko|Portugal
ROU|RO|ro|Rumunsko|Romania
SVK|SK|sk|Slovensko|Slovakia
SVN|SI|si|Slovinsko|Slovenia
ESP|ES|es|Španělsko|Spain
SWE|SE|se|Švédsko|Sweden
CHE|CH|ch|Švýcarsko|Switzerland
GBR|UK|gb|Spojené království|United Kingdom
ISL|IS|is|Island|Iceland
LIE|LI|li|Lichtenštejnsko|Liechtenstein
MNE|ME|me|Černá Hora|Montenegro
NOR|NO|no|Norsko|Norway""".splitlines()]
OUTSIDE_EU = {"CHE", "GBR", "ISL", "LIE", "MNE", "NOR"}
EU = "EU27_2020"


def addresses():
    """Countries and the EU total are asked for in one request, so both come from one edition."""
    places = [EU, *(row[1] for row in COUNTRIES)]
    return {name: f"{API}/{table}?{urlencode({'lang': 'en', **query, 'geo': places}, doseq=True)}" for name, (table, query) in TABLES.items()}


class Table:
    """Read single cells of a JSON-stat response. A missing cell is None, never zero."""

    def __init__(self, document):
        if document.get("class") != "dataset" or document["extension"]["id"].lower() not in {table for table, _ in TABLES.values()}:
            raise ValueError("Not a Eurostat dataset this loader knows")
        self.document, self.label, self.updated = document, document["label"], document["updated"]
        self.size = dict(zip(document["id"], document["size"], strict=True))
        self.index = {}
        for name in document["id"]:
            index = document["dimension"][name]["category"]["index"]
            self.index[name] = index if isinstance(index, dict) else {key: position for position, key in enumerate(index)}

    def keys(self, name):
        return sorted(self.index[name], key=self.index[name].get)

    def cell(self, **wanted):
        position = 0
        for name, size in self.size.items():
            index = self.index[name]
            if name not in wanted and len(index) != 1:
                raise ValueError(f"{name} has {len(index)} values and none was chosen")
            key = str(wanted.get(name, next(iter(index))))
            if key not in index:
                return None, None
            position = position * size + index[key]
        value = self.document["value"].get(str(position))
        return value, (self.document.get("status") or {}).get(str(position))
