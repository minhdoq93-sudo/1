// Cú Muỗi: luật chơi, lính gác, vũ khí, giao diện
{
const $ = i => document.getElementById(i), hud = $('hud'), hc = hud.getContext('2d'), coarse = matchMedia('(pointer:coarse)').matches, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('cumuoi_' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('cumuoi_' + k, JSON.stringify(v)); } catch {} } };
const DIFF = [{ n: 'Dễ', dmg: .55, see: .65 }, { n: 'Vừa', dmg: 1, see: 1 }, { n: 'Khó', dmg: 1.5, see: 1.4 }];
const GUNS = [
  { n: 'Sẻ 9', d: 'súng ngắn giảm thanh', mag: 10, dmg: 42, rate: .24, rel: 1.3, spread: .008, noise: 7, quiet: 1, zoom: 48, kick: .022 },
  { n: 'Bói Cá', d: 'cạc-bin, bắn tự động', mag: 30, dmg: 36, rate: .095, rel: 2, spread: .017, noise: 55, auto: 1, zoom: 30, kick: .013 }
];
const opt = Object.assign({ diff: 1, sens: 1, vol: .8 }, store.get('opt', {}));
let unlocked = store.get('unlocked', 0), best = store.get('best', {}), pick = Math.min(unlocked, MISSIONS.length - 1);
let L, scene, nav, G, P, state = 'menu', cp = null, time = 0, locked = false, freeLook = false, lampOn = 1;

// ---------- Bộ vẽ ----------
let R;
try { R = new THREE.WebGLRenderer({ canvas: $('view'), antialias: !coarse, powerPreference: 'high-performance' }); }
catch (e) { $('boot').textContent = 'Trình duyệt này không bật được đồ họa 3D (WebGL). Hãy thử Chrome, Edge hoặc Firefox bản mới.'; throw e; }
let dpr = Math.min(devicePixelRatio || 1, coarse ? 1.25 : 1.5); R.setPixelRatio(dpr); R.autoClear = false; R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
const cam = new THREE.PerspectiveCamera(72, 1, .06, 900), vmS = new THREE.Scene(), vmC = new THREE.PerspectiveCamera(50, 1, .01, 10), vmH = new THREE.HemisphereLight('#fff', '#555', 1), vmD = new THREE.DirectionalLight('#fff', .8);
vmD.position.set(-1, 2, 1); vmS.add(vmH, vmD); cam.rotation.order = 'YXZ';
function resize() { const w = innerWidth, h = innerHeight, k = Math.min(devicePixelRatio || 1, 2); R.setSize(w, h, false); cam.aspect = vmC.aspect = w / h; vmC.updateProjectionMatrix(); hud.width = w * k; hud.height = h * k; hc.setTransform(k, 0, 0, k, 0, 0); }
addEventListener('resize', resize);

// ---------- Mô hình súng cầm tay ----------
const vmMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
function gunModel(i) {
  const m = new Mesher(), k = '#2b3234', s = '#4a5557', sl = '#3e5f5c', gl = '#2a2422';
  if (i === 0) {
    m.box(0, .03, -.06, .036, .04, .22, s).box(0, .0, -.05, .032, .03, .2, k).box(0, -.065, .035, .034, .12, .055, '#6b4c38', .2).box(0, .054, -.155, .006, .012, .008, '#ffb38a').box(-.011, .054, .04, .007, .012, .01, k).box(.011, .054, .04, .007, .012, .01, k).box(0, -.022, -.03, .008, .03, .05, k);
    m.add(cyl(12), 0, .03, -.25, .042, .17, .042, '#1c2123', Math.PI / 2); m.add(cyl(12), 0, .03, -.19, .046, .015, .046, s, Math.PI / 2); for (let j = 0; j < 4; j++) m.box(0, .03, .01 + j * .011, .038, .03, .004, k);
    m.box(.012, -.075, .055, .07, .085, .075, gl, .2).box(.03, -.12, .19, .085, .085, .25, sl, .25, .12).box(-.028, -.085, .04, .055, .07, .09, gl, .1, .3).box(-.09, -.15, .17, .08, .08, .28, sl, .3, -.45);
  } else {
    m.box(0, .02, -.02, .046, .07, .3, s).box(0, .02, -.29, .04, .05, .26, '#6b4c38').box(0, .058, -.12, .022, .012, .46, k).box(0, .01, .2, .036, .06, .18, '#6b4c38').box(0, -.005, .3, .04, .11, .03, k).box(0, -.075, .07, .032, .1, .045, '#6b4c38', .3).box(0, -.09, -.06, .03, .14, .06, k, -.18).box(0, -.15, -.045, .03, .05, .06, k, -.4);
    m.add(cyl(10), 0, .025, -.5, .02, .2, .02, k, Math.PI / 2); m.add(cyl(10), 0, .025, -.61, .034, .07, .034, k, Math.PI / 2); m.box(0, .062, -.4, .006, .02, .01, '#ffb38a'); const tube = shape('tube', () => new THREE.CylinderGeometry(.5, .5, 1, 20, 1, true)); m.add(tube, 0, .112, -.03, .07, .07, .07, k, Math.PI / 2).add(tube, 0, .112, -.03, .062, .07, .062, '#161a1c', Math.PI / 2); m.box(0, .066, -.03, .024, .024, .05, k);
    m.box(.008, -.085, .085, .065, .085, .07, gl, .3).box(.045, -.14, .24, .085, .085, .28, sl, .3, .18).box(-.012, -.02, -.29, .075, .06, .1, gl).box(-.1, -.1, -.14, .08, .08, .34, sl, .35, -.55);
  }
  const g = new THREE.Mesh(m.geo(), vmMat); g.visible = false; vmS.add(g); return g;
}
const vm = [gunModel(0), gunModel(1)], flash = new THREE.Mesh(new THREE.OctahedronGeometry(.045, 0), new THREE.MeshBasicMaterial({ color: '#ffd7a0', transparent: true, opacity: .9 })); vmS.add(flash); flash.visible = false;

// ---------- Mô hình lính ----------
const guardMat = lit({ vertexColors: true });
function guardMesh(o) {
  const g = new THREE.Group(), b = new Mesher(), coat = o.officer ? '#a8442f' : o.look ? '#59605a' : '#4b5457', pant = o.officer ? '#3b3a3a' : '#3a4143', skin = ['#c99a76', '#a87653', '#dcb190', '#8a5c40'][(o.i || 0) % 4], vest = o.officer ? '#7c2f22' : '#33393b';
  b.box(0, 1.13, 0, .46, .56, .26, coat).box(0, 1.15, -.02, .42, .4, .33, vest).box(0, .86, 0, .42, .08, .28, '#23282a').add(cyl(8), 0, 1.45, 0, .15, .12, .15, skin);
  b.box(0, 1.6, 0, .19, .24, .22, skin).box(0, 1.59, -.12, .05, .06, .05, skin).box(-.045, 1.625, -.112, .035, .018, .01, '#1c1f20').box(.045, 1.625, -.112, .035, .018, .01, '#1c1f20');
  if (o.officer) b.box(0, 1.74, 0, .25, .07, .27, '#2c2a2a').box(.02, 1.79, .01, .29, .06, .29, '#a8442f').box(0, .72, 0, .48, .3, .29, coat);
  else if (o.tower) b.box(0, 1.74, .01, .25, .13, .28, '#4b5457').box(0, 1.69, -.16, .22, .03, .1, '#33393b');
  else b.add(ball(1), 0, 1.7, .01, .33, .27, .36, '#59655f').box(0, 1.66, 0, .31, .05, .33, '#48524d');
  b.box(0, 1.42, .02, .27, .09, .25, '#d3a63f'); // khăn cổ vàng của Hội Than Chì
  b.box(-.29, 1.23, -.05, .13, .34, .15, coat, .35).box(-.22, 1.07, -.22, .11, .12, .32, coat, .15, -.35).box(-.13, 1.09, -.38, .09, .09, .1, '#2a2422').box(.29, 1.22, .0, .13, .36, .15, coat, .1).box(.23, 1.03, -.12, .11, .12, .3, coat, -.1, .3).box(.16, 1.04, -.25, .09, .09, .1, '#2a2422');
  b.box(.06, 1.12, -.3, .05, .08, .42, '#22282a', 0, .28).box(-.04, 1.13, -.6, .03, .03, .28, '#22282a', 0, .28).box(.03, 1.02, -.38, .04, .16, .06, '#22282a', -.2, .28).box(.16, 1.1, -.03, .045, .09, .2, '#6b4c38', 0, .28); b.box(0, 1.15, .2, .3, .36, .12, '#5b5f4c');
  const body = new THREE.Mesh(b.geo(), guardMat); body.castShadow = true; g.add(body); g.body = body; g.legs = [];
  for (const s of [-1, 1]) { const l = new Mesher().box(0, -.2, 0, .18, .42, .21, pant).box(0, -.56, .01, .15, .4, .18, pant).box(0, -.81, -.04, .17, .13, .3, '#1f2324'), m = new THREE.Mesh(l.geo(), guardMat); m.position.set(s * .12, .87, 0); m.castShadow = true; g.add(m); g.legs.push(m); }
  return g;
}

