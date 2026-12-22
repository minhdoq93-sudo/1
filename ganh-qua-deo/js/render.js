// Nền tảng hình ảnh: sương theo độ cao, vật liệu dùng chung, bầu trời, mặt đất, nước.
const C = hex => new THREE.Color(hex).convertSRGBToLinear();
const LOW = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 520;

// Sương dày dưới thung lũng, loãng trên núi. Thay đoạn mã sương mặc định của three.js.
THREE.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\nvarying float fogDepth; varying float vFogY;\n#endif';
THREE.ShaderChunk.fog_vertex = `#ifdef USE_FOG
  fogDepth = -mvPosition.z;
  #ifdef USE_INSTANCING
    vFogY = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).y;
  #else
    vFogY = (modelMatrix * vec4(transformed, 1.)).y;
  #endif
#endif`;
THREE.ShaderChunk.fog_pars_fragment = '#ifdef USE_FOG\nuniform vec3 fogColor; varying float fogDepth; varying float vFogY; uniform float fogDensity;\n#endif';
const FOG_FN = 'float fd = fogDensity * mix(1.5, .72, smoothstep(5., 120., vFogY)); float fogF = 1. - exp(-fd * fd * fogDepth * fogDepth);';
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG\n ${FOG_FN} gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, fogF);\n#endif`;

const R = {
  scene: null, cam: null, gl: null, sun: null, hemi: null,
  time: { value: 0 }, wind: { value: 1 }, playerPos: { value: new THREE.Vector3() },
  skyTop: { value: new THREE.Color() }, skyHor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() },
  stars: { value: 0 }, light: { value: 1 }, cloud: { value: .5 }, wet: { value: 0 },
};

function initRenderer(canvas) {
  R.gl = new THREE.WebGLRenderer({ canvas, antialias: !LOW, powerPreference: 'high-performance' });
  R.gl.setPixelRatio(Math.min(devicePixelRatio || 1, LOW ? 1.4 : 1.75));
  R.gl.outputEncoding = THREE.sRGBEncoding;
  R.gl.toneMapping = THREE.ACESFilmicToneMapping;
  R.gl.toneMappingExposure = 1.12;
  R.gl.shadowMap.enabled = true;
  R.gl.shadowMap.type = THREE.PCFSoftShadowMap;
  R.scene = new THREE.Scene();
  R.scene.fog = new THREE.FogExp2(0xcfe0da, .0042);
  R.cam = new THREE.PerspectiveCamera(58, 1, .2, 2200);
  R.hemi = new THREE.HemisphereLight(0xffffff, 0x888888, .6);
  R.sun = new THREE.DirectionalLight(0xffffff, 1.5);
  R.sun.castShadow = true;
  R.sun.shadow.mapSize.set(LOW ? 1024 : 2048, LOW ? 1024 : 2048);
  Object.assign(R.sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 260 });
  R.sun.shadow.bias = -.0006; R.sun.shadow.normalBias = .12;
  R.scene.add(R.hemi, R.sun, R.sun.target);
  // ảnh nhiễu lặp lại được, dùng cho đất, nước, mây
  const n = 128, data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const k = (y * n + x) * 4;
    data[k] = fbm(x / 32, y / 32, 4, 3, 4) * 255; data[k + 1] = fbm(x / 16, y / 16, 3, 41, 8) * 255;
    data[k + 2] = vnoise(x / 4, y / 4, 9, 32) * 255; data[k + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, n, n, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.needsUpdate = true;
  R.noise = { value: tex };
}

