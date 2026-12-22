// Vòng lặp chính, cốt truyện, lưu game, máy quay.
const KEY = 'ganh-qua-deo-1';
const fresh = () => ({ chapter: 0, order: null, cargo: [], coins: 0, bamboo: 0, up: { pole: 0, shoes: 0, lungs: 0, cover: 0 }, flute: false, hour: 7.2, day: 1, storm: 0, weather: { t: 200, target: 0 }, way: null, target: null, act: null, assist: UI.touch, sens: 1, zoom: 6.4, danger: 0, panel: false, started: false, busy: false, cut: null, orderT: 0, stats: { falls: 0, done: 0, built: 0, time: 0, best: 0 } });
const G = fresh();

// ---------- Lưu ----------
function snapshot() {
  const wear = []; T.wear.forEach((v, i) => { if (v > .04) wear.push(i, Math.round(v * 100)); });
  return { v: 1, chapter: G.chapter, order: G.order, cargo: G.cargo, coins: G.coins, bamboo: G.bamboo, up: G.up, flute: G.flute, hour: G.hour, day: G.day, assist: G.assist, sens: G.sens, orderT: G.orderT, stats: G.stats, vol: Snd.vol, music: Snd.music, horse: horse.own, p: [P.x, P.y, P.z, P.yaw], hp: [horse.x, horse.z, horse.beast.root.visible], loose: loose.map(l => [G.cargo.indexOf(l.c), l.x, l.z]), st: structures.map(({ type, x1, z1, x2, z2, y1, y2, ry }) => ({ type, x1, z1, x2, z2, y1, y2, ry })), wear };
}
function save() { if (!G.started || G.cut) return; try { localStorage.setItem(KEY, JSON.stringify(snapshot())); } catch (_) { /* trình duyệt chặn lưu: vẫn chơi được */ } }
function readSave() { try { const d = JSON.parse(localStorage.getItem(KEY)); return d && d.v === 1 ? d : null; } catch (_) { return null; } }
function applySave(d) {
  for (const k of ['chapter', 'order', 'cargo', 'coins', 'bamboo', 'up', 'flute', 'hour', 'day', 'assist', 'sens', 'orderT', 'stats']) if (d[k] !== undefined) G[k] = d[k];
  Snd.vol = d.vol; Snd.music = d.music; horse.own = d.horse; [P.x, P.y, P.z, P.yaw] = d.p; Inp.yaw = P.yaw; if (d.hp[2]) { horse.x = d.hp[0]; horse.z = d.hp[1]; horse.y = heightRaw(horse.x, horse.z); horse.beast.root.visible = true; }
  d.st.forEach(s => structures.push(makeStructure(s))); for (let i = 0; i < d.wear.length; i += 2) { const k = d.wear[i]; T.wear[k] = d.wear[i + 1] / 100; refreshWear(k % STRIDE, k / STRIDE | 0); }
  d.loose.forEach(([i, x, z]) => { const c = G.cargo[i]; if (!c) return; dropItem(c); const l = loose[loose.length - 1]; Object.assign(l, { x, z, y: heightRaw(x, z), vx: 0, vz: 0, vy: 0, t: 99 }); }); refreshCargoMesh(); setTarget();
}
function placeAt(v) { P.mounted = false; P.x = v.x + 1; P.z = v.z + 5; P.y = heightRaw(P.x, P.z); P.vx = P.vz = P.vy = 0; P.tilt = P.tiltV = 0; P.state = 'walk'; P.yaw = Math.PI; Inp.yaw = Math.PI; grass.px = null; refreshCargoMesh(); }

