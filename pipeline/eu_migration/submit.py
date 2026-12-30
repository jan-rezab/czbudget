"""Submit the committed loader to the data plane. Prints the build ID and returns at once."""

import argparse
import os
from pathlib import Path
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from pipeline.build_admission import assert_data_plane_idle  # noqa: E402

REGION = "europe-west4"
HERE = "pipeline/eu_migration"
CONTENT = (HERE, "scripts/publish-repo-asset-packs.py")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--task-started-at", type=int, help="Unix time of the original request (staging runs)")
    parser.add_argument("--staging-build")
    parser.add_argument("--receipt-generation")
    parser.add_argument("--publish", action="store_true", help="Change the live pointer. Needs the owner's approval.")
    args = parser.parse_args()
    project = os.environ.get("CLOUDSDK_CORE_PROJECT")
    if not project:
        raise SystemExit("Set CLOUDSDK_CORE_PROJECT to the data project")
    identity = f"projects/{project}/serviceAccounts/psd-data-builder@{project}.iam.gserviceaccount.com"
    git = lambda *command: subprocess.check_output(["git", *command], cwd=ROOT, text=True).strip()
    if git("status", "--porcelain", "--", *CONTENT):
        raise SystemExit("Commit the loader first: a build runs only committed code")
    sha = git("rev-parse", "HEAD")
    if args.staging_build:
        config = "cloudbuild.publish.yaml"
        values = {"_LOADER_SHA": sha, "_STAGING_BUILD": args.staging_build, "_RECEIPT_GENERATION": args.receipt_generation, "_PUBLISH": "publish" if args.publish else "no"}
    else:
        if args.publish or not args.task_started_at:
            raise SystemExit("A staging run needs --task-started-at; publishing needs --staging-build and --receipt-generation")
        config, values = "cloudbuild.yaml", {"_LOADER_SHA": sha, "_TASK_STARTED_AT": str(args.task_started_at)}
    assert_data_plane_idle(project, REGION)
    with tempfile.TemporaryDirectory() as folder:
        package = Path(folder) / "loader.tgz"
        subprocess.run(["git", "archive", "--format=tar.gz", f"--output={package}", sha, *CONTENT], cwd=ROOT, check=True)
        subprocess.run(["gcloud", "builds", "submit", str(package), f"--config={ROOT / HERE / config}", f"--project={project}", f"--region={REGION}",
                        f"--service-account={identity}", f"--gcs-source-staging-dir=gs://{project}-data-layers/processing-build-source",
                        "--substitutions=" + ",".join(f"{key}={value}" for key, value in values.items()), "--async", "--format=value(id)"], check=True)


if __name__ == "__main__":
    main()
