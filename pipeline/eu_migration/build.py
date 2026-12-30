"""Stage and validate the European migration dataset. This worker never publishes."""

from datetime import datetime, timezone
from hashlib import sha256
import gzip
import json
import os
from pathlib import Path
from urllib.request import Request, urlopen

import compute
import sources
from common import IDENTITY, RAW, REGION, RUNS, dump, immutable_file, now, worker_identity

PACK = "eu-migration-2026-11"
LIMIT = 12 * 1024 * 1024


def fetch(name, url, work):
    """Archive the exact source bytes by their hash before anything parses them."""
    with urlopen(Request(url, headers={"User-Agent": "PublicSpendingData/1.0", "Accept": "application/json"}), timeout=120) as response:
        if response.status != 200 or response.headers.get_content_type() != "application/json":
            raise ValueError(f"Unexpected source response for {name}")
        body = response.read(LIMIT + 1)
    if not body or len(body) > LIMIT:
        raise ValueError(f"Unexpected source size for {name}")
    path = work / f"{name}.json"
    path.write_bytes(body)
    return body, {**immutable_file(path, f"{RAW}/{name}/{sha256(body).hexdigest()}.json"), "url": url, "retrieved_at": now()}


def assemble(raw):
    """A deterministic pack with one gzip member, and its lock entry."""
    packed = gzip.compress(raw, compresslevel=9, mtime=0)
    if gzip.decompress(packed) != raw:
        raise ValueError("The pack member does not unpack to the staged bytes")
    return packed, {compute.URL: {"pack": PACK, "offset": 0, "size": len(packed), "sha256": sha256(packed).hexdigest(),
                                  "encoding": "gzip", "raw_size": len(raw), "raw_sha256": sha256(raw).hexdigest()}}


def count_rows(dataset):
    places = [{"rows": dataset["eu27"], "protection_rows": dataset["eu27_protection"], "citizenship_rows": dataset["eu27_citizenship"]}, *dataset["countries"]]
    return {kind: sum(len(place[kind]) for place in places) for kind in ("rows", "protection_rows", "citizenship_rows")}


def main():
    build_id, loader_sha = worker_identity()
    work = Path("/workspace/eu-migration-staging")
    work.mkdir()
    run_uri = f"{RUNS}/{build_id}"
    receipt = {
        "dataset": "eu-migration", "cloud_build_id": build_id, "loader_git_sha": loader_sha, "service_account": IDENTITY, "region": REGION, "started_at": now(),
        "task_started_at": datetime.fromtimestamp(int(os.environ["TASK_STARTED_AT"]), timezone.utc).isoformat(), "processing_status": "running",
        "publication_status": "not_published", "destinations": [f"https://publicspendingdata.org{compute.URL}", "https://publicspendingdata.org/deep-dives/migration/"], "sources": {},
    }
    receipt_path = work / "receipt.json"
    try:
        raw = {}
        for name, url in sources.addresses().items():
            body, receipt["sources"][name] = fetch(name, url, work)
            raw[name] = json.loads(body)
            receipt["sources"][name]["source_updated"] = raw[name]["updated"]
        dataset = compute.build(raw)
        checks = compute.check(dataset)
        dataset = {**dataset, "release_id": f"eu-migration-{build_id}", "generated_at": now()}
        dataset["sources"]["retrieved_at"] = receipt["sources"]["immigration"]["retrieved_at"]
        staged = work / Path(compute.URL).name
        staged.write_bytes(dump(dataset))
        if json.loads(staged.read_bytes()) != dataset:
            raise ValueError("The staged JSON changed a value")
        body, entries = assemble(staged.read_bytes())
        pack = work / f"{sha256(body).hexdigest()}.pack"
        pack.write_bytes(body)
        index = work / "pack-index.json"
        index.write_bytes(dump({"pack": PACK, "files": entries}))
        received = {name: len(document["value"]) for name, document in raw.items()}
        union = dataset["eu27"][-1]
        receipt.update({
            "release_id": dataset["release_id"],
            "rows": {"source_values_received": sum(received.values()), "received_by_source": received, "accepted": count_rows(dataset), "rejected": 0, "deduplicated": 0},
            "coverage": {"countries": len(dataset["countries"]), "years": [sources.FIRST, sources.LAST], "protection_years": [dataset["scope"]["protection_first_year"], sources.PROTECTION_LAST],
                         "temporary_protection_month": dataset["scope"]["temporary_protection_month"], "residents_date": dataset["scope"]["residents_date"]},
            "source_control_values": {"EU27_2020 migr_imm8 2024": compute.moves(sources.Table(raw["immigration"]), sources.EU, sources.LAST)[0]},
            "normalized_control_values": {"EU27_2020 immigration 2024": union["immigration"], "EU27_2020 net 2024": union["net"]},
            "validation": checks, "staging": {name: immutable_file(path, f"{run_uri}/staging/{path.name}") for name, path in (("dataset", staged), ("pack", pack), ("pack_index", index))},
            "pack": {"name": PACK, "files": 1}, "processing_status": "succeeded", "validated_at": now(),
        })
        receipt_path.write_bytes(dump(receipt))
        print(json.dumps(immutable_file(receipt_path, f"{run_uri}/validated.json")), flush=True)
    except Exception as error:
        receipt.update({"error": f"{type(error).__name__}: {error}", "processing_status": "failed", "finished_at": now()})
        receipt_path.write_bytes(dump(receipt))
        print(json.dumps(immutable_file(receipt_path, f"{run_uri}/failed.json")), flush=True)
        raise


if __name__ == "__main__":
    main()
