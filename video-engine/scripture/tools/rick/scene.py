"""Rick's clips character test, built from scratch (user: "Dont adjust just start from scratch"). Follows the free skill's
notes (docs/ref/rick-style-short/characters.md sections 1-4, world.md) and the video the user sent (docs/ref/rick/):
  - the character is painted cards (tools/rick/paint.py) on a skeleton: body hinged at the hips, head on the neck, face cards
    swapped per expression, limbs drawn live as 3-point Bezier tubes (sleeves and pant legs in colour, a dark line behind),
    hand discs and foot ellipses; his bone lengths (arms .78/.72, legs 1.17/1.12) and joint spots (shoulders (-.39, 1.18)
    and (.55, 1.18), hips (-.2, 2.63) and (.38, 2.63), feet at y 4.88), in head units (head radius 1), 1.85 m tall;
  - a real world: wood plank wall and dirt floor with real textures, ONE hard low sun with real shadows and a cool fill,
    a shadow twin per card turned to face the sun so the whole silhouette casts;
  - the camera glides in, lands, holds (his camera rule); always-on life (breathing, sway, head tilt, blinks); poses keyed
    with anticipation, a quick move, a small overshoot and a settle.
  PYTHONPATH=build/pybpy python3 tools/rick/scene.py -- PARTS_DIR OUT_DIR PCT SAMPLES FRAMES(e.g. 12,34,58,84 or 1-96)
"""
import bpy, bmesh, math, sys, os, json
from mathutils import Vector

a = sys.argv[sys.argv.index('--') + 1:]
PARTS, OUT, PCT, SAMPLES, FR = a[0], a[1], int(a[2]), int(a[3]), a[4]
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); PH = os.path.join(ROOT, 'build', 'assets', 'ph')
FPS, NF = 24, 96
HEIGHT = 1.85; U = HEIGHT / 5.92                                   # metres per head unit (head top -1.04 .. feet 4.88)
RIG = json.load(open(os.path.join(PARTS, 'rig.json'))) if os.path.exists(os.path.join(PARTS, 'rig.json')) else {}     # a build's own proportions (tools/rick/kael.py)
FEET, TOP = RIG.get('FEET', 4.88), RIG.get('TOP', -1.04); HEIGHT = RIG.get('HEIGHT', HEIGHT); U = HEIGHT / (FEET - TOP)
COL = json.load(open(os.path.join(PARTS, 'colors.json'))); LOOK = COL.get('look'); lin = lambda c: tuple((v / 255) ** 2.2 for v in c)
INK = lin((27, 22, 34))
SUN_AZ = math.radians(-35)                                         # sun from the front-left, low

bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def link(o): sc.collection.objects.link(o); return o
def nt_of(m): m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); return nt

