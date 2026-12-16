# Luffy v2: reference rules — flat toon colour, thick ink, big drawn face, dumpling/cylinder head, thin body, noodle arms, stick legs, flat shoulder flaps.
import bpy, math, sys, os, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
import toonkit as K
from toonkit import toon, rbox, pill, ball, tube, plate, empty, srgb
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp'; VIEWS = sys.argv[2:] or ['front']
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
ROOT = empty('ROOT')

SKIN = '#f6c9a0'
mSkin = toon('skin', SKIN, shade='#d99a7c')
mVest = toon('vest', '#d8262a', shade='#9a1424', decal=('luffy_vest2.png', .78, .8))
mVestP = toon('vestp', '#d8262a', shade='#9a1424')
mBlue = toon('blue', '#2f62c8', shade='#1d3a8a')
mYel = toon('sash', '#f4c43a', shade='#c98a1c')
mHair = toon('hair', '#1b1626', shade='#0c0a12', grain=0)
mWhite = toon('cuff', '#f6f1e8', shade='#b9b2c8', stripes=(4.5, '#3a3448'))
mStraw = toon('straw', '#f0bd3e', shade='#c08422', straw=True)
mBand = toon('band', '#d6262a', shade='#981424')
mFoot = toon('foot', '#e9e2d6', shade='#a8a0b4')

# ---- legs: long thin sticks, small white shoes
for s in (-1, 1):
    tube(f'leg{s}', [Vector((s * .15, 0, .62)), Vector((s * .15, 0, .1))], .045, mSkin, ROOT)
    pill(f'shoe{s}', .08, .14, .09, (s * .15, -.04, .05), mFoot, ROOT, bev=.04)
# ---- shorts: two straight tubes with rolled cuffs
for s in (-1, 1):
    pill(f'short{s}', .17, .18, .6, (s * .17, 0, .98), mBlue, ROOT, bev=.05)
    pill(f'cuff{s}', .2, .21, .12, (s * .17, 0, .7), mWhite, ROOT, bev=.05)
pill('hips', .37, .24, .22, (0, 0, 1.26), mBlue, ROOT, bev=.08)
# ---- torso: a narrow rounded cylinder in the vest
pill('torso', .39, .26, .82, (0, 0, 1.75), mVest, ROOT, bev=.12, taper=1.04)
pill('sash', .41, .28, .15, (0, 0, 1.38), mYel, ROOT, bev=.05)
ball('knot', .08, (-.2, -.28, 1.38), mYel, ROOT, scale=(1.2, .7, 1))
plate('tail1', .09, .26, .04, (-.25, -.29, 1.22), mYel, ROOT, rot=(0, .25, 0)); plate('tail2', .09, .22, .04, (-.14, -.29, 1.24), mYel, ROOT, rot=(0, -.2, 0))
# ---- shoulder flaps: flat plates sticking out and down, like the reference
for s in (-1, 1):
    plate(f'flap{s}', .36, .24, .3, (s * .47, 0, 2.08), mVestP, ROOT, rot=(0, -s * .55, 0))
# ---- noodle arms: one smooth tube, small round fists
for s in (-1, 1):
    tube(f'arm{s}', [Vector((s * .42, 0, 2.02)), Vector((s * .56, -.02, 1.7)), Vector((s * .58, -.06, 1.36))], .07, mSkin, ROOT)
    ball(f'fist{s}', .12, (s * .58, -.08, 1.28), mSkin, ROOT, scale=(1, .95, 1.05))
# ---- head: a fat dumpling / squat cylinder, cheeks wider low down
HEAD = empty('HEAD', ROOT, (0, 0, 2.18 + .44))
HW, HD, HH = .98, .84, .88
hd = pill('skull', HW / 2, HD / 2, HH, (0, 0, 0), None, HEAD, bev=.3, verts=64)
for v in hd.data.vertices:
    z = v.co.z / (HH / 2)
    if z < .3: k = min(1, (.3 - z) / 1.0); v.co.x *= 1 + .1 * math.sin(k * math.pi * .85); v.co.y *= 1 + .04 * k
