// Lõi dựng hình bản HD: ánh sáng, bóng đổ ba tầng, bầu trời, sương thể tích, AO, TAA, bloom, phóng nét.
// THREE được nạp sẵn thành biến toàn cục trong index.html.
const C = hex => new THREE.Color(hex);            // three r152+ tự đổi sRGB sang tuyến tính
const U = v => ({ value: v });
const R = {
  gl: null, scene: null, cam: null, W: 0, H: 0, scale: 1, frame: 0, quality: 2,
  time: U(0), wind: U(1), windVec: U(new THREE.Vector2(1, 0)), playerPos: U(new THREE.Vector3()), wet: U(0), gust: U(0),
  sunDir: U(new THREE.Vector3(0, 1, 0)), sunCol: U(new THREE.Color()), skyHor: U(new THREE.Color()), skyAmb: U(new THREE.Color()), night: U(0), storm: U(0), haze: U(1), fogK: U(1), expo: 1,
  cas: U([new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()]), sh: U(null), hTex: U(null), mapS: U(new THREE.Vector4()),
};
// Ba mức đồ hoạ. Mức 2 nhắm tới RTX 3050 6 GB ở 2560×1440, 60 hình/giây.
const QUALITY = [
  { name: 'Nhẹ', shadow: 1024, grass: .3, fogSteps: 12, ssr: 0, cloud: 20, scale: .6, lod: .6 },
  { name: 'Vừa', shadow: 1536, grass: .6, fogSteps: 18, ssr: 14, cloud: 28, scale: .7, lod: .8 },
  { name: 'Cao', shadow: 2048, grass: 1, fogSteps: 24, ssr: 22, cloud: 36, scale: .8, lod: 1 },
  { name: 'Tối đa', shadow: 3072, grass: 1.25, fogSteps: 32, ssr: 30, cloud: 44, scale: 1, lod: 1.25 },
];
const Q = () => QUALITY[R.quality];

// ---------- Vật liệu: mọi chất liệu đi qua mat() để cùng nhận bóng đổ, nắng xuyên lá, độ ướt ----------
function patchChunks() {
  const K = THREE.ShaderChunk; K.fog_fragment = K.fog_pars_fragment = K.fog_vertex = K.fog_pars_vertex = '';   // sương tính ở bước sau
  K.shadowmap_pars_fragment = K.shadowmap_pars_fragment.replace(/texture2D\( (depths|shadow), uv \)/g, 'textureLod( $1, uv, 0. )');   // không cần đạo hàm, để DirectX rẽ nhánh được
  K.lights_pars_begin += `
    uniform vec4 uCas[3]; uniform sampler2D uSH; uniform vec4 uMapS; uniform float uWet, uFrame; uniform vec3 uPl;
    float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
    float seeThrough(vec3 w){ vec3 c = uPl + vec3(0., 1.05, 0.) - cameraPosition; float L = length(c); c /= L; vec3 q = w - cameraPosition; float t = dot(q, c), r = length(q - c * t); return step(0., t) * smoothstep(L - .4, L - 1.2, t) * (1. - smoothstep(.75, 1.7, r)) * .94; }   // vật che khuất nhân vật thì mờ đi
    vec3 worldFromView(vec3 v){ return cameraPosition + (vec4(v, 0.) * viewMatrix).xyz; }
    float hillShadow(vec3 w){ vec2 u = (w.xz - uMapS.xy) * uMapS.z; vec2 e = min(u, 1. - u); float s = texture2D(uSH, u).r; return mix(1., smoothstep(s - 1.2, s + 2.2, w.y + 1.), step(0., min(e.x, e.y))); }`;
  let L = K.lights_fragment_begin, cut = L.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'), head = L.slice(0, cut), tail = L.slice(cut);
  tail = tail.replace('#pragma unroll_loop_start', `
    vec3 wPos = worldFromView(-vViewPosition); float hs = hillShadow(wPos), dit = ign(gl_FragCoord.xy + uFrame * 5.588) * .12; vec3 cd = vec3(distance(wPos, uCas[0].xyz) / uCas[0].w, distance(wPos, uCas[1].xyz) / uCas[1].w, distance(wPos, uCas[2].xyz) / uCas[2].w) + dit;
    float cw[3]; cw[0] = step(cd.x, 1.); cw[1] = (1. - cw[0]) * step(cd.y, 1.); cw[2] = 1. - cw[0] - cw[1]; bool farAway = cd.z > 1.;
    #pragma unroll_loop_start`)
    .replace('getDirectionalLightInfo( directionalLight, directLight );', 'if ( cw[ i ] > 0. ) { getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= hs;')
    .replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \)/, 'directLight.color *= ( directLight.visible && receiveShadow && !( UNROLLED_LOOP_INDEX == 2 && farAway ) )')
    .replace(/(RE_Direct\( directLight[^;]+;)/, `$1
      #ifdef LEAFY
        float back = pow(saturate(dot(-geometryViewDir, directLight.direction)), 2.5), wrap = saturate(.35 - dot(geometryNormal, directLight.direction)) * .9;
        reflectedLight.directDiffuse += directLight.color * material.diffuseColor * (back * 1.15 + wrap * .32) * leafT;
      #endif
      #ifdef SKINNY
        reflectedLight.directDiffuse += directLight.color * vec3(.32, .075, .035) * smoothstep(-.35, .15, dot(geometryNormal, directLight.direction)) * smoothstep(.45, .0, dot(geometryNormal, directLight.direction)) * .35;
      #endif
      }`);
  K.lights_fragment_begin = head + tail;
}
const allMats = [];
// kind: 'std' | 'phys'. hook(shader) chèn thêm mã riêng. key phải khác nhau cho mỗi kiểu hook.
function mat(key, opts, hook, defs) {
  const m = new (opts.sheen !== undefined || opts.clearcoat !== undefined ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)(opts); m.defines = Object.assign(m.defines || {}, defs);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uCas: R.cas, uSH: R.sh, uMapS: R.mapS, uWet: R.wet, uFrame: R.frameU, uPl: R.playerPos, uT: R.time, uWind: R.wind, uWindV: R.windVec });
    if (!(defs && defs.NOWET)) s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', `{ float wup = saturate((vec4(normal, 0.) * viewMatrix).y); float ww = uWet * (.35 + .65 * wup); diffuseColor.rgb *= 1. - .38 * ww; roughnessFactor = mix(roughnessFactor, min(roughnessFactor, .34), ww * .8); }\n#include <lights_physical_fragment>`);
    if (defs && defs.MOVER) s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n gl_FragColor.a = .5;');
    if (hook) hook(s); for (const k of ['vertexShader', 'fragmentShader']) s[k] = s[k].replace('#define STANDARD', '\n#define STANDARD');
  };
  m.customProgramCacheKey = () => key + JSON.stringify(defs || {}); allMats.push(m); return m;
}
const WIND_GLSL = 'uniform float uT, uWind; uniform vec2 uWindV;\n vec3 sway(vec3 w, float amt, float ph){ float t = uT; float g = sin(t * .7 + dot(w.xz, uWindV) * .06) * .5 + .6; vec2 a = uWindV * (g * .55 * uWind + .1) + vec2(sin(t * 2.1 + ph * 6.28 + w.x * .3), cos(t * 1.8 + ph * 5. + w.z * .3)) * .16 * (.6 + uWind * .5); return vec3(a.x, -.12 * length(a), a.y) * amt; }\n';

