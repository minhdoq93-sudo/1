// Cú Muỗi: phần nền (hình khối, vật liệu, bầu trời, âm thanh, tìm đường)
const V3 = THREE.Vector3, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => v < a ? a : v > b ? b : v,
  lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2,
  wrap = a => { a = (a + Math.PI) % TAU; return (a < 0 ? a + TAU : a) - Math.PI; },
  lin = c => new THREE.Color(c).convertSRGBToLinear();
function hash2(x, z) { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }
function noise2(x, z) {
  const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return lerp(lerp(hash2(i, j), hash2(i + 1, j), u), lerp(hash2(i, j + 1), hash2(i + 1, j + 1), u), v);
}

// ---------- Gộp hình khối: cả căn cứ chỉ tốn vài lượt vẽ ----------
const UNIT = { box: new THREE.BoxGeometry(1, 1, 1).toNonIndexed() };
function shape(key, make) {
  if (!UNIT[key]) { let g = make(); if (g.index) g = g.toNonIndexed(); g.computeVertexNormals(); UNIT[key] = g; }
  return UNIT[key];
}
const cyl = (n = 10, top = 1) => shape('c' + n + '_' + top, () => new THREE.CylinderGeometry(top / 2, .5, 1, n));
const cone = (n = 7) => shape('k' + n, () => new THREE.ConeGeometry(.5, 1, n));
const ball = (n = 1) => shape('s' + n, () => new THREE.IcosahedronGeometry(.5, n));
class Mesher {
  constructor() { this.p = []; this.n = []; this.c = []; }
  add(geo, x, y, z, sx, sy, sz, color, rx = 0, ry = 0, rz = 0, jit = .05) {
    const m = new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new V3(sx, sy, sz)),
      nm = new THREE.Matrix3().getNormalMatrix(m), c = lin(color).multiplyScalar(1 + rnd(-jit, jit)),
      P = geo.attributes.position, N = geo.attributes.normal, v = new V3();
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m); this.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z);
      this.c.push(c.r, c.g, c.b);
    }
    return this;
  }
  box(x, y, z, w, h, d, color, rx, ry, rz) { return this.add(UNIT.box, x, y, z, w, h, d, color, rx, ry, rz); }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    return g;
  }
}