hd.data.materials.append(toon('face', SKIN, shade='#d99a7c', decal=('luffy2_face_neutral.png', HW, HH)))
# hair: a cap under the hat, plus spiky locks hugging the head
cap = hd.copy(); cap.data = hd.data.copy(); sc.collection.objects.link(cap); cap.name = 'hair'; cap.data.materials.clear(); cap.data.materials.append(mHair)
cap.data.transform(Matrix.Diagonal(Vector((1.04, 1.05, 1.04, 1))))
import bmesh
bm = bmesh.new(); bm.from_mesh(cap.data)
def cut(c):
    a = abs(math.atan2(c.x, -c.y)); k = min(1, max(0, (a - 1.9) / .7)); return .2 - .5 * k * k * (3 - 2 * k)
bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_center_median().z < cut(f.calc_center_median())], context='FACES'); bm.to_mesh(cap.data); bm.free()
dg = bpy.context.evaluated_depsgraph_get(); BV = BVHTree.FromObject(hd, dg)
def lock(name, a, zb, L, r, out=.3, curl=0.):
    d0 = Vector((math.sin(a), -math.cos(a), zb / .45)).normalized(); hit = BV.ray_cast(Vector((0, 0, 0)), d0)
    if hit[0] is None: return
    p, n = hit[0], hit[1]; n = Vector((n.x, n.y, 0)).normalized()
    dirv = (Vector((0, 0, -1)) + n * out + Vector((-n.y, n.x, 0)) * curl).normalized()
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=r, radius2=0, depth=L); o = bpy.context.object; o.name = name
    for v in o.data.vertices: v.co.z += L / 2; v.co.y *= .36; v.co.y -= (v.co.z / L) ** 2 * L * .12
    zz = dirv; yy = (n - zz * n.dot(zz)).normalized(); xx = yy.cross(zz)
    M = Matrix((xx, yy, zz)).transposed().to_4x4(); M.translation = p * 1.02
    K.finish(o, mHair, HEAD); o.matrix_basis = M
random.seed(3); i = 0
for a in [x * .21 for x in range(-15, 16)]:
    if abs(a) < .62: continue
    back = abs(a) > 2.3; zb = (.16 if not back else -.12) + random.uniform(-.03, .03)
    lock(f'lock{i}', a, zb, (.22 if back else (.2 if abs(a) < 1.3 else .25)) + random.uniform(-.04, .05), .13, out=.25 + (.25 if abs(a) < 1.2 else 0), curl=random.uniform(-.25, .25)); i += 1
# a few spikes standing up behind the crown
for k, (x, ang) in enumerate([(-.28, .5), (-.1, .2), (.1, -.2), (.28, -.5)]):
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=.09, radius2=0, depth=.3); o = bpy.context.object; o.name = f'crest{k}'
    for v in o.data.vertices: v.co.z += .15; v.co.y *= .45
    K.finish(o, mHair, HEAD); o.location = (x, .3, .36); o.rotation_euler = (-.5, ang, 0)
# ---- straw hat: seen a little from above like the reference; tilted back
HAT = empty('HAT', HEAD, (0, .04, .3)); HAT.rotation_euler = (math.radians(-6), 0, math.radians(3))
bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=.84, depth=.035, end_fill_type='TRIFAN'); br = bpy.context.object; br.name = 'brim'
bpy.context.view_layer.objects.active = br; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.subdivide(number_cuts=4); bpy.ops.object.mode_set(mode='OBJECT')
for v in br.data.vertices:
    r = math.hypot(v.co.x, v.co.y)
    if r > .6: v.co.z += ((r - .6) / .24) ** 2 * .045
K.finish(br, mStraw, HAT)
pill('crown', .46, .46, .44, (0, 0, .22), mStraw, HAT, bev=.24, taper=.9, verts=64)
pill('band', .475, .475, .12, (0, 0, .09), mBand, HAT, bev=.0, verts=64)

K.setup(sc)
cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 24
V = {'front': (0, 50, (0, -9.0, 3.3), (0, 0, 1.78)), 'q34': (-35, 50, (0, -9.0, 3.3), (0, 0, 1.78)), 'side': (-90, 50, (0, -9.0, 3.3), (0, 0, 1.78)),
     'close': (-12, 50, (0, -3.8, 3.55), (0, 0, 2.62)), 'back34': (-145, 50, (0, -9.0, 3.3), (0, 0, 1.78))}
for vn in VIEWS:
    yaw, f, cl, tg = V[vn]; ROOT.rotation_euler = (0, 0, math.radians(yaw)); cam.lens = f
    co.location = cl; co.rotation_euler = (Vector(tg) - Vector(cl)).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = os.path.join(OUT, f'luffy2_{vn}.png'); bpy.ops.render.render(write_still=True); print('rendered', vn, flush=True)
