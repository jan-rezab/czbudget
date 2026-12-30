(() => {
  const datasetUrl = "../../data/cz-public-employment.v1.json?v=1.5.0";
  const lang = document.documentElement.lang === "en" ? "en" : "cs";
  const locale = lang === "en" ? "en-GB" : "cs-CZ";
  const copy = {
    cs: {
      pageTitle: "Veřejná zaměstnanost",
      title: "Téměř čtvrtina zaměstnanců v Česku pracuje pro veřejný sektor",
      squaresTitle: "100 čtverců jsou všichni zaměstnanci v Česku",
      squaresLegend: "ve veřejném sektoru, 2024",
      squaresAria: "Ze 100 čtverců je {share} vyplněných: podíl veřejného sektoru na všech zaměstnancích v roce {year}",
      heroUnit: "plných úvazků: učitelé, zdravotní sestry, policisté, vojáci, úředníci i lidé ve státních a obecních firmách",
      heroChange: "{change} od roku {from} ({pct} %)",
      heroBarsTitle: "Nejvíc míst přibylo ve školství a zdravotnictví",
      heroBarsScope: "Změna počtu plných úvazků, 2015 až 2024 · odhad podle služeb",
      heroBarsNote: "Celkový přírůstek je oficiální údaj ČSÚ. Rozdělení mezi služby je odhad podle podílu na platech; údaj za veřejné podniky je oficiální.",
      navJobs: "Kde místa přibyla",
      navSchools: "Školy",
      navHistory: "Deset let",
      navPay: "Platy",
      navEurope: "Evropa",
      navMethod: "Metodika",
      jobsTitle: "Veřejná místa podle služeb",
      jobsScope: "Plné úvazky · ≈ označuje odhad",
      jobsSplit: "Vládní instituce přidaly {government} z {total} míst ({share} %), veřejné podniky {companies}.",
      jobsNote: "ČSÚ nezveřejňuje počty míst podle služeb. Součet za vládní instituce proto dělíme podle podílu každé služby na nákladech na zaměstnance. Kde platy rostly rychleji než průměr, může odhad přírůstek nadsadit. U škol ukazuje podobný růst i počet Ministerstva školství (+65 899 včetně soukromých a církevních škol). Pro zdravotnictví takovou kontrolu nemáme.",
      regulatedTitle: "Další oficiální počet: zaměstnavatelé s platy řízenými státem, +64 633 zaměstnanců",
      regulatedScope: "Průměrný počet zaměstnanců, ne plné úvazky",
      regulatedNote: "Tabulka Ministerstva financí se sčítá přesně, ale nepokrývá celý veřejný sektor. S počty výše ji nelze sčítat ani odečítat.",
      schoolTitle: "Školy přidaly 65 899 plných úvazků",
      schoolAll: "Všichni zaměstnanci škol",
      pedagogical: "Pedagogové",
      nonpedagogical: "Ostatní zaměstnanci",
      since2015: "2015 až 2024",
      professionTitle: "Které pedagogické profese rostly, 2020 až 2024",
      professionScope: "Plné úvazky",
      schoolNote: "Počty Ministerstva školství zahrnují veřejné, soukromé i církevní školy, proto je nelze odečíst od veřejného sektoru. Školní logopedi byli samostatně vykázáni poprvé v roce 2024.",
      newlyReported: "nově",
      historyTitle: "Veřejných míst přibylo o 12 %, ve zbytku ekonomiky o 3 %",
      historyScope: "Plné úvazky, 2015 až 2024 · osa začíná na 750 tisících",
      historyAria: "Veřejný sektor a vládní instituce, plné úvazky v letech 2015 až 2024",
      historyNote: "Podíl je ze všech zaměstnanců v ekonomice, v plných úvazcích; osoby samostatně výdělečně činné v něm nejsou. * Veřejné podniky za rok 2024 jsou rozdílem dvou oficiálních součtů; ČSÚ je samostatně zveřejnil naposledy za rok 2023.",
      restOfEconomy: "Zbytek ekonomiky",
      publicShare: "Podíl veřejného sektoru",
      historyShare: "Z {all} nových míst v celé ekonomice bylo {share} % veřejných",
      historyRest: "nejsou v něm osoby samostatně výdělečně činné",
      historyPeak: "nejvíc {peak} % v roce {year}",
      publicSector: "Veřejný sektor",
      government: "Vládní instituce",
      companies: "Veřejné podniky",
      year: "Rok",
      share: "Podíl",
      payTitle: "Jedno místo ve vládních institucích stojí 68 194 Kč měsíčně",
      costTotal: "Platy a odvody celkem",
      costMonthly: "Náklad na úvazek měsíčně",
      costReal: "Totéž v cenách roku 2015",
      costContributions: "Z toho odvody zaměstnavatele",
      costVersus: "proti roku 2015",
      costOfTotal: "nákladů 2024",
      costChartTitle: "Měsíční náklad na jeden plný úvazek",
      costChartScope: "Kč, vládní instituce, 2015 až 2024 · osa začíná na 30 tisících",
      costAria: "Měsíční náklad zaměstnavatele na plný úvazek v letech 2015 až 2024, v běžných cenách a v cenách roku 2015",
      nominal: "V běžných cenách",
      real: "V cenách roku 2015",
      payNote: "Náklad zaměstnavatele zahrnuje hrubý plat a odvody zaměstnavatele, není to čistá mzda. Ceny roku 2015 očišťují částku o růst spotřebitelských cen. Po očištění byl náklad nejvyšší v roce {year}: {peak} Kč.",
      payYears: "Všechny roky v tabulce",
      payTotal: "Celkem, mld. Kč",
      salaryTitle: "Hrubý měsíční plat podle skupin",
      salaryScope: "Kč na zaměstnance, bez očištění o inflaci · zaměstnavatelé s platy řízenými státem",
      salaryNote: "Odsazené řádky jsou součástí řádku nad nimi.",
      billTitle: "Kam šlo dalších 377,9 mld. Kč na platy a odvody",
      billScope: "Mld. Kč podle služby, vládní instituce",
      billNote: "Růst nákladů spojuje více míst, vyšší platy i odvody.",
      bn: "mld. Kč",
      czk: "Kč",
      service: "Služba",
      group: "Skupina",
      profession: "Profese",
      change: "Změna",
      total: "Celkem",
      benchmarkTitle: "Lidé ve vládních institucích: Česko je s 17,8 % uprostřed Evropy",
      benchmarkScope: "% všech pracujících lidí, 2023, pokud není uveden jiný rok",
      benchmarkSelection: "Tři nejvyšší, sousedé Česka a nejnižší",
      benchmarkAll: "Všech {count} zemí",
      benchmarkShowAll: "Ukázat všech {count} zemí",
      benchmarkShowLess: "Ukázat výběr",
      benchmarkAverage: "průměr OECD",
      benchmarkSince: "od 2019",
      benchmarkWhy: "Proč méně než {public} %? OECD nepočítá veřejné podniky; bez nich by český údaj výše byl {government} %. OECD navíc počítá osoby místo plných úvazků a poměřuje je se všemi pracujícími včetně osob samostatně výdělečně činných.",
      benchmarkFlags: "* Chorvatsko: OECD uvádí pro každý rok 2019 až 2023 stejný podíl 22,78 %, i když počet zaměstnanců roste. Změnu proto neukazujeme. † Lotyšsko: většina změny připadá na jediný rok, 2023 (z 19,5 na 23,6 %). Údaj za Turecko pochází z databáze ILO.",
      methodTitle: "Metodika a zdroje",
      methodPublicTitle: "Co je veřejný sektor",
      methodPublicBody: "Všechny instituce řízené státem, kraji a obcemi: vládní instituce (sektor S.13), tedy i státní a obecní školy, veřejné nemocnice, policie a armáda, a veřejné podniky včetně centrální banky.",
      methodFteTitle: "Místa, lidé a plné úvazky",
      methodFteBody: "Hlavní čísla jsou plné úvazky zaměstnanců (FTE): dva poloviční úvazky jsou jedno místo. Podíl 24,2 % je ze všech zaměstnanců v ekonomice, bez osob samostatně výdělečně činných. Srovnání OECD počítá osoby. Tabulky Ministerstva financí uvádějí průměrný počet zaměstnanců. Tyto jednotky nikdy nesčítáme.",
      methodEstimateTitle: "Co je oficiální a co odhad",
      methodEstimateBody: "Součty za veřejný sektor, vládní instituce a veřejné podniky vycházejí z údajů ČSÚ. Rozdělení mezi služby je náš odhad: počet míst ve vládních institucích v daném roce krát podíl služby na nákladech na zaměstnance (D.1) v témže roce.",
      methodYearsTitle: "Které roky",
      methodYearsBody: "České údaje jsou za roky 2015 až 2024. ČSÚ zveřejnil 30. listopadu 2026 údaje za rok 2025; na této stránce zatím nejsou.",
      methodCzso: "Komentář ČSÚ k roku 2024 (PDF) ↗",
      entitiesTitle: "Jednotlivé organizace",
      entitiesBody: "Počet zaměstnanců máme zatím u {observed} z {registered} organizací v registru veřejných jednotek. U ostatních údaj chybí; nepočítáme je jako nulu.",
      download: "Stáhnout data (JSON) ↓",
      source: "Zdroj",
      loadError: "Data veřejné zaměstnanosti se nepodařilo načíst.",
    },
    en: {
      pageTitle: "Public employment",
      title: "Nearly one in four Czech employees works for the public sector",
      squaresTitle: "100 squares are all employees in Czechia",
      squaresLegend: "in the public sector, 2024",
      squaresAria: "{share} of 100 squares are filled: the public sector's share of all employees in {year}",
      heroUnit: "full-time jobs: teachers, nurses, police officers, soldiers, office staff and people in state and town companies",
      heroChange: "{change} since {from} ({pct} %)",
      heroBarsTitle: "Most added jobs were in schools and health care",
      heroBarsScope: "Change in full-time jobs, 2015 to 2024 · estimate by service",
      heroBarsNote: "The total increase is an official figure from the Czech Statistical Office. The split between services is estimated from their share of pay; the figure for public companies is official.",
      navJobs: "Where the jobs went",
      navSchools: "Schools",
      navHistory: "Ten years",
      navPay: "Pay",
      navEurope: "Europe",
      navMethod: "Method",
      jobsTitle: "Public jobs by service",
      jobsScope: "Full-time jobs · ≈ marks an estimate",
      jobsSplit: "Government added {government} of the {total} jobs ({share} %), public companies {companies}.",
      jobsNote: "The Czech Statistical Office does not publish jobs by service. We therefore split the government total by each service's share of staff costs. Where pay rose faster than average, the estimate can overstate the growth. For schools, the Ministry of Education's own count shows a similar rise (+65,899, including private and church schools). For health we have no such check.",
      regulatedTitle: "Another official count: employers with state-regulated pay, +64,633 employees",
      regulatedScope: "Average number of employees, not full-time jobs",
      regulatedNote: "This Ministry of Finance table adds up exactly but does not cover the whole public sector. It cannot be added to or subtracted from the counts above.",
      schoolTitle: "Schools added 65,899 full-time jobs",
      schoolAll: "All school staff",
      pedagogical: "Teaching staff",
      nonpedagogical: "Other staff",
      since2015: "2015 to 2024",
      professionTitle: "Which teaching jobs grew, 2020 to 2024",
      professionScope: "Full-time jobs",
      schoolNote: "The Ministry of Education counts public, private and church schools, so these figures cannot be subtracted from the public sector. School speech therapists were first reported separately in 2024.",
      newlyReported: "new",
      historyTitle: "Public jobs grew by 12 %, the rest of the economy by 3 %",
      historyScope: "Full-time jobs, 2015 to 2024 · axis starts at 750,000",
      historyAria: "Public sector and government, full-time jobs from 2015 to 2024",
      historyNote: "Share of all employees in the economy, counted as full-time jobs; the self-employed are not included. * Public companies in 2024 are the difference between two official totals; the Czech Statistical Office last published them separately for 2023.",
      restOfEconomy: "Rest of the economy",
      publicShare: "Public share of employees",
      historyShare: "{share} % of the {all} jobs added in the whole economy",
      historyRest: "the self-employed are not included",
      historyPeak: "highest at {peak} % in {year}",
      publicSector: "Public sector",
      government: "Government",
      companies: "Public companies",
      year: "Year",
      share: "Share",
      payTitle: "An average government job costs CZK 68,194 a month",
      costTotal: "Total pay and contributions",
      costMonthly: "Cost per full-time job, monthly",
      costReal: "The same in 2015 prices",
      costContributions: "Of which employer contributions",
      costVersus: "since 2015",
      costOfTotal: "of the 2024 total",
      costChartTitle: "Monthly cost of one full-time job",
      costChartScope: "CZK, government, 2015 to 2024 · axis starts at 30,000",
      costAria: "Monthly employer cost per full-time job from 2015 to 2024, in current prices and in 2015 prices",
      nominal: "Current prices",
      real: "2015 prices",
      payNote: "Employer cost is gross pay plus the employer's social contributions, not take-home pay. 2015 prices remove the rise in consumer prices. On that measure the cost was highest in {year}, at CZK {peak}.",
      payYears: "All years in a table",
      payTotal: "Total, CZK bn",
      salaryTitle: "Gross monthly pay by group",
      salaryScope: "CZK per employee, not adjusted for inflation · employers with state-regulated pay",
      salaryNote: "Indented rows are part of the row above them.",
      billTitle: "Where the extra CZK 377.9bn for pay and contributions went",
      billScope: "CZK bn by service, government",
      billNote: "The rise combines more jobs, higher pay and higher contributions.",
      bn: "CZK bn",
      czk: "CZK",
      service: "Service",
      group: "Group",
      profession: "Job",
      change: "Change",
      total: "Total",
      benchmarkTitle: "Government workers: Czechia is mid-table in Europe at 17.8 %",
      benchmarkScope: "% of all people in work, 2023 unless another year is shown",
      benchmarkSelection: "Highest three, Czechia's neighbours and the lowest",
      benchmarkAll: "All {count} countries",
      benchmarkShowAll: "Show all {count} countries",
      benchmarkShowLess: "Show the selection",
      benchmarkAverage: "OECD average",
      benchmarkSince: "since 2019",
      benchmarkWhy: "Why lower than {public} %? The OECD leaves out public companies; without them the Czech figure above would be {government} %. The OECD also counts people instead of full-time jobs, and compares them with everyone in work, including the self-employed.",
      benchmarkFlags: "* Croatia: the OECD gives the same share, 22.78 %, for every year from 2019 to 2023 although the number of staff rises, so we do not show a change. † Latvia: most of the change falls in a single year, 2023 (from 19.5 to 23.6 %). The figure for Türkiye comes from the ILO database.",
      methodTitle: "Method and sources",
      methodPublicTitle: "What counts as public",
      methodPublicBody: "All institutions controlled by the state, regions or municipalities: government (sector S.13), which includes state and municipal schools, public hospitals, police and the army, and public companies, including the central bank.",
      methodFteTitle: "Jobs, people and full-time jobs",
      methodFteBody: "The main figures are full-time equivalent jobs of employees (FTE): two half-time jobs make one. The 24.2 % is a share of all employees in the economy, without the self-employed. The OECD comparison counts people. Ministry of Finance tables give the average number of employees. These units are never added together.",
      methodEstimateTitle: "What is official and what is estimated",
      methodEstimateBody: "Totals for the public sector, government and public companies come from the Czech Statistical Office. The split by service is our estimate: government jobs in a given year times the service's share of staff costs (D.1) in the same year.",
      methodYearsTitle: "Years covered",
      methodYearsBody: "Czech figures cover 2015 to 2024. The Czech Statistical Office published 2025 figures on 30 November 2026; they are not on this page yet.",
      methodCzso: "Czech Statistical Office commentary on 2024 (PDF) ↗",
      entitiesTitle: "Single organisations",
      entitiesBody: "So far {observed} of the {registered} organisations in the register of public units have a headcount. The rest are missing and are not counted as zero.",
      download: "Download the data (JSON) ↓",
      source: "Source",
      loadError: "Public-employment data could not be loaded.",
    },
  }[lang];

  document.querySelectorAll("[data-emp-copy]").forEach((node) => {
    if (copy[node.dataset.empCopy]) node.textContent = copy[node.dataset.empCopy];
  });
  document.title = `${copy.pageTitle} — Public Spending Data`;
  window.psdLanguageReady?.();

  document.addEventListener("click", (event) => {
    const control = event.target.closest("[data-lang],[data-budget-lang],[data-deep-lang]");
    const nextLang = control?.dataset.lang || control?.dataset.budgetLang || control?.dataset.deepLang;
    if (!["cs", "en"].includes(nextLang) || nextLang === lang) return;
    try { localStorage.setItem("psd-lang", nextLang); } catch {}
    const next = new URL(location.href);
    next.searchParams.set("lang", nextLang);
    location.assign(`${next.pathname}${next.search}${next.hash}`);
  });

  const $ = (selector) => document.querySelector(selector);
  const fmt = (value) => new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(value);
  const dec = (value) => new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value);
  const signed = (value, format = fmt) => `${value > 0 ? "+" : value < 0 ? "−" : ""}${format(Math.abs(value))}`;
  const bn = (value) => dec(value / 1000);
  const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_, key) => values[key]);
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
  // Everyday English names where the dataset keeps the official one.
  const englishNames = { "Slovak Republic": "Slovakia", "Český statistický úřad": "Czech Statistical Office", "Ministerstvo financí ČR": "Czech Ministry of Finance", "Ministerstvo školství, mládeže a tělovýchovy": "Czech Ministry of Education", "Ministerstvo vnitra ČR": "Czech Ministry of the Interior" };
  const plainName = (value) => lang === "en" ? englishNames[value] || value : value;
  // Who works in each service, in everyday words.
  const serviceExamples = {
    education: ["učitelé a zaměstnanci škol a univerzit", "teachers and staff of schools and universities"],
    health: ["lékaři a sestry ve veřejných nemocnicích", "doctors and nurses in public hospitals"],
    social_protection: ["domovy pro seniory, správa důchodů a dávek", "care homes, pensions and benefits offices"],
    defence: ["armáda", "the army"],
    public_companies: ["státní a obecní firmy, centrální banka", "state and town companies, the central bank"],
    recreation_culture: ["muzea, divadla, knihovny, sportoviště", "museums, theatres, libraries, sports"],
    environment: ["odpady, čištění vod, ochrana přírody", "waste, sewage, nature protection"],
    housing: ["vodovody, veřejné osvětlení, územní rozvoj", "water supply, street lighting, planning"],
    general_public_services: ["ministerstva, finanční úřady, radnice", "ministries, tax offices, town halls"],
    economic_affairs: ["silnice, železniční síť, zemědělství", "roads, rail network, farming"],
    public_order: ["policisté, hasiči, soudy, věznice", "police, firefighters, courts, prisons"],
  };
  const groupExamples = {
    state_organisational: ["ministerstva, úřady, policie, armáda", "ministries, offices, police, army"],
    labour_service: ["úředníci a další civilní zaměstnanci", "officials and other civilian staff"],
    uniformed_soldiers: ["policisté, hasiči, vojáci", "police, firefighters, soldiers"],
    contributory: ["školy a další organizace placené státem", "schools and other bodies paid by the state"],
    regional_education: ["mateřské, základní a střední školy", "nursery, primary and secondary schools"],
  };
  const example = (row) => (serviceExamples[row.id] || groupExamples[row.id])?.[lang === "en" ? 1 : 0];
  const label = (row) => row[lang === "en" ? "label_en" : "label_cs"];

  function allocateByWeight(total, rows, weightKey) {
    const weightTotal = rows.reduce((sum, row) => sum + row[weightKey], 0);
    const allocated = rows.map((row) => {
      const raw = total * row[weightKey] / weightTotal;
      return { id: row.id, value: Math.floor(raw), remainder: raw - Math.floor(raw) };
    });
    const remaining = total - allocated.reduce((sum, row) => sum + row.value, 0);
    [...allocated].sort((a, b) => b.remainder - a.remainder).slice(0, remaining).forEach((row) => { row.value += 1; });
    return Object.fromEntries(allocated.map((row) => [row.id, row.value]));
  }

  // Government totals are official; only their split between services is estimated.
  function serviceRows(data) {
    const first = data.history[0];
    const latest = data.history.at(-1);
    const functions = data.compensation.change_by_function;
    const from = allocateByWeight(first.general_government_fte, functions, "compensation_2015_czk_m");
    const to = allocateByWeight(latest.general_government_fte, functions, "compensation_2024_czk_m");
    return [
      ...functions.map((row) => ({ id: row.id, name: label(row), from: from[row.id], to: to[row.id], estimate: true })),
      { id: "public_companies", name: copy.companies, from: first.public_corporations_combined_fte, to: latest.public_corporations_combined_fte },
    ].map((row) => ({ ...row, change: row.to - row.from }));
  }

  // One table for every before/after comparison: a bar for the later year, a tick for the earlier one.
  function levelTable(target, { heading, years, rows, total, format = fmt, change = (row) => signed(row.to - row.from, format) }) {
    const max = Math.max(...rows.flatMap((row) => [row.from ?? 0, row.to]));
    const mark = (row) => row.estimate ? "≈" : "";
    const line = (row, bar) => `<tr${row.id ? ` data-row-id="${esc(row.id)}"` : ""}${row.nested ? ' class="is-nested"' : ""}><th scope="row">${esc(row.name)}${row.detail ? `<small>${row.detail}</small>` : ""}</th><td class="bar" aria-hidden="true">${bar ? `<span><i style="width:${row.to / max * 100}%"></i>${row.from == null ? "" : `<b style="left:${row.from / max * 100}%"></b>`}</span>` : ""}</td><td>${row.from == null ? "—" : mark(row) + format(row.from)}</td><td>${mark(row)}${format(row.to)}</td><td class="change">${row.from == null ? copy.newlyReported : change(row)}</td></tr>`;
    $(target).innerHTML = `<table class="employment-levels"><thead><tr><th scope="col">${heading}</th><td class="bar" aria-hidden="true"><small><i></i>${years[1]}<b></b>${years[0]}</small></td><th scope="col">${years[0]}</th><th scope="col">${years[1]}</th><th scope="col">${copy.change}</th></tr></thead><tbody>${rows.map((row) => line(row, true)).join("")}</tbody>${total ? `<tfoot>${line({ ...total, name: copy.total }, false)}</tfoot>` : ""}</table>`;
  }

  function renderHero(data, services) {
    const headline = data.headline;
    const share = headline.public_sector_share_pct;
    $("#employment-hero-total").textContent = fmt(headline.public_sector_fte);
    $("#employment-hero-share").textContent = `${dec(share)} %`;
    $("#employment-hero-change").textContent = fill(copy.heroChange, { change: signed(headline.change_since_first_fte), from: data.period.from, pct: signed(headline.change_since_first_pct, dec) });
    const squares = $("#employment-squares");
    squares.setAttribute("role", "img");
    squares.setAttribute("aria-label", fill(copy.squaresAria, { share: dec(share), year: headline.year }));
    squares.innerHTML = Array.from({ length: 100 }, (_, index) => `<i style="--fill:${(Math.min(Math.max(share - index, 0), 1) * 100).toFixed(0)}%"></i>`).join("");

    const rows = [...services].sort((a, b) => b.change - a.change);
    const low = Math.min(0, ...rows.map((row) => row.change));
    const span = Math.max(...rows.map((row) => row.change)) - low;
    const zero = -low / span * 100;
    $("#employment-service-change").innerHTML = `<ul class="employment-changes" style="--zero:${zero}%">${rows.map((row, index) => {
      const width = Math.abs(row.change) / span * 100;
      return `<li class="${row.change < 0 ? "is-down" : index < 2 ? "is-lead" : ""}"><span>${esc(row.name)}<small>${example(row)}</small></span><div><i style="left:${row.change < 0 ? zero - width : zero}%;width:${width}%"></i></div><strong>${signed(row.change)}</strong></li>`;
    }).join("")}</ul>`;
  }

  function renderJobs(data, services) {
    const growth = data.growth;
    const first = data.history[0];
    const latest = data.history.at(-1);
    levelTable("#employment-reconciliation", {
      heading: copy.service, years: [first.year, latest.year],
      rows: [...services].sort((a, b) => b.to - a.to),
      total: { from: first.public_sector_fte, to: latest.public_sector_fte },
    });
    $("#employment-growth-split").textContent = fill(copy.jobsSplit, {
      government: fmt(growth.general_government_change_fte), total: fmt(growth.public_sector_change_fte),
      share: dec(growth.general_government_share_of_public_growth_pct), companies: fmt(growth.public_corporations_change_fte),
    });
    const regulated = growth.state_regulated_comparison;
    levelTable("#employment-regulated-growth", {
      heading: copy.group, years: [regulated.year_from, regulated.year_to],
      rows: regulated.components.map((row) => ({ id: row.id, detail: example(row), name: label(row), from: row.employees_2015, to: row.employees_2024 })),
      total: { from: regulated.employees_from, to: regulated.employees_to },
    });
  }

  const tile = (name, value, note) => `<article><span>${name}</span><strong>${value}</strong><small>${note}</small></article>`;

  function renderSchools(data) {
    const school = data.growth.regional_education_evidence;
    const professions = data.growth.education_profession_comparison;
    $("#employment-school-growth").innerHTML = tile(copy.schoolAll, signed(school.change_fte), `${fmt(school.total_fte_from)} → ${fmt(school.total_fte_to)}`)
      + tile(copy.pedagogical, signed(school.pedagogical_change_fte), copy.since2015)
      + tile(copy.nonpedagogical, signed(school.nonpedagogical_change_fte), copy.since2015);
    levelTable("#employment-profession-growth", {
      heading: copy.profession, years: [professions.year_from, professions.year_to], format: dec,
      rows: professions.components.map((row) => ({ id: row.id, name: label(row), from: row.fte_2020, to: row.fte_2024 })),
    });
  }

  function lineChart(target, { rows, series, min, max, ticks, aria, unit }) {
    const node = $(target);
    const width = Math.max(300, Math.round(node.clientWidth || 700));
    const narrow = width < 520;
    const height = narrow ? 270 : 380;
    const left = narrow ? 42 : 52;
    const right = 14;
    const top = 26;
    const bottom = 34;
    const x = (index) => left + index * (width - left - right) / (rows.length - 1);
    const y = (value) => top + (max - value) / (max - min) * (height - top - bottom);
    const path = (field) => rows.map((row, index) => `${index ? "L" : "M"}${x(index).toFixed(1)},${y(row[field]).toFixed(1)}`).join("");
    const grid = ticks.map((value) => `<line x1="${left}" x2="${width - right}" y1="${y(value)}" y2="${y(value)}"/><text x="${left - 7}" y="${y(value) + 4}" text-anchor="end">${fmt(value / 1000)}${lang === "en" ? "k" : " tis."}</text>`).join("");
    const years = rows.map((row, index) => narrow && index % 3 ? "" : `<text x="${x(index)}" y="${height - 10}" text-anchor="${index === rows.length - 1 ? "end" : "middle"}">${row.year}</text>`).join("");
    const lines = series.map((item) => {
      const last = rows.at(-1)[item.field];
      return `<g class="${item.tone}"><path d="${path(item.field)}"/>${rows.map((row, index) => `<circle cx="${x(index)}" cy="${y(row[item.field])}" r="4"><title>${esc(item.name)} ${row.year}: ${fmt(row[item.field])}${unit}</title></circle>`).join("")}<text x="${width - right}" y="${y(last) + (item.below ? 24 : -14)}" text-anchor="end">${esc(item.name)} ${fmt(last)}</text></g>`;
    }).join("");
    node.innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(aria)}"><g class="grid">${grid}${years}</g>${lines}</svg>`;
  }

  function renderCharts(data) {
    lineChart("#employment-history-chart", {
      rows: data.history, min: 750000, max: 1150000, ticks: [800000, 900000, 1000000, 1100000], aria: copy.historyAria, unit: "",
      series: [{ field: "public_sector_fte", name: copy.publicSector, tone: "ink" }, { field: "general_government_fte", name: copy.government, tone: "acid" }],
    });
    lineChart("#employment-cost-chart", {
      rows: data.compensation.history, min: 30000, max: 75000, ticks: [30000, 40000, 50000, 60000, 70000], aria: copy.costAria, unit: ` ${copy.czk}`,
      series: [
        { field: "average_monthly_employer_compensation_per_fte_czk", name: copy.nominal, tone: "ink" },
        { field: "average_monthly_employer_compensation_per_fte_2015_czk", name: copy.real, tone: "acid", below: true },
      ],
    });
  }

  function renderHistory(data) {
    const { history, headline } = data;
    const first = history[0];
    const latest = history.at(-1);
    const rest = (row) => row.total_economy_fte - row.public_sector_fte;
    const growth = (from, to) => signed((to / from - 1) * 100, dec);
    const added = latest.total_economy_fte - first.total_economy_fte;
    const peak = history.reduce((best, row) => row.public_sector_fte / row.total_economy_fte > best.public_sector_fte / best.total_economy_fte ? row : best);
    $("#employment-history-tiles").innerHTML = tile(copy.publicSector, `${signed(headline.change_since_first_fte)} <i>(${growth(first.public_sector_fte, latest.public_sector_fte)}\u00a0%)</i>`, fill(copy.historyShare, { share: fmt(headline.change_since_first_fte / added * 100), all: fmt(added) }))
      + tile(copy.restOfEconomy, `${signed(rest(latest) - rest(first))} <i>(${growth(rest(first), rest(latest))}\u00a0%)</i>`, copy.historyRest)
      + tile(copy.publicShare, `${dec(first.public_sector_share_pct)} → ${dec(latest.public_sector_share_pct)}\u00a0%`, fill(copy.historyPeak, { peak: dec(peak.public_sector_share_pct), year: peak.year }));
    $("#employment-history-body").innerHTML = [...history].reverse().map((row) => `<tr><th scope="row">${row.year}</th><td>${fmt(row.public_sector_fte)}</td><td>${fmt(row.general_government_fte)}</td><td>${fmt(row.public_corporations_combined_fte)}${row.public_corporations_combined_status === "derived_residual" ? "*" : ""}</td><td>${dec(row.public_sector_share_pct)}\u00a0%</td></tr>`).join("");
  }

  function renderPay(data) {
    const cost = data.compensation.headline;
    const latest = data.compensation.history.at(-1);
    const regulated = data.growth.state_regulated_comparison;
    const contributions = latest.employer_social_contributions_czk_m / latest.compensation_employees_czk_m * 100;
    const since = (value) => `${signed(value, dec)} % ${copy.costVersus}`;
    $("#employment-cost-kpis").innerHTML = tile(copy.costMonthly, `${fmt(cost.average_monthly_cost_2024_czk)} <i>${copy.czk}</i>`, since(cost.average_monthly_cost_change_pct))
      + tile(copy.costReal, `${fmt(cost.average_monthly_real_cost_2024_2015_czk)} <i>${copy.czk}</i>`, since(cost.average_monthly_real_cost_change_pct))
      + tile(copy.costTotal, `${bn(cost.compensation_2024_czk_m)} <i>${copy.bn}</i>`, since(cost.change_pct))
      + tile(copy.costContributions, `${bn(latest.employer_social_contributions_czk_m)} <i>${copy.bn}</i>`, `${dec(contributions)} % ${copy.costOfTotal}`);
    const realPeak = data.compensation.history.reduce((best, row) => row.average_monthly_employer_compensation_per_fte_2015_czk > best.average_monthly_employer_compensation_per_fte_2015_czk ? row : best);
    $("#employment-pay-note").textContent = fill(copy.payNote, { year: realPeak.year, peak: fmt(realPeak.average_monthly_employer_compensation_per_fte_2015_czk) });
    $("#employment-cost-years").innerHTML = [...data.compensation.history].reverse().map((row) => `<tr><th scope="row">${row.year}</th><td>${fmt(row.average_monthly_employer_compensation_per_fte_czk)}</td><td>${fmt(row.average_monthly_employer_compensation_per_fte_2015_czk)}</td><td>${bn(row.compensation_employees_czk_m)}</td></tr>`).join("");
    const pay = regulated.salary_comparison.map((row) => ({ id: row.id, name: label(row), from: row.gross_monthly_2015_czk, to: row.gross_monthly_2024_czk, pct: row.change_pct, detail: example(row), nested: !["state_organisational", "contributory"].includes(row.id) }));
    levelTable("#employment-salary-comparison", { heading: copy.group, years: [2015, 2024], rows: pay, change: (row) => `${signed(row.pct, dec)} %` });
    levelTable("#employment-function-growth", {
      heading: copy.service, years: [2015, 2024], format: bn,
      rows: [...data.compensation.change_by_function].sort((a, b) => b.change_czk_m - a.change_czk_m).map((row) => ({ id: row.id, name: label(row), from: row.compensation_2015_czk_m, to: row.compensation_2024_czk_m })),
      total: { from: cost.compensation_2015_czk_m, to: cost.compensation_2024_czk_m },
    });
  }

  function renderBenchmark(data) {
    const target = $("#employment-benchmark");
    const benchmark = data.international_benchmark;
    const neighbours = ["SVK", "AUT", "POL", "DEU"];
    const scaleMax = 32;
    const average = benchmark.oecd_average;
    const selected = benchmark.countries.filter((row) => row.rank <= 3 || row.rank === benchmark.country_count || row.country_code === "CZE" || neighbours.includes(row.country_code));
    const points = (value) => `${signed(Math.round(value * 10) / 10, dec)} ${lang === "en" ? "pp" : "p. b."}`;
    // Checked against the OECD 2025 edition: Croatia's share is frozen, Latvia's jumps in one year.
    const change = { HRV: "—*", LVA: `${points(benchmark.countries.find((item) => item.country_code === "LVA").change_since_2019_pp)}†` };
    const latest = data.history.at(-1);
    $("#employment-benchmark-why").textContent = fill(copy.benchmarkWhy, { public: dec(latest.public_sector_share_pct), government: dec(latest.general_government_fte / latest.total_economy_fte * 100) });
    const row = (item) => `<li class="employment-benchmark-row${item.country_code === "CZE" ? " is-czech" : ""}"><b>${item.rank}</b><span>${esc(plainName(item[lang === "en" ? "country_en" : "country_cs"]))}${item.latest_year === average.latest_year ? "" : ` (${item.latest_year})`}</span><div><i style="width:${item.latest_value_pct / scaleMax * 100}%"></i></div><strong>${dec(item.latest_value_pct)} %</strong><em>${change[item.country_code] || points(item.change_since_2019_pp)}</em></li>`;
    let expanded = false;
    const draw = () => {
      target.innerHTML = `<div class="employment-benchmark-list" style="--average:${average.latest_value_pct / scaleMax * 100}%"><div class="employment-benchmark-head"><p>${expanded ? fill(copy.benchmarkAll, { count: benchmark.country_count }) : copy.benchmarkSelection}</p><div><span>${copy.benchmarkAverage} ${dec(average.latest_value_pct)} %</span></div><em>${copy.benchmarkSince}</em></div><ul>${(expanded ? benchmark.countries : selected).map(row).join("")}</ul></div>${expanded ? `<p class="employment-note">${copy.benchmarkFlags}</p>` : ""}<button type="button" class="employment-benchmark-toggle" aria-expanded="${expanded}">${fill(expanded ? copy.benchmarkShowLess : copy.benchmarkShowAll, { count: benchmark.country_count })}</button>`;
      target.querySelector("button").addEventListener("click", () => { expanded = !expanded; draw(); target.querySelector("button").focus({ preventScroll: true }); });
    };
    draw();
  }

  function renderSources(data) {
    const byId = Object.fromEntries(data.sources.map((source) => [source.id, source]));
    const title = (source) => source[lang === "en" ? "title_en" : "title_cs"];
    document.querySelectorAll("[data-emp-sources]").forEach((node) => {
      node.innerHTML = `${copy.source}: ${node.dataset.empSources.split(" ").map((id) => byId[id]).map((source) => `<a href="${esc(source.url)}" target="_blank" rel="noopener">${esc(plainName(source.publisher))}, ${esc(title(source))} ↗</a>`).join(" · ")}`;
    });
    $("#employment-sources").innerHTML = data.sources.map((source) => `<a href="${esc(source.url)}" target="_blank" rel="noopener"><span>${esc(plainName(source.publisher))}</span><strong>${esc(title(source))} · ${esc(source.period)} ↗</strong></a>`).join("");
  }

  function render(data) {
    const services = serviceRows(data);
    renderHero(data, services);
    renderJobs(data, services);
    renderSchools(data);
    renderHistory(data);
    renderPay(data);
    renderBenchmark(data);
    $("#employment-entity-status").textContent = fill(copy.entitiesBody, { observed: fmt(data.entity_resolution.entities_with_employee_observation), registered: fmt(data.entity_resolution.registered_entities) });
    renderSources(data);
    renderCharts(data);
    let width = innerWidth;
    addEventListener("resize", () => {
      if (innerWidth === width) return;
      width = innerWidth;
      renderCharts(data);
    });
  }

  fetch(datasetUrl, { cache: "no-store" })
    .then((response) => {
      if (!response.ok) throw new Error(response.status);
      return response.json();
    })
    .then(render)
    .catch((error) => {
      console.error("public employment", error);
      $("main").insertAdjacentHTML("afterbegin", `<p class="employment-load-error">${copy.loadError}</p>`);
    });
})();
