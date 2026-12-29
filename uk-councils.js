(() => {
  const panel = document.getElementById("payments");
  if (!panel) return;
  const $ = id => panel.querySelector("#uk-" + id);
  const api = "/public-data/uk-councils";
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c =>
    ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[c]));
  const en = () => document.documentElement.lang === "en";
  const t = (english, czech) => en() ? english : czech;
  const fmt = n => Number(n).toLocaleString(t("en-GB","cs-CZ"));
  const currency = new Map();
  function money(n) {
    if (n == null || n === "" || !Number.isFinite(Number(n))) return "—";
    const locale = t("en-GB","cs-CZ");
    if (!currency.has(locale)) currency.set(locale, new Intl.NumberFormat(locale, {
      style:"currency", currency:"GBP", trailingZeroDisplay:"stripIfInteger"
    }));
    return currency.get(locale).format(n);
  }
  const option = (k,v) => '<option value="'+esc(k)+'">'+esc(v)+'</option>';
  const safeLink = (url, label) => /^https:\/\/[a-z0-9.-]+\//i.test(url || "")
    ? '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>' : "";
  const kinds = () => ({
    payment:t("Payment","Platba"),invoice:t("Invoice","Faktura"),posting:t("Posting","Zaúčtování"),
    transaction:t("Transaction","Transakce"),settlement:t("Settlement","Vypořádání"),
    unspecified:t("Reported date","Uvedené datum")
  });
  const params = new URLSearchParams(location.search);
  let index, council, current, controller, page = 0, selected = params.get("council");
  const count = c => Object.values(c.months).reduce((a,b)=>a+b,0);
  const find = id => id && index.councils.find(c => c.code === id || c.previous === id);
  const stamp = month => new Date(month+"-01T12:00Z").toLocaleDateString(t("en-GB","cs-CZ"),
    {month:"long",year:"numeric",timeZone:"UTC"});
  const key = () => $("month").value;
  let shown = 12;
  const href = c => "?lang="+t("en","cs")+"&council="+encodeURIComponent(c.code)+"#payments";
  function sync() {
    const url = new URL(location.href);
    url.searchParams.set("council", council.code);
    if (key()) url.searchParams.set("month",key()); else url.searchParams.delete("month");
    url.hash="payments";
    history.replaceState(null,"",url);
  }
  function choices() {
    const q = $("find").value.toLowerCase().trim();
    const matches = index.councils.filter(c =>
      ($("scope").value === "UK" || c.nation === "ENG") &&
      (!$("only").checked || count(c)) &&
      [c.name,c.code,c.previous].some(v=>String(v||"").toLowerCase().includes(q)));
    const revenue=t("Revenue expenditure","Běžné výdaje");
    const capital=t("Capital forecast","Plán investic");
    const payments=t("Payment records","Počet položek");
    const records=matches.reduce((sum,c)=>sum+count(c),0);
    $("matches").textContent=matches.length
      ? t(fmt(matches.length)+(matches.length===1?" council":" councils"),"Počet samospráv: "+fmt(matches.length))+
        (records?" · "+t(fmt(records)+" records","Počet položek: "+fmt(records)):"")
      : t("No matches. Try another name or change the filters.","Nic nenalezeno. Zkuste jiný název nebo změňte filtry.");
    $("more").hidden=matches.length<=shown;
    $("results").innerHTML=matches.length ? `
      <div class="uk-row uk-columns"><span>${t("Council","Samospráva")}</span><span>${revenue}</span><span>${capital}</span><span>${payments}</span></div>
      ${matches.slice(0,shown).map(c=>`
        <a class="uk-row" data-code="${esc(c.code)}" href="${esc(href(c))}">
          <span><b>${esc(c.name)}</b><small>${esc(c.code)}</small></span>
          <span><small>${revenue}</small>${money(c.budget.revenue)}</span>
          <span><small>${capital}</small>${money(c.budget.capital)}</span>
          <span><small>${payments}</small>${count(c)?fmt(count(c)):"—"}</span>
        </a>`).join("")}` : "";
    return matches;
  }
  function showDirectory() {
    controller?.abort();
    const previous=council?.code;
    selected=council=current=null;
    $("sheet").hidden=true;
    $("directory").hidden=false;
    const url=new URL(location.href);
    url.searchParams.delete("month");
    url.searchParams.delete("council");
    history.replaceState(null,"",url);
    const row=Array.from($("results").querySelectorAll("a")).find(a=>a.dataset.code===previous);
    (row||$("find")).focus({preventScroll:true});
    (row||panel).scrollIntoView({block:row?"center":"start"});
  }
  function openLink(e) {
    const link=e.target.closest("a[data-code]");
    if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
    const c=find(link.dataset.code);
    if(!c) return;
    e.preventDefault();
    e.stopPropagation();
    setCouncil(c,null,true);
  }
  function otherBudgets(c) {
    if(c.nation!=="ENG" || c.budget.revenue!=null || !Array.isArray(c.observations)) return "";
    const stages={
      q1_forecast:t("Full-year forecast at Q1","Celoroční odhad po 1. čtvrtletí"),
      q2_forecast:t("Full-year forecast at Q2","Celoroční odhad po 2. čtvrtletí"),
      local_budget:t("Council budget","Rozpočet samosprávy")
    };
    const labels={
      service_expenditure_forecast:t("Total service expenditure","Celkové výdaje na služby"),
      revenue_expenditure_forecast:t("Revenue expenditure","Běžné výdaje"),
      local_net_service_expenditure:t("Net service expenditure","Čisté výdaje na služby"),
      local_budget_requirement:t("Budget requirement","Rozpočtová potřeba"),
      local_gross_service_expenditure:t("Gross service expenditure","Hrubé výdaje na služby")
    };
    const rows=c.observations.map(o=>{
      if(!o || o.period!=="2026-27" || !Object.hasOwn(stages,o.stage) ||
        !/^-?\d{1,14}(?:\.\d{1,2})?$/.test(o.amount_gbp) || !o.source) return "";
      const metric=t(o.metric_en,o.metric_cs) || (Object.hasOwn(labels,o.metric) && labels[o.metric]);
      const link=safeLink(o.url,o.source);
      if(!link || !metric) return "";
      const note=t(o.qualifier_en,o.qualifier_cs);
      return '<div><dt>'+stages[o.stage]+' · '+esc(metric)+'</dt><dd>'+money(o.amount_gbp)+
        (note?'<small>'+esc(note)+'</small>':'')+'<small>'+link+
        (o.locator?' · <wbr>'+esc(o.locator):'')+'</small></dd></div>';
    }).join("");
    return rows ? '<h3>'+t("Other 2026/27 figures","Další údaje pro rok 2026/27")+
      '</h3><p>'+t("These figures use different definitions. Keep them separate from the missing revenue return.",
        "Tyto údaje mají odlišné definice a nenahrazují chybějící výkaz běžných výdajů.")+
      '</p><dl>'+rows+'</dl>' : "";
  }
  function renderBudget() {
    const b=council.budget;
    const items=[
      ["revenue", t("Revenue expenditure","Běžné výdaje")],
      ["services", t("Total service expenditure","Celkové výdaje na služby")],
      ["capital", t("Capital forecast","Plán investic")],
      ["net", t("Estimated net service costs","Odhad čistých výdajů na služby")]
    ];
    $("title").textContent=council.name;
    $("budget").innerHTML=items.filter(([id])=>b[id]!=null).map(([id,label])=>
      '<div><dt>'+label+'</dt><dd>'+money(b[id])+'</dd></div>').join("");
    $("note").textContent=[
      council.nation==="ENG" && b.revenue==null ? t("Revenue return missing.","Chybí výkaz běžných výdajů.") : "",
      council.nation==="NIR" ? t("Net services only.","Pouze čisté výdaje na služby.") : ""
    ].filter(Boolean).join(" · ");
    $("source").innerHTML=(index.sources[council.nation]||[]).map(([title,url])=>safeLink(url,title)).join("");
    $("source").parentElement.hidden=!$("source").children.length;
    $("source").parentElement.open=false;
    $("additional").innerHTML=otherBudgets(council);
    $("coverage").textContent=count(council) ? fmt(count(council))+" "+t("payment records","položek s datem")+" · "+
      stamp(Object.keys(council.months).sort()[0])+" – "+stamp(Object.keys(council.months).sort().at(-1)) :
      t("No dated payment records are available for this council.","Pro tuto samosprávu nejsou k dispozici platby s datem.");
  }
  function setCouncil(c, requestedMonth, update) {
    council=c;
    selected=c.code;
    $("directory").hidden=true;
    $("sheet").hidden=false;
    renderBudget();
    if(update){
      $("title").focus({preventScroll:true});
      panel.scrollIntoView();
    }
    const months=Object.keys(c.months).sort().reverse();
    $("month").innerHTML=months.map(k=>option(k,stamp(k)+" · "+fmt(c.months[k]))).join("");
    if (months.includes(requestedMonth)) $("month").value=requestedMonth;
    $("records").hidden=!months.length;
    $("search").value="";
    $("kind").value="";
    $("credit").checked=false;
    setMonth(update);
  }
  function setMonth(update=true) {
    const n=Math.ceil((council.months[key()]||0)/5000);
    $("part").innerHTML=Array.from({length:n},(_,i)=>option(i,fmt(i*5000+1)+"–"+fmt(Math.min(council.months[key()],(i+1)*5000)))).join("");
    $("range").hidden=n<2;
    if (update) sync();
    load();
  }
  async function load() {
    controller?.abort();
    current=null;
    $("list").replaceChildren();
    $("pages").hidden=true;
    if (!key()) return;
    const {signal}=controller=new AbortController();
    const query=new URLSearchParams({code:council.code,month:key(),part:$("part").value,release:index.release});
    $("status").textContent=t("Loading records…","Načítání položek…");
    try {
      const response=await fetch(api+"?"+query,{signal});
      if (!response.ok) throw Error();
      const doc=await response.json();
      if (signal.aborted) return;
      if (doc.release!==index.release || doc.code!==council.code || doc.month!==key()
          || doc.part!==Number($("part").value) || doc.rows.length!==Math.min(5000,council.months[key()]-doc.part*5000)) throw Error();
      current=doc;
      renderRows();
    } catch {
      if (signal.aborted) return;
      $("status").innerHTML=t("Records unavailable. ","Položky nejsou dostupné. ")+'<button type="button" id="uk-retry">'+t("Refresh","Obnovit")+'</button>';
      $("retry").onclick=start;
    }
  }
  function renderRows(p=0) {
    if (!current) return;
    const q=$("search").value.trim().toLowerCase();
    const rows=current.rows.filter(r=>(!$("kind").value||r[1]===$("kind").value) &&
      (!$("credit").checked || Number(r[2])<0) && (!q || [r[3],r[4],r[2],r[8]].join(" ").toLowerCase().includes(q)));
    page=Math.max(0,Math.min(p,Math.ceil(rows.length/20)-1));
    const a=page*20, b=Math.min(a+20,rows.length);
    $("status").textContent=rows.length ? fmt(a+1)+"–"+fmt(b)+" / "+fmt(rows.length)+" "+t("in selection","ve výběru") :
      t("No matching records in this selection.","Ve výběru nejsou odpovídající položky.");
    $("pages").hidden=rows.length<=20;
    $("back").disabled=page===0;
    $("next").disabled=b>=rows.length;
    const vatLabels={net:t("Excluding VAT","Bez DPH"),gross:t("Including VAT","Včetně DPH")};
    const labels=kinds();
    $("list").innerHTML=rows.slice(a,b).map(([day,kind,value,supplier,category,vat,card,source,id])=>{
      const date=new Date(day+"T12:00Z").toLocaleDateString(t("en-GB","cs-CZ"),{timeZone:"UTC"});
      const detail=[labels[kind]||labels.unspecified,card?t("Card","Karta"):"",Number(value)<0?t("Credit","Dobropis"):""].filter(Boolean).join(" · ");
      return `<details><summary><span>${esc(date)}<small>${detail}</small></span><span>${esc(supplier||t("Supplier withheld or unavailable","Dodavatel neuveden"))}<small>${esc(category)}</small></span><strong>${money(value)}</strong></summary>
        <div>${vatLabels[vat]||t("VAT treatment unknown","Režim DPH není znám")} · ${t("PSD row","Položka PSD")} <code>${esc(id)}</code>
        ${safeLink(current.sources[source],t("Original disclosure","Původní zdroj"))}</div></details>`;
    }).join("");
  }
  function render() {
    const month=$("month")?.value||params.get("month");
    const active=find(selected);
    const scope=$("scope")?.value || (active && active.nation!=="ENG" ? "UK" : "ENG");
    const query=$("find")?.value||"";
    const only=$("only")?.checked||false;
    panel.innerHTML=`<div id="uk-directory">
      <div class="uk-fields uk-filters">
        <label>${t("Find a council","Hledat samosprávu")}<input type="search" id="uk-find" placeholder="${t("Council name or code","Název nebo kód")}"></label>
        <label>${t("Area","Území")}<select data-custom-select="true" id="uk-scope">${option("ENG",t("England","Anglie"))}${option("UK",t("All UK","Celé UK"))}</select></label>
        <label class="uk-check"><input type="checkbox" id="uk-only">${t("With payments","Jen s platbami")}</label>
      </div>
      <div class="uk-head"><h2>${t("Budgets","Rozpočty")} 2026/27</h2><p id="uk-matches" role="status"></p></div>
      <p>${t("Amounts in GBP. Payment counts cover all years. A dash means no data.","Částky v GBP. Počty položek za všechny roky. Pomlčka značí chybějící údaj.")}</p>
      <div id="uk-results"></div>
      <button id="uk-more" type="button">${t("Show more councils","Zobrazit další samosprávy")}</button>
      </div>
      <div id="uk-sheet" hidden>
      <button id="uk-return" type="button">← ${t("Back to councils","Zpět na seznam")}</button>
      <h2 id="uk-title" tabindex="-1"></h2><h3>${t("Budget","Rozpočet")} 2026/27 · GBP</h3>
      <dl id="uk-budget"></dl><p id="uk-note"></p><div id="uk-additional"></div>
      <details class="uk-sources"><summary>${t("Sources and licences","Zdroje a licence")}</summary><div id="uk-source"></div></details>
      <h3>${t("Individual spending records","Jednotlivé výdaje")}</h3>
      <p id="uk-coverage"></p>
      <div id="uk-records"><p>${t("Partial disclosures. Dates can refer to invoices or postings. Rows may split one payment. Do not add these figures to budgets. Open a row for its source and VAT basis.","Částečná data. Datum může označovat fakturu nebo zaúčtování. Jedna platba může mít více položek. Částky nepřičítejte k rozpočtům. Rozbalením zobrazíte zdroj a režim DPH.")}</p>
      <div class="uk-fields"><label>${t("Month","Měsíc")}<select data-custom-select="true" id="uk-month"></select></label>
      <label id="uk-range">${t("Record range","Rozsah položek")}<select data-custom-select="true" id="uk-part"></select></label>
      <label>${t("Date type","Typ data")}<select data-custom-select="true" id="uk-kind">${option("",t("All dates","Všechna data"))+Object.entries(kinds()).map(pair=>option(...pair)).join("")}</select></label>
      <label>${t("Filter selection","Filtrovat výběr")}<input type="search" id="uk-search" placeholder="${t("Supplier or amount","Dodavatel nebo částka")}"></label>
      <label class="uk-check"><input type="checkbox" id="uk-credit">${t("Credits only","Jen dobropisy")}</label></div>
      <div class="uk-head"><p role="status" id="uk-status"></p><div id="uk-pages" hidden><button type="button" id="uk-back">${t("Previous","Předchozí")}</button> <button type="button" id="uk-next">${t("Next","Další")}</button></div></div>
      <div id="uk-list"></div></div></div>`;
    panel.setAttribute("aria-label",t("Council budgets and payments","Rozpočty a platby samospráv"));
    $("scope").value=scope;
    $("find").value=query;
    $("only").checked=only;
    $("find").oninput=$("only").onchange=$("scope").onchange=()=>{shown=12;choices();};
    $("find").onkeydown=e=>{
      if(e.key!=="Enter") return;
      const results=choices();
      if(results.length===1) setCouncil(results[0],null,true);
      else $("results").querySelector("a")?.focus();
    };
    $("results").onclick=openLink;
    $("more").onclick=()=>{
      const next=shown;
      shown+=24;
      choices();
      $("results").querySelectorAll("a")[next]?.focus();
    };
    $("return").onclick=showDirectory;
    $("month").onchange=()=>setMonth();
    $("part").onchange=load;
    for(const id of ["kind","search","credit"]) $(id).oninput=()=>renderRows();
    $("back").onclick=()=>renderRows(page-1);
    $("next").onclick=()=>renderRows(page+1);
    choices();
    if(active) setCouncil(active,month,false);
  }
  function linkCards(){
    for(const card of document.querySelectorAll("#country-municipality-grid article")) {
      const c=find(card.querySelector("header small")?.textContent);
      const footer=card.querySelector("footer");
      if(!c||!footer||footer.querySelector(".uk-open")) continue;
      const link=document.createElement("a");
      link.className="uk-open";
      link.href=href(c);
      link.dataset.code=c.code;
      link.textContent=t("Budget","Rozpočet");
      link.onclick=openLink;
      footer.prepend(link);
    }
  }
  const nav=document.createElement("a");
  nav.href="#payments";
  const grid=document.getElementById("country-municipality-grid");
  async function start(){
    try {
      const response=await fetch(api);
      if(!response.ok) throw Error();
      const doc=await response.json();
      if(!doc.councils?.length) throw Error();
      index=doc;
      nav.textContent=t("Councils","Samosprávy");
      document.querySelector(".municipal-rail").prepend(nav);
      render();linkCards();
      if(location.hash==="#payments") panel.scrollIntoView();
    }catch{
      panel.innerHTML='<p>'+t("Council disclosures are temporarily unavailable.","Položky samospráv nyní nejsou dostupné.")+'</p><button id="uk-retry" type="button">'+t("Retry","Zkusit znovu")+'</button>';
      $("retry").onclick=start;
    }
  }
  new MutationObserver(()=>{if(index)linkCards();}).observe(grid,{childList:true});
  new MutationObserver(()=>{
    if(!index) return;
    nav.textContent=t("Councils","Samosprávy");
    render();
    if(council) sync();
  })
    .observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
  start();
})();
