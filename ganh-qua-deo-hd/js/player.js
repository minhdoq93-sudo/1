// Người chơi: di chuyển, trượt dốc, lội sông, giữ thăng bằng đòn gánh, ngã rơi hàng; ngựa thồ và trâu hoang.
const P = {
  x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: Math.PI, ground: true, stamina: 100, tilt: 0, tiltV: 0,
  state: 'walk', st: 0, phase: 0, speed: 0, crouch: 0, wade: 0, slide: false, noStam: 0, mounted: false, flute: 0, onDeck: null, hurt: 0, dist: 0, rope: false, warned: 0,
};
const horse = { own: false, x: 0, y: 0, z: 0, yaw: 0, sp: 0, beast: null, refuse: 0 };
const buffalo = [];
const loose = [];     // hàng đang rơi vãi ngoài đồng
const structures = [];
const gust = { t: 9, phase: 'calm', power: 0, dir: 1, ang: 0 };

const cargoOf = s => G.cargo.filter(c => c.side === s && !c.lost);
const weightOf = s => cargoOf(s).reduce((a, c) => a + GOODS[c.type].kg, 0);
const maxStam = () => 100 + G.up.lungs * 28;

async function initActors() {
  await Promise.all([loadBeast('horse'), loadBeast('buffalo')]); const ids = Object.keys(CAST), rs = await Promise.all(ids.map(loadPerson)), byId = Object.fromEntries(ids.map((k, i) => [k, rs[i]]));
  P.model = byId.may; R.scene.add(P.model.root); P.pole = makePole(); P.model.root.add(P.pole);
  P.fl = partsGroup([[cy(.0085, .0085, .46, 12), 'bamboo', TRS(0, 0, 0, 0, 0, Math.PI / 2), 0xd9b56a], ...[0, 1, 2, 3, 4, 5].map(i => [cy(.0032, .0032, .004, 8), 'plain', TRS(.02 + i * .024, 0, .0085, Math.PI / 2, 0, 0), 0x120c08])], { mover: 1 }); P.model.root.add(P.fl); P.fl.visible = false;
  P.lantern = partsGroup(lanternParts(0, -.32, 0, .62), { mover: 1 }); P.pole.add(P.lantern); P.lantern.position.set(-.80, -.02, .06); P.lamp = new THREE.PointLight(0xff9f58, 0, 22, 1.7); P.lamp.position.set(-.8, 1.0, .5); P.model.root.add(P.lamp);
  horse.beast = makeBeast('horse'); horse.beast.root.visible = false; R.scene.add(horse.beast.root);
  horse.bags = [1, -1].map(s => { const h = new THREE.Group(); h.position.set(s * .50, 1.04, -.02); h.add(partsGroup([[lat([[.02, 0], [.17, .01], [.20, .06], [.215, .30], [.235, .40], [.245, .405], [.235, .41], [.205, .30], [.19, .06], [.16, .025], [.02, .02]], 32), 'weave', TRS(0, -.30, 0), 0xe6c78c], [new THREE.TorusGeometry(.236, .013, 8, 36), 'bamboo', TRS(0, .105, 0, Math.PI / 2, 0, 0), 0xa9844c], [bx(.03, .5, .05), 'leather', TRS(-s * .10, .30, .1, 0, 0, s * .9)], [bx(.03, .5, .05), 'leather', TRS(-s * .10, .30, -.1, 0, 0, s * .9)]], { mover: 1 })); h.goods = new THREE.Group(); h.goods.position.y = -.26; h.add(h.goods); horse.beast.root.add(h); horse.beast.attach('body', h); return h; });
  for (const v of VILLAGES) { v.person = byId[{ ben: 'lua', che: 'sinh', gom: 'tho', ho: 'van', may: 'pao', dinh: 'tram' }[v.id]]; v.person.root.position.set(v.npcPos.x, heightRaw(v.npcPos.x, v.npcPos.z), v.npcPos.z); R.scene.add(v.person.root); }
  for (const [x, z, n] of [[262, 20, 3], [-60, -120, 3], [-262, 30, 2], [120, 215, 2], [150, -205, 2]]) for (let i = 0; i < n; i++) { const b = makeBeast('buffalo'); Object.assign(b, { hx: x, hz: z, x: x + (i - 1) * 6, z: z + (i % 2) * 5, yaw: i * 2, state: 'graze', t: i * 2, calm: 0, sp: 0 }); b.y = heightRaw(b.x, b.z); b.root.scale.setScalar(1.02 + i * .05); buffalo.push(b); R.scene.add(b.root); }
}
function refreshCargoMesh() {
  const onHorse = P.mounted; [0, 1].forEach(s => { fillBasket(P.pole.sides[s], onHorse ? [] : cargoOf(s).map(c => c.type)); fillBasket(horse.bags[s], onHorse ? cargoOf(s).map(c => c.type) : []); }); P.pole.visible = !onHorse; P.carry = !onHorse;
}

