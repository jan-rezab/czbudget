import {record, put} from "./municipal-comparison.mjs?v=5b39ce3d195fd4b26bf95dda800e78913c5ba77d2b6633b6015d00bc73f16c19";

const root = "/data/international-municipalities/";
export const munifi = {
  "munifi-detail": "SVN IRL LVA AUT BEL BGR EST HRV HUN ISL LTU MLT PRT SVK ROU".split(" "),
  "munifi-eu-detail-2024": "DEU ESP FIN SWE POL FRA ITA NLD DNK CZE".split(" "),
};
export const native = {
  POL:"poland-rbnds/2026-q3", DNK:"denmark-budk32/2026", IRL:"ireland-2026",
  GBR:"england-outturn/2025-26", SVN:"slovenia-outturn-2025",
};
export const indexURL = id => root + id + "/index.v1.json";

export function files(data,iso,id) {
  const part = "detail-"+iso.toLowerCase();
  const oecd = munifi[id]?.includes(iso);
  const key = {POL:"municipal_returns_csv",DNK:"adopted_budget_csv",IRL:"councils-01.csv",GBR:"csv",SVN:"actual-01.csv"}[iso];
  const list = Object.entries(data.downloads).filter(([k]) => oecd ?
    k.startsWith(part+"-") && k.endsWith(".csv") : k === key && native[iso] === id).map(([,v])=>v);
  const coverage = oecd ? data.coverage[part] : data.coverage[iso==="IRL"?"councils":"actual"] || data.coverage;
  if (iso==="POL" && !oecd && data.period_end!=="2026-09-30") throw Error("Wrong quarter");
  if (!list.length || list.some(x=>!x.url.startsWith(root+id+"/") || !/^[\w./-]+\.csv$/.test(x.url) ||
      x.url.includes("..") || !Number.isSafeInteger(x.bytes) || x.bytes <= 0) ||
      !Number.isInteger(coverage.accepted_rows)) throw Error("Invalid release");
  return {list,count:coverage.accepted_rows,units:coverage.distinct_units || coverage.municipalities};
}

// Published CSVs can contain quoted commas, escaped quotes and embedded line breaks.
export function fields(line) {
  if (!line.includes('"')) return line.split(",");
  const out = [];
  let quoted = false, s = "";
  for (let i=0;i<line.length;i++) {
    const c=line[i];
    if (c === '"') {
      if (quoted && line[i+1] === '"') { s+='"'; i++; }
      else quoted=!quoted;
    } else if (c === "," && !quoted) { out.push(s); s=""; }
    else s+=c;
  }
  return quoted ? null : [...out,s];
}

