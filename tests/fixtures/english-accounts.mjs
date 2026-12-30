import {createHash} from "node:crypto";

// Fictional authorities. Each test also exercises a missing return and a reported zero.
export function accountFixture() {
  const fields="totsx revenuetot netrevexp ctrtot retainnndr grantrsg grantinaef grantoutaef edu asc csc trans phs hous cul env plan cen pol frs oth".split(" ");
  const prefix="/data/international-municipalities/england-outturn/";
  const csvURL=prefix+"2025-26/fixture.csv";
  const csv="year_ending,ONS_code,LA_LGF_code,LA_name,status,LA_class,LA_subclass,RS_totsx_net_exp,RS_edu_net_exp\n"+
    "202603,E07000991,A,Ashfield Example,submitted,District,Shire District,108,0\n"+
    "202603,E09000992,B,North Example,submitted,London,London,200,30\n";
  const data={schema:1,source_sha256:"fixture",unit:"GBP",fields,rows:[],controls:{}};
  for(let i=0;i<9;i++){
    const year=2018+i;
    const rows=[["E07000991","Ashfield Example","shire district",true,100000+i*1000,91000,71000,51000,-21000,-1000,-20000,-3000,0],
      ["E09000992","North Example","london",i!==7,i===7?null:200000,null,null,null,null,null,null,null,i===7?null:30000]];
    for(const row of rows) {
      while(row.length<4+fields.length) row.push(null);
      data.rows.push([year,...row]);
    }
    data.controls[year]=Object.fromEntries(fields.map((key,j)=>{
      const values=rows.map(r=>r[4+j]).filter(Number.isFinite);
      return [key,[values.length,values.length?values.reduce((a,b)=>a+b):null]];
    }));
  }
  const bytes=JSON.stringify(data);
  const sha256=createHash("sha256").update(bytes).digest("hex");
  const history={url:prefix+"history/"+sha256+".json",sha256};
  const meta={coverage:{accepted_rows:2,control_totals:{sums_gbp_thousands:{RS_totsx_net_exp:"308",RS_edu_net_exp:"30"},
    available_returns:{RS_totsx_net_exp:2,RS_edu_net_exp:2}}},history,
    source:{publisher:"Sample",data_sha256:"fixture",landing_url:"https://example.org/returns",metadata_url:"https://example.org/metadata"},
    downloads:{csv:{url:csvURL,bytes:Buffer.byteLength(csv)}}};
  return {[prefix+"2025-26/index.v1.json"]:JSON.stringify(meta),[csvURL]:csv,[history.url]:bytes};
}