// Mặt phẳng để đứng: đất hoặc sàn cầu
function floorAt(x, z, y) {
  let h = heightRaw(x, z), deck = null;
  for (const s of structures) if (s.type === 'bridge') {
    const dx = s.x2 - s.x1, dz = s.z2 - s.z1, L2 = dx * dx + dz * dz, t = ((x - s.x1) * dx + (z - s.z1) * dz) / L2; if (t < -.02 || t > 1.02) continue;
    const off = Math.abs((x - s.x1) * dz - (z - s.z1) * dx) / Math.sqrt(L2); if (off > 1.15) continue;
    const d = s.deck(clamp(t, 0, 1)) + .05; if (d > h && y > d - 1.1) { h = d; deck = s; }
  }
  return { h, deck };
}
function ropeNear(x, z) { for (const s of structures) if (s.type === 'rope') { const dx = s.x2 - s.x1, dz = s.z2 - s.z1, t = clamp(((x - s.x1) * dx + (z - s.z1) * dz) / (dx * dx + dz * dz), 0, 1); if (dist2(x, z, s.x1 + dx * t, s.z1 + dz * t) < 2.6) return true; } return false; }

const _n = new THREE.Vector3();
function updatePlayer(dt, inp) {
  const WL = weightOf(0), WR = weightOf(1), W = WL + WR, load = clamp(W / 40, 0, 1.2), riding = P.mounted;
  P.st += dt; P.hurt = Math.max(0, P.hurt - dt); P.noStam = Math.max(0, P.noStam - dt); P.flute = Math.max(0, P.flute - dt);
  const water = waterAt(P.x, P.z), depth = water && !P.onDeck ? Math.max(0, water.w - heightRaw(P.x, P.z)) : 0; P.wade = clamp(water && !P.onDeck ? water.w - P.y : 0, 0, 2);
  normalAt(P.x, P.z, _n); if (P.onDeck) _n.set(0, 1, 0);
  const ang = Math.acos(clamp(_n.y, 0, 1)) * 57.2958, trail = Math.max(sampleGrid(T.trail, P.x, P.z), sampleGrid(T.wear, P.x, P.z)); P.rope = ropeNear(P.x, P.z);
  let mx = inp.x, mz = inp.z; const ml = Math.hypot(mx, mz), mag = Math.min(1, ml); if (ml > 0) { mx /= ml; mz /= ml; }
  const can = P.state === 'walk' && P.flute <= 0; const running = inp.run && mag > .3 && P.stamina > 1 && P.noStam <= 0 && !inp.crouch;
  const swept = !riding && P.ground && depth > 1.45;
  P.crouch = damp(P.crouch, inp.crouch && !riding ? 1 : 0, 9, dt);

  // tốc độ mong muốn
  let sp = riding ? (running ? 11 : 6.6) : running ? 6.1 : 3.7;
  sp *= (1 - load * (riding ? .1 : .34)) * (1 + trail * .16) * lerp(1, .42, P.crouch); if (P.noStam > 0) sp *= .55;
  const grade = -(_n.x * mx + _n.z * mz) / Math.max(.3, _n.y);          // >0 là lên dốc
  if (grade > 0) sp *= 1 / (1 + grade * 1.15 * (P.rope ? .5 : 1)); else sp *= 1 + Math.min(.12, -grade * .2);
  if (depth > .15) sp *= lerp(1, .38, clamp(depth / 1.3, 0, 1)); if (swept) sp = 1.5;
  if (!can) sp = 0;
  let tx = mx * sp * mag, tz = mz * sp * mag;

  // ngựa không chịu bước lên dốc gắt hay xuống nước sâu
  if (riding && mag > .1 && can) { const ax = P.x + mx * 1.8, az = P.z + mz * 1.8, fw = waterAt(ax, az), fd = fw ? fw.w - floorAt(ax, az, P.y + .5).h : 0, sl = (floorAt(ax, az, P.y + 1).h - P.y) / 1.8; if (sl > .72 || sl < -.95 || fd > .95) { tx = tz = 0; horse.refuse += dt; if (horse.refuse > .5 && P.warned <= 0) { UI.toast(fd > .95 ? 'Ngựa không chịu xuống nước sâu.' : 'Dốc quá, ngựa không chịu đi. Xuống ngựa hoặc tìm lối khác.'); P.warned = 6; } } else horse.refuse = 0; }
  P.warned -= dt;

  // trượt dốc
  const grip = 41 + G.up.shoes * 3.5 - G.storm * 7 + trail * 9 + (P.rope ? 26 : 0) + P.crouch * 5; P.slide = false;
  const acc = P.ground ? (riding ? 5 : 11) : 1.6;
  P.vx = damp(P.vx, tx, acc, dt); P.vz = damp(P.vz, tz, acc, dt);
  if (P.ground && !P.onDeck && depth < 1 && ang > grip) { const k = clamp((ang - grip) / 14, .15, 1.7), l = Math.hypot(_n.x, _n.z) || 1; P.vx += _n.x / l * k * 44 * dt; P.vz += _n.z / l * k * 44 * dt; P.slide = true; P.stamina -= dt * 7; P.tiltV += (Math.random() - .5) * k * 9 * dt; }
  // dòng nước đẩy
  if (depth > .35 && water.sp && !P.onDeck) { const push = clamp((depth - .35) / 1, 0, 1) * water.sp * (swept ? 2.3 : riding ? .3 : 1.05 - P.crouch * .3); P.x += water.fx * push * dt; P.z += water.fz * push * dt; P.stamina -= dt * (swept ? 9 : 4) * clamp(depth, .3, 1.6); if (swept) { P.tiltV += (Math.random() - .5) * 5 * dt; for (const c of G.cargo) if (!c.lost) c.cond = Math.max(0, c.cond - dt * 2.6 * GOODS[c.type].wet * (1 - G.up.cover * .3)); if (P.stamina < 2 && P.state === 'walk' && G.cargo.some(c => !c.lost)) spillOne('Nước cuốn mất hàng!'); } }

  // nhảy, rơi
  if (inp.jump && P.ground && can && !swept && P.stamina > 6 && !(ang > grip + 6)) { P.vy = riding ? 5.6 : 5.2 - load * 1.3; P.ground = false; P.stamina -= 7; P.tiltV += (Math.random() - .5) * 1.2 * load; }
  let nx = P.x + P.vx * dt, nz = P.z + P.vz * dt;
  eachSolid(nx, nz, s => { const r = s.r + (riding ? .6 : .32), d = dist2(nx, nz, s.x, s.z); if (d < r && P.y < s.y + s.h) { const k = (r - d) / (d || 1); nx += (nx - s.x) * k; nz += (nz - s.z) * k; } });
  if (nx < -EDGE || nx > EDGE || nz < -EDGE || nz > EDGE) { if (P.warned <= 0) { UI.toast('Ngoài kia là núi lở, chưa có đường.'); P.warned = 8; } nx = clamp(nx, -EDGE, EDGE); nz = clamp(nz, -EDGE, EDGE); }
  // vách quá dựng thì không bước lên được
  const f0 = floorAt(nx, nz, P.y + .4), rise = f0.h - P.y, run = dist2(nx, nz, P.x, P.z);
  if (P.ground && run > 1e-5 && rise / run > (P.rope ? 2.4 : 1.45) && !f0.deck && !P.onDeck) { nx = P.x; nz = P.z; P.vx *= .3; P.vz *= .3; }
  P.dist += dist2(nx, nz, P.x, P.z); const ox = P.x, oz = P.z; P.x = nx; P.z = nz;
  const f = floorAt(P.x, P.z, P.y + .4); const swimY = water && swept ? water.w - 1.18 : -1e9, fl = Math.max(f.h, swimY);
  if (P.ground) { if (fl < P.y - .55) { P.ground = false; P.vy = 0; } else { P.y = fl; P.onDeck = f.deck; } }
  if (!P.ground) { P.vy -= 15 * dt; P.y += P.vy * dt; P.onDeck = null; if (P.y <= fl) { const v = -P.vy; P.y = fl; P.ground = true; P.onDeck = f.deck; P.vy = 0; if (v > 4) Snd.step(depth > .2 ? 'water' : 'grass'); if (v > 8.5) P.tiltV += (Math.random() < .5 ? -1 : 1) * (v - 6) * .22 * (W ? 1 : .2); if (v > 13) topple('Rơi mạnh quá!', clamp((v - 10) * 3, 6, 40)); } }
  P.speed = dist2(P.x, P.z, ox, oz) / Math.max(dt, 1e-4);

  // sức bền
  const climb = Math.max(0, grade) * mag; let ds = 0;
  if (!riding) { if (running && P.speed > 2) ds -= 7 + load * 6; if (mag > .1) ds -= climb * (7 + load * 13) * (P.rope ? .45 : 1); if (mag < .1 || (!running && climb < .2 && depth < .4)) ds += mag < .1 ? 17 : 7; } else ds += running ? 1 : 8;
  if (inp.balL || inp.balR) ds -= 1.5; if (P.state !== 'walk') ds += 8;
  P.stamina = clamp(P.stamina + ds * dt, 0, maxStam()); if (P.stamina <= 0 && P.noStam <= 0) { P.noStam = 3.2; if (P.warned <= 0) { UI.toast('Kiệt sức. Đứng lại thở một chút.'); P.warned = 5; } }

  // ---- Thăng bằng ----
  if (W > 0 && !riding && P.state === 'walk') {
    const side = (_n.x * Math.cos(P.yaw) - _n.z * Math.sin(P.yaw)), mv = clamp(P.speed / 6, 0, 1), steady = 1 - G.up.pole * .17;
    const uneven = clamp((WL - WR) / Math.max(10, W), -1, 1);            // >0: nặng trái
    let a = P.tilt * lerp(-2.6, 2.1, clamp(mv * (.45 + load * .8) + (P.slide ? .4 : 0) + gust.power * .55, 0, 1)) * steady;
    a += uneven * (.55 + mv * 1.5); a += side * (.5 + mv * 2.8) * (.5 + load); a += Math.sin(P.phase * .5) * .5 * mv * load; a += (vnoise(R.time.value * 1.3, 4.2, 8) - .5) * 3.2 * mv * (.35 + load) * steady * (1 - trail * .5);
    a -= angDiff(P.pyaw === undefined ? P.yaw : P.pyaw, P.yaw) / Math.max(dt, .001) * .16 * load * mv; a += gust.power * gust.dir * 2.6 * (1 - P.crouch * .78); if (depth > .5) a += (vnoise(R.time.value * 2, 9, 3) - .5) * 5 * clamp(depth, 0, 1.4);
    a += ((inp.balL ? 1 : 0) - (inp.balR ? 1 : 0)) * 4.9 ; a -= P.crouch * P.tilt * 4;
    if (G.assist) a -= P.tilt * 1.7 + P.tiltV * .7;
    P.tiltV += a * dt; P.tiltV *= Math.exp(-1.9 * dt); P.tilt += P.tiltV * dt;
    if (Math.abs(P.tilt) > .55 && !P.creak) { Snd.creak(); P.creak = true; } if (Math.abs(P.tilt) < .4) P.creak = false;
    if (Math.abs(P.tilt) > 1) topple('Đổ gánh!', 13);
  } else { P.tilt = damp(P.tilt, 0, 4, dt); P.tiltV = 0; }
  P.pyaw = P.yaw;
  if (P.state === 'fall' && P.st > 1.9) { P.state = 'walk'; P.st = 0; }

  // hướng mặt, bước chân, vết mòn
  if (mag > .1 && can) P.yaw += angDiff(P.yaw, Math.atan2(mx, mz)) * (1 - Math.exp(-(riding ? 4 : 9) * dt));
  const pp = P.phase; P.phase += P.speed * dt * 6.28318 / cycleLen(P.speed);
  if (P.ground && P.speed > .6 && Math.floor(P.phase / Math.PI) !== Math.floor(pp / Math.PI)) { Snd.step(P.onDeck ? 'wood' : depth > .15 ? 'water' : ang > 38 ? 'rock' : 'grass'); if (!P.onDeck && depth < .1) addWear(P.x, P.z, riding ? .09 : .055); }
  posePlayer(dt, running ? 1 : 0, load, depth);
}

