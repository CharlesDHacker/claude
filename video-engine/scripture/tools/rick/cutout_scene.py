"""Cut-out animation of a character drawn as a parts sheet (user: "Gemini was able to easily recreate that style"; the sheet,
docs/ref/kael/surgeon_parts_sheet.jpg, is head+hat, two arms with hands, the body with legs, and the sword, on green).
Parts are keyed out and cut by tools/rick/cutout_parts.py into PARTS/<name>.png (+ <name>_sheet.json, rig_sheet.json with each
part's pivot and where it attaches, in sheet pixels). Here each part is a camera-facing card on a pivot: the body hinged at the
feet (lean, breathing), the head on the neck (tilt), each arm at its shoulder (rotation keyed with anticipation, overshoot and
settle). The sword is a 3D prop in the fist; the room is a pale-blue dome bursting from the raised palm. The world, light and
camera are the Rick method (tools/rick/scene.py): real plank and dirt textures, one hard sun, shadow twins, a gliding camera.
  PYTHONPATH=build/pybpy python3 tools/rick/cutout_scene.py -- PARTS_DIR OUT_DIR PCT SAMPLES FRAMES
"""
import bpy, bmesh, math, sys, os, json
from mathutils import Vector

a = sys.argv[sys.argv.index('--') + 1:]
PARTS, OUT, PCT, SAMPLES, FR = a[0], a[1], int(a[2]), int(a[3]), a[4]
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); PH = os.path.join(ROOT, 'build', 'assets', 'ph')
FPS, NF = 24, 96
RIG = json.load(open(os.path.join(PARTS, 'rig_sheet.json')))
CH = RIG.get('char', {})                                                        # per-character settings (defaults: the surgeon's sheet)
FEET = tuple(CH.get('feet', (432, 1122))); TOPY = CH.get('top', 28) + (RIG['head']['at'][1] - RIG['head']['pivot'][1]); K = CH.get('height', 1.9) / (FEET[1] - TOPY)
PSCALE = CH.get('scale', {}); ARM_DEPTH = CH.get('arm_depth', -.02); PROPS = CH.get('props', ['sword', 'room'])
SUN_AZ = math.radians(-35)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def link(o): sc.collection.objects.link(o); return o
def nt_of(m): m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); return nt
def W(sx, sy): return Vector(((sx - FEET[0]) * K, 0, (FEET[1] - sy) * K))       # sheet pixel -> world (feet centre at the origin)