// ---------- Chuyến hàng ----------
function setTarget() { G.target = G.order ? VBY[G.order.to] : STORY[G.chapter] ? VBY[STORY[G.chapter].from] : null; }
function sideOrders(v) {
  const rng = makeRng(G.day * 97 + G.stats.done * 31 + v.x * 3 + 5000), known = new Set(['ben']); STORY.slice(0, G.chapter).forEach(s => known.add(s.to)); known.delete(v.id); const to = [...known]; if (!to.length) return [];
  const pool = { ben: ['muoi', 'vai', 'den'], che: ['che', 'thuoc'], gom: ['gom', 'bat'], ho: ['ca', 'mam'], may: ['nep', 'vai'], dinh: ['thuoc', 'den'] }[v.id];
  return Array.from({ length: 2 }, (_, i) => { const t = to[(rng() * to.length | 0) % to.length], n = 2 + (rng() * 3 | 0) + i, goods = Array.from({ length: n }, () => pool[rng() * pool.length | 0]), kg = goods.reduce((a, g) => a + GOODS[g].kg, 0); return { to: t, goods, pay: Math.round((dist2(v.x, v.z, VBY[t].x, VBY[t].z) * .05 + kg * 1.1) * (goods.some(g => GOODS[g].frag > 1.5) ? 1.3 : 1) / 5) * 5 }; });
}
function startOrder(o, items) {
  G.order = o; G.cargo = items; G.orderT = 0; if (o.gift === 'flute') { G.flute = true; UI.toast(UI.touch ? 'Bạn có cây sáo. Chạm Sáo khi gần đàn trâu.' : 'Bạn có cây sáo. Nhấn G khi gần đàn trâu.', 6000); }
  else if (o.story && G.chapter === 0) UI.toast(UI.touch ? 'Gánh nghiêng bên nào thì đẩy về bên kia.' : 'Gánh nghiêng trái thì giữ E, nghiêng phải thì giữ Q.', 7000);
  if (o.storm) { G.weather = { t: 9999, target: .85 }; G.hour = Math.max(G.hour, 14); if (G.hour > 16.5) G.hour = 14; } refreshCargoMesh(); setTarget(); Snd.good(); save();
}
function clearOrder() { loose.splice(0).forEach(l => R.scene.remove(l.m)); G.cargo = []; if (G.order && G.order.storm) G.weather = { t: 60, target: 0 }; G.order = null; refreshCargoMesh(); setTarget(); }
function deliver(v) {
  const o = G.order, cond = Math.round(G.cargo.reduce((a, c) => a + c.cond, 0) / G.cargo.length), m = Math.floor(G.orderT / 60), s = Math.floor(G.orderT % 60), pay = Math.round(o.pay * (.35 + .65 * cond / 100) * (cond >= 95 ? 1.25 : 1)), st = o.story ? STORY[G.chapter] : null;
  const grade = cond >= 95 ? 'Vẹn nguyên' : cond >= 75 ? 'Lành lặn' : cond >= 45 ? 'Sứt mẻ ít nhiều' : 'Hư gần hết', last = st && G.chapter === STORY.length - 1; let gift = ''; if (P.mounted) dismount();
  clearOrder(); G.coins += pay; G.stats.done++; G.stats.best = Math.max(G.stats.best, cond); if (st) { G.chapter++; if (st.giftEnd === 'horse') { horse.own = true; gift = UI.touch ? 'Bạn có ngựa thồ. Chạm Ngựa để gọi.' : 'Bạn có ngựa thồ. Nhấn H để gọi, F để lên lưng.'; } } setTarget(); Snd.good(); save();
  UI.result(v, o, { grade, cond, time: `${m}:${String(s).padStart(2, '0')}`, pay, gift, after: last ? ending : () => { const n = STORY[G.chapter]; if (st && n) UI.toast(n.from === v.id ? `${v.npc} còn việc muốn nhờ.` : `Tìm ${VBY[n.from].npc} ở ${VBY[n.from].name}.`, 5000); } }, st && st.thanks);
}

