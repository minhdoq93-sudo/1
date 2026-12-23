// Chạy khi mất mạng. Chỉ dùng cho bản trang web; bản trong Claude không có service worker.
const SHELL = "shell-v1", AUDIO = "audio-v1";
const FILES = ["./", "manifest.webmanifest", "fonts.css", "lessons.js", "lessons-hunter.js", "lessons-ets2.js", "examples.js", "scene.js", "app.js", "icons/icon-180.png", "icons/icon-192.png"];
const FONTS = ["fonts/be-vietnam-pro-latin-400-normal.woff2", "fonts/be-vietnam-pro-latin-500-normal.woff2", "fonts/be-vietnam-pro-latin-600-normal.woff2", "fonts/be-vietnam-pro-latin-700-normal.woff2", "fonts/be-vietnam-pro-latin-ext-400-normal.woff2", "fonts/be-vietnam-pro-latin-ext-500-normal.woff2", "fonts/be-vietnam-pro-latin-ext-600-normal.woff2", "fonts/be-vietnam-pro-latin-ext-700-normal.woff2", "fonts/be-vietnam-pro-vietnamese-400-normal.woff2", "fonts/be-vietnam-pro-vietnamese-500-normal.woff2", "fonts/be-vietnam-pro-vietnamese-600-normal.woff2", "fonts/be-vietnam-pro-vietnamese-700-normal.woff2", "fonts/literata-latin-ext-opsz-normal.woff2", "fonts/literata-latin-opsz-normal.woff2", "fonts/literata-vietnamese-opsz-normal.woff2"];
// addAll thay cả bộ một lượt: hoặc mới hết, hoặc giữ nguyên bản cũ
const refresh = async () => (await caches.open(SHELL)).addAll(FILES.map(f => new Request(f, { cache: "no-cache" })));
addEventListener("install", e => { skipWaiting(); e.waitUntil(refresh().then(async () => (await caches.open(SHELL)).addAll(FONTS))); });
addEventListener("activate", e => e.waitUntil(clients.claim()));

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
  if (page) e.waitUntil(refresh().catch(() => {}));      // mở app bằng bản đã lưu, tải bản mới cho lần sau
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