// ---------- Nạp nhiệm vụ ----------
let lampSort = 0, glowMesh, fenceMesh, sun, marker, beamMeshes, tracers = [], sparks = [], stones = [], fuses = [];
function load(i, from) {
  if (scene) scene.traverse(o => { if (o.geometry && !Object.values(UNIT).includes(o.geometry)) o.geometry.dispose(); });
  Snd.siren(false); const M = MISSIONS[i], K = M.sky; L = new Level(M); L.i = i; L.near = []; lampSort = 0; scene = new THREE.Scene(); scene.fog = new THREE.Fog(lin(K.fog), K.near, K.far); lampOn = 1; tracers = []; sparks = []; stones = []; fuses = [];
  const land = makeLand(K); scene.add(makeSky(K), land, makeSea(K));
  const w = new THREE.Mesh(L.m.geo(), lit({ vertexColors: true }, .42)); w.castShadow = w.receiveShadow = true; scene.add(w);
  glowMesh = new THREE.Mesh(L.glow.geo(), new THREE.MeshBasicMaterial({ vertexColors: true })); scene.add(glowMesh);
  scene.add(new THREE.HemisphereLight(lin(K.hemi[0]), lin(K.hemi[1]), K.hemi[2])); sun = new THREE.DirectionalLight(lin(K.sunCol), K.sunI); sun.castShadow = true; sun.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048); const sc = sun.shadow.camera; sc.left = sc.bottom = -46; sc.right = sc.top = 46; sc.near = 1; sc.far = 190; sun.shadow.bias = -.0012; sun.shadow.normalBias = .05; scene.add(sun, sun.target);
  // lưới rào
  const pg = new THREE.PlaneGeometry(3, 2.6); pg.translate(0, 1.4, 0); fenceMesh = new THREE.InstancedMesh(pg, lit({ map: wireTexture(), alphaTest: .35, side: THREE.DoubleSide }), L.panels.length); const d = new THREE.Object3D();
  L.panels.forEach((p, k) => { d.position.set(p.x, 0, p.z); d.rotation.y = p.hor ? 0 : Math.PI / 2; d.scale.set(p.s / 3, 1, 1); d.updateMatrix(); fenceMesh.setMatrixAt(k, d.matrix); }); scene.add(fenceMesh);
  // cỏ và lau
  const blade = new THREE.ConeGeometry(.05, 1, 3); blade.translate(0, .5, 0); const spots = [];
  for (const r of L.reeds) for (let n = r.w * r.d * 5; n > 0; n--) spots.push([r.x + rnd(-.5, .5) * r.w, r.z + rnd(-.5, .5) * r.d, rnd(1.15, 1.75), rnd(.9, 1.7)]);
  for (let n = 0; n < 1700; n++) { const x = rnd(-54, 54), z = rnd(-52, 39); if (noise2(x * .13, z * .13) > .48 && !L.plan.some(p => p.k !== 'reed' && p.k !== 'fence' && Math.abs(x - p.x) < p.w / 2 + .3 && Math.abs(z - p.z) < p.d / 2 + .3)) spots.push([x, z, rnd(.16, .42), 1.3]); }
  const gr = new THREE.InstancedMesh(blade, lit({ color: '#fff' }), spots.length), gc = [lin('#8f8a55'), lin('#6f7d4f'), lin('#a89a63')];
  spots.forEach(([x, z, h, k], n) => { d.position.set(x, 0, z); d.rotation.set(rnd(-.16, .16), rnd(0, 6), rnd(-.16, .16)); d.scale.set(k, h, k); d.updateMatrix(); gr.setMatrixAt(n, d.matrix); gr.setColorAt(n, gc[n % 3]); }); d.rotation.set(0, 0, 0); scene.add(gr);
  // cổng hầm, đèn pha, camera, túi thuốc
  if (L.gate) { const g = L.gate, m = new Mesher(); m.box(-3, 1.2, -22.15, 2, 2.4, .2, '#a5533d').box(-3, 1.2, -22.03, 1.7, .1, .06, '#e4ddcd').box(-2.3, 1.25, -22.02, .16, .26, .08, '#2b3335'); g.mesh = new THREE.Mesh(m.geo(), lit({ vertexColors: true }, .42)); scene.add(g.mesh); }
  beamMeshes = L.beams.map(b => { const g = new THREE.ConeGeometry(4.6, 1, 24, 1, true); g.translate(0, -.5, 0); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#ffe6b0', transparent: true, opacity: .07, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })); m.position.set(b.x, b.y, b.z); scene.add(m); b.t = 0; b.lamp = { x: 0, y: 4, z: 0, r: 7.5, c: [3, 2.5, 1.7], beam: 1 }; L.lamps.push(b.lamp); return m; });
  for (const c of L.cams) { const m = new Mesher(); m.box(0, 0, 0, .16, .16, .36, '#e4ddcd').box(0, 0, -.2, .1, .1, .06, '#1c2123').box(0, .11, 0, .06, .1, .06, '#33383a').box(.05, .06, -.19, .03, .03, .02, '#ff7d5c'); c.mesh = new THREE.Mesh(m.geo(), new THREE.MeshLambertMaterial({ vertexColors: true })); c.mesh.rotation.order = 'YXZ'; c.mesh.position.set(c.x, c.y, c.z); c.aw = 0; c.base = c.yaw; c.hp = 1; scene.add(c.mesh); }
  for (const k of L.kits) { const m = new Mesher(); m.box(0, .14, 0, .42, .26, .3, '#eee7d6').box(0, .275, 0, .22, .02, .07, '#c8402f').box(0, .276, 0, .07, .02, .22, '#c8402f'); k.mesh = new THREE.Mesh(m.geo(), guardMat); k.mesh.position.set(k.x, k.y, k.z); scene.add(k.mesh); }
  marker = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 2.4, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#ff9a76', transparent: true, opacity: .2, side: THREE.DoubleSide, depthWrite: false, fog: false })); marker.position.y = 1.2; scene.add(marker); marker.visible = false;
  nav = new Nav(L.boxes);
  G = { t: 0, alarm: 0, called: 0, seen: 0, kills: 0, shots: 0, done: {}, cut: [], flags: {}, last: null, search: 0, kits: [] };
  L.guards = L.guards.map((g, i) => addGuard(g, i));
  const s = M.start; P = { p: new V3(s[0], 0, s[1]), v: new V3(), yaw: s[2], pitch: 0, h: 1.7, hp: 100, gun: 0, ammo: [[10, 30], [30, 60]], cd: 0, rel: 0, crouch: false, ground: true, zoom: 0, light: .3, hid: false, step: 0, use: 0, listen: 0, stones: 5, recoil: 0, sway: 0, drag: null, hurt: 0, bob: 0 };
  if (from) {
    Object.assign(G, JSON.parse(JSON.stringify(from.G))); P.p.set(...from.p); P.yaw = from.yaw; P.hp = Math.max(60, from.hp); P.ammo = from.ammo.map(a => [...a]); P.stones = from.stones; P.gun = from.gun;
    from.dead.forEach(k => { const g = L.guards[k]; g.st = 'gone'; g.m.visible = false; }); G.cut.forEach(k => openPanel(k, true)); G.kits.forEach(k => { L.kits[k].got = 1; L.kits[k].mesh.visible = false; }); for (const k in G.done) effect(k, true); G.alarm = 0; G.search = 0;
  }
  lampU.uLC.value.forEach(c => c.set(0, 0, 0)); objUI(); resize();
}
function addGuard(o, i) {
  const m = guardMesh({ ...o, i, look: i % 3 === 0 }); scene.add(m); const [x, z] = o.p[0], g = { i, m, p: new V3(x, o.y || 0, z), yaw: o.yaw ?? rnd(-3, 3), base: o.yaw ?? 0, st: 'patrol', aw: 0, hp: o.officer ? 130 : 100, pts: o.p, k: 0, wait: rnd(0, 2), path: null, tower: !!o.tower, officer: !!o.officer, look: 0, t: 0, cd: 0, walk: 0, say: 0, mark: 0, seenP: 0, sp: 0, think: rnd(0, .1) }; m.position.copy(g.p); return g;
}
const alive = g => g.st !== 'dead' && g.st !== 'gone';
function save() { cp = { i: L.i, p: P.p.toArray(), yaw: P.yaw, hp: P.hp, ammo: P.ammo.map(a => [...a]), stones: P.stones, gun: P.gun, dead: L.guards.filter(g => !alive(g)).map(g => g.i).filter(i => i < L.def.nGuards), G: JSON.parse(JSON.stringify({ ...G, last: null })) }; }

// ---------- Mục tiêu ----------
const objs = () => L.def.objectives, isOpen = o => !G.done[o.id] && (!o.need || G.done[o.need]) && (!o.exit || objs().every(q => q.exit || q.opt || G.done[q.id]));
function objPos(o) { if (o.officer) { const g = L.guards.find(g => g.officer); return g ? [g.p.x, g.p.z] : [0, 0]; } return [o.x, o.z]; }
function effect(id, quiet) {
  if (id === 'cam' || id === 'gen') { for (const c of L.cams) c.off = 1; }
  if (id === 'gen') { lampOn = 0; glowMesh.visible = false; beamMeshes.forEach(b => b.visible = false); if (!quiet) { Snd.tone(120, 25, 1.4, .5, { x: 2, z: -3 }, 'sawtooth'); hear({ x: 2, z: -3 }, 26); } }
  if (id === 'door') { L.gate.off = 1; L.gate.mesh.position.x = -1.95; nav.build(); if (!quiet) Snd.hiss(.6, 700, .5, { x: -3, z: -22 }); }
  if (id === 'wipe' && !quiet) { setTimeout(() => state === 'play' && raise(P.p, 1), 1400); }
}
function complete(o) {
  if (G.done[o.id]) return; G.done[o.id] = 1; Snd.good(); effect(o.id); toast(o.text, 'Đã xong'); objUI();
  if (o.exit) return win(); if (!(G.alarm > 0)) { save(); } else cpWait = 1;
}
let cpWait = 0;
function objUI() { $('objs').innerHTML = objs().map(o => `<li class="${G.done[o.id] ? 'done' : isOpen(o) ? '' : 'wait'}">${o.text}${o.opt ? ' <i>(tùy chọn)</i>' : ''}</li>`).join(''); }
let toastT = 0; function toast(a, b) { $('toast').innerHTML = `<b>${b || ''}</b>${a}`; $('toast').className = 'on'; toastT = 3.2; }
let subs = []; function sub(t, p) { subs.push({ t, p: p.clone().add(new V3(0, 2.05, 0)), life: 2 }); }

// ---------- Tiếng động, báo động ----------
function hear(p, r) {
  for (const g of L.guards) { if (!alive(g) || g.st === 'alert') continue; const d = Math.hypot(g.p.x - p.x, g.p.z - p.z); if (d > r) continue; const near = d < r * .5; g.aw = Math.max(g.aw, near ? .6 : .4); suspect(g, p, near ? 'Có tiếng gì đó!' : 'Hử?'); }
}
function suspect(g, p, t) { if (!alive(g) || g.st === 'alert') return; if (g.st !== 'look' && time - g.say > 3) { sub(t, g.p); Snd.bark(g.p); g.say = time; } g.st = 'look'; g.goal = new V3(p.x, 0, p.z); g.path = null; g.t = 9; g.pause = .7; }
function alert(g, p, quiet) {
  if (!alive(g)) return; g.goal = new V3(p.x, 0, p.z); g.t = 14; g.aw = 1; if (g.st === 'alert') return; g.st = 'alert'; g.path = null; g.cd = rnd(.45, .9);
  if (!quiet) { G.seen++; sub('Kẻ xâm nhập!', g.p); Snd.bark(g.p, 1); for (const q of L.guards) if (q !== g && alive(q) && q.p.distanceTo(g.p) < 17) alert(q, p, true); }
  if (!G.alarm && !g.tower && !L.guards.some(q => q.st === 'alarm')) { const a = L.alarms.map(a => [Math.hypot(a.x - g.p.x, a.z - g.p.z), a]).sort((a, b) => a[0] - b[0])[0]; if (a && a[0] < 34 && Math.random() < .6) { g.st = 'alarm'; g.al = a[1]; } }
}
function raise(p, forced) {
  if (!(G.alarm > 0)) { Snd.siren(true); toast('Cả căn cứ đang lùng bạn', 'Báo động'); } G.alarm = forced ? 60 : 38; G.last = [p.x, p.z];
  for (const g of L.guards) if (alive(g) && g.st !== 'alert') { g.st === 'alarm' && (g.st = 'alert'); suspect(g, { x: p.x + rnd(-7, 7), z: p.z + rnd(-7, 7) }, 'Lục soát!'); g.t = 24; }
  if (G.called < 2) { G.called++; const h = L.plan.filter(q => q.k === 'door').map(q => [Math.hypot(q.x - P.p.x, q.z - P.p.z), q]).filter(q => q[0] > 18).sort((a, b) => a[0] - b[0])[0]; if (h) for (let k = 0; k < 3; k++) { const g = addGuard({ p: [[h[1].x + rnd(-1, 1), h[1].z + rnd(-1, 1)], [rnd(-20, 20), rnd(-10, 15)], [rnd(-20, 20), rnd(-30, 10)]] }, L.guards.length); L.guards.push(g); suspect(g, p, 'Đi!'); g.t = 24; } }
}

// ---------- Người chơi: di chuyển và va chạm ----------
const RAD = .32;
function hitAt(x, y, z, h) { for (const b of L.boxes) if (!b.off && x + RAD > b.x0 && x - RAD < b.x1 && z + RAD > b.z0 && z - RAD < b.z1 && y + h > b.y0 && y < b.y1 - .001) return b; return null; }
function movePlayer(dx, dz, dt) {
  const p = P.p, h = P.h + .1;
  for (const [ax, dd] of [['x', dx], ['z', dz]]) {
    if (!dd) continue; const o = p[ax]; p[ax] += dd; const b = hitAt(p.x, p.y, p.z, h); if (!b) continue;
    if (P.ground && b.y1 - p.y <= .55 && !hitAt(p.x, b.y1 + .01, p.z, h)) p.y = b.y1; else p[ax] = o;
  }
  p.x = clamp(p.x, -54, 54); p.z = clamp(p.z, -52, 44.5);
  let ny = p.y + P.v.y * dt, fl = Math.min(0, landY(p.x, p.z)); P.ground = false;
  if (P.v.y <= 0) { for (const b of L.boxes) if (!b.off && p.x + RAD > b.x0 && p.x - RAD < b.x1 && p.z + RAD > b.z0 && p.z - RAD < b.z1 && b.y1 <= p.y + .02 && b.y1 > fl) fl = b.y1; if (ny <= fl + .02) { if (P.v.y < -11) hurt((-P.v.y - 10) * 9, null); ny = fl; P.v.y = 0; P.ground = true; } }
  else if (hitAt(p.x, ny, p.z, h)) { P.v.y = 0; ny = p.y; }
  p.y = ny;
}
function eye() { return new V3(P.p.x, P.p.y + P.h, P.p.z); }
function dirOf(yaw, pitch) { return new V3(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)); }
function hurt(d, from) { if (state !== 'play') return; P.hp -= d; P.hurt = 1; Snd.hurt(); if (from) dmgDirs.push({ a: Math.atan2(-(from.x - P.p.x), -(from.z - P.p.z)), t: 1.4 }); if (P.hp <= 0) lose(); }
let dmgDirs = [], hitT = 0;