// ---------- Hành động quanh người chơi ----------
function findAct() {
  if (P.state !== 'walk' || P.flute > 0 || G.busy) return null; let best = null, bd = 1e9; const add = (d, max, label, fn) => { if (d < max && d < bd) { bd = d; best = { label, fn }; } };
  for (const l of loose) add(dist2(l.x, l.z, P.x, P.z) - 1.5, 1.7, 'Nhặt ' + GOODS[l.c.type].name.toLowerCase(), () => pickUp(l));
  for (const v of VILLAGES) add(dist2(v.npcPos.x, v.npcPos.z, P.x, P.z) - 1, 3.8, G.order && G.order.to === v.id ? 'Giao hàng cho ' + v.npc : 'Nói chuyện với ' + v.npc, () => UI.village(v));
  if (!P.mounted && horse.beast.root.visible) add(dist2(horse.x, horse.z, P.x, P.z), 2.7, 'Lên ngựa', mount);
  for (const s of structures) if (s.type === 'hut') add(dist2(s.x1, s.z1, P.x, P.z), 3.6, 'Nghỉ trong chòi', () => UI.fade('Củi nổ lách tách', () => { P.stamina = maxStam(); G.hour = (G.hour + 3) % 24; if (!(G.order && G.order.storm)) G.weather = { t: 140, target: 0 }; G.cargo.forEach(c => c.cond = Math.min(100, c.cond + 8)); save(); }));
  if (!P.mounted && G.bamboo < BAMBOO_MAX) for (const b of world.bamboo) if (R.time.value - b.t > 90) add(dist2(b.x, b.z, P.x, P.z) + .6, 3.4, 'Chặt tre', () => { b.t = R.time.value; const n = Math.min(3, BAMBOO_MAX - G.bamboo); G.bamboo += n; Snd.step('wood'); setTimeout(() => Snd.step('wood'), 160); UI.toast(`Thêm ${n} cây tre, đang vác ${G.bamboo}.`); });
  return best;
}
function doAct() { if (G.act && !G.panel && !G.cut) { Snd.ui(); G.act.fn(); G.act = null; } }
function playFlute() { if (!G.flute || P.mounted || P.state !== 'walk' || P.flute > 0 || !P.ground) return; P.flute = 2.6; Snd.flute(); }

function planBridge() {
  const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), y1 = P.y, x1 = P.x + fx * .4, z1 = P.z + fz * .4; let low = false;
  for (let d = 3; d <= 30; d += .5) { const x = x1 + fx * d, z = z1 + fz * d, h = heightRaw(x, z), w = waterAt(x, z), wet = w && w.w > h + .1; if (wet || h < y1 - 1.2) { low = true; if (h > y1 + 2) return null; } else if (low && h > y1 - 4 && h < y1 + 5 && !wet) { const e = d + 1.2; return { type: 'bridge', x1, z1, y1: heightRaw(x1, z1) + .12, x2: x1 + fx * e, z2: z1 + fz * e, y2: heightRaw(x1 + fx * e, z1 + fz * e) + .12 }; } else if (h > y1 + 5) return null; }
  return null;
}
function buildStructure(id) {
  const b = BUILDS.find(q => q.id === id); if (G.bamboo < b.cost) return; if (P.mounted) return UI.toast('Xuống ngựa rồi hẵng dựng.'); let s = null; const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw);
  if (id === 'bridge') { s = planBridge(); if (!s) return UI.toast('Không bắc được ở đây. Đứng sát bờ và quay mặt sang bờ bên kia, trong tầm 30 m.', 4500); }
  else if (id === 'rope') { let d = 30; while (d > 8 && (Math.abs(P.x + fx * d) > EDGE || Math.abs(P.z + fz * d) > EDGE)) d -= 2; s = { type: 'rope', x1: P.x, z1: P.z, x2: P.x + fx * d, z2: P.z + fz * d }; }
  else { const x = P.x + fx * 3.4, z = P.z + fz * 3.4, w = waterAt(x, z); if (slopeDeg(x, z) > 24 || (w && w.w > heightRaw(x, z))) return UI.toast('Chỗ này không đủ bằng để dựng chòi.'); s = { type: 'hut', x1: x, z1: z, ry: P.yaw + Math.PI }; }
  G.bamboo -= b.cost; G.stats.built++; structures.push(makeStructure(s)); Snd.step('wood'); [120, 260, 420].forEach(t => setTimeout(() => Snd.step('wood'), t)); UI.toast(b.name + ' đã xong. Công trình sẽ ở lại đây mãi.'); save();
}

