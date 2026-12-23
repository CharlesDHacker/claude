# Reference-style Luffy in Blender: simple smooth meshes + hand-painted textures + soft light + Freestyle ink.
# Run: bpyenv/bin/python blender/luffy.py <outdir> [view ...]   views: front, q34, side, close
import bpy, bmesh, math, sys, os
from mathutils import Vector, Euler
HERE = os.path.dirname(os.path.abspath(__file__)); TEX = os.path.join(HERE, 'tex')
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp'; VIEWS = sys.argv[2:] or ['front']
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
INK = (0.012, 0.008, 0.025)

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c) + (1,)

# ---------- materials: painted colour (edge darkening + brush noise), optional projected decal ----------
def mixc(nt, fac, a, b, blend='MIX'):
    n = nt.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = blend
    ins = [i for i in n.inputs if i.type == 'RGBA']
    for sock, v in ((n.inputs[0], fac), (ins[0], a), (ins[1], b)):
        if isinstance(v, (int, float)): sock.default_value = v
        elif isinstance(v, tuple): sock.default_value = v
        else: nt.links.new(v, sock)
    return [o for o in n.outputs if o.type == 'RGBA'][0]

def mat(name, col, edge=.5, noise=.05, decal=None, strokes=(5, 5, 9), straw=False, dark=None):
    m = bpy.data.materials.new(name); nt = m.node_tree; N = nt.nodes; L = nt.links
    bsdf = N['Principled BSDF']; bsdf.inputs['Roughness'].default_value = 1; bsdf.inputs['Specular IOR Level'].default_value = .05
    tc = N.new('ShaderNodeTexCoord'); base = srgb(col) if isinstance(col, str) else col
    cur = None
    rgb = N.new('ShaderNodeRGB'); rgb.outputs[0].default_value = base; cur = rgb.outputs[0]
    if decal:
        img, sx, sz = decal; im = N.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(os.path.join(TEX, img)); im.extension = 'CLIP'; im.interpolation = 'Cubic'
        sep = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sep.inputs[0])
        mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY_ADD'; L.new(sep.outputs[0], mu.inputs[0]); mu.inputs[1].default_value = 1 / sx; mu.inputs[2].default_value = .5
        mv = N.new('ShaderNodeMath'); mv.operation = 'MULTIPLY_ADD'; L.new(sep.outputs[2], mv.inputs[0]); mv.inputs[1].default_value = 1 / sz; mv.inputs[2].default_value = .5
        cb = N.new('ShaderNodeCombineXYZ'); L.new(mu.outputs[0], cb.inputs[0]); L.new(mv.outputs[0], cb.inputs[1]); L.new(cb.outputs[0], im.inputs[0])
        # only on the front-facing side of the mesh
        sn = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Normal'], sn.inputs[0])
        fm = N.new('ShaderNodeMapRange'); L.new(sn.outputs[1], fm.inputs[0]); fm.inputs[1].default_value = -.25; fm.inputs[2].default_value = -.45; fm.inputs[3].default_value = 0; fm.inputs[4].default_value = 1
        fa = N.new('ShaderNodeMath'); fa.operation = 'MULTIPLY'; L.new(im.outputs['Alpha'], fa.inputs[0]); L.new(fm.outputs[0], fa.inputs[1])
        cur = mixc(nt, fa.outputs[0], cur, im.outputs['Color'])
    # brush strokes: stretched noise modulates the value a little
    mp = N.new('ShaderNodeMapping'); L.new(tc.outputs['Object'], mp.inputs[0]); mp.inputs['Scale'].default_value = strokes; mp.inputs['Rotation'].default_value = (0, .5, .3)
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.0; nz.inputs['Detail'].default_value = 2; nz.inputs['Distortion'].default_value = 1.2; L.new(mp.outputs[0], nz.inputs['Vector'])
    nr = N.new('ShaderNodeMapRange'); L.new(nz.outputs['Fac'], nr.inputs[0]); nr.inputs[1].default_value = .3; nr.inputs[2].default_value = .7; nr.inputs[3].default_value = 1 - noise; nr.inputs[4].default_value = 1 + noise
    cur = mixc(nt, 1.0, cur, nr.outputs[0], 'MULTIPLY') if False else cur
    mul = N.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs[0].default_value = 1
    ci = [i for i in mul.inputs if i.type == 'RGBA']; L.new(cur, ci[0]); cv = N.new('ShaderNodeCombineColor'); [L.new(nr.outputs[0], cv.inputs[k]) for k in range(3)]; L.new(cv.outputs[0], ci[1]); cur = [o for o in mul.outputs if o.type == 'RGBA'][0]
    if straw:  # woven straw: dark rings
        wv = N.new('ShaderNodeTexWave'); wv.wave_type = 'RINGS'; wv.inputs['Scale'].default_value = 26; wv.inputs['Distortion'].default_value = .25; wv.inputs['Detail'].default_value = 2; L.new(tc.outputs['Object'], wv.inputs['Vector'])
        wr = N.new('ShaderNodeMapRange'); L.new(wv.outputs['Fac'], wr.inputs[0]); wr.inputs[1].default_value = .55; wr.inputs[2].default_value = .9; wr.inputs[3].default_value = 0; wr.inputs[4].default_value = .2
        cur = mixc(nt, wr.outputs[0], cur, srgb('#a8741c'))
    # painted edge darkening toward the silhouette
    lw = N.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .4
    er = N.new('ShaderNodeMapRange'); L.new(lw.outputs['Facing'], er.inputs[0]); er.inputs[1].default_value = .35; er.inputs[2].default_value = .95; er.inputs[3].default_value = 0; er.inputs[4].default_value = edge
    dk = dark or tuple(c * .42 for c in base[:3]) + (1,)
    dk = (dk[0] * .9, dk[1] * .85, min(1, dk[2] * 1.25 + .01), 1)
    cur = mixc(nt, er.outputs[0], cur, dk)
    L.new(cur, bsdf.inputs['Base Color'])
    return m