# ---------------- materials
def pbr(name, folder, scale=1.0, tint=(1, 1, 1)):
    """Real texture set (Poly Haven, CC0): colour, roughness, normal."""
    m = bpy.data.materials.new(name); nt = nt_of(m); N = nt.nodes.new; L = nt.links.new
    tc = N('ShaderNodeTexCoord'); mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale, scale, scale); L(tc.outputs['Object'], mp.inputs['Vector'])
    def tex(f, non=False):
        t = N('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(PH, folder, f)); t.projection = 'BOX'; t.projection_blend = .2
        if non: t.image.colorspace_settings.name = 'Non-Color'
        L(mp.outputs[0], t.inputs[0]); return t
    d, r, n = tex('Diffuse.jpg'), tex('Rough.jpg', True), tex('nor_gl.jpg', True)
    bs = N('ShaderNodeBsdfPrincipled'); mx = N('ShaderNodeMixRGB'); mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; L(d.outputs[0], mx.inputs[1]); mx.inputs[2].default_value = (*tint, 1)
    L(mx.outputs[0], bs.inputs['Base Color']); L(r.outputs[0], bs.inputs['Roughness']); nm = N('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = .8; L(n.outputs[0], nm.inputs['Color']); L(nm.outputs[0], bs.inputs['Normal'])
    L(bs.outputs[0], N('ShaderNodeOutputMaterial').inputs['Surface']); return m
def card_mat(png):
    """A painted card: its colour lit by the scene (normal map from the painted roundness) plus enough emission that the
    drawing stays readable in shadow; the alpha edge squeezed (MapRange .35-.65) so it is crisp, never blurry."""
    m = bpy.data.materials.new('card'); nt = nt_of(m); N = nt.nodes.new; L = nt.links.new
    im = N('ShaderNodeTexImage'); im.image = bpy.data.images.load(png); im.interpolation = 'Cubic'; im.extension = 'CLIP'
    bs = N('ShaderNodeBsdfPrincipled'); bs.inputs['Roughness'].default_value = .7; bs.inputs['Specular IOR Level'].default_value = .1; L(im.outputs['Color'], bs.inputs['Base Color'])
    npng = png[:-4] + '_n.png'
    if os.path.exists(npng):
        ni = N('ShaderNodeTexImage'); ni.image = bpy.data.images.load(npng); ni.image.colorspace_settings.name = 'Non-Color'; ni.extension = 'CLIP'; nm = N('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = .35; L(ni.outputs['Color'], nm.inputs['Color']); L(nm.outputs[0], bs.inputs['Normal'])
    em = N('ShaderNodeEmission'); L(im.outputs['Color'], em.inputs['Color']); em.inputs['Strength'].default_value = .62
    if RIG.get('painted'):     # parts that carry their own painted shading (tools/rick/canvas_paint.js): mostly the painting, a little scene light
        em.inputs['Strength'].default_value = 1.0; ad = N('ShaderNodeMixShader'); ad.inputs[0].default_value = .82; L(bs.outputs[0], ad.inputs[1]); L(em.outputs[0], ad.inputs[2])
    else: ad = N('ShaderNodeAddShader'); L(bs.outputs[0], ad.inputs[0]); L(em.outputs[0], ad.inputs[1])
    mr = N('ShaderNodeMapRange'); mr.inputs['From Min'].default_value, mr.inputs['From Max'].default_value = .35, .65; L(im.outputs['Alpha'], mr.inputs['Value'])
    tr = N('ShaderNodeBsdfTransparent'); mx = N('ShaderNodeMixShader'); L(mr.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(ad.outputs[0], mx.inputs[2])
    L(mx.outputs[0], N('ShaderNodeOutputMaterial').inputs['Surface']); return m
def solid(name, col, emit=.35, rough=.8):
    m = bpy.data.materials.new(name); nt = nt_of(m); N = nt.nodes.new; L = nt.links.new
    bs = N('ShaderNodeBsdfPrincipled'); bs.inputs['Base Color'].default_value = (*col, 1); bs.inputs['Roughness'].default_value = rough; bs.inputs['Specular IOR Level'].default_value = .1
    em = N('ShaderNodeEmission'); em.inputs['Color'].default_value = (*col, 1); em.inputs['Strength'].default_value = emit
    ad = N('ShaderNodeAddShader'); L(bs.outputs[0], ad.inputs[0]); L(em.outputs[0], ad.inputs[1]); L(ad.outputs[0], N('ShaderNodeOutputMaterial').inputs['Surface']); return m
INKM = solid('ink', INK, emit=1.0)
def flat(name, col, k=.92):
    """Flat, unlit colour (his limbs are drawn lines, not lit objects: skill notes, 'emission ink material')."""
    m = bpy.data.materials.new(name); nt = nt_of(m); em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (*col, 1); em.inputs['Strength'].default_value = k
    nt.links.new(em.outputs[0], nt.nodes.new('ShaderNodeOutputMaterial').inputs['Surface']); return m
FLATINK = flat('flatink', INK, 1.0)

# ---------------- the world: plank wall, dirt floor, one hard sun, cool fill
def box(name, loc, size, mat):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(mat); o = link(bpy.data.objects.new(name, me)); o.location = loc; return o
box('floor', (0, 1.5, -.05), (14, 10, .1), pbr('dirt', 'burned_ground_01', .45, (1.0, .86, .7)))
box('wall', (0, 2.2, 2.5), (14, .2, 5.2), pbr('planks', 'brown_planks_03', .55, (1.0, .9, .78)))
for k_, x_ in enumerate((-1.9, 1.7)): box('post', (x_, 2.0, 2.4), (.16, .16, 5), pbr('post%d' % k_, 'brown_planks_03', 1.4, (.7, .55, .42)))
sun = link(bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))); sun.data.energy = 4.6; sun.data.angle = math.radians(2.5); sun.data.color = (1.0, .88, .72)
sun.rotation_euler = (math.radians(58), 0, SUN_AZ)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.32, .4, .55, 1); bg.inputs[1].default_value = .8

# ---------------- the character
def M(x, y): return Vector((x * U, 0, (FEET - y) * U))               # painter (head units, y down) -> root space (x right, z up)
root = link(bpy.data.objects.new('root', None)); root.location = (0, 0, 0)
def empty(name, parent, loc):
    o = link(bpy.data.objects.new(name, None)); o.parent = parent; o.location = loc; return o
def quad(name, png, parent, pivot, depth, shadow=True):
    """A painted card as a quad in the root's XZ plane, its object origin at the pivot (painter units), pushed `depth` toward the lens."""
    j = json.load(open(png[:-4] + '.json')); x0, y0, w_, h_ = j['x0'], j['y0'], j['w'] / j['R'], j['h'] / j['R']; px, py = pivot
    vs = [((x0 - px) * U, 0, -(y0 + h_ - py) * U), ((x0 + w_ - px) * U, 0, -(y0 + h_ - py) * U), ((x0 + w_ - px) * U, 0, -(y0 - py) * U), ((x0 - px) * U, 0, -(y0 - py) * U)]
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], [(0, 1, 2, 3)]); uv = me.uv_layers.new()
    for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): uv.data[i].uv = q
    me.materials.append(card_mat(png)); o = link(bpy.data.objects.new(name, me)); o.parent = parent; o.location = (0, -depth * U, 0); o.visible_shadow = False
    if shadow:   # the shadow twin: same card, turned to face the sun, seen only by shadow rays
        tw = link(bpy.data.objects.new(name + '_twin', me)); tw.parent = o; tw.rotation_euler[2] = SUN_AZ; tw.location = (0, .35, 0)       # behind the cards, so it shades the floor and wall, never the character itself
        for k in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_volume_scatter'): setattr(tw, k, False)
    return o