const amount = s => {
  if (!s?.trim() || !Number.isFinite(Number(s))) throw Error("Bad amount");
  return Number(s);
};
export function parser(iso,id, ytd=false) {
  const rows = new Map(), oecd = munifi[id]?.includes(iso);
  const year = oecd ? (iso==="ROU"?2023:2024) : iso==="SVN"?2025:2026;
  const stage = oecd || iso==="SVN" || iso==="GBR" ? "actual" :
    iso==="POL" ? (ytd?"janSep":"q3Plan") : "enacted";
  let count = 0;
  function get(code,name,currency,scope="") {
    if (!rows.has(code)) rows.set(code,record(code,name,year,currency,stage,scope));
    const r=rows.get(code);
    if (r.name!==name || r.currency!==currency || r.scope!==scope) throw Error("Conflicting unit");
    return r;
  }
  function consume(v,h) {
    if (v.length!==h.length) throw Error("Wrong column count");
    count++;
    if (oecd) {
      const [country,code,name,,y,measure,,,,status,currency,n,key]=v;
      if (country!==iso || Number(y)!==year || status!=="A" || h[12]!=="cofog") throw Error("Wrong OECD scope");
      if (measure==="E1") put(get(code,name,currency),key==="_T"?"expenditure":key,amount(n));
      if (measure==="R1" && key==="_T") put(get(code,name,currency),"revenue",amount(n));
    } else if (iso==="POL") {
      if (h[0]!=="teryt" || h[8]!=="expenditure_plan_pln" || h[15]!=="capital_expenditure_actual_ytd_pln")
        throw Error("Wrong Polish return");
      const row=get(v[0],v[1],"PLN",v[2]);
      for (const [k,i] of [["revenue",6],["expenditure",8],["balance",10]]) put(row,k,amount(v[i+Number(ytd)]));
      if (ytd) {
        put(row,"expenditure",amount(v[14]),"","current");
        put(row,"expenditure",amount(v[15]),"","capital");
      }
    } else if (iso==="DNK") {
      const [code,name,key,label,dranst,kind,side,y,n]=v;
      if (y!=="2026" || h[8]!=="amount_dkk_thousands") throw Error("Wrong Danish plan");
      if (kind==="UE" && side==="expenditure" && ["1","3"].includes(dranst))
        put(get(code,name,"DKK"),key,amount(n)*1000,label,dranst==="1"?"current":"capital");
    } else if (iso==="IRL") {
      const [name,y,key,,,n]=v;
      if (y!=="2026" || h[5]!=="eur") throw Error("Wrong Irish plan");
      if (key==="gross_expenditure") put(get(name,name,"EUR"),"expenditure",amount(n));
    } else if (iso==="SVN") {
      const [code,name,y,side,key,label,,,n]=v;
      if (y!=="2025" || h[8]!=="eur") throw Error("Wrong Slovenian return");
      if (side==="expenditure") put(get(code,name,"EUR"),key==="II."?"expenditure":key,amount(n),label);
    } else if (iso==="GBR") {
      if (v[0]!=="202603" || v[4]!=="submitted" || h[1]!=="ONS_code") throw Error("Wrong English return");
      const row = get(v[1],v[3],"GBP",v[6]);
      for (const k of ["totsx","edu","trans","csc","asc","phs","hous","cul","env","plan","cen"]) {
        const col="RS_"+k+"_net_exp", n=v[h.indexOf(col)];
        if (n?.trim() && Number.isFinite(Number(n))) put(row,col,amount(n)*1000);
      }
    }
  }
  return {consume, finish(expected) {
    if (expected.count!==count || !rows.size || expected.units && expected.units!==rows.size)
      throw Error("Partial release");
    for (const r of rows.values()) {
      if (oecd && (!r.metrics.has("expenditure") || !r.metrics.has("revenue"))) throw Error("Missing headline");
      if (!oecd && iso==="DNK") for (const cell of r.metrics.values())
        if (Number.isFinite(cell.current) && Number.isFinite(cell.capital)) cell.total=cell.current+cell.capital;
    }
    return [...rows.values()];
  }};
}

// Stream a requested country only. Never display results from an incomplete multipart release.
export async function readRelease(iso,id,expected,signal,progress,ytd=false) {
  const reader=parser(iso,id,ytd);
  const total=expected.list.reduce((s,v)=>s+v.bytes,0);
  let done=0, last=performance.now();
  for (const file of expected.list) {
    const response=await fetch(file.url,{signal});
    if (response.status!==200) throw Error("Unavailable CSV");
    let bytes=0, carry="", pending="", header;
    const decoder=new TextDecoder("utf-8",{fatal:true});
    function line(s) {
      if (!s && !pending) return;
      const v=fields(pending+s);
      if (!v) { pending+=s+"\n"; return; }
      pending="";
      if (!header) header=v;
      else reader.consume(v,header);
    }
    const stream=response.body.getReader();
    try {
      while (true) {
        const chunk=await stream.read();
        if (chunk.done) break;
        bytes+=chunk.value.byteLength;
        if (bytes>file.bytes) throw Error("Unexpected size");
        const parts=(carry+decoder.decode(chunk.value,{stream:true})).split(/\r?\n/);
        carry=parts.pop();
        for (const s of parts) line(s.replace(/\r$/,""));
        if (performance.now()-last>60) {
          progress((done+bytes)/total);
          await new Promise(resolve=>setTimeout(resolve,0));
          last=performance.now();
        }
      }
      line((carry+decoder.decode()).replace(/\r$/,""));
      if (pending || bytes!==file.bytes) throw Error("Incomplete CSV");
      done+=bytes;
    } finally { await stream.cancel().catch(()=>{}); }
  }
  return reader.finish(expected);
}
