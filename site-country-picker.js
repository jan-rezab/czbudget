(() => {
  if (window.__psdCountryPicker) return;
  window.__psdCountryPicker = true;
  const lang = () => document.documentElement.lang === 'en' ? 'en' : 'cs';
  const esc = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  // Country selects and native datalists share one popup. Keep the underlying
  // controls and their existing change handlers as the source of truth.
  const countrySelect = [
    '#country', '[id$="-country"]', '#country-switch', '#country-filter', '#method-country-filter',
    '#country-select', '#digital-country-select', '[data-country-codes]', '#auto-market', '#auto-origin',
    '#geo', '#compare', '#fertility-country-picker select',
    '.deep-topic-rail:not([data-sticky-filter-kind="city"]) .deep-sticky-filter select',
    ...['geo','reporter','c_exp','c_orig','c_imp','c_dest','c_ctrl','partner'].map(dim => '#dim-' + dim)
  ].join(',');
  const countryInputs = 'input[list*="country-"]';
  const fold = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
  const pickers = new WeakMap();
  let namesReady, codes, popup, restoring = false;

  function countryNames() {
    if (window.PSDCountryNames) return Promise.resolve();
    if (!namesReady) namesReady = new Promise(resolve => {
      const existing = document.querySelector('script[src*="country-names.js"]');
      const script = existing || document.createElement('script');
      script.addEventListener('load', resolve, {once:true});
      script.addEventListener('error', resolve, {once:true});
      if (!existing) {
        script.src = '/country-names.js?v=20261226-weo-2025';
        document.head.append(script);
      }
    });
    return namesReady;
  }

  function countryInfo(option, inline) {
    const names = window.PSDCountryNames;
    if (names && !codes) {
      codes = new Map([['uk','GBR'],['el','GRC']]);
      for (const [code, [cs,en,iso]] of Object.entries(names.countries)) {
        for (const key of [code,iso,cs,en]) codes.set(fold(key), code);
      }
    }
    const label = inline ? option.value : option.label;
    const key = inline ? option.text : option.value;
    const code = codes?.get(fold(key)) || codes?.get(fold(label));
    const iso = code ? names.iso2(code).toLowerCase() : '';
    const flag = iso ? `<img class="psd-picker-flag" src="/assets/flags/${iso}.svg" loading="lazy" alt="">` : '';
    return {option, label, code, flag, keys:[key, label, iso, names && code && names.searchText(code)].map(fold)};
  }

  function closeCountry(restore = false) {
    if (!popup) return;
    const {panel, anchor, field, inline, initial, events} = popup;
    popup = null;
    events.abort();
    panel.remove();
    anchor.setAttribute('aria-expanded','false');
    anchor.removeAttribute('aria-controls');
    field.removeAttribute('aria-activedescendant');
    if (inline) {
      if (restore) field.value = initial;
      pickers.get(anchor).sync();
    }
    if (restore) anchor.focus({preventScroll:true});
  }

  function openCountry(picker, typing = false) {
    const {control, anchor, inline, options, sync} = picker;
    if (anchor.disabled || restoring || popup?.anchor === anchor) return;
    closeCountry();
    const en = lang() === 'en';
    const prompt = en ? 'Search countries…' : 'Hledat zemi…';
    const panel = document.createElement('div');
    panel.className = 'psd-country-popup';
    panel.innerHTML = `${inline ? '' : '<input type="search" class="custom-select-search" autocomplete="off" spellcheck="false">'}
      <div id="psd-country-results" role="listbox"></div>
      <div role="status" hidden>${en ? 'No countries found' : 'Žádná země nenalezena'}</div>`;
    const list = panel.querySelector('[role=listbox]');
    const empty = panel.querySelector('[role=status]');
    const field = inline ? anchor : panel.querySelector('input');
    const events = new AbortController();
    const {signal} = events;
    const initial = inline ? picker.committed : '';
    popup = {panel, anchor, field, inline, initial, events, refresh};
    if (!inline) {
      field.placeholder = prompt;
      field.setAttribute('aria-label',prompt);
      field.setAttribute('role','combobox');
      field.setAttribute('aria-autocomplete','list');
    }
    list.setAttribute('aria-label',prompt);
    field.setAttribute('aria-controls',list.id);
    field.setAttribute('aria-expanded','true');
    anchor.setAttribute('aria-controls',list.id);
    anchor.setAttribute('aria-expanded','true');
    document.body.append(panel);

    function position() {
      const rect = anchor.getBoundingClientRect();
      const view = window.visualViewport;
      const bottom = (view?.offsetTop || 0) + (view?.height || innerHeight);
      const above = rect.top - (view?.offsetTop || 0);
      const below = bottom - rect.bottom;
      const up = below < 255 && above > below;
      const width = Math.min(innerWidth - 20, Math.max(rect.width, 286));
      Object.assign(panel.style, {
        width:width+'px', left:Math.max(10, Math.min(rect.left,innerWidth-width-10))+'px',
        maxHeight:Math.max(100,Math.min(354,(up ? above : below)-16))+'px',
        top:up ? 'auto' : rect.bottom+5+'px', bottom:up ? innerHeight-rect.top+5+'px' : 'auto'
      });
    }
    let entries, matches, active = -1;
    function highlight(index) {
      list.children[active]?.classList.remove('active');
      active = index;
      const item = list.children[index];
      if (!item) return field.removeAttribute('aria-activedescendant');
      item.classList.add('active');
      field.setAttribute('aria-activedescendant',item.id);
      if (item.offsetTop < list.scrollTop) list.scrollTop = item.offsetTop;
      else if (item.offsetTop + item.offsetHeight > list.scrollTop + list.clientHeight)
        list.scrollTop = item.offsetTop + item.offsetHeight - list.clientHeight;
    }
    function filter() {
      const q = typing ? fold(field.value) : '';
      matches = entries.filter(row => row.keys.some(key => key.includes(q)));
      if (q) {
        const score = row => row.keys.includes(q) ? 0 : row.keys.some(key => key.startsWith(q)) ? 1 : 2;
        matches.sort((a,b) => score(a)-score(b));
      }
      list.innerHTML = matches.map(({option,label,code,flag},index) =>
        `<div id="psd-country-${index}" role="option" data-index="${index}" aria-selected="${inline ? initial===option.value : option.selected}">${flag}${esc(label)}${code ? '<small>'+code+'</small>' : ''}</div>`).join('');
      empty.hidden = matches.length > 0;
      list.scrollTop = 0;
      highlight(q && matches.length ? 0 : -1);
    }
    function refresh() {
      entries = [...options.options].filter(o => !o.hidden && !o.disabled && !o.parentElement?.disabled && o.label)
        .map(o => countryInfo(o,inline));
      filter();
    }
    function choose(index) {
      const row = matches[index];
      if (!row) return;
      closeCountry();
      control.value = row.option.value;
      if (!inline) control.dispatchEvent(new Event('input',{bubbles:true}));
      control.dispatchEvent(new Event('change',{bubbles:true}));
      sync();
      // Homepage charts replace the control on change. Focus its new instance.
      queueMicrotask(() => {
        const next = control.isConnected ? control : document.getElementById(control.id);
        const target = pickers.get(next)?.anchor || next;
        restoring = true;
        target?.focus({preventScroll:true});
        restoring = false;
      });
    }
    refresh();
    position();
    if (!inline) field.focus({preventScroll:true});
    else if (!typing) field.select();
    else field.classList.remove('has-country-flag');
    field.addEventListener('input', () => { typing=true; field.classList.remove('has-country-flag'); filter(); },{signal});
    field.addEventListener('keydown', event => {
      if (event.isComposing || !['ArrowDown','ArrowUp','Escape','Enter'].includes(event.key)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (event.key === 'Escape') return closeCountry(true);
      if (event.key === 'Enter') {
        if (inline && typing && !field.value) {
          closeCountry();
          control.dispatchEvent(new Event('change',{bubbles:true}));
        } else if (active >= 0 || !inline || typing) choose(Math.max(active,0));
        else closeCountry();
        return;
      }
      if (matches.length) highlight(event.key === 'ArrowDown' ? (active+1)%matches.length : (active<=0 ? matches.length-1 : active-1));
    },{signal,capture:true});
    list.addEventListener('mousedown', event => event.preventDefault(),{signal});
    list.addEventListener('click', event => {
      const option = event.target.closest('[data-index]');
      if (option) choose(Number(option.dataset.index));
    },{signal});
    const outside = event => {
      if (!panel.contains(event.target) && !anchor.contains(event.target)) closeCountry();
    };
    document.addEventListener('pointerdown',outside,{signal,capture:true});
    document.addEventListener('focusin',outside,{signal});
    field.addEventListener('keydown',event => {
      if (event.key==='Tab' && !inline) {
        closeCountry(true);
      }
    },{signal});
    window.addEventListener('resize',position,{signal});
    window.visualViewport?.addEventListener('resize',position,{signal});
    document.addEventListener('scroll',event => {
      if (!panel.contains(event.target)) position();
    },{signal,capture:true});
  }

  function enhanceCountry(control) {
    if (pickers.has(control) || control.id === 'municipality-country-switch') return;
    const inline = control instanceof HTMLInputElement;
    const options = inline ? control.list : control;
    if (!options) return;
    let anchor = control, value;
    if (inline) {
      control.removeAttribute('list');
      control.spellcheck = false;
      control.setAttribute('role','combobox');
      control.setAttribute('aria-autocomplete','list');
      control.autocomplete = 'off';
      control.classList.add('psd-country-input');
    } else {
      const shell = document.createElement('span');
      shell.className = 'custom-select custom-select-searchable';
      anchor = document.createElement('button');
      anchor.type = 'button';
      anchor.className = 'custom-select-button';
      anchor.setAttribute('aria-haspopup','listbox');
      anchor.innerHTML = '<span class="custom-select-value"></span><span class="custom-select-arrow" aria-hidden="true">⌄</span>';
      value = anchor.firstElementChild;
      control.classList.add('custom-select-native');
      control.dataset.customSelect = 'true';
      control.tabIndex = -1;
      control.setAttribute('aria-hidden','true');
      control.before(shell);
      shell.append(control,anchor);
    }
    anchor.setAttribute('aria-expanded','false');
    const picker = {control,anchor,inline,options,sync,committed:control.value};
    pickers.set(control,picker);
    function sync() {
      if (inline) {
        if (popup?.anchor===anchor && anchor.value!==popup.initial) return;
        const chosen = [...options.options].find(o => o.value === control.value);
        if (chosen || !control.value) picker.committed = control.value;
        const iso = chosen && window.PSDCountryNames?.iso2(chosen.text)?.toLowerCase();
        if (iso) control.style.setProperty('--country-flag',`url("/assets/flags/${iso}.svg")`);
        else control.style.removeProperty('--country-flag');
        control.classList.toggle('has-country-flag',Boolean(iso));
      } else {
        const selected = control.selectedOptions[0];
        const label = control.getAttribute('aria-label') || control.closest('label')?.querySelector(':scope > span:not(.custom-select)')?.textContent || (lang()==='en'?'Country':'Země');
        const text = selected?.label || label;
        const content = (selected ? countryInfo(selected,false).flag : '') + esc(text);
        if (value.innerHTML !== content) value.innerHTML = content;
        anchor.setAttribute('aria-label',label + ' · ' + text);
        anchor.disabled = control.disabled;
      }
      if (popup?.anchor === anchor) {
        if (anchor.disabled) closeCountry();
        else popup.refresh();
      }
    }
    if (inline) {
      control.addEventListener('focus',() => openCountry(picker));
      control.addEventListener('input',() => {
        if (!popup && control === document.activeElement) openCountry(picker,true);
      });
      control.addEventListener('change',event => {
        if (popup?.anchor===anchor) closeCountry();
        if (control.value && ![...options.options].some(o => o.value===control.value || fold(o.text)===fold(control.value))) {
          control.value = picker.committed;
          event.stopImmediatePropagation();
        }
        sync();
      },true);
    }
    anchor.addEventListener('click',event => {
      if (!inline) event.preventDefault();
      if (!inline && popup?.anchor===anchor) closeCountry();
      else openCountry(picker);
    });
    anchor.addEventListener('keydown',event => {
      if (popup?.anchor!==anchor && ['ArrowDown','ArrowUp'].includes(event.key)) {
        event.preventDefault();
        openCountry(picker);
      }
    });
    new MutationObserver(sync).observe(options,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled','hidden','label','selected','value']});
    sync();
    if (!window.PSDCountryNames) countryNames().then(sync);
  }


  const selector = 'select:is(' + countrySelect + '),' + countryInputs;
  function enhance(root) {
    if (root.matches?.(selector)) enhanceCountry(root);
    root.querySelectorAll(selector).forEach(enhanceCountry);
  }
  function syncControls() {
    document.querySelectorAll('select.custom-select-native,input.psd-country-input')
      .forEach(control => pickers.get(control)?.sync());
  }
  function start() {
    enhance(document);
    new MutationObserver(records => {
      if (popup && !popup.anchor.isConnected) closeCountry();
      for (const record of records) {
        if (record.target.closest?.('.psd-country-popup,select,datalist')) continue;
        for (const node of record.addedNodes) if (node.nodeType===1) enhance(node);
      }
    }).observe(document.documentElement,{childList:true,subtree:true});
    document.addEventListener('change',() => queueMicrotask(syncControls));
    document.addEventListener('reset',() => requestAnimationFrame(syncControls));
    document.addEventListener('click',event => {
      if (!popup && event.target.closest('button,[data-country]')) {
        queueMicrotask(syncControls);
      }
    });
    window.addEventListener('psdlanguagechange',() => {closeCountry(); syncControls();});
    window.addEventListener('deepfilterchange',() => queueMicrotask(syncControls));
  }
  start();
  // A static input can be parsed before its associated datalist.
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',() => enhance(document),{once:true});
})();
