import copy
from hashlib import sha256
from itertools import product
import json
import os
from pathlib import Path
import subprocess
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build  # noqa: E402
import compute  # noqa: E402
import publish  # noqa: E402
import sources  # noqa: E402

MEMBERS = [row[1] for row in sources.COUNTRIES if row[0] not in sources.OUTSIDE_EU]
OTHERS = [row[1] for row in sources.COUNTRIES if row[0] in sources.OUTSIDE_EU]

ARRIVALS = {"TOTAL": 200_000, "NAT": 40_000, "EU27_2020_FOR": 30_000, "NEU27_2020_FOR": 129_000}


def table(code, dimensions, value):
    """A JSON-stat document whose cells come from value(**dimensions); None leaves a gap."""
    names = list(dimensions)
    values = {str(position): cell for position, keys in enumerate(product(*dimensions.values())) if (cell := value(**dict(zip(names, keys)))) is not None}
    return {"class": "dataset", "label": code, "updated": "2026-11-28T23:00:00+0100", "extension": {"id": code.upper()}, "id": names,
            "size": [len(keys) for keys in dimensions.values()], "value": values, "status": {"0": "e"},
            "dimension": {name: {"category": {"index": {key: position for position, key in enumerate(keys)}}} for name, keys in dimensions.items()}}


def raw():
    years = [str(year) for year in range(sources.FIRST, sources.LAST + 1)]
    places = [sources.EU, *MEMBERS, *OTHERS]
    size = lambda geo: len(MEMBERS) if geo == sources.EU else 1
    ages = ["REACH", "COMPLET"]
    return {
        "immigration": table("migr_imm8", {"agedef": ages, "geo": places, "time": years}, lambda agedef, geo, time: 200_000 * size(geo)),
        # Austria reports only the age reached; the United Kingdom reports nothing after 2019.
        "emigration": table("migr_emi2", {"agedef": ages, "geo": places, "time": years},
                            lambda agedef, geo, time: None if (geo == "AT" and agedef == "COMPLET") or (geo == "UK" and int(time) > 2019) else 104_000 * size(geo)),
        "population": table("demo_gind", {"geo": places, "time": [*years, "2025"]}, lambda geo, time: 10_000_000 * size(geo)),
        "protection_first_instance": table("migr_asydcfsta", {"decision": list(compute.DECISIONS.values()), "geo": places, "time": ["2024", "2025"]}, lambda decision, geo, time: 10 * size(geo)),
        "protection_final": table("migr_asydcfina", {"decision": ["POS_RFG"], "geo": places, "time": ["2024", "2025"]}, lambda decision, geo, time: 5 * size(geo)),
        "arrivals_by_citizenship": table("migr_imm1ctz", {"citizen": ["TOTAL", "NAT", "EU27_2020_FOR", "NEU27_2020_FOR"], "agedef": ages, "geo": places, "time": ["2024"]},
                                         lambda citizen, agedef, geo, time: None if (geo, citizen) == ("UK", "NEU27_2020_FOR") else ARRIVALS[citizen] * size(geo)),
        "residents": table("migr_pop1ctz", {"citizen": ["TOTAL", "EU27_2020_FOR", "NEU27_2020_FOR"], "geo": places}, lambda citizen, geo: {"TOTAL": 10_000_000, "EU27_2020_FOR": 300_000, "NEU27_2020_FOR": 700_000}[citizen] * size(geo)),
        # Czechia has not reported November yet and Iceland never reports.
        "temporary_protection": table("migr_asytpsm", {"geo": places, "time": ["2026-09", "2026-10", "2026-11"]},
                                      lambda geo, time: None if geo == "IS" or (geo == "CZ" and time == "2026-11") else 1_000 * size(geo)),
    }