function posePlayer(dt, run, load, depth) {
  const r = P.model, t = R.time.value, sp = P.speed; r.root.rotation.set(0, P.yaw, 0); r.root.position.set(P.x, P.y, P.z); R.playerPos.value.set(P.x, P.y, P.z); const cs = Math.cos(P.yaw), sn = Math.sin(P.yaw), up = P.ground ? clamp((floorAt(P.x + sn * .6, P.z + cs * .6, P.y + .8).h - P.y) / .6, -.8, 1) : 0;
  P.lean = damp(P.lean || 0, up, 6, dt); P.runA = damp(P.runA || 0, run * clamp(sp / 4, 0, 1), 7, dt); P.spd = damp(P.spd || 0, P.ground ? sp : 1.2, 12, dt);
  const st = { speed: P.spd, phase: P.phase, run: P.runA, crouch: Math.max(P.crouch, P.ground ? 0 : .35), tilt: P.tilt, t, up: P.lean, look: Math.sin(t * .3) * .12 * (1 - clamp(sp, 0, 1)), gy: P.ground ? (x, z) => floorAt(P.x + cs * x + sn * z, P.z - sn * x + cs * z, P.y + .5).h - P.y : null };
  if (P.mounted) {
    const b = horse.beast; Object.assign(horse, { x: P.x, y: P.y, z: P.z, yaw: P.yaw }); poseBeast(b, clamp(sp / 3, 0, 1), sp > 7.5 ? 1 : 0, dt); placeBeast(b, horse, dt); r.root.rotation.order = 'YXZ'; r.root.rotation.x = b.pitch; posePerson(r, { ...st, mode: 'ride', speed: 0, tilt: 0, gy: null, sad: 1.535 + b.inner.position.y, crouch: sp > 7.5 ? .45 : .1 });
  } else {
    let fall = 0; if (P.state === 'fall') fall = smooth(0, .38, P.st) * (1 - smooth(1.25, 1.9, P.st)); const fl = P.flute > 0; if (P.slide) st.tilt += Math.sin(t * 18) * .08;
    posePerson(r, { ...st, carry: !fl, mode: fl ? 'flute' : null, fall }); const amt = clamp(sp / 2.2, 0, 1), flex = 1 + Math.sin(P.phase * 2 + 1) * .34 * amt * (.4 + load), pl = P.pole; pl.pole.scale.y = flex; pl.position.copy(r.poleAt); if (fl) { pl.position.set(.0, r.poleAt.y - .02, r.poleAt.z); } if (fall) { pl.position.y = lerp(pl.position.y, .30, fall); pl.position.z += fall * .25; } pl.rotation.set(0, fall * .4, -P.tilt * .62);
    P.swx = damp(P.swx || 0, clamp((sp - (P.ps || 0)) * -.9, -.5, .5) + Math.sin(P.phase) * .06 * amt, 6, dt); P.ps = damp(P.ps || 0, sp, 5, dt);
    pl.sides.forEach((s, i) => { s.position.y = -.06 * flex - (flex - 1) * .10 - 0; const gy = floorAt(P.x + cs * s.position.x, P.z - sn * s.position.x, P.y + .6).h - P.y, low = pl.position.y - .80 + (i ? 1 : -1) * Math.sin(P.tilt * .62) * 1.04; s.position.y += Math.max(0, Math.min(.32, gy + .05 - low)); s.rotation.set(P.swx * (i ? 1 : .8), 0, P.tilt * .62 + P.tiltV * .14 + gust.power * gust.dir * .22); });
    if (fl) { const h = r.u('head').P; P.fl.position.set(-.165, h.y - .010, h.z + .112); P.fl.rotation.set(0, -.16, .06); }
  }
  P.fl.visible = P.flute > 0; const on = sky.night > .4 || G.storm > .7; P.lantern.visible = on; P.lamp.intensity = damp(P.lamp.intensity, on ? 5.2 + Math.sin(t * 9) * .3 : 0, 3, dt); P.lantern.rotation.z = P.tilt * .62 + P.tiltV * .1;
}

