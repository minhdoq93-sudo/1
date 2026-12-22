// Dựng hình người, ngựa, trâu, thúng và hàng; kèm dáng chuyển động.
const partMesh = parts => { const m = new THREE.Mesh(merge(parts), MAT.prop); m.castShadow = true; return m; };
const joint = (parent, x, y, z, parts) => { const g = new THREE.Group(); g.position.set(x, y, z); if (parts) g.add(partMesh(parts)); parent.add(g); return g; };

function makePerson(o) {
  const root = new THREE.Group(), body = joint(root, 0, .92, 0), skin = o.skin || 0xb97f58, coat = o.coat, trim = o.trim || 0xd8352a, pants = o.pants || 0x232a4a;
  const torso = joint(body, 0, 0, 0, [
    [lathe([[.24, -.2], [.21, 0], [.17, .1], [.2, .34], [.185, .48], [.07, .55]], 12), coat, TRS(0, 0, 0, 0, 0, 0, 1, 1, .74)],
    [lathe([[.245, -.2], [.236, -.12]], 12), trim, TRS(0, 0, 0, 0, 0, 0, 1.02, 1, .76)], [lathe([[.232, -.1], [.228, -.07]], 12), 0xf2d48a, TRS(0, 0, 0, 0, 0, 0, 1.02, 1, .76)],
    [lathe([[.19, .04], [.185, .15]], 12), trim, TRS(0, 0, 0, 0, 0, 0, 1.02, 1, .78)], [box(.07, .36, .02), trim, TRS(.03, .3, .135, -.06, 0, .12)], [cyl(.055, .06, .12, 8), skin, TRS(0, .57, 0)],
  ]);
  const hat = o.hat === 'turban'
    ? [[lathe([[.13, .1], [.185, .13], [.19, .2], [.14, .25], [.02, .26]], 14), o.hatCol || 0x1f2850], [new THREE.TorusGeometry(.165, .035, 6, 16), trim, TRS(0, .16, 0, Math.PI / 2 - .12, 0, 0)]]
    : [[lathe([[.36, .1], [.34, .115], [.17, .25], [.015, .385]], 18), 0xcdb274, TRS(0, 0, 0), 0xf0dfae], [lathe([[.35, .098], [.02, .2]], 18), 0x9f8450], [box(.012, .26, .012), trim, TRS(.13, .02, .04)], [box(.012, .26, .012), trim, TRS(-.13, .02, .04)]];
  const head = joint(torso, 0, .7, 0, [[ball(.125, 14, 10), skin, TRS(0, .03, 0, 0, 0, 0, .95, 1.12, 1)], [ball(.135, 12, 8), o.hair || 0x1d1a1e, TRS(0, .06, -.025, 0, 0, 0, .98, 1.06, .95)], [ball(.03, 6, 5), skin, TRS(0, .01, .125)],
    [ball(.014, 6, 5), 0x15110f, TRS(.045, .045, .114)], [ball(.014, 6, 5), 0x15110f, TRS(-.045, .045, .114)], ...hat]);
  if (o.basketBack) torso.add(partMesh([[lathe([[.12, 0], [.17, .2], [.2, .42]], 10), 0xa27f4a, TRS(0, .02, -.27), 0xd0ad6c]]));
  const arm = s => { const up = joint(torso, s * .205, .43, 0, [[cyl(.058, .05, .3, 8), coat, TRS(0, -.14, 0)], [ball(.066, 8, 6), coat]]), low = joint(up, 0, -.28, 0, [[cyl(.055, .06, .17, 8), coat, TRS(0, -.07, 0)], [cyl(.062, .064, .035, 8), trim, TRS(0, -.15, 0)], [cyl(.034, .03, .13, 7), skin, TRS(0, -.21, 0)], [ball(.042, 7, 6), skin, TRS(0, -.29, 0)]]); return { up, low }; };
  const leg = s => { const up = joint(body, s * .095, -.08, 0, [[cyl(.095, .075, .42, 8), pants, TRS(0, -.2, 0)]]), low = joint(up, 0, -.41, 0, [[cyl(.075, .058, .2, 8), pants, TRS(0, -.07, 0)], [cyl(.056, .046, .27, 8), 0xd9cfb8, TRS(0, -.25, 0)], [cyl(.062, .06, .03, 8), trim, TRS(0, -.14, 0)], [box(.09, .06, .24), 0x6e4a2f, TRS(0, -.4, .045)]]); return { up, low }; };
  return { root, body, torso, head, aL: arm(1), aR: arm(-1), lL: leg(1), lR: leg(-1), t: Math.random() * 9 };
}