// ---------- Gộp hình khối thành một geometry có màu đỉnh ----------
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
const TRS = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
// parts: [geometry, màu hex, ma trận, màu hex ở đỉnh trên (tuỳ chọn)]
function merge(parts) {
  const pos = [], nor = [], col = [], nm = new THREE.Matrix3();
  for (const [g0, hex, m = new THREE.Matrix4(), hex2] of parts) {
    const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = g.attributes.normal, c = C(hex), c2 = hex2 === undefined ? null : C(hex2);
    let y0 = 1e9, y1 = -1e9;
    if (c2) for (let i = 0; i < p.count; i++) { y0 = Math.min(y0, p.getY(i)); y1 = Math.max(y1, p.getY(i)); }
    nm.getNormalMatrix(m);
    for (let i = 0; i < p.count; i++) {
      _v.fromBufferAttribute(p, i); const t = c2 ? (_v.y - y0) / (y1 - y0 || 1) : 0;
      _v.applyMatrix4(m); pos.push(_v.x, _v.y, _v.z);
      _v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); nor.push(_v.x, _v.y, _v.z);
      c2 ? col.push(lerp(c.r, c2.r, t), lerp(c.g, c2.g, t), lerp(c.b, c2.b, t)) : col.push(c.r, c.g, c.b);
    }
  }
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  o.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return o;
}
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const cyl = (r1, r2, h, n = 8, open = false) => new THREE.CylinderGeometry(r1, r2, h, n, 1, open);
const ball = (r, a = 10, b = 7) => new THREE.SphereGeometry(r, a, b);
const lathe = (pts, n = 12) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n);

const MAT = {};
function initMaterials() {
  MAT.prop = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  MAT.leaf = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  MAT.leaf.onBeforeCompile = sh => {
    sh.uniforms.uT = R.time; sh.uniforms.uW = R.wind;
    sh.vertexShader = 'uniform float uT, uW;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec2 ip = instanceMatrix[3].xz; float sw = transformed.y * transformed.y * .0016 * uW;
        transformed.x += sin(uT * 1.7 + ip.x * .13 + ip.y * .07) * sw + sw * .8; transformed.z += cos(uT * 1.3 + ip.y * .11) * sw * .6;
      #endif`);
  };
  MAT.glow = new THREE.MeshBasicMaterial({ vertexColors: true, fog: true });
}