// ---------- Ảnh toàn màn hình ----------
const FS = { scene: new THREE.Scene(), cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), mesh: null };
const GL3 = 'precision highp float; precision highp int; precision highp sampler3D; in vec2 vUv; layout(location=0) out vec4 o;\n';
const RECON = `uniform mat4 uIVP; uniform vec3 uCam;
  vec3 wpos(vec2 uv, float d){ vec4 p = uIVP * vec4(vec3(uv, d) * 2. - 1., 1.); return p.xyz / p.w; }
  float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }\n`;
function pass(frag, uniforms) { return new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms, vertexShader: 'in vec3 position; out vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: GL3 + frag }); }
function blit(m, target) { if (!FS.mesh) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); FS.mesh = new THREE.Mesh(g, m); FS.mesh.frustumCulled = false; FS.scene.add(FS.mesh); } FS.mesh.material = m; R.gl.setRenderTarget(target); R.gl.render(FS.scene, FS.cam); }
const rt = (w, h, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), Object.assign({ type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false }, o));

// Nhiễu 3 chiều lặp lại được (mây và sương dùng chung)
function noise3D() {
  const n = 48, d = new Uint8Array(n * n * n * 2), rnd = makeRng(91), cell = 6, pts = new Float32Array(cell ** 3 * 3); for (let i = 0; i < pts.length; i++) pts[i] = rnd();
  const h3 = (x, y, z, w, s) => hash2(((x % w) + w) % w + 57 * (((z % w) + w) % w), ((y % w) + w) % w, s), f = t => t * t * (3 - 2 * t);
  const vn = (x, y, z, w, s) => { const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), u = f(x - a), v = f(y - b), t = f(z - c), L = (k) => lerp(lerp(h3(a, b, c + k, w, s), h3(a + 1, b, c + k, w, s), u), lerp(h3(a, b + 1, c + k, w, s), h3(a + 1, b + 1, c + k, w, s), u), v); return lerp(L(0), L(1), t); };
  const worley = (x, y, z) => { const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z); let m = 9; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { const X = a + i, Y = b + j, Z = c + k, q = ((((Z + cell) % cell) * cell + ((Y + cell) % cell)) * cell + ((X + cell) % cell)) * 3, dx = X + pts[q] - x, dy = Y + pts[q + 1] - y, dz = Z + pts[q + 2] - z; m = Math.min(m, dx * dx + dy * dy + dz * dz); } return 1 - Math.min(1, Math.sqrt(m)); };
  for (let z = 0, i = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++, i += 2) { const p = .55 * vn(x / 12, y / 12, z / 12, 4, 1) + .3 * vn(x / 6, y / 6, z / 6, 8, 2) + .15 * vn(x / 3, y / 3, z / 3, 16, 3), w = worley(x / 8, y / 8, z / 8); d[i] = clamp(p * .55 + w * .5, 0, 1) * 255; d[i + 1] = (vn(x / 4, y / 4, z / 4, 12, 7) * .6 + vn(x / 2, y / 2, z / 2, 24, 8) * .4) * 255; }
  const t = new THREE.Data3DTexture(d, n, n, n); t.format = THREE.RGFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
function noise2D() { const n = 256, d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = (y * n + x) * 4; d[k] = fbm(x / 64, y / 64, 5, 3, 4) * 255; d[k + 1] = fbm(x / 32, y / 32, 4, 41, 8) * 255; d[k + 2] = fbm(x / 8, y / 8, 3, 9, 32) * 255; d[k + 3] = hash2(x, y, 5) * 255; } const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; }

// ---------- Khởi tạo ----------
function initEngine(canvas) {
  R.gl = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false, alpha: false }); const gl = R.gl;
  gl.setPixelRatio(1); gl.autoClear = true; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.info.autoReset = false; gl.toneMapping = THREE.NoToneMapping;
  patchChunks(); R.frameU = U(0); R.scene = new THREE.Scene(); R.over = new THREE.Scene(); R.cam = new THREE.PerspectiveCamera(55, 1, .15, 9000);
  R.n3 = U(noise3D()); R.n2 = U(noise2D()); R.aniso = Math.min(8, gl.capabilities.getMaxAnisotropy());
  R.suns = [0, 1, 2].map(i => { const l = new THREE.DirectionalLight(0xffffff, 3), r = [15, 52, 165][i]; l.castShadow = true; l.userData.r = r; Object.assign(l.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 620 }); l.shadow.bias = [-.00012, -.0003, -.0007][i]; l.shadow.normalBias = [.018, .05, .16][i]; l.shadow.autoUpdate = false; l.shadow.camera.userData = { cas: i }; R.scene.add(l, l.target); return l; });
  setShadowSize(); R.pm = new THREE.PMREMGenerator(gl); buildSkyPasses(); buildPost(); timer.init();
}
function setShadowSize() { const s = Q().shadow; R.suns.forEach(l => { if (l.shadow.mapSize.x !== s) { l.shadow.mapSize.set(s, s); if (l.shadow.map) { l.shadow.map.dispose(); l.shadow.map = null; } } l.shadow.needsUpdate = true; }); }
// vật chỉ đổ bóng ở một số tầng: gán mesh.userData.cas = 'tầng xa nhất được đổ'
function casOnly(mesh, max) { mesh.onBeforeShadow = (r, o, c, sc) => { if (sc.userData.cas > max) { o.userData.keep = o.count; o.count = 0; } }; mesh.onAfterShadow = (r, o, c, sc) => { if (sc.userData.cas > max) o.count = o.userData.keep; }; }

const _f = new THREE.Vector3(), _lx = new THREE.Vector3(), _ly = new THREE.Vector3(), _p = new THREE.Vector3();
function updateCascades(focus) {
  R.cam.getWorldDirection(_f); const L = R.sunDir.value; _lx.set(0, 1, 0).cross(L).normalize(); _ly.copy(L).cross(_lx).normalize();
  R.suns.forEach((l, i) => {
    l.color.copy(R.sunCol.value); const every = [1, 2, 5][i]; if (R.frame % every !== (i ? 1 : 0) && R.frame > 6) return; const r = l.userData.r, tx = 2 * r / l.shadow.mapSize.x;
    _p.copy(focus).lerp(R.cam.position, i ? .5 : .25).addScaledVector(_f, r * [.42, .62, .72][i]); const a = Math.round(_p.dot(_lx) / tx) * tx, b = Math.round(_p.dot(_ly) / tx) * tx, c = _p.dot(L); _p.set(0, 0, 0).addScaledVector(_lx, a).addScaledVector(_ly, b).addScaledVector(L, c);
    l.target.position.copy(_p); l.position.copy(_p).addScaledVector(L, 310); l.updateMatrixWorld(); l.target.updateMatrixWorld(); R.cas.value[i].set(_p.x, _p.y, _p.z, r * .97); l.shadow.needsUpdate = true;
  });
}

