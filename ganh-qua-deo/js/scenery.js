// Cây cỏ, đá, bản làng, công trình, thời tiết nhìn thấy được.
const SECT = 6, SECW = SIZE / SECT;
const world = { sectors: [], solids: new Map(), bamboo: [], lanterns: [], houses: [] };
const solidKey = (x, z) => ((x + HALF) / 8 | 0) + ',' + ((z + HALF) / 8 | 0);
function addSolid(x, z, r, h = 5) { const k = solidKey(x, z); (world.solids.get(k) || world.solids.set(k, []).get(k)).push({ x, z, r, h, y: heightRaw(x, z) }); }
function eachSolid(x, z, fn) { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const l = world.solids.get(solidKey(x + i * 8, z + j * 8)); if (l) for (const s of l) fn(s); } }

const GEO = {};
function buildPlantGeo() {
  const rng = makeRng(4), pine = [[cyl(.12, .24, 3.4, 6), 0x4b3527, TRS(0, 1.7)]];
  for (let i = 0; i < 5; i++) pine.push([new THREE.ConeGeometry(2.1 - i * .36, 2, 8), 0x22402c, TRS((rng() - .5) * .2, 2.6 + i * 1.15, (rng() - .5) * .2, 0, i, 0), 0x47683a]);
  GEO.pine = merge(pine);
  const blob = (r, c1, c2, x, y, z, sy = .75) => { const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const f = .84 + .32 * vnoise(p.getX(i) * 2 + 9, p.getZ(i) * 2 + p.getY(i) * 2 + 9, 6); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * sy, p.getZ(i) * f); } g.computeVertexNormals(); return [g, c1, TRS(x, y, z), c2]; };
  GEO.tree = merge([[cyl(.16, .3, 3, 6), 0x5a4334, TRS(0, 1.4, 0, 0, 0, .08)], [cyl(.08, .14, 1.8, 5), 0x5a4334, TRS(.6, 2.9, 0, 0, 0, -.8)],
    blob(1.7, 0x35542a, 0x7d8f3c, 0, 4, 0), blob(1.25, 0x3a5a2b, 0x8b9a42, 1.3, 3.5, .3), blob(1.15, 0x2f4e28, 0x74883a, -1, 3.4, -.6)]);
  GEO.plum = merge([[cyl(.09, .2, 2, 5), 0x3b2c2a, TRS(0, 1, 0, 0, 0, .15)], [cyl(.05, .1, 1.6, 5), 0x3b2c2a, TRS(-.7, 2.2, 0, 0, 0, .8)], [cyl(.05, .1, 1.6, 5), 0x3b2c2a, TRS(.4, 2.4, .2, .3, 0, -.7)],
    blob(.8, 0xd9698c, 0xf7c3cf, -1.1, 2.9, 0), blob(.9, 0xd9698c, 0xfad4da, .8, 3.1, .4), blob(.7, 0xcf5b80, 0xf5b9c8, 0, 3.4, -.4)]);
  const bam = [];
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, r = .25 + rng() * .8, h = 6 + rng() * 3.4, lx = Math.cos(a) * .13, lz = Math.sin(a) * .13, x = Math.cos(a) * r, z = Math.sin(a) * r;
    bam.push([cyl(.045, .07, h, 5), 0x7e8f3a, TRS(x + lx * h / 2, h / 2, z + lz * h / 2, lz, 0, -lx), 0xa9b455]);
    for (let l = 0; l < 5; l++) { const y = h * (.5 + l * .11), g = new THREE.ConeGeometry(.16, 1.5, 3); bam.push([g, 0x4f7a2f, TRS(x + lx * y + (rng() - .5) * .9, y, z + lz * y + (rng() - .5) * .9, 1.9 + rng() * .7, rng() * 6, rng(), 1, 1, .4), 0x93ad4b]); }
  }
  GEO.bamboo = merge(bam);
  const rock = new THREE.IcosahedronGeometry(1, 1), rp = rock.attributes.position;
  for (let i = 0; i < rp.count; i++) { const f = .72 + .5 * vnoise(rp.getX(i) * 1.7 + 5, rp.getY(i) * 1.7 + rp.getZ(i) + 5, 12); rp.setXYZ(i, rp.getX(i) * f * 1.15, rp.getY(i) * f * .8, rp.getZ(i) * f); }
  rock.computeVertexNormals(); GEO.rock = merge([[rock, 0x5e5b62, TRS(), 0xa09a93]]);
  GEO.tea = merge([blob(.62, 0x274a1c, 0x6f9a35, 0, .3, 0, .72)]);
  const fern = []; for (let i = 0; i < 9; i++) fern.push([new THREE.ConeGeometry(.13, 1.15, 3), 0x3a5e27, TRS(Math.cos(i * .7) * .34, .36, Math.sin(i * .7) * .34, Math.sin(i * .7) * .95, 0, -Math.cos(i * .7) * .95, 1, 1, .5), 0x86a045]);
  GEO.fern = merge(fern);
  const bl = []; for (let i = 0; i < 6; i++) { const g = new THREE.BufferGeometry(), a = i * 1.05, h = .26 + rng() * .3, w = .022; g.setAttribute('position', new THREE.Float32BufferAttribute([-w, 0, 0, w, 0, 0, .04, h, .12], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, .2, 0, 1, .2, 0, 1, .2], 3)); bl.push([g, 0x7f8644, TRS((rng() - .5) * .75, 0, (rng() - .5) * .75, 0, a, 0), 0xd3c777]); }
  GEO.blade = merge(bl);
}