# ---------------- world (as tools/rick/scene.py)
def pbr(name, folder, scale=1.0, tint=(1, 1, 1)):
    m = bpy.data.materials.new(name); nt = nt_of(m); N = nt.nodes.new; L = nt.links.new
    tc = N('ShaderNodeTexCoord'); mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale,) * 3; L(tc.outputs['Object'], mp.inputs['Vector'])
    def tex(f, non=False):
        t = N('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(PH, folder, f)); t.projection = 'BOX'; t.projection_blend = .2
        if non: t.image.colorspace_settings.name = 'Non-Color'
        L(mp.outputs[0], t.inputs[0]); return t
    d, r, n = tex('Diffuse.jpg'), tex('Rough.jpg', True), tex('nor_gl.jpg', True)
    bs = N('ShaderNodeBsdfPrincipled'); mx = N('ShaderNodeMixRGB'); mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; L(d.outputs[0], mx.inputs[1]); mx.inputs[2].default_value = (*tint, 1)
    L(mx.outputs[0], bs.inputs['Base Color']); L(r.outputs[0], bs.inputs['Roughness']); nm = N('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = .8; L(n.outputs[0], nm.inputs['Color']); L(nm.outputs[0], bs.inputs['Normal'])
    L(bs.outputs[0], N('ShaderNodeOutputMaterial').inputs['Surface']); return m
def box(name, loc, size, mat):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(mat); o = link(bpy.data.objects.new(name, me)); o.location = loc; return o
MOOD = os.environ.get('MOOD', 'mix')
def glow_mat(name, col, strength):
    m = bpy.data.materials.new(name); nt = nt_of(m); em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (*col, 1); em.inputs['Strength'].default_value = strength
    nt.links.new(em.outputs[0], nt.nodes.new('ShaderNodeOutputMaterial').inputs['Surface']); return m
if MOOD == 'mix':   # our mix (user: "Mix both"): Rick's real textures, light and shadows, in Kael's colour: saturated painted wood,
                    # deep blue shadow fill, a warm low sun, glowing practical lights in the set (a lit window, a cyan neon strip)
    box('floor', (0, 1.5, -.05), (14, 10, .1), pbr('dirt', 'burned_ground_01', .45, (1.0, .78, .62)))
    box('wall', (0, 2.2, 2.5), (14, .2, 5.2), pbr('planks', 'brown_planks_03', .55, (.26, .6, 1.4)))           # planks painted a vivid blue
    for k_, x_ in enumerate((-1.9, 1.7)): box('post', (x_, 2.0, 2.4), (.16, .16, 5), pbr('post%d' % k_, 'brown_planks_03', 1.4, (.95, .55, .3)))
    box('window', (-1.15, 2.08, 2.15), (.9, .04, 1.1), glow_mat('window', (1.0, .62, .22), 2.2))                   # a lit window: warm light pouring out
    FRAME_W = pbr('winframe', 'brown_planks_03', 1.4, (.5, .3, .2))
    box('mullion', (-1.15, 2.05, 2.15), (.05, .03, 1.12), FRAME_W); box('transom', (-1.15, 2.05, 2.15), (.92, .03, .05), FRAME_W)
    box('neon', (1.05, 2.08, 2.75), (1.2, .03, .045), glow_mat('neon', (.3, .9, 1.0), 9.0))
    wl = link(bpy.data.objects.new('winlight', bpy.data.lights.new('winlight', 'AREA'))); wl.data.energy = 60; wl.data.color = (1.0, .7, .35); wl.data.size = 1.0; wl.location = (-1.15, 1.9, 2.15); wl.rotation_euler = (math.radians(-90), 0, 0)
    nl = link(bpy.data.objects.new('neonlight', bpy.data.lights.new('neonlight', 'AREA'))); nl.data.energy = 40; nl.data.color = (.35, .85, 1.0); nl.data.size = 1.2; nl.location = (1.05, 1.9, 2.75); nl.rotation_euler = (math.radians(-90), 0, 0)
    sun = link(bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))); sun.data.energy = 4.2; sun.data.angle = math.radians(2.5); sun.data.color = (1.0, .78, .52); sun.rotation_euler = (math.radians(58), 0, SUN_AZ)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.16, .26, .62, 1); bg.inputs[1].default_value = 1.0