function topple(msg, dmg) {
  if (P.state === 'fall') return; const had = G.cargo.some(c => !c.lost); P.state = 'fall'; P.st = 0; P.hurt = 1; Snd.bad(); const dir = Math.sign(P.tilt) || 1; P.tilt = 0; P.tiltV = 0; P.stamina *= .8; G.stats.falls++;
  if (P.mounted) dismount(); if (!had) return; UI.toast(msg);
  for (const c of G.cargo) if (!c.lost) c.cond = Math.max(0, c.cond - dmg * (.7 + Math.random() * .6) * GOODS[c.type].frag * (1 - G.up.cover * .25));
  const live = G.cargo.filter(c => !c.lost); live.forEach((c, i) => { if (Math.random() < .42 || (i === 0 && live.length > 1 && Math.random() < .5)) dropItem(c, dir); }); refreshCargoMesh();
}
function dropItem(c, dir = 1) { c.lost = true; const m = goodMesh(c.type), a = P.yaw + Math.PI / 2 * dir + (Math.random() - .5); m.scale.setScalar(1.15); R.scene.add(m); loose.push({ c, m, x: P.x + Math.sin(a) * .8, z: P.z + Math.cos(a) * .8, y: P.y + 1, vx: Math.sin(a) * 2.4, vz: Math.cos(a) * 2.4, vy: 2, r: 0, t: 0 }); }
function spillOne(msg) { const l = G.cargo.filter(c => !c.lost); if (!l.length) return; dropItem(l[Math.random() * l.length | 0]); refreshCargoMesh(); UI.toast(msg); P.stamina = 14; }
const _n2 = new THREE.Vector3();
function updateLoose(dt) {
  for (const l of loose) {
    l.t += dt; const h = heightRaw(l.x, l.z), w = waterAt(l.x, l.z), wd = w ? w.w - h : 0; let base = h;
    if (wd > .25) { base = w.w - .14; const s = l.t < 14 ? 1 : 0; l.vx = damp(l.vx, w.fx * w.sp * 1.15 * s, 3, dt); l.vz = damp(l.vz, w.fz * w.sp * 1.15 * s, 3, dt); if (l.t > 9) { const [, i] = nearestOnPolyline(T.river, l.x, l.z), r = T.river[i], d = dist2(l.x, l.z, r.x, r.z) || 1; l.vx += (l.x - r.x) / d * 3 * dt * 4; l.vz += (l.z - r.z) / d * 3 * dt * 4; } l.c.cond = Math.max(0, l.c.cond - dt * .8 * GOODS[l.c.type].wet); }
    else if (l.y <= h + .05) { normalAt(l.x, l.z, _n2); const roll = l.t < 7 && _n2.y < .9 ? 13 : 0; l.vx += _n2.x * roll * dt; l.vz += _n2.z * roll * dt; const k = Math.exp(-(roll ? .9 : 5) * dt); l.vx *= k; l.vz *= k; }
    l.vy -= 14 * dt; l.y += l.vy * dt; if (l.y < base) { l.y = base; l.vy = l.vy < -2 ? -l.vy * .3 : 0; } l.x = clamp(l.x + l.vx * dt, -EDGE, EDGE); l.z = clamp(l.z + l.vz * dt, -EDGE, EDGE);
    const v = Math.hypot(l.vx, l.vz); l.r += v * dt * 3; l.m.position.set(l.x, l.y, l.z); l.m.rotation.set(v > .3 ? l.r : l.m.rotation.x, 0, v > .3 ? l.r * .4 : l.m.rotation.z);
  }
}
function pickUp(l) { l.c.lost = false; R.scene.remove(l.m); loose.splice(loose.indexOf(l), 1); refreshCargoMesh(); Snd.ui(); }