function plantWorld() {
  const rng = makeRng(515), lists = {};
  const put = (kind, x, z, s, sink = 0, tilt = 0) => {
    const sec = clamp((z + HALF) / SECW | 0, 0, SECT - 1) * SECT + clamp((x + HALF) / SECW | 0, 0, SECT - 1);
    ((lists[sec] = lists[sec] || {})[kind] = lists[sec][kind] || []).push(TRS(x, heightRaw(x, z) - sink, z, (rng() - .5) * tilt, rng() * 6.28, (rng() - .5) * tilt, s, s * (.88 + rng() * .3), s));
  };
  const free = (x, z, trail = .12) => Math.abs(x) < EDGE + 14 && Math.abs(z) < EDGE + 14 && sampleGrid(T.trail, x, z) < trail && !VILLAGES.some(v => dist2(x, z, v.x, v.z) < 34) && T.riverD[near(x, z)] > 14 && dist2(x, z, LAKE.x, LAKE.z) > LAKE.r + 5;
  const near = (x, z) => clamp(Math.round((z + HALF) / CELL), 0, NG) * STRIDE + clamp(Math.round((x + HALF) / CELL), 0, NG);
  const scatter = (n, fn) => { for (let i = 0; i < n; i++) fn((rng() - .5) * SIZE * .97, (rng() - .5) * SIZE * .97); };
  const q = LOW ? .55 : 1;
  scatter(5200 * q, (x, z) => {
    if (!free(x, z) || slopeDeg(x, z) > 36) return; const h = heightRaw(x, z), d = vnoise(x / 60, z / 60, 61);
    if (sampleGrid(T.paddy, x, z) > .1 || sampleGrid(T.tea, x, z) > .1) return;
    if (d < .5) return; const s = .8 + rng() * .75;
    if (h > 62 ? rng() < .85 : rng() < .16) { put('pine', x, z, s, .1); addSolid(x, z, .3 * s); } else if (h < 95) { put('tree', x, z, s, .1); addSolid(x, z, .35 * s); }
  });
  scatter(700, (x, z) => { if (!free(x, z) || slopeDeg(x, z) > 24 || heightRaw(x, z) > 85 || vnoise(x / 45, z / 45, 88) < .53) return; if (world.bamboo.some(b => dist2(b.x, b.z, x, z) < 9)) return; put('bamboo', x, z, .85 + rng() * .4, .1); addSolid(x, z, .9); world.bamboo.push({ x, z, y: heightRaw(x, z), t: -999 }); });
  // luôn có tre gần các bản và dọc đường, để ai cũng bắc được cầu
  for (const t of T.trails) t.forEach((p, i) => { if (i % 11 !== 5) return; for (let k = 0; k < 6; k++) { const a = rng() * 6.28, x = p[0] + Math.cos(a) * 10, z = p[1] + Math.sin(a) * 10; if (free(x, z) && slopeDeg(x, z) < 26 && heightRaw(x, z) < 130 && !world.bamboo.some(b => dist2(b.x, b.z, x, z) < 12)) { put('bamboo', x, z, .8 + rng() * .3, .1); addSolid(x, z, .8); world.bamboo.push({ x, z, y: heightRaw(x, z), t: -999 }); break; } } });
  scatter(2600 * q, (x, z) => { const sl = slopeDeg(x, z); if (!free(x, z, .3) || sl > 56 || rng() > .25 + sl / 60) return; const s = .3 + Math.pow(rng(), 3) * 2; put('rock', x, z, s, s * .25, .5); if (s > .6) addSolid(x, z, s * .85, s * .8); });
  T.river.forEach(p => { if (rng() < .55) { const u = (rng() < .5 ? -1 : 1) * (p.half + rng() * 3 - 1.5), x = p.x - p.tz * u, z = p.z + p.tx * u, s = .35 + rng() * .8; put('rock', x, z, s, s * .35, .4); if (s > .7) addSolid(x, z, s * .8, s * .6); } });
  scatter(26000 * q, (x, z) => { if (sampleGrid(T.tea, x, z) > .6 && sampleGrid(T.ny, x, z) > .93 && Math.sin(heightRaw(x, z) * 2 + x * .9) > -.1) put('tea', x, z, .8 + rng() * .4); });
  scatter(6000 * q, (x, z) => { if (free(x, z, .25) && slopeDeg(x, z) < 42 && vnoise(x / 24, z / 24, 12) > .52) put('fern', x, z, .7 + rng() * .9); });
  for (const v of VILLAGES) for (let i = 0; i < 7; i++) { const a = i * .9 + 1, r = 27 + rng() * 9, x = v.x + Math.cos(a) * r, z = v.z + Math.sin(a) * r; if (sampleGrid(T.trail, x, z) < .2 && slopeDeg(x, z) < 30) { put('plum', x, z, .9 + rng() * .5, .05); addSolid(x, z, .3); } }
  for (const sec in lists) {
    const g = new THREE.Group(); g.userData = { x: (sec % SECT + .5) * SECW - HALF, z: ((sec / SECT | 0) + .5) * SECW - HALF, small: [] };
    for (const kind in lists[sec]) {
      const l = lists[sec][kind], m = new THREE.InstancedMesh(GEO[kind], kind === 'rock' ? MAT.prop : MAT.leaf, l.length);
      l.forEach((mt, i) => m.setMatrixAt(i, mt)); m.frustumCulled = false; m.receiveShadow = true; m.castShadow = kind !== 'fern' && kind !== 'tea';
      if (kind === 'fern' || kind === 'tea') g.userData.small.push(m); g.add(m);
    }
    world.sectors.push(g); R.scene.add(g);
  }
}
const _dir = new THREE.Vector3();
function cullSectors() {
  R.cam.getWorldDirection(_dir); const l = Math.hypot(_dir.x, _dir.z) || 1, dx = _dir.x / l, dz = _dir.z / l, p = R.cam.position, rad = SECW * .72;
  for (const g of world.sectors) {
    const x = g.userData.x - p.x, z = g.userData.z - p.z, d = Math.hypot(x, z), along = x * dx + z * dz, side = Math.abs(x * dz - z * dx);
    g.visible = d < rad + 25 || (d < (LOW ? 380 : 520) && along > -rad && side < rad * 1.5 + Math.max(0, along) * (R.cam.aspect * .62 + .15));
    for (const m of g.userData.small) m.visible = d < rad + 110;
  }
}