// ---------- Bắn súng ----------
function rayGuard(g, o, d) { // trả về [khoảng cách, trúng đầu]
  const c = (y, r, y2) => { let bestT = null; for (let yy = y; yy <= y2 + .001; yy += .2) { const vx = g.p.x - o.x, vy = g.p.y + yy - o.y, vz = g.p.z - o.z, t = vx * d.x + vy * d.y + vz * d.z; if (t < 0) continue; if (vx * vx + vy * vy + vz * vz - t * t < r * r) { bestT = t - r * .5; break; } } return bestT; };
  const h = c(1.62, .2, 1.62); if (h !== null) return [h, true]; const b = c(.2, .29, 1.4); return b !== null ? [b, false] : null;
}
const lineMat = new THREE.LineBasicMaterial({ color: '#ffe0b0', transparent: true, opacity: .55, fog: false });
function tracer(a, b) { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), lineMat); scene.add(l); tracers.push([l, .05]); }
const spG = new THREE.TetrahedronGeometry(.035), spM = { dust: new THREE.MeshBasicMaterial({ color: '#d8c8a8' }), red: new THREE.MeshBasicMaterial({ color: '#8f2f22' }) };
function puff(p, k, n = 6) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(spG, spM[k]); m.position.copy(p); scene.add(m); sparks.push({ m, v: new V3(rnd(-1.6, 1.6), rnd(.4, 2.6), rnd(-1.6, 1.6)), t: rnd(.25, .5) }); } }
function fire() {
  const g = GUNS[P.gun], a = P.ammo[P.gun]; if (P.cd > 0 || P.rel > 0 || P.use > 0) return; if (a[0] <= 0) { Snd.click(); P.cd = .25; if (a[1] > 0) reload(); return; }
  a[0]--; P.cd = g.rate; G.shots++; const mv = Math.hypot(P.v.x, P.v.z), s = g.spread * (P.zoom > .5 ? .22 : 1) * (1 + mv * .3) * (P.crouch ? .7 : 1) + P.recoil * .1, d = dirOf(P.yaw + rnd(-s, s), P.pitch + P.recoil * .4 + rnd(-s, s)), o = eye();
  P.recoil = Math.min(.11, P.recoil + g.kick * 1.6); P.pitch = Math.min(1.5, P.pitch + g.kick * .3); P.sway = 1; flash.visible = true; flash.userData.t = .035; Snd.shot(null, g.quiet);
  const wall = rayBoxes(L.boxes, o, d, 160); let hit = null, hd = wall, head = false;
  for (const q of L.guards) if (alive(q)) { const r = rayGuard(q, o, d); if (r && r[0] < hd) { hd = r[0]; hit = q; head = r[1]; } }
  for (const c of L.cams) if (!c.off) { const v = new V3(c.x, c.y, c.z).sub(o), t = v.dot(d); if (t > 0 && t < hd + .3 && v.lengthSq() - t * t < .05) { c.off = 1; c.mesh.rotation.x = -.9; puff(new V3(c.x, c.y, c.z), 'dust', 9); toast('Camera đã hỏng', ''); break; } }
  const e = o.clone().addScaledVector(d, hd); if (!g.quiet) tracer(o.clone().add(dirOf(P.yaw, P.pitch - .3).multiplyScalar(.5)), e);
  if (hit) { hitT = .16; Snd.hit(); puff(e, 'red', 7); hit.hp -= g.dmg * (head ? 4 : 1) * (hit.st === 'patrol' ? 1.4 : 1); if (hit.hp <= 0) kill(hit, d); else alert(hit, P.p); } else if (hd < 159) { puff(e, 'dust'); hear(e, 6); } else if (d.y < 0) puff(o.clone().addScaledVector(d, -o.y / d.y), 'dust');
  hear(P.p, g.noise); if (!g.quiet) for (const q of L.guards) if (alive(q) && q.p.distanceTo(P.p) < 22) alert(q, P.p, G.seen > 0);
}
function kill(g, d) {
  g.st = 'dead'; g.fall = 0; g.fd = d && Math.sin(g.yaw) * d.x + Math.cos(g.yaw) * d.z < 0 ? -1 : 1; G.kills++; const a = P.ammo[1]; g.loot = 1; Snd.hiss(.25, 300, .4, g.p); if (g.officer) { const o = objs().find(o => o.officer); if (o) g.key = 1; }
  for (const q of L.guards) if (alive(q) && q !== g && q.p.distanceTo(g.p) < 7) hear(g.p, 7);
}
function reload() { const g = GUNS[P.gun], a = P.ammo[P.gun]; if (P.rel > 0 || a[0] >= g.mag || a[1] <= 0) return; P.rel = g.rel; Snd.click(); setTimeout(() => Snd.click(), g.rel * 700); }
function swap(i) { if (i === P.gun || P.rel > 0) return; P.gun = i; P.cd = .35; P.sway = 1.6; Snd.click(); }
function throwStone() { if (P.stones <= 0) return toast('Hết đá để ném', ''); P.stones--; const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.07, 0), guardStone); m.position.copy(eye()).addScaledVector(dirOf(P.yaw, P.pitch), .4); scene.add(m); stones.push({ m, v: dirOf(P.yaw, P.pitch + .16).multiplyScalar(15), n: 0 }); Snd.hiss(.12, 1200, .15, null, 'bandpass'); }
const guardStone = new THREE.MeshLambertMaterial({ color: '#b5aa98' });
function openPanel(k, quiet) { const p = L.panels[k], d = new THREE.Object3D(); p.b.off = 1; d.scale.set(0, 0, 0); d.updateMatrix(); fenceMesh.setMatrixAt(k, d.matrix); fenceMesh.instanceMatrix.needsUpdate = true; if (!quiet) { G.cut.push(k); nav.build(); Snd.hiss(.3, 3000, .3, null, 'highpass'); hear(P.p, 7); } }