// ---------- Kết ----------
const sky3 = { im: null, l: [] };
function ending() {
  const v = VBY.dinh; G.cut = { t: 0, beats: 0 }; G.weather = { t: 9999, target: 0 }; document.body.classList.add('end'); if (document.pointerLockElement) document.exitPointerLock(); G.busy = true; $('fade').textContent = 'Đêm giao thừa'; $('fade').classList.add('on');
  setTimeout(() => {
    G.hour = 21; G.storm = 0; P.x = v.x; P.z = v.z + 7.3; P.y = heightRaw(P.x, P.z) + .65; P.yaw = 0; P.vx = P.vz = 0; const d = goodMesh('trong'); d.scale.setScalar(2.1); d.position.set(v.x, v.h + 1.7, v.z + 9); d.rotation.x = Math.PI / 2; d.position.z -= .5; R.scene.add(d); G.cut.drum = d;
    const n = 420, rng = makeRng(77); sky3.im = new THREE.InstancedMesh(lanternGeo(), MAT.glow, n); sky3.im.frustumCulled = false; sky3.l = Array.from({ length: n }, (_, i) => { const q = VILLAGES[i % 6]; return { x: q.x + (rng() - .5) * 60, z: q.z + (rng() - .5) * 60, y: q.h, v: 2.2 + rng() * 3, d: 5 + rng() * 16, p: rng() * 6, w: (rng() - .5) * 1.8 }; }); R.scene.add(sky3.im); updateLanterns(0);
    G.cut.t = 0; G.cut.on = true; $('fade').classList.remove('on'); G.busy = false;
  }, 1100);
}
function updateLanterns(t) { sky3.l.forEach((l, i) => { const k = Math.max(0, t - l.d); sky3.im.setMatrixAt(i, TRS(l.x + Math.sin(k * .3 + l.p) * 4 + l.w * k, l.y + k * l.v, l.z + Math.cos(k * .25 + l.p) * 4, 0, 0, 0, k > 0 ? 2.6 : .001)); }); sky3.im.instanceMatrix.needsUpdate = true; }
function updateCut(dt) {
  const c = G.cut; if (!c.on) return; c.t += dt; const v = VBY.dinh; const times = [1.6, 3, 4.4, 5.2, 6, 6.6, 7.2]; if (c.beats < times.length && c.t > times[c.beats]) { c.beats++; Snd.drum(); } if (c.beats >= times.length && c.t > times[6] + (c.beats - 6) * 3.2) { c.beats++; Snd.drum(.45); }
  const m = P.model; poseWalk(m, 0, 0, 0, 0, 0); const hit = times.some(q => c.t > q - .25 && c.t < q + .1); m.aR.up.rotation.set(hit ? -1.1 : -2.2, 0, -.2); m.aL.up.rotation.set(-1.3, 0, .2); m.body.rotation.set(0, 0, 0); m.root.rotation.set(0, 0, 0); m.root.position.set(P.x, P.y, P.z); P.pole.visible = false; R.playerPos.value.set(P.x, P.y, P.z); updateLanterns(c.t);
  const k = smooth(3, 13, c.t), a = lerp(2.4, 3.7, k) + c.t * .012, r = lerp(5, 27, k), h = lerp(1.7, 9, k); R.cam.position.set(v.x + Math.sin(a) * r, Math.max(v.h + h, heightRaw(v.x + Math.sin(a) * r, v.z + 8 + Math.cos(a) * r) + 2), v.z + 8 + Math.cos(a) * r); R.cam.lookAt(v.x, v.h + lerp(2, 4.5, k), v.z + 8 + k * 3);
  if (c.t > 13 && !c.cr) { c.cr = true; const e = document.createElement('section'), s = G.stats; e.id = 'credits'; e.innerHTML = `<h2>Sáu bản cùng nghe tiếng trống</h2><p>Đèn bay lên từ khắp các thung lũng. Đường đã có người đi, và người đi sau cứ theo vết chân của Mây.</p><p>${s.done} chuyến hàng, ${s.built} công trình tre, ${s.falls} lần ngã, ${Math.round(s.time / 60)} phút trên đường.</p><button class="main">Đi gánh tiếp</button>`; document.body.append(e); e.querySelector('button').onclick = () => { e.remove(); R.scene.remove(sky3.im, c.drum); document.body.classList.remove('end'); G.cut = null; G.hour = 6.4; placeAt(v); setTarget(); save(); }; }
}