// ---------- Bầu trời: tán xạ khí quyển + mây khối, vẽ dần vào một ảnh vòm ----------
const ATMO = `
  const float RE = 6360e3, RA = 6420e3; const vec3 BR = vec3(5.8, 13.5, 33.1) * 1e-6; const vec3 BO = vec3(.65, 1.88, .085) * 1e-6 * 1.1;
  uniform float uHaze;
  vec2 rs(vec3 p, vec3 d, float r){ float b = dot(p, d), c = dot(p, p) - r * r, h = b * b - c; if (h < 0.) return vec2(1e9, -1e9); h = sqrt(h); return vec2(-b - h, -b + h); }
  vec3 dens(float h){ return vec3(exp(-h / 8000.), exp(-h / 1100.), max(0., 1. - abs(h - 25000.) / 15000.)); }
  vec3 ext(vec3 od){ return exp(-(BR * od.x + 4.4e-6 * uHaze * od.y + BO * od.z)); }
  vec3 atmo(vec3 d, vec3 L){ vec3 p = vec3(0., RE + 300., 0.); float t1 = rs(p, d, RA).y, g = rs(p, d, RE).x; if (g > 0. && g < 1e8) t1 = min(t1, g); float dt = t1 / 18.; vec3 od = vec3(0.), sr = vec3(0.), sm = vec3(0.), ms = vec3(0.);
    for (int i = 0; i < 18; i++) { vec3 q = p + d * dt * (float(i) + .5); float h = length(q) - RE; vec3 dn = dens(h) * dt; od += dn; float tl = rs(q, L, RA).y / 6.; vec3 ol = vec3(0.); for (int j = 0; j < 6; j++) ol += dens(max(0., length(q + L * tl * (float(j) + .5)) - RE)) * tl; float sh = smoothstep(-.06, .03, dot(normalize(q), L) + sqrt(max(0., 2. * h / RE))); vec3 T = ext(od + ol) * sh; sr += T * dn.x; sm += T * dn.y; ms += ext(od) * (dn.x * BR + dn.y * 4e-6) * smoothstep(-.12, .3, L.y); }
    float mu = dot(d, L), g2 = .76; float pr = .0597 * (1. + mu * mu), pm = .1194 * (1. - g2 * g2) / pow(1. + g2 * g2 - 2. * g2 * mu, 1.5);
    return sr * BR * pr + sm * 4e-6 * uHaze * pm * .9 + ms * vec3(.040, .046, .052); }`;
const SKYUV = `vec2 skyUv(vec3 d){ return vec2(atan(d.z, d.x) * .15915494 + .5, sqrt(clamp(d.y, 0., 1.)) * .996 + .002); }
  vec3 skyDir(vec2 u){ float y = u.y * u.y, a = (u.x - .5) * 6.2831853, r = sqrt(max(0., 1. - y * y)); return vec3(cos(a) * r, y, sin(a) * r); }`;
const skyS = { sweep: 0, strips: 16, a: null, b: null, mix: U(0), hour: 7 };
function buildSkyPasses() {
  const W = 1536, H = 384, o = { wrapS: THREE.RepeatWrapping }; skyS.a = rt(W, H, o); skyS.b = rt(W, H, o); skyS.cur = rt(W, H, o);
  skyS.u = { uSun: U(new THREE.Vector3()), uHaze: R.haze, uGain: U(20), uTint: U(new THREE.Color(1, 1, 1)), uN: R.n3, uCT: U(0), uCover: U(.45), uSteps: U(36), uSunC: U(new THREE.Color()), uNight: R.night, uStorm: R.storm };
  skyS.m = pass(ATMO + SKYUV + `uniform vec3 uSun, uTint, uSunC; uniform float uGain, uCT, uCover, uNight, uStorm; uniform int uSteps; uniform sampler3D uN;
    float cd(vec3 p, float h){ vec3 q = p * .00009 + vec3(uCT * .0016, 0., uCT * .0009); float b = textureLod(uN, q * vec3(1., 1.6, 1.), 0.).r; b = b * .72 + textureLod(uN, q * 3.7 + .3, 0.).r * .28; float cov = mix(.70, .40, uCover) , shape = smoothstep(0., .22, h) * smoothstep(1., .45, h); float d = smoothstep(cov, cov + .17, b * (.72 + .28 * shape)) * shape; d -= textureLod(uN, p * .00052 + vec3(0., uCT * .004, 0.), 0.).g * .34 * (1. - d); return clamp(d, 0., 1.); }
    void main(){ vec3 d = skyDir(vUv); vec3 sky = atmo(d, uSun) * uGain * uTint; sky += vec3(.0055, .0085, .020) * uNight * (.6 + .4 * d.y);
      vec3 grey = vec3(dot(sky, vec3(.25, .55, .2))) * vec3(.95, 1., 1.06); sky = mix(sky, grey * .8 + .02, uStorm * .75);
      float y = d.y + .035; float R0 = 1500. / y, R1 = 3300. / y; vec3 col = vec3(0.); float T = 1.;
      if (d.y > .004) { float n = float(uSteps), dt = (R1 - R0) / n, off = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))); float mu = dot(d, uSun), ph = mix(.09 * (1. - .72) / pow(1.6 - 1.55 * mu, 1.5) * 3.2 , .5, .35); vec3 ambT = sky * .55 + vec3(dot(sky, vec3(.333))) * .55;
        for (int i = 0; i < uSteps; i++) { float t = R0 + (float(i) + off) * dt; vec3 p = d * t; p.y = (t - R0) / (R1 - R0); float h = p.y; p.y *= 1800.; float c = cd(p, h); if (c > .01) { float ls = 0.; for (int j = 1; j <= 4; j++) { float s = float(j) * float(j) * 34.; vec3 q = p + uSun * s; ls += cd(q, clamp(h + uSun.y * s / 1800., 0., 1.)) * s * .55; } float be = exp(-ls * .017), pw = 1. - exp(-c * 5.); vec3 li = uSunC * (be * .9 + exp(-ls * .004) * .18) * (ph + .22) * mix(1., pw, .55) + ambT * (.55 + .6 * h); float a = exp(-c * min(dt, 260.) * .022); col += T * li * (1. - a); T *= a; if (T < .02) break; } }
        float hz = smoothstep(.0, .16, d.y); col = mix(sky * (1. - T), col, hz); }
      sky = sky * T + col; o = vec4(max(sky, 0.), T); }`, skyS.u);
  skyS.show = { uA: U(null), uB: U(null), uMix: skyS.mix, uSun: skyS.u.uSun, uSunC: skyS.u.uSunC, uNight: R.night, uT: R.time, uDisk: U(1) };
  const vs = 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position.z = gl_Position.w * .9999999; }';
  const fs = SKYUV + `varying vec3 vD; uniform sampler2D uA, uB; uniform float uMix, uNight, uT, uDisk; uniform vec3 uSun, uSunC;
    vec3 stars(vec3 d){ vec3 q = floor(d * 190.); float h = fract(sin(dot(q, vec3(12.9898, 78.233, 37.719))) * 43758.5453); vec3 c = (q + .5) / 190.; float s = smoothstep(.0022, .0004, length(d - normalize(c) )) ; return vec3(.8, .88, 1.) * step(.9962, h) * s * (.5 + .5 * sin(uT * 2.3 + h * 4000.)) * (.4 + fract(h * 991.) * 1.6); }
    void main(){ vec3 d = normalize(vD); vec2 u = skyUv(d); vec4 s = mix(textureLod(uA, u, 0.), textureLod(uB, u, 0.), uMix); float mu = dot(d, uSun);
      vec3 c = s.rgb + stars(d) * uNight * s.a * smoothstep(0., .2, d.y) * .5; c += uDisk * uSunC * s.a * (smoothstep(.99990, .99996, mu) * mix(26., 5., uNight) + pow(max(mu, 0.), 900.) * .5) * smoothstep(-.01, .02, d.y);
      gl_FragColor = vec4(c, 1.); }`;
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: true, uniforms: skyS.show, vertexShader: vs, fragmentShader: fs }); R.sky = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 24), m); R.sky.frustumCulled = false; R.sky.renderOrder = 10; R.scene.add(R.sky);
  // bản sao cho ánh sáng môi trường: có mặt đất tối bên dưới, không vẽ đĩa mặt trời
  R.envScene = new THREE.Scene(); const eu = Object.assign({}, skyS.show, { uDisk: U(0), uGround: U(new THREE.Color(.05, .055, .035)) }); R.envGround = eu.uGround; const e = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: eu, vertexShader: vs, fragmentShader: fs.replace('void main(){', 'uniform vec3 uGround; void main(){').replace('gl_FragColor = vec4(c, 1.);', 'c = min(c, vec3(6.)); gl_FragColor = vec4(mix(uGround, c, smoothstep(-.06, .04, d.y)), 1.);') })); R.envScene.add(e);
}
function skyStep(n = 1) { // mỗi khung hình vẽ một dải; xong một lượt thì hoà dần sang ảnh mới
  const S = skyS, W = S.cur.width, H = S.cur.height, w = W / S.strips;
  for (let k = 0; k < n; k++) {
    if (S.sweep === 0) { S.u.uSun.value.copy(R.sunDir.value); S.u.uCT.value = R.time.value + 900; S.u.uSteps.value = Q().cloud; }
    S.cur.scissorTest = true; S.cur.scissor.set(S.sweep * w, 0, w, H); blit(S.m, S.cur); S.cur.scissorTest = false;
    if (++S.sweep >= S.strips) { S.sweep = 0; const t = S.a; S.a = S.b; S.b = S.cur; S.cur = t; S.done = (S.done || 0) + 1; }
  }
  S.mix.value = S.sweep / S.strips; S.show.uA.value = S.a.texture; S.show.uB.value = S.b.texture;
}
function refreshEnv() { const old = R.envRT; R.envRT = R.pm.fromScene(R.envScene, .02, .1, 50); R.scene.environment = R.envRT.texture; if (old) old.dispose(); }

