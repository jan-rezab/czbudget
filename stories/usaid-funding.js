(() => {
  const claimHost = document.querySelector('#usaid-claims-explorer');
  if (claimHost) {
    const controls = claimHost.querySelector('.usaid-tabs');
    const panels = [...claimHost.querySelectorAll('[data-claim-panel]')];
    const buttons = [...claimHost.querySelectorAll('[data-claim-btn]')];
    if (controls) controls.hidden = false;
    const valid = new Set(buttons.map(b => b.dataset.claimBtn));
    const params = new URLSearchParams(location.search);
    const initial = valid.has(params.get('claim')) ? params.get('claim') : buttons[0]?.dataset.claimBtn;

    function selectClaim(key, persist = false) {
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.claimBtn === key)));
      panels.forEach(p => { p.hidden = p.dataset.claimPanel !== key; });
      if (persist) {
        const url = new URL(location.href);
        url.searchParams.set('claim', key);
        history.replaceState(null, '', url);
      }
    }

    claimHost.addEventListener('click', event => {
      const btn = event.target.closest('[data-claim-btn]');
      if (btn) selectClaim(btn.dataset.claimBtn, true);
    });
    controls?.addEventListener('keydown', event => {
      const btn = event.target.closest('[data-claim-btn]');
      if (!btn) return;
      const idx = buttons.indexOf(btn);
      let next = null;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = buttons[(idx + 1) % buttons.length];
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = buttons[(idx + buttons.length - 1) % buttons.length];
      if (event.key === 'Home') next = buttons[0];
      if (event.key === 'End') next = buttons.at(-1);
      if (next) {
        event.preventDefault();
        selectClaim(next.dataset.claimBtn, true);
        next.focus();
      }
    });
    if (initial) selectClaim(initial);
    claimHost.dataset.ready = 'true';
  }

  const yearHost = document.querySelector('#usaid-year-explorer');
  if (yearHost) {
    const controls = yearHost.querySelector('.usaid-tabs');
    const panels = [...yearHost.querySelectorAll('[data-year-panel]')];
    const buttons = [...yearHost.querySelectorAll('[data-year-btn]')];
    if (controls) controls.hidden = false;
    const valid = new Set(buttons.map(b => b.dataset.yearBtn));
    const params = new URLSearchParams(location.search);
    const initial = valid.has(params.get('year')) ? params.get('year') : 'all5';

    function selectYear(key, persist = false) {
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.yearBtn === key)));
      panels.forEach(p => { p.hidden = p.dataset.yearPanel !== key; });
      if (persist) {
        const url = new URL(location.href);
        url.searchParams.set('year', key);
        history.replaceState(null, '', url);
      }
    }

    yearHost.addEventListener('click', event => {
      const btn = event.target.closest('[data-year-btn]');
      if (btn) selectYear(btn.dataset.yearBtn, true);
    });
    controls?.addEventListener('keydown', event => {
      const btn = event.target.closest('[data-year-btn]');
      if (!btn) return;
      const idx = buttons.indexOf(btn);
      let next = null;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = buttons[(idx + 1) % buttons.length];
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = buttons[(idx + buttons.length - 1) % buttons.length];
      if (event.key === 'Home') next = buttons[0];
      if (event.key === 'End') next = buttons.at(-1);
      if (next) {
        event.preventDefault();
        selectYear(next.dataset.yearBtn, true);
        next.focus();
      }
    });
    selectYear(initial);
    yearHost.dataset.ready = 'true';
  }
})();
