# European migration

Builds `/data/countries/profiles/eu-migration-2026-11.v1.json`, the one dataset behind `/deep-dives/migration/`. Everything comes from Eurostat.

| Table | Series | Years |
|---|---|---|
| `migr_imm8`, `migr_emi2` | arrivals and departures | 2000–2024 |
| `demo_gind` | average population | 2000–2025 |
| `migr_imm1ctz` | arrivals by citizenship | 2013–2024 |
| `migr_asydcfsta`, `migr_asydcfina` | positive protection decisions, first instance and after appeal | 2008–2025 |
| `migr_pop1ctz` | residents by citizenship | 1 January 2025 |
| `migr_asytpsm` | temporary protection for people who fled Ukraine | last month every country reports |

## Rules worth knowing

- **Missing is null, never zero.** The balance exists only where both arrivals and departures do.
- **One edition.** Countries and the EU total come from the same response. The run stops if the member states do not add up to the EU total.
- **Citizenship split.** `unknown` is the total minus the three known groups, so the parts always make the total.
- **Temporary protection** uses one month for all countries: the last one that every reporting country and the EU total have.
- **The next edition needs a new address.** The publisher refuses an address that is already served. Change `compute.URL` and `build.PACK`, and check the 2.6 million in `compute.check` against the page title.
- Arrivals for 2025 are due in March 2027. Then raise `sources.LAST`.

## Run

```sh
PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s pipeline/eu_migration -v
python3 pipeline/eu_migration/submit.py --task-started-at <unix time of the request>
```

Set `CLOUDSDK_CORE_ACCOUNT` to the project's account and `CLOUDSDK_CORE_PROJECT` to the data project first. `cloudbuild.yaml` runs in `europe-west4` as `psd-data-builder` and stops at staged and validated: raw responses go to `raw/eu-migration/`, outputs and `validated.json` to `processing-runs/eu-migration/<build-id>/`.

Publishing is a separate build. It is a dry run unless `--publish` is given, which needs the owner's approval:

```sh
python3 pipeline/eu_migration/submit.py --staging-build <id> --receipt-generation <generation> [--publish]
```

It copies the exact staged pack, refuses an address that is already served, and swaps `static-assets/current.json` only if its generation has not moved.
