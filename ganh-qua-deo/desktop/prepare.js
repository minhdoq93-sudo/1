// Chép trò chơi vào desktop/app và thay các liên kết mạng (three.js, phông chữ) bằng tệp đi kèm.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(__dirname, 'app'), mod = path.join(__dirname, 'node_modules');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'vendor'), { recursive: true });
for (const d of ['js', 'css']) fs.cpSync(path.join(root, d), path.join(out, d), { recursive: true });
fs.copyFileSync(path.join(__dirname, 'icon.png'), path.join(out, 'icon.png'));
fs.copyFileSync(path.join(mod, 'three/build/three.min.js'), path.join(out, 'vendor/three.min.js'));
fs.copyFileSync(path.join(mod, 'three/LICENSE'), path.join(out, 'vendor/three-LICENSE.txt'));

let css = '';
const RANGE = { vietnamese: 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB', latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F' };
for (const [pkg, name, weights] of [['be-vietnam-pro', 'Be Vietnam Pro', [400, 500, 600, 700]], ['phudu', 'Phudu', [600, 800]]]) {
  fs.copyFileSync(path.join(mod, '@fontsource', pkg, 'LICENSE'), path.join(out, 'vendor', pkg + '-LICENSE.txt'));
  for (const w of weights) for (const s of ['vietnamese', 'latin']) {
    const f = `${pkg}-${s}-${w}-normal.woff2`;
    fs.copyFileSync(path.join(mod, '@fontsource', pkg, 'files', f), path.join(out, 'vendor', f));
    css += `@font-face{font-family:"${name}";font-weight:${w};src:url(${f}) format("woff2");unicode-range:${RANGE[s]}}\n`;
  }
}
fs.writeFileSync(path.join(out, 'vendor/fonts.css'), css);

let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
  .replace(/https:\/\/cdnjs[^"]*three\.min\.js/, 'vendor/three.min.js')
  .replace(/https:\/\/fonts\.googleapis\.com[^"]*/, 'vendor/fonts.css');
if (/(src|href)="https?:/.test(html)) throw new Error('Vẫn còn liên kết mạng trong index.html');
fs.writeFileSync(path.join(out, 'index.html'), html);
console.log('Đã chuẩn bị', out);