HIP = tuple(RIG.get('HIP', (.04, 2.38))); NECK = tuple(RIG.get('NECK', (.04, .9))); DEP = RIG.get('depth', {})
hips = empty('hips', root, M(*HIP)); body = quad('body', os.path.join(PARTS, 'body.png'), hips, HIP, 0)
neck = empty('neck', hips, M(*NECK) - M(*HIP)); head = quad('head', os.path.join(PARTS, 'head.png'), neck, (0, 0), .012)
head.location = head.location + (M(0, 0) - M(*NECK))
if os.path.exists(os.path.join(PARTS, 'tails.png')): quad('tails', os.path.join(PARTS, 'tails.png'), hips, HIP, DEP.get('tails', -.26))       # coat tails behind the legs
if os.path.exists(os.path.join(PARTS, 'hat.png')):
    hat = quad('hat', os.path.join(PARTS, 'hat.png'), neck, (0, 0), DEP.get('hat', .028)); hat.location = hat.location + (M(0, 0) - M(*NECK))
faces = {}
for f in os.listdir(PARTS):
    if f.startswith('face_') and f.endswith('.png'):
        nm = f[5:-4]; fo = quad('face_' + nm, os.path.join(PARTS, f), neck, (0, 0), .02, shadow=False); fo.location = fo.location + (M(0, 0) - M(*NECK)); faces[nm] = fo
# limbs: a colour tube and a dark line tube behind it, as 3-point Beziers
SLEEVE, PANTS, SKIN, SHOE = flat('sleeve', lin(COL['shirt'])), flat('pants', lin(COL['pants'])), flat('skin', lin(COL['skin'])), flat('shoe', lin((34, 28, 30)))
ARM_R, LEG_R, LINE = RIG.get('ARM_R', .062), RIG.get('LEG_R', .07), RIG.get('LINE', .026)                                # his limbs are thin: about a tenth of the head's width                   # his tube radii (head units), a touch fuller for cloth; the line around them
def tube(name, r, mat, depth):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r * U; cu.bevel_resolution = 6; cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(2); o = link(bpy.data.objects.new(name, cu)); o.data.materials.append(mat); o.parent = root; o.location = (0, -depth * U, 0); return o, sp
def bez_pts(A, J, B, n=12):
    """The limb's path: two cubic segments through the joint, end handles a third of the bone, a rounded bend at the joint."""
    mn = min(math.dist(A, J), math.dist(J, B)) * .22; d = (B[0] - A[0], B[1] - A[1]); L_ = math.hypot(*d) or 1; d = (d[0] / L_, d[1] / L_)
    segs = ((A, (A[0] + (J[0] - A[0]) * .33, A[1] + (J[1] - A[1]) * .33), (J[0] - d[0] * mn, J[1] - d[1] * mn), J),
            (J, (J[0] + d[0] * mn, J[1] + d[1] * mn), (B[0] + (J[0] - B[0]) * .33, B[1] + (J[1] - B[1]) * .33), B))
    out = []
    for k, (p0, p1, p2, p3) in enumerate(segs):
        for i in range(n + (1 if k else 0)):
            t = i / n; u = 1 - t
            if k and i == 0: continue
            out.append(tuple(u ** 3 * p0[j] + 3 * u * u * t * p1[j] + 3 * u * t * t * p2[j] + t ** 3 * p3[j] for j in (0, 1)))
    return out
