// Thu gọn ảnh da, tóc, mắt, vải của MakeHuman (CC0). Dùng: node peopletex.mjs <gói MakeHuman> <xuất>
import sharp from 'sharp'; import fs from 'fs'; const [, , S, O] = process.argv, A = S + '/makehuman_system_assets_cc0/'; fs.mkdirSync(O, { recursive: true });
const skin = n => { const d = A + 'skins/' + n + '/'; return d + fs.readdirSync(d).find(f => /diffuse.*png$/.test(f)); };
const J = [['skin_yf', skin('young_asian_female'), 1024], ['skin_mf', skin('middleage_asian_female'), 1024], ['skin_of', skin('old_asian_female'), 1024], ['skin_mm', skin('middleage_asian_male'), 1024], ['skin_om', skin('old_asian_male'), 1024],
  ['hair_braid01', A + 'hair/braid01/braid01_diffuse.png', 1024], ['hair_bob01', A + 'hair/bob01/bob01_diffuse.png', 1024], ['hair_ponytail01', A + 'hair/ponytail01/ponytail01_diffuse.png', 1024], ['hair_short02', A + 'hair/short02/short02_diffuse.png', 512],
  ['eye', A + 'eyes/materials/brown_eye.png', 512], ['brow', A + 'eyebrows/eyebrow001/eyebrow001.png', 512], ['lash', A + 'eyelashes/eyelashes01/eyelashes01.png', 256],
  ['tunic_c', S + '/dress01_cc0/clothes/mindfront_kimono/F_Kimono_COL.png', 1024], ['tunic_n', S + '/dress01_cc0/clothes/mindfront_kimono/F_Kimono_NRM.png', 1024], ['shoe', S + '/shoes01_cc0/clothes/toigo_ballet_flats/BalletFlats.png', 512]];
for (const [n, f, s] of J) { const m = await sharp(f).metadata(); await sharp(f).resize(s, s, { fit: 'fill' }).webp({ quality: 88, alphaQuality: 92 }).toFile(`${O}/${n}.webp`); console.log(n, m.width, m.channels, fs.statSync(`${O}/${n}.webp`).size >> 10, 'KB'); }