elif MOOD == 'flat':  # our own cartoon look (user: the textured set "looks way too realistic and loses our touch and identity"):
                      # flat vivid colour, drawn plank lines, no photo textures, no cast shadows (a soft blob under the feet), glowing lights
    def flatc(name, col, k=1.0): return glow_mat(name, col, k)
    def planks(name, c1, c2, scale):
        m = bpy.data.materials.new(name); nt = nt_of(m); N = nt.nodes.new; L = nt.links.new
        tc = N('ShaderNodeTexCoord'); wv = N('ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.bands_direction = 'X'; wv.inputs['Scale'].default_value = scale; wv.inputs['Distortion'].default_value = 0
        L(tc.outputs['Object'], wv.inputs['Vector']); cr = N('ShaderNodeValToRGB'); cr.color_ramp.interpolation = 'CONSTANT'
        cr.color_ramp.elements[0].position = 0; cr.color_ramp.elements[0].color = (*c2, 1); cr.color_ramp.elements[1].position = .06; cr.color_ramp.elements[1].color = (*c1, 1); L(wv.outputs['Fac'], cr.inputs['Fac'])
        gr = N('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'], gr.inputs[0]); mr = N('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -.5; mr.inputs['From Max'].default_value = .5; mr.inputs['To Min'].default_value = .72; mr.inputs['To Max'].default_value = 1.12; L(gr.outputs['Z'], mr.inputs['Value'])
        mx = N('ShaderNodeMixRGB'); mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; L(cr.outputs['Color'], mx.inputs[1]); L(mr.outputs[0], mx.inputs[2])
        em = N('ShaderNodeEmission'); L(mx.outputs[0], em.inputs['Color']); L(em.outputs[0], N('ShaderNodeOutputMaterial').inputs['Surface']); return m
    box('floor', (0, 1.5, -.05), (14, 10, .1), flatc('floorc', (.78, .5, .26)))
    box('floorband', (0, 2.02, .003), (14, .5, .01), flatc('floorband', (.55, .32, .16)))
    box('wall', (0, 2.2, 2.5), (14, .2, 5.2), planks('wallc', (.13, .36, .86), (.06, .2, .6), 22))
    box('base', (0, 2.08, .14), (14, .06, .28), flatc('basec', (.05, .14, .42)))
    for k_, x_ in enumerate((-1.9, 1.7)): box('post', (x_, 2.0, 2.4), (.16, .16, 5), flatc('postc%d' % k_, (.8, .42, .16)))
    box('window', (-1.15, 2.08, 2.15), (.9, .04, 1.1), glow_mat('window', (1.0, .7, .25), 2.0)); FRAME_W = flatc('winframe', (.32, .16, .08))
    box('mullion', (-1.15, 2.05, 2.15), (.05, .03, 1.12), FRAME_W); box('transom', (-1.15, 2.05, 2.15), (.92, .03, .05), FRAME_W)
    for (wx, wz, ww, wh) in ((-1.15, 2.73, 1.02, .06), (-1.15, 1.57, 1.02, .06), (-1.63, 2.15, .06, 1.22), (-.67, 2.15, .06, 1.22)): box('winedge', (wx, 2.05, wz), (ww, .03, wh), FRAME_W)
    box('neon', (1.05, 2.08, 2.75), (1.2, .03, .045), glow_mat('neon', (.3, .9, 1.0), 6.0))
    bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=40, radius=1); me = bpy.data.meshes.new('blob'); bm.to_mesh(me); bm.free()      # the blob shadow
    bl = link(bpy.data.objects.new('blob', me)); bl.scale = (CH.get('height', 1.9) * .34, .22, 1); bl.location = (0, .02, .004)
    bmat = bpy.data.materials.new('blobm'); nt = nt_of(bmat); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); tr.inputs['Color'].default_value = (.45, .38, .5, 1); nt.links.new(tr.outputs[0], nt.nodes.new('ShaderNodeOutputMaterial').inputs['Surface']); me.materials.append(bmat)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = 1.0
else:               # Rick's plain look
    box('floor', (0, 1.5, -.05), (14, 10, .1), pbr('dirt', 'burned_ground_01', .45, (1.0, .86, .7)))
    box('wall', (0, 2.2, 2.5), (14, .2, 5.2), pbr('planks', 'brown_planks_03', .55, (1.0, .9, .78)))
    for k_, x_ in enumerate((-1.9, 1.7)): box('post', (x_, 2.0, 2.4), (.16, .16, 5), pbr('post%d' % k_, 'brown_planks_03', 1.4, (.7, .55, .42)))
    sun = link(bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))); sun.data.energy = 4.6; sun.data.angle = math.radians(2.5); sun.data.color = (1.0, .88, .72); sun.rotation_euler = (math.radians(58), 0, SUN_AZ)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.32, .4, .55, 1); bg.inputs[1].default_value = .8

