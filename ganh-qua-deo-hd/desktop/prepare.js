// Gom trò chơi, tài nguyên, three.js và phông chữ vào desktop/app. Đồng thời tạo ../vendor để chạy thử bằng máy chủ web nội bộ.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(__dirname, 'app'), mod = path.join(__dirname, 'node_modules'), ven = path.join(root, 'vendor');
const cp = (a, b) => { fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(a, b); };
fs.rmSync(ven, { recursive: true, force: true }); fs.rmSync(out, { recursive: true, force: true });
cp(path.join(mod, 'three/build/three.module.min.js'), path.join(ven, 'three.module.js')); cp(path.join(mod, 'three/LICENSE'), path.join(ven, 'three-LICENSE.txt'));
for (const f of ['loaders/GLTFLoader.js', 'utils/SkeletonUtils.js', 'utils/BufferGeometryUtils.js']) cp(path.join(mod, 'three/examples/jsm', f), path.join(ven, f));
const RANGE = { vietnamese: 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB', latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F' }; let css = '';
for (const [pkg, name, weights] of [['be-vietnam-pro', 'Be Vietnam Pro', [400, 500, 600, 700]], ['phudu', 'Phudu', [600, 800]]]) {
  cp(path.join(mod, '@fontsource', pkg, 'LICENSE'), path.join(ven, pkg + '-LICENSE.txt'));
  for (const w of weights) for (const s of ['vietnamese', 'latin']) { const f = `${pkg}-${s}-${w}-normal.woff2`; cp(path.join(mod, '@fontsource', pkg, 'files', f), path.join(ven, f)); css += `@font-face{font-family:"${name}";font-weight:${w};src:url(${f}) format("woff2");unicode-range:${RANGE[s]}}\n`; }
}
fs.writeFileSync(path.join(ven, 'fonts.css'), css);
for (const d of ['js', 'css', 'assets', 'vendor']) fs.cpSync(path.join(root, d), path.join(out, d), { recursive: true });
for (const f of ['index.html', 'CREDITS.md']) cp(path.join(root, f), path.join(out, f)); cp(path.join(__dirname, 'icon.png'), path.join(out, 'icon.png'));
console.log('Đã chuẩn bị', out);
