(() => {
  const root = document.querySelector("#category-comparison-root");
  if (!root) return;

  const names = {
    CZE:["Česko","Czechia"],DEU:["Německo","Germany"],DNK:["Dánsko","Denmark"],FIN:["Finsko","Finland"],FRA:["Francie","France"],GBR:["Spojené království","United Kingdom"],POL:["Polsko","Poland"],SWE:["Švédsko","Sweden"],CHE:["Švýcarsko","Switzerland"],UKR:["Ukrajina","Ukraine"],USA:["Spojené státy","United States"],BRA:["Brazílie","Brazil"],ESP:["Španělsko","Spain"],JPN:["Japonsko","Japan"],NLD:["Nizozemsko","Netherlands"],NOR:["Norsko","Norway"],GRC:["Řecko","Greece"]
  };
  const flags = {CZE:"cz",DEU:"de",DNK:"dk",FIN:"fi",FRA:"fr",GBR:"gb",POL:"pl",SWE:"se",CHE:"ch",UKR:"ua",USA:"us",BRA:"br",ESP:"es",JPN:"jp",NLD:"nl",NOR:"no",GRC:"gr"};
  const copy = {
    cs:{kicker:"Výdaje podle kategorií",title:"Kategorie uvnitř jednoho státního rozpočtu.",intro:"Podíly položek jednoho centrálního nebo státního rozpočtu. Země se mezi sebou neřadí: jejich řádky nemají společnou účetní hranici.",country:"Země",period:"Období",current:"Aktuální",previous:"Předchozí",scale:"Měřítko",share:"Podíl rozpočtu",eur:"Částka v EUR",largest:"Největší kategorie v tomto rozpočtu",other:"Ostatní / nerozdělené",profile:"Detail země",sourceLine:"zdrojová položka",mapped:"zdrojových položek",notSeparate:"ve zdroji není samostatně vidět",method:"Jak srovnání vzniká",nominal:"nominální",loading:"Načítám rozpočet…",sources:"Zdroje",nationalSources:"Národní rozpočtové zdroje",boundary:"Účetní hranice"},
    en:{kicker:"Spending by category",title:"Categories inside one national budget.",intro:"Shares of one country's own central or state budget lines. Countries are not ranked against each other: the lines do not share an accounting boundary.",country:"Country",period:"Period",current:"Current",previous:"Previous",scale:"Scale",share:"Budget share",eur:"EUR amount",largest:"Largest category in this budget",other:"Other / unallocated",profile:"Country profile",sourceLine:"source line",mapped:"source lines",notSeparate:"not separately visible in source",method:"How the comparison is built",nominal:"nominal",loading:"Loading budget…",sources:"Sources",nationalSources:"National budget sources",boundary:"Accounting boundary"}
  };
  const state = {lang:window.PSDLanguage?.current() || (document.documentElement.lang === "en" ? "en" : "cs"),country:"CZE",period:"current",measure:"share",data:null};
  const esc = value => String(value ?? "").replace(/[&<>'"]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[char]));
  const locale = () => state.lang === "en" ? "en-GB" : "cs-CZ";
  const countryName = code => names[code]?.[state.lang === "en" ? 1 : 0] || code;
  const flag = code => `<span class="country-flag-svg"><img src="assets/flags/${flags[code]}.svg" alt="" loading="lazy"></span>`;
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
      return {item,meta,share:item.shares_pct[state.period],eur:eurAmount(country,item)};
    }).sort((a,b)=>state.measure==="share"?b.share-a.share:b.eur-a.eur);
    const largest=rows[0];
    const other=rows.find(row=>row.item.category_id==="other_unallocated");
    const max=Math.max(...rows.map(row=>state.measure==="share"?Math.max(0,row.share):Math.max(0,row.eur)),1);
    const countryOptions=state.data.countries.slice().sort((a,b)=>countryName(a.code).localeCompare(countryName(b.code),locale())).map(item=>`<option value="${item.code}" ${item.code===country.code?"selected":""}>${esc(countryName(item.code))}</option>`).join("");
    const fxSources=(state.data.fx.sources||[]).map(source=>`<a href="${esc(source.url)}" target="_blank" rel="noreferrer">${esc(source.title)} ↗</a>`).join("");
    const scope=country[`scope_${state.lang}`]||"";
    const period=country.periods[state.period];

    root.innerHTML=`<header class="category-compare-heading"><div><span class="kicker">${t.kicker}</span><h2>${t.title}</h2></div><p>${t.intro}</p></header>
      <div class="category-controls"><label><span>${t.country}</span><select id="category-country">${countryOptions}</select></label><div><span>${t.period}</span><div class="category-toggle"><button type="button" data-period="previous" aria-pressed="${state.period==="previous"}">${t.previous}</button><button type="button" data-period="current" aria-pressed="${state.period==="current"}">${t.current}</button></div></div><div><span>${t.scale}</span><div class="category-toggle"><button type="button" data-measure="share" aria-pressed="${state.measure==="share"}">${t.share}</button><button type="button" data-measure="eur" aria-pressed="${state.measure==="eur"}">${t.eur}</button></div></div></div>
      <p class="category-boundary"><span>${t.boundary}</span> ${flag(country.code)}<strong>${esc(countryName(country.code))} · ${esc(period.label)}</strong><em>${esc(scope)}</em></p>
      <div class="category-summary"><article><span>${t.largest}</span><strong>${esc(categoryLabel(largest.meta))} · ${pct(largest.share)}</strong><small>${esc(period.label)}</small></article><article><span>${t.other}</span><strong>${other?pct(other.share):"—"}</strong><small>${esc(categoryLabel(other?.meta||{label_cs:t.other,label_en:t.other}))}</small></article><article><span>${t.profile}</span><strong>${esc(countryName(country.code))}</strong><a href="${window.PSDCountryRoutes.href(country.code,state.lang,"spending")}">${t.profile} ↗</a></article></div>
      <div class="category-chart chart-with-source" data-psd-chart="home-category-comparison"><div class="chart-source-hover"><button type="button" aria-label="${t.sources}">${t.sources} ↗</button><div><a href="methodology.html?lang=${state.lang}">${t.nationalSources} ↗</a>${fxSources}</div></div><div class="category-ranking" aria-label="${esc(countryName(country.code))}">${rows.map(row=>{
        const raw=state.measure==="share"?row.share:row.eur,width=Math.max(0,raw)/max*100,main=state.measure==="share"?pct(row.share):compact(row.eur),sourceCount=row.item.source_rows.length,mappedLabel=sourceCount?`${sourceCount} ${sourceCount===1?t.sourceLine:t.mapped}`:t.notSeparate;
        return `<a class="category-rank-row" href="${window.PSDCountryRoutes.href(country.code,state.lang,"spending")}"><span class="category-country"><strong>${esc(categoryLabel(row.meta))}</strong><small>${esc(period.label)} · ${mappedLabel}</small></span><i><b style="width:${width}%"></b></i><span class="category-value"><strong>${esc(main)}</strong><small>${esc(compact(row.eur))} · ${esc(localAmount(country,row.item))}</small></span></a>`;
      }).join("")}</div></div>
      <footer class="category-method"><span>${t.method}</span><p>${esc(state.data.method[`note_${state.lang}`])}</p><small>${esc(countryName(country.code))} · ${t.nominal} · ${state.data.fx.reference_date}</small></footer>`;

    root.querySelector("#category-country").addEventListener("change",event=>{state.country=event.target.value;render();});
    root.querySelectorAll("[data-period]").forEach(button=>button.addEventListener("click",()=>{state.period=button.dataset.period;render();}));
    root.querySelectorAll("[data-measure]").forEach(button=>button.addEventListener("click",()=>{state.measure=button.dataset.measure;render();}));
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
        eur:Number.isFinite(row.eur)?Math.round(row.eur):null,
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