// ---------- Vật liệu: thêm đèn vàng tính theo từng điểm ảnh và vết bẩn ----------
const NL = 12, lampU = {
  uL: { value: Array.from({ length: NL }, () => new THREE.Vector4(0, -99, 0, 1)) },
  uLC: { value: Array.from({ length: NL }, () => new V3()) }, uT: { value: 0 }
};
function lit(opts, grain = 0) {
  const m = new THREE.MeshLambertMaterial(opts);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, lampU);
    s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 qW = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
      qW = instanceMatrix * qW;
      #endif
      vW = (modelMatrix * qW).xyz;`);
    s.fragmentShader = `varying vec3 vW; uniform vec4 uL[${NL}]; uniform vec3 uLC[${NL}];
      float h3(vec3 p){ p = fract(p*.3183+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float n3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
        return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
      ` + s.fragmentShader.replace('#include <envmap_fragment>', `
      vec3 nW = normalize(cross(dFdx(vW), dFdy(vW)));
      ${grain ? `float g = n3(vW*1.1)*.5 + n3(vW*6.)*.3 + n3(vW*23.)*.2;
      float k = 1. + (g-.5)*${grain.toFixed(2)};
      ${grain < 1 ? 'k *= mix(.72, 1., smoothstep(0., 1.1, vW.y + g*.5)); if (abs(nW.y) < .3) k *= 1. - .16*smoothstep(.47,.5,abs(fract(vW.y/1.1)-.5));' : ''}
      outgoingLight *= k;` : 'float k = 1.;'}
      for (int i = 0; i < ${NL}; i++) {
        vec3 d = uL[i].xyz - vW; float a = max(0., 1. - dot(d,d)/(uL[i].w*uL[i].w));
        outgoingLight += diffuseColor.rgb * k * uLC[i] * a*a * (.22 + .78*max(0., dot(nW, normalize(d))));
      }`);
  };
  m.customProgramCacheKey = () => 'lit' + grain;
  return m;
}

// ---------- Trời, núi, biển ----------
function makeSky(o) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { a: { value: lin(o.top) }, b: { value: lin(o.mid) }, c: { value: lin(o.low) }, s: { value: new V3(...o.sun).normalize() }, sc: { value: lin(o.sunCol) }, st: { value: o.stars || 0 }, sz: { value: o.sunSize || .9994 }, uT: lampU.uT },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 a,b,c,s,sc; uniform float st,sz,uT;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec3 v = normalize(d); float y = max(v.y, 0.);
        vec3 k = mix(c, b, smoothstep(0., .2, y)); k = mix(k, a, smoothstep(.14, .75, y));
        float q = max(dot(v, s), 0.); k += sc*(pow(q, 7.)*.28 + pow(q, 90.)*.5 + smoothstep(sz, sz+.0002, q)*2.);
        vec2 p = v.xz/(y+.16)*1.5 + uT*.006; float f = n(p*vec2(1.,2.6))*.55 + n(p*vec2(2.2,5.))*.3 + n(p*vec2(5.,11.))*.15;
        float cl = smoothstep(.52, .8, f)*smoothstep(.02, .2, y); k = mix(k, mix(b, c+sc*.25, .6), cl*.6);
        vec2 g = floor(v.xz/(y+.35)*150.); float r = h(g); k += st*step(.9965, r)*(1.-cl)*smoothstep(.06,.3,y)*(.4+.6*h(g+3.));
        gl_FragColor = vec4(k, 1.);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }`
  });
  const s = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 20), m); s.frustumCulled = false; s.renderOrder = -1; return s;
}
function landY(x, z) { // phẳng trong khu chơi, thành đồi ở ba phía, dốc xuống biển ở phía nam
  if (z > 41) return -(z - 41) * .16;
  const d = Math.max(Math.abs(x) - 56, -z - 54, 0);
  return d <= 0 ? 0 : (1 - Math.exp(-d / 26)) * (10 + 46 * noise2(x * .022 + 7, z * .022 + 3)) * clamp((60 - z) / 50, 0, 1);
}
function makeLand(o) {
  let g = new THREE.PlaneGeometry(420, 420, 130, 130); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, landY(p.getX(i), p.getZ(i)));
  g = g.toNonIndexed(); g.computeVertexNormals();
  const q = g.attributes.position, n = g.attributes.normal, col = [], A = lin(o.ground), B = lin(o.ground2), R = lin(o.rock), S = lin(o.sand), c = new THREE.Color();
  for (let i = 0; i < q.count; i++) {
    const x = q.getX(i), z = q.getZ(i);
    c.copy(A).lerp(B, clamp(noise2(x * .09, z * .09) * 1.5 - .3, 0, 1));
    c.lerp(R, clamp((.93 - n.getY(i)) * 5, 0, 1)); c.lerp(S, clamp((z - 33) / 8, 0, 1));
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, lit({ vertexColors: true }, 1.1)); m.receiveShadow = true; return m;
}
function makeSea(o) {
  const m = new THREE.ShaderMaterial({
    uniforms: { a: { value: lin(o.sea) }, b: { value: lin(o.low) }, sc: { value: lin(o.sunCol) }, s: { value: new V3(...o.sun).normalize() }, uT: lampU.uT },
    vertexShader: 'varying vec3 w; void main(){ vec4 q = modelMatrix*vec4(position,1.); w = q.xyz; gl_Position = projectionMatrix*viewMatrix*q; }',
    fragmentShader: `varying vec3 w; uniform vec3 a,b,sc,s; uniform float uT;
      void main(){ vec3 v = normalize(w - cameraPosition); float t = uT;
        vec3 n = normalize(vec3(sin(w.x*.7+t)*.05+sin(w.x*2.3-w.z*1.1+t*1.7)*.04, 1., sin(w.z*.9+t*1.3)*.06+sin(w.z*2.9+w.x*.8-t*2.)*.05));
        float f = pow(1.-max(dot(-v,n),0.), 3.); vec3 k = mix(a, b, f*.85);
        k += sc*pow(max(dot(reflect(v,n),s),0.), 60.)*1.4; k = mix(k, b, smoothstep(90., 300., length(w-cameraPosition)));
        k += .22*smoothstep(1.3, 0., abs(w.z - 45.2 - sin(t*.6+w.x*.12)*.8))*b;
        gl_FragColor = vec4(k,1.);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }`
  });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(900, 400), m); s.rotation.x = -Math.PI / 2; s.position.set(0, -.55, 243); return s;
}
function wireTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.strokeStyle = '#a9b3ad'; g.lineWidth = 3;
  for (let i = -128; i <= 128; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 128); g.moveTo(i + 128, 0); g.lineTo(i, 128); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2.6); t.anisotropy = 4; return t;
}