# ---------------- the cut-out character
def card_mat(png):
    """The drawing carries its own shading: mostly the drawing (emission), a little scene light; a crisp alpha edge."""
    m = bpy.data.materials.new('card'); nt = nt_of(m); N = nt.nodes.new; L = nt.links.new
    im = N('ShaderNodeTexImage'); im.image = bpy.data.images.load(png); im.interpolation = 'Cubic'; im.extension = 'CLIP'
    bs = N('ShaderNodeBsdfPrincipled'); bs.inputs['Roughness'].default_value = .7; bs.inputs['Specular IOR Level'].default_value = .1; L(im.outputs['Color'], bs.inputs['Base Color'])
    em = N('ShaderNodeEmission'); L(im.outputs['Color'], em.inputs['Color']); em.inputs['Strength'].default_value = 1.0
    mxs = N('ShaderNodeMixShader'); mxs.inputs[0].default_value = 1.0 if MOOD == 'flat' else .82; L(bs.outputs[0], mxs.inputs[1]); L(em.outputs[0], mxs.inputs[2])
    mr = N('ShaderNodeMapRange'); mr.inputs['From Min'].default_value, mr.inputs['From Max'].default_value = .3, .7; L(im.outputs['Alpha'], mr.inputs['Value'])
    tr = N('ShaderNodeBsdfTransparent'); mx = N('ShaderNodeMixShader'); L(mr.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(mxs.outputs[0], mx.inputs[2])
    L(mx.outputs[0], N('ShaderNodeOutputMaterial').inputs['Surface']); return m
def empty(name, parent, loc):
    o = link(bpy.data.objects.new(name, None)); o.parent = parent; o.location = loc; return o
def card(name, parent, pivot, depth):
    """Part `name` as a quad whose origin is its pivot (sheet pixels); depth in metres toward the lens (negative = behind)."""
    j = json.load(open(os.path.join(PARTS, name + '_sheet.json'))); png = os.path.join(PARTS, name + '.png')
    from PIL import Image as _I
    wpx, hpx = _I.open(png).size; s_ = j['scale']; x0, y0, x1, y1 = j['sheet_x0'], j['sheet_y0'], j['sheet_x0'] + wpx / s_, j['sheet_y0'] + hpx / s_; px, py = pivot
    k_ = K * PSCALE.get(name, 1.0)                                              # a part drawn too big or small on its sheet is scaled about its pivot
    vs = [((x0 - px) * k_, 0, -(y1 - py) * k_), ((x1 - px) * k_, 0, -(y1 - py) * k_), ((x1 - px) * k_, 0, -(y0 - py) * k_), ((x0 - px) * k_, 0, -(y0 - py) * k_)]
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], [(0, 1, 2, 3)]); uv = me.uv_layers.new()
    for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): uv.data[i].uv = q
    me.materials.append(card_mat(png)); o = link(bpy.data.objects.new(name, me)); o.parent = parent; o.location = (0, -depth, 0); o.visible_shadow = False
    tw = link(bpy.data.objects.new(name + '_twin', me)); tw.parent = o; tw.rotation_euler[2] = SUN_AZ; tw.location = (0, .35, 0)     # shadow twin, turned to the sun
    for k in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_volume_scatter'): setattr(tw, k, False)
    return o
root = link(bpy.data.objects.new('root', None))
bodyP = empty('bodyP', root, Vector((0, 0, 0))); card('body', bodyP, FEET, 0)
wingsP = None
if 'wings' in RIG and os.path.exists(os.path.join(PARTS, 'wings.png')):         # wings behind the body, on their own pivot (a slow flap)
    wingsP = empty('wingsP', bodyP, W(*RIG['wings']['at'])); card('wings', wingsP, RIG['wings']['pivot'], -.06)
neck = empty('neck', bodyP, W(*RIG['head']['at']))
# one head, or several complete heads (head_neutral, head_talk, head_shout, head_blink...) swapped frame to frame for expressions
HD = CH.get('head_depth', .004)
HEADS = {f[5:-4]: card(f[:-4], neck, RIG['head']['pivot'], HD) for f in sorted(os.listdir(PARTS)) if f.startswith('head_') and f.endswith('.png')}
if not HEADS: HEADS = {'neutral': card('head', neck, RIG['head']['pivot'], HD)}
ARMS = [k for k in ('arm_up', 'arm_fist', 'arm_l', 'arm_r') if k in RIG]
shoulders = {}
for nm in ARMS: shoulders[nm] = empty(nm + '_sh', bodyP, W(*RIG[nm]['at'])); card(nm, shoulders[nm], RIG[nm]['pivot'], ARM_DEPTH)    # arms from behind the coat (or in front, over a drawn shoulder)

# ---------------- acting: arm angles (degrees, + = counter-clockwise on screen), keyed beats with anticipation, overshoot, settle
REST = CH.get('rest', {'arm_up': -130.0, 'arm_fist': -20.0} if 'arm_up' in RIG else {})
BEATS = [tuple(b) for b in CH['beats']] if 'beats' in CH else [(0, dict()), (18, dict(arm_up=0.0, arm_fist=-24.0, lean=-1.5, tilt=-3)), (42, dict(arm_up=6.0, arm_fist=-28.0, lean=1.2, tilt=4, squash=1.012)),
         (64, dict(arm_up=2.0, arm_fist=-22.0, lean=.4, tilt=6))]