// ---------- Ngựa ----------
function placeBeast(b, o, dt) { const fx = Math.sin(o.yaw), fz = Math.cos(o.yaw), a = floorAt(o.x + fx * .7, o.z + fz * .7, o.y + 1).h, c = floorAt(o.x - fx * .7, o.z - fz * .7, o.y + 1).h; b.pitch = damp(b.pitch || 0, clamp(-Math.atan2(a - c, 1.4), -.8, .8), 8, dt); b.root.rotation.set(0, 0, 0); b.root.rotation.order = 'YXZ'; b.root.rotation.y = o.yaw; b.root.rotation.x = b.pitch; b.root.position.set(o.x, o.y, o.z); }
function callHorse() {
  if (!horse.own) return UI.toast('Bạn chưa có ngựa.'); if (P.mounted) return; for (let r = 5; r < 26; r += 3) for (let i = 0; i < 10; i++) { const a = P.yaw + Math.PI + i * .63, x = P.x + Math.sin(a) * r, z = P.z + Math.cos(a) * r, w = waterAt(x, z); if (slopeDeg(x, z) < 27 && !(w && w.w > heightRaw(x, z)) && Math.abs(x) < EDGE && Math.abs(z) < EDGE && Math.abs(heightRaw(x, z) - P.y) < 9) { let bad = false; eachSolid(x, z, s => { if (dist2(x, z, s.x, s.z) < s.r + 1) bad = true; }); if (bad) continue; Object.assign(horse, { x, z, y: heightRaw(x, z), yaw: a + Math.PI }); horse.beast.root.visible = true; UI.toast('Ngựa chạy tới bên bạn.'); Snd.ui(); return; } }
  UI.toast('Chỗ này dốc quá, ngựa không tới được.');
}
function mount() { P.mounted = true; P.x = horse.x; P.z = horse.z; P.y = horse.y; P.yaw = horse.yaw; P.tilt = 0; refreshCargoMesh(); Snd.step('grass'); }
function dismount() { P.mounted = false; const a = P.yaw + Math.PI / 2; Object.assign(horse, { x: P.x, z: P.z, y: P.y, yaw: P.yaw }); P.x += Math.sin(a) * 1.1; P.z += Math.cos(a) * 1.1; P.y = Math.max(P.y, floorAt(P.x, P.z, P.y + .5).h); refreshCargoMesh(); }
function updateHorse(dt) { if (P.mounted || !horse.beast.root.visible) return; horse.beast.graze = damp(horse.beast.graze || 0, Math.sin(R.time.value * .3) > .1 ? 1 : 0, 2, dt); poseBeast(horse.beast, 0, 0, dt); placeBeast(horse.beast, horse, dt); }

