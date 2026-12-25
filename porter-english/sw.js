// Chạy khi mất mạng. Chỉ dùng cho bản trang web; bản trong Claude không có service worker.
const SHELL = "shell-v2", AUDIO = "audio-v1";
const FILES = ["./", "manifest.webmanifest", "fonts.css", "brand.js", "lessons.js", "lessons-hunter.js", "lessons-ets2.js", "examples.js", "scene.js", "sfx.js", "app.js", "icons/voquest-32.png", "icons/voquest-180.png", "icons/voquest-192.png"];
const FONTS = ["fonts/be-vietnam-pro-latin-400-normal.woff2", "fonts/be-vietnam-pro-latin-500-normal.woff2", "fonts/be-vietnam-pro-latin-600-normal.woff2", "fonts/be-vietnam-pro-latin-700-normal.woff2", "fonts/be-vietnam-pro-latin-ext-400-normal.woff2", "fonts/be-vietnam-pro-latin-ext-500-normal.woff2", "fonts/be-vietnam-pro-latin-ext-600-normal.woff2", "fonts/be-vietnam-pro-latin-ext-700-normal.woff2", "fonts/be-vietnam-pro-vietnamese-400-normal.woff2", "fonts/be-vietnam-pro-vietnamese-500-normal.woff2", "fonts/be-vietnam-pro-vietnamese-600-normal.woff2", "fonts/be-vietnam-pro-vietnamese-700-normal.woff2", "fonts/literata-latin-ext-opsz-normal.woff2", "fonts/literata-latin-opsz-normal.woff2", "fonts/literata-vietnamese-opsz-normal.woff2"];
// addAll thay cả bộ một lượt: hoặc mới hết, hoặc giữ nguyên bản cũ. tell: báo cho app biết khi có gì đổi
const text = async box => (await Promise.all(FILES.filter(f => !f.endsWith(".png")).map(async f => (await box.match(f))?.text() ?? ""))).join("\n");
async function refresh(tell) {
  const box = await caches.open(SHELL), was = tell && await text(box);
  await box.addAll(FILES.map(f => new Request(f, { cache: "no-cache" })));
  if (tell && was !== await text(box)) for (const c of await clients.matchAll()) c.postMessage("updated");
}
// Tải xong thì đợi thêm hai giây rồi mới tiếp quản: thay người đúng lúc trang cũ đang nạp dở sẽ làm trang đó thiếu tệp
addEventListener("install", e => e.waitUntil(refresh().then(async () => (await caches.open(SHELL)).addAll(FONTS)).then(() => new Promise(r => setTimeout(r, 2000))).then(() => skipWaiting())));
addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== SHELL && k !== AUDIO).map(k => caches.delete(k)))).then(() => clients.claim())));

// Safari luôn xin âm thanh theo từng đoạn (Range) và không phát nếu nhận về cả tệp với mã 200
async function audio(req) {
  const box = await caches.open(AUDIO), url = req.url;
  let res = await box.match(url);
  if (!res) { res = await fetch(url); if (!res.ok) return res; await box.put(url, res.clone()); }
  const range = /bytes=(\d+)-(\d*)/.exec(req.headers.get("range") || "");
  if (!range) return res;
  const buf = await res.arrayBuffer(), from = +range[1], to = Math.min(range[2] ? +range[2] : Infinity, buf.byteLength - 1);
  return new Response(buf.slice(from, to + 1), { status: 206, headers: { "Content-Type": "audio/mpeg", "Accept-Ranges": "bytes", "Content-Range": `bytes ${from}-${to}/${buf.byteLength}`, "Content-Length": String(to - from + 1) } });
}
async function shell(e) {
  const box = await caches.open(SHELL), page = e.request.mode === "navigate";
  if (page) e.waitUntil(refresh(true).catch(() => {}));      // mở app bằng bản đã lưu, tải bản mới cho lần sau
  const hit = await box.match(page ? "./" : e.request, { ignoreSearch: true });
  if (hit) return hit;
  const res = await fetch(e.request);
  if (res.ok) box.put(e.request, res.clone());
  return res;
}
addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || !u.href.startsWith(registration.scope)) return;
  e.respondWith(u.pathname.includes("/audio/") ? audio(e.request) : shell(e));
});