# ---------- geometry ----------
ROOT = bpy.data.objects.new('ROOT', None); sc.collection.objects.link(ROOT)
def finish(o, mt, par=ROOT, smooth=40):
    o.data.materials.append(mt); o.parent = par
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    try: bpy.ops.object.shade_smooth_by_angle(angle=math.radians(smooth))
    except Exception: bpy.ops.object.shade_smooth()
    o.select_set(False); return o

def apply_all(o):
    bpy.context.view_layer.objects.active = o
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)

def rbox(name, size, r, loc, mt, par=ROOT, segs=5, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0)); o = bpy.context.object; o.name = name
    o.data.transform(__import__('mathutils').Matrix.Diagonal(Vector(size + (1,)))[:] and __import__('mathutils').Matrix.Diagonal(Vector(tuple(size) + (1,))))
    b = o.modifiers.new('bv', 'BEVEL'); b.width = r; b.segments = segs; b.limit_method = 'NONE'; apply_all(o)
    o.location = loc; o.rotation_euler = rot; return finish(o, mt, par)

def cyl(name, r, h, loc, mt, par=ROOT, verts=40, bev=0, rot=(0, 0, 0), r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2 if r2 is not None else r, depth=h, location=(0, 0, 0)); o = bpy.context.object; o.name = name
    if bev: b = o.modifiers.new('bv', 'BEVEL'); b.width = bev; b.segments = 4; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(50); apply_all(o)
    o.location = loc; o.rotation_euler = rot; return finish(o, mt, par)

def ball(name, r, loc, mt, par=ROOT, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=40, ring_count=24, location=(0, 0, 0)); o = bpy.context.object; o.name = name
    o.data.transform(__import__('mathutils').Matrix.Diagonal(Vector(tuple(scale) + (1,)))); o.location = loc; return finish(o, mt, par, 80)

def spike(name, base, direction, L, r, mt, par, flat=.55, bend=0):
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=r, radius2=0, depth=L, location=(0, 0, 0)); o = bpy.context.object; o.name = name
    me = o.data
    for v in me.vertices:
        v.co.z += L / 2; v.co.y *= flat; t = v.co.z / L; v.co.y += bend * t * t * L
    d = Vector(direction).normalized(); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d)
    o.location = base; return finish(o, mt, par, 30)

def tube(name, pts, r, mt, par=ROOT):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 6; cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for p, c in zip(sp.bezier_points, pts): p.co = c; p.handle_left_type = p.handle_right_type = 'AUTO'
    o = bpy.data.objects.new(name, cu); sc.collection.objects.link(o); o.data.materials.append(mt); o.parent = par; return o

