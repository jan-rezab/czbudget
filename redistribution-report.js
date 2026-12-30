(() => {
  "use strict";
  // Page-owned adapter: the finding, the before/after rows, the poverty ranking and social spending.
  const title = document.querySelector("[data-redistribution-title]");
  const chart = document.querySelector("[data-redistribution-chart]");
  const poverty = document.querySelector("[data-redistribution-poverty]");
  const povertyTitle = document.querySelector("[data-redistribution-poverty-title]");
  const povertyRank = document.querySelector("[data-redistribution-poverty-rank]");
  const picture = document.querySelector("[data-redistribution-picture]");
  const pictureLead = document.querySelector("[data-redistribution-picture-lead]");
  const social = document.querySelector("[data-redistribution-social]");
  const socialTitle = document.querySelector("[data-redistribution-social-title]");
  const socialLead = document.querySelector("[data-redistribution-social-lead]");
  const picker = document.querySelector("#deep-dive-country");
  if (!title || !chart || !poverty) return;

  const DATA_URL = "/data/countries/profiles/oecd-key-metrics.v2.json";
  const SOURCE_URL = "https://www.oecd.org/en/data/datasets/income-and-wealth-distribution-database.html";
  const BASE = chart.dataset.countryCodes.split(",");
  const COPY = {
    cs: {
      before: "Před daněmi a transfery", after: "Po daních a transferech", selected: "Vybraná země",
      lower: "Pokles", scale: "Giniho koeficient ukazuje, jak nerovně jsou příjmy rozděleny: 0 = všichni mají stejně, 1 = jeden člověk má vše. Transfery jsou veřejné důchody a dávky.",
      equal: "rovněji", pick: "Výběrem země se změní celá stránka.",
      sort: "Řadit podle", byCut: "Největší pokles", byAfter: "Nejrovnější po daních",
      all: "Zobrazit všech {n} zemí", fewer: "Zobrazit méně", shown: "{n} z {m} zemí",
      note: "Údaje za rok {year}, pokud u země není uveden jiný. Celá populace, příjem přepočtený na velikost domácnosti. Pokles v procentech je náš výpočet ze dvou údajů OECD; neukazuje účinek jednotlivé daně ani dávky.",
      apart: "* Pokles neporovnáváme. Mexiko a Turecko: údaj „před“ je už po zdanění. Kostarika: OECD uvádí jen příjem po daních a transferech.", notCompared: "pokles nelze porovnat", comparable: "Pokles lze porovnat", yes: "ano", no: "ne",
      equalEnd: "Všichni mají stejně", unequalEnd: "Jeden má vše",
      pictureNote: "Ilustrace, ne příjmy ze šetření: dva lidé, jejichž rozdíl se rovná průměrnému rozdílu v zemi. Průměrný příjem je v každém obrázku 100. Průměrný rozdíl je dvojnásobek Giniho koeficientu krát průměrný příjem.",
      source: "Zdroj", country: "Země", yearBefore: "Před: rok", yearAfter: "Po: rok", share: "Podíl obyvatel, %", year: "Rok",
      chartName: "Příjmová nerovnost před daněmi a transfery a po nich", povertyName: "Relativní chudoba podle zemí",
      noData: "bez údajů o nerovnosti", failed: "Data OECD se nepodařilo načíst. Zkuste stránku načíst znovu.",
    },
    en: {
      before: "Before taxes and transfers", after: "After taxes and transfers", selected: "Selected country",
      lower: "% lower", scale: "The Gini coefficient shows how unevenly income is spread: 0 = everyone has the same, 1 = one person has it all. Transfers are public pensions and benefits.",
      equal: "more equal", pick: "Select a country to change the whole page.",
      sort: "Sort by", byCut: "Largest reduction", byAfter: "Most equal after taxes",
      all: "Show all {n} countries", fewer: "Show fewer", shown: "{n} of {m} countries",
      note: "Year {year} unless another is shown beside the country. Whole population, income adjusted for household size. “% lower” is our calculation from the two OECD figures; it does not show the effect of any single tax or benefit.",
      apart: "* We do not compare the fall. Mexico and Türkiye: the “before” figure is already after tax. Costa Rica: the OECD lists only income after taxes and transfers.", notCompared: "fall not comparable", comparable: "Fall comparable", yes: "yes", no: "no",
      equalEnd: "Everyone has the same", unequalEnd: "One person has it all",
      pictureNote: "An illustration, not incomes from the survey: two people whose gap equals the average gap in the country. The average income is 100 in every picture. The average gap is twice the Gini coefficient times the average income.",
      source: "Source", country: "Country", yearBefore: "Before: year", yearAfter: "After: year", share: "Share of people, %", year: "Year",
      chartName: "Income inequality before and after taxes and transfers", povertyName: "Relative poverty by country",
      noData: "no inequality data", failed: "OECD data could not be loaded. Reload the page to try again.",
    },
  };
  const PROGRAMMES = {
    old_age_survivors: ["Stáří a pozůstalí", "Old age and survivors"], health: ["Zdravotnictví", "Health care"], incapacity: ["Invalidita a nemoc", "Disability and sickness"],
    family: ["Rodiny a děti", "Families and children"], unemployment: ["Nezaměstnanost", "Unemployment"], housing: ["Bydlení", "Housing"], other: ["Ostatní", "Other"],
  };
  const SOCX_URL = "https://www.oecd.org/en/data/datasets/social-expenditure-database-socx.html";
  // OECD metadata, December 2026: market income for these countries is recorded after tax, or not listed at all.
  const APART = new Set(["MEX", "TUR", "CRI"]);
  // English names that need an article inside a sentence.
  const ARTICLE = new Set(["USA", "GBR", "NLD"]);

  let data, everyone = [], poor = [], all = false, order = "cut";
  let code = (new URLSearchParams(location.search).get("code") || "CZE").toUpperCase();
  let lang = document.documentElement.lang === "en" ? "en" : "cs";

  const t = (key, values = {}) => COPY[lang][key].replace(/\{(\w+)\}/g, (_, name) => values[name]);
  const esc = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
  const name = c => window.PSDCountryNames?.name(c, lang) || data?.countries?.[c]?.[`name_${lang}`] || c;
  const inSentence = c => lang === "en" && ARTICLE.has(c) ? `the ${name(c)}` : name(c);
  const number = (value, digits) => value.toLocaleString(lang === "en" ? "en-GB" : "cs-CZ", {minimumFractionDigits: digits, maximumFractionDigits: digits});
  const percent = value => lang === "en" ? `${number(value, 1)}%` : `${number(value, 1)} %`;
  // The published Gini values have three decimals, so a tenth of a percent in the fall would be false precision.
  const whole = value => lang === "en" ? `${number(value, 0)}%` : `${number(value, 0)}\u00a0%`;
  // Most countries share one source year; only the exceptions are printed beside the name.
  const commonYear = years => [...years.reduce((count, year) => count.set(year, (count.get(year) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0];
  const yearTag = (years, common) => { const own = [...new Set(years)]; return own.length === 1 && own[0] === common ? "" : ` <small>${own.join(" / ")}</small>`; };

  function prepare() {
    everyone = Object.entries(data.countries).flatMap(([c, country]) => {
      const before = country.distribution?.market_gini, after = country.distribution?.disposable_gini;
      return before && after ? [{c, before, after, apart: APART.has(c), cut: (before.value - after.value) / before.value * 100}] : [];
    });
    poor = Object.entries(data.countries).flatMap(([c, country]) => {
      const rate = country.distribution?.poverty_rate;
      return rate ? [{c, rate}] : [];
    }).sort((a, b) => a.rate.value - b.rate.value);
  }

  const visible = rows => all ? rows : rows.filter(row => row.c === code || BASE.includes(row.c));

  function renderTitle() {
    const row = everyone.find(item => item.c === code);
    if (!row) {
      title.innerHTML = lang === "en"
        ? `No OECD income inequality figures for ${esc(inSentence(code))}`
        : `${esc(name(code))}: údaje OECD o příjmové nerovnosti nejsou k dispozici`;
      return;
    }
    if (row.apart) {
      title.innerHTML = lang === "en"
        ? `Income inequality in ${esc(inSentence(code))} after taxes and transfers is <em>${number(row.after.value, 3)}</em> on a scale from 0 to 1`
        : `${esc(name(code))}: příjmová nerovnost po daních a transferech je <em>${number(row.after.value, 3)}</em> na stupnici od 0 do 1`;
      return;
    }
    const direction = row.cut >= 0;
    const value = whole(Math.abs(row.cut));
    title.innerHTML = lang === "en"
      ? `Income inequality in ${esc(inSentence(code))} is <em>${value} ${direction ? "lower" : "higher"}</em> after taxes and transfers`
      : `${esc(name(code))}: příjmová nerovnost je po daních a transferech <em>o ${value} ${direction ? "nižší" : "vyšší"}</em>`;
  }

  function bindRows(host) {
    const rows = [...host.querySelectorAll("[data-country]")];
    rows.forEach((row, index) => {
      row.addEventListener("click", () => {
        if (!picker || row.dataset.country === code) return;
        picker.value = row.dataset.country;
        picker.dispatchEvent(new Event("change", {bubbles: true}));
        host.querySelector(`[data-country="${code}"]`)?.focus({preventScroll: true});
      });
      row.addEventListener("keydown", event => {
        const next = {ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: rows.length - 1}[event.key];
        if (event.key === "Escape") row.blur();
        if (next === undefined || !rows[next]) return;
        event.preventDefault();
        rows[next].focus();
      });
    });
  }

  function bindMore(host) {
    host.querySelector("[data-redistribution-all]")?.addEventListener("click", () => {
      all = !all;
      const top = host.getBoundingClientRect().top;
      render();
      scrollBy(0, host.getBoundingClientRect().top - top);
      host.querySelector("[data-redistribution-all]")?.focus({preventScroll: true});
    });
  }
  const moreButton = (shown, total) => `<p class="rd-more"><span>${t("shown", {n: shown, m: total})}. ${t("pick")}</span><button type="button" data-redistribution-all aria-expanded="${all}">${all ? t("fewer") : t("all", {n: total})}</button></p>`;

  function renderChart() {
    const rows = visible(everyone).sort((a, b) => order === "cut" ? a.apart - b.apart || b.cut - a.cut : a.after.value - b.after.value);
    // The axis covers every country, so choosing one or opening the full list never rescales it.
    const values = everyone.flatMap(row => [row.before.value, row.after.value]);
    const low = Math.floor(Math.min(...values) * 20) / 20, high = Math.ceil(Math.max(...values) * 20) / 20;
    const at = value => ((value - low) / (high - low) * 100).toFixed(2);
    const ticks = [];
    for (let tick = Math.ceil(low * 10); tick <= Math.floor(high * 10); tick += 1) ticks.push(tick / 10);
    const common = commonYear(everyone.map(row => row.after.year));
    const label = row => `${name(row.c)}. ${t("before")}: ${number(row.before.value, 3)}, ${row.before.year}. ${t("after")}: ${number(row.after.value, 3)}, ${row.after.year}. ${row.apart ? t("notCompared") : `${t("lower")}: ${whole(row.cut)}`}`;
    chart.innerHTML = `<figure class="rd-figure">
      <div class="rd-tools"><ul class="rd-legend"><li><i class="is-before"></i>${t("before")}</li><li><i class="is-after"></i>${t("after")}</li><li><i class="is-selected"></i>${t("selected")}</li></ul>
      <div class="rd-sort" role="group" aria-label="${t("sort")}"><button type="button" data-order="cut" aria-pressed="${order === "cut"}">${t("byCut")}</button><button type="button" data-order="after" aria-pressed="${order === "after"}">${t("byAfter")}</button></div></div>
      <p class="rd-scale">${t("scale")}</p>
      <div class="rd-head" aria-hidden="true"><span>← ${t("equal")}</span><span class="rd-axis">${ticks.map(tick => `<b style="left:${at(tick)}%">${number(tick, 1)}</b>`).join("")}</span><span>${t("lower")}</span></div>
      <ol class="rd-rows">${rows.map(row => {
        const left = Math.min(row.before.value, row.after.value), right = Math.max(row.before.value, row.after.value);
        const flipped = row.after.value > row.before.value;
        return `<li><button type="button" class="rd-row${row.c === code ? " is-selected" : ""}" data-country="${row.c}"${row.c === code ? ' aria-current="true"' : ""} aria-label="${esc(label(row))}">
          <span class="rd-name">${esc(name(row.c))}${yearTag([row.before.year, row.after.year], common)}</span>
          <span class="rd-track">${ticks.map(tick => `<s style="left:${at(tick)}%"></s>`).join("")}<u style="left:${at(left)}%;right:${(100 - at(right)).toFixed(2)}%"></u>
            <i class="is-before${row.apart ? " is-apart" : ""}${flipped ? " is-left" : ""}" style="left:${at(row.before.value)}%"><b>${number(row.before.value, 3)}</b></i>
            <i class="is-after${flipped ? "" : " is-left"}" style="left:${at(row.after.value)}%"><b>${number(row.after.value, 3)}</b></i></span>
          <strong>${row.apart ? "*" : whole(row.cut)}</strong></button></li>`;
      }).join("")}</ol>
      ${moreButton(rows.length, everyone.length)}
      <figcaption>${t("note", {year: common})}${rows.some(row => row.apart) ? ` ${t("apart")}` : ""} ${t("source")}: <a href="${SOURCE_URL}" target="_blank" rel="noreferrer">OECD Income Distribution Database</a>.</figcaption>
    </figure>`;
    chart.querySelectorAll("[data-order]").forEach(button => button.addEventListener("click", () => {
      order = button.dataset.order;
      renderChart();
      chart.querySelector(`[data-order="${order}"]`)?.focus({preventScroll: true});
    }));
    bindRows(chart);
    bindMore(chart);
    window.PSDChart?.register({
      el: chart.querySelector("figure"), slug: "redistribution-income-inequality-comparison", title: t("chartName"), exports: ["csv"], embeddable: false,
      columns: [{key: "country", label: t("country")}, {key: "before", label: t("before"), numeric: true}, {key: "beforeYear", label: t("yearBefore")}, {key: "after", label: t("after"), numeric: true}, {key: "afterYear", label: t("yearAfter")}, {key: "cut", label: `${t("lower")}${lang === "cs" ? ", %" : ""}`, numeric: true}, {key: "comparable", label: t("comparable")}],
      rows: () => rows.map(row => ({country: name(row.c), before: row.before.value, beforeYear: row.before.year, after: row.after.value, afterYear: row.after.year, cut: row.apart ? null : Math.round(row.cut), comparable: t(row.apart ? "no" : "yes")})),
      source: {name: "OECD", url: SOURCE_URL, definition: `${data.metrics.market_gini[`boundary_${lang}`]} ${data.metrics.disposable_gini[`boundary_${lang}`]}`},
    });
  }

  // Half the mean gap between two random people, relative to the mean, is the Gini itself: 100 ± 100 × Gini.
  function renderPicture() {
    if (!picture) return;
    const row = everyone.find(item => item.c === code);
    const gap = value => Math.round(value * 200);
    if (pictureLead) {
      const own = row && !row.apart;
      pictureLead.textContent = lang === "en"
        ? own ? `Take two people in ${inSentence(code)} at random. If the average income is 100, their incomes before taxes and transfers differ by ${gap(row.before.value)} on average. After taxes and transfers they differ by ${gap(row.after.value)}.`
          : row ? `Take two people in ${inSentence(code)} at random. If the average income is 100, their incomes after taxes and transfers differ by ${gap(row.after.value)} on average.`
          : "A higher Gini coefficient means a wider average gap between two people picked at random."
        : own ? `${name(code)}: vezměme náhodně dva lidi. Když je průměrný příjem 100, jejich příjmy se před daněmi a transfery liší v průměru o ${gap(row.before.value)}. Po daních a transferech se liší o ${gap(row.after.value)}.`
          : row ? `${name(code)}: vezměme náhodně dva lidi. Když je průměrný příjem 100, jejich příjmy se po daních a transferech liší v průměru o ${gap(row.after.value)}.`
          : "Vyšší Giniho koeficient znamená větší průměrný rozdíl mezi dvěma náhodně vybranými lidmi.";
    }
    const cards = [{value: 0, label: t("equalEnd"), kind: "end"}, ...(row ? [{value: row.after.value, label: t("after"), kind: "after"}] : []), ...(row && !row.apart ? [{value: row.before.value, label: t("before"), kind: "before"}] : []), {value: 1, label: t("unequalEnd"), kind: "end"}].sort((a, b) => a.value - b.value);
    picture.innerHTML = `<figure class="rd-figure"><ol class="rd-pairs">${cards.map(card => {
      const digits = card.kind === "end" ? 0 : 3, one = Math.round(100 + card.value * 100), two = 200 - one;
      return `<li class="is-${card.kind}"><span class="rd-pair" aria-hidden="true"><b style="height:${one / 2}%"><span>${one}</span></b><b style="height:${two / 2}%"><span>${two}</span></b></span><strong>Gini ${number(card.value, digits)}</strong><span>${card.label}</span></li>`;
    }).join("")}</ol><figcaption>${t("pictureNote")}</figcaption></figure>`;
  }

  function renderPoverty() {
    const own = poor.find(row => row.c === code), rows = visible(poor);
    if (own) {
      const lower = poor.filter(row => row.rate.value < own.rate.value).length;
      const higher = poor.filter(row => row.rate.value > own.rate.value).length;
      const others = poor.length - 1;
      if (lang === "en") {
        povertyTitle.textContent = `Relative poverty in ${inSentence(code)} is ${percent(own.rate.value)}`;
        povertyRank.textContent = `About 1 person in ${Math.round(100 / own.rate.value)}. ` + (!lower ? `The lowest share of ${poor.length} countries.` : !higher ? `The highest share of ${poor.length} countries.` : `${lower} of the ${others} other countries ${lower === 1 ? "has" : "have"} a lower share.`);
      } else {
        povertyTitle.textContent = `${name(code)}: relativní chudoba je ${percent(own.rate.value)}`;
        povertyRank.textContent = `Zhruba 1 člověk ${[4, 6, 7, 14, 16, 17].includes(Math.round(100 / own.rate.value)) ? "ze" : "z"} ${Math.round(100 / own.rate.value)}. ` + (!lower ? `Nejnižší podíl ze ${poor.length} zemí.` : !higher ? `Nejvyšší podíl ze ${poor.length} zemí.` : `Nižší podíl ${lower >= 2 && lower <= 4 ? "mají" : "má"} ${lower} z ${others} dalších zemí.`);
      }
    } else {
      povertyTitle.textContent = t("povertyName");
      povertyRank.textContent = "";
    }
    const common = commonYear(poor.map(row => row.rate.year));
    const top = Math.max(...poor.map(row => row.rate.value));
    poverty.innerHTML = `<figure class="rd-figure">
      <ol class="rd-rows">${rows.map(row => `<li><button type="button" class="rd-row rd-bar${row.c === code ? " is-selected" : ""}" data-country="${row.c}"${row.c === code ? ' aria-current="true"' : ""} aria-label="${esc(`${name(row.c)}: ${percent(row.rate.value)}, ${row.rate.year}`)}">
        <span class="rd-name">${esc(name(row.c))}${yearTag([row.rate.year], common)}</span><span class="rd-track"><u style="width:${(row.rate.value / top * 100).toFixed(2)}%"></u></span><strong>${percent(row.rate.value)}</strong></button></li>`).join("")}</ol>
      ${moreButton(rows.length, poor.length)}
      <figcaption>${lang === "en" ? `Year ${common} unless another is shown beside the country.` : `Údaje za rok ${common}, pokud u země není uveden jiný.`} ${t("source")}: <a href="${SOURCE_URL}" target="_blank" rel="noreferrer">OECD Income Distribution Database</a>.</figcaption>
    </figure>`;
    bindRows(poverty);
    bindMore(poverty);
    window.PSDChart?.register({
      el: poverty.querySelector("figure"), slug: "redistribution-relative-poverty", title: t("povertyName"), exports: ["csv"], embeddable: false,
      columns: [{key: "country", label: t("country")}, {key: "rate", label: t("share"), numeric: true}, {key: "year", label: t("year")}],
      rows: () => rows.map(row => ({country: name(row.c), rate: Number(row.rate.value.toFixed(1)), year: row.rate.year})),
      source: {name: "OECD", url: SOURCE_URL, definition: data.metrics.poverty_rate[`boundary_${lang}`]},
    });
  }

  function renderSocial() {
    if (!social) return;
    const own = data.countries[code]?.social, total = own?.total, en = lang === "en";
    const rows = Object.keys(PROGRAMMES).filter(key => own?.[key]).map(key => ({key, ...own[key]})).sort((a, b) => b.value - a.value);
    socialTitle.textContent = !total ? (en ? "Social spending by programme" : "Sociální výdaje podle programu")
      : en ? `Social spending in ${inSentence(code)} is ${percent(total.value)} of GDP` : `${name(code)}: sociální výdaje jsou ${percent(total.value)} HDP`;
    if (!rows.length) {
      socialLead.textContent = "";
      social.innerHTML = `<p class="oecd-chart-empty">${en ? "The OECD has no social spending figures for this country." : "OECD pro tuto zemi údaje o sociálních výdajích nemá."}</p>`;
      return;
    }
    const years = [...new Set(rows.map(row => row.year))].sort(), top = rows[0].value;
    const span = years.join(en ? " and " : " a ");
    socialLead.textContent = en
      ? `What the public sector spends on pensions, health care, families and other support, as a share of the economy (GDP).${total ? ` The total is for ${total.year}` : ""}${total ? years.length === 1 && years[0] === total.year ? "." : `; the split by programme is for ${span}, the latest available, so it does not add up to the total.` : ""} Higher spending does not by itself mean a larger fall in inequality.`
      : `Kolik veřejný sektor vydává na důchody, zdravotnictví, rodiny a další podporu, jako podíl na velikosti ekonomiky (HDP).${total ? ` Celkový údaj je za rok ${total.year}` : ""}${total ? years.length === 1 && years[0] === total.year ? "." : `; členění podle programů je za rok ${span}, novější není, a proto se jeho součet od celku liší.` : ""} Vyšší výdaje samy o sobě neznamenají větší pokles nerovnosti.`;
    const label = row => PROGRAMMES[row.key][en ? 1 : 0];
    social.innerHTML = `<figure class="rd-figure"><ol class="rd-rows rd-programmes">${rows.map(row => `<li class="rd-row rd-bar"><span class="rd-name">${label(row)}</span><span class="rd-track"><u style="width:${(row.value / top * 100).toFixed(2)}%"></u></span><strong>${percent(row.value)}</strong></li>`).join("")}</ol>
      <figcaption>${en ? `Share of GDP, ${span}.` : `Podíl na HDP, ${span}.`}${years.some(year => year === 2020 || year === 2021) ? en ? " 2020 and 2021 were pandemic years, so health and unemployment spending may be unusually high." : " Roky 2020 a 2021 ovlivnila pandemie, výdaje na zdravotnictví a nezaměstnanost proto mohou být neobvykle vysoké." : ""} ${t("source")}: <a href="${SOCX_URL}" target="_blank" rel="noreferrer">OECD SOCX</a>.</figcaption></figure>`;
    window.PSDChart?.register({
      el: social.querySelector("figure"), slug: "redistribution-social-spending", title: `${socialTitle.textContent}`, exports: ["csv"], embeddable: false,
      columns: [{key: "programme", label: en ? "Programme" : "Program"}, {key: "share", label: en ? "% of GDP" : "% HDP", numeric: true}, {key: "year", label: t("year")}],
      rows: () => rows.map(row => ({programme: label(row), share: Number(row.value.toFixed(1)), year: row.year})),
      source: {name: "OECD", url: SOCX_URL, definition: data.metrics.social_spending[`boundary_${lang}`]},
    });
  }

  // The shared picker offers every country in the file; say which ones this report cannot answer for.
  function markMissing() {
    if (!picker) return;
    for (const option of picker.options) {
      const wanted = everyone.some(row => row.c === option.value) ? name(option.value) : `${name(option.value)} (${t("noData")})`;
      if (option.textContent !== wanted) option.textContent = wanted;
    }
  }

  function render() {
    if (!data) return;
    renderTitle(); renderChart(); renderPicture(); renderPoverty(); renderSocial(); markMissing();
  }

  // A link to the folded spending section opens it.
  const openTarget = () => { const details = document.querySelector(`${/^#[a-z]+$/.test(location.hash) ? location.hash : "#none"} details`); if (details) details.open = true; };
  document.querySelector('.deep-topic-rail')?.addEventListener("click", event => { if (event.target.closest('a[href="#social"]')) document.querySelector("#social details").open = true; });
  addEventListener("hashchange", openTarget);
  openTarget();

  addEventListener("countryprofilechange", event => { code = event.detail.code; lang = event.detail.lang; render(); });
  addEventListener("psdlanguagechange", event => { lang = event.detail?.lang || lang; render(); });
  fetch(DATA_URL).then(response => { if (!response.ok) throw new Error(`OECD HTTP ${response.status}`); return response.json(); }).then(payload => {
    data = payload; prepare(); render();
    if (picker) new MutationObserver(markMissing).observe(picker, {childList: true});
  }).catch(error => {
    console.error("Redistribution report", error);
    chart.innerHTML = `<p class="oecd-chart-empty">${esc(t("failed"))}</p>`;
  });
})();