function goodMesh(type) {
  const g = GOODS[type], c = g.col;
  if (g.shape === 'sack') return partMesh([[ball(.2, 10, 8), c, TRS(0, .16, 0, 0, 0, 0, 1, .85, .82)], [cyl(.08, .05, .1, 7), c, TRS(0, .36, 0)], [cyl(.055, .055, .03, 7), 0xb5452f, TRS(0, .32, 0)]]);
  if (g.shape === 'jar') return partMesh([[lathe([[.09, 0], [.17, .1], [.19, .22], [.12, .35], [.1, .4], [.12, .42]], 12), c, TRS()], [lathe([[.185, .17], [.192, .22]], 12), 0x2f4f8f], [cyl(.1, .1, .03, 10), 0xc9a765, TRS(0, .42, 0)]]);
  if (g.shape === 'lamp') return partMesh([[ball(.17, 10, 8), c, TRS(0, .18, 0, 0, 0, 0, 1, 1.1, 1)], [cyl(.07, .07, .04, 8), 0xf2c14e, TRS(0, .37, 0)], [cyl(.07, .07, .04, 8), 0xf2c14e, TRS(0, 0, 0)]]);
  if (g.shape === 'drum') return partMesh([[lathe([[.31, 0], [.24, .14], [.22, .24], [.31, .34], [.33, .42], [.32, .45]], 18), c, TRS(), 0xc79a4a], [cyl(.32, .32, .02, 18), 0xd6ab58, TRS(0, .455, 0)], [new THREE.TorusGeometry(.2, .012, 4, 18), 0x7d5f29, TRS(0, .468, 0, Math.PI / 2, 0, 0)], [cyl(.06, .06, .02, 8), 0xf2d48a, TRS(0, .47, 0)]]);
  return partMesh([[box(.32, .24, .26), c, TRS(0, .12, 0)], [box(.33, .03, .27), 0xd9c48f, TRS(0, .12, 0)], [box(.03, .25, .27), 0xd9c48f, TRS(0, .12, 0)]]);
}

// Đòn gánh: cong hai đầu, mỗi đầu treo một thúng đu đưa.
function makePole() {
  const g = new THREE.Group(), curveP = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-1.22, -.09, 0), new THREE.Vector3(0, .13, 0), new THREE.Vector3(1.22, -.09, 0));
  const pole = g.pole = new THREE.Mesh(merge([[new THREE.TubeGeometry(curveP, 18, .034, 6), 0xc49a4e], [cyl(.05, .05, .05, 8), 0xd8352a, TRS(1.08, -.05, 0, 0, 0, 1.5)], [cyl(.05, .05, .05, 8), 0xd8352a, TRS(-1.08, -.05, 0, 0, 0, 1.5)]]), MAT.prop); pole.castShadow = true; g.add(pole);
  g.sides = [1, -1].map(s => {
    const h = joint(g, s * 1.15, -.07, 0), P = [[lathe([[.02, 0], [.24, .02], [.32, .16], [.37, .32], [.385, .34], [.36, .33], [.3, .16], [.22, .05], [.02, .04]], 16), 0x9c7740, TRS(0, -1.02, 0), 0xdcb873], [new THREE.TorusGeometry(.375, .022, 5, 20), 0x7b5a2e, TRS(0, -.69, 0, Math.PI / 2, 0, 0)], [new THREE.TorusGeometry(.33, .012, 4, 20), 0xd8352a, TRS(0, -.85, 0, Math.PI / 2, 0, 0)]];
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .785, c = new THREE.Vector3(Math.cos(a) * .37, -.69, Math.sin(a) * .37), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), c.clone().normalize()); P.push([cyl(.009, .009, c.length(), 4), 0xe2cf9d, new THREE.Matrix4().compose(c.multiplyScalar(.5), q, new THREE.Vector3(1, 1, 1))]); }
    h.add(partMesh(P)); h.goods = new THREE.Group(); h.goods.position.y = -.99; h.add(h.goods); return h;
  });
  return g;
}
function fillBasket(side, types) {
  while (side.goods.children.length) { const c = side.goods.children[0]; c.geometry.dispose(); side.goods.remove(c); }
  const slots = [[0, 0, 0], [.13, .16, .06], [-.13, .18, -.04], [0, .36, .05], [.1, .42, -.1], [-.1, .5, .02]];
  types.forEach((t, i) => { const m = goodMesh(t), s = types.length === 1 ? slots[0] : slots[(i + (types.length > 1 ? 1 : 0)) % 6]; m.position.set(...s); if (types.length > 1) m.position.y = Math.floor(i / 2) * .27; m.rotation.y = i * 1.3; side.goods.add(m); });
}

