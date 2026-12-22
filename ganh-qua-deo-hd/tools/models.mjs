// Giảm lưới đá, đồ vật, cây bụi quét thật (Poly Haven, CC0) thành GLB ba mức chi tiết, ảnh nén WebP.
// Dùng: node models.mjs <thư mục nguồn glTF> <thư mục xuất>
import fs from 'fs'; import path from 'path'; import sharp from 'sharp';
import { MeshoptSimplifier as MS } from 'meshoptimizer';
import { Document, NodeIO } from '@gltf-transform/core';
import { EXTTextureWebP, KHRMeshQuantization, KHRMaterialsSpecular } from '@gltf-transform/extensions';
import { quantize } from '@gltf-transform/functions';
await MS.ready;
const [, , SRC, OUT] = process.argv; fs.mkdirSync(OUT, { recursive: true });
const io = new NodeIO().registerExtensions([EXTTextureWebP, KHRMeshQuantization, KHRMaterialsSpecular]);

// tên xuất: { nguồn, chọn node, số tam giác mỗi mức, cỡ ảnh, hiệu chỉnh màu, alpha }
const grey = { saturation: .3, brightness: 1.12 };
const JOBS = [
  { out: 'boulder', src: 'boulder_01', lods: [7000, 1400, 260], size: 1024, mod: grey },
  { out: 'boulder2', src: 'namaqualand_boulder_02', lods: [7000, 1400, 260], size: 1024, mod: grey },
  { out: 'boulder3', src: 'namaqualand_boulder_05', lods: [6000, 1200, 240], size: 1024, mod: { saturation: .35, brightness: .95 } },
  { out: 'mossrock1', src: 'rock_moss_set_01', lods: [2600, 600, 140], size: 1024, mod: { saturation: .8, brightness: .95 }, each: true },
  { out: 'mossrock2', src: 'rock_moss_set_02', lods: [2200, 500, 120], size: 1024, mod: { saturation: .75, brightness: 1 }, each: true },
  { out: 'cliff1', src: 'mountainside', lods: [16000, 4000, 900], size: 2048, mod: { saturation: .3, brightness: 1.35 } },
  { out: 'cliff2', src: 'rock_face_02', lods: [9000, 2200, 500], size: 1024, mod: { saturation: .4, brightness: 1.05 } },
  { out: 'log', src: 'dead_tree_trunk_02', lods: [4000, 800], size: 1024 },
  { out: 'fern', src: 'fern_02', lods: [0, 700], size: 1024, alpha: 'Alpha', each: true, mod: { saturation: 1.05, brightness: 1 } },
  { out: 'weed', src: 'weed_plant_02', lods: [0, 500], size: 512, alpha: 'Alpha', each: true, mod: { saturation: .95, brightness: 1 } },
  { out: 'shrub', src: 'shrub_02', lods: [0, 1200], size: 1024, alpha: 'Alpha', each: true, mod: { saturation: 1, brightness: 1 } },
  { out: 'shrub3', src: 'shrub_03', lods: [0, 600], size: 512, alpha: 'Alpha', each: true, mod: { saturation: .8, brightness: .9 } },
  { out: 'basket', src: 'wicker_basket_02', lods: [5000], size: 1024 }, { out: 'basket2', src: 'wicker_basket_01', lods: [6000], size: 1024 },
  { out: 'jar', src: 'antique_ceramic_vase_01', lods: [2500], size: 1024 }, { out: 'vase', src: 'ceramic_vase_02', lods: [2000], size: 512 },
  { out: 'crock', src: 'ceramic_pot', lods: [0], size: 1024 }, { out: 'claypot', src: 'planter_pot_clay', lods: [2000], size: 512 },
  { out: 'bucket', src: 'wooden_bucket_01', lods: [3500], size: 1024 }, { out: 'stool', src: 'wooden_stool_01', lods: [2500], size: 512 },
  { out: 'crate', src: 'wooden_crate_01', lods: [3500], size: 1024 }, { out: 'brass', src: 'brass_pot_01', lods: [0], size: 1024 },
  { out: 'bowl', src: 'wooden_bowl_01', lods: [1500], size: 512 }, { out: 'table', src: 'wooden_table_02', lods: [0], size: 512 },
];
const only = process.argv[4]?.split(',');

function readPrims(dir, name) {
  const g = JSON.parse(fs.readFileSync(path.join(dir, name + '.gltf'))), bin = g.buffers.map(b => fs.readFileSync(path.join(dir, decodeURIComponent(b.uri))));
  const acc = i => { const a = g.accessors[i], v = g.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type], T = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array }[a.componentType], off = (v.byteOffset || 0) + (a.byteOffset || 0), b = bin[v.buffer]; if (v.byteStride && v.byteStride !== n * T.BYTES_PER_ELEMENT) throw new Error('stride'); return new T(b.buffer.slice(b.byteOffset + off, b.byteOffset + off + a.count * n * T.BYTES_PER_ELEMENT)); };
  return g.nodes.filter(n => n.mesh !== undefined).map(n => ({ name: n.name, t: n.translation || [0, 0, 0], prims: g.meshes[n.mesh].primitives.map(p => ({ mat: g.materials[p.material], idx: Uint32Array.from(acc(p.indices)), pos: acc(p.attributes.POSITION), nor: acc(p.attributes.NORMAL), uv: acc(p.attributes.TEXCOORD_0) })) }));
}
const compact = (idx, pos, nor, uv) => { const map = new Map(), I = new Uint32Array(idx.length), P = [], N = [], U = []; idx.forEach((v, i) => { let k = map.get(v); if (k === undefined) { k = map.size; map.set(v, k); P.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]); N.push(nor[v * 3], nor[v * 3 + 1], nor[v * 3 + 2]); U.push(uv[v * 2], uv[v * 2 + 1]); } I[i] = k; }); return { I, P: new Float32Array(P), N: new Float32Array(N), U: new Float32Array(U) }; };