// ---------- Trâu hoang ----------
function updateBuffalo(dt) {
  const noise = P.mounted ? 24 : P.crouch > .5 ? 6 : P.speed > 4.6 ? 25 : P.speed > .5 ? 14 : 8; G.danger = 0;
  for (const b of buffalo) {
    const d = dist2(b.x, b.z, P.x, P.z); if (d > 230) { b.root.visible = false; continue; } b.root.visible = true; b.t -= dt; b.calm -= dt; let run = 0;
    if (P.flute > 0 && d < 42) { if (b.state !== 'graze') UI.toast('Đàn trâu dịu lại.'); b.calm = 28; b.state = 'graze'; b.t = 3; }
    if (b.state === 'graze') { b.sp = damp(b.sp, b.t < 0 ? 1 : 0, 2, dt); if (b.t < -3) { b.t = 3 + Math.random() * 5; } if (b.t < 0 && b.t + dt >= 0) b.heading = Math.atan2(b.hx + (Math.random() - .5) * 26 - b.x, b.hz + (Math.random() - .5) * 26 - b.z); if (b.heading !== undefined && b.t < 0) b.yaw += angDiff(b.yaw, b.heading) * dt * 2; b.graze = damp(b.graze || 0, b.t > 0 ? 1 : 0, 3, dt); if (d < noise && b.calm < 0 && P.state === 'walk' && !G.panel && !P.onDeck) { b.state = 'warn'; b.t = 1.7; Snd.moo(); } }
    else if (b.state === 'warn') { b.sp = 0; b.graze = damp(b.graze || 0, .35, 5, dt); b.yaw += angDiff(b.yaw, Math.atan2(P.x - b.x, P.z - b.z)) * dt * 5; G.danger = Math.max(G.danger, 1); b.stomp = true; if (d > noise + 14) b.state = 'graze'; else if (b.t < 0) { b.state = 'charge'; b.t = 3.4; Snd.moo(); } }
    else if (b.state === 'charge') { run = 1; b.sp = damp(b.sp, 9.4, 3, dt); b.graze = .2; b.yaw += angDiff(b.yaw, Math.atan2(P.x - b.x, P.z - b.z)) * dt * 1.5; G.danger = 2; if (d < 1.7 && Math.abs(P.y - b.y) < 1.8) { P.tilt = 1; P.vx = Math.sin(b.yaw) * 7; P.vz = Math.cos(b.yaw) * 7; topple('Trâu húc!', 17); b.state = 'back'; b.t = 5; b.calm = 12; } if (b.t < 0 || dist2(b.x, b.z, b.hx, b.hz) > 62) { b.state = 'back'; b.t = 6; b.calm = 7; } }
    else { b.sp = damp(b.sp, 2.4, 2, dt); b.yaw += angDiff(b.yaw, Math.atan2(b.hx - b.x, b.hz - b.z)) * dt * 2; if (b.t < 0 || dist2(b.x, b.z, b.hx, b.hz) < 6) { b.state = 'graze'; b.t = 3; } }
    if (b.state !== 'warn') b.stomp = false; const nx = b.x + Math.sin(b.yaw) * b.sp * dt, nz = b.z + Math.cos(b.yaw) * b.sp * dt, w = waterAt(nx, nz); if (slopeDeg(nx, nz) < 40 && !(w && w.w - heightRaw(nx, nz) > .8)) { b.x = nx; b.z = nz; } else { b.yaw += dt * 2; if (b.state === 'charge') { b.state = 'back'; b.t = 4; } }
    b.y = heightRaw(b.x, b.z); poseBeast(b, clamp(b.sp / 2, 0, 1), run, dt); placeBeast(b, b, dt);
  }
}

