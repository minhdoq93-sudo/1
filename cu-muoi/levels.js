// Cú Muỗi: bộ dựng căn cứ và ba nhiệm vụ. Bắc = -z, đông = +x, đơn vị mét.
class Level {
  constructor(def) {
    this.def = def; this.boxes = []; this.m = new Mesher(); this.glow = new Mesher(); this.lamps = []; this.panels = []; this.uses = []; this.guards = [];
    this.cams = []; this.reeds = []; this.ladders = []; this.alarms = []; this.kits = []; this.beams = []; this.plan = [];
    def.build(this);
  }
  solid(x, y, z, w, h, d, o = {}) { const b = { x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + h, z0: z - d / 2, z1: z + d / 2, ...o }; this.boxes.push(b); return b; }
  box(x, z, w, d, h, c, y = 0) { this.m.box(x, y + h / 2, z, w, h, d, c); return this.solid(x, y, z, w, h, d); }
  deco(x, y, z, w, h, d, c, ry = 0) { this.m.box(x, y, z, w, h, d, c, 0, ry, 0); }
  draw(k, x, z, w, d, c) { this.plan.push({ k, x, z, w, d, c }); }

  // Nhà có cửa và cửa sổ thật: nhìn, bắn và đi xuyên qua được. op: [cạnh, vị trí lệch, 'd' cửa | 'w' cửa sổ]
  house(x, z, w, d, h, op, wc, rc, o = {}) {
    const T = .3; this.draw('house', x, z, w, d);
    for (const s of 'nsew') {
      const hor = s === 'n' || s === 's', L = hor ? w : d, fx = s === 'e' ? x + w / 2 - T / 2 : s === 'w' ? x - w / 2 + T / 2 : x, fz = s === 's' ? z + d / 2 - T / 2 : s === 'n' ? z - d / 2 + T / 2 : z;
      const seg = (a, b, y, hh) => { if (b - a < .02 || hh < .02) return; const c = (a + b) / 2; hor ? this.box(fx + c, fz, b - a, T, hh, wc, y) : this.box(fx, fz + c, T, b - a, hh, wc, y); };
      let at = -L / 2;
      for (const [, off, k] of op.filter(q => q[0] === s).sort((a, b) => a[1] - b[1])) {
        const W = k === 'd' ? 2 : 1.7, y0 = k === 'd' ? 0 : 1.05, y1 = k === 'd' ? 2.4 : 2.15, a = off - W / 2, b = off + W / 2;
        seg(at, a, 0, h); seg(a, b, 0, y0); seg(a, b, y1, h - y1); at = b;
        const fr = '#3a3f42', px = hor ? fx + off : fx, pz = hor ? fz : fz + off, E = T + .12; // khung
        for (const e of [-1, 1]) this.deco(px + (hor ? e * W / 2 : 0), (y0 + y1) / 2, pz + (hor ? 0 : e * W / 2), hor ? .1 : E, y1 - y0 + .1, hor ? E : .1, fr);
        this.deco(px, y1, pz, hor ? W + .2 : E, .1, hor ? E : W + .2, fr); if (k === 'w') this.deco(px, y0, pz, hor ? W + .3 : E + .12, .08, hor ? E + .12 : W + .3, fr);
        if (k === 'd') this.draw('door', px, pz, hor ? 2 : .6, hor ? .6 : 2);
      }
      seg(at, L / 2, 0, h);
    }
    this.deco(x, .012, z, w - .2, .03, d - .2, o.floor || '#6d675c');
    this.m.box(x, h + .14, z, w + .7, .28, d + .7, rc); this.solid(x, h, z, w + .7, .28, d + .7);
    this.m.box(x, h + .36, z, w + .3, .16, d + .3, rc);
    this.box(x + w * .28, z - d * .2, 1.1, .9, .7, '#8b8f8c', h + .28); this.deco(x - w * .3, h + 1, z + d * .2, .08, 1.6, .08, '#33383a');
    if (o.light !== 0) { this.deco(x, h - .06, z, 1.2, .07, .2, '#d8d2bd'); this.lamps.push({ x, y: h - .5, z, r: Math.max(w, d) * .72, c: o.light || [1.5, 1.15, .72], home: 1 }); }
  }
  fence(x0, z0, x1, z1) {
    const hor = z0 === z1, L = hor ? x1 - x0 : z1 - z0, n = Math.round(L / 3), s = L / n; this.draw('fence', (x0 + x1) / 2, (z0 + z1) / 2, hor ? L : .3, hor ? .3 : L);
    for (let i = 0; i <= n; i++) { const x = hor ? x0 + i * s : x0, z = hor ? z0 : z0 + i * s; this.m.add(cyl(6), x, 1.4, z, .11, 2.8, .11, '#6b7472'); }
    for (let i = 0; i < n; i++) {
      const x = hor ? x0 + (i + .5) * s : x0, z = hor ? z0 : z0 + (i + .5) * s, b = this.solid(x, 0, z, hor ? s : .12, 3.4, hor ? .12 : s, { thin: 1, panel: this.panels.length });
      this.panels.push({ x, z, s, hor, b });
      this.deco(x, 2.7, z, hor ? s : .05, .05, hor ? .05 : s, '#6b7472');
    }
  }
  crate(x, z, s = 1.2, c = '#9a7446', y = 0) {
    this.box(x, z, s, s, s, c, y); const e = '#6f5130';
    for (const a of [-1, 1]) for (const b of [-1, 1]) this.deco(x + a * s / 2, y + s / 2, z + b * s / 2, .1, s + .04, .1, e);
    for (const a of [-1, 1]) { this.deco(x, y + s - .05, z + a * s / 2, s, .1, .07, e); this.deco(x + a * s / 2, y + s - .05, z, .07, .1, s, e); }
  }
  container(x, z, c, ry = 0) {
    const w = ry ? 2.5 : 6.2, d = ry ? 6.2 : 2.5; this.draw('crate', x, z, w, d); this.box(x, z, w, d, 2.6, c);
    for (let i = -5; i <= 5; i++) for (const s of [-1, 1]) ry ? this.deco(x + s * 1.27, 1.3, z + i * .54, .08, 2.3, .2, c) : this.deco(x + i * .54, 1.3, z + s * 1.27, .2, 2.3, .08, c);
  }
  tower(x, z, H = 5.2, beam = 0) { // thang ở mặt nam
    this.draw('tower', x, z, 3.4, 3.4); const c = '#5f5648', w = 3.4;
    for (const a of [-1, 1]) for (const b of [-1, 1]) { this.box(x + a * 1.45, z + b * 1.45, .24, .24, H, c); this.deco(x + a * 1.45, H + 1.7, z + b * 1.45, .14, 3, .14, c); }
    for (const a of [-1, 1]) { this.m.box(x + a * 1.45, H / 2, z, .1, .1, 4.4, c, .95, 0, 0); this.m.box(x, H / 2, z + a * 1.45, 4.4, .1, .1, c, 0, 0, .95); }
    this.box(x, z, w, w, .2, '#7b6f5b', H); const y = H + .2;
    this.box(x, z - 1.62, w, .12, .95, '#7b6f5b', y); this.box(x - 1.62, z, .12, w, .95, '#7b6f5b', y); this.box(x + 1.62, z, .12, w, .95, '#7b6f5b', y);
    for (const a of [-1, 1]) this.box(x + a * 1.15, z + 1.62, 1.1, .12, .95, '#7b6f5b', y);
    this.m.add(cone(4), x, H + 3.7, z, 5.4, 1.2, 5.4, '#4c3f3a', 0, Math.PI / 4); this.solid(x, H + 3.2, z, 3.6, .9, 3.6);
    this.solid(x, 0, z + 1.75, .8, y, .08, { thin: 1 }); for (const a of [-1, 1]) this.deco(x + a * .38, (y + 1) / 2, z + 1.8, .07, y + 1, .07, '#33383a');
    for (let i = .3; i < y; i += .34) this.deco(x, i, z + 1.8, .74, .05, .05, '#33383a'); this.ladders.push({ x, z: z + 2.15, y1: y });
    if (beam) { this.deco(x, H + 2.9, z - 1.3, .5, .4, .5, '#33383a'); this.beams.push({ x, y: H + 2.8, z: z - 1.3, path: beam }); }
    return y;
  }
  lamp(x, z, r = 11, H = 4.6) {
    this.m.add(cyl(6), x, H / 2, z, .13, H, .13, '#3c4346'); this.solid(x, 0, z, .2, H, .2); this.deco(x, H, z + .35, .28, .12, .9, '#3c4346');
    this.glow.box(x, H - .09, z + .5, .22, .07, .5, '#ffe2a8'); this.lamps.push({ x, y: H - .4, z: z + .5, r, c: [2.1, 1.42, .72] });
  }
  truck(x, z, ry = 0, c = '#6f7a63') {
    const M = this.m, s = Math.sin(ry), k = Math.cos(ry), P = (a, y, b, w, h, d, cc) => M.box(x + a * k + b * s, y, z - a * s + b * k, w, h, d, cc, 0, ry, 0), W = Math.abs(s) > .5;
    P(0, .75, 0, 1.9, .25, 5.8, '#2d3234'); P(0, 1.55, -2, 2.1, 1.4, 1.6, c); P(0, 1.95, -2.35, 1.8, .55, 1, '#20303a'); P(0, 1.1, -3, 1.9, .6, .6, c); P(0, 1.9, .95, 2.2, 1.9, 3.7, '#8d8567');
    for (const a of [-1, 1]) { P(a * .6, 1.15, -3.32, .3, .2, .05, '#efe6c6'); for (const b of [-2.2, 1, 2.2]) M.add(cyl(12), x + a * .95 * k + b * s, .5, z - a * .95 * s + b * k, 1, .34, 1, '#1d2022', 0, ry, Math.PI / 2); }
    this.draw('crate', x, z, W ? 6.4 : 2.2, W ? 2.2 : 6.4); this.solid(x, 0, z, W ? 6.4 : 2.2, 2.8, W ? 2.2 : 6.4);
  }
  sacks(x, z, w, ry = 0) {
    this.solid(x, 0, z, ry ? .7 : w, 1.05, ry ? w : .7);
    for (let r = 0; r < 4; r++) for (let i = 0; i < Math.floor(w / .62) - (r % 2); i++) { const o = -w / 2 + .33 + i * .62 + (r % 2) * .31; this.m.add(ball(1), x + (ry ? 0 : o), .14 + r * .26, z + (ry ? o : 0), ry ? .62 : .68, .32, ry ? .68 : .62, '#a39672'); }
  }
  barrel(x, z, c = '#3f6f74') { this.m.add(cyl(12), x, .5, z, .66, 1, .66, c); for (const y of [.33, .67]) this.m.add(cyl(12), x, y, z, .7, .05, .7, c); this.solid(x, 0, z, .6, 1, .6); }
  tank(x, z, r, h, c) { // bồn dầu
    this.draw('tank', x, z, r * 2, r * 2); this.m.add(cyl(20), x, h / 2, z, r * 2, h, r * 2, c); this.m.add(cone(20), x, h + .4, z, r * 2, .8, r * 2, '#9ba39e');
    for (const y of [.3, h * .5, h - .2]) this.m.add(cyl(20), x, y, z, r * 2.05, .14, r * 2.05, '#737c79');
    this.solid(x, 0, z, r * 2, h, r * 1.2); this.solid(x, 0, z, r * 1.2, h, r * 2); this.solid(x, 0, z, r * 1.65, h, r * 1.65);
  }
  mound(x, z, r, h, c = '#dfe3dd') { this.draw('mound', x, z, r * 1.7, r * 1.7); this.m.add(cone(11), x, h / 2 - .1, z, r * 2, h, r * 2, c, 0, rnd(0, 3)); this.m.add(cone(8), x + r * .5, h * .25, z + r * .35, r * 1.2, h * .55, r * 1.2, c); for (const [k, q] of [[1.5, .28], [1.05, .55], [.5, .85]]) this.solid(x, 0, z, r * k, h * q, r * k); }
  pine(x, z, s = 1) { const y = landY(x, z); this.m.add(cyl(6, .6), x, y + 1.4 * s, z, .34 * s, 2.8 * s, .34 * s, '#4d3a2e'); for (const [a, b, c] of [[2.6, 3, 2.4], [4, 2.3, 2.2], [5.3, 1.5, 1.9]]) this.m.add(cone(7), x + rnd(-.1, .1), y + a * s, z, b * s, c * s, b * s, this.def.leaf || '#2f5148', rnd(-.05, .05), rnd(0, 3), 0, .14); if (Math.abs(x) < 55 && z > -53) this.solid(x, 0, z, .4, 5, .4); }
  rock(x, z, s = 1) { const y = landY(x, z); this.m.add(ball(1), x, y + .25 * s, z, 1.7 * s, 1.2 * s, 1.4 * s, this.def.sky.rock, rnd(0, 3), rnd(0, 3), 0); if (Math.abs(x) < 55 && z > -53) this.solid(x, 0, z, 1.25 * s, .8 * s, 1.1 * s); }
  reed(x, z, w, d) { this.reeds.push({ x, z, w, d }); this.draw('reed', x, z, w, d); }
  road(x, z, w, d) { this.draw('road', x, z, w, d); this.deco(x, .008, z, w, .016, d, this.def.road || '#6b6156'); }
  camera(x, y, z, yaw, sweep = .8) { this.cams.push({ x, y, z, yaw, sweep }); }
  alarm(x, z, ry) { this.alarms.push({ x, z }); const nx = Math.sin(ry), nz = Math.cos(ry); this.m.box(x, 1.5, z, .5, .7, .16, '#c8402f', 0, ry, 0); this.m.box(x + nx * .1, 1.5, z + nz * .1, .2, .2, .08, '#f0e9d8', 0, ry, 0); }
  cabinet(x, z, ry = 0, c = '#5d7f80') { this.m.box(x, .95, z, 1.1, 1.9, .6, c, 0, ry, 0); const s = Math.sin(ry), k = Math.cos(ry); this.m.box(x + s * .31, 1.1, z + k * .31, .9, 1.3, .03, '#38494b', 0, ry, 0); this.glow.box(x + s * .33, 1.5, z + k * .33, .1, .1, .03, '#ff7d5c', 0, ry, 0); this.solid(x, 0, z, Math.abs(s) > .5 ? .6 : 1.1, 1.9, Math.abs(s) > .5 ? 1.1 : .6); }
  desk(x, z, ry = 0) { const W = Math.abs(Math.sin(ry)) > .5; this.m.box(x, .76, z, 1.9, .08, .9, '#8a6a48', 0, ry, 0); this.m.box(x, .38, z, 1.7, .7, .1, '#6d5238', 0, ry, 0); this.solid(x, 0, z, W ? .9 : 1.9, .82, W ? 1.9 : .9); }
  bunk(x, z) { for (const y of [.45, 1.35]) { this.deco(x, y, z, .95, .16, 2, '#7d8a86'); this.deco(x, y + .12, z - .75, .7, .12, .4, '#d8d5c8'); } for (const a of [-1, 1]) for (const b of [-1, 1]) this.deco(x + a * .46, .9, z + b * .98, .07, 1.8, .07, '#33383a'); this.solid(x, 0, z, 1, 1.6, 2.05); }
  kit(x, z, y = 0) { this.kits.push({ x, y, z }); }
  guard(p, o = {}) { this.guards.push({ p, ...o }); }
  scenery(n) { let k = 0; while (k < n) { const x = rnd(-120, 120), z = rnd(-120, 36); if (Math.abs(x) < 50 && z > -49) continue; k++; Math.random() < .84 ? this.pine(x, z, rnd(.9, 1.7)) : this.rock(x, z, rnd(1, 3)); } }
}