def pose_at(f):
    cur = dict({a_: 0.0 for a_ in ARMS}, **REST, lean=0.0, tilt=0.0, squash=1.0, face=CH.get('face', 'neutral')); prev = dict(cur)
    for fb, b in BEATS:
        if f < fb - 4: break
        prev = dict(cur); tgt = dict(cur); tgt.update(b); t = (f - fb) / 7.0
        if t < 0: e = -.1 * math.sin(math.pi * (t + .57) / .57) if t > -.57 else 0           # anticipation: a small move the other way
        elif t < 1: e = 1 - (1 - t) ** 3 + .1 * math.sin(math.pi * t)                       # the move, overshooting
        else: e = 1 + .04 * math.exp(-(t - 1) * 1.4) * math.sin((t - 1) * 3.2)             # settle
        cur = {k: (prev[k] + (tgt[k] - prev[k]) * e) if isinstance(tgt[k], (int, float)) else (tgt[k] if f >= fb else prev[k]) for k in tgt}      # numbers ease; the face swaps on the beat
    return cur
def life(f):
    t = f + 52
    return dict(squash=1 + .008 * math.sin(2 * math.pi * t / 46), lean=.6 * math.sin(2 * math.pi * t / 71) + .35 * math.sin(2 * math.pi * t / 23),
                tilt=1.6 * math.sin(2 * math.pi * t / 57) + .8 * math.sin(2 * math.pi * t / 19), arm=1.4 * math.sin(2 * math.pi * t / 37))
def rot2(p, piv, deg):           # rotate a sheet point about a pivot, counter-clockwise on screen
    a_ = math.radians(deg); dx, dy = p[0] - piv[0], p[1] - piv[1]; return (piv[0] + dx * math.cos(a_) + dy * math.sin(a_), piv[1] - dx * math.sin(a_) + dy * math.cos(a_))
PALM = (758, 222); FIST = (188, 712)                                                       # on the sheet
for f in range(1, NF + 1):
    p = pose_at(f); lf = life(f); lean = p['lean'] + lf['lean']; sq = p['squash'] * lf['squash']
    bodyP.rotation_euler[1] = math.radians(lean); bodyP.scale = (1 / math.sqrt(sq), 1, sq); bodyP.keyframe_insert('rotation_euler', frame=f); bodyP.keyframe_insert('scale', frame=f)
    neck.rotation_euler[1] = math.radians(-(p['tilt'] + lf['tilt']) - lean * .5); neck.keyframe_insert('rotation_euler', frame=f)
    for nm, o in shoulders.items():
        ang = p[nm] + (lf['arm'] if nm in ('arm_fist', 'arm_l') else -lf['arm'] * .6); o.rotation_euler[1] = math.radians(-ang); o.keyframe_insert('rotation_euler', frame=f)
    fn = p['face'] if p['face'] in HEADS else sorted(HEADS)[0]
    if fn == 'talk' and f % 6 < 3 and 'neutral' in HEADS: fn = 'neutral'                    # talking: the mouth opens and shuts
    if 'blink' in HEADS and (f % 67) in (40, 41, 42) and fn in ('neutral', 'talk'): fn = 'blink'
    for nm, o in HEADS.items(): o.scale = (1, 1, 1) if nm == fn else (0, 0, 0); o.keyframe_insert('scale', frame=f)
    if wingsP: wingsP.scale = (1 + .035 * math.sin(2 * math.pi * f / 41) + .05 * (p['squash'] - 1) * 20, 1, 1 + .012 * math.sin(2 * math.pi * f / 41 + 1)); wingsP.keyframe_insert('scale', frame=f)

# ---------------- the sword: a 3D prop in the fist (black lacquer scabbard with white crosses, gold cross guard, white fur tuft,
# white-wrapped hilt with black diamonds, a red tassel), kept upright while the arm drifts
def pb(name, col, rough=.5, metal=0.0):
    m = bpy.data.materials.new(name); nt = nt_of(m); bs = nt.nodes.new('ShaderNodeBsdfPrincipled'); bs.inputs['Base Color'].default_value = (*col, 1)
    bs.inputs['Roughness'].default_value = rough; bs.inputs['Metallic'].default_value = metal; nt.links.new(bs.outputs[0], nt.nodes.new('ShaderNodeOutputMaterial').inputs['Surface']); return m
