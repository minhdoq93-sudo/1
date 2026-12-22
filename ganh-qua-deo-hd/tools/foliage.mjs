// Chạy bake.html bằng Chromium rồi lưu tấm lá. Dùng: node foliage.mjs <nguồn glTF> <xuất> [tên,tên]
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import sharp from 'sharp';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright'); const [, , SRC, OUT, only] = process.argv, root = path.resolve('..');
const J = { pine: { src: 'pine_mini', leaf: '_twig$', alpha: 'twig_alpha', r: .62, lo: .5 }, broad_a: { src: 'broad_a_mini', leaf: 'leaves', alpha: 'leaves_alpha', r: .42 }, broad_b: { src: 'broad_b_mini', leaf: 'leaves', alpha: 'leaves_alpha', r: .36 }, giant: { src: 'giant_mini', leaf: 'leaves', alpha: 'leaves_alpha', r: .95 }, bush: { src: 'bush_mini', leaf: 'leaves|twigs', alpha: 'Alpha', r: .2 }, blossom: { src: 'broad_a_mini', leaf: 'leaves', alpha: 'leaves_alpha', r: .42, blossom: 9000 }, bamboo: {} };
const names = Object.keys(J).filter(k => !only || only.split(',').includes(k));
await Promise.all(names.map(async k => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', e => console.log(k, e.message)); p.on('console', m => m.type() === 'error' && console.log(k, m.text()));
  await p.route('**/*', r => { const u = decodeURIComponent(new URL(r.request().url()).pathname), f = u.startsWith('/src/') ? path.join(SRC, u.slice(5)) : path.join(root, u); fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); });
  await p.goto('http://t.test/tools/bake.html'); await p.waitForFunction('window.ready'); const o = await p.evaluate(j => window.bake(j), J[k]), W = 2048, H = 1024, B = s => Buffer.from(o[s], 'base64');
  await sharp(B('c'), { raw: { width: W, height: H, channels: 3 } }).joinChannel(B('a'), { raw: { width: W, height: H, channels: 1 } }).webp({ quality: 86, alphaQuality: 92, exact: true }).toFile(path.join(OUT, k + '_c.webp'));
  await sharp(B('n'), { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 86 }).toFile(path.join(OUT, k + '_n.webp'));
  let cov = 0; const a = B('a'); for (const v of a) cov += v > 110; console.log(k, 'độ phủ', (cov / a.length * 100).toFixed(0) + '%'); await b.close();
}));
