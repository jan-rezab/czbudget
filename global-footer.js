(() => {
  const sharedComponents = window.PSDSharedComponents ||= {};
  if (sharedComponents.footer?.render) {
    sharedComponents.footer.render();
    return;
  }
  const assetRoot = document.currentScript?.src ? new URL(".", document.currentScript.src).href : "";
  if (/^\/cz\/(municipalities|kraje)\//.test(location.pathname) || /^\/countries\/(czechia|cze)\/?$/.test(location.pathname) || location.pathname === '/cesko.html') {
    if (!document.querySelector('script[data-paq-context]')) {
      const script = document.createElement('script');
      script.type = 'module'; script.src = `${assetRoot}paq-context.js`; script.dataset.paqContext = 'true';
      document.head.append(script);
    }
  }
  if (!document.querySelector('script[data-report-loader]')) {
    const script = document.createElement('script');
    script.src = `${assetRoot}data-report.js?v=c342f277a0fc801de7032418dad5b6d124035a5888cff2f1a9bfb0e5344667cd`;
    script.dataset.reportLoader = 'true';
    document.head.append(script);
  }
  const copy = {
    cs: {
      maker: "Projekt připravuje Hlidac statu, z.u.",
      legal: "zapsaný ústav · IČO 05965527",
      about: "O projektu", methodology: "Pokrytí", process: "Provozní deník", stories: "Příběhy"
    },
    en: {
      maker: "Created by Hlidac statu, z.u.",
      legal: "registered institute · ID 05965527",
      about: "About", methodology: "Coverage", process: "Process log", stories: "Stories"
    }
  };
  const language = () => document.documentElement.lang === "en" ? "en" : "cs";
  function render() {
    const footer = document.querySelector("body > [data-global-footer]");
    if (!footer) return;
    const lang = language(), t = copy[lang], href = (path) => `${assetRoot}${path}?lang=${lang}`;
    footer.className = "glorious-footer";
    footer.dataset.sharedComponentReady = "footer";
    footer.innerHTML = `<a class="footer-brand" href="${href("index.html")}" aria-label="Public Spending Data"><img src="${assetRoot}assets/logo-lockup-dark.svg" width="190" height="48" alt="Public Spending Data"></a><div class="footer-formalities"><strong>${t.maker}</strong><span>${t.legal}</span><a href="mailto:info@hlidacstatu.cz">info@hlidacstatu.cz</a></div><div class="footer-secondary"><a class="footer-hlidac" href="https://www.hlidacstatu.cz/" target="_blank" rel="noopener" aria-label="Hlídač státu, z. ú."><img src="${assetRoot}assets/hlidac-statu-horizontal-inverted-bw.svg" width="152" height="24" alt="Hlídač státu"><svg class="footer-hlidac-krouzek" viewBox="0 0 220 35" aria-hidden="true" focusable="false"><circle cx="211.38" cy="11.3" r="3.39" fill="none" stroke="#a8b63f" stroke-width="2.07"/></svg></a><nav class="footer-links" aria-label="${lang === "en" ? "Project information" : "Informace o projektu"}"><a href="${href("stories/")}">${t.stories}</a><a href="${href("about.html")}">${t.about}</a><a href="${href("methodology.html")}">${t.methodology}</a><a href="${href("process/log/")}">${t.process}</a></nav></div>`;
    document.dispatchEvent(new CustomEvent("psd:shared-footer-ready", { detail: { footer } }));
  }
  const observer = new MutationObserver(render);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  sharedComponents.footer = { render, observer };
  render();
})();
