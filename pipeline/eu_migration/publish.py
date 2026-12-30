"""Publish one validated staging run through the static-asset lock. It only validates unless --publish is given.

With --validate-only, or with no flag at all, this only reads: it verifies the staged pack against its receipt and reports
what the lock would gain. With --publish it copies the exact staged pack and replaces
static-assets/current.json by compare-and-swap on the generation it read.
"""

import argparse
import base64
from hashlib import md5, sha256
import gzip
import importlib.util
import json
from pathlib import Path
import re

from build import PACK, RUNS
from common import description, dump, immutable_file, now, run, worker_identity
from compute import URL

ROOT = Path(__file__).resolve().parents[2]


def staged(reference):
    body = run("gcloud", "storage", "cat", f"{reference['object']}#{reference['generation']}", binary=True)
    if len(body) != reference["bytes"] or sha256(body).hexdigest() != reference["sha256"]:
        raise ValueError(f"Staged object changed: {reference['object']}")
    return body


def verify_members(body, entries):
    if list(entries) != [URL]:
        raise ValueError("The pack must hold exactly the migration dataset")
    offset = 0
    for url, entry in entries.items():
        member = body[entry["offset"]:entry["offset"] + entry["size"]]
        raw = gzip.decompress(member)
        if (entry["pack"] != PACK or entry["offset"] != offset or sha256(member).hexdigest() != entry["sha256"]
                or len(raw) != entry["raw_size"] or sha256(raw).hexdigest() != entry["raw_sha256"]):
            raise ValueError(f"Pack member failed verification: {url}")
        offset += entry["size"]
    if offset != len(body):
        raise ValueError("The pack holds bytes no entry describes")


def merge(lock, entries, descriptor):
    """Add only this pack's new URLs; refuse to touch any address that is already served."""
    taken = sorted(url for url in entries if url in lock["files"])
    if taken or PACK in lock["packs"]:
        raise ValueError(f"Already published addresses need a reviewed revision: {taken[:3] or PACK}")
    return {**lock, "packs": {**lock["packs"], PACK: descriptor}, "files": {**lock["files"], **entries}}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--staging-build", required=True)
    parser.add_argument("--receipt-generation", required=True)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--validate-only", action="store_true", help="Read and report, write nothing. This is the default.")
    mode.add_argument("--publish", action="store_true")
    args = parser.parse_args()
    build_id, loader_sha = worker_identity()
    if not re.fullmatch(r"[a-f0-9-]{36}", args.staging_build) or not args.receipt_generation.isdigit():
        raise ValueError("Pin one validated receipt by build and generation")
    receipt = json.loads(run("gcloud", "storage", "cat", f"{RUNS}/{args.staging_build}/validated.json#{args.receipt_generation}", binary=True))
    if receipt["cloud_build_id"] != args.staging_build or receipt["processing_status"] != "succeeded":
        raise ValueError("The pinned receipt is not a validated run")
    body, entries = staged(receipt["staging"]["pack"]), json.loads(staged(receipt["staging"]["pack_index"]))["files"]
    verify_members(body, entries)
    spec = importlib.util.spec_from_file_location("asset_publisher", ROOT / "scripts/publish-repo-asset-packs.py")
    publisher = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(publisher)
    before = str(description(publisher.LOCK_OBJECT)["generation"])
    lock = json.loads(run("gcloud", "storage", "cat", f"{publisher.LOCK_OBJECT}#{before}", binary=True))
    if lock["version"] != 1 or lock["bucket"] != publisher.BUCKET:
        raise ValueError("Unexpected public static-asset lock")
    digest = sha256(body).hexdigest()
    descriptor = {"key": f"static-assets/v1/{digest}.pack", "file": f"{digest}.pack", "size": len(body),
                  "md5": base64.b64encode(md5(body).digest()).decode(), "sha256": digest}
    candidate = merge(lock, entries, descriptor)
    outcome = {"dataset": receipt["dataset"], "cloud_build_id": build_id, "loader_git_sha": loader_sha, "staging_build": args.staging_build,
               "staging_receipt_generation": args.receipt_generation, "pack_sha256": digest, "new_addresses": len(entries),
               "pointer_before": before, "publication_status": "not_published", "checked_at": now()}
    if args.publish:
        work = Path("/workspace/eu-migration-publication")
        work.mkdir()
        (work / descriptor["file"]).write_bytes(body)
        outcome["pointer_after"] = publisher.publish(candidate, {PACK: descriptor}, work, before)
        outcome.update({"publication_status": "published", "release_id": candidate["release_id"], "finished_at": now()})
        path = work / "completed.json"
        path.write_bytes(dump(outcome))
        immutable_file(path, f"{RUNS}/{args.staging_build}/completed.json")
    print(json.dumps(outcome), flush=True)


if __name__ == "__main__":
    main()