# ---------- Luffy ----------
SKIN, RED, BLUE, YEL, HAIR = '#f3c79c', '#d42a26', '#2c5fc4', '#f1bf3a', '#191424'
mSkin = mat('skin', SKIN, edge=.45, dark=srgb('#b98a74'))
mVest = mat('vest', RED, edge=.6, decal=('luffy_vest.png', .96, .96))
mVestP = mat('vestplain', RED, edge=.6)
mBlue = mat('blue', BLUE, edge=.6)
mYel = mat('sash', YEL, edge=.55, dark=srgb('#b07018'))
mHair = mat('hair', HAIR, edge=.3, noise=.2, dark=srgb('#05030a'))
mWhite = mat('cuff', '#f4efe6', edge=.45, dark=srgb('#a8a0b8'))
mStraw = mat('straw', '#eab83a', edge=.5, straw=True, dark=srgb('#9a6416'))
mBand = mat('band', '#d42222', edge=.5)
mSandal = mat('sandal', '#d39a5a', edge=.5)

# legs: thin sticks + little sandals
for s in (-1, 1):
    cyl(f'shin{s}', .052, .62, (s * .2, 0, .38), mSkin, bev=.02)
    rbox(f'foot{s}', (.17, .3, .1), .045, (s * .2, -.06, .05), mSandal)
# shorts: two long boxy tubes, rolled white cuffs
for s in (-1, 1):
    rbox(f'short{s}', (.42, .44, .66), .1, (s * .22, 0, 1.0), mBlue)
    for k in range(9):
        a = k / 9 * math.tau; rbox(f'cuff{s}{k}', (.12, .07, .13), .03, (s * .22 + math.cos(a) * .2, math.sin(a) * .21, .7), mWhite, rot=(0, 0, a + math.pi / 2))
rbox('pelvis', (.9, .46, .3), .1, (0, 0, 1.3), mBlue)
# vest torso
TW, TD, TH = .96, .56, .96
rbox('torso', (TW, TD, TH), .13, (0, 0, 1.52 + TH / 2), mVest)
rbox('sash', (1.0, .6, .17), .07, (0, 0, 1.5), mYel)
ball('knot', .09, (-.24, -.3, 1.5), mYel, scale=(1.2, .7, 1))
rbox('tail1', (.1, .05, .28), .03, (-.3, -.31, 1.33), mYel, rot=(0, .25, 0)); rbox('tail2', (.1, .05, .24), .03, (-.17, -.31, 1.35), mYel, rot=(0, -.2, 0))
for s in (-1, 1):
    rbox(f'shoulder{s}', (.32, .54, .3), .09, (s * .52, 0, 2.32), mVestP, rot=(0, -s * .35, 0))
    # arm: shoulder -> elbow -> wrist, thin skin tube; mitten hand
    sh, el, wr = Vector((s * .6, 0, 2.22)), Vector((s * .68, -.02, 1.82)), Vector((s * .66, -.08, 1.45))
    tube(f'arm{s}', [sh, el, wr], .092, mSkin)
    ball(f'hand{s}', .13, (s * .66, -.09, 1.36), mSkin, scale=(1, .95, 1.05))
cyl('neck', .13, .1, (0, 0, 2.5), mSkin)
# head: wide rounded box, puffier cheeks low down
HEAD = bpy.data.objects.new('HEAD', None); sc.collection.objects.link(HEAD); HEAD.parent = ROOT; HEAD.location = (0, 0, 2.52 + .45)
HW, HD, HH = 1.0, .88, .9
bpy.ops.mesh.primitive_cube_add(size=1); hd = bpy.context.object; hd.name = 'skull'
import mathutils
hd.data.transform(mathutils.Matrix.Diagonal(Vector((HW, HD, HH, 1)))); b = hd.modifiers.new('bv', 'BEVEL'); b.width = .3; b.segments = 8; b.limit_method = 'NONE'; apply_all(hd)
s2 = hd.modifiers.new('sub', 'SUBSURF'); s2.levels = 1; apply_all(hd)
for v in hd.data.vertices:
    z = v.co.z / (HH / 2)
    if z < .2: k = (.2 - z) / 1.2; v.co.x *= 1 + .1 * math.sin(min(1, k) * math.pi * .9); v.co.y *= 1 + .05 * k