// Màu nắng tính trên CPU bằng cùng mô hình khí quyển
function sunTransmit(L, haze, out) { const RE = 6360e3, RA = 6420e3, py = RE + 300, b = py * L.y, c = py * py - RA * RA, t = -b + Math.sqrt(b * b - c), n = 24; let a = 0, m = 0, o = 0; for (let i = 0; i < n; i++) { const s = t * (i + .5) / n, h = Math.max(0, Math.hypot(L.x * s, py + L.y * s, L.z * s) - RE); a += Math.exp(-h / 8000) * t / n; m += Math.exp(-h / 1100) * t / n; o += Math.max(0, 1 - Math.abs(h - 25000) / 15000) * t / n; } const e = (r, z) => Math.exp(-(r * 1e-6 * a + 4.4e-6 * haze * m + z * 1.1e-6 * o)); return out.setRGB(e(5.8, .65), e(13.5, 1.88), e(33.1, .085)); }
const sky = { hour: 7, night: 0, envT: 0 };
function updateSky(hour, storm, dt) {
  if (Math.abs(hour - sky.hour) > .4) { sky.envT = Math.min(sky.envT, .6); skyS.sweep = 0; skyStep(16); }   // nhảy giờ (ngủ, cắt cảnh): vẽ lại trời ngay
  const day = hour > 5.55 && hour < 18.65, an = (hour - 5.5) / 13.2 * Math.PI, S = R.sunDir.value; sky.hour = hour;
  if (day) S.set(Math.cos(an), Math.sin(an) * .86 + .035, .46).normalize(); else S.set(-.42, .56, .50).normalize();
  const edge = Math.min(smooth(5.55, 6.0, hour), 1 - smooth(18.25, 18.65, hour)), moon = day ? 0 : Math.min(1, hour > 12 ? smooth(18.65, 19.6, hour) : 1 - smooth(4.6, 5.55, hour)); sky.night = day ? 0 : .35 + .65 * moon; R.night.value = sky.night; R.storm.value = storm; R.haze.value = 1.9 + storm * 2.5;
  const c = R.sunCol.value; if (day) { sunTransmit(S, R.haze.value * .55, c); const l = 7.2 * edge * (1 - smooth(0, .75, storm) * .985); c.multiplyScalar(l); } else { c.setRGB(.50, .68, 1).multiplyScalar(.21 * moon * (1 - storm * .5)); }
  const u = skyS.u; u.uGain.value = day ? 21 : .30 + 1.0 * (1 - moon); u.uTint.value.setRGB(1, 1, 1).lerp(C(0x8fb0ff), day ? 0 : .5); u.uCover.value = lerp(.42, 1, storm); u.uSunC.value.copy(c).multiplyScalar(day ? 1 : .6);
  R.fogK.value = lerp(day ? lerp(1.35, .38, smooth(6.8, 9.6, hour)) + .55 * smooth(16.6, 18.4, hour) : .8, 1.1, storm);   // sương dày lúc sớm, tan dần khi nắng lên
  // màu chân trời dùng cho sương: đọc theo công thức gần đúng, mượt theo giờ
  const lowSun = 1 - smooth(.05, .5, S.y), H = R.skyHor.value; if (day) H.setRGB(.40, .50, .61).lerp(_c1.setRGB(.86, .52, .34), lowSun * .72).multiplyScalar(lerp(.42, 1, edge) * lerp(1, .72, lowSun)); else H.setRGB(.030, .046, .088).multiplyScalar(.55 + .6 * moon);
  H.lerp(_c1.setRGB(1, 1.03, 1.06).multiplyScalar((H.r + H.g + H.b) / 3 * .82), storm * .8); R.skyAmb.value.copy(H);
  R.expoTarget = day ? lerp(1.6, .80, Math.min(1, edge * smooth(.02, .4, S.y) + .2)) * (1 + storm * .55) : lerp(2.3, 2.7, moon); R.expo = damp(R.expo, R.expoTarget, .8, Math.max(dt, .001));
  R.envGround.value.setRGB(.10, .10, .065).multiplyScalar((day ? .35 + 1.0 * S.y * edge : .035) * (1 - storm * .4)); sky.envT -= dt; if (sky.envT < 0 && skyS.done > 1) { sky.envT = 3.5; refreshEnv(); }
}
const _c1 = new THREE.Color();

