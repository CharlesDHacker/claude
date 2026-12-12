"""Rick's-clips test shot: a flat character card standing in a real lit 3D world (docs/ref/rick-style-short).
blender -b --factory-startup -P tools/blender/rick_test_shot.py -- OUT_DIR FRAMES PCT SAMPLES
  FRAMES = "1" or "1-120" or "1,40,80"; frames are written as OUT_DIR/f%04d.png
  Runs best on Blender 5.3 as a Python module (has the OIDN denoiser; Blender 4.0 from apt does not):
    pip install --target build/pybpy bpy==5.3.1
    PYTHONPATH=build/pybpy python3 tools/blender/rick_test_shot.py -- OUT_DIR FRAMES PCT SAMPLES   (100 % at 20 samples ~40 s/frame)
Rules followed: card exactly parallel to the camera every frame; card takes the scene light (normal map) and casts a real
shadow through a sun-facing shadow twin; ONE hard sun (2.5 deg) behind the subject, soft shadowless fill; Poly Haven sky,
ground and rock; three depth levels (ground + boulder by the lens / character / sea, far rocks and sky); camera moves the
whole time on an eased push-in at eye level; Cycles fixed seed, no adaptive sampling, OIDN, AgX.
"""
import bpy, bmesh, math, sys, os, json, random
from mathutils import Vector, Quaternion

argv = sys.argv[sys.argv.index('--') + 1:]
OUT, FRAMES, PCT, SAMPLES = argv[0], argv[1], int(argv[2]), int(argv[3])
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
A = os.path.join(ROOT, 'build', 'assets', 'ph'); CARD = os.path.join(ROOT, 'build', 'rickshot')
os.makedirs(OUT, exist_ok=True)
LOOK = os.environ.get('LOOK', 'iceAdm'); MAG = LOOK == 'magmaAdm'   # which admiral (and which power world) this shot is
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; rnd = random.Random(7)

# ---------------- render settings (flicker lock) ----------------
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = SAMPLES; cy.seed = 0; cy.use_animated_seed = False
cy.use_adaptive_sampling = False
try: cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'
except TypeError: cy.use_denoising = False; print('no OIDN in this Blender build: denoised afterwards')
cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces, cy.transmission_bounces = 8, 3, 3, 8
cy.sample_clamp_indirect = 8; cy.caustics_reflective = cy.caustics_refractive = False
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, PCT
sc.render.fps = 24; sc.frame_start, sc.frame_end = 1, 120; sc.render.use_motion_blur = False
sc.render.image_settings.file_format = 'PNG'
try: sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
except Exception as e: print('look', e)

def img(path, noncolor=False):
    im = bpy.data.images.load(path, check_existing=True)
    if noncolor: im.colorspace_settings.name = 'Non-Color'
    return im
def nodes(mat): mat.use_nodes = True; nt = mat.node_tree; nt.nodes.clear(); return nt
def N(nt, t, **kw):
    n = nt.nodes.new(t)
    for k, v in kw.items(): setattr(n, k, v)
    return n
L = lambda nt, a, b: nt.links.new(a, b)