// Cỏ chỉ mọc quanh người chơi, cuộn theo khi đi
const grass = { n: LOW ? 5200 : 17000, w: LOW ? 56 : 84, off: null, px: null, pz: null, mesh: null };
function buildGrass() {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  mat.onBeforeCompile = sh => {
    sh.uniforms.uT = R.time; sh.uniforms.uW = R.wind; sh.uniforms.uP = R.playerPos;
    sh.vertexShader = 'uniform float uT, uW; uniform vec3 uP;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 ip = instanceMatrix[3].xyz; float pd = distance(ip.xz, uP.xz); transformed *= smoothstep(1.4, 4.2, distance(ip, cameraPosition)); transformed *= 1. - smoothstep(${(grass.w * .36).toFixed(1)}, ${(grass.w * .49).toFixed(1)}, pd);
      float sw = transformed.y * transformed.y * .35 * uW; transformed.x += (sin(uT * 2.4 + ip.x * .35 + ip.z * .2) * .5 + .4) * sw;
      vec2 aw = (ip.xz - uP.xz) / max(pd, .1); float pr = (1. - smoothstep(.3, 1.3, pd)) * transformed.y; transformed.xz += aw * pr * .8; transformed.y *= 1. - pr * .5;`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0., 1., 0.);');
    sh.fragmentShader = sh.fragmentShader.replace(/\(\s*gl_FrontFacing\s*\)/g, '(true)');   // mặt sau lá cỏ sáng như mặt trước
  };
  const m = grass.mesh = new THREE.InstancedMesh(GEO.blade, mat, grass.n); m.frustumCulled = false; m.receiveShadow = !LOW;
  const rng = makeRng(3); grass.off = Array.from({ length: grass.n }, () => [rng() * grass.w, rng() * grass.w, rng() * 6.28, .7 + rng() * .8]);
  grass.cur = new Float32Array(grass.n * 2).fill(1e9); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(grass.n * 3), 3); R.scene.add(m);
}
function updateGrass(px, pz) {
  if (grass.px !== null && dist2(px, pz, grass.px, grass.pz) < 2.5) return; grass.px = px; grass.pz = pz;
  const w = grass.w, x0 = px - w / 2, z0 = pz - w / 2, col = grass.mesh.instanceColor.array;
  for (let i = 0; i < grass.n; i++) {
    const o = grass.off[i], x = x0 + ((o[0] - x0) % w + w) % w, z = z0 + ((o[1] - z0) % w + w) % w;
    if (Math.abs(grass.cur[i * 2] - x) < .01 && Math.abs(grass.cur[i * 2 + 1] - z) < .01) continue;
    grass.cur[i * 2] = x; grass.cur[i * 2 + 1] = z;
    const gi = clamp(Math.round((x + HALF) / CELL), 0, NG), gj = clamp(Math.round((z + HALF) / CELL), 0, NG), k = gj * STRIDE + gi;
    const bare = Math.max(ground.aux[k * 4], T.wear[k]) + ground.aux[k * 4 + 3] * 1.2 + T.paddy[k] + T.tea[k] * .7 + smooth(.88, .74, T.ny[k]);
    const s = bare > .75 || Math.abs(x) > HALF - 2 || Math.abs(z) > HALF - 2 ? 0 : o[3] * (1 - bare * .6), y = heightRaw(x, z);
    _m.compose(_v.set(x, y - .03, z), _q.setFromEuler(_e.set(0, o[2], 0)), _s.set(s, s, s)); grass.mesh.setMatrixAt(i, _m);
    const hi = smooth(50, 150, y), n = vnoise(x / 22, z / 22, 7); col[i * 3] = lerp(.62, 1.15, n * .6 + hi * .5); col[i * 3 + 1] = lerp(.8, .98, n * .5 + hi * .3); col[i * 3 + 2] = lerp(.45, .75, hi);
  }
  grass.mesh.instanceMatrix.needsUpdate = true; grass.mesh.instanceColor.needsUpdate = true;
}

// ---------- Bản làng ----------
function houseParts(rng, wall, roof) {
  const w = 5.2 + rng() * 1.4, d = 4, y = 1.7, P = [];
  for (const x of [-w / 2 + .3, 0, w / 2 - .3]) for (const z of [-d / 2 + .3, d / 2 - .3]) P.push([cyl(.13, .15, y + 2.6, 6), 0x5c4230, TRS(x, (y + 2.6) / 2, z)]);
  P.push([box(w + .9, .16, d + 1), 0x7a5a3d, TRS(0, y, .1)], [box(w, 2, d), wall, TRS(0, y + 1.05, 0)]);
  for (let i = -5; i <= 5; i++) P.push([box(.05, 1.98, .06), 0x8d6f49, TRS(i * w / 11, y + 1.05, d / 2 + .02)]);
  P.push([box(1, 1.6, .1), 0x3c2a20, TRS(-w * .18, y + .88, d / 2 + .04)], [box(.95, .75, .1), 0xffc56b, TRS(w * .24, y + 1.2, d / 2 + .04)]);
  const g = new THREE.BufferGeometry(), a = w / 2 + .9, b = d / 2 + 1.05, h = 2.7, r = w / 2 - .5, e = -.35;   // mái cỏ bốn dốc
  const V = [[-a, e, b], [a, e, b], [r, h, 0], [-r, h, 0], [a, e, -b], [-a, e, -b]], F = [[0, 1, 2], [0, 2, 3], [4, 5, 3], [4, 3, 2], [1, 4, 2], [5, 0, 3]];
  g.setAttribute('position', new THREE.Float32BufferAttribute(F.flat().flatMap(i => V[i]), 3)); g.computeVertexNormals();
  P.push([g, roof, TRS(0, y + 2, 0), 0xc2a56e], [box(r * 2 + .5, .22, .34), 0x6e5636, TRS(0, y + 2 + h, 0)]);
  for (const s of [-1, 1]) for (const k of [-1, 1]) P.push([cyl(.04, .06, 1.1, 5), 0x6e5636, TRS(s * (r + .1), y + 2.4 + h, 0, k * .5, 0, 0)]);
  for (let i = 0; i < 6; i++) P.push([box(.9, .08, .24), 0x6b4d34, TRS(-w * .18, i * y / 6 + .14, d / 2 + 2.3 - i * .3)]);
  for (const s of [-.5, .5]) P.push([box(.07, 2.35, .1), 0x5c4230, TRS(-w * .18 + s, y / 2, d / 2 + 1.5, -.82, 0, 0)]);
  return P;
}
const lanternGeo = () => merge([[ball(.2, 10, 8), 0xff5a36, TRS(0, 0, 0, 0, 0, 0, 1, 1.15, 1), 0xffb067], [cyl(.09, .09, .06, 8), 0xffd27a, TRS(0, .24)], [cyl(.02, .02, .3, 4), 0xffc04d, TRS(0, -.36)]]);
function buildVillages() {
  const lg = lanternGeo(), spots = [];
  for (const v of VILLAGES) {
    const rng = makeRng(v.x * 7 + v.z + 9000), P = [], at = (g, c, m, c2) => P.push([g, c, new THREE.Matrix4().makeTranslation(0, 0, 0).multiply(m), c2]);
    const n = v.id === 'dinh' ? 2 : 6, trailAt = a => sampleGrid(T.trail, v.x + Math.cos(a) * 21, v.z + Math.sin(a) * 21);
    let made = 0;
    for (let i = 0; i < 18 && made < n; i++) {
      const a = i * 6.283 / (n + 1.4) + v.x + (i >= n + 1 ? .4 : 0), r = 16.5 + rng() * 4; if (trailAt(a) > .3) continue;
      const x = Math.cos(a) * r, z = Math.sin(a) * r; if (world.houses.some(h => dist2(h.x, h.z, v.x + x, v.z + z) < 9)) continue;
      const y = heightRaw(v.x + x, v.z + z) - v.h, ry = Math.atan2(-x, -z), M = TRS(x, y - .1, z, 0, ry, 0);
      const wall = { ben: 0xa98a63, che: 0xb39a6a, gom: 0xb98a66, ho: 0x9d8a78, may: 0xa8895f, dinh: 0x8d6a4c }[v.id], roof = { ben: 0x7d6a4a, che: 0x7e7046, gom: 0x99523a, ho: 0x6f6a5c, may: 0x86703f, dinh: 0x7a3b2e }[v.id];
      for (const p of houseParts(rng, wall, roof)) P.push([p[0], p[1], M.clone().multiply(p[2]), p[3]]);
      world.houses.push({ x: v.x + x, z: v.z + z }); addSolid(v.x + x, v.z + z, 3.1, 6); made++;
      spots.push([v.x + x * .78, v.h + 3.1, v.z + z * .78]);
    }
    // cây nêu ngày Tết, cao để nhìn từ xa
    at(cyl(.05, .13, 15, 6), 0x9aa24a, TRS(3, 7.5, -3), 0xc9c46a); at(new THREE.TorusGeometry(.8, .05, 5, 16), 0xd8352a, TRS(3, 13.6, -3, Math.PI / 2, 0, 0));
    for (let i = 0; i < 6; i++) at(box(.1, 1.1, .02), [0xd8352a, 0xf2c14e, 0x2c7a7b][i % 3], TRS(3 + Math.cos(i) * .8, 13, -3 + Math.sin(i) * .8));
    spots.push([v.x + 3, v.h + 12.5, v.z - 3]); addSolid(v.x + 3, v.z - 3, .25);
    // quán hàng
    for (const x of [-2, 2]) for (const z of [-1.4, 1.4]) at(cyl(.08, .1, 2.8, 6), 0x5c4230, TRS(x, 1.4, z - 5));
    at(box(5, .12, 3.8), v.color, TRS(0, 2.95, -5, .1, 0, 0)); at(box(3.4, .9, .8), 0x7a5a3d, TRS(0, .45, -4.2)); at(box(3.6, .08, 1), 0x9b7650, TRS(0, .94, -4.2));
    for (let i = 0; i < 5; i++) at(i % 2 ? cyl(.2, .28, .5, 8) : box(.5, .4, .4), [0xe9e4d6, 0x9b5b34, 0x6f8fb8, 0xd8bf7c, 0x5d6b35][i], TRS(-1.3 + i * .65, 1.22, -4.2));
    addSolid(v.x - 1, v.z - 4.4, 1, 3); addSolid(v.x + 1, v.z - 4.4, 1, 3); spots.push([v.x - 1.9, v.h + 2.5, v.z - 3.1], [v.x + 1.9, v.h + 2.5, v.z - 3.1]);
    // nét riêng từng bản
    if (v.id === 'gom') for (const [x, z] of [[11, 4], [12.5, -2]]) { at(lathe([[2, 0], [2.2, 1], [1.8, 2.1], [.8, 2.9], [.55, 4.6], [.7, 4.8]], 12), 0x8a4a32, TRS(x, 0, z), 0xb9754f); at(ball(.5), 0xff8a3a, TRS(x - 1.9, .6, z)); addSolid(v.x + x, v.z + z, 2.2); for (let i = 0; i < 6; i++) at(lathe([[.2, 0], [.36, .3], [.3, .6], [.18, .7]], 9), 0x6f8fb8, TRS(x - 2.5 + i * .3, 0, z + 2.6 + (i % 3) * .7), 0xe4e8ea); }
    if (v.id === 'ho' || v.id === 'ben') for (let i = 0; i < 3; i++) { const x = 9 + i * 2.2, z = 6 + i; at(cyl(.05, .05, 2.4, 5), 0x6b4d34, TRS(x, 1.2, z)); if (i) at(box(2.3, 1.3, .03), 0x9fb4b0, TRS(x - 1.1, 1.6, z - .5, 0, .42, 0)); at(new THREE.SphereGeometry(1, 10, 5, 0, 6.3, 1.57, 1.57), 0x6b4a30, TRS(x - 16, .55, z + 2, 0, .4 + i, 0, 1.7, .55, .6)); }
    if (v.id === 'che') for (let i = 0; i < 5; i++) { at(cyl(.8, .8, .06, 14), 0xb8955a, TRS(9 + (i % 3) * 1.9, .8, 3 + (i / 3 | 0) * 2)); at(cyl(.7, .7, .05, 14), 0x4f6d2a, TRS(9 + (i % 3) * 1.9, .85, 3 + (i / 3 | 0) * 2)); at(cyl(.05, .3, .8, 5), 0x6b4d34, TRS(9 + (i % 3) * 1.9, .4, 3 + (i / 3 | 0) * 2)); }
    if (v.id === 'may') for (let i = 0; i < 4; i++) { at(box(.06, 2.2, .06), 0x6b4d34, TRS(9 + i * 1.5, 1.1, 4)); if (i) at(box(1.35, 1.2, .04), [0x2c3a78, 0xd8352a, 0x8a3f7a][i - 1], TRS(8.25 + i * 1.5, 1.45, 4)); }
    if (v.id === 'dinh') { // gác trống
      for (const x of [-2.4, 2.4]) for (const z of [-2.4, 2.4]) at(cyl(.2, .24, 6, 8), 0x8a2f24, TRS(x, 3, z + 9));
      at(box(6.4, .3, 6.4), 0x6b4d34, TRS(0, .5, 9)); for (const [y, s] of [[6, 5.6], [7.9, 3.9]]) at(lathe([[s, 0], [s * .6, .8], [s * .3, 1.8], [.05, 2.1]], 4), 0x8f3a2c, TRS(0, y, 9, 0, .785, 0), 0xc4613f);
      at(ball(.3), 0xf2c14e, TRS(0, 10.2, 9)); for (const s of [-1, 1]) at(cyl(.09, .09, 2.6, 6), 0x5c4230, TRS(s * 1.2, 1.9, 9)); at(cyl(.08, .08, 2.6, 6), 0x5c4230, TRS(0, 3.1, 9, 0, 0, 1.57));
      for (const x of [-2.4, 2.4]) for (const z of [-2.4, 2.4]) { addSolid(v.x + x, v.z + z + 9, .3); spots.push([v.x + x, v.h + 5.4, v.z + z + 9]); }
    }
    const m = new THREE.Mesh(merge(P), MAT.prop); m.position.set(v.x, v.h, v.z); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); R.scene.add(m);
    v.mesh = m; v.npcPos = { x: v.x + 2.9, z: v.z - 3.5 };
  }
  const im = new THREE.InstancedMesh(lg, MAT.glow, spots.length); spots.forEach((s, i) => im.setMatrixAt(i, TRS(s[0], s[1], s[2], 0, 0, 0, 1.15))); im.frustumCulled = false; R.scene.add(im); world.lanterns = spots;
  // quầng sáng đèn lồng
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(spots.flat(), 3));
  world.halo = new THREE.Points(g, new THREE.PointsMaterial({ map: softTex(), size: 6, color: 0xff8a45, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); world.halo.frustumCulled = false; R.scene.add(world.halo);
}
let _soft; function softTex() { if (_soft) return _soft; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.4, 'rgba(255,255,255,.38)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return _soft = new THREE.CanvasTexture(c); }

// Dải mây lững lờ trong thung lũng
const mist = [];
function buildMist() {
  const rng = makeRng(66), mat = R.mistMat = new THREE.MeshBasicMaterial({ map: softTex(), transparent: true, opacity: .3, depthWrite: false, fog: false, side: THREE.DoubleSide });
  for (let i = 0; i < (LOW ? 14 : 30); i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat), x = (rng() - .5) * 860, z = (rng() - .5) * 860; m.scale.set(150 + rng() * 130, 26 + rng() * 26, 1); m.position.set(x, heightRaw(x, z) + 16 + rng() * 22, z); m.userData.v = .8 + rng(); m.renderOrder = 3; mist.push(m); R.scene.add(m); }
}

// Mưa và vệt gió
function buildWeather() {
  const n = LOW ? 700 : 1700, p = new Float32Array(n * 6), rng = makeRng(1), e = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { const a = [rng(), rng(), rng()]; p.set(a, i * 6); p.set(a, i * 6 + 3); e[i * 2 + 1] = 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('e', new THREE.BufferAttribute(e, 1));
  R.gust = { value: 0 }; R.rainA = { value: 0 }; R.windVec = { value: new THREE.Vector2(1, 0) };
  const mk = (geo, vs, col) => { const m = new THREE.LineSegments(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: R.time, uC: { value: R.cam.position }, uA: R.rainA, uG: R.gust, uV: R.windVec, uH: R.skyHor }, vertexShader: vs, fragmentShader: col })); m.frustumCulled = false; m.renderOrder = 5; R.scene.add(m); return m; };
  R.rain = mk(g, `attribute float e; uniform float uT; uniform vec3 uC; uniform vec2 uV; void main(){ vec3 b = vec3(36., 22., 36.); vec3 p = position * b; p.y -= uT * 24.; p.xz += uV * uT * 5.; p = mod(p - uC + b * .5, b) - b * .5 + uC; p.y += e * .7; p.xz -= uV * e * .15; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, 'uniform float uA; uniform vec3 uH; void main(){ gl_FragColor = vec4(mix(uH, vec3(1.), .45), uA * .42); }');
  const n2 = 60, seg = 7, p2 = [], e2 = []; for (let i = 0; i < n2; i++) { const a = [rng(), rng(), rng()]; for (let s = 0; s < seg; s++) { p2.push(...a, ...a); e2.push(s / seg, (s + 1) / seg); } }
  const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(p2, 3)); g2.setAttribute('e', new THREE.Float32BufferAttribute(e2, 1));
  R.streak = mk(g2, `attribute float e; varying float vE; uniform float uT; uniform vec3 uC; uniform vec2 uV; void main(){ vE = e; vec3 b = vec3(60., 16., 60.); vec3 p = position * b; float t = uT * 26. + e * 6.; p.xz += uV * t; p = mod(p - uC + b * .5 - vec3(uV.x, 0., uV.y) * e * 6., b) - b * .5 + uC + vec3(uV.x, 0., uV.y) * e * 6.; p.y += sin(e * 5. + position.x * 20. + uT * 2.) * .35; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, 'varying float vE; uniform float uG; void main(){ gl_FragColor = vec4(1., 1., .96, uG * .5 * sin(vE * 3.14159)); }');
}

// ---------- Công trình người chơi dựng ----------
function makeStructure(s) {
  const P = [], tre = 0xa9a552, tre2 = 0x86883d;
  if (s.type === 'bridge') {
    const dx = s.x2 - s.x1, dz = s.z2 - s.z1, L = Math.hypot(dx, dz), ry = Math.atan2(dx, dz), n = Math.ceil(L / .34), y = t => lerp(s.y1, s.y2, t) + Math.sin(t * Math.PI) * L * .035;
    const at = (t, off, up, g, c, rx = 0, rz = 0) => P.push([g, c, TRS(s.x1 + dx * t + Math.cos(ry) * off, y(t) + up, s.z1 + dz * t - Math.sin(ry) * off, rx, ry, rz, 1)]);
    for (let i = 0; i <= n; i++) at(i / n, 0, 0, box(1.9, .09, .27), i % 3 ? tre : tre2);
    const m = Math.ceil(L / 2.4); for (let i = 0; i <= m; i++) for (const o of [-1, 1]) { at(i / m, o, .1, cyl(.05, .06, 2, 6), tre2); if (i % 2 === 0) { const t = i / m, x = s.x1 + dx * t, z = s.z1 + dz * t, b = heightRaw(x, z), h = y(t) - b + .4; if (h > .6) P.push([cyl(.07, .09, h, 6), tre2, TRS(x + Math.cos(ry) * o * .9, b + h / 2 - .3, z - Math.sin(ry) * o * .9)]); } }
    for (let i = 0; i < m; i++) for (const o of [-1, 1]) for (const u of [.55, 1]) { const t = (i + .5) / m; P.push([cyl(.035, .035, L / m + .1, 5), tre, TRS(s.x1 + dx * t + Math.cos(ry) * o, y(t) + u, s.z1 + dz * t - Math.sin(ry) * o, 0, ry, 0).multiply(TRS(0, 0, 0, Math.PI / 2 - Math.atan((y((i + 1) / m) - y(i / m)) / (L / m)), 0, 0))]); }
    s.deck = y; s.len = L;
  } else if (s.type === 'rope') {
    const n = Math.max(2, Math.round(dist2(s.x1, s.z1, s.x2, s.z2) / 3.4)); let pv = null;
    for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(s.x1, s.x2, t), z = lerp(s.z1, s.z2, t), y = heightRaw(x, z); P.push([cyl(.06, .08, 1.5, 6), tre2, TRS(x, y + .6, z)], [box(.05, .5, .22), 0xd8352a, TRS(x + .06, y + 1.05, z)]); const c = new THREE.Vector3(x, y + 1.15, z); if (pv) { const d = c.clone().sub(pv), l = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); P.push([cyl(.035, .035, l, 5), 0xd9c48f, new THREE.Matrix4().compose(pv.clone().add(c).multiplyScalar(.5), q, new THREE.Vector3(1, 1, 1))]); } pv = c; }
  } else {
    const M = TRS(s.x1, heightRaw(s.x1, s.z1), s.z1, 0, s.ry || 0, 0), a = (g, c, m, c2) => P.push([g, c, M.clone().multiply(m), c2]);
    for (const x of [-1.7, 1.7]) for (const z of [-1.3, 1.3]) a(cyl(.07, .09, 2.8, 6), tre2, TRS(x, 1.2, z)); a(box(3.8, .12, 3), tre, TRS(0, .35, 0));
    const r = new THREE.ConeGeometry(3.2, 1.9, 4); a(r, 0x8a713f, TRS(0, 3.2, 0, 0, .785, 0, 1, 1, .85), 0xcfb273); a(box(1.5, .1, .8), 0xd8352a, TRS(-.8, .46, 0)); a(cyl(.25, .3, .3, 8), 0x3a3130, TRS(1, .55, .5)); a(ball(.16), 0xff8a3a, TRS(1, .72, .5));
  }
  const m = new THREE.Mesh(merge(P), MAT.prop); m.castShadow = m.receiveShadow = true; R.scene.add(m); s.mesh = m; return s;
}