// ---------- Hậu kỳ ----------
const P2 = {};
function buildPost() {
  const D = U(null), IVP = U(new THREE.Matrix4()), CAM = U(new THREE.Vector3()), PX = U(new THREE.Vector2()), F = R.frameU; Object.assign(P2, { D, IVP, CAM, PX });
  P2.ao = pass(RECON + `uniform sampler2D uD; uniform vec2 uPx; uniform float uFrame, uPS;
    vec3 PP(vec2 uv, out float d){ ivec2 i = clamp(ivec2(uv / uPx), ivec2(0), textureSize(uD, 0) - 1); d = texelFetch(uD, i, 0).r; return wpos((vec2(i) + .5) * uPx, d); }
    void main(){ float d, z; vec2 e = uPx, u0 = (floor(vUv / uPx) + .5) * uPx; vec3 p = PP(u0, d); if (d > .99999) { o = vec4(1.); return; }
      vec3 r = PP(u0 + vec2(e.x, 0.), z) - p, l = p - PP(u0 - vec2(e.x, 0.), z), u = PP(u0 + vec2(0., e.y), z) - p, b = p - PP(u0 - vec2(0., e.y), z);
      float rr = dot(r, r), ll = dot(l, l), uu = dot(u, u), bb = dot(b, b); vec3 n = normalize(cross((rr < ll && rr > 1e-12) || ll < 1e-12 ? r : l, (uu < bb && uu > 1e-12) || bb < 1e-12 ? u : b)); float dist = distance(p, uCam), rad = clamp(1.15 / dist * uPS, 3. * e.y, .16), a0 = ign(gl_FragCoord.xy + uFrame * 7.13) * 6.283, occ = 0., wR = 1.15 + dist * .012;
      for (int i = 0; i < 11; i++) { float k = (float(i) + fract(a0 * 3.1)) / 11., a = a0 + float(i) * 2.399963; vec2 q = vUv + vec2(cos(a) * e.x / e.y, sin(a)) * rad * k * k; if (any(lessThan(q, vec2(.002))) || any(greaterThan(q, vec2(.998)))) continue; float dd; vec3 v = PP(q, dd) - p; float vv = dot(v, v), vn = dot(v, n) - .012 * dist * .12; occ += max(0., vn / (sqrt(vv) + .02) - .06) * smoothstep(wR * wR * 1.6, 0., vv); }
      float ao = clamp(1. - occ * .27, 0., 1.); o = vec4(ao, dist, 0., 1.); }`, { uD: D, uIVP: IVP, uCam: CAM, uPx: PX, uFrame: F, uPS: U(1) });
  P2.aob = pass(`uniform sampler2D uA; uniform vec2 uPx; void main(){ vec4 c = textureLod(uA, vUv, 0.); float s = c.r, w = 1.; for (int y = -1; y <= 2; y++) for (int x = -1; x <= 2; x++) { vec2 t = textureLod(uA, vUv + (vec2(x, y) - .5) * uPx, 0.).rg; float k = exp(-abs(t.g - c.g) / (.04 * c.g + .05)); s += t.r * k; w += k; } o = vec4(s / w, c.g, 0., 1.); }`, { uA: U(null), uPx: U(new THREE.Vector2()) });
  // Sương thể tích: nắng xuyên qua lưng núi (ảnh bóng địa hình) và tán cây (tầng bóng gần)
  P2.fog = pass(RECON + `uniform sampler2D uD, uSH, uSM; uniform sampler3D uN; uniform vec4 uMapS, uCas; uniform mat4 uSMat; uniform vec3 uSun, uSunC, uHor; uniform float uFrame, uT, uStorm, uNight, uSmOn; uniform int uSteps; uniform vec2 uWind; uniform float uFogK;
    float unpack(vec4 v){ return dot(v, vec4(.99609375, .99609375 / 256., .99609375 / 65536., 1. / 16777216.)); }
    void main(){ float d = textureLod(uD, vUv, 0.).r; vec3 p = wpos(vUv, d), v = p - uCam; float L = length(v); v /= L; L = d > .99999 ? 2600. : min(L, 2600.);
      float mu = dot(v, uSun), g = .62, ph = .32 * (1. - g * g) / pow(1. + g * g - 2. * g * mu, 1.5) + .16 + .16 * mu * mu, n = float(uSteps), j = ign(gl_FragCoord.xy + uFrame * 5.588), T = 1., tp = 0.; vec3 S = vec3(0.), amb = uHor * (.95 + .25 * uStorm);
      for (int i = 0; i < uSteps; i++) { float k = (float(i) + j) / n, k1 = (float(i) + 1.) / n, t = L * k * k * (.35 + .65 * k), t1 = L * k1 * k1 * (.35 + .65 * k1), dt = t1 - tp; tp = t1; vec3 q = uCam + v * t; vec2 u = (q.xz - uMapS.xy) * uMapS.z; vec2 e = min(u, 1. - u); float in_ = step(0., min(e.x, e.y)); vec2 sh = textureLod(uSH, u, 0.).rg; float gh = mix(30., sh.g, in_), ha = max(0., q.y - gh);
        vec3 nq = vec3(q.xz * .0062 + uWind * uT * .006, q.y * .011 - uT * .0025); float ns = textureLod(uN, nq.xzy, 0.).r * .7 + textureLod(uN, nq.xzy * 3.1, 0.).g * .3; float valley = smoothstep(95., 5., gh), patchy = smoothstep(.34, .72, ns);
        float dn = .00048 * exp(-max(0., q.y - 20.) / 150.) + uFogK * (.0012 + .0062 * valley) * exp(-ha / (6. + 11. * valley)) * patchy * (1. - .55 * smoothstep(500., 1400., t)) + uStorm * .0064 * exp(-max(0., q.y - 60.) / 160.) * (.5 + ns) + .00030; dn *= mix(1., .75, uNight);
        float li = mix(1., smoothstep(sh.r - 2., sh.r + 5., q.y), in_); if (uSmOn > .5 && t < 90.) { vec4 sc = uSMat * vec4(q, 1.); vec3 s3 = sc.xyz / sc.w; if (all(greaterThan(s3.xy, vec2(.01))) && all(lessThan(s3.xy, vec2(.99)))) li *= step(s3.z - .0015, unpack(textureLod(uSM, s3.xy, 0.).rgba)); }
        float a = exp(-dn * dt); vec3 sc = uSunC * ph * li * .55 + amb * (.75 + .25 * li); S += T * (1. - a) * sc; T *= a; if (T < .01) break; }
      o = vec4(S, T); }`, { uD: D, uIVP: IVP, uCam: CAM, uSH: R.sh, uSM: U(null), uN: R.n3, uMapS: R.mapS, uCas: U(new THREE.Vector4()), uSMat: U(new THREE.Matrix4()), uSun: R.sunDir, uSunC: R.sunCol, uHor: R.skyHor, uFrame: F, uT: R.time, uStorm: R.storm, uNight: R.night, uSmOn: U(1), uSteps: U(24), uWind: R.windVec, uFogK: R.fogK });
  P2.fogb = pass(`uniform sampler2D uA; uniform vec2 uPx; void main(){ vec4 c = textureLod(uA, vUv, 0.), s = c; float w = 1.; for (int y = -1; y <= 2; y++) for (int x = -1; x <= 2; x++) { vec4 t = textureLod(uA, vUv + (vec2(x, y) - .5) * uPx, 0.); float k = exp(-abs(t.a - c.a) * 14.); s += t * k; w += k; } o = s / w; }`, { uA: U(null), uPx: U(new THREE.Vector2()) });
  P2.comp = pass(RECON + `uniform sampler2D uC, uD, uA, uF; uniform vec2 uPxH; uniform float uFrame;
    void main(){ vec4 c = textureLod(uC, vUv, 0.); float d = textureLod(uD, vUv, 0.).r, ds = d > .99999 ? 1e4 : distance(wpos(vUv, d), uCam); vec2 j = (vec2(ign(gl_FragCoord.xy + uFrame * 3.3), ign(gl_FragCoord.yx + 41. + uFrame * 3.3)) - .5) * uPxH * 1.4; float ao = 0., w = 0.; for (int i = 0; i < 4; i++) { vec2 t = textureLod(uA, vUv + (vec2(i & 1, i >> 1) - .5) * uPxH, 0.).rg; float k = 1. / (.02 + abs(t.g - ds) / ds); ao += t.r * k; w += k; } ao = d > .99999 ? 1. : ao / w; float lum = dot(c.rgb, vec3(.3, .6, .1)); c.rgb *= mix(vec3(ao), vec3(1.), smoothstep(.15, 1.6, lum) * .45) * mix(vec3(1.), vec3(1.04, 1., .97), 1. - ao); vec4 f = textureLod(uF, vUv + j, 0.); if (d > .99999) f = vec4(f.rgb * .55, mix(1., f.a, .55)); o = vec4(c.rgb * f.a + f.rgb, c.a); }`, { uC: U(null), uD: D, uA: U(null), uF: U(null), uPxH: U(new THREE.Vector2()), uIVP: IVP, uCam: CAM, uFrame: F });
  P2.taa = pass(RECON + `uniform sampler2D uC, uHis, uD; uniform mat4 uPVP; uniform vec2 uPx, uJit; uniform vec3 uMove; uniform float uReset;
    vec3 Y(vec3 c){ c = c / (1. + max(c.r, max(c.g, c.b))); return vec3(dot(c, vec3(.25, .5, .25)), dot(c, vec3(.5, 0., -.5)), dot(c, vec3(-.25, .5, -.25))); } vec3 iY(vec3 y){ float t = y.x - y.z; vec3 c = vec3(t + y.y, y.x + y.z, t - y.y); return max(vec3(0.), c / max(1e-3, 1. - max(c.r, max(c.g, c.b)))); }
    vec3 cr(vec2 uv){ vec2 s = 1. / uPx, p = uv * s, c = floor(p - .5) + .5, f = p - c, w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), w12 = w1 + w2, t0 = (c - 1.) * uPx, t3 = (c + 2.) * uPx, t12 = (c + w2 / w12) * uPx; vec4 r = vec4(textureLod(uHis, vec2(t12.x, t0.y), 0.).rgb, 1.) * (w12.x * w0.y) + vec4(textureLod(uHis, vec2(t0.x, t12.y), 0.).rgb, 1.) * (w0.x * w12.y) + vec4(textureLod(uHis, t12, 0.).rgb, 1.) * (w12.x * w12.y) + vec4(textureLod(uHis, vec2(t3.x, t12.y), 0.).rgb, 1.) * (w3.x * w12.y) + vec4(textureLod(uHis, vec2(t12.x, t3.y), 0.).rgb, 1.) * (w12.x * w3.y); return max(vec3(0.), r.rgb / r.a); }
    void main(){ vec4 c0 = textureLod(uC, vUv, 0.); vec3 c = Y(c0.rgb), m1 = c, m2 = c * c, mn = c, mx = c; float dm = textureLod(uD, vUv, 0.).r, al = c0.a; for (int i = 0; i < 9; i++) { if (i == 4) continue; vec2 q = vUv + (vec2(i % 3, i / 3) - 1.) * uPx; vec4 s4 = textureLod(uC, q, 0.); vec3 s = Y(s4.rgb); m1 += s; m2 += s * s; mn = min(mn, s); mx = max(mx, s); float z = textureLod(uD, q, 0.).r; if (z < dm) { dm = z; al = s4.a; } }
      m1 /= 9.; m2 /= 9.; vec3 sd = sqrt(max(vec3(0.), m2 - m1 * m1)); mn = max(mn, m1 - sd * 1.35); mx = min(mx, m1 + sd * 1.35); vec3 w = wpos(vUv - uJit * .0, dm); if (al < .75) w -= uMove; vec4 pp = uPVP * vec4(w, 1.); vec2 pu = pp.xy / pp.w * .5 + .5; if (uReset > .5 || any(lessThan(pu, vec2(0.))) || any(greaterThan(pu, vec2(1.)))) { o = vec4(c0.rgb, 1.); return; }
      vec3 h = Y(cr(pu)), ce = (mn + mx) * .5, ex = (mx - mn) * .5 + 1e-4, v = h - ce, a = abs(v / ex); float ma = max(a.x, max(a.y, a.z)); if (ma > 1.) h = ce + v / ma; float vel = length((pu - vUv) / uPx), k = mix(.07, .16, clamp(vel * .06, 0., 1.)); if (al < .75) k = max(k, .22); o = vec4(iY(mix(h, c, k)), 1.); }`, { uC: U(null), uHis: U(null), uD: D, uIVP: IVP, uCam: CAM, uPVP: U(new THREE.Matrix4()), uPx: PX, uJit: U(new THREE.Vector2()), uMove: U(new THREE.Vector3()), uReset: U(1) });
  P2.down = pass(`uniform sampler2D uC; uniform vec2 uPx; uniform float uFirst; vec3 s(vec2 q){ vec3 c = textureLod(uC, vUv + q * uPx, 0.).rgb; if (uFirst > .5) c /= 1. + max(c.r, max(c.g, c.b)) * .12; return min(c, vec3(60.)); }
    void main(){ vec3 c = s(vec2(0.)) * .25; c += (s(vec2(-1., -1.)) + s(vec2(1., -1.)) + s(vec2(-1., 1.)) + s(vec2(1., 1.))) * .125; c += (s(vec2(-2., 0.)) + s(vec2(2., 0.)) + s(vec2(0., -2.)) + s(vec2(0., 2.))) * .0625; o = vec4(c, 1.); }`, { uC: U(null), uPx: U(new THREE.Vector2()), uFirst: U(0) });
  P2.up = pass(`uniform sampler2D uC, uB; uniform vec2 uPx; uniform float uK; void main(){ vec3 c = vec3(0.); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) c += textureLod(uC, vUv + vec2(x, y) * uPx, 0.).rgb * (x == 0 ? 2. : 1.) * (y == 0 ? 2. : 1.); o = vec4(textureLod(uB, vUv, 0.).rgb * (1. - uK) + c / 16. * uK, 1.); }`, { uC: U(null), uB: U(null), uPx: U(new THREE.Vector2()), uK: U(.62) });
  // Khung cuối: phóng nét (lấy mẫu theo hướng cạnh), bloom, đo sáng, tông màu, hạt phim, tối góc, xoá phông nhẹ
  P2.fin = pass(RECON + `uniform sampler2D uC, uB, uD; uniform vec2 uPx, uRes; uniform float uExpo, uSharp, uTime, uSat, uDof, uFocus, uNight, uVig, uBright;
    vec3 cr(vec2 uv){ vec2 s = 1. / uPx, p = uv * s, c = floor(p - .5) + .5, f = p - c, w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), w12 = w1 + w2, t0 = (c - 1.) * uPx, t3 = (c + 2.) * uPx, t12 = (c + w2 / w12) * uPx; vec4 r = vec4(textureLod(uC, vec2(t12.x, t0.y), 0.).rgb, 1.) * (w12.x * w0.y) + vec4(textureLod(uC, vec2(t0.x, t12.y), 0.).rgb, 1.) * (w0.x * w12.y) + vec4(textureLod(uC, t12, 0.).rgb, 1.) * (w12.x * w12.y) + vec4(textureLod(uC, vec2(t3.x, t12.y), 0.).rgb, 1.) * (w3.x * w12.y) + vec4(textureLod(uC, vec2(t12.x, t3.y), 0.).rgb, 1.) * (w12.x * w3.y); return max(vec3(0.), r.rgb / r.a); }
    vec3 T(vec3 c){ return c / (1. + max(c.r, max(c.g, c.b))); } vec3 iT(vec3 c){ return c / max(.002, 1. - max(c.r, max(c.g, c.b))); }
    vec3 agx(vec3 v){ v = mat3(.842479062253094, .0423282422610123, .0423756549057051, .0784335999999992, .878468636469772, .0784336, .0792237451477643, .0791661274605434, .879142973793104) * v; v = clamp((log2(max(v, 1e-7)) + 12.47393) / 16.5, 0., 1.); vec3 x2 = v * v, x4 = x2 * x2; v = 15.5 * x4 * x2 - 40.14 * x4 * v + 31.96 * x4 - 6.868 * x2 * v + .4298 * x2 + .1191 * v - .00232; float l = dot(v, vec3(.2126, .7152, .0722)); v = pow(max(v, 0.), vec3(1.16)); v = l + (v - l) * uSat; v = mat3(1.19687900512017, -.0528968517574562, -.0529716355144438, -.0980208811401368, 1.15190312990417, -.0980434501171241, -.0990297440797205, -.0989611768448433, 1.15107367264116) * v; return clamp(v, 0., 1.); }
    void main(){ vec3 c = cr(vUv); vec3 a = T(textureLod(uC, vUv + vec2(0., -uPx.y), 0.).rgb), b = T(textureLod(uC, vUv + vec2(-uPx.x, 0.), 0.).rgb), d = T(textureLod(uC, vUv + vec2(uPx.x, 0.), 0.).rgb), e = T(textureLod(uC, vUv + vec2(0., uPx.y), 0.).rgb), m = T(c), mn = min(m, min(min(a, b), min(d, e))), mx = max(m, max(max(a, b), max(d, e))); vec3 am = sqrt(clamp(min(mn, 1. - mx) / max(mx, 1e-3), 0., 1.)); vec3 wS = -am * uSharp; c = iT(clamp((m + (a + b + d + e) * wS) / (1. + 4. * wS), mn * .9, min(vec3(.998), mx * 1.05)));
      if (uDof > .01) { float ds = distance(wpos(vUv, textureLod(uD, vUv, 0.).r), uCam), k = clamp(abs(1. - uFocus / ds) - .25, 0., 1.) * uDof * smoothstep(uFocus * .6, uFocus * 1.6, abs(ds - uFocus) + uFocus * .3); vec3 s = c; float w = 1.; for (int i = 0; i < 28; i++) { float r = sqrt((float(i) + .5) / 28.), t = float(i) * 2.39996; vec2 q = vUv + vec2(cos(t) * uPx.x / uPx.y, sin(t)) * r * k * .011; float dq = distance(wpos(q, textureLod(uD, q, 0.).r), uCam), wq = dq > uFocus * 1.25 ? 1. : .02; vec3 z = textureLod(uC, q, 0.).rgb; wq *= 1. + min(3., dot(z, vec3(.3))); s += z * wq; w += wq; } c = mix(c, s / w, clamp(k * 5., 0., 1.)); }
      vec3 bl = textureLod(uB, vUv, 0.).rgb; c = mix(c, bl, .075 + uNight * .06); c *= uExpo * uBright; vec2 q = vUv - .5; c *= 1. - dot(q, q) * uVig; { float ln = dot(c, vec3(.3, .55, .15)); c = mix(c, vec3(ln) * vec3(.70, .92, 1.32), uNight * .62 * (1. - smoothstep(.03, .30, ln))); }
      c = agx(c * 1.06); c = mix(c, smoothstep(0., 1., c), .36); c = pow(c, vec3(2.2)); c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.)), vec3(1. / 2.4)) - .055, step(.0031308, c)); float g = fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 91.7, vec2(12.9898, 78.233))) * 43758.5453) - .5; c += g * (.016 - .010 * dot(c, vec3(.33))); o = vec4(c, 1.); }`, { uC: U(null), uB: U(null), uD: D, uIVP: IVP, uCam: CAM, uPx: PX, uRes: U(new THREE.Vector2()), uExpo: U(1), uSharp: U(.13), uTime: R.time, uSat: U(1.30), uDof: U(0), uFocus: U(5), uNight: R.night, uVig: U(.5), uBright: U(1) });
}
function resizeEngine(w, h) {
  R.gl.setSize(w, h, false); R.outW = w; R.outH = h; const W = R.W = Math.max(320, Math.round(w * R.scale / 2) * 2), H = R.H = Math.max(180, Math.round(h * R.scale / 2) * 2);
  for (const k of ['A', 'B', 'TA', 'TB', 'AO', 'AOB', 'F', 'F0']) if (P2[k]) P2[k].dispose(); (P2.bl || []).concat(P2.bu || []).forEach(t => t.dispose());
  const dt = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); dt.minFilter = dt.magFilter = THREE.NearestFilter; P2.A = rt(W, H, { depthBuffer: true, depthTexture: dt, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); P2.B = rt(W, H); P2.TA = rt(W, H); P2.TB = rt(W, H); P2.AO = rt(W / 2, H / 2, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); P2.AOB = rt(W / 2, H / 2); P2.F = rt(W / 2, H / 2); P2.F0 = rt(W / 2, H / 2);
  P2.bl = []; P2.bu = []; for (let i = 1; i <= 6; i++) { P2.bl.push(rt(W >> i, H >> i)); P2.bu.push(rt(W >> i, H >> i)); }
  P2.PX.value.set(1 / W, 1 / H); P2.reset = 2; R.cam.aspect = w / h; R.cam.updateProjectionMatrix();
}
const HALTON = Array.from({ length: 16 }, (_, i) => { const h = (n, b) => { let f = 1, r = 0; while (n) { f /= b; r += f * (n % b); n = n / b | 0; } return r; }; return [h(i + 1, 2) - .5, h(i + 1, 3) - .5]; });
const _pvp = new THREE.Matrix4(), _vp = new THREE.Matrix4(), _lastP = new THREE.Vector3();
function renderFrame(opt = {}) {
  const gl = R.gl, cam = R.cam, q = Q(); gl.info.reset(); R.frame++; R.frameU.value = R.frame % 64; timer.begin();
  skyStep(1); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); _vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); const j = HALTON[R.frame % 16], pe = cam.projectionMatrix.elements; pe[8] += j[0] * 2 / R.W; pe[9] += j[1] * 2 / R.H; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  P2.IVP.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); P2.CAM.value.copy(cam.position);
  gl.setRenderTarget(P2.A); gl.render(R.scene, cam); P2.D.value = P2.A.depthTexture;
  P2.ao.uniforms.uPS.value = .5 / Math.tan(cam.fov * Math.PI / 360); blit(P2.ao, P2.AO); P2.aob.uniforms.uA.value = P2.AO.texture; P2.aob.uniforms.uPx.value.set(2 / R.W, 2 / R.H); blit(P2.aob, P2.AOB);
  const f = P2.fog.uniforms, s1 = R.suns[1].shadow; f.uSteps.value = q.fogSteps; f.uSmOn.value = s1.map ? 1 : 0; f.uSM.value = s1.map ? s1.map.texture : null; f.uSMat.value.copy(s1.matrix); blit(P2.fog, P2.F0); P2.fogb.uniforms.uA.value = P2.F0.texture; P2.fogb.uniforms.uPx.value.set(2 / R.W, 2 / R.H); blit(P2.fogb, P2.F);
  const c = P2.comp.uniforms; c.uC.value = P2.A.texture; c.uA.value = P2.AOB.texture; c.uF.value = P2.F.texture; c.uPxH.value.set(2 / R.W, 2 / R.H); blit(P2.comp, P2.B);
  // lớp trong suốt: nước, mưa, hào quang. Nước cần ảnh nền nên đọc bản đã hoà sương từ khung trước đó của bước này
  if (R.over.children.length) { if (R.water) { R.water.uniforms.uScene.value = P2.A.texture; R.water.uniforms.uDepth.value = P2.D.value; R.water.uniforms.uFog.value = P2.F.texture; R.water.uniforms.uVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); R.water.uniforms.uIVP.value.copy(P2.IVP.value); R.water.uniforms.uPx.value.copy(P2.PX.value); R.water.uniforms.uSteps.value = q.ssr; } gl.autoClear = false; gl.setRenderTarget(P2.B); gl.render(R.over, cam); gl.autoClear = true; }
  const t = P2.taa.uniforms, his = R.frame & 1 ? P2.TA : P2.TB, out = R.frame & 1 ? P2.TB : P2.TA; t.uC.value = P2.B.texture; t.uHis.value = his.texture; t.uPVP.value.copy(_pvp); t.uMove.value.copy(R.playerPos.value).sub(_lastP); _lastP.copy(R.playerPos.value); t.uReset.value = P2.reset > 0 ? 1 : 0; P2.reset--; blit(P2.taa, out); _pvp.copy(_vp);
  let src = out.texture, sw = R.W, sh = R.H; const dn = P2.down.uniforms; P2.bl.forEach((b, i) => { dn.uC.value = src; dn.uPx.value.set(1 / sw, 1 / sh); dn.uFirst.value = i ? 0 : 1; blit(P2.down, b); src = b.texture; sw = b.width; sh = b.height; });
  const up = P2.up.uniforms; for (let i = P2.bl.length - 2; i >= 0; i--) { const s = i === P2.bl.length - 2 ? P2.bl[i + 1] : P2.bu[i + 1]; up.uC.value = s.texture; up.uB.value = P2.bl[i].texture; up.uPx.value.set(1 / s.width, 1 / s.height); blit(P2.up, P2.bu[i]); }
  const n = P2.fin.uniforms; n.uC.value = out.texture; n.uB.value = P2.bu[0].texture; n.uExpo.value = R.expo; n.uDof.value = opt.dof || 0; n.uFocus.value = opt.focus || 6; n.uSharp.value = lerp(.10, .17, clamp((1 - R.scale) * 2.5, 0, 1)); blit(P2.fin, null); timer.end();
}
// Đo thời gian card đồ hoạ để tự chỉnh độ phân giải dựng hình
const timer = {
  ms: 0, q: [], init() { const g = R.gl.getContext(); this.g = g; this.x = g.getExtension('EXT_disjoint_timer_query_webgl2'); },
  begin() { if (!this.x || this.q.length > 4 || R.frame % 3) return; this.cur = this.g.createQuery(); this.g.beginQuery(this.x.TIME_ELAPSED_EXT, this.cur); },
  end() { if (this.cur) { this.g.endQuery(this.x.TIME_ELAPSED_EXT); this.q.push(this.cur); this.cur = null; } while (this.q.length && this.g.getQueryParameter(this.q[0], this.g.QUERY_RESULT_AVAILABLE)) { const k = this.q.shift(), bad = this.g.getParameter(this.x.GPU_DISJOINT_EXT); if (!bad) { const v = this.g.getQueryParameter(k, this.g.QUERY_RESULT) / 1e6; this.ms = this.ms ? lerp(this.ms, v, .08) : v; } this.g.deleteQuery(k); } },
};