// ---------- Va chạm với hộp ----------
function rayBoxes(boxes, o, d, max, skipThin = true) { // khoảng cách tới hộp gần nhất
  let best = max;
  for (const b of boxes) {
    if (b.off || (skipThin && b.thin)) continue;
    let t0 = 0, t1 = best, ok = true;
    for (const [oo, dd, lo, hi] of [[o.x, d.x, b.x0, b.x1], [o.y, d.y, b.y0, b.y1], [o.z, d.z, b.z0, b.z1]]) {
      if (Math.abs(dd) < 1e-7) { if (oo < lo || oo > hi) { ok = false; break; } continue; }
      let a = (lo - oo) / dd, c = (hi - oo) / dd; if (a > c) [a, c] = [c, a];
      if (a > t0) t0 = a; if (c < t1) t1 = c; if (t0 > t1) { ok = false; break; }
    }
    if (ok && t0 < best) best = t0;
  }
  return best;
}
const _d = new V3();
function clearLine(boxes, a, b) { _d.subVectors(b, a); const l = _d.length(); if (l < .01) return true; _d.multiplyScalar(1 / l); return rayBoxes(boxes, a, _d, l) >= l - .01; }

// ---------- Tìm đường A* trên lưới 1 m ----------
class Nav {
  constructor(boxes) { this.R = 60; this.W = 120; this.boxes = boxes; this.build(); }
  build() {
    const { W, R } = this; this.g = new Uint8Array(W * W);
    for (const b of this.boxes) {
      if (b.off || b.y0 > 1.6 || b.y1 < .5) continue;
      for (let i = Math.max(0, Math.ceil(b.x0 - .49 + R - .5)); i <= Math.min(W - 1, Math.floor(b.x1 + .49 + R - .5)); i++)
        for (let j = Math.max(0, Math.ceil(b.z0 - .49 + R - .5)); j <= Math.min(W - 1, Math.floor(b.z1 + .49 + R - .5)); j++) this.g[j * W + i] = 1;
    }
  }
  cell(x, z) { return [clamp(Math.floor(x + this.R), 0, this.W - 1), clamp(Math.floor(z + this.R), 0, this.W - 1)]; }
  free(x, z) { const [i, j] = this.cell(x, z); return !this.g[j * this.W + i]; }
  near(x, z) {
    const [a, b] = this.cell(x, z), W = this.W;
    for (let r = 0; r < 9; r++) {
      let best = -1, bd = 1e9;
      for (let i = a - r; i <= a + r; i++) for (let j = b - r; j <= b + r; j++) {
        if (Math.max(Math.abs(i - a), Math.abs(j - b)) !== r || i < 0 || j < 0 || i >= W || j >= W || this.g[j * W + i]) continue;
        const d = (i - a) ** 2 + (j - b) ** 2; if (d < bd) { bd = d; best = j * W + i; }
      }
      if (best >= 0) return best;
    }
    return -1;
  }
  line(x0, z0, x1, z1) {
    const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) * 3);
    for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), z = lerp(z0, z1, i / n); for (const a of [-.24, .24]) if (!this.free(x + a, z + a) || !this.free(x + a, z - a)) return false; }
    return true;
  }
  path(x0, z0, x1, z1) {
    const W = this.W, s = this.near(x0, z0), e = this.near(x1, z1); if (s < 0 || e < 0) return null;
    const G = new Float32Array(W * W).fill(1e9), from = new Int32Array(W * W).fill(-1), done = new Uint8Array(W * W), heap = [], ex = e % W, ey = (e / W) | 0;
    const push = (f, i) => { let k = heap.push([f, i]) - 1; while (k) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
    const pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let k = 0; for (;;) { let c = 2 * k + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[k][0] <= heap[c][0]) break; [heap[c], heap[k]] = [heap[k], heap[c]]; k = c; } } return r[1]; };
    G[s] = 0; push(0, s);
    while (heap.length) {
      const c = pop(); if (c === e) break; if (done[c]) continue; done[c] = 1; const cx = c % W, cy = (c / W) | 0;
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
        const nx = cx + dx, ny = cy + dy; if ((!dx && !dy) || nx < 0 || ny < 0 || nx >= W || ny >= W) continue;
        const n = ny * W + nx; if (this.g[n] || done[n] || (dx && dy && (this.g[cy * W + nx] || this.g[ny * W + cx]))) continue;
        const g = G[c] + (dx && dy ? 1.414 : 1); if (g < G[n]) { G[n] = g; from[n] = c; push(g + Math.hypot(nx - ex, ny - ey), n); }
      }
    }
    if (from[e] < 0 && s !== e) return null;
    const pts = []; for (let c = e; c >= 0; c = from[c]) pts.push([c % W - this.R + .5, ((c / W) | 0) - this.R + .5]); pts.reverse();
    const out = [pts[0]]; let i = 0;
    while (i < pts.length - 1) { let j = Math.min(pts.length - 1, i + 26); while (j > i + 1 && !this.line(...pts[i], ...pts[j])) j--; out.push(pts[j]); i = j; }
    return out;
  }
}