def obj(name, bm, mat, loc, parent, rot=None, scale=None):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); [setattr(pg, 'use_smooth', True) for pg in me.polygons]; me.materials.append(mat)
    o = link(bpy.data.objects.new(name, me)); o.parent = parent; o.location = loc
    if rot: o.rotation_euler = rot
    if scale: o.scale = scale
    return o
def cyl(name, z0, z1, r, mat, parent, seg=16):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=z1 - z0); return obj(name, bm, mat, (0, 0, (z0 + z1) / 2), parent)
def cube(name, loc, size, mat, parent, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); o = obj(name, bm, mat, loc, parent, rot); o.scale = size; return o
def sph(name, loc, r, mat, parent):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=1); return obj(name, bm, mat, loc, parent, scale=r)
def build_sword():
    global sword
    LAC, WRAP, GOLD, FUR, RED = pb('lacquer', (.012, .01, .016), .28), pb('wrap', (.86, .86, .9), .7), pb('gold', (.83, .6, .2), .3, 1.0), pb('fur', (.92, .92, .95), .95), pb('tassel', (.7, .04, .05), .6)
    fist_rest = rot2(FIST, RIG['arm_fist']['pivot'], REST['arm_fist']); fist_w = W(RIG['arm_fist']['at'][0] + fist_rest[0] - RIG['arm_fist']['pivot'][0], RIG['arm_fist']['at'][1] + fist_rest[1] - RIG['arm_fist']['pivot'][1])
    grip = empty('grip', shoulders['arm_fist'], Vector(((FIST[0] - RIG['arm_fist']['pivot'][0]) * K, .025, -(FIST[1] - RIG['arm_fist']['pivot'][1]) * K)))     # behind the fist card
    sword = empty('sword', grip, Vector((0, 0, 0)))
    H0 = fist_w.z - .01; GZ = 1.52 - H0                                                         # tip on the ground, the guard at the hat brim (his frame)
    cyl('scabbard', -H0, GZ, .024, LAC, sword); cyl('hilt', GZ, GZ + .5, .02, WRAP, sword)
    z = -H0 + .1
    while z < GZ - .08: [cube('x', (0, -.024, z), (.034, .003, .008), WRAP, sword, (0, math.radians(r_), 0)) for r_ in (45, -45)]; z += .11
    for k in range(7): cube('dia', (0, -.02, GZ + .05 + k * .062), (.018, .003, .018), LAC, sword, (0, math.radians(45), 0))
    for r_ in (0, 90): cube('guard', (0, 0, GZ), (.13, .018, .018), GOLD, sword, (0, 0, math.radians(r_)))
    for (dx, dy) in ((0, 0), (-.04, .005), (.04, .005), (0, -.035), (-.02, .03), (.022, .03)): sph('tuft', (dx, dy, GZ - .055), (.04, .04, .035), FUR, sword)
    cyl('cord', GZ - .3, GZ - .04, .004, RED, sword, 6).location.x = .035
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=12, radius1=.024, radius2=.004, depth=.08); obj('tasselcone', bm, RED, (.035, 0, GZ - .33), sword)
    for f in range(1, NF + 1):      # keep the blade upright: counter the arm's rotation (and the body's lean)
        p = pose_at(f); lf = life(f); ang = p['arm_fist'] + lf['arm']; sword.rotation_euler[1] = math.radians(ang) - math.radians(p['lean'] + lf['lean']); sword.keyframe_insert('rotation_euler', frame=f)
if 'sword' in PROPS: build_sword()