class ComputeTest(unittest.TestCase):
    def setUp(self):
        self.dataset = compute.build(raw())
        self.country = {country["iso3"]: country for country in self.dataset["countries"]}

    def test_flows_and_rates(self):
        row = self.country["CZE"]["rows"][-1]
        self.assertEqual((row["immigration"], row["emigration"], row["net"], row["net_per_1000"]), (200_000, 104_000, 96_000, 9.6))
        self.assertEqual(self.country["AUT"]["rows"][-1]["emigration"], 104_000)

    def test_missing_is_not_zero(self):
        row = self.country["GBR"]["rows"][-1]
        self.assertIsNone(row["emigration"])
        self.assertIsNone(row["net"])
        self.assertIsNone(self.country["ISL"]["temporary_protection"])
        self.assertEqual(self.country["GBR"]["citizenship_rows"], [])

    def test_protection_adds_both_stages(self):
        row = self.country["CZE"]["protection_rows"][-1]
        self.assertEqual((row["refugee"], row["subsidiary"], row["total"]), (15, 10, 35))

    def test_citizenship_parts_make_the_total(self):
        row = self.dataset["eu27_citizenship"][-1]
        self.assertEqual(row["unknown"], 1_000 * len(MEMBERS))
        self.assertEqual(row["own"] + row["eu"] + row["non_eu"] + row["unknown"], row["total"])

    def test_one_month_for_every_country(self):
        self.assertEqual(self.dataset["scope"]["temporary_protection_month"], "2026-10")

    def test_validation(self):
        self.assertEqual(compute.check(self.dataset)["status"], "passed")
        broken = copy.deepcopy(self.dataset)
        broken["eu27"][-1]["immigration"] += 1
        broken["countries"][0]["rows"][-1]["net"] = None
        with self.assertRaisesRegex(ValueError, "no balance.*add up"):
            compute.check(broken)

    def test_unchosen_dimension_is_refused(self):
        with self.assertRaisesRegex(ValueError, "agedef"):
            sources.Table(raw()["immigration"]).cell(geo="CZ", time=2024)


class PackTest(unittest.TestCase):
    def test_pack_and_lock(self):
        body, entries = build.assemble(json.dumps(compute.build(raw())).encode())
        publish.verify_members(body, entries)
        with self.assertRaises(ValueError):
            publish.verify_members(body + b"x", entries)
        lock = {"packs": {"other": {}}, "files": {"/data/countries/other.json": {}}}
        merged = publish.merge(lock, entries, {"sha256": sha256(body).hexdigest()})
        self.assertEqual(set(merged["files"]), {"/data/countries/other.json", compute.URL})
        with self.assertRaisesRegex(ValueError, "reviewed revision"):
            publish.merge(merged, entries, {})

    def test_worker_takes_its_project_from_the_build(self):
        ask = "import common; print(common.worker_identity()[0], common.LOCK_OBJECT)"
        good = {"PROJECT_ID": "example", "REGION": "europe-west4", "BUILD_ID": "0" * 36, "LOADER_SHA": "a" * 40,
                "SERVICE_ACCOUNT": "psd-data-builder@example.iam.gserviceaccount.com"}
        def call(**change):
            env = {"PATH": os.environ["PATH"], "PYTHONDONTWRITEBYTECODE": "1", **good, **change}
            return subprocess.run([sys.executable, "-c", ask], cwd=Path(__file__).resolve().parent, env=env, capture_output=True, text=True)
        self.assertEqual(call().stdout.split(), ["0" * 36, "gs://example-public-snapshots/static-assets/current.json"])
        for change in ({"PROJECT_ID": ""}, {"PROJECT_ID": "other"}, {"REGION": "europe-west1"}, {"SERVICE_ACCOUNT": "web@example.iam.gserviceaccount.com"}):
            self.assertIn("runs only on the dedicated", call(**change).stderr, change)

    def test_one_mode_at_a_time(self):
        command = [sys.executable, "-B", publish.__file__, "--staging-build=x", "--receipt-generation=1", "--validate-only", "--publish"]
        result = subprocess.run(command, capture_output=True, text=True)
        self.assertEqual(result.returncode, 2)
        self.assertIn("not allowed with", result.stderr)


if __name__ == "__main__":
    unittest.main()
