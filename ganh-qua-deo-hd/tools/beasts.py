# Ngựa thồ và trâu: nặn bằng các mặt cắt dọc cơ thể, hoà khối thành một lưới liền, gắn khung xương. Hình do dự án tự dựng.
# Dùng: python beasts.py <thư mục xuất>
import bpy, bmesh, sys, os, math
from mathutils import Vector, Matrix
from mathutils.kdtree import KDTree
OUT = os.path.abspath(sys.argv[1]) + '/'
# Mỗi khối: danh sách mặt cắt (x, y trước, z cao, bán kính ngang, bán kính đứng). Trục +Y là phía trước.
def loft(bm, secs, n=18, sym=False):
    pts = [Vector(s[:3]) for s in secs]; rings = []
    for i, s in enumerate(secs):
        d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized(); side = Vector((1, 0, 0)); side = (side - d * side.dot(d)).normalized(); up = side.cross(d).normalized()
        rings.append([bm.verts.new(pts[i] + side * math.cos(a) * s[3] + up * math.sin(a) * s[4]) for a in [k / n * 2 * math.pi for k in range(n)]])
    for a, b in zip(rings, rings[1:]):
        for k in range(n): bm.faces.new((a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]))
    bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
def mirror(secs): return [(-s[0], *s[1:]) for s in secs]
def ball(bm, c, r):
    m = Matrix.Translation(c) @ Matrix.Diagonal((*r, 1)); bmesh.ops.create_uvsphere(bm, u_segments=18, v_segments=12, radius=1, matrix=m)
HORSE = dict(
  body=[(0,-.78,1.16,.07,.10),(0,-.72,1.17,.20,.21),(0,-.58,1.16,.265,.285),(0,-.40,1.14,.285,.30),(0,-.18,1.10,.275,.295),(0,.05,1.075,.28,.31),(0,.26,1.07,.27,.325),(0,.44,1.09,.245,.33),(0,.58,1.11,.205,.285),(0,.69,1.14,.155,.21),(0,.77,1.17,.09,.12)],
  neck=[(0,.26,1.20,.12,.17),(0,.42,1.24,.15,.25),(0,.56,1.32,.13,.245),(0,.70,1.45,.10,.195),(0,.82,1.60,.085,.155),(0,.90,1.72,.078,.125),(0,.95,1.79,.07,.10)],
  head=[(0,.86,1.80,.075,.085),(0,.95,1.78,.095,.125),(0,1.04,1.70,.092,.125),(0,1.13,1.60,.072,.095),(0,1.21,1.51,.058,.072),(0,1.28,1.43,.055,.062),(0,1.32,1.385,.045,.045)],
  fore=[(.13,.44,1.05,.10,.15),(.145,.45,.90,.092,.115),(.145,.45,.76,.072,.085),(.14,.45,.62,.054,.060),(.14,.455,.54,.054,.056),(.14,.45,.48,.042,.046),(.14,.45,.36,.031,.037),(.14,.45,.22,.031,.036),(.14,.455,.15,.041,.045),(.14,.485,.09,.036,.040),(.14,.50,.055,.050,.055),(.14,.505,.0,.060,.066)],
  hind=[(.13,-.52,1.12,.14,.23),(.155,-.50,.96,.125,.205),(.155,-.47,.82,.095,.15),(.15,-.50,.70,.066,.09),(.145,-.57,.60,.048,.062),(.145,-.61,.53,.046,.060),(.145,-.60,.45,.037,.046),(.145,-.585,.34,.032,.038),(.145,-.575,.22,.032,.038),(.145,-.565,.15,.041,.045),(.145,-.535,.09,.037,.040),(.145,-.52,.055,.050,.055),(.145,-.515,.0,.060,.066)],
  ear=[(.055,.90,1.86,.022,.030),(.065,.90,1.93,.026,.020),(.070,.905,1.99,.016,.012),(.070,.91,2.03,.004,.004)],
  balls=[((.075,1.0,1.70),(.035,.06,.055)),((.10,-.40,1.20),(.17,.22,.17)),((.11,.42,1.14),(.13,.16,.17)),((.03,1.285,1.44),(.022,.022,.022)),((0,1.27,1.375),(.038,.04,.028))],
  bones=dict(body=((0,-.1,1.12),(0,.4,1.12)), rump=((0,-.1,1.12),(0,-.7,1.12)), neck=((0,.45,1.22),(0,.90,1.72)), head=((0,.90,1.74),(0,1.3,1.4)), tail=((0,-.78,1.2),(0,-.9,.8))), voxel=.0165, target=9000)