class Ribbon:
    """A limb drawn FLAT (user: "i hate how the arms and legs are 3d"): a strip of colour along the path, tapering from r0 to
    r1, round ends, and the same strip a line-width wider in ink just behind it. Rebuilt for every rendered frame."""
    def __init__(self, name, r, mat, depth):
        self.r0, self.r1 = (r, r) if isinstance(r, (int, float)) else tuple(r); self.depth = depth; self.path = {}; self.objs = []
        for nm, m_, g, dz in ((name + '_line', FLATINK, LINE, -.012), (name, mat, 0, 0)):
            me = bpy.data.meshes.new(nm); o = link(bpy.data.objects.new(nm, me)); me.materials.append(m_); o.parent = root; o.visible_shadow = False; self.objs.append((o, g, dz))
    def key(self, A, J, B, f): self.path[f] = (A, J, B)
    def build(self, f):
        pts = bez_pts(*self.path[f]); n = len(pts)
        for o, g, dz in self.objs:
            Y = Vector((0, -(self.depth + dz) * U, 0)); vs, fs = [], []
            for i, p in enumerate(pts):
                q0, q1 = pts[max(0, i - 1)], pts[min(n - 1, i + 1)]; tx, ty = q1[0] - q0[0], q1[1] - q0[1]; tl = math.hypot(tx, ty) or 1; nx, ny = -ty / tl, tx / tl
                w = self.r0 + (self.r1 - self.r0) * i / (n - 1) + g
                vs += [M(p[0] + nx * w, p[1] + ny * w) + Y, M(p[0] - nx * w, p[1] - ny * w) + Y]
                if i: fs.append((2 * i - 2, 2 * i, 2 * i + 1, 2 * i - 1))
            for p, w in ((pts[0], self.r0 + g), (pts[-1], self.r1 + g)):          # round ends
                c0 = len(vs); vs.append(M(*p) + Y); k = 20
                for j in range(k): a_ = j / k * 2 * math.pi; vs.append(M(p[0] + math.cos(a_) * w, p[1] + math.sin(a_) * w) + Y)
                fs += [(c0, c0 + 1 + j, c0 + 1 + (j + 1) % k) for j in range(k)]
            me = o.data; me.clear_geometry(); me.from_pydata([tuple(v) for v in vs], [], fs); me.update()
RIBBONS = []
def limb(name, r, mat, depth):
    rb = Ribbon(name, r, mat, depth); RIBBONS.append(rb); return rb
def disc(name, rx, ry, mat, depth, line=LINE):
    out = []
    for m_, g, dz in ((FLATINK, line, -.004), (mat, 0, 0)):
        bm = bmesh.new(); n = 28; vs = [bm.verts.new(((rx + g) * U * math.cos(i / n * 2 * math.pi), 0, (ry + g) * U * math.sin(i / n * 2 * math.pi))) for i in range(n)]; bm.faces.new(vs)
        me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(m_); o = link(bpy.data.objects.new(name, me)); o.parent = root; o['d'] = (depth + dz) * U; out.append(o)
    return out
SIDES = (-1, 1)
arms = {s: limb('arm', ARM_R, SLEEVE, DEP.get('arm', .12)) for s in SIDES}; legs = {s: limb('leg', LEG_R, PANTS, DEP.get('leg', -.15)) for s in SIDES}
FOOT = RIG.get('foot', (.22, .085)); feet = {s: disc('foot', FOOT[0], FOOT[1], SHOE, RIG.get('depth', {}).get('foot', -.06)) for s in SIDES}
if RIG.get('hands') == 'cards':     # big drawn hands (open palm / fist), wrist at the card origin, turned along the forearm
    hands = {s: {k: quad('hand_' + k, os.path.join(PARTS, 'hand_%s.png' % k), root, (0, 0), dp) for k, dp in (('open', .17), ('fist', .21))} for s in SIDES}
else: hands = {s: disc('hand', .14, .14, SKIN, .15) for s in SIDES}
SHOULDER = {-1: (-.52, 1.26), 1: (.6, 1.26)}; HIPJ = {-1: (-.3, 2.38), 1: (.38, 2.38)}; A1, A2, L1, L2 = .68, .62, 1.27, 1.22
if RIG: SHOULDER = {int(k): tuple(v) for k, v in RIG['SHOULDER'].items()}; HIPJ = {int(k): tuple(v) for k, v in RIG['HIPJ'].items()}; (A1, A2), (L1, L2) = RIG['A'], RIG['L']   # shoulders inside the egg: arms hang over its front, never round its side      # measured on his frame: arms from the egg's sides, legs about 2.5 heads radii long

