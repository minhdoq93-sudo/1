# Dựng bảy nhân vật bằng Blender + MPFB (người, tóc, da, quần áo: MakeHuman, CC0) rồi xuất GLB có khung xương.
# Dùng: python people.py <thư mục gói MakeHuman> <thư mục xuất>
import bpy, bmesh, sys, os, json, math
from mathutils import Vector, Matrix
import addon_utils; addon_utils.enable('bl_ext.user_default.mpfb', default_set=True)
from bl_ext.user_default.mpfb.services.humanservice import HumanService as HS
from bl_ext.user_default.mpfb.services.targetservice import TargetService as TS
SRC, OUT = [os.path.abspath(p) + '/' for p in sys.argv[1:3]]; os.makedirs(OUT, exist_ok=True)
SY = SRC + 'makehuman_system_assets_cc0/'
KIM = SRC + 'dress01_cc0/clothes/mindfront_kimono/mindfront_kimono.mhclo'; PAN = SRC + 'pants01_cc0/clothes/toigo_harem_pants/toigo_harem_pants.mhclo'; FLAT = SRC + 'shoes01_cc0/clothes/toigo_ballet_flats/toigo_ballet_flats.mhclo'
F = dict(gender=0.0, muscle=.55, weight=.5, height=.5, cupsize=.25, firmness=.6, proportions=.65)
M = dict(gender=1.0, muscle=.6, weight=.48, height=.42, proportions=.55)
P = {
    'may':  dict(m={**F, 'age': .5, 'height': .56},                skin='young_asian_female',     hair='braid01',    hem=.50),
    'lua':  dict(m={**F, 'age': .88, 'weight': .58}, skin='old_asian_female',      hair='ponytail01', hem=.44),
    'sinh': dict(m={**M, 'age': .9, 'weight': .4},  skin='old_asian_male',         hair='short02',    hem=.48),
    'tho':  dict(m={**F, 'age': .55, 'weight': .45}, skin='middleage_asian_female', hair='bob01',     hem=.50),
    'van':  dict(m={**M, 'age': .62},               skin='middleage_asian_male',   hair='short02',    hem=.49),
    'pao':  dict(m={**F, 'age': .7, 'weight': .55},  skin='middleage_asian_female', hair='ponytail01', hem=.43),
    'tram': dict(m={**M, 'age': .95, 'weight': .42}, skin='old_asian_male',        hair='short02',    hem=.42),
}
only = sys.argv[3].split(',') if len(sys.argv) > 3 else P
for name in only:
    c = P[name]; bpy.ops.wm.read_factory_settings(use_empty=True); addon_utils.enable('bl_ext.user_default.mpfb', default_set=True)
    d = TS.get_default_macro_info_dict(); d.update(c['m']); d['race'] = {'asian': 1.0, 'caucasian': 0.0, 'african': 0.0}
    b = HS.create_human(mask_helpers=True, detailed_helpers=True, extra_vertex_groups=True, feet_on_ground=True, scale=0.1, macro_detail_dict=d); b.name = 'body'
    TS.bake_targets(b); bpy.context.view_layer.update(); HS.add_builtin_rig(b, 'game_engine')
    parts = {}
    def add(key, path, t):
        before = set(bpy.data.objects); HS.add_mhclo_asset(path, b, asset_type=t, subdiv_levels=0, material_type='GAMEENGINE'); o = [x for x in bpy.data.objects if x not in before and x.type == 'MESH'][0]; o.name = key; parts[key] = o
    add('eyes', SY + 'eyes/low-poly/low-poly.mhclo', 'Eyes'); add('brows', SY + 'eyebrows/eyebrow001/eyebrow001.mhclo', 'Eyebrows'); add('lashes', SY + 'eyelashes/eyelashes01/eyelashes01.mhclo', 'Eyelashes')
    add('hair', SY + f"hair/{c['hair']}/{c['hair']}.mhclo", 'Hair'); add('pants', PAN, 'Clothes'); add('tunic', KIM, 'Clothes'); add('shoes', FLAT, 'Clothes')
    rig = b.parent if b.parent and b.parent.type == 'ARMATURE' else [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
    bpy.context.view_layer.update(); ev = b.evaluated_get(bpy.context.evaluated_depsgraph_get()); H = max((b.matrix_world @ v.co).z for v in ev.to_mesh().vertices)
    # cắt tà áo tới đùi, ép ống quần dưới gối thành xà cạp
    t = parts['tunic']; inv = t.matrix_world.inverted(); bm = bmesh.new(); bm.from_mesh(t.data); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=inv @ Vector((0, 0, H * c['hem'])), plane_no=(inv.to_3x3() @ Vector((0, 0, 1))).normalized(), clear_inner=True); bm.to_mesh(t.data); bm.free()
    bones = {x.name: (rig.matrix_world @ x.head_local, rig.matrix_world @ x.tail_local) for x in rig.data.bones}; q = parts['pants']; mw = q.matrix_world; im = mw.inverted()
    for v in q.data.vertices:
        w = mw @ v.co; s = 'l' if w.x > 0 else 'r'; k, a = bones['calf_' + s]; tt = (w - k).dot(a - k) / (a - k).length_squared
        if tt > 0: ax = k + (a - k) * tt; f = 1 - .36 * min(1, tt / .22); w = ax + (w - ax) * f; v.co = im @ w
    # tà áo xoè nhẹ khỏi quần
    for v in t.data.vertices:
        w = t.matrix_world @ v.co; h = w.z / H
        if h < .6 and abs(w.x) < .3: k = (.6 - h) * .55; w.x *= 1 + k * .5; w.y = w.y * (1 + k) ; v.co = t.matrix_world.inverted() @ w
    for o in [b, *parts.values()]:
        for p in o.data.polygons: p.use_smooth = True
        o.data.materials.clear(); m = bpy.data.materials.new(o.name); o.data.materials.append(m)
    if b.data.shape_keys:   # gộp hình dáng vào lưới
        bpy.context.view_layer.objects.active = b; bpy.ops.object.shape_key_remove(all=True, apply_mix=True)
    # dồn mọi dịch chuyển của vật thể vào dữ liệu, để gốc khung xương trùng mặt đất
    bpy.context.view_layer.update(); print('LOC', name, {k: tuple(round(v, 2) for v in rig.data.bones[k].head_local) for k in ('head', 'thigh_l', 'foot_l')})
    mws = {o: o.matrix_world.copy() for o in [rig, b, *parts.values()]}
    for o in [b, *parts.values()]: o.parent = None
    rig.data.transform(mws[rig]); rig.matrix_world = Matrix.Identity(4)
    for o in [b, *parts.values()]:
        o.data.transform(mws[o]); o.matrix_world = Matrix.Identity(4); o.parent = rig; o.matrix_parent_inverse = Matrix.Identity(4)
    bpy.context.view_layer.update()
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=OUT + name + '.glb', export_format='GLB', use_selection=True, export_apply=True, export_animations=False, export_materials='PLACEHOLDER', export_skins=True, export_tangents=False, export_vertex_color='NONE', export_def_bones=False)
    print('DONE', name, round(H, 3), {o.name: len(o.data.vertices) for o in [b, *parts.values()]}, len(rig.data.bones), os.path.getsize(OUT + name + '.glb') // 1024, 'KB'); 
    if name == 'may': print('BONES', [(x.name, x.parent.name if x.parent else None) for x in rig.data.bones])