function poseWalk(p, phase, amt, run, carry, crouch) {
  const s = Math.sin(phase), c = Math.cos(phase), A = (.52 + run * .38) * amt;
  p.lL.up.rotation.x = -s * A - crouch * .85; p.lR.up.rotation.x = s * A - crouch * .85;
  p.lL.low.rotation.x = Math.max(0, c) * (.75 + run * .6) * amt + .06 + crouch * 1.35; p.lR.low.rotation.x = Math.max(0, -c) * (.75 + run * .6) * amt + .06 + crouch * 1.35;
  p.body.position.y = .92 + Math.abs(c) * .045 * amt - .02 * amt - crouch * .27; p.torso.rotation.y = s * .09 * amt; p.torso.rotation.x = .04 + run * .17 * amt + carry * .07 + crouch * .28;
  p.head.rotation.x = -p.torso.rotation.x * .6;
  if (carry) { for (const [a, sg] of [[p.aL, 1], [p.aR, -1]]) { a.up.rotation.set(-.28, 0, sg * 1.22); a.low.rotation.set(-.2, 0, sg * 1.5); } }
  else { p.aL.up.rotation.set(s * A * .8, 0, .1); p.aR.up.rotation.set(-s * A * .8, 0, -.1); p.aL.low.rotation.set(-.25 - run * .8 * amt, 0, 0); p.aR.low.rotation.set(-.25 - run * .8 * amt, 0, 0); }
}