hd.data.materials.append(mat('face', SKIN, edge=.35, dark=srgb('#b98a74'), decal=('luffy_face_neutral.png', HW, HH)))
hd.parent = HEAD; bpy.context.view_layer.objects.active = hd; hd.select_set(True); bpy.ops.object.shade_smooth(); hd.select_set(False)
# hair shell: the head enlarged, front-lower part cut away (the fringe itself is painted on the face)
hs = hd.copy(); hs.data = hd.data.copy(); sc.collection.objects.link(hs); hs.name = 'hairshell'; hs.data.materials.clear(); hs.data.materials.append(mHair)
hs.data.transform(mathutils.Matrix.Diagonal(Vector((1.04, 1.05, 1.04, 1))))
bm = bmesh.new(); bm.from_mesh(hs.data)
cc = lambda f: f.calc_center_median()
def hair_line(c):  # clean cap: under the hat all round, down to the nape at the back
    a = abs(math.atan2(c.x, -c.y)); k = min(1, max(0, (a - 1.9) / .7)); return .22 - .52 * k * k * (3 - 2 * k)
dead = [f for f in bm.faces if cc(f).z < hair_line(cc(f))]
bmesh.ops.delete(bm, geom=dead, context='FACES'); bm.to_mesh(hs.data); bm.free(); hs.parent = HEAD
from mathutils.bvhtree import BVHTree
dg = bpy.context.evaluated_depsgraph_get(); BV = BVHTree.FromObject(hd, dg)
def lock(name, a, zb, L, r, out=.35, curl=.0):
    d0 = Vector((math.sin(a), -math.cos(a), (zb) / .5)).normalized(); hit = BV.ray_cast(Vector((0, 0, 0)), d0)
    if hit[0] is None: return
    p, n = hit[0], hit[1]; n = Vector((n.x, n.y, 0)).normalized() if abs(n.z) < .95 else Vector((math.sin(a), -math.cos(a), 0))
    dirv = (Vector((0, 0, -1)) + n * out + Vector((-n.y, n.x, 0)) * curl).normalized()
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=r, radius2=0, depth=L); o = bpy.context.object; o.name = name
    for v in o.data.vertices: v.co.z += L / 2; v.co.y *= .38; v.co.y -= (v.co.z / L) ** 2 * L * .12
    zz = dirv; yy = (n - zz * n.dot(zz)).normalized(); xx = yy.cross(zz)
    import mathutils as mu; M = mu.Matrix((xx, yy, zz)).transposed().to_4x4(); M.translation = p * 1.02
    o.matrix_world = M; finish(o, mHair, None, 30); o.matrix_parent_inverse.identity(); o.parent = HEAD; o.matrix_basis = M
import random as _r; _r.seed(3)
i = 0
for a in [x * .21 for x in range(-15, 16)]:
    if abs(a) < .62: continue
    back = abs(a) > 2.3; zb = (.18 if not back else -.12) + _r.uniform(-.03, .03)
    lock(f'lock{i}', a, zb, (.22 if back else (.2 if abs(a) < 1.3 else .26)) + _r.uniform(-.04, .05), .13, out=.25 + (.25 if abs(a) < 1.2 else 0), curl=_r.uniform(-.25, .25)); i += 1
# spiky tufts poking out under the brim (sides and back) and up behind the crown
tufts = [((-.5, -.05, .12), (-1, -.3, -.35), .32), ((-.5, .1, .02), (-1, .2, -.6), .28), ((-.48, -.22, .2), (-.9, -.6, -.1), .22),
         ((.5, -.05, .12), (1, -.3, -.35), .32), ((.5, .1, .02), (1, .2, -.6), .28), ((.48, -.22, .2), (.9, -.6, -.1), .22),
         ((-.3, .4, -.1), (-.5, 1, -.6), .3), ((0, .44, -.12), (0, 1, -.7), .32), ((.3, .4, -.1), (.5, 1, -.6), .3),
         ((-.25, .3, .4), (-.4, .4, 1), .3), ((0, .32, .42), (0, .5, 1), .34), ((.25, .3, .4), (.4, .4, 1), .3), ((-.42, .15, .35), (-.8, .2, .7), .26), ((.42, .15, .35), (.8, .2, .7), .26)]
