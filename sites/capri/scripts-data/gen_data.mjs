import fs from "node:fs";
const t = JSON.parse(fs.readFileSync("tours_site.json","utf8"));
const en = new Map(); for (const f of ["en_a.tsv","en_b.tsv"]) for (const line of fs.readFileSync(f,"utf8").split("\n")) { const [id,...r]=line.split("\t"); if(id&&r.length) en.set(String(id), r.join("\t").trim()); }
const slugDep = s => (s||"altro").replace(/-l\d+$/,"").replace(/^comune-di-/,"");
const DEP = {"Sorrento":"sorrento","Napoli":"napoli","Capri":"capri","Positano":"positano","Anacapri":"anacapri","Amalfi":"amalfi","Salerno":"salerno","Roma":"roma","Italia":"italia","Furore":"furore","Nerano":"nerano","Campania":"campania","Ravello":"ravello","Pompei":"pompei","Maiori":"maiori","Vietri sul Mare":"vietri-sul-mare","Castellammare di Stabia":"castellammare-di-stabia","Costiera Amalfitana":"costiera-amalfitana","Piano di Sorrento":"piano-di-sorrento","Cetara":"cetara","Praiano":"praiano","Portici":"portici","Torre Annunziata":"torre-annunziata","Conca dei Marini":"conca-dei-marini"};
const rows = t.map(x => {
  const dep = x.departure;
  const depKey = DEP[dep] ?? slugDep(x.departureSlug);
  const img = (x.photo||"").replace("format=auto,fit=crop,gravity=auto,quality=85,width=1200","format=auto,quality=60,width=800,dpr=1");
  return { id:String(x.id), titleIt:x.titleIt, titleEn:en.get(String(x.id)), price:Math.round(x.price), currency:"EUR", unit:x.priceUnit??"a persona",
    rating: x.rating==null?null:Number(x.rating.toFixed(1)), reviewCount:x.reviewCount, duration:x.duration??"", departure:dep, departureKey:depKey,
    photo:img, sourceUrl:x.url, operator:x.operator, operatorId:x.operatorId };
});
const TH = {
  grotta: /grotta azzurra|blue grotto/i, vela: /\bvela\b|sailing|sail|gozzo/i, tramonto: /tramonto|sunset/i,
  gommone: /gommone|\brib\b|\bnoleggio\b.*gommone|gommone/i, pranzo: /pranzo|lunch/i,
};
const themes = Object.fromEntries(Object.entries(TH).map(([k,re])=>[k, rows.filter(r=>re.test(r.titleIt+" "+r.titleEn)).map(r=>r.id)]));
const by = {}; rows.forEach(r=>by[r.departureKey]=(by[r.departureKey]||0)+1);
fs.writeFileSync("site_rows.json", JSON.stringify({rows,themes,by},null,1));
console.log("rows:",rows.length,"themes:",Object.fromEntries(Object.entries(themes).map(([k,v])=>[k,v.length])));
console.log("departures:", Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+":"+v).join(", "));
console.log("sample:", JSON.stringify(rows[0]).slice(0,400));