// ---------- Tương tác ----------
function behind() { const f = dirOf(P.yaw, 0); for (const g of L.guards) { if (!alive(g) || g.st === 'alert') continue; const dx = g.p.x - P.p.x, dz = g.p.z - P.p.z, d = Math.hypot(dx, dz); if (d > 1.75 || Math.abs(g.p.y - P.p.y) > 1 || (dx * f.x + dz * f.z) / d < .55) continue; if ((-Math.sin(g.yaw) * dx - Math.cos(g.yaw) * dz) / d > .15) return g; } return null; }
function findUse() {
  const e = eye(), f = dirOf(P.yaw, P.pitch), q = behind(); if (q) return { t: 'Hạ gục êm', k: 'F', hold: 0, do() { takedown(q); } };
  for (const o of objs()) { if (!o.at || G.done[o.id]) continue; const v = new V3(...o.at).sub(e), d = v.length(); if (d < 2.5 && v.dot(f) / d > .72) { if (!isOpen(o)) return { t: 'Cần thẻ khóa của chỉ huy Rạng', no: 1 }; return { t: o.label, hold: o.hold, id: o.id, do() { complete(o); } }; } }
  if (P.drag) return { t: 'Thả xác xuống', hold: 0, do() { P.drag = null; } };
  for (const g of L.guards) if (g.st === 'dead') { const d = Math.hypot(g.p.x - P.p.x, g.p.z - P.p.z); if (d < 1.7 && Math.abs(g.p.y - P.p.y) < 1 && P.pitch < -.25) return { t: 'Kéo xác đi giấu', hold: .25, id: 'body' + g.i, do() { P.drag = g; } }; }
  let bp = -1, bd = 1.5; L.panels.forEach((p, k) => { if (p.b.off) return; const x = clamp(P.p.x, p.b.x0, p.b.x1), z = clamp(P.p.z, p.b.z0, p.b.z1), d = Math.hypot(x - P.p.x, z - P.p.z); if (d < bd && (p.x - P.p.x) * f.x + (p.z - P.p.z) * f.z > 0 && Math.abs(p.hor ? f.z : f.x) > .55) { bd = d; bp = k; } }); if (bp >= 0) return { t: 'Cắt lưới rào', hold: 2, id: 'cut' + bp, do() { openPanel(bp); } };
  return null;
}
function takedown(g) { if (!g) return; const d = dirOf(P.yaw, 0); P.sway = 2; kill(g, d); g.quiet = 1; Snd.hiss(.18, 700, .35); hitT = .16; }

// ---------- Lính gác ----------
function lightAt(p) { let v = L.def.ambient; for (const l of L.lamps) { if (!lampOn) break; const d2 = (l.x - p.x) ** 2 + (l.z - p.z) ** 2 + (l.beam ? 0 : (l.y - p.y - 1) ** 2 * .4), a = 1 - d2 / (l.r * l.r); if (a > 0) v += a * a * (l.beam ? 1.4 : .85); } return clamp(v, 0, 1); }
function seeP(g, ex, ey, ez, yaw, half, mul) { // 0..1: lính/camera nhìn rõ người chơi đến đâu
  const dx = P.p.x - ex, dz = P.p.z - ez, d = Math.hypot(dx, dz); let R0 = lerp(12, 42, P.light) * mul * (P.crouch ? .62 : 1); if (P.hid) R0 = Math.min(R0, 3.2); if (d > R0) return 0; const da = Math.abs(wrap(Math.atan2(-dx, -dz) - yaw)); if (da > half && d > 1.3) return 0;
  const e = new V3(ex, ey, ez); if (!clearLine(L.boxes, e, eye()) && !clearLine(L.boxes, e, new V3(P.p.x, P.p.y + P.h * .55, P.p.z))) return 0; return clamp((1 - d / R0) * 1.5 + .12, 0, 1) * (da > half * .6 ? .6 : 1);
}
function turn(g, yaw, dt, s = 5) { const d = wrap(yaw - g.yaw); g.yaw += clamp(d, -s * dt, s * dt); return Math.abs(d); }
function go(g, x, z, sp, dt) { // true khi tới nơi
  if (g.tower) return true; if (Math.hypot(x - g.p.x, z - g.p.z) < .7) { g.path = null; g.sp = 0; return true; }
  if (!g.path || Math.hypot(g.px - x, g.pz - z) > 2.5) { g.path = nav.path(g.p.x, g.p.z, x, z); g.px = x; g.pz = z; g.n = 1; g.stuck = 0; if (!g.path) { g.sp = 0; return true; } }
  const t = g.path[g.n]; if (!t) { g.path = null; g.sp = 0; return true; } const dx = t[0] - g.p.x, dz = t[1] - g.p.z, d = Math.hypot(dx, dz); if (d < .25) { g.n++; return false; }
  const a = turn(g, Math.atan2(-dx, -dz), dt, 7), s = Math.min(d, sp * dt * (a > 1 ? .15 : 1)); g.p.x += dx / d * s; g.p.z += dz / d * s; g.sp = sp * (a > 1 ? .2 : 1);
  for (const q of L.guards) if (q !== g && alive(q)) { const ex = g.p.x - q.p.x, ez = g.p.z - q.p.z, e = Math.hypot(ex, ez); if (e < .7 && e > .01) { const nx = g.p.x + ex / e * dt, nz = g.p.z + ez / e * dt; if (nav.free(nx, nz)) { g.p.x = nx; g.p.z = nz; } } } return false;
}
function guardShoot(g, d) {
  g.cd = rnd(.13, .19); g.burst--; if (g.burst <= 0) { g.cd = rnd(.7, 1.5); g.burst = 2 + Math.random() * 3 | 0; } const o = new V3(g.p.x, g.p.y + 1.35, g.p.z).add(dirOf(g.yaw, 0).multiplyScalar(.6)); Snd.shot(g.p); g.fl = .05;
  const mv = Math.hypot(P.v.x, P.v.z), ch = clamp(.62 - d * .014 - mv * .05 - (P.crouch ? .1 : 0), .07, .7), e = eye(), t = e.clone(); t.y -= .3; if (Math.random() < ch) { hurt(rnd(7, 12) * DIFF[opt.diff].dmg, g.p); } else { t.x += rnd(-1, 1); t.y += rnd(-.5, .8); t.z += rnd(-1, 1); } const v = t.clone().sub(o).normalize(); tracer(o, o.clone().addScaledVector(v, rayBoxes(L.boxes, o, v, 60)));
}
function guard(g, dt, live) {
  const m = g.m; if (g.st === 'gone') return;
  if (g.st === 'dead') { g.fall = Math.min(1, g.fall + dt * 2.6); const k = g.fall ** 2; m.rotation.set(g.fd * k * Math.PI / 2, g.yaw, 0, 'YXZ'); if (P.drag === g) { const f = dirOf(P.yaw, 0), tx = P.p.x + f.x * 1.1, tz = P.p.z + f.z * 1.1; g.p.x = lerp(g.p.x, tx, .15); g.p.z = lerp(g.p.z, tz, .15); g.p.y = P.p.y; } m.position.set(g.p.x, g.p.y + .16 * k, g.p.z); return; }
  let v = 0; g.sp = 0;
  if (live) {
    if ((g.think -= dt) <= 0) { g.think = .1; g.vis = seeP(g, g.p.x, g.p.y + 1.62, g.p.z, g.yaw + (g.lookA || 0), g.st === 'patrol' ? .98 : 1.25, g.st === 'alert' ? 1.5 : g.tower ? 1.2 : 1); if (g.st !== 'alert') for (const b of L.guards) if (b.st === 'dead' && !b.found && b.p.distanceTo(g.p) < 6 + 12 * lightAt(b.p) && !L.reeds.some(r => Math.abs(b.p.x - r.x) < r.w / 2 && Math.abs(b.p.z - r.z) < r.d / 2)) { const a = Math.abs(wrap(Math.atan2(g.p.x - b.p.x, g.p.z - b.p.z) - g.yaw)); if (a < 1 && clearLine(L.boxes, new V3(g.p.x, g.p.y + 1.6, g.p.z), new V3(b.p.x, b.p.y + .4, b.p.z))) { b.found = 1; sub('Có người bị hạ!', g.p); Snd.bark(g.p, 1); g.say = time; for (const q of L.guards) if (alive(q) && q.p.distanceTo(g.p) < 25) { suspect(q, { x: b.p.x + rnd(-6, 6), z: b.p.z + rnd(-6, 6) }, ''); q.t = 20; } if (!G.alarm && !g.tower && L.alarms.length) { g.st = 'alarm'; g.al = L.alarms.slice().sort((a, b) => Math.hypot(a.x - g.p.x, a.z - g.p.z) - Math.hypot(b.x - g.p.x, b.z - g.p.z))[0]; } break; } } }
    v = g.vis || 0; if (v > 0) { if (g.st !== 'alert') g.aw += v * (.6 + 1.5 * v) * DIFF[opt.diff].see * (g.st === 'look' ? 1.6 : 1) * (P.crouch ? .8 : 1) * dt * 1.25; g.seenP = time; } else g.aw = Math.max(g.st === 'patrol' ? 0 : .3, g.aw - dt * .16);
    if (g.aw >= 1 && g.st !== 'alert' && g.st !== 'alarm') alert(g, P.p); else if (g.aw > .45 && g.st === 'patrol') suspect(g, P.p, 'Ai đó?');
  }
  if (g.st === 'patrol') {
    if (g.tower) { turn(g, g.base + Math.sin(time * .35 + g.i) * 1.1, dt, 1); }
    else if (g.wait > 0) { g.wait -= dt; g.lookA = Math.sin(time * 1.1 + g.i) * .7; }
    else { g.lookA = 0; const t = g.pts[g.k % g.pts.length]; if (go(g, t[0], t[1], g.officer ? 1.15 : 1.4, dt)) { g.k++; g.wait = rnd(1.5, 4); } }
  } else if (g.st === 'look') {
    g.t -= dt; if (g.pause > 0) { g.pause -= dt; turn(g, Math.atan2(g.p.x - g.goal.x, g.p.z - g.goal.z), dt, 4); }
    else if (go(g, g.goal.x, g.goal.z, G.alarm > 0 ? 3.4 : 2, dt)) { if (g.tower) turn(g, Math.atan2(g.p.x - g.goal.x, g.p.z - g.goal.z), dt, 3); else { g.lookA = Math.sin(time * 1.6 + g.i) * .9; if (g.t > 4 && Math.random() < dt * .5) { g.goal.x += rnd(-7, 7); g.goal.z += rnd(-7, 7); g.lookA = 0; } } }
    if (g.t <= 0) { g.st = 'patrol'; g.aw = 0; g.path = null; g.lookA = 0; if (G.alarm <= 0) sub('Chắc nghe nhầm.', g.p); }
  } else if (g.st === 'alarm') { if (go(g, g.al.x, g.al.z + .3, 4.2, dt)) { g.st = 'alert'; g.t = 12; raise(g.goal || P.p); } }
  else if (g.st === 'alert' && live) {
    const d = Math.hypot(P.p.x - g.p.x, P.p.z - g.p.z); g.lookA = 0;
    if (v > 0) { g.goal.set(P.p.x, 0, P.p.z); g.t = 12; const a = turn(g, Math.atan2(g.p.x - P.p.x, g.p.z - P.p.z), dt, 6); g.burst = g.burst || 3; if ((g.cd -= dt) <= 0 && a < .25) guardShoot(g, d); if (d > 19 && !g.tower) go(g, P.p.x, P.p.z, 2.6, dt); else g.path = null; }
    else { g.t -= dt; if (go(g, g.goal.x, g.goal.z, 3.7, dt) && Math.random() < dt * .7) { g.goal.x += rnd(-8, 8); g.goal.z += rnd(-8, 8); } if (g.tower) turn(g, Math.atan2(g.p.x - g.goal.x, g.p.z - g.goal.z), dt); if (g.t <= 0) { g.st = 'look'; g.t = 8; g.aw = .5; sub('Mất dấu rồi.', g.p); } }
  }
  g.walk += g.sp * dt * 3.1; const w = Math.sin(g.walk) * clamp(g.sp * .3, 0, .75); m.legs[0].rotation.x = w; m.legs[1].rotation.x = -w; m.position.set(g.p.x, g.p.y + Math.abs(Math.cos(g.walk)) * .025 * Math.min(1, g.sp), g.p.z); m.rotation.set(0, g.yaw, 0); m.body.rotation.y = (g.lookA || 0) * .6; m.body.rotation.x = g.st === 'alert' ? -.07 : 0;
  if (live && g.sp > .5) { const s = Math.floor(g.walk / Math.PI); if (s !== g.ls) { g.ls = s; const d = g.p.distanceTo(P.p); if (d < 24) { Snd.step(g.p, .1 + P.listen * .45, false); if (P.listen > .3) ripples.push({ p: g.p.clone(), t: 0, a: g.st === 'patrol' ? 0 : 1 }); } } }
}
let ripples = [];

