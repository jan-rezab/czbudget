(() => {
  "use strict";
  const roots = [...document.querySelectorAll("[data-oecd-chart]")];
  if (!roots.length) return;

  const C = {
    cs:{source:"Zdroj a definice",year:"rok",missing:"OECD údaj pro tuto zemi není k dispozici.",notLoaded:"Údaje OECD pro tuto zemi na webu zatím nejsou.",failed:"Data OECD se nepodařilo načíst. Zkuste stránku načíst znovu.",showAll:"Zobrazit všechny země",showFewer:"Zobrazit méně",shown:(n,m)=>`${n} z ${m} zemí`,loaded:"načtených zemí",market:"Před daněmi a transfery",disposable:"Po daních a transferech",reduction:"pokles nerovnosti",autonomous:"Vlastní rozhodování",shared:"Sdílené daně",central:"Centrálně určené / jiné",income:"Příjem vůči průměrné mzdě",wedge:"Daňový klín",single:"Jednotlivec bez dětí",family:"Pár, dvě děti, jeden příjem",parent:"Samoživitel/ka, dvě děti",total:"Celkem",publicSocial:"veřejné sociální výdaje",pensionIncome:"Příjem před důchodem vůči průměrné mzdě",replacement:"Čistá náhradová míra"},
    en:{source:"Source and definition",year:"year",missing:"No OECD value is available for this country.",notLoaded:"OECD data for this country is not loaded on this site yet.",failed:"OECD data could not be loaded. Reload the page to try again.",showAll:"Show all countries",showFewer:"Show fewer",shown:(n,m)=>`${n} of ${m} countries`,loaded:"loaded countries",market:"Before taxes and transfers",disposable:"After taxes and transfers",reduction:"inequality reduction",autonomous:"Own discretion",shared:"Tax sharing",central:"Centrally set / other",income:"Income relative to average wage",wedge:"Tax wedge",single:"Single, no children",family:"Couple, two children, one earner",parent:"Single parent, two children",total:"Total",publicSocial:"public social spending",pensionIncome:"Pre-retirement earnings relative to average wage",replacement:"Net replacement rate"}
  };
  const PROGRAMMES = {
    old_age_survivors:["Stáří a pozůstalí","Old age and survivors","#192e2a"],incapacity:["Invalidita","Incapacity","#7b6b8d"],health:["Zdraví","Health","#287158"],family:["Rodina","Family","#a8b63f"],unemployment:["Nezaměstnanost","Unemployment","#c74c2f"],housing:["Bydlení","Housing","#8e7d68"],other:["Ostatní","Other","#8b8d83"]
  };
  let data=null;
  let code=document.body.dataset.countryCode || new URLSearchParams(location.search).get("code") || "CZE";
  let lang=(window.PSDLanguage&&window.PSDLanguage.current()) || (document.documentElement.lang==="en"?"en":"cs");
  const t=()=>C[lang], locale=()=>lang==="en"?"en-GB":"cs-CZ";
  const esc=v=>String(v==null?"":v).replace(/[&<>\"]/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch]));
  const name=c=>window.PSDCountryNames?.name(c,lang)||data?.countries?.[c]?.[`name_${lang}`]||c;
  // Long comparisons open with the countries that have a full profile plus the selected one.
  // The rest are one click away, and the choice holds while the reader changes country.
  let allCountries=false;
  const inDefault=c=>c===code||!window.PSDCountryRoutes||c in window.PSDCountryRoutes.slugs;
  const visible=(rows,codeOf)=>allCountries?rows:rows.filter(row=>inDefault(codeOf(row)));
  const more=(shown,total)=>total>shown||allCountries?`<p class="oecd-more"><span>${t().shown(shown,total)}</span><button type="button" data-oecd-all aria-expanded="${allCountries}">${allCountries?t().showFewer:t().showAll}</button></p>`:"";
  const bindMore=root=>root.querySelectorAll("[data-oecd-all]").forEach(button=>button.addEventListener("click",()=>{allCountries=!allCountries;const top=root.getBoundingClientRect().top;render();scrollBy(0,root.getBoundingClientRect().top-top);root.querySelector("[data-oecd-all]")?.focus({preventScroll:true});}));
  const byName=(a,b)=>name(a).localeCompare(name(b),locale());
  const fmt=(v,d=1)=>Number.isFinite(v)?v.toLocaleString(locale(),{minimumFractionDigits:d,maximumFractionDigits:d}):"—";
  const obs=(c,key)=>data?.countries?.[c]?.comparison?.[key]||null;
  const country=()=>data?.countries?.[code];
  const header=(kicker,title,copy)=>`<header><div><span>${esc(kicker)}</span><h3>${esc(title)}</h3></div><p>${esc(copy)}</p></header>`;
  const canvas=(label,klass="")=>`<div class="oecd-chart-canvas${klass?` ${klass}`:""}" tabindex="0" role="region" aria-label="${esc(label)}">`;
  // "Unavailable" describes the OECD; a country outside our loaded set is our own gap.
  const gap=()=>country()?t().missing:t().notLoaded;
  const empty=root=>{root.innerHTML=`<p class="oecd-chart-empty">${esc(gap())}</p>`;};
  function drawSharedLine(host,spec){
    window.PSDPlotReady.then(renderer=>{
      if(host.isConnected)renderer.render(host,{type:'line',locale:locale(),height:330,...spec});
    }).catch(error=>{if(host.isConnected)host.textContent=`Chart error: ${error.message}`;});
  }

  function renderTaxWedge(root){
    const scenarios=country()?.tax?.labour?.scenarios||[];
    const singles=scenarios.filter(s=>s.household_type==='S_C0'&&s.spouse_income==='_Z'&&Number.isFinite(s.metrics.av_tw)).sort((a,b)=>Number(a.principal_income.slice(2))-Number(b.principal_income.slice(2)));
    if(!singles.length){empty(root);return;}
    const family=scenarios.find(s=>s.household_type==='C_C2'&&s.principal_income==='AW100'&&s.spouse_income==='NOEARN_UNEMP');
    const parent=scenarios.find(s=>s.household_type==='S_C2'&&s.principal_income==='AW67');
    const title=lang==='en'?'The labour tax wedge at different earnings levels':'Daňový klín podle výše výdělku';
    root.innerHTML=`<section class="oecd-chart-block">${header('OECD Taxing Wages',title,lang==='en'?'Average and marginal wedges for a single worker without children. Household examples below use the OECD model, not an individual tax calculation.':'Průměrný a mezní klín jednotlivce bez dětí. Příklady domácností níže používají model OECD, nikoli individuální výpočet.')}${canvas(title)}<div data-oecd-shared-line></div><div class="oecd-chart-callouts"><article><span>${esc(t().single)} · 100%</span><strong>${fmt(singles.find(s=>s.principal_income==='AW100')?.metrics.av_tw)} %</strong><small>${esc(t().wedge)}</small></article><article><span>${esc(t().family)} · 100%</span><strong>${fmt(family?.metrics.av_tw)} %</strong><small>${esc(t().wedge)}</small></article><article><span>${esc(t().parent)} · 67%</span><strong>${fmt(parent?.metrics.av_tw)} %</strong><small>${esc(t().wedge)}</small></article></div></div><p class="oecd-chart-note">${esc(t().year)} ${singles[0].year} · ${esc(data.metrics.labour_tax_wedge_single[`boundary_${lang}`])}</p></section>`;
    drawSharedLine(root.querySelector('[data-oecd-shared-line]'),{title,rows:singles.map(s=>({label:s.principal_income.slice(2)+'%',average:s.metrics.av_tw,marginal:s.metrics.mr_tw_pe})),fields:[{key:'average',label:lang==='en'?'Average wedge':'Průměrný klín',format:value=>fmt(value)+'%'},{key:'marginal',label:lang==='en'?'Marginal wedge':'Mezní klín',color:'#c93237',format:value=>fmt(value)+'%'}],unit:'%'});
  }

  function renderRedistributionHeroStat(root){
    const market=country()?.distribution?.market_gini,disposable=country()?.distribution?.disposable_gini;
    if(!market||!disposable){empty(root);return;}
    const pct=(market.value-disposable.value)/market.value*100;
    root.innerHTML=`<div class="redistribution-hero-stat"><strong>−${fmt(pct)} %</strong><span>${lang==="en"?"lower measured Gini after taxes and transfers":"nižší naměřený Giniho koeficient po daních a transferech"}<small>${esc(name(code))} · ${market.year}${disposable.year!==market.year?` / ${disposable.year}`:""}</small></span></div>`;
  }

  function renderRedistributionSummary(root){
    const market=country()?.distribution?.market_gini,disposable=country()?.distribution?.disposable_gini;
    if(!market||!disposable){empty(root);return;}
    const reduction=market.value-disposable.value,pct=reduction/market.value*100,poverty=obs(code,"poverty_rate");
    const en=lang==="en";
    root.innerHTML=`<div class="redistribution-summary"><div><span class="summary-eyebrow">${esc(name(code))} · OECD</span><h3>${en?`Measured income inequality is ${fmt(pct)}% lower after taxes and transfers.`:`Naměřená příjmová nerovnost je po daních a transferech o ${fmt(pct)} % nižší.`}</h3><p>${en?"This is an accounting comparison of two income distributions, not an estimate of any individual programme’s effect.":"Jde o účetní srovnání dvou rozdělení příjmů, nikoli o odhad účinku jednotlivého programu."}</p></div><div><span class="summary-eyebrow">${esc(t().reduction)}</span><strong class="summary-value">−${fmt(reduction,3)}</strong><span class="summary-metric">Gini: ${fmt(market.value,3)} → ${fmt(disposable.value,3)}</span><small class="summary-years">${en?"Before":"Před"} ${market.year} · ${en?"After":"Po"} ${disposable.year}${poverty?`<br>${en?"Relative poverty":"Relativní chudoba"}: ${fmt(poverty.value)} % · ${poverty.year}`:""}</small></div></div>`;
  }

  function renderBridge(root){
    const market=country()?.distribution?.market_gini, disposable=country()?.distribution?.disposable_gini;
    if(!market||!disposable){empty(root);return;}
    const reduction=market.value-disposable.value,pct=reduction/market.value*100;
    root.innerHTML=`<section class="oecd-chart-block">${header("OECD Income Distribution Database",lang==="en"?"Inequality before and after taxes and transfers":"Nerovnost před daněmi a transfery a po nich",lang==="en"?"Both bars use the same 0–1 Gini scale. The difference is descriptive, not a programme-effect estimate.":"Oba pruhy mají stejnou škálu Giniho koeficientu 0–1. Rozdíl je popisný, nikoli odhad účinku programu.")}<div class="oecd-chart-canvas"><div class="oecd-bridge"><div class="oecd-bridge-column"><span>${esc(t().market)}</span><div class="oecd-bridge-track" aria-hidden="true"><i style="--width:${market.value*100}%"></i></div><strong>${fmt(market.value,3)}</strong><small>${market.year}</small></div><div class="oecd-bridge-change"><span>${esc(t().reduction)}</span><strong>−${fmt(reduction,3)}</strong><small>−${fmt(pct)} %</small></div><div class="oecd-bridge-column"><span>${esc(t().disposable)}</span><div class="oecd-bridge-track" aria-hidden="true"><i style="--width:${disposable.value*100}%"></i></div><strong>${fmt(disposable.value,3)}</strong><small>${disposable.year}</small></div></div></div><p class="oecd-chart-note">${esc(data.metrics.market_gini[`boundary_${lang}`])} ${esc(data.metrics.disposable_gini[`boundary_${lang}`])}</p></section>`;
  }

  function renderSocx(root){
    const social=country()?.social;if(!social?.total){empty(root);return;}
    const entries=Object.entries(PROGRAMMES).map(([key,meta])=>({key,meta,obs:social[key]})).filter(x=>x.obs&&Number.isFinite(x.obs.value));
    const sum=entries.reduce((s,x)=>s+x.obs.value,0)||1;
    const title=lang==="en"?"Social spending by programme":"Sociální výdaje podle programu";
    const label=`${title}: ${entries.map(x=>`${x.meta[lang==="en"?1:0]} ${fmt(x.obs.value)} %`).join(", ")}; ${t().total} ${fmt(social.total.value)} %`;
    const gdp=lang==="en"?"GDP":"HDP";
    root.innerHTML=`<section class="oecd-chart-block">${header("OECD SOCX",title,lang==="en"?"Each programme uses its latest available year. The separate aggregate may be newer and must not be read as the sum of these components.":"Každý program používá poslední dostupný rok. Samostatný souhrn může být novější a není součtem zde uvedených složek.")}<div class="oecd-chart-canvas"><div class="oecd-stack" role="img" aria-label="${esc(label)}">${entries.map(x=>`<i style="width:${x.obs.value/sum*100}%;background:${x.meta[2]};color:${["#a8b63f", "#8b8d83", "#8e7d68"].includes(x.meta[2]) ? "#171918" : "#faf7ef"}" title="${esc(x.meta[lang==="en"?1:0])}: ${fmt(x.obs.value)}% ${gdp} · ${x.obs.year}">${x.obs.value/sum>0.1?fmt(x.obs.value):""}</i>`).join("")}</div><ul class="oecd-stack-legend">${entries.map(x=>`<li><i style="--color:${x.meta[2]}"></i><span>${esc(x.meta[lang==="en"?1:0])} <small>· ${x.obs.year}</small></span><b>${fmt(x.obs.value)} % ${gdp}</b></li>`).join("")}</ul><div class="oecd-chart-callouts"><article><span>${lang==="en"?"Separate aggregate":"Samostatný souhrn"}</span><strong>${fmt(social.total.value)} % ${gdp}</strong><small>${social.total.year} · ${esc(t().publicSocial)}</small></article></div></div><p class="oecd-chart-note">${esc(data.metrics.social_spending[`boundary_${lang}`])}</p></section>`;
  }

  function renderPension(root){
    const p=country()?.pensions,points=[[50,p?.net_replacement_aw50],[100,p?.net_replacement_aw100],[200,p?.net_replacement_aw200]].filter(([,o])=>o);
    if(points.length<2){empty(root);return;}
    const title=lang==='en'?'Pension replacement rates by earnings level':'Náhradové míry důchodu podle výše výdělku';
    root.innerHTML=`<section class="oecd-chart-block">${header('OECD Pensions at a Glance',title,lang==='en'?'Net mandatory pension replacement rates for a modelled male worker. This is a policy-model result, not the average pension actually paid.':'Čisté náhradové míry povinného důchodu pro modelového pracovníka. Jde o výsledek modelu pravidel, nikoli průměrně vyplacený důchod.')}${canvas(title)}<div data-oecd-shared-line></div></div><p class="oecd-chart-note">${esc(data.metrics.pension_replacement_aw100[`boundary_${lang}`])} · ${points[0][1].year}</p></section>`;
    drawSharedLine(root.querySelector('[data-oecd-shared-line]'),{title,rows:points.map(([earnings,observation])=>({label:earnings+'%',rate:observation.value})),fields:[{key:'rate',label:t().replacement,format:value=>fmt(value)+'%'}],unit:'%'});
  }

  function autonomyRows(){return Object.entries(data.countries).map(([c,p])=>({code:c,row:p.tax?.autonomy?.local})).filter(x=>x.row&&Number.isFinite(x.row.autonomous_share_pct)).sort((a,b)=>b.row.autonomous_share_pct-a.row.autonomous_share_pct);}
  function renderAutonomy(root){
    const rows=autonomyRows();
    if(root.dataset.hideWhenMissing==="true"&&!country()?.tax?.autonomy?.local){root.closest("section")?.setAttribute("hidden","");document.querySelector("#tax-autonomy-nav")?.setAttribute("hidden","");return;}
    root.closest("section")?.removeAttribute("hidden");document.querySelector("#tax-autonomy-nav")?.removeAttribute("hidden");
    if(!rows.length){empty(root);return;}
    root.innerHTML=`<section class="oecd-chart-block">${header("OECD Fiscal Decentralisation Database",lang==="en"?"Local control over local taxes":"Rozhodovací pravomoc nad místními daněmi",lang==="en"?"The spectrum separates discretion over the tax rate or base, shared taxes, and taxes effectively set by central government. It measures authority, not revenue size.":"Spektrum odděluje rozhodování o sazbě či základu, sdílené daně a daně fakticky určené centrem. Měří pravomoc, nikoli velikost příjmů.")}<div class="oecd-chart-canvas"><div class="oecd-spectrum">${visible(rows,x=>x.code).map(x=>`<div class="oecd-spectrum-row${x.code===code?" is-selected":""}" data-oecd-spectrum-code="${x.code}" tabindex="0" role="img" aria-label="${esc(name(x.code))}"><span>${esc(name(x.code))}</span><div class="oecd-spectrum-track" aria-hidden="true"><i style="width:${x.row.autonomous_share_pct}%"></i><i style="width:${x.row.shared_share_pct}%"></i><i style="width:${x.row.other_or_central_share_pct}%"></i></div><b>${fmt(x.row.autonomous_share_pct)} %</b></div>`).join("")}</div><div class="oecd-spectrum-key"><span><i></i>${esc(t().autonomous)}</span><span><i></i>${esc(t().shared)}</span><span><i></i>${esc(t().central)}</span></div>${more(visible(rows,x=>x.code).length,rows.length)}<div class="oecd-hover-tooltip" role="tooltip" hidden></div></div><p class="oecd-chart-note">${esc(data.metrics.local_tax_autonomy[`boundary_${lang}`])}</p></section>`;
    const tooltip=root.querySelector(".oecd-hover-tooltip");
    const hide=()=>{tooltip.hidden=true;root.querySelectorAll(".oecd-spectrum-row.is-hovered").forEach(row=>row.classList.remove("is-hovered"));};
    const show=(countryCode,clientX,clientY)=>{const item=rows.find(entry=>entry.code===countryCode);if(!item)return;tooltip.innerHTML=`<strong>${esc(name(item.code))}</strong><small>${esc(t().year)} ${item.row.year}</small><div><span>${esc(t().autonomous)}</span><b>${fmt(item.row.autonomous_share_pct)} %</b></div><div><span>${esc(t().shared)}</span><b>${fmt(item.row.shared_share_pct)} %</b></div><div><span>${esc(t().central)}</span><b>${fmt(item.row.other_or_central_share_pct)} %</b></div>`;tooltip.hidden=false;root.querySelectorAll(".oecd-spectrum-row").forEach(row=>row.classList.toggle("is-hovered",row.dataset.oecdSpectrumCode===countryCode));const gap=15,pad=12,rect=tooltip.getBoundingClientRect();let left=clientX+gap,top=clientY+gap;if(left+rect.width>innerWidth-pad)left=clientX-rect.width-gap;if(top+rect.height>innerHeight-pad)top=clientY-rect.height-gap;tooltip.style.left=`${Math.max(pad,left)}px`;tooltip.style.top=`${Math.max(pad,top)}px`;};
    const spectrum=root.querySelector(".oecd-spectrum");
    spectrum.addEventListener("pointermove",event=>{const row=event.target.closest("[data-oecd-spectrum-code]");if(row)show(row.dataset.oecdSpectrumCode,event.clientX,event.clientY);else hide();});
    spectrum.addEventListener("pointerleave",hide);
    spectrum.addEventListener("focusin",event=>{const row=event.target.closest("[data-oecd-spectrum-code]");if(!row)return;const rect=row.getBoundingClientRect();show(row.dataset.oecdSpectrumCode,Math.min(innerWidth-24,rect.right),rect.top);});
    spectrum.addEventListener("focusout",hide);
    bindMore(root);
  }

  const scenarioValue=(c,key)=>data.countries[c]?.tax?.labour?.scenarios?.find(s=>`${s.household_type}|${s.principal_income}|${s.spouse_income}`===key)?.metrics?.av_tw;
  const heatColor=(value,values)=>{
    const finite=values.filter(Number.isFinite),min=Math.min(...finite),max=Math.max(...finite),position=max===min?.5:(value-min)/(max-min);
    const stops=position<=.5?[[228,232,189],[245,241,232],position*2]:[[245,241,232],[217,136,116],(position-.5)*2];
    return `rgb(${stops[0].map((channel,i)=>Math.round(channel+(stops[1][i]-channel)*stops[2])).join(" ")})`;
  };
  function renderEmployeeTaxes(root){
    const en=lang==="en", title=en?"Employee taxes across countries":"Zdanění zaměstnanců napříč zeměmi";
    const earnings=root.dataset.earnings||"AW100";
    const rows=Object.keys(data.countries).map(c=>({c,s:data.countries[c].tax?.labour?.scenarios?.find(s=>s.household_type==="S_C0"&&s.spouse_income==="_Z"&&s.principal_income===earnings)}));
    rows.sort((a,b)=>(b.s?.metrics.av_riteessc??-Infinity)-(a.s?.metrics.av_riteessc??-Infinity));
    const labels=en?["Country","Year","Income tax","Employee social contributions","Employee total","Employer contributions","Tax wedge"]:["Země","Rok","Daň z příjmu","Odvody zaměstnance","Zaměstnanec celkem","Odvody zaměstnavatele","Daňový klín"];
    const keys=["av_itr","av_r_empee_ssc","av_riteessc","av_r_emper_ssc","av_tw"];
    root.innerHTML=`<section class="oecd-chart-block">${header("OECD Taxing Wages",title,en?"Single worker without children. Compare income tax and compulsory social contributions at the same relative earnings level in every country.":"Jednotlivec bez dětí. Srovnání daně z příjmu a povinných odvodů při stejné relativní výši výdělku ve všech zemích.")}<label class="employee-earnings">${en?"Earnings relative to average wage":"Výdělek vůči průměrné mzdě"}<select data-custom-select="true" aria-label="${en?"Earnings relative to average wage":"Výdělek vůči průměrné mzdě"}">${["AW67","AW100","AW167"].map(v=>`<option value="${v}" ${v===earnings?"selected":""}>${v.slice(2)} %</option>`).join("")}</select></label><p class="oecd-chart-note">${en?"Income tax, employee total and both contribution rates are % of gross earnings. Employer contributions are paid on top of gross pay. The tax wedge is % of total labour cost and is not the sum of these rates. Employee total = income tax + employee contributions; rounding may differ.":"Daň, celkové srážky zaměstnance a obě sazby odvodů jsou v % hrubé mzdy. Odvody zaměstnavatele se platí nad rámec hrubé mzdy. Daňový klín je v % celkových nákladů práce a není součtem těchto sazeb. Zaměstnanec celkem = daň z příjmu + odvody zaměstnance; zaokrouhlení se může lišit."}</p>${canvas(title,"oecd-matrix-wrap")}<table class="oecd-data-table employee-tax-table"><thead><tr>${labels.map(l=>`<th scope="col">${esc(l)}</th>`).join("")}</tr></thead><tbody>${rows.map(({c,s})=>`<tr class="${c===code?"is-selected":""}"><th scope="row">${esc(name(c))}</th><td>${s?.year??"—"}</td>${keys.map(k=>`<td>${Number.isFinite(s?.metrics[k])?`${fmt(s.metrics[k])} %`:"—"}</td>`).join("")}</tr>`).join("")}</tbody></table></div><p class="oecd-chart-note">${en?"Source: OECD Taxing Wages. All countries in this dataset are shown; — means no available observation. Average effective rates, not statutory marginal tax brackets.":"Zdroj: OECD Taxing Wages. Zobrazeny jsou všechny země v datové sadě; — označuje chybějící údaj. Průměrné efektivní sazby, nikoli zákonná mezní daňová pásma."} <a href="${esc(data.sources.oecd_taxing_wages.url)}" target="_blank" rel="noreferrer">${esc(t().source)}</a></p></section>`;
    root.querySelector("select").addEventListener("change",event=>{root.dataset.earnings=event.target.value;renderEmployeeTaxes(root)});
  }

  function renderTaxMatrix(root){
    const scenarioDefs=[["S_C0|AW67|_Z",lang==="en"?"Single · 67%":"Jednotlivec · 67 %"],["S_C0|AW100|_Z",lang==="en"?"Single · 100%":"Jednotlivec · 100 %"],["S_C0|AW167|_Z",lang==="en"?"Single · 167%":"Jednotlivec · 167 %"],["C_C2|AW100|NOEARN_UNEMP",lang==="en"?"Family · one earner":"Rodina · jeden příjem"]];
    const rows=Object.keys(data.countries).sort(byName).filter(c=>scenarioDefs.some(([k])=>Number.isFinite(scenarioValue(c,k))));
    const columns=scenarioDefs.map(([key])=>rows.map(c=>scenarioValue(c,key)));
    const title=lang==="en"?"The tax wedge by household type":"Daňový klín podle typu domácnosti";
    const legend=lang==="en"?["Lower tax wedge","Middle","Higher tax wedge"]:["Nižší daňový klín","Střed","Vyšší daňový klín"];
    root.innerHTML=`<section class="oecd-chart-block">${header("OECD Taxing Wages",title,lang==="en"?"The same country can move materially when children, a second earner or the earnings level changes.":"Stejná země se může výrazně posunout podle dětí, druhého příjmu nebo úrovně výdělku.")}${canvas(title,"oecd-matrix-wrap")}<table class="oecd-data-table oecd-heat-table"><thead><tr><th>${lang==="en"?"Country":"Země"}</th>${scenarioDefs.map(([,l])=>`<th>${esc(l)}</th>`).join("")}</tr></thead><tbody>${rows.map(c=>`<tr class="${c===code?"is-selected":""}"><td>${esc(name(c))}</td>${scenarioDefs.map(([k],i)=>{const value=scenarioValue(c,k);return Number.isFinite(value)?`<td class="oecd-heat-cell" style="--heat-color:${heatColor(value,columns[i])}">${fmt(value)} %</td>`:`<td>—</td>`;}).join("")}</tr>`).join("")}</tbody></table><div class="oecd-heat-legend" aria-label="${esc(legend.join(", "))}">${legend.map((label,i)=>`<span><i data-level="${i}"></i>${esc(label)}</span>`).join("")}</div></div></section>`;
  }

  function renderCorporate(root){
    const rows=Object.entries(data.countries).map(([c,p])=>({c,s:p.tax?.corporate?.statutory_combined,e:p.tax?.corporate?.eatr,m:p.tax?.corporate?.emtr})).filter(x=>x.s||x.e||x.m).sort((a,b)=>(b.s?.value??-Infinity)-(a.s?.value??-Infinity));
    const rate=item=>item?`${fmt(item.value)} % <small>${item.year}</small>`:"—";
    const title=lang==="en"?"Statutory and modelled corporate rates":"Zákonná a modelová firemní sazba";
    root.innerHTML=`<section class="oecd-chart-block">${header("OECD Corporate Tax Statistics",title,lang==="en"?"The statutory rate describes the law. EATR models a profitable investment; EMTR models an investment at the break-even margin.":"Zákonná sazba popisuje právo. EATR modeluje ziskovou investici; EMTR investici na hraně rentability.")}${canvas(title,"oecd-corporate-wrap")}<table class="oecd-data-table"><thead><tr><th>${lang==="en"?"Country":"Země"}</th><th>${lang==="en"?"Statutory":"Zákonná"}</th><th>EATR</th><th>EMTR</th></tr></thead><tbody>${rows.map(x=>`<tr class="${x.c===code?"is-selected":""}"><td>${esc(name(x.c))}</td><td>${rate(x.s)}</td><td>${rate(x.e)}</td><td>${rate(x.m)}</td></tr>`).join("")}</tbody></table></div></section>`;
  }

  function renderCarbonAutonomy(root){
    const ranks=(key)=>Object.keys(data.countries).map(c=>({c,o:obs(c,key)})).filter(x=>x.o).sort((a,b)=>b.o.value-a.o.value).map((x,i)=>({...x,rank:i+1}));
    const list=(rows,key,max)=>`<ol class="oecd-rank-list">${visible(rows,x=>x.c).map(x=>`<li class="${x.c===code?"is-selected":""}"><span>${String(x.rank).padStart(2,"0")}</span><strong>${esc(name(x.c))}</strong><i style="width:${Math.max(1,x.o.value/max*100)}%"></i><b>${fmt(x.o.value)}${key==="net_carbon_rate"?" €":" %"}</b></li>`).join("")}</ol>${more(visible(rows,x=>x.c).length,rows.length)}`;
    const carbon=ranks("net_carbon_rate"), autonomy=autonomyRows().map((x,i)=>({c:x.code,rank:i+1,o:{value:x.row.autonomous_share_pct,year:x.row.year}}));
    root.innerHTML=`<section class="oecd-chart-block">${header("OECD tax architecture",lang==="en"?"Carbon pricing and local tax discretion":"Cena uhlíku a místní daňová pravomoc",lang==="en"?"Two separate policy instruments: the net price attached to emissions and the share of local tax revenue whose rate or base is locally controlled.":"Dva oddělené nástroje: čistá cena spojená s emisemi a podíl místních daní, jejichž sazbu či základ ovládá místní úroveň.")}<div class="oecd-chart-canvas oecd-dual-grid"><div>${list(carbon,"net_carbon_rate",Math.max(...carbon.map(x=>x.o.value)))}</div><div>${list(autonomy,"local_tax_autonomy",100)}</div></div></section>`;
    bindMore(root);
  }

  function scatterSvg(xKey,yKey,selected=code){
    const points=Object.keys(data.countries).map(c=>({c,x:obs(c,xKey),y:obs(c,yKey)})).filter(p=>p.x&&p.y);
    if(points.length<3)return `<p class="oecd-chart-empty">${esc(t().missing)}</p>`;
    const W=820,H=420,L=72,R=50,T=34,B=62,xv=points.map(p=>p.x.value),yv=points.map(p=>p.y.value),xmin=Math.min(...xv),xmax=Math.max(...xv),ymin=Math.min(...yv),ymax=Math.max(...yv),pad=(a,b)=>(b-a||1)*.08;
    const xa=xmin-pad(xmin,xmax),xb=xmax+pad(xmin,xmax),ya=ymin-pad(ymin,ymax),yb=ymax+pad(ymin,ymax),sx=v=>L+(v-xa)/(xb-xa)*(W-L-R),sy=v=>T+(yb-v)/(yb-ya)*(H-T-B);
    const grids=[0,.25,.5,.75,1].map(q=>{const xx=L+q*(W-L-R),yy=T+q*(H-T-B),vx=xa+q*(xb-xa),vy=yb-q*(yb-ya);return `<line class="grid" x1="${xx}" x2="${xx}" y1="${T}" y2="${H-B}"/><line class="grid" x1="${L}" x2="${W-R}" y1="${yy}" y2="${yy}"/><text class="axis" x="${xx}" y="${H-B+20}" text-anchor="middle">${fmt(vx,xKey.includes("gini")?2:1)}</text><text class="axis" x="${L-10}" y="${yy+3}" text-anchor="end">${fmt(vy,yKey.includes("gini")?2:1)}</text>`}).join("");
    const xl=data.metrics[xKey]?.[`label_${lang}`]||xKey,yl=data.metrics[yKey]?.[`label_${lang}`]||yKey;
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(xl)} × ${esc(yl)}">${grids}${points.map(p=>`<circle class="${p.c===selected?"is-selected":""}" cx="${sx(p.x.value)}" cy="${sy(p.y.value)}" r="${p.c===selected?7:5}"><title>${esc(name(p.c))}: ${fmt(p.x.value)} / ${fmt(p.y.value)}</title></circle><text class="country" x="${sx(p.x.value)+8}" y="${sy(p.y.value)-7}">${points.length<=20||inDefault(p.c)?p.c:""}</text>`).join("")}<text class="axis-title" x="${W/2}" y="${H-8}" text-anchor="middle">${esc(xl)}</text><text class="axis-title" transform="translate(16 ${H/2}) rotate(-90)" text-anchor="middle">${esc(yl)}</text></svg>`;
  }
  function renderPageScatter(root){const x=root.dataset.x||"social_spending",y=root.dataset.y||"poverty_rate";root.innerHTML=`<section class="oecd-chart-block">${header("OECD cross-country view",data.metrics[y]?.[`label_${lang}`]||y,lang==="en"?"Association is not causation. Hover a country to inspect its two dated observations.":"Souvislost není příčina. Po najetí na zemi uvidíte její dvě datovaná pozorování.")}<div class="oecd-scatter-chart">${scatterSvg(x,y)}</div></section>`;}

  function renderRedistributionComparison(root){
    root.__redistributionPlot?.destroy();
    const base=(root.dataset.countryCodes||"").split(",").filter(Boolean),every=Object.keys(data.countries).filter(c=>data.countries[c].distribution?.market_gini||data.countries[c].distribution?.disposable_gini||obs(c,"poverty_rate"));
    const codes=allCountries?every:[...new Set([...base,code])];
    const rows=codes.map(c=>({c,market:data.countries[c]?.distribution?.market_gini,disposable:data.countries[c]?.distribution?.disposable_gini,poverty:obs(c,"poverty_rate")})).filter(row=>row.market||row.disposable||row.poverty).sort((a,b)=>(a.disposable?.value??Infinity)-(b.disposable?.value??Infinity));
    if(!rows.length){empty(root);return;}
    const en=lang=="en";
    const sourceUrl="https://www.oecd.org/en/data/datasets/income-and-wealth-distribution-database.html";
    const headings=en?["Country","Before taxes and transfers · Gini","After taxes and transfers · Gini","Difference · Gini points","Relative poverty · below 50% of median"]:["Země","Před daněmi a transfery · Gini","Po daních a transferech · Gini","Rozdíl · body Giniho koeficientu","Relativní chudoba · pod 50 % mediánu"];
    const value=(item,digits=3)=>item?`${fmt(item.value,digits)} <small>${item.year}</small>`:"—";
    root.innerHTML=`<section class="oecd-chart-block">${header("OECD Income Distribution Database",en?"Income distribution across countries":"Rozdělení příjmů napříč zeměmi",en?"Sorted by after-tax inequality. Figures refer to each country’s latest available year; compare definitions and years before drawing conclusions.":"Seřazeno podle nerovnosti po zdanění. Údaje jsou z posledního dostupného roku každé země; před závěry zkontrolujte definice a roky.")}<figure data-redistribution-figure><ul class="oecd-stack-legend"><li><i style="--color:#8b8d83"></i><span>${esc(t().market)}</span></li><li><i style="--color:#a8b63f"></i><span>${esc(t().disposable)}</span></li></ul><div data-redistribution-plot></div><figcaption class="oecd-chart-note">${en?"Source":"Zdroj"}: <a href="${esc(sourceUrl)}">OECD Income Distribution Database</a> · ${en?"Gini coefficient, 0–1. Hover or focus a country for values and source years; red highlights the selected country.":"Giniho koeficient, 0–1. Najeďte na zemi nebo ji vyberte klávesnicí pro hodnoty a roky; červená zvýrazňuje vybranou zemi."}</figcaption></figure>${more(rows.length,every.length)}${canvas(en?"Income distribution comparison":"Srovnání rozdělení příjmů","oecd-outcomes-wrap")}<table class="oecd-data-table oecd-comparison-table"><thead><tr>${headings.map(label=>`<th scope="col">${esc(label)}</th>`).join("")}</tr></thead><tbody>${rows.map(row=>{const gap=row.market&&row.disposable?row.market.value-row.disposable.value:null;return `<tr class="${row.c===code?"is-selected":""}"><th scope="row">${esc(name(row.c))}</th><td>${value(row.market)}</td><td>${value(row.disposable)}</td><td>${gap===null?"—":`−${fmt(gap,3)}`}</td><td>${row.poverty?`${fmt(row.poverty.value)} % <small>${row.poverty.year}</small>`:"—"}</td></tr>`}).join("")}</tbody></table></div><p class="oecd-chart-note">${en?"The before/after gap is descriptive, not a ranking of programme effectiveness.":"Rozdíl před a po je popisný, nikoli pořadí účinnosti programů."}</p></section>`;

    bindMore(root);
    const host=root.querySelector('[data-redistribution-plot]');
    window.PSDPlotReady.then(renderer=>{
      if(!host.isConnected)return;
      const plotted=renderer.render(host,{
        type:'bar',title:en?'Income inequality before and after taxes and transfers':'Příjmová nerovnost před daněmi a transfery a po nich',
        unit:en?'Gini · lower means more equal':'Gini · nižší znamená rovnější',locale:locale(),labelTitle:en?'Country':'Země',
        rows:rows.map(row=>({...row,label:name(row.c),before:row.market?.value??null,after:row.disposable?.value??null})),
        fields:[{key:'before',label:t().market,color:'#8b8d83',format:(v,row)=>`${fmt(v,3)} · ${row.market.year}`},{key:'after',label:t().disposable,color:'#a8b63f',format:(v,row)=>`${fmt(v,3)} · ${row.disposable.year}`}],
        rowColor:(row,field)=>row.c===code&&field.key==='after'?'#c93237':field.color
      });
      root.__redistributionPlot=plotted;
      window.PSDChart?.register({el:root.querySelector('[data-redistribution-figure]'),slug:'redistribution-income-inequality-comparison',title:en?'Income inequality across countries':'Příjmová nerovnost napříč zeměmi',accessor:{columns:[...plotted.accessor.columns,{key:'beforeYear',label:en?'Before: source year':'Před: rok zdroje'},{key:'afterYear',label:en?'After: source year':'Po: rok zdroje'}],rows:()=>plotted.accessor.rows().map((row,index)=>({...row,beforeYear:rows[index].market?.year??null,afterYear:rows[index].disposable?.year??null}))},exports:['csv','png'],embeddable:false,source:{name:'OECD',url:sourceUrl,definition:data.metrics.market_gini[`boundary_${lang}`]+' '+data.metrics.disposable_gini[`boundary_${lang}`]}});
    }).catch(error=>{if(host.isConnected)host.textContent=`Chart error: ${error.message}`;});
  }

  function renderOutcomes(root){
    const keys=["disposable_gini","poverty_rate","social_spending","pension_replacement_aw100","housing_affordability","life_satisfaction","pisa_math","road_deaths"];
    const title=lang==="en"?"Outcomes in their own units":"Výsledky v původních jednotkách";
    root.innerHTML=`<section class="oecd-chart-block">${header("OECD outcomes",title,lang==="en"?"Each outcome stays in its own unit and year; the table does not merge them into a single score.":"Každý výsledek zůstává ve své jednotce a roce; do jednoho skóre je neslučujeme.")}${canvas(title,"oecd-outcomes-wrap")}<table class="oecd-data-table"><thead><tr><th>${lang==="en"?"Country":"Země"}</th>${keys.map(k=>`<th>${esc(data.metrics[k]?.[`label_${lang}`]||k)}</th>`).join("")}</tr></thead><tbody>${Object.keys(data.countries).sort(byName).map(c=>`<tr class="${c===code?"is-selected":""}"><td>${esc(name(c))}</td>${keys.map(k=>{const o=obs(c,k),unit=data.metrics[k]?.[`unit_${lang}`]||"";return `<td>${o?`${fmt(o.value,k.includes("gini")?3:1)} ${esc(unit)} <small>${o.year}</small>`:"—"}</td>`}).join("")}</tr>`).join("")}</tbody></table></div></section>`;
  }

  function renderDeepKpis(root){
    const keys=(root.dataset.keys||"").split(",").filter(Boolean);
    root.className="oecd-deep-kpis";
    root.innerHTML=keys.map(key=>{const o=obs(code,key),m=data.metrics[key],unit=m?.[`unit_${lang}`]||"";return `<article><span>${esc(m?.[`label_${lang}`]||key)}</span><strong>${o?`${fmt(o.value,key.includes("gini")?3:1)} ${esc(unit)}`:"—"}</strong><small>${o?`${esc(t().year)} ${o.year}`:esc(gap())}</small></article>`}).join("");
  }
  function renderSources(root){
    const ids=(root.dataset.sources||"").split(",").filter(Boolean);root.className="oecd-source-grid";
    root.innerHTML=ids.map(id=>{const source=data.sources[id];return source?`<a href="${esc(source.url)}" target="_blank" rel="noreferrer"><span>OECD</span><strong>${esc(source.title)}</strong><small>${lang==="en"?"Open original source ↗":"Otevřít původní zdroj ↗"}</small></a>`:""}).join("");
  }

  const RENDERERS={tax_wedge:renderTaxWedge,redistribution_hero_stat:renderRedistributionHeroStat,redistribution_summary:renderRedistributionSummary,redistribution_bridge:renderBridge,redistribution_comparison:renderRedistributionComparison,socx_composition:renderSocx,pension_curve:renderPension,autonomy_spectrum:renderAutonomy,tax_matrix:renderTaxMatrix,employee_taxes:renderEmployeeTaxes,corporate_rates:renderCorporate,carbon_autonomy:renderCarbonAutonomy,page_scatter:renderPageScatter,outcomes_table:renderOutcomes,deep_kpis:renderDeepKpis,source_grid:renderSources};
  function render(){if(!data)return;roots.forEach(root=>RENDERERS[root.dataset.oecdChart]?.(root));}
  addEventListener("countryprofilechange",event=>{code=event.detail.code;lang=event.detail.lang;render()});
  addEventListener("psdlanguagechange",event=>{lang=event.detail?.lang||lang;render()});
  // Pages that do not carry the shared country names and routes get them here; the charts
  // still draw, with the names in the dataset, if either file fails to load.
  const shared=(present,src)=>present?Promise.resolve():new Promise(resolve=>{const script=document.createElement("script");script.src=src;script.onload=script.onerror=()=>resolve();document.head.append(script);});
  Promise.all([
    fetch("/data/countries/profiles/oecd-key-metrics.v2.json").then(r=>{if(!r.ok)throw new Error(`OECD charts HTTP ${r.status}`);return r.json()}),
    shared(window.PSDCountryNames,"/country-names.js?v=20261226-weo-2025"),
    shared(window.PSDCountryRoutes,"/country-routes.js?v=20260824-readable-country-routes")
  ]).then(([payload])=>{data=payload;render()}).catch(error=>{console.error(error);roots.forEach(root=>{root.innerHTML=`<p class="oecd-chart-empty">${esc(t().failed)}</p>`;})});
})();
