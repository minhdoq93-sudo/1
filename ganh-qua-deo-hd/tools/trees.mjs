// Dựng cây nhẹ: thân giảm lưới + tấm lá đặt theo đúng chỗ lá của cây quét gốc. Dùng: node trees.mjs <nguồn glTF> <xuất>
import fs from 'fs'; import path from 'path'; import sharp from 'sharp'; import { MeshoptSimplifier as MS } from 'meshoptimizer';
await MS.ready; const [, , SRC, OUT] = process.argv; fs.mkdirSync(OUT, { recursive: true });
function rng(s) { return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const J = [
  { out: 'pine_a', src: 'pine_tree_01', node: 0, leaf: /_twig$/, scale: 1, r: [.56, 1.1], wood: [2600, 700], flat: .55 },
  { out: 'pine_c', src: 'pine_tree_01', node: 2, leaf: /_twig$/, scale: 1, r: [.56, 1.1], wood: [2600, 700], flat: .55 },
  { out: 'broad_a', src: 'tree_small_02', node: 0, leaf: /leaves/, scale: 1.75, r: [.29, .62], wood: [3600, 900], flat: .85 },
  { out: 'broad_b', src: 'island_tree_01', node: 0, leaf: /leaves/, scale: 2.1, r: [.27, .56], wood: [4600, 1100], flat: .85 },
  { out: 'giant', src: 'jacaranda_tree', node: 0, leaf: /leaves/, scale: .95, r: [.78, 1.6], wood: [7000, 1600], flat: .8 },
  { out: 'bush_a', src: 'searsia_lucida', node: 0, leaf: /leaves|twigs/, scale: 1, r: [.2, .4], wood: [500, 0], flat: .9 },
  { out: 'bush_b', src: 'searsia_lucida', node: 2, leaf: /leaves|twigs/, scale: 1.1, r: [.2, .4], wood: [400, 0], flat: .9 },
];
function read(src, node) {
  const d = path.join(SRC, src), g = JSON.parse(fs.readFileSync(path.join(d, src + '.gltf'))), bin = g.buffers.map(b => fs.readFileSync(path.join(d, decodeURIComponent(b.uri))));
  const acc = i => { const a = g.accessors[i], v = g.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3 }[a.type], T = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array }[a.componentType], o = (v.byteOffset || 0) + (a.byteOffset || 0), b = bin[v.buffer]; return new T(b.buffer.slice(b.byteOffset + o, b.byteOffset + o + a.count * n * T.BYTES_PER_ELEMENT)); };
  const n = g.nodes.filter(q => q.mesh !== undefined)[node]; return g.meshes[n.mesh].primitives.map(p => ({ name: g.materials[p.material].name, tex: g.images[g.textures[g.materials[p.material].pbrMetallicRoughness.baseColorTexture.index].source].uri, nor: g.images[g.textures[g.materials[p.material].normalTexture.index].source].uri, idx: Uint32Array.from(acc(p.indices)), pos: acc(p.attributes.POSITION), normal: acc(p.attributes.NORMAL), uv: acc(p.attributes.TEXCOORD_0) }));
}
const meta = {}, texDone = new Set();
for (const j of J) {
  const R = rng(j.out.length * 977 + j.node), P = read(j.src, j.node), leaves = P.filter(p => j.leaf.test(p.name)), wood = P.filter(p => !j.leaf.test(p.name));
  // tâm và diện tích từng tam giác lá
  const pts = []; for (const p of leaves) { const st = Math.max(1, Math.floor(p.idx.length / 3 / 400000)) * 3; for (let i = 0; i < p.idx.length; i += st) { const a = p.idx[i] * 3, b = p.idx[i + 1] * 3, c = p.idx[i + 2] * 3, q = p.pos; pts.push([(q[a] + q[b] + q[c]) / 3, (q[a + 1] + q[b + 1] + q[c + 1]) / 3, (q[a + 2] + q[b + 2] + q[c + 2]) / 3]); } }
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const p of pts) for (let c = 0; c < 3; c++) { lo[c] = Math.min(lo[c], p[c]); hi[c] = Math.max(hi[c], p[c]); }
  const cen = [(lo[0] + hi[0]) / 2, lo[1] + (hi[1] - lo[1]) * .42, (lo[2] + hi[2]) / 2], ext = hi.map((h, c) => (h - lo[c]) / 2), S = j.scale, lods = [];
  for (let L = 0; L < 2; L++) {
    const r = j.r[L], vs = r * 1.05, grid = new Map(); for (const p of pts) { const k = Math.floor(p[0] / vs) + ',' + Math.floor(p[1] / (vs * j.flat)) + ',' + Math.floor(p[2] / vs), g = grid.get(k) || grid.set(k, [0, 0, 0, 0]).get(k); g[0] += p[0]; g[1] += p[1]; g[2] += p[2]; g[3]++; }
    let cl = [...grid.values()].sort((a, b) => b[3] - a[3]); const mean = pts.length / cl.length; cl = cl.filter(c => c[3] > mean * .22);
    const pos = [], nor = [], uv = [], col = [], idx = [];
    for (const c of cl) {
      const p = [c[0] / c[3], c[1] / c[3], c[2] / c[3]], o = p.map((v, k) => (v - cen[k]) / ext[k]), od = Math.hypot(...o) || 1, dens = Math.min(1.25, .78 + .3 * c[3] / mean), out = [(p[0] - cen[0]), (p[1] - cen[1]) * .8 + ext[1] * .18, (p[2] - cen[2])], ol = Math.hypot(...out) || 1; out.forEach((v, k) => out[k] = v / ol);
      const ao = Math.min(1, .28 + .72 * Math.pow(Math.min(1, od), 1.6)) * (.72 + .28 * Math.min(1, (p[1] - lo[1]) / (hi[1] - lo[1]) * 1.6)), ph = R(), nq = L ? 2 : 2, a0 = R() * Math.PI;
      for (let q = 0; q < nq; q++) {
        const a = a0 + q * Math.PI / nq + (R() - .5) * .5, w = r * dens * (1.02 + R() * .3), side = [Math.cos(a), (R() - .5) * .35, Math.sin(a)], up0 = [out[0] * .75, .62, out[2] * .75], d = up0[0] * side[0] + up0[1] * side[1] + up0[2] * side[2]; let u = up0.map((v, k) => v - side[k] * d); const ul = Math.hypot(...u), sl = Math.hypot(...side); u = u.map(v => v / ul); const s = side.map(v => v / sl), tile = R() * 8 | 0, tx = tile % 4 / 4, ty = (tile / 4 | 0) / 2, flip = R() < .5, b = pos.length / 3;
        for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const v = [0, 1, 2].map(k => (p[k] + s[k] * x * w + u[k] * y * w) * S); pos.push(...v); const n = [0, 1, 2].map(k => out[k] * .8 + (s[k] * x * .35 + u[k] * y * .35)), nl = Math.hypot(...n); nor.push(...n.map(z => z / nl)); uv.push(tx + ((flip ? -x : x) * .5 + .5) * .25, ty + (.5 - y * .5) * .5); col.push(ao, ph, Math.min(1, .25 + .75 * od)); }
        idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
      }
    }
    const prims = [{ mat: 'leaf', pos, nor, uv, col, idx }]; let wt = 0;
    if (j.wood[L]) {
      const total = wood.reduce((a, p) => a + p.idx.length / 3, 0);
      for (const w of wood) {
        // bỏ cành quá nhỏ: tách thành phần liên thông theo vị trí
        const n = w.pos.length / 3, par = new Int32Array(n).map((_, i) => i), find = x => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; }, key = new Map(); for (let i = 0; i < n; i++) { const k = Math.round(w.pos[i * 3] * 2e4) + ',' + Math.round(w.pos[i * 3 + 1] * 2e4) + ',' + Math.round(w.pos[i * 3 + 2] * 2e4), q = key.get(k); if (q === undefined) key.set(k, i); else par[find(i)] = find(q); }
        for (let i = 0; i < w.idx.length; i += 3) { const a = find(w.idx[i]); par[find(w.idx[i + 1])] = a; par[find(w.idx[i + 2])] = a; }
        const bx = new Map(); for (let i = 0; i < n; i++) { const f = find(i), b = bx.get(f) || bx.set(f, [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]).get(f); for (let c = 0; c < 3; c++) { b[c] = Math.min(b[c], w.pos[i * 3 + c]); b[c + 3] = Math.max(b[c + 3], w.pos[i * 3 + c]); } }
        const big = f => { const b = bx.get(f); return Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]) > (hi[1] - 0) * (L ? .13 : .06); };
        let id = []; for (let i = 0; i < w.idx.length; i += 3) if (big(find(w.idx[i]))) id.push(w.idx[i], w.idx[i + 1], w.idx[i + 2]); id = Uint32Array.from(id); if (!id.length) continue;
        const want = Math.max(40, Math.round(j.wood[L] * (.25 + .75 * w.idx.length / 3 / total) / (wood.length > 2 ? 1.2 : 1))) * 3; if (id.length > want) { let q; [q] = MS.simplify(id, w.pos, 3, want, .6, []); if (q.length > want * 1.6) [q] = MS.simplifySloppy(id, w.pos, 3, null, want, .6); id = q; }
        const map = new Map(), pp = [], nn = [], uu = [], cc = [], ii = []; for (const v of id) { let k = map.get(v); if (k === undefined) { k = map.size; map.set(v, k); for (let c = 0; c < 3; c++) { pp.push(w.pos[v * 3 + c] * S); nn.push(w.normal[v * 3 + c]); } uu.push(w.uv[v * 2], w.uv[v * 2 + 1]); const h = w.pos[v * 3 + 1] / hi[1], rr = Math.hypot(w.pos[v * 3], w.pos[v * 3 + 2]) / Math.max(ext[0], .1); cc.push(1 - .45 * Math.max(0, Math.min(1, h)), 0, Math.min(1, Math.max(0, rr * .8))); } ii.push(k); }
        const tn = path.basename(w.tex).replace('_diff_1k.jpg', ''); prims.push({ mat: tn, pos: pp, nor: nn, uv: uu, col: cc, idx: ii }); wt += ii.length / 3;
        if (!texDone.has(tn)) { texDone.add(tn); await sharp(path.join(SRC, j.src, w.tex)).resize(1024).webp({ quality: 82 }).toFile(path.join(OUT, tn + '_c.webp')); await sharp(path.join(SRC, j.src, w.nor)).resize(1024).webp({ quality: 88 }).toFile(path.join(OUT, tn + '_n.webp')); }
      }
    }
    lods.push(prims); console.log(j.out, 'LOD' + L, 'cụm', cl.length, 'tam giác lá', idx.length / 3, 'gỗ', wt, 'cao', (hi[1] * S).toFixed(1));
  }
  // nhị phân gọn: mỗi khối là float32/uint16
  const chunks = [], head = []; let off = 0; const add = (arr, T) => { const b = Buffer.from(new T(arr).buffer), o = off; chunks.push(b); off += b.length; const pad = (4 - off % 4) % 4; if (pad) { chunks.push(Buffer.alloc(pad)); off += pad; } return [o, arr.length]; };
  for (const pr of lods) head.push(pr.map(p => ({ mat: p.mat, pos: add(p.pos, Float32Array), nor: add(p.nor.map(v => Math.round(v * 127)), Int8Array), uv: add(p.uv, Float32Array), col: add(p.col.map(v => Math.round(v * 255)), Uint8Array), idx: add(p.idx, Uint16Array) })));
  fs.writeFileSync(path.join(OUT, j.out + '.bin'), Buffer.concat(chunks)); meta[j.out] = { atlas: j.out.replace(/_[abc]$/, m => /pine|bush/.test(j.out) ? '' : m), height: hi[1] * S, radius: Math.max(ext[0], ext[2]) * S, lods: head };
}
fs.writeFileSync(path.join(OUT, 'trees.json'), JSON.stringify(meta));