// ---------- Vòng lặp chơi ----------
const key = {}; let mFire = false, mFireEdge = false, mZoom = false, stick = [0, 0], touchRun = false;
function play(dt) {
  G.t += dt; const f = GUNS[P.gun], run = (key.ShiftLeft || key.ShiftRight || touchRun) && !P.crouch && !P.drag;
  let mx = (key.KeyD ? 1 : 0) - (key.KeyA ? 1 : 0) + stick[0], mz = (key.KeyS ? 1 : 0) - (key.KeyW ? 1 : 0) + stick[1], ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; }
  const lis = key.KeyQ ? 1 : 0; P.listen += (lis - P.listen) * Math.min(1, dt * 6); P.zoom += ((mZoom && !P.rel ? 1 : 0) - P.zoom) * Math.min(1, dt * 11);
  const sp = (P.crouch ? 1.9 : run && mz < 0 ? 5.9 : 3.5) * (P.zoom > .5 ? .55 : 1) * (lis ? .45 : 1) * (P.drag ? .5 : 1) * (P.useOn ? 0 : 1), s = Math.sin(P.yaw), c = Math.cos(P.yaw), tx = (mx * c + mz * s) * sp, tz = (-mx * s + mz * c) * sp, k = Math.min(1, dt * (P.ground ? 12 : 3)); P.v.x += (tx - P.v.x) * k; P.v.z += (tz - P.v.z) * k;
  const lad = L.ladders.find(l => Math.abs(P.p.x - l.x) < .55 && Math.abs(P.p.z - l.z) < .75 && P.p.y < l.y1 + .3); if (lad && (mz || !P.ground)) { P.v.y = P.p.y < lad.y1 + .05 || mz > 0 ? (-mz) * 2.6 * (P.pitch < -.7 ? -1 : 1) : 0; if (P.ground && P.v.y < 0) P.v.y = 0; if (P.v.y > 0) P.p.y += .001; } else P.v.y -= 17 * dt;
  if (key.Space && P.ground && !P.drag) { if (P.crouch && !hitAt(P.p.x, P.p.y, P.p.z, 1.8)) { P.crouch = false; key.Space = false; } else if (!P.crouch) P.v.y = 5.7; }
  movePlayer(P.v.x * dt, P.v.z * dt, dt); const H = P.crouch ? 1.02 : 1.66; if (H < P.h || !hitAt(P.p.x, P.p.y, P.p.z, Math.min(H, P.h + dt * 5) + .1)) P.h += clamp(H - P.h, -dt * 5, dt * 5);
  const mv = Math.hypot(P.v.x, P.v.z); if (P.ground && mv > .6) { P.step += mv * dt; if (P.step > (P.crouch ? 1.3 : run ? 2.3 : 1.7)) { P.step = 0; const n = P.crouch ? 0 : mv > 4.4 ? 10 : 3.6, hard = L.plan.some(q => (q.k === 'house' || q.k === 'road') && Math.abs(P.p.x - q.x) < q.w / 2 && Math.abs(P.p.z - q.z) < q.d / 2); Snd.step(null, P.crouch ? .05 : mv > 4.4 ? .3 : .15, hard); if (n) hear(P.p, n); } }
  P.bob += mv * dt * 2; P.light = lightAt(P.p); P.hid = P.crouch && L.reeds.some(r => Math.abs(P.p.x - r.x) < r.w / 2 && Math.abs(P.p.z - r.z) < r.d / 2);
  P.cd -= dt; if (P.rel > 0 && (P.rel -= dt) <= 0) { const a = P.ammo[P.gun], n = Math.min(f.mag - a[0], a[1]); a[0] += n; a[1] -= n; } if (mFireEdge || (mFire && f.auto)) { if (!P.drag) fire(); mFireEdge = false; } P.recoil *= Math.exp(-dt * 9); P.sway *= Math.exp(-dt * 8); P.hurt *= Math.exp(-dt * 3);
  // tương tác
  const u = findUse(), pr = $('prompt'); P.useOn = false; if (u) { const kk = coarse ? '' : `<kbd>${u.no ? '!' : u.k || 'E'}</kbd>`; if (pr._t !== u.t) { pr.innerHTML = kk + '<span>' + u.t + '</span><i></i>'; pr._t = u.t; } pr.className = 'on'; if (u.id !== P.uid) { P.use = 0; P.uid = u.id; }
    if (!u.no && (key.KeyE || (key.KeyF && u.k === 'F'))) { if (!u.hold) { key.KeyE = key.KeyF = false; u.do(); } else { P.useOn = true; P.use += dt; if (Math.floor(P.use * 4) !== Math.floor((P.use - dt) * 4)) Snd.hiss(.05, 2200, .1, null, 'bandpass'); if (P.use >= u.hold) { P.use = 0; key.KeyE = false; u.do(); } } } else P.use = 0; pr.lastChild.style.width = (u.hold ? P.use / u.hold * 100 : 0) + '%'; } else { pr.className = ''; pr._t = ''; P.use = 0; }
  for (const g of L.guards) { if (g.st !== 'dead' || Math.abs(g.p.y - P.p.y) > 1.2 || Math.hypot(g.p.x - P.p.x, g.p.z - P.p.z) > 1.5) continue; if (g.loot) { g.loot = 0; P.ammo[1][1] = Math.min(150, P.ammo[1][1] + 18); P.ammo[0][1] = Math.min(60, P.ammo[0][1] + 5); Snd.click(); if (!g.key) toast('+18 đạn cạc-bin, +5 đạn súng ngắn', ''); } if (g.key) { g.key = 0; complete(objs().find(o => o.officer)); } }
  L.kits.forEach((k, i) => { if (!k.got && P.hp < 100 && Math.hypot(k.x - P.p.x, k.z - P.p.z) < 1.3) { k.got = 1; G.kits.push(i); k.mesh.visible = false; P.hp = Math.min(100, P.hp + 50); toast('Đã băng bó, +50 máu', ''); Snd.good(); } });
  const ex = objs().find(o => o.exit); if (isOpen(ex)) { marker.visible = true; marker.position.set(ex.x, 1.2, ex.z); marker.material.opacity = .16 + .07 * Math.sin(time * 3); if (Math.hypot(ex.x - P.p.x, ex.z - P.p.z) < 2.8) complete(ex); }
  // camera an ninh
  for (const c of L.cams) { if (c.off) continue; c.yaw = c.base + Math.sin(time * .5 + c.x) * c.sweep; c.mesh.rotation.set(-.35, c.yaw, 0); const v = seeP(null, c.x, c.y, c.z, c.yaw, .5, .75); c.aw = clamp(c.aw + (v ? .7 * v * DIFF[opt.diff].see : -.3) * dt, 0, 1); if (c.aw >= 1) { c.aw = .3; if (!(G.alarm > 0)) { G.seen++; raise(P.p); } } }
  if (G.alarm > 0) { if (L.guards.some(g => g.st === 'alert' && g.vis > 0)) G.alarm = Math.max(G.alarm, 14); if ((G.alarm -= dt) <= 0) { G.alarm = 0; Snd.siren(false); toast('Còi đã tắt. Lính vẫn còn cảnh giác.', ''); if (cpWait) { cpWait = 0; save(); } } }
  // đánh dấu lính khi ngắm
  if (P.zoom > .6) { const o = eye(), d = dirOf(P.yaw, P.pitch); for (const g of L.guards) if (alive(g) && !g.mark) { const v = new V3(g.p.x, g.p.y + 1.2, g.p.z).sub(o), l = v.length(); if (v.dot(d) / l > .9985 - .02 / l && clearLine(L.boxes, o, new V3(g.p.x, g.p.y + 1.5, g.p.z))) { g.mk = (g.mk || 0) + dt; if (g.mk > .4) { g.mark = 1; Snd.tone(880, 1100, .06, .1, null, 'triangle'); } } } }
  for (let i = stones.length; i--;) { const s = stones[i]; s.v.y -= 14 * dt; const l = s.v.length() * dt, d = s.v.clone().normalize(), h = rayBoxes(L.boxes, s.m.position, d, l + .05, false); if (h < l || s.m.position.y + s.v.y * dt < .07) { if (!s.n++) { Snd.hiss(.08, 2600, .5, s.m.position, 'bandpass'); hear(s.m.position, 13); } if (h < l) { s.v.x *= -.3; s.v.z *= -.3; } if (s.m.position.y < .3) { s.v.y = Math.abs(s.v.y) * .3; s.v.multiplyScalar(.6); } if (s.v.length() < .8 || s.n > 6) { scene.remove(s.m); stones.splice(i, 1); } } else s.m.position.addScaledVector(s.v, dt); }
  const hot = L.guards.some(g => g.st === 'alert'); Snd.tension += ((hot || G.alarm > 0 ? 1 : 0) - Snd.tension) * dt;
}
function world(dt, live) {
  time += dt; lampU.uT.value = time; for (const g of L.guards) guard(g, dt, live);
  L.beams.forEach((b, i) => { b.t += dt * .13; const n = b.path.length, k = Math.floor(b.t) % n, f = b.t % 1, e = f * f * (3 - 2 * f), p = b.path[k], q = b.path[(k + 1) % n], x = lerp(p[0], q[0], e), z = lerp(p[1], q[1], e), m = beamMeshes[i]; b.lamp.x = x; b.lamp.z = z; const v = new V3(x - b.x, -b.y, z - b.z), l = v.length(); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(new V3(0, -1, 0), v.normalize()); });
  for (let i = tracers.length; i--;) if ((tracers[i][1] -= dt) <= 0) { scene.remove(tracers[i][0]); tracers[i][0].geometry.dispose(); tracers.splice(i, 1); }
  for (let i = sparks.length; i--;) { const s = sparks[i]; s.v.y -= 9 * dt; s.m.position.addScaledVector(s.v, dt); if ((s.t -= dt) <= 0) { scene.remove(s.m); sparks.splice(i, 1); } }
}
function lamps(dt) { if ((lampSort -= dt) <= 0) { lampSort = .2; const c = cam.position; L.near = L.lamps.slice().sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - a.r * (a.beam ? 3 : 1) - Math.hypot(b.x - c.x, b.z - c.z) + b.r * (b.beam ? 3 : 1)).slice(0, NL); } L.near.forEach((l, i) => { lampU.uL.value[i].set(l.x, l.y, l.z, l.r); lampU.uLC.value[i].set(...l.c).multiplyScalar(lampOn * (.97 + .03 * Math.sin(time * 9 + l.x))); }); }