BUFFALO = dict(
  body=[(0,-.92,1.02,.08,.12),(0,-.84,1.04,.24,.23),(0,-.68,1.05,.33,.31),(0,-.44,1.02,.38,.37),(0,-.15,.98,.42,.42),(0,.14,.97,.43,.43),(0,.40,1.00,.385,.43),(0,.60,1.03,.31,.39),(0,.74,1.04,.23,.30),(0,.84,1.05,.15,.20)],
  neck=[(0,.56,1.07,.24,.32),(0,.76,1.08,.195,.27),(0,.94,1.09,.16,.215),(0,1.06,1.11,.145,.18)],
  head=[(0,1.00,1.16,.13,.13),(0,1.10,1.13,.145,.155),(0,1.20,1.05,.13,.145),(0,1.30,.95,.105,.12),(0,1.39,.86,.09,.10),(0,1.46,.79,.088,.085),(0,1.50,.75,.07,.06)],
  fore=[(.19,.50,.92,.13,.19),(.20,.50,.76,.115,.145),(.20,.50,.62,.09,.105),(.195,.50,.50,.075,.08),(.195,.505,.44,.076,.078),(.195,.50,.36,.058,.062),(.195,.50,.24,.050,.055),(.195,.50,.16,.058,.062),(.195,.52,.09,.056,.060),(.195,.53,.05,.070,.078),(.195,.535,.0,.080,.088)],
  hind=[(.19,-.66,.98,.17,.25),(.21,-.63,.82,.145,.215),(.205,-.60,.68,.108,.155),(.20,-.64,.56,.078,.098),(.195,-.69,.48,.064,.078),(.195,-.69,.40,.056,.064),(.195,-.67,.28,.048,.054),(.195,-.66,.17,.056,.060),(.195,-.64,.10,.054,.058),(.195,-.625,.05,.070,.078),(.195,-.62,.0,.080,.088)],
  ear=[(.13,1.04,1.13,.028,.040),(.22,1.02,1.10,.030,.058),(.31,1.00,1.06,.022,.050),(.37,.985,1.03,.006,.012)],
  balls=[((.11,1.17,1.09),(.045,.06,.055)),((.16,-.58,1.10),(.19,.25,.17)),((.16,.52,1.06),(.19,.22,.24)),((.05,1.47,.80),(.034,.034,.03)),((0,.45,1.36),(.10,.26,.09))],
  bones=dict(body=((0,-.1,1.0),(0,.5,1.0)), rump=((0,-.1,1.0),(0,-.8,1.0)), neck=((0,.62,1.08),(0,1.02,1.12)), head=((0,1.04,1.13),(0,1.5,.77)), tail=((0,-.93,1.1),(0,-1.02,.6))), voxel=.02, target=9000)
def tube(bm, pts, radii, n=10):
    rings = []
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized(); a = d.cross(Vector((.31, .2, .93))).normalized(); b = d.cross(a); rings.append([bm.verts.new(p + (a * math.cos(t) + b * math.sin(t)) * radii[i]) for t in [k / n * 6.28318 for k in range(n)]])
    for x, y in zip(rings, rings[1:]):
        for k in range(n): bm.faces.new((x[k], x[(k + 1) % n], y[(k + 1) % n], y[k]))
    bm.faces.new(rings[-1])
