(() => {
  const root = document.querySelector("#category-comparison-root");
  if (!root) return;

  const copy = {
    cs:{kicker:"Výdaje podle kategorií",title:"Kategorie uvnitř jednoho státního rozpočtu.",intro:"Rozsah se liší podle země a může zahrnovat státní rozpočet, centrální vládu nebo celý sektor vládních institucí.",country:"Země",period:"Období",current:"Aktuální",previous:"Předchozí",scale:"Měřítko",share:"Podíl rozpočtu",eur:"Částka v EUR",largest:"Největší kategorie v tomto rozpočtu",other:"Ostatní / nerozdělené",profile:"Detail země",sourceLine:"zdrojová položka",mapped:"zdrojových položek",notSeparate:"ve zdroji není samostatně vidět",method:"Jak srovnání vzniká",nominal:"nominální",loading:"Načítám rozpočet…",sources:"Zdroje",nationalSources:"Národní rozpočtové zdroje",boundary:"Účetní hranice"},
    en:{kicker:"Spending by category",title:"Categories inside one national budget.",intro:"Coverage varies by country and may include central, state or all levels of government.",country:"Country",period:"Period",current:"Current",previous:"Previous",scale:"Scale",share:"Budget share",eur:"EUR amount",largest:"Largest category in this budget",other:"Other / unallocated",profile:"Country profile",sourceLine:"source line",mapped:"source lines",notSeparate:"not separately visible in source",method:"How the comparison is built",nominal:"nominal",loading:"Loading budget…",sources:"Sources",nationalSources:"National budget sources",boundary:"Accounting boundary"}
  };
  const state = {lang:window.PSDLanguage?.current() || (document.documentElement.lang === "en" ? "en" : "cs"),country:"CZE",period:"current",measure:"share",data:null};
  const esc = value => String(value ?? "").replace(/[&<>'"]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[char]));
  const locale = () => state.lang === "en" ? "en-GB" : "cs-CZ";
  const countryName = code => window.PSDCountryNames?.name(code,state.lang) || state.data?.countries.find(item=>item.code===code)?.[`name_${state.lang}`] || code;
  const categoryIcons = {
    social_protection:"public-employment", health:"health", education_research:"education",
    defence:"defense", public_order_justice:"redistribution", transport_infrastructure:"transportation",
    environment_agriculture:"environment", housing_community:"housing", economic_affairs:"economy",
    general_services_debt:"government", culture_recreation:"culture", other_unallocated:"unclassified"
  };
  const iconSprite = "/assets/psd-icons.svg?v=dab93be52a8bc73cac9eb364f2b79921312e2039470d61dbe9e8573a3915fdca";
  const categoryIcon = id => `<img class="category-icon" alt="" src="${iconSprite}#${categoryIcons[id] || "unclassified"}">`;
  const categoryLabel = item => item[`label_${state.lang}`];
  const eurAmount = (country,item) => item.amounts[state.period] / state.data.fx.local_per_eur[country.currency];
  const compact = value => new Intl.NumberFormat(locale(),{style:"currency",currency:"EUR",notation:"compact",maximumFractionDigits:2}).format(value*1e9);
  const localAmount = (country,item) => `${item.amounts[state.period].toLocaleString(locale(),{maximumFractionDigits:2})} ${state.lang === "en" ? "bn" : "mld."} ${country.currency}`;
  const pct = value => `${value.toLocaleString(locale(),{minimumFractionDigits:1,maximumFractionDigits:1})} %`;

  function render() {
    if (!state.data) return;
    const t=copy[state.lang];
    const country=state.data.countries.find(item=>item.code===state.country)||state.data.countries[0];
    state.country=country.code;
    const rows=country.groups.map(item=>{
      const meta=state.data.categories.find(category=>category.id===item.category_id);
      // No source line behind a category means the source does not show it: a gap, not a zero.
      const known=item.source_rows.length>0 && Number.isFinite(item.amounts[state.period]) && Number.isFinite(item.shares_pct[state.period]);
      return {item,meta,known,share:known?item.shares_pct[state.period]:null,eur:known?eurAmount(country,item):null};
    }).sort((a,b)=>Number(b.known)-Number(a.known)||(state.measure==="share"?b.share-a.share:b.eur-a.eur));
    const largest=rows[0];
    const other=rows.find(row=>row.item.category_id==="other_unallocated");
    // A negative reconciliation (e.g. the US budget) extends left of zero.
    const values=rows.filter(row=>row.known).map(row=>row[state.measure]);
    const min=Math.min(0,...values);
    const range=Math.max(0,...values)-min || 1;
    const zero=-min/range*100;
    const countryOptions=state.data.countries.slice().sort((a,b)=>countryName(a.code).localeCompare(countryName(b.code),locale())).map(item=>`<option value="${item.code}" ${item.code===country.code?"selected":""}>${esc(countryName(item.code))}</option>`).join("");
    const fxSources=(state.data.fx.sources||[]).map(source=>`<a href="${esc(source.url)}" target="_blank" rel="noreferrer">${esc(source.title)} ↗</a>`).join("");
    const scope=country[`scope_${state.lang}`]||"";
    const period=country.periods[state.period];

    root.innerHTML=`<header class="category-compare-heading"><h2>${t.kicker}</h2><p>${t.title} ${t.intro}</p></header>
      <div class="category-controls"><label><span>${t.country}</span><select id="category-country">${countryOptions}</select></label><div><span>${t.period}</span><div class="category-toggle"><button type="button" data-period="previous" aria-pressed="${state.period==="previous"}">${esc(country.periods.previous.label)}</button><button type="button" data-period="current" aria-pressed="${state.period==="current"}">${esc(country.periods.current.label)}</button></div></div><div><span>${t.scale}</span><div class="category-toggle"><button type="button" data-measure="share" aria-pressed="${state.measure==="share"}">${t.share}</button><button type="button" data-measure="eur" aria-pressed="${state.measure==="eur"}">${t.eur}</button></div></div></div>
      <div class="category-boundary"><div class="chart-source-hover"><button type="button" aria-label="${t.sources}">${t.sources} ↗</button><div><a href="methodology.html?lang=${state.lang}">${t.nationalSources} ↗</a>${fxSources}</div></div><strong>${esc(countryName(country.code))} · ${esc(period.label)}</strong><em>${esc(scope)}</em></div>
      <div class="category-summary"><article><span>${t.largest}</span><strong>${largest.known?esc(categoryLabel(largest.meta))+" · "+pct(largest.share):"—"}</strong></article><article><span>${t.other}</span><strong>${other?.known?pct(other.share):"—"}</strong></article><article><span>${esc(countryName(country.code))}</span><a href="${window.PSDCountryRoutes.href(country.code,state.lang,"spending")}">${t.profile} ↗</a></article></div>
      <div class="category-chart chart-with-source" data-psd-chart="home-category-comparison"><div class="category-ranking${min<0?" signed":""}" style="--zero:${zero}%" aria-label="${esc(countryName(country.code))}">${rows.map(row=>{
        const raw=row[state.measure];
        const width=row.known?Math.abs(raw)/range*100:0;
        const main=!row.known?"—":state.measure==="share"?pct(row.share):compact(row.eur),sourceCount=row.item.source_rows.length,mappedLabel=sourceCount?`${sourceCount} ${sourceCount===1?t.sourceLine:t.mapped}`:t.notSeparate;
        return `<a class="category-rank-row" href="${window.PSDCountryRoutes.href(country.code,state.lang,"spending")}">${categoryIcon(row.item.category_id)}<span class="category-country"><strong>${esc(categoryLabel(row.meta))}</strong><small>${mappedLabel}</small></span><i aria-hidden="true">${row.known?`<b class="${raw<0?"negative":""}" style="width:${width}%"></b>`:""}</i><span class="category-value"><strong>${esc(main)}</strong>${row.known?`<small>${esc(state.measure==="share"?compact(row.eur):pct(row.share))}${country.currency==="EUR"?"":" · "+esc(localAmount(country,row.item))}</small>`:""}</span></a>`;
      }).join("")}</div></div>
      <footer class="category-method"><span>${t.method}</span><p>${esc(state.data.method[`note_${state.lang}`])}</p><small>${esc(countryName(country.code))} · ${t.nominal} · ${state.data.fx.reference_date}</small></footer>`;

    root.querySelector("#category-country").addEventListener("change",event=>{state.country=event.target.value;render();});
    root.querySelectorAll("[data-period]").forEach(button=>button.addEventListener("click",()=>{state.period=button.dataset.period;render();root.querySelector('[data-period][aria-pressed="true"]').focus({preventScroll:true});}));
    root.querySelectorAll("[data-measure]").forEach(button=>button.addEventListener("click",()=>{state.measure=button.dataset.measure;render();root.querySelector('[data-measure][aria-pressed="true"]').focus({preventScroll:true});}));
    registerChart(country,rows);
  }

  function registerChart(country,currentRows){
    const host=root.querySelector('[data-psd-chart="home-category-comparison"]');
    if(!host||!window.PSDChart)return;
    const en=state.lang==="en",method=state.data.method||{};
    window.PSDChart.register({
      slug:"home-category-comparison",el:host,
      title:()=>`${copy[state.lang].title} ${countryName(country.code)}`,
      columns:[
        {key:"category",label:en?"Category":"Kategorie"},
        {key:"share",label:en?"% of this budget":"% tohoto rozpočtu",numeric:true},
        {key:"eur",label:"EUR",numeric:true},
      ],
      rows:()=>currentRows.map(row=>({
        category:categoryLabel(row.meta),
        share:Number.isFinite(row.share)?Math.round(row.share*100)/100:null,
        eur:Number.isFinite(row.eur)?Math.round(row.eur * 1e9):null,
      })),
      source:{
        name:method[`provider_${state.lang}`]||method.provider||null,
        caveat:[method[`note_${state.lang}`],country[`scope_${state.lang}`]].filter(Boolean).join(" "),
        edition:state.data.fx?.reference_date||null,
        url:method.url||null,
      },
    });
  }

  root.innerHTML=`<p class="category-loading">${copy[state.lang].loading}</p>`;
  fetch("data/countries/profiles/country-spending-comparison.v2.json").then(response=>{if(!response.ok)throw new Error(`Category comparison HTTP ${response.status}`);return response.json();}).then(data=>{state.data=data;render();}).catch(error=>{console.error(error);root.innerHTML="<p class=\"category-loading\">Data could not be loaded.</p>";});
  addEventListener("psdlanguagechange",event=>{state.lang=event.detail?.lang==="en"?"en":"cs";render();});
})();
