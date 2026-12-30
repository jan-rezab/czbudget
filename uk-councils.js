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
    const revenue=t("Day-to-day spending","Běžné výdaje");
    const capital=t("Planned investment","Plán investic");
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
      revenue_expenditure_forecast:t("Day-to-day spending","Běžné výdaje"),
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
      ["revenue", t("Day-to-day spending","Běžné výdaje")],
      ["services", t("Total service expenditure","Celkové výdaje na služby")],
      ["capital", t("Planned investment","Plán investic")],
      ["net", t("Estimated net service costs","Odhad čistých výdajů na služby")]
    ];
    $("title").textContent=council.name;
    if(council.nation==="ENG"){
      const profileLink=document.createElement("a");
      profileLink.href=historyURL("councils",council.previous||council.code,2026,"totsx","");
      profileLink.textContent=t("Annual accounts and funding →","Roční výkazy a financování →");
      $("title").append(" ",profileLink);
    }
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
  const overview=document.getElementById("country-insight-grid");
  const rankings=document.getElementById("budget-rankings");
  const rankLink=document.createElement("a");
  rankLink.href="#budget-rankings";
  const nav=document.createElement("a");
  nav.href="#payments";
  let outturn, plot;
  function compact(n) {
    if(!Number.isFinite(n)) return "—";
    const scale=Math.abs(n)>=1e9?1e9:Math.abs(n)>=1e6?1e6:1;
    if(scale===1) return money(n);
    const value=(n/scale).toLocaleString(t("en-GB","cs-CZ"),{maximumFractionDigits:1});
    return t("£"+value+(scale===1e9?"bn":"m"),value+(scale===1e9?" mld.":" mil.")+" £");
  }
  function aggregate(rows,key) {
    const values=rows.map(row=>row.metrics.get("RS_"+key+"_net_exp")?.total).filter(Number.isFinite);
    return {amount:values.length?values.reduce((sum,n)=>sum+n,0):null,count:values.length};
  }
  // End years are fiscal (March). Match by the reporting body's identifier only.
  const fy=y=>(y-1)+"/"+String(y).slice(-2);
  const scopeNames=()=>({
    "":t("All authorities","Všechny samosprávy"),
    "unitary authority":t("Unitary authorities","Jednostupňové samosprávy"),
    "shire district":t("District councils","Okresy"),
    "met district":t("Metropolitan districts","Metropolitní okresy"),
    london:t("London councils","Londýnské samosprávy"),
    "shire county":t("County councils","Hrabství"),gla:"Greater London Authority"
  });
  const measures=()=>({
    totsx:t("Net spending on services","Čisté výdaje na služby"),
    revenuetot:t("Revenue expenditure","Běžné výdaje"),
    netrevexp:t("Net revenue expenditure","Čisté běžné výdaje"),
    ctrtot:t("Council tax requirement","Potřeba financování z místní daně"),
    retainnndr:t("Retained business rates","Ponechaná část daně z podnikatelských nemovitostí"),
    grantrsg:t("Revenue support grant","Obecná provozní dotace"),
    grantinaef:t("Specific grants inside aggregate external finance","Účelové dotace v rámci externího financování"),
    grantoutaef:t("Specific grants outside aggregate external finance","Účelové dotace mimo externí financování"),
    edu:t("Education","Školství"),asc:t("Adult social care","Péče o dospělé"),
    csc:t("Children’s social care","Péče o děti"),trans:t("Highways and transport","Silnice a doprava"),
    phs:t("Public health","Veřejné zdraví"),hous:t("Housing","Bydlení"),
    cul:t("Culture","Kultura"),env:t("Environment and regulation","Životní prostředí a regulace"),
    plan:t("Planning and development","Plánování a rozvoj"),cen:t("Central services","Centrální služby"),
    pol:t("Police","Policie"),frs:t("Fire and rescue","Hasiči a záchranáři"),oth:t("Other services","Ostatní služby")
  });
  const funding=["ctrtot","retainnndr","grantrsg","grantinaef","grantoutaef"];
  const displayName=r=>r.name.replace(/ CC$/," County Council").replace(/ UA$/,"").replace(/ MBC$/," Metropolitan Borough Council")
    .replace(/ BC$/," Borough Council").replace(/ DC$/," District Council");
  const isCouncils=params.get("view")==="councils";
  let profile=params.get("profile")||"",year=Number(params.get("year"))||2026;
  let metric=params.get("metric")||"totsx",scope=params.get("type")||"",trend;
  const section=document.createElement("section");
  section.id="uk-finances";
  const coverage=document.createElement("p");
  coverage.id="uk-years";
  document.getElementById("country-intro").after(coverage);
  const tabs=document.createElement("nav");
  tabs.id="uk-views";
  document.querySelector(".municipal-rail").before(tabs,section);
  const historyURL=(view,code="",y=year,key=metric,group=scope)=>{
    const query=new URLSearchParams({lang:t("en","cs"),view,year:String(y),metric:key});
    if(code) query.set("profile",code);
    if(group) query.set("type",group);
    return "?"+query;
  };
  function renderTabs() {
    tabs.setAttribute("aria-label",t("England finances","Finance v Anglii"));
    tabs.innerHTML=`<a href="${esc(historyURL("authorities"))}" ${!isCouncils?'aria-current="page"':""}>${t("Local authorities","Místní samosprávy")}</a>
      <a href="${esc(historyURL("councils"))}" ${isCouncils?'aria-current="page"':""}>${t("Councils","Obce a rady")}</a>
      <a href="#payments">${t("Budgets & payments","Rozpočty a platby")} ↓</a>`;
  }
  renderTabs();
  section.textContent=t("Loading annual accounts…","Načítám roční výkazy…");
  function decodeAccounts(data,source,rows) {
    if(data?.schema!==1 || data.source_sha256!==source.data_sha256 || data.unit!=="GBP" ||
       !Array.isArray(data.fields) || new Set(data.fields).size!==data.fields.length ||
       Object.keys(measures()).some(k=>!data.fields.includes(k))) throw Error("Unexpected history schema");
    const years=new Map(), seen=new Set();
    for(const [y,code,name,kind,submitted,...values] of data.rows) {
      const id=y+"/"+code;
      if(!Number.isInteger(y)||y<2018||y>2026||!code||!name||seen.has(id)||!kind||
          !Object.hasOwn(scopeNames(),kind)||typeof submitted!=="boolean"||
          values.length!==data.fields.length||values.some(v=>v!==null&&(!submitted||!Number.isSafeInteger(v))))
        throw Error("Invalid authority record");
      seen.add(id);
      const metrics=new Map();
      data.fields.forEach((key,i)=>{
        if(values[i]!=null) metrics.set("RS_"+key+"_net_exp",{total:values[i]});
      });
      if(!years.has(y)) years.set(y,[]);
      years.get(y).push({code,name,scope:kind,submitted,metrics});
    }
    for(let y=2018;y<=2026;y++){
      const group=years.get(y);
      if(!group?.length) throw Error("Missing year");
      for(const k of data.fields) {
        const {amount,count}=aggregate(group,k);
        const control=data.controls[y][k];
        if(count!==control[0]||amount!==control[1]) throw Error("Annual control mismatch");
      }
    }
    const latest=years.get(2026).filter(r=>r.submitted);
    if(latest.length!==rows.length || rows.some(r=>!latest.some(item=>item.code===r.code &&
      item.metrics.get("RS_totsx_net_exp")?.total===r.metrics.get("RS_totsx_net_exp")?.total)))
      throw Error("Different outturn editions");
    return years;
  }
  async function accounts(meta,rows) {
    const entry=meta.history;
    if(!entry) return null;
    if(!/^[a-f0-9]{64}$/.test(entry.sha256)||entry.url!=="/data/international-municipalities/england-outturn/history/"+entry.sha256+".json")
      throw Error("Invalid history link");
    const response=await fetch(entry.url);
    if(!response.ok) throw Error("History unavailable");
    const bytes=await response.arrayBuffer();
    const hash=await crypto.subtle.digest("SHA-256",bytes);
    if(Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,"0")).join("")!==entry.sha256)
      throw Error("History hash mismatch");
    return decodeAccounts(JSON.parse(new TextDecoder().decode(bytes)),meta.source,rows);
  }
  function valueOf(row,k) {
    const n=row?.metrics.get("RS_"+k+"_net_exp")?.total;
    return n==null?null:funding.slice(1).includes(k)&&n!==0?-n:n;
  }
  function summaryFor(group,k) {
    const values=group.map(r=>valueOf(r,k)).filter(Number.isFinite);
    return {amount:values.length?values.reduce((a,b)=>a+b,0):null,count:values.length};
  }
  const exact=n=>n==null?"—":money(n);
  const delta=(a,b)=>a==null||b==null?"—":(a>b?"+":"")+money(a-b);
  function renderAccounts() {
    const {years,source,history}=outturn;
    const dates=[...years.keys()].sort((a,b)=>a-b);
    const names=scopeNames(),labels=measures();
    coverage.textContent=history?t("See what councils spent and how they paid for services from 2017/18 to 2025/26. Plans for 2026/27 are shown separately.",
      "Porovnejte výdaje a financování služeb od roku 2017/18 do roku 2025/26. Plány na rok 2026/27 uvádíme samostatně."):"";
    const keys=Object.keys(labels).filter(k=>history||years.get(2026).some(r=>valueOf(r,k)!=null));
    if(!keys.includes(metric)) metric="totsx";
    if(!years.has(year)) year=dates.at(-1);
    if(!Object.hasOwn(names,scope)) scope="";
    const people=new Map();
    for(const y of dates) for(const row of years.get(y)) people.set(row.code,row);
    const here=years.get(year);
    const own=here.find(r=>r.code===profile)||people.get(profile);
    if(!isCouncils) profile="";
    if(profile && !own) {
      section.innerHTML=`<p>${t("No annual returns found for this code.","Pro tento kód nejsou dostupné roční výkazy.")} <a href="${esc(historyURL("councils"))}">${t("Browse councils","Přehled samospráv")}</a></p>`;
      return;
    }
    const forYear=y=>(years.get(y)||[]).filter(r=>profile?r.code===profile:!scope||r.scope===scope);
    const group=forYear(year);
    const one=group[0];
    const title=profile?displayName(own):isCouncils?t("Compare councils","Srovnání samospráv"):names[scope];
    const totals=k=>summaryFor(group,k);
    const series=dates.map(y=>({label:fy(y),year:y,...summaryFor(forYear(y),metric)}));
    const previous=forYear(year-1);
    const current=totals(metric);
    const byCode=new Map(previous.map(r=>[r.code,r]));
    const shared=group.filter(r=>valueOf(r,metric)!=null && valueOf(byCode.get(r.code),metric)!=null);
    const change=shared.length?delta(summaryFor(shared,metric).amount,summaryFor(shared.map(r=>byCode.get(r.code)),metric).amount):null;
    const ranked=here.filter(r=>!scope||r.scope===scope).sort((a,b)=>
      (valueOf(b,metric)??-Infinity)-(valueOf(a,metric)??-Infinity)||a.name.localeCompare(b.name));
    const peers=profile?here.filter(r=>r.scope===own.scope&&valueOf(r,metric)!=null):[];
    const position=current.count&&peers.length?1+peers.filter(r=>valueOf(r,metric)>current.amount).length:null;
    const actualLink=(r,y)=>historyURL("councils",r.code,y,metric,r.scope);
    const field=(id,label,pairs)=>`<label>${label}<select data-custom-select="true" id="uk-${id}">${pairs.map(([v,n])=>option(v,n)).join("")}</select></label>`;
    const chosen=profile&&index?find(profile):null;
    const baseline=profile?historyURL("councils","",year,metric,own.scope):historyURL("councils");
    const line=(key)=>`<tr><th scope="row"><button type="button" data-measure="${key}">${labels[key]}</button></th>
      <td>${exact(totals(key).amount)}</td><td>${profile?exact(summaryFor(previous,key).amount):fmt(totals(key).count)}</td></tr>`;
    const accountTable=(caption,list)=>`<div class="uk-scroll"><table><caption>${caption}</caption><thead><tr>
      <th scope="col">${t("Measure","Ukazatel")}</th><th scope="col">${fy(year)}</th>
      <th scope="col">${profile?fy(year-1):t("Reporting","Počet výkazů")}</th></tr></thead><tbody>${list.map(line).join("")}</tbody></table></div>`;
    const annualTable=`<div class="uk-scroll"><table><caption>${t("Annual accounts","Roční výkazy")}</caption>
      <thead><tr><th scope="col">${t("Year","Rok")}</th><th scope="col">${labels[metric]}</th>
      ${["totsx","revenuetot","ctrtot","retainnndr","grantinaef"].filter(k=>k!==metric&&keys.includes(k)).map(k=>`<th scope="col">${labels[k]}</th>`).join("")}
      <th scope="col">${profile?t("Return","Výkaz"):t("Reporting this figure","Počet s údajem")}</th></tr></thead>
      <tbody>${series.slice().reverse().map(r=>`<tr ${r.year===year?'class="active"':""}><th scope="row"><button type="button" data-year="${r.year}">${r.label}</button></th>
        <td>${exact(r.amount)}</td>${["totsx","revenuetot","ctrtot","retainnndr","grantinaef"].filter(k=>k!==metric&&keys.includes(k)).map(k=>`<td>${exact(summaryFor(forYear(r.year),k).amount)}</td>`).join("")}
        <td>${profile?(forYear(r.year)[0]?.submitted?t("Filed","Podán"):forYear(r.year).length?t("Missing","Chybí"):"—"):fmt(r.count)}</td></tr>`).join("")}</tbody></table></div>`;
    const missing=profile&&!one?.submitted;
    const intro=profile?`${esc(names[own.scope])} · ${missing?t("No submitted return for this year","Pro tento rok chybí výkaz"):position?t("Ranked "+position+" of "+peers.length+" reporting this figure","Pořadí "+position+" z "+peers.length+" s údajem"):t("Figure unavailable","Údaj není dostupný")}`:
      t(fmt(current.count)+" of "+fmt(group.length)+" authorities in this group reported this figure.",fmt(current.count)+" z "+fmt(group.length)+" samospráv ve skupině uvedlo tento údaj.");
    renderTabs();
    const planned=chosen?.budget;
    const plans=planned?[["revenue",t("Day-to-day spending","Běžné výdaje")],["services",t("Services","Služby")],["capital",t("Investment","Investice")]]
      .map(([k,label])=>`<div><span>${label}</span><strong>${money(planned[k])}</strong></div>`).join(""):"";
    section.innerHTML=`
      <div class="uk-tools">
        ${field("year",t("Financial year","Rozpočtový rok"),dates.slice().reverse().map(y=>[y,fy(y)]))}
        ${profile?field("entity",t("Council","Samospráva"),[...people.values()].sort((a,b)=>a.name.localeCompare(b.name)).map(r=>[r.code,displayName(r)])):
          field("group",t("Authority type","Typ samosprávy"),Object.entries(names))}
        ${field("measure",t("Show","Ukazatel"),keys.map(k=>[k,labels[k]]))}
      </div>
      <div class="uk-account-head"><div><h2>${esc(title)}</h2><p>${intro}</p></div>
        <div class="uk-links">
        ${profile?`<a href="${esc(baseline)}">← ${t("Council rankings","Žebříčky samospráv")}</a>
          ${years.get(2026).some(r=>r.code===profile&&r.submitted)?`<a href="/municipal-compare.html?country=GBR&amp;detail=1&amp;a=${encodeURIComponent(profile)}&amp;lang=${t("en","cs")}">${t("Compare","Porovnat")} 2025/26 →</a>`:""}
          ${chosen?`<a href="${esc(href(chosen))}">${t("Budget and payments","Rozpočet a platby")} →</a>`:""}`:
          isCouncils?"":`<a href="${esc(baseline)}">${t("Rank councils","Seřadit samosprávy")} →</a>`}
        </div></div>
      <div class="uk-facts">${[metric,...["totsx","revenuetot","ctrtot","retainnndr","edu","asc"].filter(k=>k!==metric&&keys.includes(k)).slice(0,3)].map(k=>
        `<div><span>${labels[k]}</span><strong title="${exact(totals(k).amount)}">${compact(totals(k).amount)}</strong>
        <small>${profile?(compact(totals(k).amount)===exact(totals(k).amount)?fy(year):exact(totals(k).amount)):t(fmt(totals(k).count)+" reporting","Počet výkazů "+fmt(totals(k).count))}</small></div>`).join("")}</div>
      ${isCouncils&&!profile?`<div id="uk-league"><label>${t("Find a council","Hledat samosprávu")}<input type="search" placeholder="${t("Name or code","Název nebo kód")}"></label>
          <div class="uk-scroll"><table><caption></caption><thead><tr><th scope="col">#</th><th scope="col">${t("Council","Samospráva")}</th><th scope="col">${labels[metric]}</th><th scope="col">${t("Change in a year","Meziroční změna")}</th></tr></thead><tbody></tbody></table></div></div>`:""}
      ${history?`<div class="uk-trend"><div><h3>${labels[metric]} · ${fy(dates[0])}–${fy(dates.at(-1))}</h3>
        <p>${change?t("Change since "+fy(year-1)+(profile?"":" for the "+fmt(shared.length)+" authorities reporting in both years"),"Změna od "+fy(year-1)+(profile?"":" za stejné samosprávy ("+fmt(shared.length)+")"))+" <b>"+change+"</b>":t("No earlier comparable return.","Chybí předchozí srovnatelný výkaz.")}</p>
        <p>${t("Figures are in pounds at the prices of each year. Gaps mean no figure was reported.","Částky jsou v librách v cenách daného roku. Mezery označují chybějící údaje.")}</p>
        ${profile?"":`<p>${t("The chart includes every return available each year. Boundaries and reporting coverage change.","Graf zahrnuje všechny dostupné výkazy v daném roce. Hranice i pokrytí se mění.")}</p>`}</div>
        <div id="uk-trend-chart" data-psd-chart="english-authority-history"><div></div></div></div>
        ${annualTable}
        <h3>${t("How services are funded","Jak se financují služby")} · ${fy(year)}</h3>
        <p>${t("Council tax is the amount required from residents. Business rates and grants are shown as funding received. A negative figure means a payment back. These lines cover selected sources and do not add up to total spending.",
          "Místní daň vyjadřuje potřebnou částku od obyvatel. Daň z podnikatelských nemovitostí a dotace ukazujeme jako příjmy. Záporná částka znamená odvod. Vybrané zdroje nelze sčítat na celkové výdaje.")}</p>
        <div class="uk-ledgers">${accountTable(t("Funding sources","Zdroje financování"),funding)}${accountTable(t("Spending measures","Ukazatele výdajů"),["totsx","revenuetot","netrevexp"])}</div>
        <p>${t("Net service costs already deduct service income. Revenue expenditure includes other costs and adjustments. Net revenue expenditure also deducts grants. These three figures overlap.",
          "Čisté výdaje na služby již zohledňují příjmy ze služeb. Běžné výdaje obsahují také další náklady a úpravy. Čisté běžné výdaje zohledňují i dotace. Ukazatele se překrývají.")}</p>`:
        `<p>${t("Only 2025/26 submitted returns are available here. Earlier accounts and funding figures are unavailable.","Zde jsou dostupné pouze výkazy za rok 2025/26. Dřívější výkazy a zdroje financování nejsou dostupné.")}</p>`}
      ${isCouncils?accountTable(t("Spending by service","Výdaje podle služeb"),keys.filter(k=>!funding.includes(k)&&k!=="revenuetot"&&k!=="netrevexp")):""}
      ${planned?`<h3>${t("Budget plan","Plán rozpočtu")} · 2026/27</h3><div class="uk-facts uk-plan">${plans}</div>
        <p>${t("Services and day-to-day spending overlap. A dash means no return.","Výdaje na služby se překrývají s běžnými výdaji. Pomlčka označuje chybějící údaj.")} <a href="${esc(href(chosen))}">${t("Sources and payments","Zdroje a platby")} →</a></p>`:""}
      <details class="uk-notes"><summary>${t("Sources, coverage and calculations","Zdroje, pokrytí a výpočty")}</summary>
        <p>${t("We sum submitted returns for English general-purpose councils and the Greater London Authority, excluding separate police, fire and combined authorities. Official England estimates have different coverage. A dash means no value. Reorganised councils keep separate records under each official code.",
          "Sčítáme výkazy anglických samospráv a správy Velkého Londýna bez samostatných policejních, hasičských a sdružených orgánů. Oficiální odhady za Anglii mají odlišné pokrytí. Pomlčka značí chybějící údaj. Po změně kódu vedeme záznamy odděleně.")}</p>
        <p>${t("MHCLG Revenue Outturn, RS table. Source values in thousands of pounds are multiplied by 1,000. We reverse the sign for business rates and grants.","Výkaz MHCLG, tabulka RS. Částky v tisících liber násobíme tisícem. U dotací a daní z podnikatelských nemovitostí obracíme znaménko.")}</p>
        ${safeLink(source.landing_url,"MHCLG · Revenue Outturn")} · ${safeLink(source.metadata_url,t("Definitions","Definice"))}
        ${history?` · <a href="${esc(history.url)}" download>${t("Download annual accounts (JSON)","Stáhnout roční výkazy (JSON)")}</a>`:""}</details>`;
    const get=id=>section.querySelector("#uk-"+id);
    function refresh(focus) {
      const url=new URL(location.href);
      url.search=historyURL(isCouncils?"councils":"authorities",profile);
      if(selected) url.searchParams.set("council",selected);
      url.hash="";
      window.history.replaceState(null,"",url);
      renderOverview();
      get(focus)?.focus({preventScroll:true});
    }
    get("year").value=String(year);
    get("year").onchange=e=>{year=Number(e.target.value);refresh("year");};
    get("measure").value=metric;
    get("measure").onchange=e=>{metric=e.target.value;refresh("measure");};
    if(profile){
      get("entity").value=profile;
      get("entity").onchange=e=>{profile=e.target.value;scope=people.get(profile).scope;refresh("entity");};
    }else{
      get("group").value=scope;
      get("group").onchange=e=>{scope=e.target.value;refresh("group");};
    }
    for(const box of section.querySelectorAll(".uk-scroll")) {
      box.tabIndex=0;
      box.setAttribute("role","region");
      box.setAttribute("aria-label",box.querySelector("caption").textContent||t("Council rankings","Žebříčky samospráv"));
    }
    section.querySelectorAll("button[data-year],button[data-measure]").forEach(b=>b.onclick=()=>{
      if(b.dataset.year)year=Number(b.dataset.year);else metric=b.dataset.measure;
      refresh("measure");
      section.scrollIntoView();
    });
    if(get("league")){
      const search=get("league").querySelector("input");
      function list(){
        const term=search.value.toLowerCase().trim();
        const matches=ranked.map((r,i)=>({r,i})).filter(({r})=>(displayName(r)+" "+r.code).toLowerCase().includes(term));
        get("league").querySelector("caption").textContent=t("Councils","Samosprávy")+" · "+fmt(matches.length)+" · "+fy(year);
        get("league").querySelector("tbody").innerHTML=matches.map(({r,i})=>{
          const amount=valueOf(r,metric);
          return `<tr><td>${amount==null?"—":fmt(i+1)}</td><th scope="row"><a href="${esc(actualLink(r,year))}">${esc(displayName(r))}</a><small>${names[r.scope]}</small></th>
            <td>${exact(amount)}</td><td>${delta(amount,valueOf(byCode.get(r.code),metric))}</td></tr>`;
        }).join("")||`<tr><td colspan="4">${t("No matching council.","Žádné výsledky.")}</td></tr>`;
      }
      search.oninput=list;
      list();
    }
    trend?.destroy?.();
    if(history&&series.some(r=>r.count)){
      const host=get("trend-chart"),chartTitle=title+" · "+labels[metric];
      trend=window.PSDPlot.render(host.firstElementChild,{type:"line",rows:series,title:chartTitle,unit:"GBP",
        fields:[{key:"amount",label:labels[metric],color:"#17654e",format:money}],locale:t("en-GB","cs-CZ"),axisFormat:compact,animate:false,
        tableColumns:[{key:"label",label:t("Year","Rok")},{key:"amount",label:"GBP",numeric:true},{key:"count",label:t("Reporting","Počet"),numeric:true}]});
      window.PSDChart.register({el:host,slug:"english-authority-history",title:chartTitle,accessor:trend.accessor,
        embeddable:false,exports:["csv","png"],source:{name:source.publisher,url:source.landing_url,table:"Revenue Outturn · RS",definition:chartTitle,
          caveat:t("Nominal pounds. Reporting coverage varies.","Běžné ceny v librách. Pokrytí se mění.")}});
    }
  }
  const summaries=document.createElement("section");
  summaries.id="uk-overviews";
  summaries.hidden=true;
  document.getElementById("insights").before(summaries);
  const summaryLink=document.createElement("a");
  summaryLink.href="#uk-overviews";
  document.querySelector(".municipal-rail").prepend(summaryLink);
  summaryLink.hidden=true;

  function renderSummaries(rows,types,scopes,select,source) {
    const name=scope=>types[scope.toLowerCase()]||scope;
    const total=row=>row.metrics.get("RS_totsx_net_exp")?.total;
    const groups=["",...scopes].map(scope=>({
      scope,...aggregate(rows.filter(row=>!scope||row.scope===scope),"totsx")
    }));
    groups.sort((a,b)=>b.amount-a.amount);
    const councilName=r=>r.scope.toLowerCase()==="shire county"?r.name.replace(/ CC$/," County Council"):r.name;
    const previous=summaries.querySelector("input")?.value||"";
    const detail=r=>year!==2026?esc(historyURL("councils",r.code,year,metric,r.scope)):"/municipal-compare.html?country=GBR&amp;detail=1&amp;a="+encodeURIComponent(r.code)+"&amp;lang="+t("en","cs");
    summaryLink.hidden=summaries.hidden=false;
    summaryLink.textContent=t("By authority type","Podle typu");
    summaries.innerHTML=`
      <div class="uk-split">
        <div>
          <h2>${t("Local authorities","Místní samosprávy")}</h2>
          <p>${t("Net spending on services in "+fy(year)+". Select a row to see the authorities that reported it.",
            "Čisté výdaje na služby v roce "+fy(year)+". Vyberte typ samosprávy pro přehled obcí a služeb.")}</p>
          <table aria-label="${t("Net spending by authority type","Čisté výdaje podle typu samosprávy")}">
            <thead><tr><th scope="col">${t("Type","Typ")}</th><th scope="col">${t("Count","Počet")}</th><th scope="col">${t("Spent","Výdaje")}</th></tr></thead>
            <tbody>${groups.map(g=>`<tr><th scope="row"><button type="button" value="${esc(g.scope)}">${esc(name(g.scope))}</button></th>
              <td>${fmt(g.count)}</td><td title="${money(g.amount)}">${compact(g.amount)}</td></tr>`).join("")}</tbody>
          </table>
        </div>
        <div id="uk-council-overview">
          <h2>${t("Council spending","Výdaje samospráv")}</h2>
          <label><input type="search" aria-label="${t("Search councils","Hledat samosprávu")}" placeholder="${t("Search by council name or code","Hledat podle názvu nebo kódu")}"></label>
          <div class="uk-scope-note" role="status"></div>
          <div class="uk-actuals"></div>
          <button type="button" class="uk-expand">${t("Show all","Zobrazit vše")}</button>
        </div>
      </div>
      <p class="uk-method">${safeLink(source.landing_url,"MHCLG · Revenue Outturn "+fy(year))} ·
        ${t("We add up the net service spending each authority reported. Councils provide different services, so compare councils of the same type. Select a name to compare.",
          "Sčítáme vykázané čisté výdaje na služby. Samosprávy mají různé povinnosti. Kliknutím na název je porovnáte se samosprávami stejného typu.")}</p>`;
    const search=summaries.querySelector("input");
    const more=summaries.querySelector(".uk-expand");
    const buttons=summaries.querySelectorAll("th button");
    search.value=previous;
    let expanded=false;
    function list() {
      const term=search.value.trim().toLowerCase();
      const matches=rows.filter(r=>(!select.value||r.scope===select.value) &&
        (r.name+" "+councilName(r)+" "+r.code).toLowerCase().includes(term)).sort((a,b)=>
          (total(b)??-Infinity)-(total(a)??-Infinity)||a.name.localeCompare(b.name));
      for(const button of buttons) button.setAttribute("aria-pressed",String(select.value===button.value));
      summaries.querySelector(".uk-scope-note").textContent=name(select.value)+" · "+t(fmt(matches.length)+(matches.length===1?" result":" results"),"Počet výsledků: "+fmt(matches.length))+" · "+fy(year);
      summaries.querySelector(".uk-actuals").innerHTML=matches.length ?
        (expanded?matches:matches.slice(0,6)).map(r=>`<a href="${detail(r)}"><span>${esc(councilName(r))}
          ${r.name===name(r.scope)?"":`<small>${esc(name(r.scope))}</small>`}</span><strong title="${money(total(r))}">${compact(total(r))}</strong></a>`).join("") :
        t("No matches. Try another name or authority type.","Nic nenalezeno. Zkuste jiný název nebo typ.");
      more.hidden=matches.length<=6;
      more.textContent=expanded?t("Show fewer","Zobrazit méně"):t("Show all","Zobrazit vše")+" ("+fmt(matches.length)+")";
      more.setAttribute("aria-expanded",String(expanded));
    }
    for(const button of buttons) button.onclick=()=>{
      select.value=button.value;
      search.value="";
      select.dispatchEvent(new Event("change"));
      if(matchMedia("(max-width: 860px)").matches) summaries.querySelector("input").scrollIntoView({block:"center"});
      else summaries.querySelector('button[aria-pressed=true]')?.focus({preventScroll:true});
    };
    search.oninput=()=>{expanded=false;list();};
    more.onclick=()=>{expanded=!expanded;list();summaries.querySelectorAll(".uk-actuals a")[expanded?6:0]?.focus();};
    return ()=>{expanded=false;list();};
  }
  function renderOverview() {
    renderAccounts();
    const {years,source}=outturn;
    document.getElementById("insights-copy").textContent=t("Actual net spending in "+fy(year)+" by the selected authorities.","Skutečné čisté výdaje vybraných samospráv v roce "+fy(year)+".");
    const types=scopeNames();
    const rows=years.get(year).filter(r=>r.submitted);
    const previous=scope;
    const scopes=Object.keys(types).filter(Boolean);
    if(isCouncils) {
      document.getElementById("insights").hidden=true;
      document.querySelector('.municipal-rail a[href="#insights"]').hidden=true;
      return;
    }
    overview.innerHTML=`
      <div class="municipal-history-toolbar">
        <label><span>${t("Authority type","Typ samosprávy")}</span>
          <select id="uk-authority" data-custom-select="true">${["",...scopes].map(s=>option(s,types[s.toLowerCase()]||s)).join("")}</select>
        </label>
        <p id="uk-reporting" role="status"></p>
      </div>
      <div class="municipal-history-kpis"></div>
      <div id="uk-spending"></div>
      <p class="uk-method">${safeLink(source.landing_url,"MHCLG · Revenue Outturn "+fy(year))} ·
        ${t("Sums of submitted returns only. The service total comes from the reported total, including services outside the chart.",
             "Součty pouze za odevzdané výkazy. Celková částka pochází z výkazů a zahrnuje i služby mimo graf.")}</p>`;
    const select=overview.querySelector("select");
    select.value=previous||"";
    const refresh=renderSummaries(rows,types,scopes,select,source);
    function update() {
      const group=rows.filter(r=>!select.value||r.scope===select.value);
      const series=[
        ["totsx","Net service spending","Čisté výdaje na služby"],
        ["edu","Education","Školství"],["asc","Adult social care","Péče o dospělé"],
        ["csc","Children’s social care","Péče o děti"],["trans","Transport","Doprava"],
        ["phs","Public health","Veřejné zdraví"],["hous","Housing","Bydlení"],
        ["cul","Culture","Kultura"],["env","Environment","Životní prostředí"],
        ["plan","Planning","Plánování"],["cen","Central services","Centrální služby"],
        ["pol","Police","Policie"],["frs","Fire and rescue","Hasiči a záchranáři"],["oth","Other services","Ostatní služby"]
      ].map(([key,english,czech])=>({label:t(english,czech),...aggregate(group,key)}));
      const scope=select.selectedOptions[0].textContent;
      overview.querySelector("#uk-reporting").textContent=fy(year)+" · "+t("Actual spending","Skutečné výdaje")+" · "+
        t(group.length===1?"1 submitted return":fmt(group.length)+" submitted returns","Počet výkazů: "+fmt(group.length));
      overview.querySelector(".municipal-history-kpis").innerHTML=series.slice(0,4).map(s=>
        `<article><span>${s.label}</span><strong title="${money(s.amount)}">${compact(s.amount)}</strong>
          <small>${t(s.count===1?"1 authority":fmt(s.count)+" authorities","Počet samospráv: "+fmt(s.count))}</small></article>`).join("");
      plot?.destroy?.();
      const container=overview.querySelector("#uk-spending");
      container.innerHTML='<div class="municipal-history-chart" data-psd-chart="english-council-spending"><div></div></div>';
      const host=container.firstElementChild;
      const title=t("Net spending by service","Čisté výdaje podle služeb")+" · "+scope+" · "+fy(year);
      const services=series.slice(1).filter(s=>s.count).sort((a,b)=>b.amount-a.amount);
      if(!services.length){container.textContent=t("No figures for this group.","Pro tuto skupinu chybí údaje.");return;}
      plot=window.PSDPlot.render(host.firstElementChild,{
        type:"bar",title,locale:t("en-GB","cs-CZ"),rows:services,unit:"GBP",
        fields:[{key:"amount",label:t("Net spending","Čisté výdaje"),color:"#47735c",format:money}],
        valueLabels:true,valueLabelFormat:compact,axisFormat:compact,animate:false,
        tableColumns:[{key:"label",label:t("Service","Služba")},{key:"amount",label:"GBP",numeric:true},
          {key:"count",label:t("Authorities","Samosprávy"),numeric:true}]
      });
      window.PSDChart.register({el:host,slug:"english-council-spending",title,accessor:plot.accessor,
        embeddable:false,exports:["csv","png"],source:{name:source.publisher,url:source.landing_url,
          table:"Revenue Outturn · RS · "+fy(year),definition:title,
          caveat:t("Missing returns excluded.","Chybějící výkazy nejsou zahrnuty.")}});
    }
    select.onchange=()=>{
      scope=select.value;
      section.querySelector("#uk-group").value=scope;
      section.querySelector("#uk-group").dispatchEvent(new Event("change"));
    };
    refresh();
    update();
  }
  async function loadOverview() {
    overview.textContent=t("Loading spending by service…","Načítám výdaje podle služeb…");
    try {
      const {native,indexURL,files,readRelease}=await import("/lib/municipal-releases.mjs?v=a4d880cb6cfba95f1db6468ff8f184e30c83b8d39d56e64b3cc26cee73e2ecd1");
      const id=native.GBR;
      const response=await fetch(indexURL(id),{cache:"no-cache"});
      if(!response.ok) throw Error();
      const meta=await response.json();
      const rows=await readRelease("GBR",id,files(meta,"GBR",id),undefined,()=>{});
      const control=meta.coverage.control_totals;
      for(const key of ["totsx","edu"]) {
        const {amount,count}=aggregate(rows,key);
        const col="RS_"+key+"_net_exp";
        if(count!==control.available_returns[col] || amount!==Number(control.sums_gbp_thousands[col])*1000)
          throw Error("Outturn total mismatch");
      }
      await window.PSDPlotReady;
      const archive=await accounts(meta,rows).catch(()=>null);
      const years=archive||new Map([[2026,rows.map(r=>({...r,scope:r.scope.toLowerCase(),submitted:true}))]]);
      outturn={years,source:meta.source,history:archive?meta.history:null};
      if(isCouncils) document.body.classList.add("uk-councils-view");
      renderOverview();
      if(location.hash==="#payments" && index && window.scrollY>0) panel.scrollIntoView();
    } catch {
      section.textContent="";
      outturn=null;
      overview.innerHTML=`<p>${t("Service figures are temporarily unavailable.","Výdaje podle služeb nyní nejsou dostupné.")}</p>
        <button type="button">${t("Retry","Zkusit znovu")}</button>`;
      overview.querySelector("button").onclick=loadOverview;
    }
  }
  function renderRankings() {
    const councils=index.councils.filter(c=>c.nation==="ENG");
    const groups=[
      ["revenue","Day-to-day spending","Běžné výdaje"],
      ["services","Service expenditure","Výdaje na služby"],
      ["capital","Planned investment","Plán investic"]
    ];
    const cards=groups.map(([field,english,czech])=>{
      const sorted=councils.filter(c=>c.budget[field]!=null && String(c.budget[field]).trim() && Number.isFinite(Number(c.budget[field])))
        .sort((a,b)=>b.budget[field]-a.budget[field]);
      if(!sorted.length) return "";
      const sum=sorted.reduce((n,c)=>n+Math.round(Number(c.budget[field])*100),0)/100;
      const maximum=Math.max(1,sorted[0].budget[field]);
      return `<article class="municipal-ranking-card"><header><span>${t(english,czech)}</span>
        <strong class="uk-budget-sum" title="${money(sum)}">${compact(sum)}</strong><small>${t("Councils reporting","Počet samospráv")} · ${fmt(sorted.length)}</small></header>
        <ol>${sorted.slice(0,5).map((c,i)=>{
          const amount=Number(c.budget[field]);
          return `<li><a href="${esc(href(c))}" data-code="${esc(c.code)}">
            <span class="municipal-rank-number">${String(i+1).padStart(2,"0")}</span>
            <span class="municipal-rank-name"><strong>${esc(c.name)}</strong></span>
            <i><b style="width:${Math.max(0,amount)/maximum*100}%"></b></i>
            <em title="${money(amount)}">${compact(amount)}</em></a></li>`;
        }).join("")}</ol></article>`;
    }).join("");
    rankings.hidden=!cards;
    rankings.innerHTML=`<div class="section-heading"><h2>${t("Council budgets","Rozpočty samospráv")} · 2026/27</h2>
      <p>${t("Each column shows the total for reporting councils and the five largest plans. The measures overlap, so keep the totals separate.",
        "Každý sloupec ukazuje součet vykázaných plánů a pět největších rozpočtů. Ukazatele se překrývají, proto částky nesčítejte.")}</p></div>
      <div class="municipal-ranking-grid">${cards}</div>`;
    const sources=(index.sources.ENG||[]).filter(([title])=>title.startsWith("MHCLG")).map(([title,url])=>safeLink(url,title)).filter(Boolean);
    if(sources.length) rankings.insertAdjacentHTML("beforeend",`<details class="uk-method"><summary>${t("Budget sources","Zdroje rozpočtů")}</summary>${sources.join("<br>")}</details>`);
    rankings.onclick=openLink;
    rankLink.hidden=!cards;
    rankLink.textContent=t("Budget rankings","Žebříčky rozpočtů");
    nav.textContent=t("Find a council","Hledat samosprávu");
    document.querySelector('.municipal-rail a[href="#insights"]').after(rankLink,nav);
  }
  nav.onclick=e=>{
    if(!council||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
    e.preventDefault();
    showDirectory();
    $("find").focus();
  };
  const grid=document.getElementById("country-municipality-grid");
  async function start(){
    try {
      const response=await fetch(api);
      if(!response.ok) throw Error();
      const doc=await response.json();
      if(!doc.councils?.length) throw Error();
      index=doc;
      renderRankings();
      render();linkCards();
      if(outturn&&isCouncils&&profile) renderAccounts();
      if(location.hash==="#payments") panel.scrollIntoView();
    }catch{
      panel.innerHTML='<p>'+t("Council disclosures are temporarily unavailable.","Položky samospráv nyní nejsou dostupné.")+'</p><button id="uk-retry" type="button">'+t("Retry","Zkusit znovu")+'</button>';
      $("retry").onclick=start;
    }
  }
  new MutationObserver(()=>{if(index)linkCards();}).observe(grid,{childList:true});
  new MutationObserver(()=>{
    renderTabs();
    if(outturn) renderOverview();
    if(!index) return;
    renderRankings();
    render();
    if(council) sync();
  })
    .observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
  loadOverview();
  start();
})();