// ---------- HUD ----------
const INK = '#fff3e4', HOT = '#ff7a59';
function drawHud(dt) {
  const W = innerWidth, H = innerHeight, g = hc; g.clearRect(0, 0, W, H); if (state !== 'play') return; g.textAlign = 'center'; const cx = W / 2, cy = H / 2;
  if (P.listen > .02) { const q = g.createRadialGradient(cx, cy, H * .15, cx, cy, H * .8); q.addColorStop(0, `rgba(8,30,38,${.25 * P.listen})`); q.addColorStop(1, `rgba(4,16,22,${.85 * P.listen})`); g.fillStyle = q; g.fillRect(0, 0, W, H); }
  for (let i = ripples.length; i--;) { const r = ripples[i]; r.t += dt; if (r.t > 1) { ripples.splice(i, 1); continue; } const v = r.p.clone().setY(r.p.y + .1), l = v.distanceTo(cam.position); v.project(cam); if (v.z > 1) continue; const x = (v.x + 1) * cx, y = (1 - v.y) * cy, s = (30 + 620 * r.t) / (l + 2) * 1.6; g.strokeStyle = r.a ? HOT : '#bfeee2'; g.globalAlpha = (1 - r.t) * P.listen; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, s, s * .38, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; }
  // la bàn
  const hd = -P.yaw, cw = Math.min(400, W * .5), px = cw / 2.2; g.save(); g.beginPath(); g.rect(cx - cw / 2, 0, cw, 52); g.clip(); g.fillStyle = INK; g.font = '600 15px "Saira Semi Condensed",sans-serif';
  for (let i = 0; i < 24; i++) { const a = wrap(i * TAU / 24 - hd), x = cx + a * px; if (Math.abs(x - cx) > cw / 2) continue; g.globalAlpha = 1 - (Math.abs(x - cx) / (cw / 2)) ** 2; if (i % 6 === 0) g.fillText('BĐNT'[i / 6], x, 27); else g.fillRect(x - .75, 17, 1.5, i % 3 ? 6 : 10); } g.globalAlpha = 1; g.restore();
  const tgt = objs().filter(o => !o.opt && isOpen(o)).sort((a, b) => Math.hypot(objPos(a)[0] - P.p.x, objPos(a)[1] - P.p.z) - Math.hypot(objPos(b)[0] - P.p.x, objPos(b)[1] - P.p.z))[0];
  for (const o of objs()) if (isOpen(o)) { const [x, z] = objPos(o), a = wrap(Math.atan2(-(x - P.p.x), -(z - P.p.z)) * -1 - hd), X = cx + clamp(a * px, -cw / 2, cw / 2), d = Math.hypot(x - P.p.x, z - P.p.z); g.fillStyle = o.opt ? '#bfeee2' : HOT; g.beginPath(); g.moveTo(X, 34); g.lineTo(X + 5, 40); g.lineTo(X, 46); g.lineTo(X - 5, 40); g.fill(); if (o === tgt) { g.font = '600 13px "Saira Semi Condensed",sans-serif'; g.fillText(Math.round(d) + ' m', X, 60); } }
  // dấu lính đã đánh dấu và lời thoại
  const at = (p, f) => { const v = p.clone().project(cam); if (v.z < 1) f((v.x + 1) * cx, (1 - v.y) * cy); };
  for (const q of L.guards) if (alive(q) && (q.mark || q.st === 'alert')) at(new V3(q.p.x, q.p.y + 2.05, q.p.z), (x, y) => { g.fillStyle = q.st === 'patrol' ? '#bfeee2' : q.st === 'look' ? '#ffd28a' : HOT; g.beginPath(); g.moveTo(x - 5, y - 8); g.lineTo(x + 5, y - 8); g.lineTo(x, y); g.fill(); });
  g.font = '600 15px "Saira Semi Condensed",sans-serif'; subs = subs.filter(s => (s.life -= dt) > 0); for (const s of subs) if (s.t) at(s.p, (x, y) => { if (s.p.distanceTo(cam.position) > 45) return; g.globalAlpha = Math.min(1, s.life * 2); const w = g.measureText(s.t).width + 16; g.fillStyle = 'rgba(16,38,46,.82)'; g.fillRect(x - w / 2, y - 36, w, 24); g.fillStyle = INK; g.fillText(s.t, x, y - 19); g.globalAlpha = 1; });
  // cung cảnh giác: hướng của kẻ đang để ý
  const arc = (a, k, col, r) => { const q = wrap(-(a - P.yaw)) - Math.PI / 2; g.strokeStyle = 'rgba(16,38,46,.5)'; g.lineWidth = 7; g.beginPath(); g.arc(cx, cy, r, q - .24, q + .24); g.stroke(); g.strokeStyle = col; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, r, q - .24 * k, q + .24 * k); g.stroke(); }, rr = Math.min(W, H) * .19;
  for (const q of [...L.guards.filter(q => alive(q) && time - q.seenP < 1.2 && q.aw > .04), ...L.cams.filter(c => !c.off && c.aw > .04).map(c => ({ p: c, aw: c.aw, st: '' }))]) arc(Math.atan2(-(q.p.x - P.p.x), -(q.p.z - P.p.z)), Math.min(1, q.aw), q.st === 'alert' ? HOT : q.aw > .45 ? '#ffd28a' : INK, rr);
  dmgDirs = dmgDirs.filter(d => (d.t -= dt) > 0); for (const d of dmgDirs) { g.globalAlpha = Math.min(1, d.t); arc(d.a, 1, '#e0341f', rr + 16); g.globalAlpha = 1; }
  // tâm ngắm
  const gap = 5 + Math.hypot(P.v.x, P.v.z) * 1.8 + P.recoil * 190; g.fillStyle = INK; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 3; if (P.zoom < .5) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.fillRect(cx + a * (gap + 4) - (a ? 4 : 1), cy + b * (gap + 4) - (b ? 4 : 1), a ? 8 : 2, b ? 8 : 2); else { g.fillStyle = HOT; g.beginPath(); g.arc(cx, cy, 2, 0, TAU); g.fill(); }
  if ((hitT -= dt) > 0) { g.strokeStyle = HOT; g.lineWidth = 2; g.beginPath(); for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { g.moveTo(cx + a * 8, cy + b * 8); g.lineTo(cx + a * 15, cy + b * 15); } g.stroke(); } g.shadowBlur = 0;
  if (P.hurt > .02 || P.hp < 35) { const q = g.createRadialGradient(cx, cy, H * .3, cx, cy, H * .85); q.addColorStop(0, 'rgba(160,30,15,0)'); q.addColorStop(1, `rgba(160,30,15,${Math.max(P.hurt * .6, P.hp < 35 ? .3 : 0)})`); g.fillStyle = q; g.fillRect(0, 0, W, H); }
}
let uiT = 0;
function domHud(dt) {
  if (toastT > 0 && (toastT -= dt) <= 0) $('toast').className = ''; if ((uiT -= dt) > 0) return; uiT = .08; const a = P.ammo[P.gun]; $('hp').style.width = Math.max(0, P.hp) + '%'; $('hpn').textContent = Math.max(0, Math.ceil(P.hp)); $('mag').textContent = P.rel > 0 ? '··' : a[0]; $('res').textContent = a[1]; $('gun').textContent = GUNS[P.gun].n; $('stones').textContent = P.stones; const v = P.hid ? .06 : P.light * (P.crouch ? .62 : 1); $('lum').style.width = v * 100 + '%'; $('lumt').textContent = P.hid ? 'Ẩn trong lau' : v < .25 ? 'Tối, khó thấy' : v < .5 ? 'Lờ mờ' : 'Lộ rõ'; $('siren').hidden = !(G.alarm > 0); if (G.alarm > 0) $('siren').textContent = 'Báo động ' + Math.ceil(G.alarm) + ' giây';
}
function drawMap() {
  const c = $('mapc'), S = Math.min(innerWidth - 32, innerHeight - 130, 620), k = Math.min(devicePixelRatio || 1, 2); c.width = c.height = S * k; c.style.width = c.style.height = S + 'px'; const g = c.getContext('2d'), u = S / 112; g.scale(k, k); const X = x => (x + 56) * u, Z = z => (z + 60) * u; g.fillStyle = '#e9dcc3'; g.fillRect(0, 0, S, S); g.fillStyle = '#7fb0b0'; g.fillRect(0, Z(44), S, S);
  const col = { reed: '#b9bd84', road: '#d2bf9c', house: '#a5533d', crate: '#8a6a48', tower: '#24434c', tank: '#5f7f83', mound: '#fbf6ea', fence: '#24434c', door: '#f6e3c0' }; for (const t of ['reed', 'road', 'mound', 'house', 'door', 'crate', 'tank', 'tower', 'fence']) for (const p of L.plan) if (p.k === t) { g.fillStyle = col[t]; const w = Math.max(p.w * u, 1.5), d = Math.max(p.d * u, 1.5); if (t === 'mound' || t === 'tank') { g.beginPath(); g.arc(X(p.x), Z(p.z), w / 2, 0, TAU); g.fill(); } else g.fillRect(X(p.x) - w / 2, Z(p.z) - d / 2, w, d); }
  g.font = '600 13px "Saira Semi Condensed",sans-serif'; g.textAlign = 'center'; for (const o of objs()) if (isOpen(o)) { const [x, z] = objPos(o); g.fillStyle = '#c8402f'; g.beginPath(); g.arc(X(x), Z(z), 6, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); }
  for (const q of L.guards) if (alive(q) && q.mark) { g.fillStyle = '#14313a'; g.save(); g.translate(X(q.p.x), Z(q.p.z)); g.rotate(-q.yaw); g.beginPath(); g.moveTo(0, -7); g.lineTo(4.5, 5); g.lineTo(-4.5, 5); g.fill(); g.restore(); }
  g.save(); g.translate(X(P.p.x), Z(P.p.z)); g.rotate(-P.yaw); g.fillStyle = '#c8402f'; g.beginPath(); g.moveTo(0, -11); g.lineTo(7, 8); g.lineTo(0, 4); g.lineTo(-7, 8); g.fill(); g.restore();
}