def build(name, D):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; bm = bmesh.new()
    for k in ('body', 'neck', 'head'): loft(bm, D[k], 26)
    for k in ('fore', 'hind', 'ear'): loft(bm, D[k], 16); loft(bm, mirror(D[k]), 16)
    for c, r in D['balls']:
        ball(bm, c, r)
        if c[0]: ball(bm, (-c[0], c[1], c[2]), r)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('skin', me); sc.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True)
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = D['voxel']; m.use_smooth_shade = True; s = o.modifiers.new('s', 'SMOOTH'); s.factor = .5; s.iterations = 11; d = o.modifiers.new('d', 'DECIMATE'); bpy.context.view_layer.update()
    ev = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); d.ratio = 1; n = len(ev.data.polygons) * 2; d.ratio = min(1, D['target'] / n)
    for x in ('r', 's', 'd'): bpy.ops.object.modifier_apply(modifier=x)
    # xương chân lấy theo mặt cắt
    B = dict(D['bones']); f = D['fore']; h = D['hind']
    P3 = lambda s, k: (s[0] * k, s[1], s[2])
    fk = 4; hk = 5; fp = len(f) - 4; hp = len(h) - 4
    for sfx, k in (('l', 1), ('r', -1)): B['fore1_' + sfx] = (P3(f[1], k), P3(f[fk], k)); B['fore2_' + sfx] = (P3(f[fk], k), P3(f[fp], k)); B['fore3_' + sfx] = (P3(f[fp], k), P3(f[-1], k)); B['hind1_' + sfx] = (P3(h[1], k), P3(h[hk], k)); B['hind2_' + sfx] = (P3(h[hk], k), P3(h[hp], k)); B['hind3_' + sfx] = (P3(h[hp], k), P3(h[-1], k))
    par = dict(rump='body', neck='body', head='neck', tail='rump'); 
    for s_ in 'lr': par.update({'fore1_' + s_: 'body', 'fore2_' + s_: 'fore1_' + s_, 'fore3_' + s_: 'fore2_' + s_, 'hind1_' + s_: 'rump', 'hind2_' + s_: 'hind1_' + s_, 'hind3_' + s_: 'hind2_' + s_})
    ad = bpy.data.armatures.new('rig'); rig = bpy.data.objects.new('rig', ad); sc.collection.objects.link(rig); bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
    for k, (a, b) in B.items(): e = ad.edit_bones.new(k); e.head = a; e.tail = b
    for k, p in par.items(): ad.edit_bones[k].parent = ad.edit_bones[p]
    bpy.ops.object.mode_set(mode='OBJECT')
    extra = []
    # bờm, đuôi (dải lông), sừng, móng, mắt
    if name == 'buffalo':
        bm = bmesh.new()
        for k in (1, -1):
            a, b, c, e = [Vector((x * k, y, z)) for x, y, z in ((.10, 1.05, 1.235), (.58, .98, 1.26), (.66, .55, 1.40), (.36, .36, 1.50))]; pts = []; rad = []
            for i in range(19): t = i / 18; pts.append(a * (1 - t) ** 3 + b * 3 * t * (1 - t) ** 2 + c * 3 * t * t * (1 - t) + e * t ** 3); rad.append((.066 * (1 - t) ** .75 + .006) * (1 + .05 * math.sin(i * 2.4)))
            tube(bm, pts, rad, 12)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); m = bpy.data.meshes.new('horn'); bm.to_mesh(m); bm.free(); x = bpy.data.objects.new('horn', m); extra.append((x, 'head'))
    bm = bmesh.new()
    for k in (1, -1): c = (.088 * k, 1.035, 1.735) if name == 'horse' else (.128 * k, 1.185, 1.10); bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=.021 if name == 'horse' else .024, matrix=Matrix.Translation(c))
    m = bpy.data.meshes.new('eye'); bm.to_mesh(m); bm.free(); x = bpy.data.objects.new('eye', m); extra.append((x, 'head'))
    bm = bmesh.new(); uvl = bm.loops.layers.uv.new('uv'); import random; random.seed(4)
    def card(p0, d, L, w, side, droop, segs=4):
        prev = None; p = Vector(p0); v = Vector(d).normalized(); u0 = random.choice((0, .25, .5, .75)); sd = Vector(side).normalized()
        for i in range(segs + 1):
            t = i / segs; q = (bm.verts.new(p - sd * w / 2), bm.verts.new(p + sd * w / 2))
            if prev:
                fc = bm.faces.new((prev[0], prev[1], q[1], q[0]))
                for lp, (uu, vv) in zip(fc.loops, ((u0, 1 - (t - 1 / segs)), (u0 + .25, 1 - (t - 1 / segs)), (u0 + .25, 1 - t), (u0, 1 - t))): lp[uvl].uv = (uu, vv)
            prev = q; p = p + v * L / segs; v = (v + Vector((0, 0, -droop / segs))).normalized()
    if name == 'horse':
        crest = [Vector((0, y, z)) for y, z in ((.44, 1.45), (.56, 1.56), (.68, 1.66), (.78, 1.77), (.85, 1.85), (.92, 1.90))]
        for i in range(74):
            t = i / 73 * 4.999; k = int(t); p = crest[k].lerp(crest[k + 1], t - k); s_ = 1 if random.random() < .84 else -1; card(p + Vector((0, 0, .012)), (.75 * s_, random.uniform(-.25, .12), .28), random.uniform(.24, .36), .085, (0, 1, .55 + random.uniform(-.2, .2)), 3.4)
        for i in range(12): card((random.uniform(-.03, .03), .93, 1.885), (random.uniform(-.25, .25), .8, .1), random.uniform(.18, .27), .06, (1, random.uniform(-.4, .4), 0), 2.6)
    nt = 34 if name == 'horse' else 12; z0 = 1.2 if name == 'horse' else .62; y0 = -.80 if name == 'horse' else -1.03
    for i in range(nt): a = random.uniform(0, 6.28); card((math.cos(a) * .025, y0 + math.sin(a) * .025, z0 + (random.uniform(-.12, .02) if name == 'horse' else 0)), (math.cos(a) * .10, -.32 if name == 'horse' else math.sin(a) * .1, -.35 if name == 'horse' else -1), random.uniform(.62, .86) if name == 'horse' else random.uniform(.18, .28), .10 if name == 'horse' else .05, (math.cos(a + 1.57), math.sin(a + 1.57), 0), 2.8, 5)
    m = bpy.data.meshes.new('hair'); bm.to_mesh(m); bm.free(); hair = bpy.data.objects.new('hair', m)
    if name == 'buffalo':
        bm = bmesh.new(); tube(bm, [Vector((0, -.90 - .13 * math.sin(i / 8 * 1.4), 1.13 - i / 8 * .52)) for i in range(9)], [.036 - i * .0026 for i in range(9)], 8); m = bpy.data.meshes.new('tailskin'); bm.to_mesh(m); bm.free(); x = bpy.data.objects.new('tailskin', m); extra.append((x, 'tail'))
    # trọng số: theo khoảng cách tới đoạn xương, làm mượt
    segs = {k: (Vector(a), Vector(b)) for k, (a, b) in B.items()}
    def dseg(p, k): a, b = segs[k]; t = max(0, min(1, (p - a).dot(b - a) / (b - a).length_squared)); return (p - (a + (b - a) * t)).length
    def skin(ob, fixed=None):
        if ob.name not in sc.collection.objects: sc.collection.objects.link(ob)
        vg = {k: ob.vertex_groups.new(name=k) for k in B}
        for v in ob.data.vertices:
            p = v.co
            if fixed: w = {fixed: 1}
            else:
                ids = [k for k in B if k != 'tail' or ob.name == 'hair' and p.y < -.6]; s_ = 'l' if p.x > 0 else 'r'; ids = [k for k in ids if '_' not in k or k.endswith(s_)]
                bodyR = {'body': .24, 'rump': .24, 'neck': .10}; ds = {k: max(.004, dseg(p, k) - bodyR.get(k, 0) * (1 if name == 'horse' else 1.35)) for k in ids}
                if p.z < (f[2][2] - .02): ds = {k: v2 for k, v2 in ds.items() if '_' in k or k in ('head', 'tail')} or ds
                w = {k: 1 / v2 ** 3.2 for k, v2 in ds.items()}
                if ob.name == 'hair': w = {'tail': 1} if p.y < -.6 else {k: 1 / max(.01, dseg(p, k)) ** 4 for k in ('neck', 'head')}
            top = sorted(w.items(), key=lambda x: -x[1])[:4]; tot = sum(x[1] for x in top)
            for k, x in top: vg[k].add([v.index], x / tot, 'REPLACE')
        ob.parent = rig; md = ob.modifiers.new('a', 'ARMATURE'); md.object = rig
        for p in ob.data.polygons: p.use_smooth = True
        mt = bpy.data.materials.new(ob.name); ob.data.materials.append(mt)
    skin(o); skin(hair)
    for x, k in extra: skin(x, k)
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.export_scene.gltf(filepath=OUT + name + '.glb', export_format='GLB', use_selection=True, export_materials='PLACEHOLDER', export_animations=False, export_vertex_color='NONE')
    print('DONE', name, [(x.name, len(x.data.vertices), len(x.data.polygons)) for x in bpy.data.objects if x.type == 'MESH'], os.path.getsize(OUT + name + '.glb') // 1024, 'KB')
    # ảnh kiểm tra
    if len(sys.argv) > 2:
        sc.render.engine = 'CYCLES'; sc.cycles.samples = 10; sc.cycles.use_denoising = True; sc.render.resolution_x = 900; sc.render.resolution_y = 560; cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); cam.lens = 60; co.location = (4.6, 2.2, 1.7); co.rotation_euler = (Vector((0, .15, .95)) - co.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = co
        l = bpy.data.lights.new('l', 'SUN'); l.energy = 3.5; lo = bpy.data.objects.new('l', l); lo.rotation_euler = (.7, .5, .3); sc.collection.objects.link(lo); w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.6, .7, .8, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .6
        sc.render.filepath = sys.argv[2] + name + '.png'; bpy.ops.render.render(write_still=True)
build('horse', HORSE); build('buffalo', BUFFALO)
