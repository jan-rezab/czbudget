(function (root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.MunicipalBudgetViews = api;
}(typeof globalThis === "object" ? globalThis : this, function () {
  "use strict";

  // Pure models behind the budget skyline, the peer comparison and the money-management
  // strips. Nothing here fetches or renders. Missing values stay null: a peer that does
  // not report a service is left out of that service's distribution, never counted as 0.
  const finite = value => typeof value === "number" && Number.isFinite(value);

  // The 26 statutory cities named in Act 128/2000 Coll. § 4, keyed by IČO. Praha (00064581)
  // is the capital and compares with this set; it is never a member of it.
  const STATUTORY_CITIES = Object.freeze([
    "44992785", "00845451", "00075370", "00262978", "00299308", "00244732", "00268810", "00081531", "00274046",
    "00283924", "00297488", "00234516", "00266094", "00300535", "00296643", "00297534", "00286010", "00266621",
    "00261238", "00254657", "00261891", "00262340", "00238295", "00288659", "00301825", "00297313",
  ]);
  const CAPITAL = "00064581";

  // The largest 1-2-5 step that gives the tallest tower at least `minBlocks` blocks (at most ~55).
  function blockUnit(maxValue, minBlocks = 22) {
    if (!finite(maxValue) || maxValue <= 0) return null;
    let exponent = Math.floor(Math.log10(maxValue));
    for (; exponent > -6; exponent--) {
      for (const step of [5, 2, 1]) {
        const unit = step * 10 ** exponent;
        if (maxValue / unit >= minBlocks) return unit;
      }
    }
    return null;
  }

  // One tower: whole blocks, the last one cut to the remainder. `filled` is the spent
  // share of each block (1 solid, 0 hollow). Overspending beyond the plan stays solid.
  function towerCells(planned, spent, unit) {
    if (!finite(unit) || unit <= 0) return [];
    const top = Math.max(finite(planned) ? planned : 0, finite(spent) ? spent : 0) / unit;
    const solid = finite(spent) ? Math.max(0, spent) / unit : 0;
    const cells = [];
    for (let i = 0; i < Math.ceil(top - 1e-9); i++) {
      const width = Math.min(1, top - i);
      if (width < 0.02) continue;
      cells.push({ width, filled: Math.max(0, Math.min(solid - i, width)) / width });
    }
    return cells;
  }

  // Approved, revised and actual totals per service group for one year. `groups` is
  // PrahaBudgetMath.serviceGroups(rows, year, stage).
  function serviceStages(rows, year, serviceGroups) {
    const byStage = Object.fromEntries(["approved", "adjusted", "actual"].map(stage => [stage, serviceGroups(rows, year, stage)]));
    const ids = [...new Set(Object.values(byStage).flatMap(groups => groups.map(group => group.id)))];
    return ids.map(id => {
      const pick = stage => byStage[stage].find(group => group.id === id);
      const base = pick("actual") || pick("adjusted") || pick("approved");
      return { id, en: base.en, cs: base.cs, approved: pick("approved")?.amount ?? null, revised: pick("adjusted")?.amount ?? null, actual: pick("actual")?.amount ?? null, lines: (pick("actual") || base).rows.length };
    }).sort((a, b) => (b.actual ?? b.revised ?? 0) - (a.actual ?? a.revised ?? 0));
  }

  // Peer set. Praha and the statutory cities compare with the statutory cities; every other
  // municipality with the `count` nearest by population (log distance) outside that set.
  function selectPeers(subject, directory, count = 25) {
    const ico = String(subject.ico);
    if (ico === CAPITAL || STATUTORY_CITIES.includes(ico)) return { rule: "statutory", icos: STATUTORY_CITIES.filter(item => item !== ico) };
    const population = subject.population;
    if (!finite(population) || population <= 0) return { rule: "size", icos: [] };
    const excluded = new Set([...STATUTORY_CITIES, CAPITAL, ico]);
    const candidates = (directory || []).filter(row => row && /^\d{8}$/.test(row.i) && !excluded.has(row.i) && finite(row.p) && row.p > 0);
    candidates.sort((a, b) => Math.abs(Math.log(a.p / population)) - Math.abs(Math.log(b.p / population)) || a.i.localeCompare(b.i));
    return { rule: "size", icos: candidates.slice(0, count).map(row => row.i) };
  }

  // Actual spending per service group from a published entity record.
  function entityServices(entity, serviceFor) {
    const breakdown = entity?.budget_breakdown, actual = breakdown?.stages?.actual;
    if (!actual || !Array.isArray(actual.purpose_expenditure)) return null;
    const groups = {};
    for (const [code, amount] of actual.purpose_expenditure) {
      if (!finite(amount)) continue;
      const id = serviceFor(code).id;
      groups[id] = (groups[id] ?? 0) + amount;
    }
    const population = entity.population?.value;
    return {
      ico: entity.national_id, name: entity.short_name || entity.name, path: entity.seo?.path || null, type: entity.entity_type,
      year: breakdown.fiscal_year, total: finite(actual.purpose_expenditure_total_czk) ? actual.purpose_expenditure_total_czk : null,
      population: finite(population) && population > 0 ? population : null, groups, ratios: entity.ratios || {},
    };
  }

  // Linear interpolation at rank (n - 1) × p, zero-based, as in MUNICIPAL_SPENDING_BENCHMARK.md.
  function quantile(sorted, p) {
    if (!sorted.length) return null;
    const rank = (sorted.length - 1) * p, low = Math.floor(rank), high = Math.ceil(rank);
    return sorted[low] + (sorted[high] - sorted[low]) * (rank - low);
  }
  function distribution(subjectValue, peerValues) {
    const values = peerValues.filter(item => finite(item.value)).sort((a, b) => a.value - b.value);
    const sorted = values.map(item => item.value);
    const median = quantile(sorted, 0.5);
    return {
      subject: finite(subjectValue) ? subjectValue : null, values, n: values.length,
      q1: quantile(sorted, 0.25), median, q3: quantile(sorted, 0.75), min: values[0] || null, max: values.at(-1) || null,
      rank: finite(subjectValue) ? 1 + values.filter(item => item.value > subjectValue).length : null,
    };
  }

  // Per-resident spending per service as a multiple of the peer median.
  function serviceBenchmark(subject, peers, groupIds) {
    const perResident = (place, id) => place.population && finite(place.groups[id]) ? place.groups[id] / place.population : null;
    return groupIds.map(id => {
      const dist = distribution(perResident(subject, id), peers.map(peer => ({ ico: peer.ico, name: peer.name, value: perResident(peer, id) })));
      return { id, ...dist, multiple: finite(dist.subject) && finite(dist.median) && dist.median > 0 ? dist.subject / dist.median : null };
    }).sort((a, b) => (b.multiple ?? -1) - (a.multiple ?? -1));
  }

  // Share of total spending per service, for the spending-mix towers.
  function serviceShares(place, groupIds) {
    return Object.fromEntries(groupIds.map(id => [id, finite(place.total) && place.total > 0 && finite(place.groups[id]) ? place.groups[id] / place.total * 100 : null]));
  }

  function ratioBenchmark(subject, peers, key) {
    return { key, ...distribution(subject.ratios?.[key], peers.map(peer => ({ ico: peer.ico, name: peer.name, value: peer.ratios?.[key] }))) };
  }

  // A capital's reviewed spending split by service, in EUR per resident. Withheld when less
  // than 80% of the split maps to the shared categories; a category the city does not map
  // stays null, never 0.
  const SERVICE_KEYS = ["functional_transport", "functional_education_sport", "functional_health_social", "functional_culture_tourism", "functional_safety", "functional_infrastructure", "functional_community_development", "functional_economy", "functional_internal_administration", "functional_treasury"];
  function serviceSplit(split) {
    if (!split || !["reviewed", "dataset_components"].includes(split.status)) return null;
    const mapped = split.coverage?.mapped_share_pct;
    if (!finite(mapped) || mapped < 80 || (split.quality_flags || []).includes("low_mapped_coverage")) return null;
    const perResident = Object.fromEntries(SERVICE_KEYS.map(key => [key, finite(split.crosswalk?.[key]?.eur_per_resident) ? split.crosswalk[key].eur_per_resident : null]));
    return { perResident, mappedShare: mapped, headlineShare: finite(split.share_of_headline_pct) ? split.share_of_headline_pct : null, classification: split.classification_type || null, period: split.period || null, documentUrl: split.document_url || null };
  }

  // Capitals with a population matched to their own budget perimeter, per resident, in EUR.
  function capitalComparison(dataset, subjectId = "prague-cz") {
    const cities = Array.isArray(dataset?.cities) ? dataset.cities : [];
    const subject = cities.find(city => city.city_id === subjectId);
    const subjectPopulation = subject?.benchmarks?.core_municipality_population?.value;
    if (!finite(subjectPopulation)) return null;
    const low = subjectPopulation / 2, high = subjectPopulation * 2;
    const rows = cities.map(city => {
      const matched = city.benchmarks?.core_municipality_population, eurostat = city.benchmarks?.population, eur = city.budget?.eur_amount;
      // A budget that covers only the city tier (district budgets separate) is not comparable
      // per resident with a consolidated city budget, even when its population is matched.
      const cityTier = (matched?.quality_flags || []).includes("budget_covers_city_tier_only_lower_tier_budgets_separate");
      const population = !cityTier && finite(matched?.value) && matched.value > 0 ? matched.value : null;
      const bandPopulation = population ?? (finite(eurostat?.value) ? eurostat.value : null);
      return {
        id: city.city_id, name: city.city, country: city.country, period: city.period, status: city.status, scope: city.scope,
        eur: finite(eur) ? eur : null, population, populationYear: population ? matched.reference_year : null,
        eurostatPopulation: finite(eurostat?.value) ? eurostat.value : null, eurostatYear: eurostat?.reference_year ?? null,
        perResident: population && finite(eur) && eur > 0 ? eur / population : null,
        inBand: finite(bandPopulation) && bandPopulation >= low && bandPopulation <= high, subject: city.city_id === subjectId,
        source: city.landing_page_url || city.download_url || null,
        pendingReason: population ? null : cityTier ? "city_tier" : "population",
        services: serviceSplit(city.service_split),
      };
    });
    const comparable = rows.filter(row => finite(row.perResident)).sort((a, b) => a.population - b.population);
    const withServices = comparable.filter(row => row.services && (row.inBand || row.subject));
    return { low, high, subjectPopulation, comparable, withServices, inBand: comparable.filter(row => row.inBand), pending: rows.filter(row => row.inBand && !finite(row.perResident)).sort((a, b) => (a.eurostatPopulation ?? 0) - (b.eurostatPopulation ?? 0)), fx: dataset.methodology?.fx || null };
  }

  return { STATUTORY_CITIES, CAPITAL, SERVICE_KEYS, serviceSplit, blockUnit, towerCells, serviceStages, selectPeers, entityServices, quantile, distribution, serviceBenchmark, serviceShares, ratioBenchmark, capitalComparison };
}));