function makeBeast(kind) {
  const horse = kind === 'horse', c = horse ? 0x8a5a38 : 0x39343a, c2 = horse ? 0xa8754a : 0x565058, root = new THREE.Group(), body = joint(root, 0, horse ? 1.12 : 1, 0);
  body.add(partMesh([[ball(.42, 14, 10), c, TRS(0, 0, -.02, 0, 0, 0, horse ? .78 : 1.05, horse ? .84 : 1, 1.75), c2], [ball(.36, 10, 8), c, TRS(0, .03, .5, 0, 0, 0, horse ? .8 : 1.1, .98, .9)], [ball(.37, 10, 8), c, TRS(0, .05, -.48, 0, 0, 0, horse ? .82 : 1.05, .95, .9)],
    ...(horse ? [[box(.6, .06, .6), 0xd8352a, TRS(0, .35, 0)], [box(.64, .3, .5), 0x2c3a78, TRS(0, .2, 0)], [box(.65, .04, .51), 0xf2d48a, TRS(0, .09, 0)]] : [])]));
  const neck = joint(body, 0, horse ? .16 : .08, .72), head = joint(neck, 0, horse ? .62 : .1, horse ? .3 : .42);
  if (horse) { neck.add(partMesh([[cyl(.12, .22, .8, 8), c, TRS(0, .3, .12, .5, 0, 0)], [box(.05, .8, .16), 0x2a1c16, TRS(0, .42, .02, .5, 0, 0)]])); head.add(partMesh([[ball(.15, 10, 8), c, TRS(0, .04, .03)], [cyl(.075, .13, .42, 8), c, TRS(0, -.05, .22, 1.95, 0, 0)], [ball(.08, 8, 6), 0x4a3024, TRS(0, -.13, .42)], [new THREE.ConeGeometry(.04, .14, 5), c, TRS(.07, .2, 0)], [new THREE.ConeGeometry(.04, .14, 5), c, TRS(-.07, .2, 0)], [ball(.02, 5, 4), 0x0c0908, TRS(.12, .07, .1)], [ball(.02, 5, 4), 0x0c0908, TRS(-.12, .07, .1)], [new THREE.TorusGeometry(.115, .012, 4, 12), 0xd8352a, TRS(0, -.04, .2, .35, 0, 0)]])); }
  else { neck.add(partMesh([[cyl(.2, .3, .5, 8), c, TRS(0, .04, .16, 1.4, 0, 0)]])); const H = [[ball(.2, 10, 8), c, TRS(0, 0, .02, 0, 0, 0, 1, .95, 1)], [cyl(.11, .17, .36, 8), c2, TRS(0, -.09, .22, 1.95, 0, 0)], [ball(.1, 8, 6), 0x1f1b1e, TRS(0, -.17, .38)], [ball(.022, 5, 4), 0xf5e6c8, TRS(.15, .04, .1)], [ball(.022, 5, 4), 0xf5e6c8, TRS(-.15, .04, .1)]]; for (const s of [-1, 1]) { const cv = new THREE.QuadraticBezierCurve3(new THREE.Vector3(s * .12, .13, 0), new THREE.Vector3(s * .7, .12, -.1), new THREE.Vector3(s * .56, .52, -.34)); H.push([new THREE.TubeGeometry(cv, 8, .045, 6), 0x8b8178], [new THREE.ConeGeometry(.045, .16, 6), 0x5b544f, TRS(s * .54, .57, -.38, -.5, 0, s * .3)]); } head.add(partMesh(H)); }
  const L = horse ? 1.12 : 1, legs = [[.2, .5], [-.2, .5], [.2, -.55], [-.2, -.55]].map(([x, z]) => { const up = joint(body, x, -.12, z, [[cyl(.11, .075, L * .46, 7), c, TRS(0, -L * .2, 0)]]), low = joint(up, 0, -L * .43, 0, [[cyl(.065, .05, L * .42, 7), horse ? 0x3a261c : c, TRS(0, -L * .19, 0)], [cyl(.065, .08, .09, 7), 0x1d1715, TRS(0, -L * .41, 0)]]); return { up, low }; });
  const tail = joint(body, 0, .12, -.82, [[cyl(.05, horse ? .1 : .03, horse ? .7 : .6, 6), horse ? 0x2a1c16 : c, TRS(0, -.32, -.06, .18, 0, 0)]]);
  return { root, body, neck, head, legs, tail, phase: Math.random() * 6, L };
}
function poseBeast(b, amt, run, dt) {
  b.phase += dt * (5 + run * 6.5) * amt; const o = run > .5 ? [0, .5, 3.2, 3.7] : [0, 3.14, 4.7, 1.57];
  b.legs.forEach((l, i) => { const s = Math.sin(b.phase + o[i]), c = Math.cos(b.phase + o[i]); l.up.rotation.x = -s * (.4 + run * .35) * amt; l.low.rotation.x = Math.max(0, c) * (.7 + run * .5) * amt; });
  b.body.position.y = b.L + Math.sin(b.phase * (run > .5 ? 1 : 2)) * (.02 + run * .07) * amt; b.body.rotation.x = Math.cos(b.phase) * .05 * run * amt; b.neck.rotation.x = Math.sin(b.phase) * .06 * amt + (b.graze || 0) * .9; b.tail.rotation.z = Math.sin(R.time.value * 1.6 + b.phase) * .25; b.tail.rotation.x = run * .6 * amt;
}