# ---------------- the room: an orb over the raised palm, then a dome bursting out from it and settling round him
def build_room():
    def room_mat():
        m = bpy.data.materials.new('room'); nt = nt_of(m); N = nt.nodes.new; L = nt.links.new
        lw = N('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .35; pw = N('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 4.0; L(lw.outputs['Facing'], pw.inputs[0])
        ad = N('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = 1.0; ad.inputs[2].default_value = .05; ad.use_clamp = True; L(pw.outputs[0], ad.inputs[0])
        em = N('ShaderNodeEmission'); em.inputs['Color'].default_value = (.42, .78, 1.0, 1); em.inputs['Strength'].default_value = 2.4
        tr = N('ShaderNodeBsdfTransparent'); mx = N('ShaderNodeMixShader'); L(ad.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(em.outputs[0], mx.inputs[2])
        L(mx.outputs[0], N('ShaderNodeOutputMaterial').inputs['Surface']); return m
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=32, radius=1); dome = obj('room', bm, room_mat(), (0, 0, 0), None)
    for k in ('visible_shadow', 'visible_diffuse', 'visible_glossy'): setattr(dome, k, False)
    glow = link(bpy.data.objects.new('roomglow', bpy.data.lights.new('roomglow', 'POINT'))); glow.data.color = (.45, .78, 1.0); glow.data.shadow_soft_size = .3
    RMAX = 2.25
    for f in range(1, NF + 1):
        p = pose_at(f); lf = life(f); pr = rot2(PALM, RIG['arm_up']['pivot'], p['arm_up'] + lf['arm'] * .6)
        palm = W(RIG['arm_up']['at'][0] + pr[0] - RIG['arm_up']['pivot'][0], RIG['arm_up']['at'][1] + pr[1] - RIG['arm_up']['pivot'][1] - 70) + Vector((0, -.06, 0))
        if f < 26: r, cen, en = .0001, palm, 0
        elif f < 42: u = (f - 26) / 16; r, cen, en = .04 + .07 * (1 - (1 - u) ** 2) + .008 * math.sin(f * 1.3), palm, 50 * u
        else:
            u = min(1, (f - 42) / 9); e = 1 - (1 - u) ** 3 + .06 * math.sin(math.pi * u); e = e if u < 1 else 1 + .02 * math.exp(-(f - 51) * .4) * math.sin((f - 51) * 1.4)
            r = .11 + (RMAX - .11) * e; cen = palm.lerp(Vector((0, 0, .2)), min(1, e)); en = 70 * math.exp(-(f - 42) / 4)
        dome.location = cen; dome.scale = (r, r, r); glow.location = cen; glow.data.energy = en
        for o_, k_ in ((dome, 'location'), (dome, 'scale'), (glow, 'location')): o_.keyframe_insert(k_, frame=f)
        glow.data.keyframe_insert('energy', frame=f)
if 'room' in PROPS: build_room()

# ---------------- camera: glides in and lands; on the burst a small kick and a pull back so the whole dome reads
cam = link(bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))); sc.camera = cam; cam.data.lens = 35; tg = link(bpy.data.objects.new('tg', None))
c = cam.constraints.new('TRACK_TO'); c.target = tg; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
cam.data.dof.use_dof = MOOD != 'flat'; cam.data.dof.focus_object = tg; cam.data.dof.aperture_fstop = 2.8
for f in range(1, NF + 1):
    e = 1 - (1 - min(1, f / 30)) ** 3; KF = CH.get('kick', 42); kick = .025 * math.exp(-(f - KF) / 4) * math.sin((f - KF) * 2.3) if f >= KF else 0
    back = 1.6 * (1 - (1 - min(1, max(0, (f - 42) / 14))) ** 3) if 'room' in PROPS else 0
    CD = CH.get('cam_dist', 1.0)                                                           # a bigger character: the camera stands further back
    cam.location = (.3 - .15 * e + .03 * math.sin(f / 40) + kick, (-4.2 + 1.2 * e) * CD - back, (1.25 - .1 * e) * CH.get('cam_z', 1.0) + kick); tg.location = (0, 0, CH.get('look_z', 1.02) + .02 * math.sin(f / 50))
    cam.keyframe_insert('location', frame=f); tg.keyframe_insert('location', frame=f)

sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4; sc.cycles.transparent_max_bounces = 32
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, PCT; sc.render.fps = FPS; sc.frame_end = NF
sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = .15; sc.render.image_settings.file_format = 'PNG'; os.makedirs(OUT, exist_ok=True)
frames = [int(x) for x in FR.split(',')] if ',' in FR or '-' not in FR else list(range(int(FR.split('-')[0]), int(FR.split('-')[1]) + 1))
for f in frames:
    if os.path.exists(os.path.join(OUT, 'f%03d.png' % f)): continue
    sc.frame_set(f); sc.render.filepath = os.path.join(OUT, 'f%03d.png' % f); bpy.ops.render.render(write_still=True); print('frame', f, flush=True)
print('ALL DONE')