def ik2(S, T, l1, l2, side):
    """2-bone IK in the plane (painter units, y down). The joint goes to the OUTSIDE of the body (side -1 / +1): elbows and
    knees never fold in across the body."""
    dx, dy = T[0] - S[0], T[1] - S[1]; d = max(abs(l1 - l2) + 1e-3, min(math.hypot(dx, dy), (l1 + l2) * .999)); ang = math.atan2(dy, dx)
    T = (S[0] + math.cos(ang) * d, S[1] + math.sin(ang) * d); a = math.acos(max(-1, min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))))
    c = [(S[0] + math.cos(ang + b * a) * l1, S[1] + math.sin(ang + b * a) * l1) for b in (1, -1)]
    return max(c, key=lambda e: side * e[0] + (.3 * -e[1] if T[1] < S[1] - .45 else .25 * e[1])), T        # elbows hang down unless the hand is well above the shoulder
def set_bezier(sp, A, J, B, f):
    """Bezier through shoulder/hip A, elbow/knee J, hand/foot B: end handles at a third of the bone, a rounded joint."""
    pts = sp.bezier_points; mn = min(math.dist(A, J), math.dist(J, B)) * .22
    def V(p): return M(*p)
    dirAB = Vector((B[0] - A[0], B[1] - A[1])).normalized() if math.dist(A, B) > 1e-6 else Vector((0, 1))
    for i, (p, hl, hr) in enumerate(((A, A, (A[0] + (J[0] - A[0]) * .33, A[1] + (J[1] - A[1]) * .33)), (J, (J[0] - dirAB.x * mn, J[1] - dirAB.y * mn), (J[0] + dirAB.x * mn, J[1] + dirAB.y * mn)), (B, (B[0] + (J[0] - B[0]) * .33, B[1] + (J[1] - B[1]) * .33), B))):
        pt = pts[i]; pt.handle_left_type = pt.handle_right_type = 'FREE'; pt.co, pt.handle_left, pt.handle_right = V(p), V(hl), V(hr)
        for k in ('co', 'handle_left', 'handle_right'): pt.keyframe_insert(k, frame=f)

# ---------------- acting: key poses on beats (painter units, relative to the root), with anticipation, overshoot, settle
REST = dict(hand={-1: (-.44, 2.34), 1: (.54, 2.32)}, lean=0, squash=1, hop=0, tilt=0, face='neutral')
TALK_ALT, LIDDED = 'grin', ('neutral', 'talk', 'grin', 'smirk')
BEATS = [   # frame, hand targets, lean (deg, + leans right), squash, face
    (0,  dict()),
    (20, dict(hand={1: (1.25, -.35)}, lean=-6, tilt=6, face='grin', wave=1)),
    (44, dict(hand={-1: (-2.4, .9)}, lean=-10, tilt=-4, face='shout')),
    (54, dict(hand={-1: (-2.35, .95)}, lean=-7, tilt=-2, face='talk')),
    (68, dict(hand={-1: (-.95, 2.15), 1: (1.08, 2.12)}, lean=3, tilt=5, face='laugh', chuckle=1)),
]
if LOOK == 'surgeon':   # the room: calm, sword held upright at his side; the free hand rises palm up, a small orb, then the dome
    SW0, SW1 = (-1.12, FEET - .02), (-1.42, -2.45)                           # sword tip on the ground, the hilt up past the hat (his frame)
    def sword_x(y): return SW0[0] + (SW1[0] - SW0[0]) * (y - SW0[1]) / (SW1[1] - SW0[1])
    GRIP = (sword_x(3.42) + .04, 3.42)      # low on the sword: the arm hangs nearly straight
    FREE = (1.06, 3.46)
    REST = dict(hand={-1: GRIP, 1: FREE}, lean=0, squash=1, hop=0, tilt=0, face='cool'); TALK_ALT, LIDDED = 'cool', ('cool', 'smug', 'talk', 'focus')
    BEATS = [(0, dict()),
             (20, dict(hand={1: (2.15, .85)}, lean=2, tilt=-3, face='focus')),
             (34, dict(hand={1: (1.95, -.45)}, lean=2, tilt=-1, face='talk')),
             (42, dict(hand={1: (1.9, -.75)}, lean=-3, tilt=4, face='focus', squash=1.03)),
             (62, dict(hand={1: (1.95, -.6)}, lean=-1, tilt=6, face='smug')),
             (80, dict(hand={1: FREE}, lean=0, tilt=4, face='smug'))]