for i, (p, dr, L) in enumerate(tufts): spike(f'tuft{i}', p, dr, L, .11, mHair, HEAD, flat=.5)
# straw hat: curled brim, rounded crown, red band
HAT = bpy.data.objects.new('HAT', None); sc.collection.objects.link(HAT); HAT.parent = HEAD; HAT.location = (0, .03, .33); HAT.rotation_euler = (math.radians(-7), 0, math.radians(2))
bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=.86, depth=.04, end_fill_type='TRIFAN'); br = bpy.context.object; br.name = 'brim'
bm = bmesh.new(); bm.from_mesh(br.data); bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if e.verts[0].co.z == e.verts[1].co.z and False], cuts=1); bm.to_mesh(br.data); bm.free()
# add radial rings so the brim can curl
bpy.context.view_layer.objects.active = br; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.subdivide(number_cuts=4); bpy.ops.object.mode_set(mode='OBJECT')
for v in br.data.vertices:
    r = math.hypot(v.co.x, v.co.y)
    if r > .55: v.co.z += ((r - .55) / .31) ** 2 * .1
b = br.modifiers.new('bv', 'BEVEL'); b.width = .015; b.segments = 3; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(60); apply_all(br)
finish(br, mStraw, HAT, 50)
cyl('crown', .48, .5, (0, 0, .27), mStraw, HAT, verts=64, bev=.16, r2=.44)
cyl('band', .49, .13, (0, 0, .085), mBand, HAT, verts=64)

# ---------- world, light, ink ----------
w = bpy.data.worlds.new('w'); sc.world = w; w.node_tree.nodes['Background'].inputs[0].default_value = srgb('#b9b4c8'); w.node_tree.nodes['Background'].inputs[1].default_value = .9
sun = bpy.data.lights.new('key', 'SUN'); sun.energy = 2.6; sun.angle = math.radians(25); sun.color = (1, .96, .9)
so = bpy.data.objects.new('key', sun); sc.collection.objects.link(so); so.rotation_euler = Euler((math.radians(48), 0, math.radians(-32)))
rim = bpy.data.lights.new('rim', 'AREA'); rim.energy = 700; rim.size = 3; rim.color = (1, .82, .7)
ro = bpy.data.objects.new('rim', rim); sc.collection.objects.link(ro); ro.location = (3.2, 3.5, 4.2); ro.rotation_euler = (Vector((0, 0, 2.2)) - ro.location).to_track_quat('-Z', 'Y').to_euler()

sc.render.engine = 'CYCLES'; sc.cycles.samples = 28; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'; sc.cycles.diffuse_bounces = 0; sc.cycles.glossy_bounces = 0
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
sc.render.film_transparent = True; sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
sc.render.use_freestyle = True; sc.render.line_thickness_mode = 'ABSOLUTE'; sc.render.line_thickness = 1
fs = sc.view_layers[0].freestyle_settings; fs.crease_angle = math.radians(115)
ls = fs.linesets[0] if len(fs.linesets) else fs.linesets.new('ink')
ls.select_by_visibility = True; ls.select_by_edge_types = True; ls.select_silhouette = True; ls.select_border = True; ls.select_crease = False
if ls.linestyle is None: ls.linestyle = bpy.data.linestyles.new('ink')
st = ls.linestyle; st.color = INK; st.thickness = 7; st.thickness_position = 'CENTER'
try:
    g = st.geometry_modifiers.new('wob', 'PERLIN_NOISE_1D'); g.frequency = 6; g.amplitude = 1.2; g.octaves = 2
    t = st.thickness_modifiers.new('press', 'NOISE'); t.amplitude = 2.2; t.period = 40
except Exception as e: print('linestyle mod fail', e)

cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 24
VIEWS_DEF = {'front': (0, 50, (0, -9.5, 2.0), (0, 0, 1.95)), 'q34': (-34, 50, (0, -9.5, 2.0), (0, 0, 1.95)), 'side': (-90, 50, (0, -9.5, 2.0), (0, 0, 1.95)),
             'close': (-14, 50, (0, -4.3, 2.9), (0, 0, 2.75)), 'back34': (-150, 50, (0, -9.5, 2.0), (0, 0, 1.95))}
for vname in VIEWS:
    yaw, f, cl, tgt = VIEWS_DEF[vname]; ROOT.rotation_euler = (0, 0, math.radians(yaw)); cam.lens = f
    co.location = cl; co.rotation_euler = (Vector(tgt) - Vector(cl)).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = os.path.join(OUT, f'luffy_{vname}.png'); bpy.ops.render.render(write_still=True); print('rendered', vname, flush=True)