# ---------------- sky: camera sees a saturated copy, lighting sees a dimmer one (no second sun shadow) ----------------
w = bpy.data.worlds.new('w'); sc.world = w; nt = nodes(w)
tc = N(nt, 'ShaderNodeTexCoord'); mp = N(nt, 'ShaderNodeMapping'); mp.inputs['Rotation'].default_value[2] = math.radians(14)   # sunset sun low in frame-left, behind him
env = N(nt, 'ShaderNodeTexEnvironment'); env.image = img(os.path.join(A, 'sky_sunset_4k.hdr'))
hs = N(nt, 'ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = 1.55
bc = N(nt, 'ShaderNodeBackground'); bc.inputs['Strength'].default_value = 1.0
bl = N(nt, 'ShaderNodeBackground'); bl.inputs['Strength'].default_value = 0.35
lp = N(nt, 'ShaderNodeLightPath'); mx = N(nt, 'ShaderNodeMixShader'); out = N(nt, 'ShaderNodeOutputWorld')
L(nt, tc.outputs['Generated'], mp.inputs['Vector']); L(nt, mp.outputs['Vector'], env.inputs['Vector'])
L(nt, env.outputs['Color'], bl.inputs['Color'])
SUN_TO = Vector((-.2, .96, .18)).normalized()               # toward the low sunset sun (matches the key light below)
sx = N(nt, 'ShaderNodeSeparateXYZ'); L(nt, tc.outputs['Generated'], sx.inputs['Vector'])
ramp = N(nt, 'ShaderNodeValToRGB'); L(nt, sx.outputs['Z'], ramp.inputs['Fac']); el = ramp.color_ramp.elements
SKY = ((1.0, .34, .1), (.03, .015, .02), ((.05, (.95, .26, .1)), (.14, (.42, .1, .1)), (.3, (.14, .05, .07)))) if MAG else ((1.0, .52, .3), (.03, .03, .1), ((.05, (.98, .6, .4)), (.14, (.7, .36, .5)), (.3, (.28, .16, .4))))
el[0].position, el[0].color = 0.0, (*SKY[0], 1); el[1].position, el[1].color = .62, (*SKY[1], 1)
for pos, col in SKY[2]: e = el.new(pos); e.color = (*col, 1)
cv = N(nt, 'ShaderNodeVectorMath'); cv.operation = 'MULTIPLY'; cv.inputs[1].default_value = (1.6, 1.6, 7.0); L(nt, tc.outputs['Generated'], cv.inputs[0])
cn = N(nt, 'ShaderNodeTexNoise'); cn.inputs['Scale'].default_value = 1.4; cn.inputs['Detail'].default_value = 3; cn.inputs['Roughness'].default_value = .45; L(nt, cv.outputs['Vector'], cn.inputs['Vector'])
cm1 = N(nt, 'ShaderNodeMapRange'); cm1.inputs['From Min'].default_value, cm1.inputs['From Max'].default_value = .55, .575; L(nt, cn.outputs['Fac'], cm1.inputs['Value'])
bnd = N(nt, 'ShaderNodeMapRange'); bnd.inputs['From Min'].default_value, bnd.inputs['From Max'].default_value = .03, .1; L(nt, sx.outputs['Z'], bnd.inputs['Value'])
cmk = N(nt, 'ShaderNodeMath'); cmk.operation = 'MULTIPLY'; L(nt, cm1.outputs['Result'], cmk.inputs[0]); L(nt, bnd.outputs['Result'], cmk.inputs[1])
cr2 = N(nt, 'ShaderNodeValToRGB'); L(nt, sx.outputs['Z'], cr2.inputs['Fac']); e2 = cr2.color_ramp.elements
CL = ((.5, .16, .1), (.07, .03, .04), (.2, .07, .07)) if MAG else ((1.0, .62, .5), (.22, .14, .34), (.62, .32, .52))
e2[0].position, e2[0].color = .04, (*CL[0], 1); e2[1].position, e2[1].color = .35, (*CL[1], 1); e = e2.new(.13); e.color = (*CL[2], 1)
sky = N(nt, 'ShaderNodeMixRGB'); L(nt, cmk.outputs['Value'], sky.inputs['Fac']); L(nt, ramp.outputs['Color'], sky.inputs[1]); L(nt, cr2.outputs['Color'], sky.inputs[2])
dt = N(nt, 'ShaderNodeVectorMath'); dt.operation = 'DOT_PRODUCT'; dt.inputs[1].default_value = SUN_TO; L(nt, tc.outputs['Generated'], dt.inputs[0])
gw = N(nt, 'ShaderNodeMapRange'); gw.inputs['From Min'].default_value, gw.inputs['From Max'].default_value = .93, 1.0; L(nt, dt.outputs['Value'], gw.inputs['Value'])
gp = N(nt, 'ShaderNodeMath'); gp.operation = 'POWER'; gp.inputs[1].default_value = 3; L(nt, gw.outputs['Result'], gp.inputs[0])
dk = N(nt, 'ShaderNodeMapRange'); dk.inputs['From Min'].default_value, dk.inputs['From Max'].default_value = .9993, .9996; L(nt, dt.outputs['Value'], dk.inputs['Value'])
gs = N(nt, 'ShaderNodeMath'); gs.operation = 'MULTIPLY_ADD'; L(nt, dk.outputs['Result'], gs.inputs[0]); gs.inputs[1].default_value = 6; L(nt, gp.outputs['Value'], gs.inputs[2])
sun_c = N(nt, 'ShaderNodeMixRGB'); sun_c.blend_type = 'ADD'; L(nt, gs.outputs['Value'], sun_c.inputs['Fac']); L(nt, sky.outputs['Color'], sun_c.inputs[1]); sun_c.inputs[2].default_value = (1.0, .78, .45, 1)
L(nt, sun_c.outputs['Color'], bc.inputs['Color'])
mxr = N(nt, 'ShaderNodeMath'); mxr.operation = 'MAXIMUM'; L(nt, lp.outputs['Is Camera Ray'], mxr.inputs[0]); L(nt, lp.outputs['Is Glossy Ray'], mxr.inputs[1])
L(nt, mxr.outputs['Value'], mx.inputs['Fac']); L(nt, bl.outputs['Background'], mx.inputs[1]); L(nt, bc.outputs['Background'], mx.inputs[2]); L(nt, mx.outputs['Shader'], out.inputs['Surface'])

# ---------------- ground material: two Poly Haven textures at two scales, mixed by noise ----------------
def ground_mat(name):
    """Painted ground: three flat tones in big noise patches (no photo texture), plain diffuse."""
    m = bpy.data.materials.new(name); nt = nodes(m); tc = N(nt, 'ShaderNodeTexCoord'); o = N(nt, 'ShaderNodeOutputMaterial')
    nz = N(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .22; nz.inputs['Detail'].default_value = 2; L(nt, tc.outputs['Object'], nz.inputs['Vector'])
    cr = N(nt, 'ShaderNodeValToRGB'); cr.color_ramp.interpolation = 'CONSTANT'; L(nt, nz.outputs['Fac'], cr.inputs['Fac']); el = cr.color_ramp.elements
    G3 = ((.05, .035, .04), (.13, .08, .07), (.08, .05, .05)) if MAG else ((.3, .17, .16), (.48, .3, .24), (.39, .23, .2))
    el[0].position, el[0].color = 0, (*G3[0], 1); el[1].position, el[1].color = .56, (*G3[1], 1); e = el.new(.45); e.color = (*G3[2], 1)
    df = N(nt, 'ShaderNodeBsdfDiffuse'); L(nt, cr.outputs['Color'], df.inputs['Color']); L(nt, df.outputs['BSDF'], o.inputs['Surface']); return m

# ---------------- island heightfield (falls below the sea at its edge) ----------------
def fbm(x, y):
    v = 0; a = 1; f = 1
    for k in range(5):
        v += a * (math.sin(x * f * .07 + 1.3 * k) * math.cos(y * f * .06 - .7 * k) + math.sin((x + y) * f * .045 + k)) * .5; a *= .5; f *= 2.03
    return v
def ground_h(x, y):
    r = math.hypot(x, y - 25); return .35 * fbm(x, y) + .25 * fbm(x * 3, y * 3) * .3 - max(0, (r - 48) / 9) ** 2 * 1.2
me = bpy.data.meshes.new('island'); bm = bmesh.new(); S = 150; G = 1.0; n = int(S / G); verts = {}
for i in range(n + 1):
    for j in range(n + 1):
        x, y = -S / 2 + i * G, -30 + j * G * 1.0
        verts[i, j] = bm.verts.new((x, y, ground_h(x, y)))
for i in range(n):
    for j in range(n): bm.faces.new((verts[i, j], verts[i + 1, j], verts[i + 1, j + 1], verts[i, j + 1]))
bm.to_mesh(me); bm.free(); isl = bpy.data.objects.new('island', me); sc.collection.objects.link(isl)
for p in me.polygons: p.use_smooth = True
isl.data.materials.append(ground_mat('ground'))

# ---------------- sea ----------------
bpy.ops.mesh.primitive_plane_add(size=3000, location=(0, 0, -.4)); sea = bpy.context.object
m = bpy.data.materials.new('sea'); nt = nodes(m); bs = N(nt, 'ShaderNodeBsdfPrincipled'); o = N(nt, 'ShaderNodeOutputMaterial')
bs.inputs['Base Color'].default_value = (.04, .06, .16, 1); bs.inputs['Roughness'].default_value = .18
wv = N(nt, 'ShaderNodeTexWave'); wv.inputs['Scale'].default_value = .4; bp = N(nt, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = .08
L(nt, wv.outputs['Fac'], bp.inputs['Height']); L(nt, bp.outputs['Normal'], bs.inputs['Normal']); L(nt, bs.outputs['BSDF'], o.inputs['Surface']); sea.data.materials.append(m)

# ---------------- rocks: Poly Haven boulder for the near/mid levels, scaled boulders as far sea stacks ----------------
def lowpoly_rock(seed):
    """A faceted stylised rock: a lumpy icosphere, flattened bottom, flat shading (reads drawn, not scanned)."""
    rr = random.Random(seed); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=.5); o = bpy.context.object
    ph = [rr.uniform(0, 6) for _ in range(6)]
    for v in o.data.vertices:
        x, y, z = v.co; k = 1 + .16 * math.sin(3 * x + ph[0]) * math.cos(2.5 * y + ph[1]) + .12 * math.sin(4 * z + ph[2]) + rr.uniform(-.06, .06)
        v.co = (x * k * 1.15, y * k, (z * k * .72 if z > -.1 else z * k * .3))
    for f in o.data.polygons: f.use_smooth = False
    o.location = (0, 0, -500); return o
ROCKS = [lowpoly_rock(s0) for s0 in (3, 11, 29)]; boulder = ROCKS[0]
boulder.location = (0, 0, -500)
def rock_mat(name, haze=0.0):
    """Cel rock: a hard-edged toon light terminator, two flat tones, and a flat shadow colour (no photo texture)."""
    m = bpy.data.materials.new(name); nt = nodes(m); tc = N(nt, 'ShaderNodeTexCoord'); o = N(nt, 'ShaderNodeOutputMaterial')
    nz = N(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .7; L(nt, tc.outputs['Object'], nz.inputs['Vector'])
    cr = N(nt, 'ShaderNodeValToRGB'); cr.color_ramp.interpolation = 'CONSTANT'; el = cr.color_ramp.elements
    el[0].color = (.07, .045, .045, 1) if MAG else (.34, .26, .36, 1); el[1].position, el[1].color = .55, (.12, .07, .06, 1) if MAG else (.42, .32, .4, 1); L(nt, nz.outputs['Fac'], cr.inputs['Fac'])
    hz = N(nt, 'ShaderNodeMixRGB'); hz.inputs['Fac'].default_value = haze; hz.inputs[2].default_value = (.3, .1, .1, 1) if MAG else (.85, .45, .45, 1); L(nt, cr.outputs['Color'], hz.inputs[1])
    tn = N(nt, 'ShaderNodeBsdfToon'); tn.inputs['Size'].default_value = .75; tn.inputs['Smooth'].default_value = .02; L(nt, hz.outputs['Color'], tn.inputs['Color'])
    em = N(nt, 'ShaderNodeEmission'); em.inputs['Strength'].default_value = .18 + haze * 1.6; L(nt, hz.outputs['Color'], em.inputs['Color'])
    ad = N(nt, 'ShaderNodeAddShader'); L(nt, tn.outputs['BSDF'], ad.inputs[0]); L(nt, em.outputs['Emission'], ad.inputs[1]); L(nt, ad.outputs['Shader'], o.inputs['Surface']); return m
ROCK = rock_mat('rock')
for rk in ROCKS: rk.data.materials.append(ROCK)
def rock(loc, s, rz=0, tint=None, far=0.0):
    src = rnd.choice(ROCKS); r = src.copy(); r.data = src.data; sc.collection.objects.link(r); r.location = loc; r.scale = (s, s, s * rnd.uniform(.8, 1.3)); r.rotation_euler[2] = rz
    if far > 0:
        r.data = src.data.copy(); r.data.materials.clear(); r.data.materials.append(rock_mat('far', min(.9, far * 2.2)))
    elif s > .3: r['ink'] = 1
    return r
rock((-1.55, -2.6, ground_h(-1.55, -2.6) - .25), 1.0, .6)   # near level: boulder by the lens, lower left
rock((2.1, 2.6, ground_h(2.1, 2.6) - .2), 1.7, 2.0)       # middle level: behind his right
rock((-4.5, 9, .2), 3.2, 1.0)
for k in range(22):                          # stones scattered over the near and middle ground (texture where the lens looks)
    x, y = rnd.uniform(-5, 5), rnd.uniform(-3.4, 9)
    if math.hypot(x, y) < .9: continue
    rock((x, y, ground_h(x, y) - .03), rnd.uniform(.05, .22) * (1 + max(0, y) * .05), rnd.uniform(0, 6))
for (x, y, s, f) in ((-60, 160, 26, .25), (40, 210, 34, .32), (95, 150, 18, .22), (-140, 260, 40, .38), (150, 300, 45, .42)):
    rock((x, y, -6), s, rnd.uniform(0, 6), far=f)

# ---------------- the one key light (sun behind him, from the right) + a soft shadowless fill ----------------
def sun(name, d, energy, angle, col, shadow=True):
    l = bpy.data.lights.new(name, 'SUN'); l.energy = energy; l.angle = math.radians(angle); l.color = col
    try: l.cycles.cast_shadow = shadow
    except AttributeError: l.use_shadow = shadow
    o = bpy.data.objects.new(name, l); sc.collection.objects.link(o); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector(d).normalized().to_track_quat('-Z', 'Y'); return o
KEY_DIR = Vector((.2, -.96, -.18)).normalized()          # low golden-hour sun from behind-right: long shadows, hot rims
sun('key', KEY_DIR, 6.0, 2.5, (1.0, .45, .22) if MAG else (1.0, .6, .32))
sun('fill', (.5, .75, -.45), 1.4, 60, (.55, .7, 1.0), shadow=False)

FEET = Vector((0, 0, ground_h(0, 0) + .01))
# ---------------- camera: eye level, eased push-in, slight arc ----------------
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.lens = 30; cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = 4.0
tgt = bpy.data.objects.new('tgt', None); sc.collection.objects.link(tgt)
con = cam.constraints.new('TRACK_TO'); con.target = tgt; con.track_axis = 'TRACK_NEGATIVE_Z'; con.up_axis = 'UP_Y'
ss = lambda t: t * t * t * (t * (t * 6 - 15) + 10)
for f in range(1, 121):
    t = ss((f - 1) / 119); a = math.radians(-12 + 9 * t); d = 4.9 - 1.6 * t
    cam.location = (math.sin(a) * d, -math.cos(a) * d, FEET.z + 1.22 + .05 * t); cam.keyframe_insert('location', frame=f)
    tgt.location = (0, 0, FEET.z + 1.45 + .08 * t); tgt.keyframe_insert('location', frame=f)
    cam.data.dof.focus_distance = d; cam.data.keyframe_insert('dof.focus_distance', frame=f)

# ---------------- the character card (+ sun-facing shadow twin) ----------------
meta = json.load(open(os.path.join(CARD, LOOK + '.json'))); HM = 2.4; u = HM / 6.4; mpp = u / meta['R']
def card_mesh(name):
    w, h, fx, fy = meta['w'] * mpp, meta['h'] * mpp, meta['feet_x'] * mpp, meta['feet_y'] * mpp
    me = bpy.data.meshes.new(name); me.from_pydata([(-fx, -(h - fy) * 0 + (fy - h) * 0 + 0 - (h - fy) * 0 + 0 - 0 + (-(meta['h'] - meta['feet_y']) * mpp), 0), (w - fx, -(meta['h'] - meta['feet_y']) * mpp, 0), (w - fx, fy, 0), (-fx, fy, 0)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(); [setattr(uv.data[i], 'uv', c) for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; return me
cm = bpy.data.materials.new('card'); nt = nodes(cm); o = N(nt, 'ShaderNodeOutputMaterial')
ci = N(nt, 'ShaderNodeTexImage'); ci.image = img(os.path.join(CARD, LOOK + '.png')); ci.interpolation = 'Cubic'; ci.extension = 'CLIP'
ni = N(nt, 'ShaderNodeTexImage'); ni.image = img(os.path.join(CARD, LOOK + '_n.png'), True); ni.interpolation = 'Cubic'; ni.extension = 'CLIP'
nm = N(nt, 'ShaderNodeNormalMap'); L(nt, ni.outputs['Color'], nm.inputs['Color'])
bs = N(nt, 'ShaderNodeBsdfPrincipled'); bs.inputs['Roughness'].default_value = .7
try: bs.inputs['Specular IOR Level'].default_value = .1
except KeyError: pass
hsv = N(nt, 'ShaderNodeHueSaturation'); hsv.inputs['Saturation'].default_value = 1.12; L(nt, ci.outputs['Color'], hsv.inputs['Color'])
# frost creeping over him: a frost layer revealed where its arrival map is below a rising threshold T(frame)
fi = N(nt, 'ShaderNodeTexImage'); fi.image = img(os.path.join(CARD, LOOK + '_frost.png')); fi.interpolation = 'Cubic'; fi.extension = 'CLIP'
gi = N(nt, 'ShaderNodeTexImage'); gi.image = img(os.path.join(CARD, LOOK + '_grow.png'), True); gi.extension = 'CLIP'
tv = N(nt, 'ShaderNodeValue'); FROST_T = tv
def mth(op, a, b):
    m_ = N(nt, 'ShaderNodeMath'); m_.operation = op
    for i_, v_ in enumerate((a, b)):
        if isinstance(v_, (int, float)): m_.inputs[i_].default_value = v_
        else: L(nt, v_, m_.inputs[i_])
    return m_.outputs[0]
t0 = mth('SUBTRACT', tv.outputs[0], .012); t1 = mth('SUBTRACT', tv.outputs[0], .035)
rv = N(nt, 'ShaderNodeMapRange'); L(nt, gi.outputs['Color'], rv.inputs['Value']); L(nt, t0, rv.inputs['From Min']); L(nt, tv.outputs[0], rv.inputs['From Max']); rv.inputs['To Min'].default_value, rv.inputs['To Max'].default_value = 1, 0
rb = N(nt, 'ShaderNodeMapRange'); L(nt, gi.outputs['Color'], rb.inputs['Value']); L(nt, t1, rb.inputs['From Min']); L(nt, t0, rb.inputs['From Max'])
fa = mth('MULTIPLY', fi.outputs['Alpha'], rv.outputs['Result']); rim = mth('MULTIPLY', mth('MULTIPLY', rb.outputs['Result'], rv.outputs['Result']), .85)
ca = N(nt, 'ShaderNodeMixRGB'); L(nt, fa, ca.inputs['Fac']); L(nt, hsv.outputs['Color'], ca.inputs[1]); L(nt, fi.outputs['Color'], ca.inputs[2])
cb = N(nt, 'ShaderNodeMixRGB'); L(nt, rim, cb.inputs['Fac']); L(nt, ca.outputs['Color'], cb.inputs[1]); cb.inputs[2].default_value = (.2, .015, .01, 1) if MAG else (.03, .14, .42, 1)
CARD_COL = cb.outputs['Color']
L(nt, CARD_COL, bs.inputs['Base Color']); L(nt, nm.outputs['Normal'], bs.inputs['Normal'])
em = N(nt, 'ShaderNodeEmission'); em.inputs['Strength'].default_value = .85; L(nt, CARD_COL, em.inputs['Color'])   # keeps the white face white
ad = N(nt, 'ShaderNodeAddShader'); L(nt, bs.outputs['BSDF'], ad.inputs[0]); L(nt, em.outputs['Emission'], ad.inputs[1])
mr = N(nt, 'ShaderNodeMapRange'); mr.inputs['From Min'].default_value, mr.inputs['From Max'].default_value = .35, .65; L(nt, ci.outputs['Alpha'], mr.inputs['Value'])
fam = N(nt, 'ShaderNodeMapRange'); fam.inputs['From Min'].default_value, fam.inputs['From Max'].default_value = .35, .65; L(nt, fa, fam.inputs['Value'])
tr = N(nt, 'ShaderNodeBsdfTransparent'); mx = N(nt, 'ShaderNodeMixShader'); L(nt, mth('MAXIMUM', mr.outputs['Result'], fam.outputs['Result']), mx.inputs['Fac']); L(nt, tr.outputs['BSDF'], mx.inputs[1]); gw = N(nt, 'ShaderNodeTexImage'); gw.image = img(os.path.join(CARD, LOOK + '_glow.png'), True); gw.interpolation = 'Cubic'; gw.extension = 'CLIP'
e2_ = N(nt, 'ShaderNodeEmission'); L(nt, CARD_COL, e2_.inputs['Color'])          # lava glows on its own (fists, and the magma veins as they spread)
L(nt, mth('ADD', mth('MULTIPLY', gw.outputs['Color'], 2.2 if MAG else 7.0), mth('MULTIPLY', mth('MULTIPLY', fa, mth('GREATER_THAN', fi.outputs['Color'], .6)), 1.0 if MAG else 0.0)), e2_.inputs['Strength'])
ad3 = N(nt, 'ShaderNodeAddShader'); L(nt, ad.outputs['Shader'], ad3.inputs[0]); L(nt, e2_.outputs['Emission'], ad3.inputs[1]); L(nt, ad3.outputs['Shader'], mx.inputs[2])
L(nt, mx.outputs['Shader'], o.inputs['Surface'])
card = bpy.data.objects.new('card', card_mesh('card')); card.data.materials.append(cm); sc.collection.objects.link(card); card.location = FEET
cr = card.constraints.new('COPY_ROTATION'); cr.target = cam                    # exactly parallel to the camera, every frame
card.visible_shadow = False
twin = bpy.data.objects.new('card_shadow', card_mesh('twin')); twin.data.materials.append(cm); sc.collection.objects.link(twin); twin.location = FEET
yaw = math.atan2(-KEY_DIR.x, -KEY_DIR.y)                                         # stood upright, facing the sun
twin.rotation_euler = (math.radians(90), 0, -yaw)
for k in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_volume_scatter'): setattr(twin, k, False)
for f in range(1, 121, 3):
    u_ = min(1, max(0, (f - 14) / 96)); FROST_T.outputs[0].default_value = -.02 + (.36 if MAG else .48) * (1 - (1 - u_) ** 2); FROST_T.outputs[0].keyframe_insert('default_value', frame=f)
# breathing: squash +-1.4 % on a 46-frame cycle about the feet (something always moves)
for f in range(1, 121, 2):
    s = 1 + .014 * math.sin(f / 46 * 2 * math.pi); card.scale = (1 / math.sqrt(s), s, 1); card.keyframe_insert('scale', frame=f)


# ================= ICE POWERS =================
def ink_mat():
    m = bpy.data.materials.new('ink'); nt = nodes(m); o = N(nt, 'ShaderNodeOutputMaterial'); gm = N(nt, 'ShaderNodeNewGeometry')
    em = N(nt, 'ShaderNodeEmission'); em.inputs['Color'].default_value = (.03, .025, .05, 1); tr = N(nt, 'ShaderNodeBsdfTransparent'); mx = N(nt, 'ShaderNodeMixShader')
    L(nt, gm.outputs['Backfacing'], mx.inputs['Fac']); L(nt, em.outputs['Emission'], mx.inputs[1]); L(nt, tr.outputs['BSDF'], mx.inputs[2]); L(nt, mx.outputs['Shader'], o.inputs['Surface']); return m
INK = ink_mat()
ice = bpy.data.materials.new('ice'); nt = nodes(ice); o = N(nt, 'ShaderNodeOutputMaterial'); bs = N(nt, 'ShaderNodeBsdfPrincipled')
bs.inputs['Base Color'].default_value = (.55, .85, 1.0, 1); bs.inputs['Roughness'].default_value = .12
for k, v in (('Transmission Weight', .55), ('Transmission', .55), ('Emission Color', (.35, .8, 1.0, 1)), ('Emission', (.35, .8, 1.0, 1)), ('Emission Strength', .8)):
    try: bs.inputs[k].default_value = v
    except KeyError: pass
lw = N(nt, 'ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .35; em = N(nt, 'ShaderNodeEmission'); em.inputs['Color'].default_value = (.85, .97, 1, 1); em.inputs['Strength'].default_value = 2.2
mx = N(nt, 'ShaderNodeMixShader'); L(nt, lw.outputs['Facing'], mx.inputs['Fac']); L(nt, bs.outputs['BSDF'], mx.inputs[1]); L(nt, em.outputs['Emission'], mx.inputs[2]); L(nt, mx.outputs['Shader'], o.inputs['Surface'])
if MAG:
    ice = bpy.data.materials.new('lavarock'); nt = nodes(ice); o = N(nt, 'ShaderNodeOutputMaterial'); tc = N(nt, 'ShaderNodeTexCoord')
    tn = N(nt, 'ShaderNodeBsdfToon'); tn.inputs['Color'].default_value = (.06, .035, .035, 1); tn.inputs['Size'].default_value = .7; tn.inputs['Smooth'].default_value = .02
    nzv = N(nt, 'ShaderNodeTexNoise'); nzv.inputs['Scale'].default_value = 2.2; nzv.inputs['Detail'].default_value = 3; L(nt, tc.outputs['Object'], nzv.inputs['Vector'])
    vb = N(nt, 'ShaderNodeMapRange'); vb.inputs['From Min'].default_value, vb.inputs['From Max'].default_value = .47, .5; L(nt, nzv.outputs['Fac'], vb.inputs['Value'])
    vb2 = N(nt, 'ShaderNodeMapRange'); vb2.inputs['From Min'].default_value, vb2.inputs['From Max'].default_value = .5, .53; vb2.inputs['To Min'].default_value, vb2.inputs['To Max'].default_value = 1, 0; L(nt, nzv.outputs['Fac'], vb2.inputs['Value'])
    vm = N(nt, 'ShaderNodeMath'); vm.operation = 'MULTIPLY'; L(nt, vb.outputs['Result'], vm.inputs[0]); L(nt, vb2.outputs['Result'], vm.inputs[1])
    ve = N(nt, 'ShaderNodeEmission'); ve.inputs['Color'].default_value = (1.0, .32, .05, 1); vs_ = N(nt, 'ShaderNodeMath'); vs_.operation = 'MULTIPLY'; vs_.inputs[1].default_value = 4; L(nt, vm.outputs['Value'], vs_.inputs[0]); L(nt, vs_.outputs['Value'], ve.inputs['Strength'])
    ad_ = N(nt, 'ShaderNodeAddShader'); L(nt, tn.outputs['BSDF'], ad_.inputs[0]); L(nt, ve.outputs['Emission'], ad_.inputs[1]); L(nt, ad_.outputs['Shader'], o.inputs['Surface'])
def shard(x, y, h, r, tx, ty, grow=1):
    bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=r, radius2=r * .12, depth=h, location=(x, y, ground_h(x, y) + h * .42))
    o = bpy.context.object; o.rotation_euler = (tx, ty, rnd.uniform(0, 6)); o.data.materials.append(ice); o.data.materials.append(INK)
    sm = o.modifiers.new('ink', 'SOLIDIFY'); sm.thickness = .035; sm.use_flip_normals = True; sm.material_offset = 1; sm.offset = 1
    if grow:   # the shard bursts up out of the ground over the first second, with a little overshoot
        f0 = rnd.randint(1, 18)
        for f, k in ((f0, .02), (f0 + 7, 1.12), (f0 + 11, 1.0)): o.scale = (k ** .5, k ** .5, k); o.keyframe_insert('scale', frame=f)
    return o
for r in [o for o in sc.objects if o.get('ink')]:
    if INK.name not in r.data.materials: r.data.materials.append(INK)
    sm = r.modifiers.new('ink', 'SOLIDIFY'); sm.thickness = .03; sm.use_flip_normals = True; sm.material_offset = 1; sm.offset = 1
C0 = Vector((.4, 4.2))
for k in range(16):   # an eruption of shards behind him, leaning outward from its centre
    a = rnd.uniform(0, 2 * math.pi); dist = rnd.uniform(.3, 3.2); x, y = C0.x + math.cos(a) * dist * 1.4, C0.y + math.sin(a) * dist
    h = rnd.uniform(1.6, 4.6) * (1.2 - dist / 4.5); lean = .12 + dist * .16
    shard(x, y, h, h * rnd.uniform(.12, .18), math.sin(a) * -lean * 0 + (y - C0.y) / max(dist, .1) * lean * -1, (x - C0.x) / max(dist, .1) * lean)
for (x, y, h) in ((-2.6, 1.2, 1.1), (2.9, -.6, .8), (-1.0, -1.9, .55), (3.4, 1.8, 1.4)):   # smaller shards around the set
    shard(x, y, h, h * .16, rnd.uniform(-.3, .3), rnd.uniform(-.3, .3))
# frost spreading across the ground from his feet (cracked pale ice, grows outward)
fr = bpy.data.meshes.new('frost'); bm2 = bmesh.new(); RN = 40; SZ = 9.0; vv = {}
for i in range(RN + 1):
    for j in range(RN + 1):
        x, y = -SZ / 2 + SZ * i / RN, -SZ / 2 + SZ * j / RN + 1.0; vv[i, j] = bm2.verts.new((x, y, ground_h(x, y) + .02))
for i in range(RN):
    for j in range(RN): bm2.faces.new((vv[i, j], vv[i + 1, j], vv[i + 1, j + 1], vv[i, j + 1]))
bm2.to_mesh(fr); bm2.free(); fo = bpy.data.objects.new('frost', fr); sc.collection.objects.link(fo)
fm = bpy.data.materials.new('frost'); nt = nodes(fm); o = N(nt, 'ShaderNodeOutputMaterial'); tc = N(nt, 'ShaderNodeTexCoord')
vo = N(nt, 'ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = 3.2; L(nt, tc.outputs['Object'], vo.inputs['Vector'])
cr = N(nt, 'ShaderNodeMapRange'); cr.inputs['From Min'].default_value, cr.inputs['From Max'].default_value = .0, .035; L(nt, vo.outputs['Distance'], cr.inputs['Value'])
gr = N(nt, 'ShaderNodeTexGradient'); gr.gradient_type = 'SPHERICAL'; mp2 = N(nt, 'ShaderNodeMapping'); L(nt, tc.outputs['Object'], mp2.inputs['Vector']); L(nt, mp2.outputs['Vector'], gr.inputs['Vector'])
nz = N(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.2; L(nt, tc.outputs['Object'], nz.inputs['Vector'])
ad2 = N(nt, 'ShaderNodeMath'); ad2.operation = 'ADD'; L(nt, gr.outputs['Fac'], ad2.inputs[0]); ml = N(nt, 'ShaderNodeMath'); ml.operation = 'MULTIPLY'; ml.inputs[1].default_value = .25; L(nt, nz.outputs['Fac'], ml.inputs[0]); L(nt, ml.outputs['Value'], ad2.inputs[1])
rm = N(nt, 'ShaderNodeMapRange'); rm.inputs['From Min'].default_value, rm.inputs['From Max'].default_value = .05, .3; L(nt, ad2.outputs['Value'], rm.inputs['Value'])
bs = N(nt, 'ShaderNodeBsdfPrincipled'); bs.inputs['Roughness'].default_value = .15
crk = N(nt, 'ShaderNodeMixRGB'); crk.inputs[1].default_value = (.5, .75, .92, 1); crk.inputs[2].default_value = (.8, .92, 1.0, 1); L(nt, cr.outputs['Result'], crk.inputs['Fac']); L(nt, crk.outputs['Color'], bs.inputs['Base Color'])
tr = N(nt, 'ShaderNodeBsdfTransparent'); mx = N(nt, 'ShaderNodeMixShader'); L(nt, rm.outputs['Result'], mx.inputs['Fac']); L(nt, tr.outputs['BSDF'], mx.inputs[1]); L(nt, bs.outputs['BSDF'], mx.inputs[2]); L(nt, mx.outputs['Shader'], o.inputs['Surface'])
if MAG:   # glowing lava cracks through black crust instead of frost
    for lk in list(mx.inputs[2].links): nt.links.remove(lk)
    for lk in list(bs.inputs['Base Color'].links): nt.links.remove(lk)
    bs.inputs['Base Color'].default_value = (.03, .018, .018, 1); bs.inputs['Roughness'].default_value = .85
    cr.inputs['From Max'].default_value = .009
    inv = N(nt, 'ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1; L(nt, cr.outputs['Result'], inv.inputs[1])
    le_ = N(nt, 'ShaderNodeEmission'); le_.inputs['Color'].default_value = (1.0, .35, .06, 1); ls_ = N(nt, 'ShaderNodeMath'); ls_.operation = 'MULTIPLY'; ls_.inputs[1].default_value = 2; L(nt, inv.outputs['Value'], ls_.inputs[0]); L(nt, ls_.outputs['Value'], le_.inputs['Strength'])
    ad_ = N(nt, 'ShaderNodeAddShader'); L(nt, bs.outputs['BSDF'], ad_.inputs[0]); L(nt, le_.outputs['Emission'], ad_.inputs[1]); L(nt, ad_.outputs['Shader'], mx.inputs[2])
fo.data.materials.append(fm)
for f, sz in ((1, 4.0), (40, .62), (120, .5)):   # mapping scale shrinks = the frost disc spreads outward
    mp2.inputs['Scale'].default_value = (sz, sz, sz); mp2.inputs['Scale'].keyframe_insert('default_value', frame=f)
# ankle mist: soft camera-facing veils drifting low over the frost
mm = bpy.data.materials.new('mist'); nt = nodes(mm); o = N(nt, 'ShaderNodeOutputMaterial'); tc = N(nt, 'ShaderNodeTexCoord'); mpm = N(nt, 'ShaderNodeMapping'); L(nt, tc.outputs['UV'], mpm.inputs['Vector'])
nz = N(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.5; nz.inputs['Detail'].default_value = 6; L(nt, mpm.outputs['Vector'], nz.inputs['Vector'])
gr = N(nt, 'ShaderNodeTexGradient'); gr.gradient_type = 'QUADRATIC_SPHERE'; mpg = N(nt, 'ShaderNodeMapping'); mpg.inputs['Location'].default_value = (-1, -1, 0); mpg.inputs['Scale'].default_value = (2, 2, 1); L(nt, tc.outputs['UV'], mpg.inputs['Vector']); L(nt, mpg.outputs['Vector'], gr.inputs['Vector'])
ml = N(nt, 'ShaderNodeMath'); ml.operation = 'MULTIPLY'; L(nt, nz.outputs['Fac'], ml.inputs[0]); L(nt, gr.outputs['Fac'], ml.inputs[1]); m2 = N(nt, 'ShaderNodeMath'); m2.operation = 'MULTIPLY'; m2.inputs[1].default_value = .4; L(nt, ml.outputs['Value'], m2.inputs[0])
em = N(nt, 'ShaderNodeEmission'); em.inputs['Color'].default_value = (.42, .22, .2, 1) if MAG else (.8, .88, 1.0, 1); em.inputs['Strength'].default_value = .6 if MAG else .45; tr = N(nt, 'ShaderNodeBsdfTransparent'); mx = N(nt, 'ShaderNodeMixShader')
L(nt, m2.outputs['Value'], mx.inputs['Fac']); L(nt, tr.outputs['BSDF'], mx.inputs[1]); L(nt, em.outputs['Emission'], mx.inputs[2]); L(nt, mx.outputs['Shader'], o.inputs['Surface'])
for k in range(7):
    bpy.ops.mesh.primitive_plane_add(size=1, location=(rnd.uniform(-2.5, 2.5), rnd.uniform(-1.2, 2.5), FEET.z + .25)); v = bpy.context.object; v.scale = (rnd.uniform(2.5, 4), .9, 1)
    v.data.materials.append(mm); v.constraints.new('COPY_ROTATION').target = cam
    if MAG: v.location.z += rnd.uniform(.2, 1.6); v.scale = (rnd.uniform(2, 3.5), 1.4, 1)
    for f, dx in ((1, 0), (120, rnd.uniform(.6, 1.2))): v.location.x += dx; v.location.z += dx * (.6 if MAG else 0); v.keyframe_insert('location', frame=f)
    v.visible_shadow = False
# ice glitter drifting up through the backlight
gl = bpy.data.materials.new('glint'); nt = nodes(gl); o = N(nt, 'ShaderNodeOutputMaterial'); em = N(nt, 'ShaderNodeEmission'); em.inputs['Color'].default_value = (1.0, .38, .06, 1) if MAG else (.8, .95, 1, 1); em.inputs['Strength'].default_value = 14 if MAG else 6; L(nt, em.outputs['Emission'], o.inputs['Surface'])
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=.012); g0 = bpy.context.object; g0.data.materials.append(gl); g0.location = (0, 0, -50)
for k in range(110):
    p = g0.copy(); sc.collection.objects.link(p); x, y, z = rnd.uniform(-3, 3), rnd.uniform(-1.5, 6), rnd.uniform(0, 3.2); p.visible_shadow = False
    rise = rnd.uniform(1.4, 3.0) if MAG else rnd.uniform(.4, 1.1)
    for f, dz in ((1, 0), (120, rise)): p.location = (x + dz * .3, y, FEET.z + z + dz); p.keyframe_insert('location', frame=f)
if MAG:   # the lava fists light the ground and the smoke around him
    for (lx, lz, en) in ((-.6, 1.56, 10), (.45, .93, 7)):
        lt = bpy.data.lights.new('fist', 'POINT'); lt.energy = en; lt.color = (1.0, .42, .12); lt.shadow_soft_size = .15
        lo = bpy.data.objects.new('fist', lt); sc.collection.objects.link(lo); lo.location = (lx, -.45, FEET.z + lz)

for o in sc.objects:
    if o.name.startswith(('card', 'Cone', 'frost', 'Ico')) or (o.active_material and o.active_material.name in ('ice', 'lavarock', 'glint', 'frost')): o.pass_index = 1
card.pass_index = 1
# (a Kuwahara paint filter on the world was tried and dropped: it turned the rocks into blocky smears)

try:
    ng = bpy.data.node_groups.new('comp', 'CompositorNodeTree'); sc.compositing_node_group = ng
    ng.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
    rl = ng.nodes.new('CompositorNodeRLayers'); go = ng.nodes.new('NodeGroupOutput'); gl_ = ng.nodes.new('CompositorNodeGlare')
    gl_.inputs['Type'].default_value = 'Bloom'; gl_.inputs['Threshold'].default_value = 1.25; gl_.inputs['Strength'].default_value = .35; gl_.inputs['Size'].default_value = .55
    ng.links.new(rl.outputs['Image'], gl_.inputs['Image']); ng.links.new(gl_.outputs['Image'], go.inputs[0])
except Exception as e: print('no bloom:', e)

# ---------------- render ----------------
fl = []
for part in FRAMES.split(','):
    if '-' in part: a, b = map(int, part.split('-')); fl += list(range(a, b + 1))
    else: fl.append(int(part))
for f in fl:
    sc.frame_set(f); sc.render.filepath = os.path.join(OUT, 'f%04d.png' % f); bpy.ops.render.render(write_still=True); print('frame', f, flush=True)