const MISSIONS = [
  {
    name: 'Trạm Gió', when: 'Hoàng hôn', brief: 'Hội Than Chì vừa chiếm trạm khí tượng trên đảo Mù U. Lấy cuốn sổ mã trong nhà chỉ huy rồi rút ra bến xuồng trước khi trời tối hẳn.',
    tip: 'Lưới rào cắt được ở bất cứ đâu, nhưng cắt lâu và gây tiếng động nhỏ.',
    start: [-27, 39, .35], ambient: .36, leaf: '#39584a',
    sky: { top: '#2f5d74', mid: '#e79a80', low: '#ffd0a0', sun: [-.75, .13, -.6], sunCol: '#ff8a55', stars: .15, sea: '#1f5260', ground: '#7d7c56', ground2: '#5f6b4c', rock: '#776a63', sand: '#c9ab84', fog: '#dd9d85', near: 45, far: 260, hemi: ['#f3b79c', '#4d5a4e', .75], sunI: 1.5 },
    objectives: [
      { id: 'cam', text: 'Ngắt hộp điện camera', opt: 1, x: -25, z: 2.6, at: [-25, 1.2, 1.2], label: 'Ngắt điện camera', hold: 1.6 },
      { id: 'book', text: 'Lấy sổ mã trong nhà chỉ huy', x: 17, z: -24, at: [17, .95, -25.2], label: 'Lấy sổ mã', hold: 1 },
      { id: 'exit', text: 'Rút ra bến xuồng phía đông', exit: 1, x: 36, z: 40 }
    ],
    build(L) {
      L.fence(-36, -38, 36, -38); L.fence(-36, -38, -36, 24); L.fence(36, -38, 36, 24); L.fence(-36, 24, -4, 24); L.fence(4, 24, 36, 24);
      L.road(0, 12, 6, 58); L.road(8, -14, 22, 5); L.road(-14, -8, 28, 5);
      L.house(17, -23, 13, 10, 3.4, [['s', -3, 'd'], ['w', 1, 'd'], ['s', 3, 'w'], ['e', 0, 'w'], ['n', -3, 'w'], ['n', 3, 'w']], '#c9b79c', '#7f4a3f');
      L.desk(17, -25.2); L.m.box(17, .84, -25.2, .3, .07, .42, '#c8402f'); L.cabinet(22.6, -20.5, -Math.PI / 2); L.crate(12, -26.6, 1); L.kit(21.6, -26.8);
      L.house(-18, -23, 17, 8, 3.2, [['s', 4, 'd'], ['e', 0, 'd'], ['s', -4, 'w'], ['s', 0, 'w'], ['n', -4, 'w'], ['n', 4, 'w']], '#b8b59d', '#4d6266');
      for (const x of [-25, -22.6, -20.2]) L.bunk(x, -25.6); L.desk(-13, -25.8); L.kit(-15.5, -26.2);
      L.house(-25, 0, 8, 7, 3, [['e', 0, 'd'], ['n', 0, 'w'], ['w', 0, 'w']], '#a9b0a6', '#7f4a3f'); L.cabinet(-25, 1.2 - .4, 0); L.barrel(-22, -2.4); L.barrel(-28, 2.6, '#9a4b38');
      // tháp đo gió ở giữa sân
      L.box(0, -26, 5, 5, .5, '#8f948c'); L.m.add(cyl(8, .55), 0, 8, -26, 1.5, 15, 1.5, '#d9d3c3'); L.solid(0, .5, -26, 1.2, 14, 1.2); L.m.add(ball(1), 0, 15.6, -26, 1.2, 1.2, 1.8, '#c8402f'); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .3; L.m.box(Math.sin(a) * 3.1, 15.6 + Math.cos(a) * 3.1, -24.9, .5, 6, .1, '#eee7d6', 0, 0, -a); }
      const ty = L.tower(29, 17); L.tower(-30, -32);
      L.container(12, 2, '#a5533d'); L.container(12, 5, '#3f6f74'); L.container(22, -6, '#8a8257', 1); L.crate(8, 9); L.crate(9.4, 9.2, 1); L.crate(8.2, 9.1, .9, '#9a7446', 1.2);
      L.truck(-9, 13, 0); L.truck(-13.5, 14, .0, '#7d6a52'); L.sacks(-5.6, 20, 3); L.sacks(5.6, 20, 3); L.crate(-8, -12); L.crate(-6.7, -12.3, 1); L.barrel(-9.5, -11.4); L.sacks(4, -18, 3.2); L.crate(26, -14, 1.4); L.barrel(24.7, -13.8);
      L.lamp(4.5, 17); L.lamp(-5, -6); L.lamp(9.5, -15.5); L.lamp(-8, -27); L.lamp(27, 2); L.lamp(-20, 9);
      L.camera(23.2, 3.1, -17.7, Math.PI + .5); L.camera(-20.8, 2.8, -3.7, -1.2); L.alarm(13, -17.9, 0); L.alarm(-20.8, 2, Math.PI / 2);
      L.reed(-31, 30, 12, 7); L.reed(-14, 29, 9, 5); L.reed(17, 30, 14, 6); L.reed(-30, 14, 7, 9); L.reed(27, 8, 8, 5); L.reed(-33, -12, 4, 14); L.reed(33, -26, 4, 12); L.reed(44, 0, 9, 24); L.reed(-45, 0, 9, 30);
      for (const [x, z] of [[-12, 34], [-40, 20], [42, 22], [10, 36], [-44, -20], [45, -24], [-28, -6], [30, -8], [-3, 5]]) L.pine(x, z, rnd(1, 1.4)); for (const [x, z] of [[-20, 35], [24, 36], [40, 12], [-38, 34], [-6, 30]]) L.rock(x, z, rnd(1, 1.8));
      L.guard([[-1, 20], [1, 4], [-2, -10], [2, 4]]); L.guard([[7, 21.5], [24, 21], [31, 10], [24, 12]]); L.guard([[-9.5, 20], [-26, 20], [-32, 8], [-18, 6]]); L.guard([[29, 17]], { y: ty, tower: 1, yaw: Math.PI });
      L.guard([[8, -15], [26, -15.5], [28, -30], [8, -31]]); L.guard([[19, -22], [13, -22]]); L.guard([[-10, -16], [-29, -16], [-29, -30], [-8, -30]]); L.guard([[-14, -10], [6, -10], [17, 0], [2, -2]]);
      boatAt(L, 36, 43.4); L.scenery(110);
    }
  },
  {
    name: 'Kho Muối', when: 'Nửa đêm', brief: 'Nhiên liệu của cả nhóm nằm trong đồng muối cũ. Cắt máy phát để tắt đèn, gài mìn hẹn giờ vào hai bồn dầu rồi thoát lên bờ bắc.',
    tip: 'Máy phát ngừng thì đèn pha, đèn sân và camera đều tắt. Bóng tối là bạn.',
    start: [-46, 37, -.5], ambient: .13, leaf: '#1f4246', road: '#4b5558',
    sky: { top: '#071a2b', mid: '#143a50', low: '#3f7480', sun: [.55, .42, -.7], sunCol: '#b8dcd8', stars: 1, sunSize: .9991, sea: '#0c2b3a', ground: '#4c5f62', ground2: '#3a4c50', rock: '#46565c', sand: '#84928c', fog: '#22495a', near: 25, far: 210, hemi: ['#4f8296', '#1d2f36', .62], sunI: .62 },
    objectives: [
      { id: 'gen', text: 'Phá máy phát điện', x: 2, z: -1.4, at: [2, 1.2, -2.45], label: 'Cắt máy phát', hold: 2.4 },
      { id: 'b1', text: 'Gài mìn bồn dầu phía đông', x: 28, z: -16, at: [28, 1, -17.2], label: 'Gài mìn', hold: 2.2 },
      { id: 'b2', text: 'Gài mìn bồn dầu phía tây', x: -27, z: -19, at: [-27, 1, -20.2], label: 'Gài mìn', hold: 2.2 },
      { id: 'exit', text: 'Thoát qua cổng bắc lên đường mòn', exit: 1, x: 0, z: -48 }
    ],
    build(L) {
      L.fence(-42, -40, -4, -40); L.fence(4, -40, 42, -40); L.fence(-42, -40, -42, 28); L.fence(42, -40, 42, 28); L.fence(-42, 28, -4, 28); L.fence(4, 28, 42, 28);
      L.road(0, 18, 6, 34); L.road(0, -28, 6, 42); L.road(0, 8, 70, 5);
      L.house(2, -4, 11, 9, 3.4, [['s', 0, 'd'], ['n', 2, 'd'], ['e', 0, 'w'], ['w', 0, 'w']], '#7f9190', '#3c4f55'); L.m.box(2, .9, -3.2, 3.6, 1.5, 1.5, '#a5533d'); L.solid(2, 0, -3.2, 3.6, 1.7, 1.5); L.m.add(cyl(12), 1, 1.75, -3.2, .5, .5, .5, '#33383a'); L.m.add(cyl(12), 3, 1.1, -2.42, .8, .1, .8, '#33383a', Math.PI / 2); L.glow.box(2, 1.2, -2.42, .3, .14, .04, '#ff7d5c'); L.kit(-2.4, -7.4);
      L.house(26, 17, 18, 10, 4.4, [['w', 0, 'd'], ['n', 4, 'd'], ['s', -5, 'w'], ['s', 0, 'w'], ['s', 5, 'w'], ['n', -4, 'w']], '#9aa59f', '#7f4a3f'); for (const [x, z] of [[22, 20], [23.4, 20.1], [28, 20.2], [31, 19], [31, 14.2]]) L.crate(x, z, 1.3); L.kit(33.6, 20.6);
      L.house(-27, 17, 14, 9, 3.4, [['e', 0, 'd'], ['n', -3, 'd'], ['n', 3, 'w'], ['s', 0, 'w']], '#8d9c98', '#4d6266'); for (const x of [-32.6, -30.4, -28.2]) L.bunk(x, 20); L.desk(-23, 20); L.kit(-24.6, 20.4);
      L.tank(28, -20, 2.8, 5, '#c3c9bd'); L.tank(-27, -23, 2.8, 5, '#c3c9bd'); L.m.box(28, .35, -10, .3, .3, 14, '#6d7a78'); L.barrel(32, -17); L.barrel(32.8, -18, '#9a4b38'); L.barrel(-31, -20); L.sacks(24, -14, 3); L.sacks(-22, -17, 3, 1);
      for (const [x, z, r, h] of [[-15, -6, 4.2, 4.4], [-24, -5, 3.4, 3.4], [-34, -9, 4, 4], [17, -6, 4, 4], [15, -31, 4.4, 4.6], [-14, -30, 4, 4], [35, -4, 3.2, 3.2], [-8, -18, 3, 3], [10, -16, 2.8, 2.8]]) L.mound(x, z, r, h);
      const a = L.tower(37, -34, 5.2, [[26, -30], [20, -10], [32, -10]]), b = L.tower(-37, 23, 5.2, [[-20, 11], [-10, 20], [-34, 8]]);
      L.container(-12, 14, '#3f6f74', 1); L.container(12, 18, '#a5533d', 1); L.truck(9, -26, 0); L.truck(-9, 21, Math.PI); L.sacks(-6, 24.5, 3); L.sacks(6, 24.5, 3); L.crate(13, 1); L.crate(14.3, 1.4, 1); L.crate(-17, 3); L.crate(-20, -36); L.crate(22, -35);
      L.lamp(5, 13); L.lamp(-16, 9); L.lamp(17, 10); L.lamp(22, -23); L.lamp(-21, -26); L.lamp(-5, -11); L.lamp(4.5, -36); L.lamp(-33, 3);
      L.camera(7.6, 3.1, .7, -2.4); L.camera(-20, 3.1, 21.6, -1.2); L.alarm(-2, .7, 0); L.alarm(16.8, 14, -Math.PI / 2); L.alarm(-19.8, 14.6, Math.PI / 2);
      L.reed(-44, 34, 9, 5); L.reed(-22, 33, 14, 5); L.reed(20, 33, 16, 5); L.reed(-38, -20, 6, 16); L.reed(38, -20, 6, 13); L.reed(-14, -13, 6, 4); L.reed(21, -1, 7, 4); L.reed(-50, -5, 9, 40); L.reed(50, -5, 9, 40); L.reed(-20, -37, 14, 4); L.reed(30, 6, 9, 3);
      for (const [x, z] of [[-30, 36], [12, 36], [-47, 14], [47, 18], [-46, -34], [46, -30], [14, -46], [-16, -46]]) L.pine(x, z, rnd(1, 1.4)); for (const [x, z] of [[-10, 35], [30, 37], [-48, 24], [8, -45]]) L.rock(x, z, rnd(1, 1.9));
      L.guard([[-2, 24], [0, 10], [-9, 4], [7, 9]]); L.guard([[37, -34]], { y: a, tower: 1, yaw: .9 + Math.PI / 2 }); L.guard([[-37, 23]], { y: b, tower: 1, yaw: -Math.PI / 2 }); L.guard([[-5, 5], [-5, -10], [9, -11], [10, 4]]); L.guard([[24, -10], [34, -12], [34, -26], [22, -27]]); L.guard([[-20, -12], [-33, -15], [-33, -29], [-19, -30]]);
      L.guard([[14, 12], [36, 9], [38, 24], [14, 24]]); L.guard([[-18, 22], [-18, 11], [-37, 7], [-30, 11]]); L.guard([[2, -36], [0, -20], [5, -14], [-3, -30]]); L.guard([[21, 16], [31, 16.5]]); L.guard([[-38, -2], [-28, 1], [-9, -1], [-30, 2]]);
      L.scenery(120);
    }
  },
  {
    name: 'Đài Sương', when: 'Rạng sáng', brief: 'Chỉ huy Rạng sắp phát lệnh tấn công từ đài phát trong hẻm núi. Lấy thẻ khóa của hắn, vào hầm phát sóng, xóa lệnh rồi cướp xe tải thoát qua cổng nam.',
    tip: 'Rạng mặc áo khoác đỏ gạch. Hạ hắn êm thì chưa ai biết. Xóa lệnh xong, còi sẽ hú: hãy chuẩn bị đường lui trước.',
    start: [50, 42, .75], ambient: .27, leaf: '#4a6460', road: '#77736b',
    sky: { top: '#8fa7ac', mid: '#c9cbbf', low: '#eadcc4', sun: [.8, .2, .3], sunCol: '#ffd9a0', stars: 0, sea: '#5f7f83', ground: '#77806c', ground2: '#66705f', rock: '#7c7b75', sand: '#b7ab94', fog: '#c6c8bd', near: 8, far: 95, hemi: ['#dcdccd', '#6b7268', .95], sunI: .7 },
    objectives: [
      { id: 'key', text: 'Lấy thẻ khóa từ chỉ huy Rạng', officer: 1 },
      { id: 'door', text: 'Mở cửa hầm phát sóng', x: -3, z: -20.4, at: [-3, 1.4, -22], label: 'Quẹt thẻ khóa', hold: .8, need: 'key' },
      { id: 'wipe', text: 'Xóa lệnh ở bàn điều khiển', x: -3, z: -30, at: [-3, 1, -31.4], label: 'Xóa lệnh', hold: 3, need: 'door' },
      { id: 'exit', text: 'Cướp xe tải ở cổng nam', exit: 1, x: 6, z: 19 }
    ],
    build(L) {
      L.fence(-38, -40, 38, -40); L.fence(-38, -40, -38, 26); L.fence(38, -40, 38, 26); L.fence(-38, 26, 0, 26); L.fence(9, 26, 38, 26);
      L.road(4.5, 22, 7, 42); L.road(-3, -8, 34, 6); L.road(-3, -15, 5, 13);
      // hầm phát sóng
      const c = '#8f938a'; L.house(-3, -28, 16, 12, 3.6, [['s', 0, 'd'], ['w', -2, 'w'], ['e', -2, 'w']], c, '#5a625e'); const g = L.box(-3, -22.15, 2, .22, 2.4, '#a5533d'); L.m.p.length -= 108; L.m.n.length -= 108; L.m.c.length -= 108; L.gate = g;
      L.desk(-3, -31.4); L.m.box(-3, 1.15, -31.65, 1.5, .7, .12, '#2b3335'); L.glow.box(-3, 1.17, -31.58, 1.3, .54, .03, '#9fe0cf'); for (const x of [-9, -7.6, 1.6, 3]) L.cabinet(x, -33.2); L.kit(3.6, -24); L.crate(-9, -24.2, 1.1);
      for (const [x, z] of [[-14, -33], [10, -34], [-19, -21]]) { L.box(x, z, 2.4, 2.4, .6, c); for (let i = 0; i < 9; i++) { const w = 1.5 - i * .14; for (const a of [-1, 1]) for (const b of [-1, 1]) L.deco(x + a * w / 2, 1.7 + i * 2.2, z + b * w / 2, .1, 2.3, .1, i % 2 ? '#c8402f' : '#e4ddcd'); L.deco(x, .8 + i * 2.2, z, w, .08, w, '#6b7472'); } L.solid(x, .6, z, 1.6, 18, 1.6); L.m.add(cone(12), x + .9, 12, z + .4, 2.2, .8, 2.2, '#e4ddcd', Math.PI / 2, .8); }
      L.house(24, -20, 15, 11, 3.4, [['w', 1, 'd'], ['s', 3, 'd'], ['n', -3, 'w'], ['n', 3, 'w'], ['e', 0, 'w'], ['s', -3, 'w']], '#bdb29a', '#7f4a3f'); L.desk(26, -23.4); L.bunk(30, -23.6); L.box(24, -18, .3, 4.4, 3.4, '#bdb29a'); L.kit(29.6, -17);
      L.house(-26, 6, 16, 9, 3.2, [['e', 0, 'd'], ['n', -3, 'd'], ['n', 3, 'w'], ['s', -4, 'w'], ['s', 3, 'w']], '#a9b0a6', '#4d6266'); for (const x of [-32.4, -30, -27.6, -25.2]) L.bunk(x, 9); L.kit(-20, 9.4); L.desk(-22, 3.2);
      L.house(24, 8, 12, 9, 3.6, [['w', 0, 'd'], ['n', 0, 'd'], ['e', 0, 'w']], '#9da498', '#5a625e'); for (const [x, z] of [[21, 11], [22.4, 11], [27, 11], [28.4, 10.8], [28, 5]]) L.crate(x, z, 1.25); L.barrel(28.8, 7); L.kit(25, 11.4);
      const a = L.tower(-33, -34), b = L.tower(33, 21), d = L.tower(-10, 21);
      L.truck(4.4, 14, Math.PI, '#a5533d'); L.container(-6, 6, '#3f6f74'); L.container(-6, -1, '#8a8257', 1); L.container(13, -4, '#a5533d'); L.container(13, -31, '#3f6f74', 1); L.crate(-13, -13); L.crate(-14.4, -13.2, 1); L.crate(8, 2); L.crate(9.3, 2, 1); L.sacks(-1, 22.5, 3.2); L.sacks(10, 22.5, 3); L.sacks(-8, -18, 3.2); L.sacks(3, -18, 3.2); L.crate(-24, -9, 1.4); L.barrel(-22.8, -9); L.barrel(16, 15); L.barrel(16.8, 15.7, '#9a4b38'); L.crate(-30, -18, 1.3);
      L.lamp(9.6, 20); L.lamp(-8, -10.6); L.lamp(5, -14); L.lamp(14.6, -14); L.lamp(-16, 1); L.lamp(15.8, 3); L.lamp(-22, -30);
      L.camera(1, 3.3, -21.7, Math.PI); L.camera(16.3, 3.1, -14.6, 2.2); L.camera(-17.8, 2.9, 1.3, -.8); L.alarm(-6.6, -21.8, 0); L.alarm(16.3, -23, -Math.PI / 2); L.alarm(17.8, 5, -Math.PI / 2);
      L.reed(43, 30, 9, 12); L.reed(20, 31, 18, 6); L.reed(-20, 31, 20, 6); L.reed(34, -4, 6, 12); L.reed(-34, -8, 6, 12); L.reed(-33, 19, 7, 9); L.reed(30, -33, 9, 6); L.reed(-26, -26, 5, 5); L.reed(46, -10, 10, 34); L.reed(-46, -10, 10, 34); L.reed(16, 19, 6, 4);
      for (const [x, z] of [[36, 33], [-10, 34], [46, 14], [-44, 22], [-44, -30], [44, -34], [33, 3], [-14, 14], [-34, -24], [18, 34]]) L.pine(x, z, rnd(1.1, 1.7)); for (const [x, z] of [[28, 36], [-30, 36], [42, 20], [0, 33], [-20, -15], [34, -12]]) L.rock(x, z, rnd(1.1, 2));
      L.guard([[22, -17], [20, -12], [8, -9], [-3, -12], [8, -9], [20, -12]], { officer: 1 }); L.guard([[-33, -34]], { y: a, tower: 1, yaw: -2.3 }); L.guard([[33, 21]], { y: b, tower: 1, yaw: -2.6 }); L.guard([[-10, 21]], { y: d, tower: 1, yaw: Math.PI });
      L.guard([[2, 23], [8, 16], [9, 6], [1, 9]]); L.guard([[-6, -19.6], [0.5, -19.6]]); L.guard([[-20, -10], [-30, -12], [-27, -32], [-15, -26]]); L.guard([[14, -11], [33, -11], [34, -28], [17, -29]]); L.guard([[-15, 12], [-15, -4], [-35, -3], [-35, 14]]); L.guard([[14, 6], [16, 16], [33, 15], [32, 1]]);
      L.guard([[-22, 6], [-30, 5]]); L.guard([[6, -36], [-22, -37], [-8, -36]]); L.guard([[2, -1], [12, 0], [2, -7], [-11, -6]]);
      L.scenery(130);
    }
  }
];
function boatAt(L, x, z) { const M = L.m; M.box(x, -.12, z, 1.7, .35, 4, '#c8402f'); M.add(cone(4), x, -.12, z - 2.6, 1.7, 1.5, .5, '#c8402f', -Math.PI / 2, 0, 0); for (const a of [-1, 1]) M.box(x + a * .85, .15, z, .16, .35, 4.1, '#eee7d6'); M.box(x, .12, z + .4, 1.5, .08, .4, '#8a6a48'); M.box(x, .3, z + 2.05, .45, .8, .4, '#2d3234'); }
