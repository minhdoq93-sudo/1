// Sinh địa hình. Không phụ thuộc three.js ở phần tính toán để chạy thử được bằng Node.
const SIZE = 960, HALF = 480, NG = 640, CELL = SIZE / NG, STRIDE = NG + 1;
const EDGE = 452;

// Sông: x, z, mực nước. Chảy từ hồ xuống bến.
const RIVER_PTS = [[385, -165, 38], [290, -100, 36.5], [200, -60, 34], [120, -5, 30], [60, 25, 27], [-20, 75, 22], [-38, 120, 18.5], [-5, 170, 15], [22, 220, 12], [5, 290, 8], [25, 350, 5.4], [30, 410, 4.2], [70, 500, 3]];
const LAKE = { x: 420, z: -240, r: 74, w: 38 };
const TRAILS = [
  [[-40, 380], [-110, 335], [-180, 305], [-235, 245], [-300, 190]],
  [[-300, 190], [-205, 172], [-120, 150], [-60, 128], [-20, 118], [40, 140], [130, 150], [230, 120]],
  [[230, 120], [265, 45], [245, -20], [285, -75], [305, -130], [330, -190]],
  [[330, -190], [240, -215], [140, -180], [40, -205], [-60, -190], [-140, -150], [-210, -170]],
  [[-210, -170], [-265, -90], [-245, 0], [-310, 95], [-300, 190]],
  [[40, -205], [95, -265], [5, -310], [60, -355], [20, -400]],
];

const T = {
  H: new Float32Array(STRIDE * STRIDE),       // cao độ
  nx: new Float32Array(STRIDE * STRIDE), ny: new Float32Array(STRIDE * STRIDE), nz: new Float32Array(STRIDE * STRIDE),
  trail: new Float32Array(STRIDE * STRIDE),   // đường mòn có sẵn 0..1
  wear: new Float32Array(STRIDE * STRIDE),    // vết chân người chơi 0..1
  paddy: new Float32Array(STRIDE * STRIDE),   // ruộng nước
  tea: new Float32Array(STRIDE * STRIDE),     // nương chè
  terr: new Float32Array(STRIDE * STRIDE),    // vùng bậc thang
  riverD: new Float32Array(STRIDE * STRIDE), riverI: new Int16Array(STRIDE * STRIDE),
  river: [], trails: [], karst: [],
};

function nearestOnPolyline(pts, x, z) {
  let bd = 1e9, bi = 0;
  for (let i = 0; i < pts.length; i++) { const dx = pts[i][0] - x, dz = pts[i][1] - z, d = dx * dx + dz * dz; if (d < bd) { bd = d; bi = i; } }
  return [Math.sqrt(bd), bi];
}

// Rải khoảng cách từ đường gấp khúc ra các nút lưới trong bán kính cho trước (nhanh hơn dò từng nút).
function splatDistance(pts, radius, D, I, F) {
  D.fill(999); I.fill(0);
  for (let n = 0; n < pts.length; n++) {   // khoảng cách tới từng đoạn thẳng, để mép đường không bị răng cưa
    const px = pts[n][0], pz = pts[n][1], q = pts[Math.min(pts.length - 1, n + 1)]; let dx = q[0] - px, dz = q[1] - pz, L2 = dx * dx + dz * dz; if (L2 > 400) { dx = dz = 0; L2 = 0; }
    const i0 = Math.max(0, Math.ceil((Math.min(px, px + dx) - radius + HALF) / CELL)), i1 = Math.min(NG, Math.floor((Math.max(px, px + dx) + radius + HALF) / CELL)), j0 = Math.max(0, Math.ceil((Math.min(pz, pz + dz) - radius + HALF) / CELL)), j1 = Math.min(NG, Math.floor((Math.max(pz, pz + dz) + radius + HALF) / CELL));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = i * CELL - HALF - px, z = j * CELL - HALF - pz, t = L2 ? clamp((x * dx + z * dz) / L2, 0, 1) : 0, ex = x - dx * t, ez = z - dz * t, d2 = ex * ex + ez * ez, k = j * STRIDE + i;
      if (d2 < D[k] * D[k]) { D[k] = Math.sqrt(d2); I[k] = t > .5 ? Math.min(pts.length - 1, n + 1) : n; if (F) F[k] = n + t; }
    }
  }
}

