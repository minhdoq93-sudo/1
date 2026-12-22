// Gói ảnh bề mặt (Poly Haven, CC0): màu + (pháp tuyến x, y, độ cao). Dùng: node textures.mjs <nguồn> <xuất>
import sharp from 'sharp'; import fs from 'fs';
const [, , SRC, OUT] = process.argv; fs.mkdirSync(OUT, { recursive: true });
// thứ tự lớp đất phải khớp với LAYERS trong js/ground.js
const GROUND = [['leafy_grass', { saturation: 1.0, brightness: .95 }], ['forrest_ground_01', { saturation: 1.0, brightness: .95 }], ['forest_leaves_02', { saturation: .8, brightness: .85 }], ['rocky_trail_02', { saturation: .85, brightness: 1 }], ['ganges_river_pebbles', { saturation: .8, brightness: 1 }], ['marble_cliff_05', { saturation: .55, brightness: 1 }], ['mossy_rock', { saturation: .8, brightness: .95 }], ['brown_mud_02', { saturation: .9, brightness: 1 }], ['withered_grass', { saturation: 1.1, brightness: 1 }], ['rocky_trail', { saturation: .7, brightness: 1 }]];
const MISC = { thatch: 'reed_roof_04', thatch2: 'thatch_roof_angled', bamboo: 'bamboo_wall', wattle: 'bamboo_wall_02', weave: 'bamboo_wall_03', planks: 'weathered_brown_planks', logs: 'wood_trunk_wall', bark: 'bark_brown_02', cotton: 'cotton_jersey', denim: 'denim_fabric_04', plaster: 'clay_plaster', leather: 'brown_leather' };
const raw = async (f, s, ch) => sharp(f).resize(s, s).toColourspace(ch === 1 ? 'b-w' : 'srgb').removeAlpha().raw({ depth: 'uchar' }).toBuffer();
async function pack(src, out, size, mod, q) {
  const f = a => `${SRC}/${src}_${a}.jpg`, [col, nor, ao] = await Promise.all([sharp(await sharp(f('diff')).resize(size, size).modulate(mod || {}).toBuffer()).removeAlpha().raw().toBuffer(), raw(f('nor'), size, 3), fs.existsSync(f('ao')) ? raw(f('ao'), size, 1) : null]);
  let disp = await sharp(f('disp')).resize(size, size).greyscale().normalise().raw({ depth: 'uchar' }).toBuffer(); const n = size * size, o = Buffer.alloc(n * 3), dc = disp.length / n | 0;
  for (let i = 0; i < n; i++) { o[i * 3] = nor[i * 3]; o[i * 3 + 1] = nor[i * 3 + 1]; o[i * 3 + 2] = disp[i * dc]; if (ao) { const a = .45 + .55 * ao[i * (ao.length / n | 0)] / 255; for (let c = 0; c < 3; c++) col[i * 3 + c] *= a; } }
  const R = { raw: { width: size, height: size, channels: 3 } }, st = await sharp(col, R).stats();
  await sharp(col, R).jpeg({ quality: q, mozjpeg: true, chromaSubsampling: '4:2:0' }).toFile(`${OUT}/${out}_c.jpg`); await sharp(o, R).jpeg({ quality: q, mozjpeg: true, chromaSubsampling: '4:4:4' }).toFile(`${OUT}/${out}_n.jpg`);
  return [out, src, st.channels.map(c => Math.round(c.mean)).join(',')];
}
const res = await Promise.all([...GROUND.map(([s, m], i) => pack(s, 'g' + i, 2048, m, 86)), ...Object.entries(MISC).map(([o, s]) => pack(s, o, 1024, { saturation: 1 }, 86))]);
res.forEach(r => console.log(r.join(' ')));