// ---------- Trạng thái màn hình ----------
function show(s) { state = s; document.body.dataset.s = s; for (const i of ['menu', 'pause', 'end', 'map', 'help']) $(i).hidden = i !== s; const on = s === 'play'; $('ui').hidden = !on; $('touch').hidden = !(on && coarse); if (!on) { mFire = mFireEdge = mZoom = false; for (const k in key) key[k] = false; stick = [0, 0]; if (document.pointerLockElement) document.exitPointerLock(); if (s !== 'map') Snd.siren(false); } else if (G.alarm > 0) Snd.siren(true); }
function grab() { if (coarse) return; freeLook = false; try { const r = $('view').requestPointerLock(); if (r && r.catch) r.catch(() => { freeLook = true; }); } catch { freeLook = true; } setTimeout(() => { if (state === 'play' && !document.pointerLockElement) freeLook = true; }, 700); }
function start(i, from) { Snd.init(); load(i, from); L.def.nGuards = MISSIONS[i].nGuards = L.guards.length; if (from) { L.def.nGuards = L.guards.length; } cpWait = 0; subs = []; ripples = []; dmgDirs = []; show('play'); if (!from) { save(); toast(MISSIONS[i].tip, MISSIONS[i].name); toastT = 7; } else toast('Tiếp tục từ điểm lưu', ''); grab(); }
function lose() { show('end'); $('endt').textContent = 'Vy đã ngã xuống'; $('endd').textContent = 'Thử lối khác: lính không nhìn thấy người cúi thấp trong bụi lau, và ít khi ngẩng đầu khi nghe một viên đá rơi.'; $('stats').innerHTML = ''; $('b1').textContent = 'Chơi lại từ điểm lưu'; $('b1').onclick = () => start(cp.i, cp); }
function win() {
  const i = L.i, t = Math.round(G.t), sc = Math.max(0, 1000 - G.seen * 150 - G.kills * 20 - Math.max(0, t - 240)), rk = !G.seen && !G.kills ? 'Bóng ma' : !G.seen ? 'Cú muỗi' : sc > 550 ? 'Trinh sát' : 'Cơn bão'; if (i === 1) { Snd.boom(null); setTimeout(() => Snd.boom(null), 500); } if (i + 1 > unlocked && i + 1 < MISSIONS.length) { unlocked = i + 1; store.set('unlocked', unlocked); } if (!best[i] || sc > best[i].sc) { best[i] = { sc, rk }; store.set('best', best); }
  const last = i === MISSIONS.length - 1; show('end'); $('endt').textContent = last ? 'Cả quần đảo đã yên' : 'Đã rút êm'; $('endd').textContent = last ? 'Lệnh tấn công không bao giờ được phát. Hội Than Chì mất chỉ huy, mất nhiên liệu và mất cả tiếng nói.' : i === 1 ? 'Hai bồn dầu nổ tung sau lưng bạn, sáng rực cả đồng muối.' : 'Sổ mã đã về tay. Trong đó có tên một nơi: Kho Muối.'; $('stats').innerHTML = [['Xếp hạng', rk], ['Thời gian', `${t / 60 | 0}:${String(t % 60).padStart(2, '0')}`], ['Bị phát hiện', G.seen + ' lần'], ['Lính bị hạ', G.kills]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('b1').textContent = last ? 'Chơi lại nhiệm vụ này' : 'Nhiệm vụ tiếp theo'; $('b1').onclick = () => start(last ? i : i + 1); cp = null;
}
function menuUI() {
  $('list').innerHTML = MISSIONS.map((m, i) => `<button id="m${i}" ${i > unlocked ? 'disabled' : ''} aria-pressed="${i === pick}"><b>${m.name}</b><span>${i > unlocked ? 'Chưa mở' : best[i] ? 'Hạng ' + best[i].rk : m.when}</span></button>`).join(''); MISSIONS.forEach((m, i) => $('m' + i).onclick = () => { pick = i; load(i); menuUI(); }); $('brief').textContent = MISSIONS[pick].brief; $('go').textContent = 'Vào nhiệm vụ';
  $('diff').innerHTML = DIFF.map((d, i) => `<button id="d${i}" aria-pressed="${i === opt.diff}">${d.n}</button>`).join(''); DIFF.forEach((d, i) => $('d' + i).onclick = () => { opt.diff = i; store.set('opt', opt); menuUI(); });
}
$('go').onclick = () => start(pick); $('resume').onclick = () => { show('play'); grab(); }; $('retry').onclick = () => start(cp.i, cp); $('restart').onclick = () => start(L.i); for (const b of ['quit', 'b2']) $(b).onclick = () => { pick = Math.min(unlocked, L.i); load(pick); menuUI(); show('menu'); }; $('mapx').onclick = () => { show('play'); grab(); };
let helpFrom = 'menu'; for (const b of ['howto', 'howto2']) $(b).onclick = () => { helpFrom = state; show('help'); }; $('helpx').onclick = () => show(helpFrom); $('sens').value = opt.sens; $('vol').value = opt.vol; Snd.vol = opt.vol; $('sens').oninput = e => { opt.sens = +e.target.value; store.set('opt', opt); }; $('vol').oninput = e => { opt.vol = +e.target.value; Snd.setVol(opt.vol); store.set('opt', opt); };

// ---------- Điều khiển ----------
function look(dx, dy, k = .0021) { const z = opt.sens * k * lerp(1, GUNS[P.gun].zoom / 80, P.zoom); P.yaw -= dx * z; P.pitch = clamp(P.pitch - dy * z, -1.5, 1.5); }
function press(c) { if (state !== 'play') return; if (c === 'KeyC') { if (!P.crouch) P.crouch = true; else if (!hitAt(P.p.x, P.p.y, P.p.z, 1.8)) P.crouch = false; } if (c === 'KeyR') reload(); if (c === 'KeyG') throwStone(); if (c === 'Digit1') swap(0); if (c === 'Digit2') swap(1); if (c === 'KeyM') { show('map'); drawMap(); } }
addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey) return; if (state === 'play') { if (/^(Space|Tab|Key|Digit|Arrow|Quote|Slash)/.test(e.code)) e.preventDefault(); if (e.code === 'KeyP' || e.code === 'Escape') return show('pause'); key[e.code] = true; press(e.code); } else if (state === 'map' && (e.code === 'KeyM' || e.code === 'Escape')) { show('play'); grab(); } });
addEventListener('keyup', e => key[e.code] = false); addEventListener('blur', () => { if (state === 'play') show('pause'); });
document.addEventListener('pointerlockchange', () => { const l = document.pointerLockElement === $('view'); if (l) freeLook = false; if (locked && !l && state === 'play') show('pause'); locked = l; });
let mouseX = .5; addEventListener('mousemove', e => { if (coarse || state !== 'play') return; if (locked || freeLook) look(clamp(e.movementX, -250, 250), clamp(e.movementY, -250, 250)); mouseX = e.clientX / innerWidth; });
$('view').addEventListener('mousedown', e => { if (state !== 'play' || coarse) return; if (e.button === 0) { mFire = mFireEdge = true; } if (e.button === 2) mZoom = true; }); addEventListener('mouseup', e => { if (e.button === 0) mFire = false; if (e.button === 2) mZoom = false; }); addEventListener('contextmenu', e => e.preventDefault()); addEventListener('wheel', e => { if (state === 'play') swap(P.gun ? 0 : 1); }, { passive: true });
{ // cảm ứng: nửa trái đi lại, nửa phải nhìn
  let mv = null, lk = null; const v = $('view'), nub = $('nub');
  v.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || state !== 'play') return; if (e.clientX < innerWidth * .42 && !mv) { mv = { id: e.pointerId, x: e.clientX, y: e.clientY }; nub.style.cssText = `left:${mv.x}px;top:${mv.y}px;display:block`; } else if (!lk) lk = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
  addEventListener('pointermove', e => { if (mv && e.pointerId === mv.id) { let x = (e.clientX - mv.x) / 52, y = (e.clientY - mv.y) / 52; const l = Math.hypot(x, y); touchRun = l > 1.35 && y < -.8; if (l > 1) { x /= l; y /= l; } stick = l < .15 ? [0, 0] : [x, y]; nub.firstElementChild.style.transform = `translate(${x * 34}px,${y * 34}px)`; } if (lk && e.pointerId === lk.id) { look(e.clientX - lk.x, e.clientY - lk.y, .0062); lk.x = e.clientX; lk.y = e.clientY; } });
  const up = e => { if (mv && e.pointerId === mv.id) { mv = null; stick = [0, 0]; touchRun = false; nub.style.display = 'none'; } if (lk && e.pointerId === lk.id) lk = null; }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  for (const b of $('touch').querySelectorAll('button')) { const c = b.dataset.k; let l = null; b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); l = [e.clientX, e.clientY]; if (c === 'fire') mFire = mFireEdge = true; else if (c === 'zoom') { mZoom = !mZoom; b.ariaPressed = mZoom; } else if (c === 'swap') swap(P.gun ? 0 : 1); else if (c === 'pause') show('pause'); else if (c === 'KeyE') key.KeyE = key.KeyF = true; else { key[c] = true; press(c); } }); b.addEventListener('pointermove', e => { if (l && c === 'fire') { look(e.clientX - l[0], e.clientY - l[1], .0062); l = [e.clientX, e.clientY]; } }); const u = () => { l = null; if (c === 'fire') mFire = false; else if (c === 'KeyE') key.KeyE = key.KeyF = false; else key[c] = false; }; b.addEventListener('pointerup', u); b.addEventListener('pointercancel', u); }
}

