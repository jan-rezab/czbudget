(() => {
  const main = document.querySelector(".country-page main");
  const kpis = document.querySelector("#country-kpis");
  const rail = document.querySelector(".country-context-rail");
  if (!main || !kpis || !rail) return;

  const copy = {
    cs: {
      label: "Národní dashboard",
      chapters: [
        ["Hranice", "Co se smí sčítat"], ["Rozpočet", "Příjmy, výdaje a vývoj"],
        ["Kam peníze jdou", "Účel, kapitola a překlad"], ["Stát jako vlastník", "Subjekty a dostupné účty"],
        ["Zdraví", "Výdaje, tok a poskytovatelé"], ["Demografie", "Sociální tlak do roku 2045"],
        ["Doprava a pravidla", "Výkon a národní specifika"], ["Metodika", "Pokrytí a primární zdroje"],
      ],
      top: "Přehled",
    },
    en: {
      label: "National dashboard",
      chapters: [
        ["Boundaries", "What can be added"], ["Budget", "Revenue, spending and trend"],
        ["Where money goes", "Purpose, department and translation"], ["The state as owner", "Entities and available accounts"],
        ["Health", "Spending, flows and providers"], ["Demography", "Social pressure to 2045"],
        ["Transport and rules", "Performance and national specifics"], ["Methodology", "Coverage and primary sources"],
      ],
      top: "Overview",
    },
  };
  const chapters = [
    {anchor:"scope", ids:["scope"]},
    {anchor:"trend", ids:["trend", "cash-in", "tax-detail", "oecd-benchmark", "macro", "recovery"]},
    {anchor:"spending", ids:["spending", "budget-map"]},
    {anchor:"public-entities", ids:["public-entities"]},
    {anchor:"healthcare", ids:["healthcare", "healthcare-system", "provider-network", "hospital-benchmark"]},
    {anchor:"social-system", ids:["social-system", "demography"]},
    {anchor:"transportation", ids:["transportation", "specifics"]},
    {anchor:"data-parity", ids:["data-parity", "sources"]},
  ];
  const nationalBudgets = {POL:"poland",DEU:"germany",GBR:"united-kingdom",FRA:"france",USA:"united-states",CHE:"switzerland",SWE:"sweden",DNK:"denmark",FIN:"finland",ESP:"spain",NLD:"netherlands",GRC:"greece"};

  let index = document.querySelector("#country-dashboard-index");
  if (!index) {
    index = document.createElement("section");
    index.id = "country-dashboard-index";
    index.className = "country-dashboard-index";
    kpis.after(index);
  }

  for (const [chapterIndex, chapter] of chapters.entries()) {
    chapter.ids.forEach((id, itemIndex) => {
      const section = document.getElementById(id);
      if (!section) return;
      section.dataset.dashboardChapter = String(chapterIndex + 1).padStart(2, "0");
      section.dataset.dashboardItem = String(itemIndex + 1);
      if (itemIndex === 0) section.classList.add("dashboard-chapter-start");
      main.append(section);
    });
  }

  const model = window.PSDCountryProfile;
  const state = {
    lang: document.documentElement.lang === "en" ? "en" : "cs", code: window.PSDCountryRoutes.codeFromLocation(),
    parity: null, failed: false, sovereign: null, data: null,
  };

  // A country with only part of the modules loaded gets a short profile: a plain note on
  // what we have, then only the sections that hold data.
  function renderBasic(view) {
    index.className = "country-dashboard-index country-basic-index";
    index.innerHTML = model.noteHTML(view, state.sovereign, state.code, state.lang);
    index.querySelector("[data-country-retry]")?.addEventListener("click", () => location.reload());
    const shown = [...main.children].filter(section => !section.hidden && (section.id !== "oecd-benchmark" || ["true", "failed"].includes(section.dataset.hasData)));
    rail.style.display = view.kind === "none" ? "none" : "";
    rail.innerHTML = model.railHTML(view, shown.map(section => section.id), state.lang);
  }

  function applyView(view) {
    document.body.classList.toggle("country-profile-basic", view.kind !== "full");
    document.body.classList.toggle("country-profile-none", view.kind === "none");
    for (const section of main.querySelectorAll(":scope > section")) section.toggleAttribute("data-profile-hidden", view.hidden.includes(section.id));
  }

  // Which of the modules marked loaded really hold values for this country. The payloads are
  // the ones the sections below fetch anyway, so the browser cache answers most of these.
  const payloads = new Map();
  const load = url => {
    if (!payloads.has(url)) payloads.set(url, fetch(url).then(response => { if (!response.ok) throw new Error(`${url} HTTP ${response.status}`); return response.json(); }));
    return payloads.get(url);
  };
  const parityEntry = () => state.parity?.countries.find(country => country.country_code === state.code) || null;
  function inspectModules() {
    const parity = parityEntry(), code = state.code;
    state.data = null;
    if (!parity || parity.profile_tier === "full") return;
    model.inspect(parity, load).then(data => { if (state.code !== code) return; state.data = data; renderChrome(); });
  }

  function renderChrome() {
    const {lang, code} = state, t = copy[lang];
    if (document.body.classList.contains("country-not-found")) { index.hidden = true; rail.innerHTML = ""; rail.style.display = "none"; return; }
    // A shell already rendered as a basic profile stays as it is until both datasets answer.
    if (document.body.dataset.profileCode === code && !(state.sovereign && ((state.parity && state.data) || state.failed))) return;
    if (state.parity || state.failed) {
      const view = model.layout({parity: parityEntry(), sovereign: state.sovereign, failed: state.failed, data: state.data || {}});
      delete document.body.dataset.profileCode;
      applyView(view);
      if (view.kind !== "full") { renderBasic(view); return; }
    }
    index.className = "country-dashboard-index"; rail.style.display = "";
    const budgetLink = nationalBudgets[code] ? `<a class="country-national-budget-link" href="/national-budgets/${nationalBudgets[code]}?lang=${lang}">${lang === "en" ? "Open national budget dashboard" : "Otevřít národní rozpočtový dashboard"} →</a>` : "";
    index.innerHTML = `<header><span>${t.label}</span>${budgetLink}</header><div>${chapters.map((chapter, i) => `<a href="#${chapter.anchor}"><b>${String(i + 1).padStart(2, "0")}</b><span><strong>${t.chapters[i][0]}</strong><small>${t.chapters[i][1]}</small></span></a>`).join("")}</div>`;
    rail.innerHTML = `<a href="#top">${t.top}</a>${chapters.map((chapter, i) => `<a href="#${chapter.anchor}">${String(i + 1).padStart(2, "0")} · ${t.chapters[i][0]}</a>`).join("")}`;
    chapters.forEach((chapter, i) => {
      const first = document.getElementById(chapter.anchor);
      if (first) first.dataset.dashboardLabel = `${String(i + 1).padStart(2, "0")} / ${t.chapters[i][0]}`;
    });
  }

  renderChrome();
  addEventListener("countryprofilechange", event => {
    const changed = event.detail.code !== state.code;
    Object.assign(state, {lang: event.detail.lang === "en" ? "en" : "cs", code: event.detail.code, sovereign: event.detail.availability || null});
    if (changed) inspectModules();
    renderChrome();
  });
  addEventListener("countrysectionchange", () => renderChrome());
  // Sections that hide or show themselves later must leave or join the side navigation.
  const visibility = new MutationObserver(() => { if (document.body.classList.contains("country-profile-basic")) renderChrome(); });
  for (const section of main.querySelectorAll(":scope > section[id]")) visibility.observe(section, {attributes:true, attributeFilter:["hidden"]});
  (window.psdCountryParity ||= fetch("/data/countries/profiles/country-parity.v2.json").then(response => { if (!response.ok) throw new Error(`Parity ${response.status}`); return response.json(); }))
    .then(parity => { state.parity = parity; inspectModules(); }, error => { console.error("Country module statuses", error); state.failed = true; })
    .then(() => renderChrome());
  new MutationObserver(() => { state.lang = document.documentElement.lang === "en" ? "en" : "cs"; renderChrome(); }).observe(document.documentElement, {attributes:true, attributeFilter:["lang"]});
})();