// ---------- Âm thanh: tổng hợp toàn bộ bằng WebAudio ----------
const Snd = {
  ctx: null, vol: .8, tension: 0,
  init() {
    if (this.ctx) { this.ctx.resume(); return; }
    try {
      const C = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.out = C.createDynamicsCompressor(); this.master = C.createGain(); this.master.gain.value = this.vol; this.out.connect(this.master).connect(C.destination);
      const b = this.nb = C.createBuffer(1, C.sampleRate * 2, C.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const w = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain(), l = C.createOscillator(), lg = C.createGain();
      w.buffer = b; w.loop = true; f.type = 'lowpass'; f.frequency.value = 380; g.gain.value = .07; l.frequency.value = .11; lg.gain.value = 190; l.connect(lg).connect(f.frequency); w.connect(f).connect(g).connect(this.out); w.start(); l.start();
      this.next = C.currentTime + 1; this.beat = 0;
    } catch (e) { this.ctx = null; }
  },
  setVol(v) { this.vol = v; if (this.ctx) this.master.gain.value = v; },
  pos(p) { // âm lượng và hướng trái/phải so với người chơi
    if (!p || !this.ear) return [1, 0]; const e = this.ear, dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz);
    return [1 / (1 + (d / 9) ** 1.5), d < .5 ? 0 : clamp((dx * Math.cos(e.yaw) - dz * Math.sin(e.yaw)) / d, -1, 1) * .8];
  },
  chain(gain, p) { const C = this.ctx, [a, pan] = this.pos(p), g = C.createGain(); g.gain.value = gain * a; if (C.createStereoPanner) { const s = C.createStereoPanner(); s.pan.value = pan; g.connect(s).connect(this.out); } else g.connect(this.out); return g; },
  hiss(dur, freq, gain, p, type = 'lowpass', q = .7, end = freq * .3) {
    if (!this.ctx) return; const C = this.ctx, t = C.currentTime, s = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain();
    s.buffer = this.nb; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, end), t + dur);
    g.gain.setValueAtTime(1, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f).connect(g).connect(this.chain(gain, p)); s.start(t, Math.random()); s.stop(t + dur);
  },
  tone(a, b, dur, gain, p, type = 'sine', delay = 0) {
    if (!this.ctx) return; const C = this.ctx, t = C.currentTime + delay, o = C.createOscillator(), g = C.createGain();
    o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, b), t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(1, t + .006); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(this.chain(gain, p)); o.start(t); o.stop(t + dur + .02);
  },
  shot(p, quiet) { if (quiet) { this.hiss(.11, 2600, .4, p, 'bandpass', .8); this.tone(210, 70, .08, .25, p); } else { this.hiss(.34, 6500, 1, p); this.tone(150, 38, .2, .9, p); this.hiss(.9, 900, .22, p); } },
  step(p, g, hard) { this.hiss(.09, hard ? 1500 : 650, g, p, 'lowpass', 1); },
  click(p) { this.hiss(.03, 3500, .3, p, 'highpass'); this.tone(900, 500, .03, .1, p, 'square'); },
  hit() { this.tone(520, 260, .07, .22, null, 'triangle'); }, hurt() { this.hiss(.16, 900, .5); this.tone(110, 60, .2, .5); },
  bark(p, hi) { const f = hi ? 260 : 170; this.tone(f, f * 1.3, .1, .3, p, 'sawtooth'); this.tone(f * 1.25, f * .8, .18, .28, p, 'sawtooth', .11); },
  good() { [392, 494, 659].forEach((f, i) => this.tone(f, f, .3, .16, null, 'triangle', i * .09)); },
  boom(p) { this.hiss(2.4, 1600, 1.4, p, 'lowpass', .5, 40); this.tone(90, 24, 1.6, 1.3, p); },
  siren(on) {
    if (!this.ctx) return;
    if (on && !this.si) { const C = this.ctx, o = C.createOscillator(), l = C.createOscillator(), lg = C.createGain(), g = C.createGain(); o.type = 'triangle'; o.frequency.value = 560; l.frequency.value = .42; lg.gain.value = 170; l.connect(lg).connect(o.frequency); g.gain.value = .11; o.connect(g).connect(this.out); o.start(); l.start(); this.si = [o, l]; }
    if (!on && this.si) { this.si.forEach(n => n.stop()); this.si = null; }
  },
  music() { // nền thưa, tự sinh; nhịp trống dồn khi bị truy đuổi
    if (!this.ctx) return; const C = this.ctx;
    while (this.next < C.currentTime + .25) {
      const i = this.beat++, T = this.tension, dl = Math.max(0, this.next - C.currentTime), sc = [0, 1, 5, 7, 8, 12, 13];
      if (i % 16 === 0) this.tone(55 * (i % 64 < 32 ? 1 : 16 / 15), 55, 3.4, .13, null, 'triangle', dl);
      if (Math.random() < .13) { const f = 220 * 2 ** (sc[Math.random() * sc.length | 0] / 12); this.tone(f, f, 1.8, .035, null, 'sine', dl); this.tone(f, f, 1.2, .013, null, 'sine', dl + .33); }
      if (T > .5) { if (i % 2 === 0) this.tone(82, 44, .16, .3 * T, null, 'sine', dl); if (i % 8 === 5) this.tone(220, 208, .22, .06, null, 'sawtooth', dl); }
      this.next += T > .5 ? .19 : .27;
    }
  }
};
