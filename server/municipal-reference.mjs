// Display-only lookups of previously published official tables. Only the
// reviewed editions below can be shown. No URL, filters or place names from
// the request reach the publisher. No writes, ingestion or warehouse changes.
import {shareInFlight} from "./in-flight.mjs";
import {FranceLinesError} from "./france-municipal-lines.mjs";

const czech = code => "https://data.csu.gov.cz/api/dotaz/v1/data/sady/OBY01B01/hodnoty/9379W?verze=6&kodyDimenzi=CasR,POHL2,UZ25&kodyPolozek=2025,0,"+code;
const dutch = "https://opendata.cbs.nl/ODataApi/OData/03759ned/";
const filter = "Geslacht eq 'T001038' and Leeftijd eq '10000' and BurgerlijkeStaat eq 'T001019' and startswith(RegioS,'GM') and Perioden eq '2025JJ00'";
const sources = {
  CZE:[czech("500127"),czech("500151")],
  NOR:["https://data.ssb.no/api/pxwebapi/v2/tables/07459/data?lang=en&valueCodes[Region]=*&valueCodes[Tid]=2025&valueCodes[ContentsCode]=Personer1&outputFormat=json-stat2"],
  SWE:["https://api.scb.se/OV0104/v2beta/api/v2/tables/TAB6481/data?lang=en&valueCodes[Region]=*&valueCodes[Forandringar]=100&valueCodes[Period]=hel&valueCodes[Kon]=TotSa&valueCodes[Tid]=2025&valueCodes[ContentsCode]=000007TB&outputFormat=json-stat2"],
  NLD:[dutch+"TableInfos",dutch+"TypedDataSet?$filter="+encodeURIComponent(filter)+"&$select=RegioS,Perioden,BevolkingOp1Januari_1"],
};

async function read(url,fetchImpl) {
  const response = await fetchImpl(url,{signal:AbortSignal.timeout(4500),redirect:"error",headers:{accept:"application/json"}});
  if (!response.ok) throw Error("Reference unavailable");
  const parts=[];
  let size=0;
  for await (const chunk of response.body) {
    size+=chunk.byteLength;
    if (size>512000) throw Error("Reference too large");
    parts.push(chunk);
  }
  return JSON.parse(Buffer.concat(parts).toString("utf8"));
}

export async function publishedReference(country,fetchImpl=fetch,year=2025) {
  if (!Object.hasOwn(sources,country) || (year!==2025 && !(country==="NLD" && year===2024))) throw new FranceLinesError(400,"invalid_country","Unknown population reference.");
  const urls=sources[country].map(u=>u.replace("2025JJ00",year+"JJ00"));
  const [first,second]=await Promise.all(urls.map(url=>read(url,fetchImpl)));
  const people=Object.create(null);
  const add=(code,value)=>{
    if (!Number.isSafeInteger(value) || value<=0) return;
    if (Object.hasOwn(people,code)) throw Error("Ambiguous population");
    people[code]=value;
  };
  if (country==="CZE") {
    // Official municipality IDs, distinct from the former military districts.
    for (const [data,ico,id] of [[first,"04498691","500127"],[second,"04498712","500151"]]) {
      const dims=new Map(data.dimenze.map(d=>[d.variantaDimenze.kod,d.polozkaDimenze]));
      if (data.ukazatel.kod!=="9379W" || dims.get("CasR")?.kod!=="2025" ||
        dims.get("POHL2")?.kod!=="0" || dims.get("UZ25")?.kodUrovne!=="OBEC" ||
        dims.get("UZ25")?.kod!==id) throw Error("Wrong geographic scope");
      add(ico,data.ciselnaHodnota);
    }
  } else if (country==="NLD") {
    if (first.value[0].Modified!=="2026-06-23T02:00:00" || second["odata.nextLink"] || second["@odata.nextLink"])
      throw Error("Unreviewed CBS edition");
    for (const row of second.value) {
      if (!/^GM[0-9]{4}$/.test(row.RegioS) || row.Perioden!==year+"JJ00") throw Error("Wrong CBS scope");
      add(row.RegioS.slice(2),row.BevolkingOp1Januari_1);
    }
  } else {
    const norway=country==="NOR";
    const edition=norway?"2026-02-25T07:00:00Z":"2026-11-11T07:00:00Z";
    const dims=norway?{ContentsCode:"Personer1",Tid:"2025"}:
      {Forandringar:"100",Period:"hel",Kon:"TotSa",ContentsCode:"000007TB",Tid:"2025"};
    if (first.updated!==edition || first.id[0]!=="Region" || first.id.length!==1+Object.keys(dims).length ||
        first.size[0]!==first.value.length || first.size.slice(1).some(n=>n!==1) ||
        Object.entries(dims).some(([k,v])=>first.dimension[k]?.category.index[v]!==0))
      throw Error("Wrong statistical table or edition");
    for (const [code,index] of Object.entries(first.dimension.Region.category.index)) {
      if (/^[0-9]{4}$/.test(code)) add(code,first.value[index]);
    }
  }
  if (Object.keys(people).length < ({CZE:2,NOR:350,NLD:340,SWE:290})[country]) throw Error("Incomplete reference");
  return {country,year,date:country==="CZE"?"2025-07-01":country==="SWE"?"2025-12-31":year+"-01-01",people,urls};
}

const pending=new Map(),cache=new Map();
export async function reference(country,year=2025) {
  const key=country+":"+year;
  const hit=cache.get(key);
  if (hit?.expires>Date.now()) return hit.value;
  return shareInFlight(pending,key,async()=>{
    try {
      const value=await publishedReference(country,fetch,year);
      cache.set(key,{value,expires:Date.now()+3600000});
      return value;
    } catch (error) {
      if (error instanceof FranceLinesError) throw error;
      const value={country,unavailable:true};
      cache.set(key,{value,expires:Date.now()+60000});
      return value;
    }
  });
}
