"""Cloud helpers: immutable objects and the identity of the data worker."""

import base64
from datetime import datetime, timezone
from hashlib import md5, sha256
import json
import os
import re
import subprocess

# Cloud Build passes its own project, so a run can only reach the buckets of the project it runs in.
PROJECT = os.environ.get("PROJECT_ID", "")
IDENTITY = f"psd-data-builder@{PROJECT}.iam.gserviceaccount.com"
REGION = "europe-west4"
LAYERS = f"gs://{PROJECT}-data-layers"
RAW = f"{LAYERS}/raw/eu-migration"
RUNS = f"{LAYERS}/processing-runs/eu-migration"
LOCK_OBJECT = f"gs://{PROJECT}-public-snapshots/static-assets/current.json"


def now():
    return datetime.now(timezone.utc).isoformat()


def run(*args, binary=False, timeout=300):
    result = subprocess.run(args, capture_output=True, timeout=timeout, text=not binary)
    if result.returncode:
        # Keep the tool's own message: the bare exit status does not say what failed.
        message = "".join(part if isinstance(part, str) else part.decode("utf-8", "replace") for part in (result.stdout[-600:], result.stderr[-600:]))
        print(f"{args[0]} failed: {message}", flush=True)
        raise subprocess.CalledProcessError(result.returncode, args[:4], result.stdout, result.stderr)
    return result.stdout


def dump(value):
    return (json.dumps(value, ensure_ascii=False, allow_nan=False, separators=(",", ":")) + "\n").encode()


def description(uri):
    return json.loads(run("gcloud", "storage", "objects", "describe", uri, "--format=json"))


def immutable_file(path, uri):
    """Create an object once and prove its generation-pinned bytes equal the local file."""
    body = path.read_bytes()
    try:
        meta = description(uri)
    except subprocess.CalledProcessError:
        run("gcloud", "storage", "cp", str(path), uri, "--if-generation-match=0", "--quiet")
        meta = description(uri)
    generation = str(meta["generation"])
    if not generation.isdigit() or meta.get("md5_hash") != base64.b64encode(md5(body).digest()).decode():
        raise ValueError(f"GCS generation or checksum mismatch for {uri}")
    if run("gcloud", "storage", "cat", f"{uri}#{generation}", binary=True) != body:
        raise ValueError(f"GCS readback mismatch for {uri}")
    return {"object": uri, "generation": generation, "sha256": sha256(body).hexdigest(), "bytes": len(body)}


def worker_identity():
    build_id = os.environ.get("BUILD_ID", "")
    loader_sha = os.environ.get("LOADER_SHA", "")
    if (not PROJECT or os.environ.get("REGION") != REGION
            or os.environ.get("SERVICE_ACCOUNT") != IDENTITY or not re.fullmatch(r"[a-f0-9-]{36}", build_id)
            or not re.fullmatch(r"[a-f0-9]{40}", loader_sha)):
        raise RuntimeError("EU migration data runs only on the dedicated europe-west4 data worker")
    return build_id, loader_sha
