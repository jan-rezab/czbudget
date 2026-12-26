// Copy and behaviour for 404.html. The Czech text in the HTML file is the same as copy.cs;
// tests/unit/trust-pages.spec.mjs compares them.
(() => {
  const copy = {
    cs: {
      missingTitle: "Stránka nenalezena",
      missingIntro: "Na této adrese nic není. Možná je v ní překlep nebo jsme stránku přesunuli.",
      missingLinks: "Kam dál",
      missingSearch: "Hledat zemi nebo obec",
      missingCountries: "Všechny země",
      missingMunicipalities: "Rozpočty obcí",
      missingReports: "Reporty",
      missingCoverage: "Pokrytí a zdroje",
      missingHome: "Úvodní stránka",
      missingContact: "Přivedl vás sem odkaz z našeho webu? Dejte nám vědět na <a href=\"mailto:info@hlidacstatu.cz\">info@hlidacstatu.cz</a>."
    },
    en: {
      missingTitle: "Page not found",
      missingIntro: "There is nothing at this address. It may contain a typo, or we may have moved the page.",
      missingLinks: "Where to go next",
      missingSearch: "Search for a country or municipality",
      missingCountries: "All countries",
      missingMunicipalities: "Municipal budgets",
      missingReports: "Reports",
      missingCoverage: "Coverage and sources",
      missingHome: "Home page",
      missingContact: "Did a link on our site bring you here? Let us know at <a href=\"mailto:info@hlidacstatu.cz\">info@hlidacstatu.cz</a>."
    }
  };
  function render() {
    const lang = window.PSDLanguage?.current() || (document.documentElement.lang === "en" ? "en" : "cs");
    document.querySelectorAll("[data-page-copy]").forEach(node => { const value = copy[lang][node.dataset.pageCopy]; if (value) node.innerHTML = value; });
    document.querySelectorAll("[data-lang]").forEach(button => { const active = button.dataset.lang === lang; button.classList.toggle("active", active); button.setAttribute("aria-pressed", String(active)); });
    document.querySelectorAll("[data-language-link]").forEach(link => { const url = new URL(link.getAttribute("href"), location.origin); url.searchParams.set("lang", lang); link.href = url.pathname + url.search + url.hash; });
    document.title = `${copy[lang].missingTitle} — Public Spending Data`;
  }
  document.querySelectorAll("[data-lang]").forEach(button => button.addEventListener("click", () => { window.PSDLanguage?.set(button.dataset.lang, { persist: true }); render(); }));
  render();
})();