def pose_at(f):
    """Each beat: 3 frames of anticipation the other way, a 5-frame snap with 8% overshoot, a settle."""
    cur = dict(REST, hand=dict(REST['hand'])); prev = dict(cur, hand=dict(cur['hand']))
    for fb, b in BEATS:
        if f < fb - 3: break
        prev = dict(cur, hand=dict(cur['hand'])); tgt = dict(REST, hand=dict(REST['hand'])); tgt.update({k: v for k, v in b.items() if k != 'hand'}); tgt['hand'].update(b.get('hand', {}))
        t = (f - fb) / 5.0
        if t < 0: e = -.08 * math.sin(math.pi * (t + .6) / .6) if t > -.6 else 0          # anticipation
        elif t < 1: e = 1 - (1 - t) ** 3 + .08 * math.sin(math.pi * t)                   # snap with overshoot
        else: e = 1 + .03 * math.exp(-(t - 1) * 1.5) * math.sin((t - 1) * 3)              # settle
        lerp = lambda a_, b_: a_ + (b_ - a_) * e
        cur = dict(tgt); cur['hand'] = {s: (lerp(prev['hand'][s][0], tgt['hand'][s][0]), lerp(prev['hand'][s][1], tgt['hand'][s][1])) for s in SIDES}
        for k in ('lean', 'squash', 'hop', 'tilt'): cur[k] = lerp(prev[k], tgt[k])
        cur['face'] = tgt['face'] if f >= fb else prev['face']; cur['_t0'] = fb
    return cur
def life(f, seed=1.3):
    """Never a still frame: breathing, sway, head tilt (periods from the skill's notes), and blinks."""
    t = f + seed * 40
    return dict(squash=1 + .014 * math.sin(2 * math.pi * t / 46), lean=1.1 * math.sin(2 * math.pi * t / 71) + .7 * math.sin(2 * math.pi * t / 23) + .35 * math.sin(2 * math.pi * t / 13),
                tilt=1.6 * math.sin(2 * math.pi * t / 57) + 1.1 * math.sin(2 * math.pi * t / 19) + .5 * math.sin(2 * math.pi * t / 11), blink=(f % 70) in (31, 32, 33))

for o in list(faces.values()): o.scale = (0, 0, 0)
for f in range(1, NF + 1):
    p = pose_at(f); lf = life(f); lean = p['lean'] + lf['lean']; sq = p['squash'] * lf['squash']; hop = p['hop']
    if p.get('chuckle'): hop += .05 * abs(math.sin((f - p['_t0']) * .55)); sq *= 1 + .03 * math.sin((f - p['_t0']) * 1.1)
    hips.rotation_euler[1] = math.radians(lean); hips.scale = (1 / math.sqrt(sq), 1, sq); hips.location = M(*HIP) + Vector((0, 0, hop * U))
    hips.keyframe_insert('rotation_euler', frame=f); hips.keyframe_insert('scale', frame=f); hips.keyframe_insert('location', frame=f)
    neck.rotation_euler[1] = math.radians(-lean * .5 + p['tilt'] + lf['tilt']); neck.keyframe_insert('rotation_euler', frame=f)
    fn = 'blink' if (lf['blink'] and p['face'] in LIDDED) else p['face']
    if p['face'] == 'talk' and f % 6 < 3: fn = TALK_ALT
    for nm, o in faces.items(): o.scale = (1, 1, 1) if nm == fn else (0, 0, 0); o.keyframe_insert('scale', frame=f)
    th = math.radians(lean); c_, s_ = math.cos(th), math.sin(th)
    def body_pt(q):       # a point on the body, moved with the lean (about the hips), the squash and the hop
        dx, dy = q[0] - HIP[0], (q[1] - HIP[1]) * sq
        return (HIP[0] + dx * c_ - dy * s_, HIP[1] + dx * s_ + dy * c_ - hop)
    for s in SIDES:
        S = body_pt(SHOULDER[s]); T = p['hand'][s]
        if p.get('wave') and s == 1: T = (T[0] + .2 * math.sin(f * .7), T[1])
        E, T = ik2(S, T, A1, A2, s)
        arms[s].key(S, E, T, f)
        if isinstance(hands[s], dict):
            fd = (T[0] - E[0], T[1] - E[1]); phi = math.atan2(fd[0], fd[1]); use = 'fist' if (LOOK == 'surgeon' and s == -1) else 'open'
            for k, o in hands[s].items():
                o.location = M(*T) + Vector((0, -(.21 if k == 'fist' else .17) * U, 0)); o.rotation_euler[1] = -phi; o.scale = ((s if k == 'open' else -s), 1, 1) if k == use else (0, 0, 0)
                o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_euler', frame=f); o.keyframe_insert('scale', frame=f)
        else:
            for o in hands[s]: o.location = M(*T) + Vector((0, -o['d'], 0)); o.keyframe_insert('location', frame=f)
        H = body_pt(HIPJ[s]); Fp = (HIPJ[s][0] + s * .04, FEET)
        K, Fp = ik2(H, Fp, L1, L2, s)
        legs[s].key(H, K, Fp, f)
        for o in feet[s]: o.location = M(Fp[0] + s * .1, Fp[1] - .06) + Vector((0, -o['d'], 0)); o.keyframe_insert('location', frame=f)

