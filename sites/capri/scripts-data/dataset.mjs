import fs from "node:fs";
const j = JSON.parse(fs.readFileSync("catalog.json","utf8"));
const WATER = /\b(barca|barche|yacht|motoscafo|gozzo|gommone|vela|veliero|crociera|catamarano|boat|boats|sail|sailing|cruise|speedboat|imbarcazione|aliscafo|aliscafi|traghetto|ferry|hydrofoil|tender|cruiser)\b/i;
const OFF = /\b(sicilia|taormina|catania|scopello|castellammare del golfo|spalato|split|croazia|gaeta|sperlonga|maratea|palinuro|marina di camerota|sant'angelo|la valletta|malta|procida|ischia|riviera dei ciclopi|ciclopi|costa del mito|ragusa|siracusa|palermo|cefal)\b/i;
const sIt = a => [a.title,a.abstract,(a.highlights||[]).join(" "),(a.inclusions||[]).join(" "),(a.itinerary||[]).map(s=>s.title+" "+(s.description||"")).join(" ")].join(" ");
const cityOf = u => { const m=(u||"").match(/getyourguide\.com\/it-it\/(.+?)-l\d+\//); return m?m[1]:null; };
const CITY = {"comune-di-napoli":"Napoli","comune-di-sorrento":"Sorrento","isola-di-capri":"Capri","comune-di-positano":"Positano","amalfi":"Amalfi","comune-di-amalfi":"Amalfi","marina-piccola":"Sorrento","marina-grande-capri":"Capri","anacapri":"Anacapri","comune-di-furore":"Furore","comune-di-ravello":"Ravello","comune-di-praiano":"Praiano","comune-di-maiori":"Maiori","comune-di-cetara":"Cetara","nerano":"Nerano","salerno":"Salerno","roma":"Roma","matermania":"Sorrento","piano-di-sorrento":"Piano di Sorrento","comune-di-conca-dei-marini":"Conca dei Marini","italia":"Italia","italia-meridionale":"Italia","campania":"Campania","costiera-amalfitana":"Costiera Amalfitana","golfo-di-napoli":"Golfo di Napoli","faraglioni-di-capri":"Capri","vietri-sul-mare":"Vietri sul Mare","comune-di-portici":"Portici","castellammare-di-stabia":"Castellammare di Stabia","pompei-campania":"Pompei","comune-di-torre-annunziata":"Torre Annunziata","comune-di-forio":"Forio"};
const out = [];
for (const a of j.activities) {
  const water = WATER.test(sIt(a)), off = OFF.test(a.title+" "+a.abstract+" "+a.listing_url);
  if (!water || off) continue;
  const slug = cityOf(a.listing_url);
  out.push({
    id: a.id, titleIt: a.title, abstractIt: a.abstract, url: a.listing_url,
    departureSlug: slug, departure: CITY[slug?.replace(/-l\d+$/,"")] ?? slug,
    price: a.price?.amount, priceUnit: a.price?.unit, currency: a.price?.currency,
    rating: a.rating?.average ?? null, reviewCount: a.rating?.count ?? 0,
    duration: a.duration, activityType: a.activity_type, category: a.category,
    photo: a.media?.[0]?.url ?? null, badges: a.badges ?? [], highlights: a.highlights ?? [],
    inclusions: a.inclusions ?? [], operator: a.supplier?.name ?? null, operatorId: a.supplier?.id ?? null,
    operatorLogo: a.supplier?.logo_url ?? null, operatorReviews: null,
    text: sIt(a).toLowerCase(),
  });
}
fs.writeFileSync("tours.json", JSON.stringify(out));
const c = o => Object.entries(o).sort((a,b)=>b[1]-a[1]);
const by = {}; out.forEach(t=>by[t.departure]=(by[t.departure]||0)+1);
console.log("tours:", out.length);
console.log("departures:", c(by).map(([k,v])=>`${k}:${v}`).join(", "));
console.log("missing photo:", out.filter(t=>!t.photo).length, "missing price:", out.filter(t=>t.price==null).length, "currencies:", [...new Set(out.map(t=>t.currency))]);
const themes = { tramonto:/tramonto|sunset/i, grotta:/grotta azzurra|blue grotto|grotte/i, privato:/privat|private/i, piccoli:/piccol[oi] grupp|small group|ristrett/i, pranzo:/pranzo|lunch/i, snorkel:/snorkel|nuot|swim|bagno/i, gommone:/gommone|rib\b/i, vela:/\bvela\b|sail|veliero|gozzo/i, aperitivo:/aperitiv|prosecco|drink|bevand|limoncello/i, faraglioni:/faraglion/i, positano:/positano/i, amalfi:/amalfi|costiera/i, notte:/notte|night|serata|cena/i };
for (const [k,re] of Object.entries(themes)) console.log("theme", k, out.filter(t=>re.test(t.titleIt+" "+t.abstractIt)).length);