// ---------- Khung hình ----------
let lastT = performance.now(), slow = 0;
function frame(now) {
  requestAnimationFrame(frame); const raw = (now - lastT) / 1000, dt = Math.min(.05, raw); lastT = now; if (!L) return;
  if (state === 'play') { if (freeLook) { const e = mouseX < .1 ? mouseX - .1 : mouseX > .9 ? mouseX - .9 : 0; P.yaw -= e * dt * 22; } play(dt); } const live = state === 'play'; if (state === 'play' || state === 'menu') world(dt, live);
  if (state === 'menu') { const a = (calm ? .6 : time * .022 + .6) + L.i, r = 47; cam.position.set(Math.sin(a) * r, 13 + Math.sin(a * 2) * 2, Math.cos(a) * r * .9 - 4); cam.lookAt(0, 2.5, -8); cam.fov = 58; if (innerWidth > 900) cam.setViewOffset(innerWidth, innerHeight, -innerWidth * .16, 0, innerWidth, innerHeight); }
  else { cam.clearViewOffset(); const b = calm ? 0 : Math.min(1, Math.hypot(P.v.x, P.v.z) / 4) * (P.ground ? 1 : 0); cam.position.set(P.p.x, P.p.y + P.h + Math.sin(P.bob * 1.9) * .025 * b, P.p.z); cam.rotation.set(P.pitch + P.recoil * .4, P.yaw, state === 'end' && P.hp <= 0 ? .5 : 0); cam.fov = lerp(cam.aspect < 1 ? 86 : 72, GUNS[P.gun].zoom, P.zoom); Snd.ear = { x: P.p.x, z: P.p.z, yaw: P.yaw }; Snd.music(); }
  cam.updateProjectionMatrix(); lamps(dt); const c = state === 'menu' ? new V3(0, 0, -6) : P.p, s = L.def.sky.sun, sv = new V3(...s).normalize(); if (sv.y < .32) { sv.y = .32; sv.normalize(); } sun.target.position.set(Math.round(c.x / 2) * 2, 0, Math.round(c.z / 2) * 2); sun.position.copy(sun.target.position).addScaledVector(sv, 95);
  R.clear(); R.render(scene, cam);
  if (state === 'play') { const g = vm[P.gun], z = P.zoom, b = calm ? 0 : Math.min(1, Math.hypot(P.v.x, P.v.z) / 4) * (1 - z * .8), rl = P.rel > 0 ? Math.sin(clamp(P.rel / GUNS[P.gun].rel, 0, 1) * Math.PI) : 0, sy = P.gun ? -.112 : -.062; vm.forEach(q => q.visible = q === g && !P.drag && !P.useOn); g.scale.setScalar(lerp(.8, 1, z)); g.position.set(lerp(.17, 0, z) + Math.sin(P.bob * .95) * .012 * b, lerp(-.15, sy, z) + Math.abs(Math.cos(P.bob * .95)) * .012 * b - rl * .14 - (P.sway > 1 ? (P.sway - 1) * .2 : 0), lerp(P.gun ? -.46 : -.52, P.gun ? -.3 : -.4, z) + P.recoil * .5); g.rotation.set(P.recoil * 1.3 - rl * .5, lerp(.05, 0, z), rl * .5); const li = .3 + P.light * .95; vmH.intensity = li; vmD.intensity = li * .8; vmH.color.copy(lin(L.def.sky.hemi[0])).lerp(new THREE.Color(1, 1, 1), .4); if (flash.visible) { flash.position.copy(g.position).add(new V3(0, .03, P.gun ? -.68 : -.36)); flash.scale.setScalar(P.gun ? rnd(1, 1.8) : .5); flash.rotation.z = rnd(0, 3); if ((flash.userData.t -= dt) <= 0) flash.visible = false; } R.clearDepth(); R.render(vmS, vmC); domHud(dt); }
  drawHud(dt); if (raw > .036 && raw < .4 && !document.hidden) { if (++slow > 70 && dpr > .6) { dpr = Math.max(.6, dpr * .8); R.setPixelRatio(dpr); resize(); slow = 0; } } else slow = Math.max(0, slow - .5);
}
function boot(d) { resize(); if (d && d.unlocked > unlocked) unlocked = Math.min(d.unlocked, 2); load(pick); menuUI(); show('menu'); if (d && d.cp) { cp = d.cp; load(cp.i, cp); MISSIONS[cp.i].nGuards = L.guards.length; show('pause'); } $('boot').remove(); requestAnimationFrame(frame); }
const h = window.claude?.hot; h?.snapshot?.(() => ({ unlocked, cp: ['play', 'pause', 'map'].includes(state) ? cp : null })); h?.ready ? h.ready(boot) : boot(h?.data);
window.CM = { get s() { return { L, G, P, nav, state, unlocked }; }, start, key, step(n, dt = .03) { for (let i = 0; i < n && state === 'play'; i++) { play(dt); if (state === 'play') world(dt, true); } }, MISSIONS, complete, objs, raise, fire, takedown, findUse, show };
}