// ---------- Bầu trời ----------
function buildSky() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uTop: R.skyTop, uHor: R.skyHor, uSun: R.sunDir, uSunC: R.sunCol, uT: R.time, uN: R.noise, uStar: R.stars, uCloud: R.cloud },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position.z = gl_Position.w * .99999; }',
    fragmentShader: `varying vec3 vD; uniform vec3 uTop,uHor,uSun,uSunC; uniform float uT,uStar,uCloud; uniform sampler2D uN;
      void main(){ vec3 d = normalize(vD); float y = max(d.y, 0.);
        vec3 c = mix(uHor, uTop, pow(smoothstep(0., .75, y), .62));
        float s = max(dot(d, uSun), 0.);
        c += uSunC * (pow(s, 6.) * .22 + pow(s, 90.) * .35) ;
        c = mix(c, mix(uSunC, vec3(1.), .55), smoothstep(.99925, .99965, s));
        vec2 u = d.xz / (y + .16);
        float n = texture2D(uN, u * .055 + uT * .0011).r * .65 + texture2D(uN, u * .16 - uT * .0016).g * .35;
        float cl = smoothstep(.66 - uCloud * .42, .84 - uCloud * .3, n) * smoothstep(.02, .22, d.y);
        vec3 cc = mix(uHor, vec3(1.), .28) * (1. - uCloud * .22) + uSunC * pow(s, 4.) * .28;
        c = mix(c, cc, cl * .8);
        vec2 sp = floor(d.xz / (abs(d.y) + .35) * 150.); float h = fract(sin(dot(sp, vec2(12.9898, 78.233))) * 43758.5453);
        c += step(.9965, h) * uStar * (1. - cl) * smoothstep(.05, .3, d.y) * (.55 + .45 * sin(uT * 2. + h * 900.));
        gl_FragColor = vec4(c, 1.); }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 20), mat);
  m.frustumCulled = false; m.renderOrder = -10; R.sky = m; R.scene.add(m);

  // Dãy núi đá vôi xa ngoài rìa bản đồ, nhiều lớp nhạt dần theo sương
  const parts = [], rng = makeRng(8);
  for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 40; i++) {
    const a = (i + rng() * .8) / 40 * Math.PI * 2, r = 620 + ring * 150 + rng() * 60, w = 34 + rng() * 48, h = (70 + rng() * 120) * (1 + ring * .35) * (Math.sin(a) > .55 ? .5 : 1);
    parts.push([lathe([[w, 0], [w * .86, h * .3], [w * .66, h * .62], [w * .4, h * .88], [0.01, h]], 7), 0x5d7277, TRS(Math.cos(a) * r, -10, Math.sin(a) * r, 0, rng() * 6, 0, 1, 1, .7 + rng() * .5), 0x7b8a7c]);
  }
  const far = new THREE.Mesh(merge(parts), new THREE.MeshLambertMaterial({ vertexColors: true }));
  far.frustumCulled = false; R.scene.add(far);
}

// ---------- Mặt đất ----------
const CHUNKS = 10, CN = NG / CHUNKS;
const ground = { chunks: [], aux: new Float32Array(STRIDE * STRIDE * 4), dirty: new Set() };
function buildGround() {
  const mat = ground.mat = new THREE.MeshPhongMaterial({ shininess: 4, specular: 0x0a0a0a });
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uN: R.noise, uHor: R.skyHor, uTop: R.skyTop, uWet: R.wet, uT: R.time });
    sh.vertexShader = 'attribute vec4 aux; varying vec4 vAux; varying vec3 vWP; varying vec3 vWN;\n' + sh.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vAux = aux; vWP = position; vWN = normal;');
    sh.fragmentShader = 'varying vec4 vAux; varying vec3 vWP; varying vec3 vWN; uniform sampler2D uN; uniform vec3 uHor, uTop; uniform float uWet, uT; float gPad;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', `
        vec3 n1 = texture2D(uN, vWP.xz * .006).rgb, n2 = texture2D(uN, vWP.xz * .037).rgb, n3 = texture2D(uN, vWP.xz * .23).rgb;
        float up = normalize(vWN).y, hi = smoothstep(55., 165., vWP.y + n1.r * 40. - 20.);
        vec3 grass = mix(vec3(.105,.165,.035), vec3(.21,.215,.05), smoothstep(.35,.65,n1.r));
        grass = mix(grass, vec3(.36,.27,.09), smoothstep(.42,.72,n2.r) * (.45 + hi * .5));
        grass = mix(grass, vec3(.30,.245,.12), hi * .7);
        grass *= .72 + n3.g * .55;
        vec3 rk = texture2D(uN, vec2((vWP.x + vWP.z) * .05, vWP.y * .017)).rgb, rk2 = texture2D(uN, vec2((vWP.x - vWP.z) * .16, vWP.y * .3)).rgb;
        vec3 rock = mix(vec3(.17,.165,.185), vec3(.43,.40,.38), rk.r * .7 + rk2.g * .4) * (.72 + rk2.g * .4);
        float moss = smoothstep(.5,.7,n2.g) * smoothstep(.45,.7,up); rock = mix(rock, vec3(.12,.17,.05), moss * .7);
        vec3 col = mix(rock, grass, smoothstep(.70, .84, up + (n2.g - .5) * .16));
        vec3 dirt = mix(vec3(.27,.165,.085), vec3(.42,.29,.17), n3.r) * (.75 + n2.g * .4);
        col = mix(col, dirt, smoothstep(.1, .85, vAux.x + (n2.b - .5) * .3 + (n3.g - .5) * .16) * .88);
        vec3 tea = mix(vec3(.045,.10,.02), vec3(.13,.22,.045), smoothstep(.3,.7, .5 + .5 * sin(vWP.y * 9. + n2.r * 5.)));
        col = mix(col, tea, vAux.z * .8);
        float sand = vAux.w; col = mix(col, mix(vec3(.30,.27,.22), vec3(.47,.43,.36), n3.b) , sand * .85);
        gPad = smoothstep(.35,.8,vAux.y) * smoothstep(.955,.985,up);
        col = mix(col, vec3(.10,.085,.05), gPad * .8);
        col *= 1. - uWet * .32;
        diffuseColor.rgb = col;`)
      .replace('#include <normal_fragment_maps>', `
        float e = .35; vec2 q = vWP.xz * .23; float b0 = n3.g + n3.b * .5;
        vec3 bx = texture2D(uN, q + vec2(e * .23, 0.)).rgb, bz = texture2D(uN, q + vec2(0., e * .23)).rgb;
        vec3 wg = vec3(b0 - bx.g - bx.b * .5, 0., b0 - bz.g - bz.b * .5) * (1.1 - gPad) * exp(-length(vViewPosition) * .012);
        normal = normalize(normal + (viewMatrix * vec4(wg, 0.)).xyz);`)
      .replace('#include <encodings_fragment>', `#include <encodings_fragment>
        vec3 vdir = normalize(vWP - cameraPosition); float fr = .25 + .75 * pow(1. - max(-vdir.y, 0.), 3.);
        float rice = smoothstep(.55,.62, texture2D(uN, vWP.xz * .9).b) * .55;
        float rp = sin(uT * 1.2 + vWP.x * 2. + n2.r * 20.) * .02;
        gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(uTop, uHor, clamp(.35 + fr * .7 + rp, 0., 1.)), gPad * (1. - rice) * fr * .85);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uHor, uWet * .10 * smoothstep(.8,1.,up) * fr);`);
  };
  for (let k = 0; k < STRIDE * STRIDE; k++) {
    ground.aux[k * 4] = T.trail[k]; ground.aux[k * 4 + 1] = T.paddy[k]; ground.aux[k * 4 + 2] = T.tea[k];
    const r = T.river[T.riverI[k]], x = (k % STRIDE) * CELL - HALF, z = (k / STRIDE | 0) * CELL - HALF;
    const lk = dist2(x, z, LAKE.x, LAKE.z) - LAKE.r;
    ground.aux[k * 4 + 3] = Math.max(1 - smooth(r.half + 1, r.half + 8, T.riverD[k]), 1 - smooth(0, 9, lk));
    for (const v of VILLAGES) { const d = dist2(x, z, v.x, v.z); ground.aux[k * 4] = Math.max(ground.aux[k * 4], .62 * (1 - smooth(13, 24, d))); }
  }
  const idx = [], w = CN + 1;
  for (let j = 0; j < CN; j++) for (let i = 0; i < CN; i++) { const a = j * w + i; idx.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
  for (let cj = 0; cj < CHUNKS; cj++) for (let ci = 0; ci < CHUNKS; ci++) {
    const p = new Float32Array(w * w * 3), n = new Float32Array(w * w * 3), a = new Float32Array(w * w * 4);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const o = j * w + i, gi = ci * CN + i, gj = cj * CN + j, k = gj * STRIDE + gi;
      p[o * 3] = gi * CELL - HALF; p[o * 3 + 1] = T.H[k]; p[o * 3 + 2] = gj * CELL - HALF;
      n[o * 3] = T.nx[k]; n[o * 3 + 1] = T.ny[k]; n[o * 3 + 2] = T.nz[k];
      for (let c = 0; c < 4; c++) a[o * 4 + c] = ground.aux[k * 4 + c];
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('aux', new THREE.BufferAttribute(a, 4));
    g.setIndex(idx); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = false; m.matrixAutoUpdate = false;
    ground.chunks.push(m); R.scene.add(m);
  }
}
// Vết chân: đi nhiều lần cùng một chỗ thì thành đường mòn.
function addWear(x, z, amt) {
  const i = Math.round((x + HALF) / CELL), j = Math.round((z + HALF) / CELL);
  if (i < 0 || j < 0 || i > NG || j > NG) return;
  const k = j * STRIDE + i; T.wear[k] = Math.min(1, T.wear[k] + amt); refreshWear(i, j);
}
function refreshWear(i, j) {
  const k = j * STRIDE + i, v = Math.max(ground.aux[k * 4], T.wear[k]), w = CN + 1;
  for (const ci of new Set([Math.min(CHUNKS - 1, i / CN | 0), Math.max(0, Math.ceil(i / CN) - 1)])) for (const cj of new Set([Math.min(CHUNKS - 1, j / CN | 0), Math.max(0, Math.ceil(j / CN) - 1)])) {
    const li = i - ci * CN, lj = j - cj * CN; if (li < 0 || lj < 0 || li > CN || lj > CN) continue;
    const at = ground.chunks[cj * CHUNKS + ci].geometry.attributes.aux; at.array[(lj * w + li) * 4] = v; at.needsUpdate = true;
  }
}

// ---------- Nước ----------
function buildWater() {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide,
    uniforms: Object.assign({ fogColor: { value: new THREE.Color() }, fogDensity: { value: 0 } }, { uN: R.noise, uT: R.time, uTop: R.skyTop, uHor: R.skyHor, uSun: R.sunDir, uSunC: R.sunCol, uL: R.light }),
    vertexShader: `attribute vec3 flow; varying vec3 vF; varying vec3 vWP; varying float fogDepth; varying float vFogY;
      void main(){ vF = flow; vWP = position; vFogY = position.y; vec4 mv = modelViewMatrix * vec4(position, 1.); fogDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec3 vF; varying vec3 vWP; varying float fogDepth; varying float vFogY; uniform float fogDensity, uT, uL; uniform vec3 fogColor, uTop, uHor, uSun, uSunC; uniform sampler2D uN;
      void main(){ vec2 f = vF.xy; float sp = length(f), sh = vF.z;
        float a = fract(uT * .22), b = fract(uT * .22 + .5), mixw = abs(a * 2. - 1.); vec2 p = vWP.xz;
        vec3 na = texture2D(uN, p * .07 - f * a * .35).rgb + texture2D(uN, p * .19 - f * a * .8 + uT * .006).rgb;
        vec3 nb = texture2D(uN, p * .07 - f * b * .35 + .37).rgb + texture2D(uN, p * .19 - f * b * .8 + .61 - uT * .006).rgb;
        vec3 n = mix(na, nb, mixw) * .5; vec3 N = normalize(vec3((n.r - .5) * .55, 1., (n.g - .5) * .55));
        vec3 V = normalize(cameraPosition - vWP); float fr = .08 + .92 * pow(1. - max(dot(N, V), 0.), 4.);
        vec3 deep = mix(vec3(.10,.27,.25), vec3(.20,.42,.36), sh) * uL;
        vec3 c = mix(deep, mix(uHor, uTop, .3), clamp(fr, 0., 1.) * .85);
        vec3 H = normalize(V + uSun); c += uSunC * pow(max(dot(N, H), 0.), 140.) * 1.1;
        float foam = smoothstep(.60 - sh * .16, .72 - sh * .1, n.g + n.b * .25 * sp) * (sh * .8 + sp * .16);
        c = mix(c, vec3(.93,.95,.92) * uL, clamp(foam, 0., .8));
        ${FOG_FN} c = mix(c, fogColor, fogF);
        gl_FragColor = vec4(c, mix(.9, .55, sh)); }`,
  });
  const pos = [], flow = [], idx = [], rv = T.river, cols = 6;
  rv.forEach((p, i) => {
    for (let c = 0; c <= cols; c++) {
      const u = c / cols * 2 - 1, w = p.half + 3.5;
      pos.push(p.x - p.tz * u * w, p.w, p.z + p.tx * u * w);
      const s = 1 + (1 - Math.abs(u)); flow.push(p.tx * s, p.tz * s, clamp(Math.max(smooth(.62, 1, Math.abs(u)), 1 - p.depth / 1.3), 0, 1));
      if (i && c) { const a = (i - 1) * (cols + 1) + c - 1; idx.push(a, a + 1, a + cols + 1, a + 1, a + cols + 2, a + cols + 1); }
    }
  });
  const base = pos.length / 3, rings = 10, seg = 40;
  for (let r = 0; r <= rings; r++) for (let s = 0; s <= seg; s++) {
    const a = s / seg * Math.PI * 2, rr = (LAKE.r + 5) * r / rings; pos.push(LAKE.x + Math.cos(a) * rr, LAKE.w, LAKE.z + Math.sin(a) * rr); flow.push(.12, .1, smooth(.86, 1, r / rings));
    if (r && s) { const b = base + (r - 1) * (seg + 1) + s - 1; idx.push(b, b + seg + 1, b + 1, b + 1, b + seg + 1, b + seg + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('flow', new THREE.Float32BufferAttribute(flow, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, mat); m.renderOrder = 2; m.frustumCulled = false; R.scene.add(m);
}

// ---------- Giờ trong ngày ----------
// [giờ, đỉnh trời, chân trời, màu nắng, độ nắng, trời hắt, đất hắt, độ hắt]
const DAY = [
  [0,    0x101a3c, 0x2f4166, 0x93addf, .55, 0x5a70a8, 0x2a3040, .75],
  [4.8,  0x1c2650, 0x4c5580, 0x93addf, .5,  0x6072a8, 0x2e3140, .75],
  [6,    0x5a7db0, 0xf2b79a, 0xffa877, 1.5, 0x9aa8cc, 0x6b5648, .75],
  [8.5,  0x4a8cc0, 0xd6e2d6, 0xffe6bf, 2.3, 0xb5cfe0, 0x7a7355, .75],
  [14,   0x4286bd, 0xd2e1dc, 0xfff0d6, 2.4, 0xb9d2e2, 0x7d7658, .75],
  [16.8, 0x5583b4, 0xf1cf9d, 0xffc684, 2.2, 0xb0bdd0, 0x806548, .75],
  [18.3, 0x41467e, 0xe58a70, 0xff8a58, 1.4, 0x8f8cb8, 0x5d4547, .75],
  [19.6, 0x18204a, 0x474a78, 0x93addf, .5,  0x6072a8, 0x2e3140, .75],
  [24,   0x101a3c, 0x2f4166, 0x93addf, .55, 0x5a70a8, 0x2a3040, .75],
].map(k => k.map((v, i) => i === 1 || i === 2 ? new THREE.Color(v) : i === 3 || i === 5 || i === 6 ? C(v) : v));
const _grey = new THREE.Color(0x9fadb0), _fog = new THREE.Color();
const sky = { hour: 6.6, night: 0 };
function updateSky(hour, storm, focus) {
  let i = 0; while (i < DAY.length - 2 && DAY[i + 1][0] <= hour) i++;
  const a = DAY[i], b = DAY[i + 1], t = clamp((hour - a[0]) / (b[0] - a[0]), 0, 1), day = hour > 5.4 && hour < 19;
  sky.night = 1 - clamp(smooth(5, 6.6, hour) * (1 - smooth(18.2, 19.6, hour)), 0, 1);
  const g = lerp(1, .3, sky.night);
  R.skyTop.value.copy(a[1]).lerp(b[1], t).lerp(_fog.copy(_grey).multiplyScalar(g * .72), storm * .8);
  R.skyHor.value.copy(a[2]).lerp(b[2], t).lerp(_fog.copy(_grey).multiplyScalar(g), storm * .75);
  R.sun.color.copy(a[3]).lerp(b[3], t); R.sunCol.value.copy(R.sun.color).multiplyScalar(day ? 1 - storm * .85 : .35);
  R.sun.intensity = lerp(a[4], b[4], t) * (1 - storm * .62) * (day ? smooth(5.4, 6, hour) * (1 - smooth(18.5, 19, hour)) * .92 + .08 : .9);
  R.hemi.color.copy(a[5]).lerp(b[5], t); R.hemi.groundColor.copy(a[6]).lerp(b[6], t); R.hemi.intensity = lerp(a[7], b[7], t) * (1 - storm * .15);
  if (day) { const an = (hour - 5.4) / 13.6 * Math.PI; R.sunDir.value.set(Math.cos(an), Math.sin(an) * .85 + .1, .42).normalize(); }
  else R.sunDir.value.set(-.45, .62, .5).normalize();
  R.stars.value = sky.night * (1 - storm); R.light.value = lerp(1, .36, sky.night) * (1 - storm * .25); R.cloud.value = .42 + storm * .58;
  R.scene.fog.color.copy(R.skyHor.value); R.scene.fog.density = lerp(.0040, .0092, storm);
  const step = 96 / R.sun.shadow.mapSize.x * 4, fx = Math.round(focus.x / step) * step, fz = Math.round(focus.z / step) * step;
  R.sun.target.position.set(fx, focus.y, fz); R.sun.position.copy(R.sun.target.position).addScaledVector(R.sunDir.value, 130);
  R.sky.position.copy(R.cam.position);
}