// ---------- Máy quay ----------
const camP = new THREE.Vector3(), camL = new THREE.Vector3(); let camInit = false;
function updateCam(dt, snap) {
  const mv = Math.hypot(P.vx, P.vz); if (R.time.value - Inp.look > (UI.touch ? .9 : 2.5) && mv > 1.5 && !snap) { const d = angDiff(Inp.yaw, P.yaw); if (Math.abs(d) < 2.3) Inp.yaw += d * (1 - Math.exp(-(UI.touch ? 1.1 : .7) * dt)); }
  const dst = G.zoom + (P.mounted ? 2 : 0), cp = Math.cos(Inp.pitch), tx = P.x, ty = P.y + (P.mounted ? 2.1 : 1.55) - P.crouch * .3, tz = P.z; let d = dst;
  const dx = -Math.sin(Inp.yaw) * cp, dy = Math.sin(Inp.pitch), dz = -Math.cos(Inp.yaw) * cp; for (let s = 1; s <= dst; s += .5) if (heightRaw(tx + dx * s, tz + dz * s) + .35 > ty + dy * s) { d = Math.max(1.6, s - .4); break; }
  _v.set(tx, ty, tz); if (snap || !camInit) { camL.copy(_v); G.cd = d; camInit = true; } else { camL.x = damp(camL.x, tx, 14, dt); camL.z = damp(camL.z, tz, 14, dt); camL.y = damp(camL.y, ty, 8, dt); G.cd = damp(G.cd, d, d < G.cd ? 12 : 3, dt); }
  camP.set(camL.x + dx * G.cd, camL.y + dy * G.cd, camL.z + dz * G.cd); camP.y = Math.max(camP.y, heightRaw(camP.x, camP.z) + .45); const sh = P.hurt * .12 + (gust.phase === 'blow' ? gust.power * .025 : 0); camP.x += (Math.random() - .5) * sh; camP.y += (Math.random() - .5) * sh; R.cam.position.copy(camP); _v.copy(camL); _v.y += .35; R.cam.lookAt(_v); if (!P.mounted) R.cam.rotateZ(P.tilt * .035);
  const fov = 58 + clamp(P.speed - 5, 0, 6) * 1.1 + (innerHeight > innerWidth ? 9 : 0); if (Math.abs(R.cam.fov - fov) > .05) { R.cam.fov = damp(R.cam.fov, fov, 4, dt); R.cam.updateProjectionMatrix(); }
}

