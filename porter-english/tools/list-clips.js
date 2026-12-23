// In ra list.json: mọi câu cần thu, kèm mã tệp. Mã phải tính giống hàm clip() trong app.js.
// Chạy: node tools/list-clips.js > list.json
const fs = require("fs"), vm = require("vm"), dir = __dirname + "/../";
const src = ["lessons.js", "lessons-hunter.js", "lessons-ets2.js", "examples.js"].map(f => fs.readFileSync(dir + f, "utf8")).join("\n");
const { LES, ITEMS } = vm.runInNewContext(src + ";({LES,ITEMS})", { console });
const clip = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); };
const plain = s => s.replace(/[\[\]]/g, ""), out = {};
const add = (t, v) => { const f = clip(t); if (out[f] && out[f].t !== t) throw Error("Trùng mã: " + t + " / " + out[f].t); out[f] = out[f] || { f, t, v }; };
for (const it of Object.values(ITEMS)) { add(it.en, "af_heart"); add(plain(it.s), "af_heart"); add(plain(it.x[0]), "am_michael"); }
Object.values(LES).forEach((l, i) => l.read.forEach(r => add(r[0], i % 2 ? "am_michael" : "af_heart")));
console.log(JSON.stringify(Object.values(out)));
