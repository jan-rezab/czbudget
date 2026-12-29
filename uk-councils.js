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
  const money = n => Number(n).toLocaleString(t("en-GB","cs-CZ"),
    {style:"currency",currency:"GBP",minimumFractionDigits:2});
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
  const name = c => c.name+" · "+c.code+(count(c) ? " · "+fmt(count(c)) : "");
  function sync() {
    const url = new URL(location.href);
    url.searchParams.set("council", council.code);
    if (key()) url.searchParams.set("month",key()); else url.searchParams.delete("month");
    url.hash="payments";
    history.replaceState(null,"",url);
  }
  function choices() {
    const q = $("find").value.toLowerCase().trim();
    const matches = index.councils.filter(c => (c.name+" "+c.code+" "+(c.previous||"")).toLowerCase().includes(q)
      && (!$("only").checked || count(c)));
    $("council").innerHTML=option("",matches.length ? t("Choose a council","Vyberte samosprávu") : t("No matches","Nenalezeno"))
      + matches.map(c=>option(c.code,name(c))).join("");
    if (matches.includes(council)) $("council").value=council.code;
    $("matches").textContent=fmt(matches.length)+" / "+fmt(index.councils.length);
    return matches;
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
    return rows ? '<h4>'+t("Other 2026/27 figures","Další údaje pro rok 2026/27")+
      '</h4><p>'+t("These figures use different definitions. Keep them separate from the missing revenue return.",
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
    $("source").innerHTML=[
      council.nation==="ENG" && b.revenue==null ? t("Revenue return missing.","Chybí výkaz běžných výdajů.") : "",
      council.nation==="NIR" ? t("Net services only.","Pouze čisté výdaje na služby.") : "",
      ...(index.sources[council.nation]||[]).map(([title,url])=>safeLink(url,title))
    ].filter(Boolean).join(" · ");
    $("additional").innerHTML=otherBudgets(council);
    $("coverage").textContent=count(council) ? fmt(count(council))+" "+t("dated lines","položek s datem")+" · "+
      stamp(Object.keys(council.months).sort()[0])+" – "+stamp(Object.keys(council.months).sort().at(-1)) :
      t("No dated disclosures verified for this council. Spending is unknown.","Pro tuto samosprávu chybí ověřené položky s datem. Výdaje nejsou známé.");
  }
  function setCouncil(c, requestedMonth, update) {
    council=c;
    selected=c.code;
    choices();
    renderBudget();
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
    const has=index.councils.filter(count);
    const total=has.reduce((sum,c)=>sum+count(c),0);
    panel.innerHTML=`<div class="uk-head"><h2 id="uk-heading" tabindex="-1">${t("Council budgets and payments","Rozpočty a platby samospráv")}</h2>
      <p>${t("UK","Spojené království")} · ${fmt(total)} ${t("dated spending lines from","položek s datem od")} ${fmt(has.length)} / ${fmt(index.councils.length)} ${t("principal councils","samospráv")}</p></div>
      <div class="uk-fields"><label>${t("Find a council","Hledat samosprávu")} <span id="uk-matches"></span><input type="search" id="uk-find" placeholder="${t("Name or code","Název nebo kód")}"></label>
      <label>${t("Council","Samospráva")}<select data-custom-select="true" id="uk-council"></select></label>
      <label class="uk-check"><input type="checkbox" id="uk-only">${t("With disclosures only","Jen s platbami")}</label></div>
      <div class="uk-sheet"><h3 id="uk-title"></h3><h4>${t("Budget","Rozpočet")} 2026/27 · GBP</h4>
      <dl id="uk-budget"></dl><p id="uk-source"></p><div id="uk-additional" style="overflow-wrap:anywhere"></div>
      <h4>${t("Individual spending records","Jednotlivé výdaje")}</h4>
      <p id="uk-coverage"></p>
      <div id="uk-records"><p>${t("Partial disclosures. Dates can refer to invoices or postings. Rows may split one payment. Do not add these figures to budgets. Open a row for its source and VAT basis.","Částečná data. Datum může označovat fakturu nebo zaúčtování. Jedna platba může mít více položek. Částky nepřičítejte k rozpočtům. Rozbalením zobrazíte zdroj a režim DPH.")}</p>
      <div class="uk-fields"><label>${t("Month","Měsíc")}<select data-custom-select="true" id="uk-month"></select></label>
      <label id="uk-range">${t("Record range","Rozsah položek")}<select data-custom-select="true" id="uk-part"></select></label>
      <label>${t("Date type","Typ data")}<select data-custom-select="true" id="uk-kind">${option("",t("All dates","Všechna data"))+Object.entries(kinds()).map(pair=>option(...pair)).join("")}</select></label>
      <label>${t("Filter selection","Filtrovat výběr")}<input type="search" id="uk-search" placeholder="${t("Supplier or amount","Dodavatel nebo částka")}"></label>
      <label class="uk-check"><input type="checkbox" id="uk-credit">${t("Credits only","Jen dobropisy")}</label></div>
      <div class="uk-head"><p role="status" id="uk-status"></p><div id="uk-pages" hidden><button type="button" id="uk-back">${t("Previous","Předchozí")}</button> <button type="button" id="uk-next">${t("Next","Další")}</button></div></div>
      <div id="uk-list"></div></div></div>`;
    $("find").oninput=()=>{
      const list=choices();
      if(list.length===1 && list[0]!==council) setCouncil(list[0],null,true);
    };
    $("find").onkeydown=e=>{if(e.key==="Enter"&&choices().length) setCouncil(choices()[0],null,true);};
    $("only").onchange=()=>{const list=choices();if (!list.includes(council)&&list.length) setCouncil(list[0],null,true);};
    $("council").onchange=()=>{const c=find($("council").value); if(c) { $("find").value=""; setCouncil(c,null,true); }};
    $("month").onchange=()=>setMonth();
    $("part").onchange=load;
    for(const id of ["kind","search","credit"]) $(id).oninput=()=>renderRows();
    $("back").onclick=()=>renderRows(page-1);
    $("next").onclick=()=>renderRows(page+1);
    setCouncil(find(selected)||has.sort((a,b)=>count(b)-count(a))[0]||index.councils[0],month,false);
  }
  function linkCards(){
    for(const card of document.querySelectorAll("#country-municipality-grid article")) {
      const c=find(card.querySelector("header small")?.textContent);
      const footer=card.querySelector("footer");
      if(!c||!footer||footer.querySelector(".uk-open")) continue;
      const link=document.createElement("a");
      link.className="uk-open";
      link.href="?lang="+t("en","cs")+"&council="+c.code+"#payments";
      link.textContent=count(c)?t("Payments","Platby"):t("Budget","Rozpočet");
      link.onclick=e=>{
        if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
        e.preventDefault();e.stopPropagation();
        $("only").checked=false;$("find").value="";
        setCouncil(c,null,true);
        $("heading").focus({preventScroll:true});panel.scrollIntoView();
      };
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
      nav.textContent=t("Payments","Platby");
      document.querySelector(".municipal-rail").prepend(nav);
      render();linkCards();
      if(location.hash==="#payments") panel.scrollIntoView();
    }catch{
      panel.innerHTML='<p>'+t("Council disclosures are temporarily unavailable.","Položky samospráv nyní nejsou dostupné.")+'</p><button id="uk-retry" type="button">'+t("Retry","Zkusit znovu")+'</button>';
      $("retry").onclick=start;
    }
  }
  new MutationObserver(()=>{if(index)linkCards();}).observe(grid,{childList:true});
  new MutationObserver(()=>{if(index){nav.textContent=t("Payments","Platby");render();}})
    .observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
  start();
})();