// ---------- Vòng lặp ----------
function resize() { const w = innerWidth, h = innerHeight; R.gl.setSize(w, h, false); R.cam.aspect = w / h; R.cam.updateProjectionMatrix(); }
const perf = { n: 0, t: 0, warm: 0 };
function tune(dt) { perf.warm += dt; if (perf.warm < 3 || document.hidden) return; perf.n++; perf.t += dt; if (perf.t < 3) return; const fps = perf.n / perf.t; perf.n = perf.t = 0; const pr = R.gl.getPixelRatio(); if (fps < 34 && pr > .7) { R.gl.setPixelRatio(Math.max(.65, pr * .82)); resize(); } else if (fps < 24 && R.gl.shadowMap.enabled && R.sun.castShadow) R.sun.castShadow = false; else if (fps < 24 && grass.mesh.count > 1500) grass.mesh.count = 1500; }
let last = 0, frame = 0, saveT = 0;
function step(dt) {      // một bước mô phỏng, tách riêng để chạy thử tự động
  R.time.value += dt;
  if (G.started && !G.cut && !G.panel && !G.busy) {
    G.orderT += G.order ? dt : 0; G.stats.time += dt; G.hour = (G.hour + dt / 42 * (G.hour > 19.5 || G.hour < 5 ? 1.7 : 1)) % 24;
    G.weather.t -= dt; if (G.weather.t < 0) { const wet = G.weather.target > 0; G.weather = wet ? { t: 170 + Math.random() * 160, target: 0 } : { t: 55 + Math.random() * 45, target: G.chapter < 2 ? .12 : .35 + Math.random() * .3 }; }
    updateGust(dt); updatePlayer(dt, Inp.read()); updateLoose(dt); updateBuffalo(dt); updateHorse(dt); G.act = findAct(); saveT += dt; if (saveT > 12 && P.ground) { saveT = 0; save(); }
  }
  G.storm = damp(G.storm, G.weather.target, .25, dt);
}
function loop(now) {
  requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000 || .016), raw = Math.min(.3, (now - last) / 1000 || .016); last = now; frame++; step(dt); tune(raw);
  if (G.cut) updateCut(dt); else if (!G.started) titleCam(dt); else updateCam(dt);
  draw(dt);
}
function draw(dt) {
  updateSky(G.hour, G.storm, P); R.wet.value = damp(R.wet.value, G.storm > .2 ? 1 : 0, .3, dt); R.rainA.value = clamp(G.storm * 1.3 - .1, 0, 1); R.rain.visible = R.rainA.value > .02; R.streak.visible = R.gust.value > .03; if (R.rain.visible && gust.phase === 'calm') { R.windVec.value.set(.8, .3); }
  world.halo.material.opacity = Math.max(sky.night, G.storm * .4) * .5; R.mistMat.color.copy(R.skyHor.value); R.mistMat.opacity = lerp(.26, .36, G.storm); for (const m of mist) { m.position.x += m.userData.v * dt; if (m.position.x > 520) m.position.x = -520; m.rotation.y = Math.atan2(R.cam.position.x - m.position.x, R.cam.position.z - m.position.z); m.visible = dist2(m.position.x, m.position.z, R.cam.position.x, R.cam.position.z) > 105; }
  for (const v of VILLAGES) { const p = v.person, d = dist2(v.x, v.z, P.x, P.z); p.root.visible = d < 160; if (p.root.visible) { p.t += dt; poseWalk(p, 0, 0, 0, 0, 0); p.torso.rotation.z = Math.sin(p.t) * .02; p.head.rotation.y = Math.sin(p.t * .4) * .3; const near = dist2(v.npcPos.x, v.npcPos.z, P.x, P.z) < 14, wave = near && Math.sin(p.t * .5) > .2; p.aR.up.rotation.set(wave ? -2.6 : -.1, 0, wave ? -.35 : -.1); if (wave) p.aR.low.rotation.set(-.4, 0, Math.sin(p.t * 8) * .5); p.root.rotation.y += angDiff(p.root.rotation.y, near ? Math.atan2(P.x - v.npcPos.x, P.z - v.npcPos.z) : .4) * .06; } }
  updateGrass(P.x, P.z); if (frame % 8 === 0) cullSectors(); if (G.started && !G.cut && frame % 2 === 0) UI.hud();
  if (frame % 10 === 0) { let rv = 0; if (T.river.length) { const gi = clamp(Math.round((P.x + HALF) / CELL), 0, NG), gj = clamp(Math.round((P.z + HALF) / CELL), 0, NG); rv = 1 - smooth(4, 60, T.riverD[gj * STRIDE + gi]); } Snd.ambient(clamp(smooth(50, 170, P.y) * .4 + gust.power * .8 + G.storm * .4, 0, 1.2), rv, R.rainA.value); Snd.mood = G.storm; } Snd.tick();
  R.gl.render(R.scene, R.cam);
}
function titleCam() { const t = R.time.value, a = Inp.yaw + 2.72 + Math.sin(t * .07) * .12, wide = innerWidth > innerHeight; const r = wide ? 6.4 : 7.4; R.cam.position.set(P.x + Math.sin(a) * r, P.y + 1.35, P.z + Math.cos(a) * r); R.cam.position.y = Math.max(R.cam.position.y, heightRaw(R.cam.position.x, R.cam.position.z) + .6); const s = wide ? 2.7 : 0; R.cam.lookAt(P.x + Math.cos(a) * -s, P.y + (wide ? .75 : -.5), P.z + Math.sin(a) * s); posePlayer(.016, 0, .5, 0); }

