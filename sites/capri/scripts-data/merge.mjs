import fs from "node:fs";
const t = JSON.parse(fs.readFileSync("tours_final.json","utf8"));
const en = new Map();
for (const f of ["en_a.tsv","en_b.tsv"]) for (const line of fs.readFileSync(f,"utf8").split("\n")) { const [id,...rest]=line.split("\t"); if(id&&rest.length) en.set(String(id), rest.join("\t").trim()); }
const EXCL = new Set(["8671","407219","407299","991908","1296936","1314013","1323142","89802"]);
const missing = t.filter(x=>!en.has(String(x.id)) && !EXCL.has(String(x.id))).map(x=>x.id+" "+x.titleIt);
const extra = [...en.keys()].filter(id=>!t.some(x=>String(x.id)===id));
console.log("tours_final:",t.length,"translated:",en.size,"missing:",missing.length,"extra:",extra.length);
if (missing.length) console.log(missing.join("\n"));
if (extra.length) console.log("extra ids:", extra.join(","));
const out = t.filter(x=>!EXCL.has(String(x.id))).map(x=>({...x, titleEn: en.get(String(x.id))}));
fs.writeFileSync("tours_site.json", JSON.stringify(out));
console.log("site tours:", out.length, "with en:", out.filter(x=>x.titleEn).length);