// ---------- Gió giật ----------
function updateGust(dt) {
  const high = smooth(70, 125, P.y), base = Math.max(high, G.storm * .8); gust.t -= dt;
  if (gust.phase === 'calm') { gust.power = damp(gust.power, 0, 2, dt); if (gust.t < 0) { if (base > .3) { gust.phase = 'warn'; gust.t = 1.3; gust.ang = Math.random() * 6.28; R.windVec.value.set(Math.cos(gust.ang), Math.sin(gust.ang)); } else gust.t = 4; } }
  else if (gust.phase === 'warn') { if (gust.t < 0) { gust.phase = 'blow'; gust.t = 2.2 + Math.random(); } }
  else { gust.power = damp(gust.power, base * (P.rope ? .7 : 1), 4, dt); if (gust.t < 0) { gust.phase = 'calm'; gust.t = 8 + Math.random() * 9 - G.storm * 3; } }
  const wx = R.windVec.value.x, wz = R.windVec.value.y; gust.dir = Math.sign(wx * Math.cos(P.yaw) - wz * Math.sin(P.yaw)) || 1; if (gust.phase === 'blow' && P.ground) { P.vx += wx * gust.power * 3 * dt * (1 - P.crouch * .7); P.vz += wz * gust.power * 3 * dt * (1 - P.crouch * .7); }
  R.wind.value = clamp(R.wind.value, .6, 4); R.gust.value = damp(R.gust.value, gust.phase === 'calm' ? 0 : gust.phase === 'warn' ? .55 : 1, 5, dt); R.wind.value = damp(R.wind.value, 1 + (gust.phase === 'blow' ? gust.power * 3 : 0) + G.storm * 1.2, 3, dt);
}