function naturalHeight(x, z) {
  const t = clamp((380 - z) / 780, 0, 1.1);
  let h = 8 + 150 * Math.pow(t, 1.6) * lerp(1, .35, smooth(40, 350, x));
  h += (fbm(x / 130 + 7, z / 130 + 3, 4, 5) - .5) * (30 + 34 * t);
  h += (ridge(x / 210 + 2, z / 210 + 9, 4, 11) - .4) * (8 + 58 * t);
  h += (fbm(x / 26, z / 26, 2, 23) - .5) * 5;
  const d = Math.hypot(x - 20, z + 400);               // chóp núi Đỉnh Trống
  h += 34 * Math.exp(-(d * d) / (2 * 80 * 80));
  const e = Math.max(Math.abs(x), Math.abs(z));        // vành núi ở rìa bản đồ
  h += 80 * smooth(425, 500, e) * (z > 380 && Math.abs(x - 45) < 90 ? .1 : 1);
  return h;
}

function generateTerrain() {
  const { H } = T, rng = makeRng(20261);
  let s = 0;
  T.river = curve(RIVER_PTS, 3).map((p, i, a) => {
    if (i) s += dist2(p[0], p[1], a[i - 1][0], a[i - 1][1]);
    return { x: p[0], z: p[1], w: p[2], s, 0: p[0], 1: p[1] };
  });
  T.river.forEach((p, i, a) => {
    const q = a[Math.min(a.length - 1, i + 1)], o = a[Math.max(0, i - 1)], l = Math.hypot(q.x - o.x, q.z - o.z) || 1;
    p.tx = (q.x - o.x) / l; p.tz = (q.z - o.z) / l;
    p.half = 8.5 + 2.5 * Math.sin(p.s * .021 + 1);
    p.depth = 1.55 + .95 * Math.sin(p.s * .045 + .4);  // chỗ sâu, chỗ cạn xen nhau
  });
  T.trails = TRAILS.map(t => curve(t, 4));
  const allTrail = T.trails.flat();

  // Núi đá vôi đứng lẻ
  for (let tries = 0; T.karst.length < 34 && tries < 1500; tries++) {
    const x = (rng() - .5) * 900, z = (rng() - .5) * 900, r = 15 + rng() * 17;
    if (VILLAGES.some(v => dist2(x, z, v.x, v.z) < 62 + r)) continue;
    if (nearestOnPolyline(T.river, x, z)[0] < 20 + r || nearestOnPolyline(allTrail, x, z)[0] < 12 + r) continue;
    if (dist2(x, z, LAKE.x, LAKE.z) < LAKE.r + r + 8) continue;
    if (T.karst.some(k => dist2(x, z, k.x, k.z) < (k.r + r) * .8)) continue;
    T.karst.push({ x, z, r, a: 26 + rng() * 48 });
  }

  splatDistance(T.river, 122, T.riverD, T.riverI);
  for (let j = 0; j < STRIDE; j++) for (let i = 0; i < STRIDE; i++) {
    const k = j * STRIDE + i, x = i * CELL - HALF, z = j * CELL - HALF;
    let h = naturalHeight(x, z);
    // bậc thang quanh Bản Mây, nương chè quanh Bản Chè
    for (const [v, r0, r1, step, kind] of [[VBY.may, 95, 165, 2.6, 'paddy'], [VBY.che, 70, 120, 2, 'tea']]) {
      const d = dist2(x, z, v.x, v.z), m = 1 - smooth(r0, r1, d);
      if (m > 0) {
        const g = lerp(h, v.h + (h - v.h) * .75, m), f = g / step, fl = Math.floor(f);
        h = lerp(h, step * (fl + smooth(.6, 1, f - fl)), m);
        T.terr[k] = Math.max(T.terr[k], m); T[kind][k] = m * (f - fl < .55 ? 1 : 0) * smooth(26, 32, d);
      }
    }
    for (const c of T.karst) {
      if (Math.abs(x - c.x) > c.r + 7 || Math.abs(z - c.z) > c.r + 7) continue;
      // cột đá vôi: chân loe, vách dựng có gân, đỉnh lởm chởm
      const an = Math.atan2(z - c.z, x - c.x), rib = (vnoise(an * 5.1 + c.x, c.z * .1, 31) - .5) * 5 + (vnoise(x / 7, z / 7, 77) - .5) * 6 + (vnoise(x / 2.4, z / 2.4, 13) - .5) * 1.9;
      const d = dist2(x, z, c.x, c.z) + rib, u = 1 - d / c.r;
      if (u > 0) h += c.a * (smooth(0, .5, u) * .84 + .16 * smooth(.35, 1, u) + .05 * (fbm(x / 6, z / 6, 3, 8) - .5) * smooth(.3, .6, u)) * (.85 + .3 * vnoise(x / 9, z / 9, 5));
    }
    // sông và thung lũng
    const rd = T.riverD[k], p = T.river[T.riverI[k]];
    if (rd < 120) h = lerp(Math.min(h, p.w + 1.4 + rd * .045), h, smooth(p.half + 6, 120, rd));
    if (rd < p.half + 7) {
      const bed = p.w - p.depth * (1 - Math.pow(clamp(rd / p.half, 0, 1), 2.4));
      h = rd < p.half ? bed : lerp(p.w + .02, h, smooth(p.half, p.half + 7, rd));
    }
    const ld = dist2(x, z, LAKE.x, LAKE.z);
    if (ld < LAKE.r + 45) h = ld < LAKE.r ? Math.min(h, LAKE.w - 4 * smooth(0, 26, LAKE.r - ld)) : lerp(LAKE.w + .1, h, smooth(LAKE.r, LAKE.r + 45, ld));
    for (const v of VILLAGES) {
      const d = dist2(x, z, v.x, v.z);
      if (d < 58) h = lerp(v.h, h, smooth(25, 58, d));
    }
    H[k] = h;
  }

  // Đường mòn: san nhẹ địa hình theo dọc tuyến, đứt đoạn ở những chỗ lở
  const segs = T.trails.map((tr, ti) => {
    let hs = tr.map(p => heightRaw(p[0], p[1]));
    for (let n = 0; n < 45; n++) hs = hs.map((h, i) => i && i < hs.length - 1 ? (hs[i - 1] + h * 2 + hs[i + 1]) / 4 : h);
    return tr.map((p, i) => {
      const slide = smooth(.6, .68, vnoise(i / 9, ti * 7.3, 91));
      return { 0: p[0], 1: p[1], h: hs[i], m: (1 - slide) };
    });
  }).flat();
  const H0 = H.slice(), tD = new Float32Array(STRIDE * STRIDE), tI = new Int16Array(STRIDE * STRIDE), tF = new Float32Array(STRIDE * STRIDE);
  splatDistance(segs, 18, tD, tI, tF);
  for (let j = 0; j < STRIDE; j++) for (let i = 0; i < STRIDE; i++) {
    const k = j * STRIDE + i, x = i * CELL - HALF, z = j * CELL - HALF;
    const d = tD[k];
    if (d > 16) continue;
    const n0 = tF[k] | 0, q0 = segs[n0], q1 = segs[Math.min(segs.length - 1, n0 + 1)], ft = tF[k] - n0, q = { h: lerp(q0.h, q1.h, ft), m: lerp(q0.m, q1.m, ft) }, r = T.river[T.riverI[k]], bank = smooth(r.half + 1, r.half + 12, T.riverD[k]);
    H[k] = lerp(H0[k], q.h, (1 - smooth(3.5, 16, d)) * q.m * bank);
    T.trail[k] = (1 - smooth(1.5, 5, d)) * (.25 + .75 * q.m) * smooth(r.half, r.half + 3, T.riverD[k]);
    if (T.trail[k] > .1) { T.paddy[k] = 0; T.tea[k] = 0; }
  }
  // Đắp lại bậc sau cùng, để mặt ruộng thật phẳng và giữ được nước
  for (const [v, step, kind] of [[VBY.may, 2.4, 'paddy'], [VBY.che, 2, 'tea']]) for (let j = 0; j < STRIDE; j++) for (let i = 0; i < STRIDE; i++) {
    const k = j * STRIDE + i, x = i * CELL - HALF, z = j * CELL - HALF, d = dist2(x, z, v.x, v.z); if (d > 170 || d < 30 || !T.terr[k]) continue;
    const m = smooth(.35, .8, T.terr[k]) * smooth(30, 40, d) * smooth(5, 10, tD[k]) * smooth(12, 24, T.riverD[k]), f = H[k] / step, fl = Math.floor(f), fr = f - fl; H[k] = lerp(H[k], step * (fl + smooth(.60, 1, fr)), m); T[kind][k] = m > .6 && T.trail[k] < .05 && fr < .58 ? 1 : 0;
  }
  computeNormals();
}