async function job(j) {
  const dir = path.join(SRC, j.src), nodes = readPrims(dir, j.src), doc = new Document(), buf = doc.createBuffer(), scene = doc.createScene(), tdir = path.join(dir, 'textures');
  const mats = new Map(), files = fs.readdirSync(tdir);
  const getMat = async m => {
    if (mats.has(m.name)) return mats.get(m.name);
    const g = JSON.parse(fs.readFileSync(path.join(dir, j.src + '.gltf'))), uri = t => t && path.join(dir, g.images[g.textures[t.index].source].uri);
    const mt = doc.createMaterial(m.name).setDoubleSided(!!j.alpha), pb = m.pbrMetallicRoughness;
    const img = async (file, fn, q) => { let s = sharp(file).resize(j.size, j.size); s = fn ? await fn(s) : s; return doc.createTexture(path.basename(file)).setMimeType('image/webp').setImage(await s.webp({ quality: q, smartSubsample: true, alphaQuality: 90 }).toBuffer()); };
    mt.setBaseColorTexture(await img(uri(pb.baseColorTexture), async s => { if (j.mod) s = s.modulate(j.mod); if (j.alpha) { const a = await sharp(path.join(tdir, j.alpha + '.png')).resize(j.size, j.size).greyscale().raw().toBuffer(); s = sharp(await s.removeAlpha().raw().toBuffer(), { raw: { width: j.size, height: j.size, channels: 3 } }).joinChannel(a, { raw: { width: j.size, height: j.size, channels: 1 } }); } return s; }, 84));
    if (m.normalTexture) mt.setNormalTexture(await img(uri(m.normalTexture), null, 90));
    if (pb.metallicRoughnessTexture) { const arm = files.find(f => /_(arm|rough)_/.test(f) && f === path.basename(uri(pb.metallicRoughnessTexture))); if (arm) { const t = await img(path.join(tdir, arm), null, 80); mt.setMetallicRoughnessTexture(t); if (/arm/.test(arm)) mt.setOcclusionTexture(t).setMetallicFactor(j.out === 'brass' ? 1 : 0); else mt.setMetallicFactor(0); } }
    if (j.alpha) mt.setAlphaMode('MASK').setAlphaCutoff(.4);
    mats.set(m.name, mt); return mt;
  };
  const groups = j.each ? nodes.map(n => [n]) : [nodes]; let log = [];
  for (const [gi, grp] of groups.entries()) for (const [li, target] of j.lods.entries()) {
    const mesh = doc.createMesh(`${j.out}_${gi}_${li}`); let tris = 0; const total = grp.flatMap(n => n.prims).reduce((a, p) => a + p.idx.length / 3, 0);
    for (const n of grp) for (const p of n.prims) {
      let idx = p.idx; const want = target && total > target ? Math.max(12, Math.round(idx.length / 3 * target / total)) * 3 : idx.length;
      if (want < idx.length) { const at = new Float32Array(p.pos.length / 3 * 5); for (let i = 0; i < p.pos.length / 3; i++) { at.set([p.nor[i * 3], p.nor[i * 3 + 1], p.nor[i * 3 + 2], p.uv[i * 2], p.uv[i * 2 + 1]], i * 5); } [idx] = MS.simplifyWithAttributes(idx, p.pos, 3, at, 5, [.4, .4, .4, .6, .6], null, want, 1, []); if (idx.length > want * 1.5) [idx] = MS.simplifySloppy(p.idx, p.pos, 3, null, want, 1); }
      const c = compact(idx, p.pos, p.nor, p.uv); if (!j.each) for (let i = 0; i < c.P.length; i++) c.P[i] += n.t[i % 3]; tris += c.I.length / 3;
      const A = (t, a) => doc.createAccessor().setType(t).setArray(a).setBuffer(buf);
      mesh.addPrimitive(doc.createPrimitive().setIndices(A('SCALAR', c.P.length / 3 < 65535 ? Uint16Array.from(c.I) : c.I)).setAttribute('POSITION', A('VEC3', c.P)).setAttribute('NORMAL', A('VEC3', c.N)).setAttribute('TEXCOORD_0', A('VEC2', c.U)).setMaterial(await getMat(p.mat)));
    }
    scene.addChild(doc.createNode(mesh.getName()).setMesh(mesh)); log.push(tris);
  }
  await doc.transform(quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 }));
  const glb = await io.writeBinary(doc); fs.writeFileSync(path.join(OUT, j.out + '.glb'), glb); console.log(j.out, (glb.length / 1e6).toFixed(2) + ' MB', log.join(' '));
}
await Promise.all(JOBS.filter(j => !only || only.includes(j.out)).map(j => job(j).catch(e => console.log('ERR', j.out, e.message))));