# ---------------- props and powers
if LOOK == 'surgeon':
    def pb(name, col, rough=.5, metal=0.0, emit=0.0):
        m = bpy.data.materials.new(name); nt = nt_of(m); bs = nt.nodes.new('ShaderNodeBsdfPrincipled'); bs.inputs['Base Color'].default_value = (*col, 1)
        bs.inputs['Roughness'].default_value = rough; bs.inputs['Metallic'].default_value = metal
        if emit: bs.inputs['Emission Color'].default_value = (*col, 1); bs.inputs['Emission Strength'].default_value = emit
        nt.links.new(bs.outputs[0], nt.nodes.new('ShaderNodeOutputMaterial').inputs['Surface']); return m
    def obj(name, bm, mat, loc=(0, 0, 0), rot=None, parent=None):
        me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); [setattr(pg, 'use_smooth', True) for pg in me.polygons]; me.materials.append(mat)
        o = link(bpy.data.objects.new(name, me)); o.location = loc; o.parent = parent
        if rot: o.rotation_euler = rot
        return o
    def rod(name, A, B, r, mat, seg=16):    # a cylinder from painter point A to B (head units), DEPTH toward the lens
        a, b = M(*A) + Vector((0, -SDEP * U, 0)), M(*B) + Vector((0, -SDEP * U, 0)); d = b - a
        bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r * U, radius2=r * U, depth=d.length)
        o = obj(name, bm, mat, (a + b) / 2, parent=root); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d.normalized()); return o
    def ball(name, P, r, mat, dy=0.0):
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=1); o = obj(name, bm, mat, M(*P) + Vector((0, -(SDEP + dy) * U, 0)), parent=root); o.scale = (r[0] * U, r[1] * U, r[2] * U); return o
    SDEP = .1; GUARD = -1.05
    BLACKLAC, WHITE_, GOLD, FUR, RED = pb('lacquer', (.012, .01, .016), .28), pb('wrap', (.85, .85, .88), .7), pb('gold', (.83, .6, .2), .3, 1.0), pb('fur', (.9, .9, .92), .95), pb('tassel', (.7, .04, .05), .6)
    gx = sword_x(GUARD)
    rod('scabbard', SW0, (gx, GUARD), .085, BLACKLAC); rod('hilt', (gx, GUARD), SW1, .07, WHITE_)
    ax = Vector((SW1[0] - SW0[0], SW1[1] - SW0[1])).normalized()
    for k in range(16):                                            # white crosses down the scabbard
        y = FEET - .35 - k * .34; x = sword_x(y)
        if y < GUARD + .45: break
        for r_ in (40, -40):
            bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); o = obj('x', bm, WHITE_, M(x, y) + Vector((0, -(SDEP + .07) * U, 0)), parent=root); o.scale = (.12 * U, .01 * U, .028 * U); o.rotation_euler = (0, math.radians(r_ + math.degrees(math.atan2(ax.x, -ax.y)) * 0), 0)
    for k in range(7):                                             # black diamonds on the wrapped hilt
        y = GUARD - .18 - k * .19; x = sword_x(y)
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); o = obj('dia', bm, BLACKLAC, M(x, y) + Vector((0, -(SDEP + .06) * U, 0)), parent=root); o.scale = (.06 * U, .01 * U, .06 * U); o.rotation_euler = (0, math.radians(45), 0)
    for r_ in (0, 90):                                             # the cross-shaped gold guard
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); o = obj('guard', bm, GOLD, M(gx, GUARD) + Vector((0, -SDEP * U, 0)), parent=root); o.scale = (.44 * U, .06 * U, .06 * U); o.rotation_euler = (0, math.radians(-8), math.radians(r_))
    ball('hub', (gx, GUARD), (.1, .1, .1), GOLD)
    for k, (dx, dy) in enumerate(((0, 0), (-.13, .02), (.13, .02), (0, -.06), (-.07, .1), (.08, .1))):   # the white fur tuft under the guard
        ball('tuft', (sword_x(GUARD + .22) + dx, GUARD + .22 + dy), (.13, .13, .12), FUR, dy=.02)
    rod('cord', (gx + .12, GUARD + .05), (gx + .2, GUARD + .75), .014, RED, seg=6)
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=12, radius1=.08 * U, radius2=.012 * U, depth=.28 * U); obj('tasselcone', bm, RED, M(gx + .2, GUARD + .92) + Vector((0, -SDEP * U, 0)), parent=root)
    # the room: a small pale-blue orb grows over the open palm, then a dome bursts out from it and settles round him
    def room_mat():
        m = bpy.data.materials.new('room'); nt = nt_of(m); N = nt.nodes.new; L = nt.links.new
        lw = N('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .35
        pw = N('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 4.0; L(lw.outputs['Facing'], pw.inputs[0])
        ad = N('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = 1.0; ad.inputs[2].default_value = .05; ad.use_clamp = True; L(pw.outputs[0], ad.inputs[0])
        em = N('ShaderNodeEmission'); em.inputs['Color'].default_value = (.42, .78, 1.0, 1); em.inputs['Strength'].default_value = 2.4
        tr = N('ShaderNodeBsdfTransparent'); mx = N('ShaderNodeMixShader'); L(ad.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(em.outputs[0], mx.inputs[2])
        L(mx.outputs[0], N('ShaderNodeOutputMaterial').inputs['Surface']); return m
    RM = room_mat(); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=32, radius=1); dome = obj('room', bm, RM)
    for k in ('visible_shadow', 'visible_diffuse', 'visible_glossy'): setattr(dome, k, False)
    glow = link(bpy.data.objects.new('roomglow', bpy.data.lights.new('roomglow', 'POINT'))); glow.data.color = (.45, .78, 1.0); glow.data.shadow_soft_size = .3
    RMAX = 2.25
    for f in range(1, NF + 1):
        hp = pose_at(f)['hand'][1]; palm = M(hp[0] + .02, hp[1] - .42) + Vector((0, -.2 * U, 0))      # just above the open palm
        if f < 26: r, cen, en = .0001, palm, 0
        elif f < 42: u = (f - 26) / 16; r, cen, en = .05 + .09 * (1 - (1 - u) ** 2) + .012 * math.sin(f * 1.3), palm, 60 * u      # the orb over the palm, pulsing
        else:
            u = min(1, (f - 42) / 9); e = 1 - (1 - u) ** 3 + .06 * math.sin(math.pi * u); e = e if u < 1 else 1 + .02 * math.exp(-(f - 51) * .4) * math.sin((f - 51) * 1.4)
            r = .14 + (RMAX - .14) * e; cen = palm.lerp(Vector((0, 0, .2)), min(1, e)); en = 70 * math.exp(-(f - 42) / 4)
        dome.location = cen; dome.scale = (r, r, r); glow.location = cen; glow.data.energy = en
        dome.keyframe_insert('location', frame=f); dome.keyframe_insert('scale', frame=f); glow.keyframe_insert('location', frame=f); glow.data.keyframe_insert('energy', frame=f)

# ---------------- camera: glides in, lands on a medium shot, holds with a breath of drift
cam = link(bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))); sc.camera = cam; cam.data.lens = 35; tg = link(bpy.data.objects.new('tg', None))
c = cam.constraints.new('TRACK_TO'); c.target = tg; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
cam.data.dof.use_dof = True; cam.data.dof.focus_object = tg; cam.data.dof.aperture_fstop = 2.8
for f in range(1, NF + 1):
    e = min(1, f / 30); e = 1 - (1 - e) ** 3
    kick = (.025 * math.exp(-(f - 42) / 4) * math.sin((f - 42) * 2.3)) if (LOOK == 'surgeon' and f >= 42) else 0
    cam.location = (.3 - .15 * e + .03 * math.sin(f / 40) + kick, -4.2 + 1.2 * e - (1.6 * (1 - (1 - min(1, max(0, (f - 42) / 14))) ** 3) if LOOK == 'surgeon' else 0), 1.25 - .1 * e + kick); tg.location = (0, 0, 1.02 + .02 * math.sin(f / 50))
    cam.keyframe_insert('location', frame=f); tg.keyframe_insert('location', frame=f)

sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4; sc.cycles.transparent_max_bounces = 32
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, PCT; sc.render.fps = FPS; sc.frame_end = NF
sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = .15; sc.render.image_settings.file_format = 'PNG'; os.makedirs(OUT, exist_ok=True)
frames = [int(x) for x in FR.split(',')] if ',' in FR or '-' not in FR else list(range(int(FR.split('-')[0]), int(FR.split('-')[1]) + 1))
for f in frames:
    if os.path.exists(os.path.join(OUT, 'f%03d.png' % f)): continue
    for rb in RIBBONS: rb.build(f)
    sc.frame_set(f); sc.render.filepath = os.path.join(OUT, 'f%03d.png' % f); bpy.ops.render.render(write_still=True); print('frame', f, flush=True)
print('ALL DONE')
