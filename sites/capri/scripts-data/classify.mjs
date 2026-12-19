import fs from "node:fs";
const j = JSON.parse(fs.readFileSync("catalog.json","utf8"));
const WATER = /\b(barca|barche|yacht|motoscafo|gozzo|gommone|vela|veliero|crociera|catamarano|boat|boats|sail|sailing|cruise|speedboat|imbarcazione|aliscafo|aliscafi|traghetto|ferry|hydrofoil|tender|cruiser|boat tour)\b/i;
const OFF = /\b(sicilia|taormina|catania|scopello|castellammare del golfo|spalato|split|croazia|gaeta|sperlonga|maratea|palinuro|marina di camerota|sant'angelo|la valletta|malta|procida)\b/i;
const sIt = a => [a.title,a.abstract,(a.highlights||[]).join(" "),(a.inclusions||[]).join(" "),(a.itinerary||[]).map(s=>s.title+" "+(s.description||"")).join(" ")].join(" ");
const depCity = a => (a.listing_url||"").match(/getyourguide\.com\/it-it\/([^/]+?)-l\d+\//)?.[1] ?? null;
const rows = j.activities.map(a=>({id:a.id,title:a.title,type:a.activity_type,cat:a.category,url:a.listing_url,dep:depCity(a),
  water: WATER.test(sIt(a)), off: OFF.test(a.title+" "+a.abstract+" "+a.listing_url)}));
const boat = rows.filter(r=>r.water && !r.off);
console.log("total",rows.length,"water",rows.filter(r=>r.water).length,"water&!off",boat.length,"off",rows.filter(r=>r.off).length);
console.log("types in boat:", JSON.stringify(boat.reduce((o,r)=>(o[r.type]=(o[r.type]||0)+1,o),{})));
console.log("sample non-water tours (guided city):", rows.filter(r=>!r.water&&!r.off).slice(0,8).map(r=>r.title).join(" | "));
console.log("sample off:", rows.filter(r=>r.off).slice(0,10).map(r=>r.title).join(" | "));
console.log("boat with tag transfer/ticket:", boat.filter(r=>["transfer","entryTicket","hopOnHopOff"].includes(r.type)).map(r=>r.title).join(" | "));
fs.writeFileSync("boat_rows.json", JSON.stringify(boat,null,1));
