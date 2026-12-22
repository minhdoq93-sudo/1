// Giao diện: bảng tin, bản làng, xếp gánh, bản đồ, điều khiển.
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const ICON = { build: '<path d="M4 20 14 10M12 4l8 8-3 3-8-8zM4 20l2 1 11-11"/>', map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>', menu: '<path d="M5 7h14M5 12h14M5 17h14"/>' };
for (const [id, k] of [['bBuild', 'build'], ['bMap', 'map'], ['bMenu', 'menu']]) $(id).innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;

const UI = {
  touch: matchMedia('(pointer: coarse)').matches, marks: new Map(), toastT: 0, closeFn: null,
  toast(s, ms = 3200) { $('toast').textContent = s; $('toast').classList.add('on'); clearTimeout(this.toastT); this.toastT = setTimeout(() => $('toast').classList.remove('on'), ms); },
  fade(text, mid) { G.busy = true; $('fade').textContent = text; $('fade').classList.add('on'); setTimeout(() => { mid(); setTimeout(() => { $('fade').classList.remove('on'); G.busy = false; }, 700); }, 900); },
  open(html, onClose, wide) { if (document.pointerLockElement) document.exitPointerLock(); G.panel = true; Inp.reset(); this.closeFn = onClose || null; const s = $('sheet'); s.className = wide ? 'wide' : ''; s.innerHTML = html; s.scrollTop = 0; $('panel').hidden = false; const b = s.querySelector('button.main') || s.querySelector('button'); if (b) b.focus({ preventScroll: true }); },
  close() { if (!G.panel) return; $('panel').hidden = true; G.panel = false; const f = this.closeFn; this.closeFn = null; if (f) f(); if (!this.touch && G.started) $('gl').focus?.(); },
  on(sel, fn) { $('sheet').querySelectorAll(sel).forEach(e => e.addEventListener('click', () => { Snd.ui(); fn(e); })); },

  // ---- Bản làng ----
  village(v) {
    const o = G.order, here = o && o.to === v.id;
    if (here) { if (G.cargo.some(c => c.lost)) { const n = G.cargo.filter(c => c.lost).length; return this.say(v, `Hàng còn thiếu ${n} món. Chắc rơi đâu đó dọc đường, cháu quay lại nhặt giúp nhé. Trên màn hình có chấm vàng chỉ chỗ.`); } return deliver(v); }
    const st = STORY[G.chapter], sell = G.chapter > 0; let h = `<h2>${v.name}</h2><p class="who">${v.npc}, ${v.job}</p>`;
    if (!o && st && st.from === v.id) h += `<h3>${st.title}</h3><p class="say">${st.ask}</p><p>${this.goodsLine(st.goods)} đến <b>${VBY[st.to].name}</b>, công ${st.pay} xu.</p><button class="main" data-story>Nhận hàng</button>`;
    else if (o) h += `<p class="say">Cháu đang gánh hàng cho ${VBY[o.to].name} mà. Đi cẩn thận nhé.</p>`;
    else if (st) h += `<p class="say">${VBY[st.from].npc} ở ${VBY[st.from].name} đang tìm người gánh hàng đấy. Tiện đường thì ghé qua.</p>`;
    else h += '<p class="say">Trống kêu rồi, đường thông rồi. Lúc nào rảnh vai thì gánh giúp vài chuyến.</p>';
    const side = !o && sell ? sideOrders(v) : [];
    if (side.length) h += '<h3>Hàng gửi thêm</h3><div>' + side.map((s, i) => `<div class="offer"><b>${this.goodsLine(s.goods)}</b><button data-side="${i}">Nhận</button><span>Đến ${VBY[s.to].name}, công ${s.pay} xu</span></div>`).join('') + '</div>';
    if (sell) h += `<h3>Quán hàng</h3><p>Bạn có <b>${G.coins} xu</b>.</p><div>` + UPGRADES.map(u => { const l = G.up[u.id], p = u.price[l]; return `<div class="offer"><b>${u.name}${l ? ', bậc ' + l : ''}</b><button data-up="${u.id}" ${p === undefined || p > G.coins ? 'disabled' : ''}>${p === undefined ? 'Đã đủ bậc' : p + ' xu'}</button><span>${u.desc}</span></div>`; }).join('') + `<div class="offer"><b>Sáu cây tre chặt sẵn</b><button data-tre ${G.coins < 15 || G.bamboo >= BAMBOO_MAX ? 'disabled' : ''}>15 xu</button><span>Đang vác ${G.bamboo} trên ${BAMBOO_MAX} cây</span></div></div>`;
    h += '<div class="row"><button data-sleep>Ngủ lại tới sáng</button><button data-x>Đi tiếp</button></div>'; this.open(h);
    this.on('[data-x]', () => this.close()); this.on('[data-story]', () => this.pack({ story: true, from: v.id, to: st.to, goods: st.goods, pay: st.pay, title: st.title, storm: st.storm, gift: st.gift }));
    this.on('[data-side]', e => this.pack({ from: v.id, title: 'Hàng gửi thêm', ...side[e.dataset.side] }));
    this.on('[data-up]', e => { const u = UPGRADES.find(q => q.id === e.dataset.up); G.coins -= u.price[G.up[u.id]++]; Snd.good(); save(); this.village(v); });
    this.on('[data-tre]', () => { G.coins -= 15; G.bamboo = Math.min(BAMBOO_MAX, G.bamboo + 6); this.village(v); });
    this.on('[data-sleep]', () => { this.close(); this.fade('Gà gáy sáng', () => { G.hour = 6.4; G.weather = { t: 160, target: 0 }; P.stamina = maxStam(); G.day++; save(); }); });
  },
  say(v, text) { this.open(`<h2>${v.name}</h2><p class="who">${v.npc}, ${v.job}</p><p class="say">${text}</p><button class="main" data-x>Đi tiếp</button>`); this.on('[data-x]', () => this.close()); },
  goodsLine(g) { const n = {}; g.forEach(t => n[t] = (n[t] || 0) + 1); return Object.entries(n).map(([t, c]) => `${c} ${GOODS[t].name.toLowerCase()}`).join(', '); },

  // ---- Xếp gánh ----
  pack(o) {
    const items = o.goods.map((t, i) => ({ type: t, side: i % 2, cond: 100, lost: false }));
    const draw = () => {
      const w = s => items.filter(c => c.side === s).reduce((a, c) => a + GOODS[c.type].kg, 0), L = w(0), Rr = w(1), d = clamp((L - Rr) / Math.max(10, L + Rr), -1, 1);
      const col = (s, n, k) => `<div><b>${n}<span>${k} kg</span></b>${items.map((c, i) => c.side === s ? `<button class="item" data-i="${i}"><span>${GOODS[c.type].name}</span><span>${GOODS[c.type].kg} kg</span></button>` : '').join('')}</div>`;
      this.open(`<h2>Xếp gánh</h2><p>Chạm vào món hàng để chuyển sang thúng bên kia. Hai thúng càng cân thì đi càng vững.</p><div class="beam"><i style="transform:rotate(${(-d * 16).toFixed(1)}deg)"></i></div><div class="pack">${col(0, 'Thúng trái', L)}${col(1, 'Thúng phải', Rr)}</div><p>${Math.abs(d) < .06 ? 'Gánh rất cân.' : Math.abs(d) < .22 ? `Hơi nặng bên ${d > 0 ? 'trái' : 'phải'}, vẫn đi được.` : `Lệch hẳn về bên ${d > 0 ? 'trái' : 'phải'}, dễ đổ.`} Tổng ${L + Rr} kg, đến ${VBY[o.to].name}.</p><button class="main" data-go>Lên vai</button>`);
      this.on('[data-i]', e => { items[e.dataset.i].side ^= 1; draw(); });
      this.on('[data-go]', () => { this.close(); startOrder(o, items); });
    }; draw();
  },
  result(v, o, r, text) {
    this.open(`<h2>${r.grade}</h2><p class="who">${v.npc}, ${v.name}</p>${text ? `<p class="say">${text}</p>` : '<p class="say">Cảm ơn cháu. Để hàng đấy cho bác.</p>'}<div class="score"><div><b>${r.cond}%</b><span>hàng lành lặn</span></div><div><b>${r.time}</b><span>trên đường</span></div><div><b>${r.pay}</b><span>xu tiền công</span></div></div>${r.gift ? `<p><b>${r.gift}</b></p>` : ''}<button class="main" data-x>Nhận công</button>`, r.after);
    this.on('[data-x]', () => this.close());
  },

  build() {
    if (!G.started || G.panel) return; this.open(`<h2>Dựng bằng tre</h2><p>Bạn đang vác <b>${G.bamboo}</b> cây tre. Đến gần bụi tre để chặt thêm, vác tối đa ${BAMBOO_MAX} cây.</p><div>${BUILDS.map(b => `<div class="offer"><b>${b.name}, ${b.cost} cây</b><button data-b="${b.id}" ${G.bamboo < b.cost ? 'disabled' : ''}>Dựng</button><span>${b.hint}</span></div>`).join('')}</div><button data-x>Đóng</button>`);
    this.on('[data-x]', () => this.close()); this.on('[data-b]', e => { this.close(); buildStructure(e.dataset.b); });
  },
  menu() {
    if (!G.started || G.panel) return; const o = G.order;
    this.open(`<h2>Tạm nghỉ</h2>${o ? `<div><h3>${esc(o.title)}</h3>${G.cargo.map(c => `<div class="offer"><b>${GOODS[c.type].name}</b><b>${Math.round(c.cond)}%</b><span>${c.lost ? 'Đang rơi ngoài đường' : c.side ? 'Thúng phải' : 'Thúng trái'}</span></div>`).join('')}</div>` : ''}
      <label class="set" for="sVol">Âm lượng<input id="sVol" type="range" min="0" max="1" step=".05" value="${Snd.vol}"></label><label class="set" for="sMus">Nhạc nền<input id="sMus" type="checkbox" ${Snd.music ? 'checked' : ''}></label><label class="set" for="sAst">Giữ gánh dễ hơn<input id="sAst" type="checkbox" ${G.assist ? 'checked' : ''}></label><label class="set" for="sQ">Đồ hoạ<select id="sQ">${QUALITY.map((q, i) => `<option value="${i}" ${i === gfx.q ? 'selected' : ''}>${q.name}</option>`).join('')}</select></label><label class="set" for="sAu">Tự chỉnh độ nét để giữ 60 hình/giây<input id="sAu" type="checkbox" ${gfx.auto ? 'checked' : ''}></label><label class="set" for="sBr">Độ sáng<input id="sBr" type="range" min=".6" max="1.6" step=".05" value="${gfx.bright}"></label><label class="set" for="sFp">Hiện số khung hình<input id="sFp" type="checkbox" ${gfx.fps ? 'checked' : ''}></label><label class="set" for="sSen">Độ nhạy góc nhìn<input id="sSen" type="range" min=".3" max="2" step=".1" value="${G.sens}"></label>
      <div class="row"><button class="main" data-x>Đi tiếp</button><button data-help>Cách chơi</button>${o ? '<button data-drop>Trả hàng, nhận lại chuyến</button>' : ''}${window.desktop ? '<button data-full>Toàn màn hình</button><button data-quit>Thoát game</button>' : ''}</div>`, save);
    this.on('[data-full]', () => window.desktop.full()); this.on('[data-quit]', () => { save(); window.desktop.quit(); });
    $('sVol').oninput = e => Snd.setVol(+e.target.value); $('sMus').onchange = e => Snd.music = e.target.checked; $('sAst').onchange = e => G.assist = e.target.checked; $('sSen').oninput = e => G.sens = +e.target.value; $('sQ').onchange = e => setQuality(+e.target.value); $('sAu').onchange = e => { gfx.auto = e.target.checked; if (!gfx.auto) { R.scale = Q().scale; resize(); } saveGfx(); }; $('sBr').oninput = e => { gfx.bright = +e.target.value; saveGfx(); }; $('sFp').onchange = e => { gfx.fps = e.target.checked; $('fps').hidden = !gfx.fps; saveGfx(); };
    this.on('[data-x]', () => this.close()); this.on('[data-help]', () => { this.close(); this.help(); }); this.on('[data-drop]', () => { this.close(); const v = VBY[o.from]; this.fade('Quay lại ' + v.name, () => { clearOrder(); placeAt(v); save(); }); });
  },
  help() {
    const K = this.touch ? [['Cần trái', 'Đi. Kéo nửa phải màn hình để nhìn quanh'], ['Đẩy trái, Đẩy phải', 'Giữ thăng bằng: gánh nghiêng bên nào thì đẩy về bên kia'], ['Khom', 'Hạ thấp người khi gió giật, đi êm qua đàn trâu'], ['Sáo', 'Dỗ trâu hoang'], ['Ngựa', 'Gọi ngựa tới, chạm lần nữa để xuống']]
      : [['W A S D', 'Đi, chuột để nhìn quanh'], ['Q, E', 'Giữ thăng bằng: gánh nghiêng trái thì giữ E, nghiêng phải thì giữ Q'], ['Shift', 'Chạy'], ['Space', 'Nhảy'], ['C', 'Khom người khi gió giật, đi êm qua đàn trâu'], ['F', 'Nói chuyện, nhặt hàng, chặt tre'], ['B', 'Dựng cầu, dây leo, chòi'], ['G', 'Thổi sáo dỗ trâu'], ['H', 'Gọi ngựa, xuống ngựa'], ['M', 'Bản đồ'], ['P', 'Ẩn giao diện để ngắm cảnh'], ['Esc', 'Tạm nghỉ'], ...(window.desktop ? [['F11', 'Toàn màn hình']] : [])];
    this.open(`<h2>Cách chơi</h2><p class="say">Nhận hàng ở mỗi bản, xếp cho cân hai thúng rồi gánh tới nơi. Ngã thì hàng rơi và sứt mẻ. Lối bạn đi nhiều sẽ mòn thành đường, bước nhanh và chắc hơn.</p><div class="keys">${K.map(k => `<kbd>${k[0]}</kbd><span>${k[1]}</span>`).join('')}</div><p>Đất vàng xanh thì dễ đi, đá xám dốc thì trượt. Nước cạn lội được, nước sâu cuốn cả người lẫn hàng.</p><button class="main" data-x>Đã hiểu</button>`);
    this.on('[data-x]', () => this.close());
  },

  // ---- Bản đồ kiểu tranh khắc giấy dó ----
  mapImg: null,
  drawMapBase() {
    const c = document.createElement('canvas'), S = 640; c.width = c.height = S; const x = c.getContext('2d'), im = x.createImageData(S, S), d = im.data;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const wx = i / S * SIZE - HALF, wz = j / S * SIZE - HALF, h = heightRaw(wx, wz), sh = .74 + .42 * clamp(sampleGrid(T.nx, wx, wz) * -.7 + sampleGrid(T.nz, wx, wz) * -.5 + .55, 0, 1), t = clamp(h / 200, 0, 1); let r = lerp(206, 246, t), g = lerp(196, 230, t), b = lerp(140, 200, t);
      if (sampleGrid(T.ny, wx, wz) < .74) { r *= .82; g *= .78; b *= .8; } const e = heightRaw(wx + 1.5, wz), f = heightRaw(wx, wz + 1.5); if (Math.floor(h / 15) !== Math.floor(e / 15) || Math.floor(h / 15) !== Math.floor(f / 15)) { r *= .8; g *= .74; b *= .68; }
      const w = waterAt(wx, wz); if (w && w.w > h) { const dp = smooth(.7, 1.5, w.w - h); r = lerp(150, 34, dp); g = lerp(196, 70, dp); b = lerp(196, 122, dp); } const k = (j * S + i) * 4; d[k] = r * sh; d[k + 1] = g * sh; d[k + 2] = b * sh; d[k + 3] = 255;
    }
    x.putImageData(im, 0, 0); this.mapImg = c;
  },
  map() {
    if (!G.started || G.panel) return; if (!this.mapImg) this.drawMapBase();
    this.open('<h2>Bản đồ</h2><canvas id="mapC" width="1280" height="1280" aria-label="Bản đồ sáu bản"></canvas><p>Chạm vào bản đồ để cắm mốc, chạm lại vào mốc để bỏ. Vùng sông xanh nhạt là chỗ cạn, lội qua được.</p><button class="main" data-x>Đóng</button>', null, true); this.on('[data-x]', () => this.close());
    const c = $('mapC'), x = c.getContext('2d'), S = 1280, k = S / SIZE, X = v => (v + HALF) * k;
    const draw = () => {
      x.drawImage(this.mapImg, 0, 0, S, S); x.setLineDash([10, 9]); x.lineWidth = 4; x.strokeStyle = 'rgba(122,62,30,.8)'; for (const t of T.trails) { x.beginPath(); t.forEach((p, i) => i ? x.lineTo(X(p[0]), X(p[1])) : x.moveTo(X(p[0]), X(p[1]))); x.stroke(); } x.setLineDash([]);
      x.fillStyle = 'rgba(216,53,42,.55)'; for (let q = 0; q < T.wear.length; q++) if (T.wear[q] > .12) x.fillRect((q % STRIDE) * CELL * k - 2, (q / STRIDE | 0) * CELL * k - 2, 5, 5);
      for (const s of structures) { x.strokeStyle = '#1c2450'; x.lineWidth = 9; x.beginPath(); if (s.type === 'hut') x.rect(X(s.x1) - 7, X(s.z1) - 7, 14, 14); else { x.moveTo(X(s.x1), X(s.z1)); x.lineTo(X(s.x2), X(s.z2)); } x.stroke(); }
      x.font = '800 32px Phudu, sans-serif'; x.textAlign = 'center'; x.lineJoin = 'round'; for (const v of VILLAGES) { const to = G.target && G.target.id === v.id; x.beginPath(); x.arc(X(v.x), X(v.z), to ? 16 : 11, 0, 7); x.fillStyle = to ? '#d8352a' : '#1c2450'; x.fill(); x.lineWidth = 9; x.strokeStyle = '#f6e9c9'; const ly = X(v.z) + (v.z < -350 ? 48 : -26); x.strokeText(v.name, X(v.x), ly); x.fillText(v.name, X(v.x), ly); }
      for (const l of loose) { x.beginPath(); x.arc(X(l.x), X(l.z), 9, 0, 7); x.fillStyle = '#f2b632'; x.fill(); x.lineWidth = 3; x.strokeStyle = '#241c1a'; x.stroke(); }
      if (G.way) { x.fillStyle = '#1f8a86'; x.beginPath(); x.moveTo(X(G.way.x), X(G.way.z)); x.lineTo(X(G.way.x) - 15, X(G.way.z) - 40); x.lineTo(X(G.way.x) + 15, X(G.way.z) - 40); x.fill(); }
      x.save(); x.translate(X(P.x), X(P.z)); x.rotate(Math.PI - P.yaw); x.fillStyle = '#d8352a'; x.strokeStyle = '#fff6df'; x.lineWidth = 5; x.beginPath(); x.moveTo(0, -24); x.lineTo(16, 18); x.lineTo(0, 8); x.lineTo(-16, 18); x.closePath(); x.stroke(); x.fill(); x.restore();
    }; draw();
    c.onclick = e => { const b = c.getBoundingClientRect(), wx = (e.clientX - b.left) / b.width * SIZE - HALF, wz = (e.clientY - b.top) / b.height * SIZE - HALF; G.way = G.way && dist2(wx, wz, G.way.x, G.way.z) < 30 ? null : { x: wx, z: wz }; draw(); };
  },

  // ---- Bảng tin mỗi khung hình ----
  mark(id, cls, x, y, z, label) {
    let e = this.marks.get(id); if (!e) { e = document.createElement('div'); e.className = cls; e.innerHTML = '<i></i><span></span>'; $('marks').append(e); this.marks.set(id, e); } e.seen = true;
    const v = _v.set(x, y, z).project(R.cam), w = innerWidth, h = innerHeight; let sx = (v.x * .5 + .5) * w, sy = (-v.y * .5 + .5) * h; const behind = v.z > 1; if (behind) { sx = w - sx; sy = h * .8; }
    const m = 74, off = behind || sx < m || sx > w - m || sy < 90 || sy > h * .72; if (behind) sx = sx < w / 2 ? m : w - m; sx = clamp(sx, m, w - m); sy = clamp(sy, 90, h * .72);
    e.classList.toggle('off', off); e.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) translate(-50%,-50%)`; const s = label + ' ' + Math.round(dist2(x, z, P.x, P.z)) + ' m'; if (e.lastChild.textContent !== s) e.lastChild.textContent = s;
  },
  set(id, s) { const e = $(id); if (e._s !== s) { e._s = s; e.textContent = s; } },
  hud() {
    this.marks.forEach(e => e.seen = false); const t = G.target; if (t) this.mark('to', 'to', t.x, t.h + 17, t.z, t.name); if (G.way) { this.mark('way', 'way', G.way.x, heightRaw(G.way.x, G.way.z) + 5, G.way.z, 'Mốc'); if (dist2(G.way.x, G.way.z, P.x, P.z) < 5) G.way = null; }
    loose.forEach(l => this.mark(l.m.uuid, 'lost', l.x, l.y + 1, l.z, GOODS[l.c.type].name)); this.marks.forEach((e, k) => { if (!e.seen) { e.remove(); this.marks.delete(k); } });
    this.set('goalT', G.order ? G.order.title : STORY[G.chapter] ? 'Tìm người gửi hàng' : 'Đường đã thông'); this.set('goalD', G.order ? (loose.length ? `Nhặt lại ${loose.length} món hàng rơi` : 'Gánh đến ' + VBY[G.order.to].name) : t ? `Gặp ${t.npc} ở ${t.name}` : 'Ghé bản nào cũng có hàng gửi thêm');
    const hh = Math.floor(G.hour), mm = Math.floor((G.hour % 1) * 6) * 10; this.set('clock', `${hh} giờ${mm ? ' ' + mm : ''}, ${G.storm > .6 ? 'mưa giông' : G.storm > .25 ? 'mưa' : P.y > 90 ? 'gió đèo' : sky.night > .6 ? 'đêm quang' : 'trời quang'}`);
    const live = G.cargo.filter(c => !c.lost), has = live.length && !P.mounted, g = $('gauge'); g.classList.toggle('none', !has); g.classList.toggle('hot', Math.abs(P.tilt) > .58); $('gPole').style.transform = `rotate(${(-P.tilt * 27).toFixed(1)}deg)`;
    const st = P.stamina / maxStam(); $('stam').firstChild.style.transform = `scaleX(${st.toFixed(3)})`; $('stam').className = st < .22 || P.noStam > 0 ? 'low' : '';
    this.set('kg', live.length ? weightOf(0) + weightOf(1) + ' kg' : ''); this.set('cond', live.length ? 'Lành ' + Math.round(live.reduce((a, c) => a + c.cond, 0) / live.length) + '%' : ''); this.set('tre', 'Tre ' + G.bamboo);
    const al = G.danger === 2 ? 'Trâu húc, né sang bên!' : G.danger === 1 ? 'Trâu nổi giận!' : (gust.phase === 'warn' && gust.t < 1.3 && has) ? 'Gió giật, khom xuống!' : ''; if ($('alert')._s !== al) { $('alert')._s = al; $('alert').textContent = al; $('alert').classList.toggle('on', !!al); }
    const a = G.act, lab = a && !G.panel ? a.label : ''; if ($('act')._s !== lab) { $('act')._s = lab; $('act').innerHTML = lab ? (this.touch ? '' : '<kbd>F</kbd>') + esc(lab) : ''; $('act').classList.toggle('on', !!lab); }
    if (this.touch) { const q = s => $('pad').querySelector(`[data-k=${s}]`); q('flute').hidden = !G.flute; q('horse').hidden = !horse.own; q('horse').textContent = P.mounted ? 'Xuống' : 'Ngựa'; q('run').classList.toggle('on', Inp.runT); q('crouch').classList.toggle('on', Inp.crT); }
  },
};

// ---------- Điều khiển ----------
const Inp = {
  k: {}, hold: {}, sx: 0, sy: 0, runT: false, crT: false, jumpQ: false, yaw: Math.PI, pitch: .22, look: 0,
  reset() { this.k = {}; this.hold = {}; this.sx = this.sy = 0; this.crT = false; },
  read() {
    const k = this.k; let f = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) - this.sy, s = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + this.sx; const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    const o = { x: fx * f - fz * s, z: fz * f + fx * s, run: !!(k.ShiftLeft || k.ShiftRight || this.runT), jump: this.jumpQ, crouch: !!(k.KeyC || k.ControlLeft || this.crT), balL: !!(k.KeyQ || this.hold.balL), balR: !!(k.KeyE || this.hold.balR) }; this.jumpQ = false; return o;
  },
  turn(dx, dy) { this.yaw -= dx * .0032 * G.sens; this.pitch = clamp(this.pitch + dy * .0026 * G.sens, -.35, 1.2); this.look = R.time.value; },
  key(c) {
    if (G.cut) return; if (c === 'Escape') return G.panel ? UI.close() : UI.menu(); if (c === 'KeyM' && G.panel && $('mapC')) return UI.close(); if (G.panel || !G.started) return;
    if (c === 'Space') this.jumpQ = true; if (c === 'KeyF' || c === 'Enter') doAct(); if (c === 'KeyB') UI.build(); if (c === 'KeyM') UI.map(); if (c === 'KeyG') playFlute(); if (c === 'KeyH') P.mounted ? dismount() : callHorse(); if (c === 'KeyP') document.body.classList.toggle('photo');
  },
  init() {
    addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' && e.code !== 'Escape') return; if (G.started && !G.panel && /^(Space|Arrow|Tab)/.test(e.code)) e.preventDefault(); if (e.repeat) return; if (!G.panel) this.k[e.code] = true; if (G.panel && (e.code === 'Enter' || e.code === 'Space')) return; this.key(e.code); });
    addEventListener('keyup', e => this.k[e.code] = false); addEventListener('blur', () => this.reset());
    const cv = $('gl'); cv.tabIndex = -1; let drag = null, stick = null;
    cv.addEventListener('pointerdown', e => {
      Snd.start(); if (document.body.classList.contains('photo') && e.pointerType !== 'mouse') document.body.classList.remove('photo'); if (!G.started || G.panel) return;
      if (e.pointerType === 'mouse') { if (cv.requestPointerLock && !document.pointerLockElement) { try { const p = cv.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (_) { /* khung nhúng chặn khoá chuột: vẫn kéo được */ } } drag = e.pointerId; return; }
      if (e.clientX < innerWidth * .45 && stick === null) { stick = e.pointerId; const b = $('stick').getBoundingClientRect(); this.c = [b.left + b.width / 2, b.top + b.height / 2]; if (dist2(e.clientX, e.clientY, ...this.c) > 95) this.c = [e.clientX, e.clientY]; mv(e); } else if (drag === null) { drag = e.pointerId; this.p = [e.clientX, e.clientY]; }
    });
    const mv = e => { let dx = (e.clientX - this.c[0]) / 48, dy = (e.clientY - this.c[1]) / 48; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } this.sx = l < .15 ? 0 : dx; this.sy = l < .15 ? 0 : dy; $('stick').querySelector('i').style.transform = `translate(${dx * 38}px,${dy * 38}px)`; };
    addEventListener('pointermove', e => { if (document.pointerLockElement === cv) { this.turn(e.movementX, e.movementY); return; } if (e.pointerId === stick) mv(e); else if (e.pointerId === drag) { if (e.pointerType === 'mouse') this.turn(e.movementX, e.movementY); else { this.turn((e.clientX - this.p[0]) * 1.7, (e.clientY - this.p[1]) * 1.5); this.p = [e.clientX, e.clientY]; } } });
    const up = e => { if (e.pointerId === stick) { stick = null; this.sx = this.sy = 0; $('stick').querySelector('i').style.transform = ''; } if (e.pointerId === drag) drag = null; }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
    cv.addEventListener('contextmenu', e => e.preventDefault()); cv.addEventListener('wheel', e => { G.zoom = clamp(G.zoom + e.deltaY * .004, 2.6, 11); }, { passive: true });
    $('pad').querySelectorAll('button').forEach(b => { const k = b.dataset.k; b.addEventListener('pointerdown', e => { e.preventDefault(); Snd.start(); if (k === 'jump') this.jumpQ = true; else if (k === 'run') this.runT = !this.runT; else if (k === 'crouch') this.crT = !this.crT; else if (k === 'flute') playFlute(); else if (k === 'horse') P.mounted ? dismount() : callHorse(); else { this.hold[k] = true; b.classList.add('on'); } }); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, () => { if (/bal/.test(k)) { this.hold[k] = false; b.classList.remove('on'); } }); });
    $('act').onclick = () => doAct(); $('bMap').onclick = () => UI.map(); $('bMenu').onclick = () => UI.menu(); $('bBuild').onclick = () => UI.build(); $('panel').addEventListener('pointerdown', e => { if (e.target === $('panel') && $('sheet').querySelector('[data-x]')) UI.close(); });
    document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && G.started && !G.panel && !G.cut && !G.busy) UI.menu(); });   // Esc nhả chuột thì tạm dừng
    document.body.classList.toggle('touch', UI.touch);
  },
};