async function boot(hot) {
  const bar = p => { $('load').firstElementChild.style.setProperty('--p', p + '%'); return new Promise(r => setTimeout(r, 20)); };
  if (!window.THREE) { $('load').lastElementChild.textContent = 'Không tải được thư viện đồ hoạ. Kiểm tra mạng rồi tải lại trang.'; return; }
  try { initRenderer($('gl')); } catch (e) { $('load').lastElementChild.textContent = 'Trình duyệt này không bật được WebGL nên chưa chơi được.'; return; }
  await bar(8); generateTerrain(); await bar(45); initMaterials(); buildSky(); buildGround(); buildWater(); await bar(62); buildVillages(); await bar(72); buildPlantGeo(); plantWorld(); buildGrass(); await bar(88); buildMist(); buildWeather(); initActors(); Inp.init(); resize(); addEventListener('resize', resize); await bar(100);
  const sv = (hot && hot.v === 1 && hot) || readSave();
  Object.assign(P, TITLE); P.y = heightRaw(P.x, P.z); Inp.yaw = P.yaw; G.hour = 6.75; G.cargo = ['nep', 'gom', 'den', 'vai'].map((t, i) => ({ type: t, side: i % 2, cond: 100, lost: false })); refreshCargoMesh();
  $('load').hidden = true; $('start').hidden = false; if (sv) { $('bGo').textContent = 'Đi tiếp'; $('bNew').hidden = false; }
  const go = d => { Snd.start(); document.body.classList.remove('title'); G.cargo = []; Object.assign(G, fresh(), { busy: true }); G.started = true; if (d) applySave(d); else { try { localStorage.removeItem(KEY); } catch (_) { /* bỏ qua */ } placeAt(VBY.ben); P.z += 7; Inp.yaw = P.yaw = Math.PI; setTarget(); } G.busy = false; grass.px = null; updateCam(.016, true); if (!d) UI.toast(UI.touch ? 'Dùng cần trái để đi tới gặp bà Lụa.' : 'Dùng W A S D đi tới gặp bà Lụa. Bấm vào màn hình để nhìn bằng chuột.', 8000); };
  $('bGo').onclick = () => go(sv); $('bNew').onclick = () => go(null); $('bHelp').onclick = () => UI.help(); if (window.desktop) { const q = document.createElement('button'); q.textContent = 'Thoát'; q.onclick = () => window.desktop.quit(); $('start').append(q); }
  addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); Snd.ctx && Snd.ctx.suspend(); } else Snd.ctx && Snd.ctx.resume(); });
  window.claude?.hot?.snapshot?.(() => G.started && !G.cut ? snapshot() : sv || {}); requestAnimationFrame(loop);
}
const TITLE = { x: -60, z: 120, yaw: 2.4 };
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