function computeNormals() {
  const { H } = T;
  for (let j = 0; j < STRIDE; j++) for (let i = 0; i < STRIDE; i++) {
    const k = j * STRIDE + i;
    const dx = (H[j * STRIDE + Math.min(NG, i + 1)] - H[j * STRIDE + Math.max(0, i - 1)]) / (2 * CELL);
    const dz = (H[Math.min(NG, j + 1) * STRIDE + i] - H[Math.max(0, j - 1) * STRIDE + i]) / (2 * CELL);
    const l = Math.hypot(dx, 1, dz);
    T.nx[k] = -dx / l; T.ny[k] = 1 / l; T.nz[k] = -dz / l;
  }
}

// Cao độ đúng theo tam giác của lưới, để chân nhân vật khớp với hình vẽ.
function heightRaw(x, z) {
  const gx = clamp((x + HALF) / CELL, 0, NG - .001), gz = clamp((z + HALF) / CELL, 0, NG - .001);
  const i = gx | 0, j = gz | 0, fx = gx - i, fz = gz - j, k = j * STRIDE + i, H = T.H;
  const a = H[k], b = H[k + 1], c = H[k + STRIDE], d = H[k + STRIDE + 1];
  return fx + fz < 1 ? a + fx * (b - a) + fz * (c - a) : d + (1 - fx) * (c - d) + (1 - fz) * (b - d);
}
function sampleGrid(arr, x, z) {
  const gx = clamp((x + HALF) / CELL, 0, NG - .001), gz = clamp((z + HALF) / CELL, 0, NG - .001);
  const i = gx | 0, j = gz | 0, fx = gx - i, fz = gz - j, k = j * STRIDE + i;
  return lerp(lerp(arr[k], arr[k + 1], fx), lerp(arr[k + STRIDE], arr[k + STRIDE + 1], fx), fz);
}
function normalAt(x, z, out) {
  out.x = sampleGrid(T.nx, x, z); out.y = sampleGrid(T.ny, x, z); out.z = sampleGrid(T.nz, x, z);
  const l = Math.hypot(out.x, out.y, out.z); out.x /= l; out.y /= l; out.z /= l;
  return out;
}
const slopeDeg = (x, z) => Math.acos(clamp(sampleGrid(T.ny, x, z), 0, 1)) * 57.2958;

// Nước tại (x,z): trả về {w: mực nước, fx, fz: hướng dòng, sp: tốc độ} hoặc null.
const _water = { w: 0, fx: 0, fz: 0, sp: 0 };
function waterAt(x, z) {
  if (dist2(x, z, LAKE.x, LAKE.z) < LAKE.r + 6) { _water.w = LAKE.w; _water.fx = _water.fz = _water.sp = 0; return _water; }
  const gi = clamp(Math.round((x + HALF) / CELL), 0, NG), gj = clamp(Math.round((z + HALF) / CELL), 0, NG), k = gj * STRIDE + gi;
  if (T.riverD[k] > 18) return null;
  let i = T.riverI[k], best = 1e9;
  for (let n = Math.max(0, i - 3), e = Math.min(T.river.length - 1, i + 3); n <= e; n++) { const d = dist2(x, z, T.river[n].x, T.river[n].z); if (d < best) { best = d; i = n; } }
  const p = T.river[i];
  if (best > p.half + 4) return null;
  _water.w = p.w; _water.fx = p.tx; _water.fz = p.tz; _water.sp = 1.6 * (1 - .6 * clamp(best / p.half, 0, 1));
  return _water;
}
