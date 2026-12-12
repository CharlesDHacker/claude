"""OP09 shot renderer: flat character cards in stylised lit 3D sets (house style, CLAUDE.md rule 12).
  PYTHONPATH=build/pybpy python3 tools/blender/op09_render.py -- build/op09.timed.json OUT_DIR PCT SAMPLES [still | A-B]
Frames are written as OUT_DIR/f%05d.png (global frame number at 24 fps); existing frames are skipped, so it resumes.
"still" renders only the middle frame of every shot (a storyboard); "A-B" renders shots A..B only."""
import bpy, bmesh, math, sys, os, json, random
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
TIMED, OUT, PCT, SAMPLES = argv[0], argv[1], int(argv[2]), int(argv[3]); ONLY = argv[4] if len(argv) > 4 else ''
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); CARD = os.path.join(ROOT, 'build', 'rickshot')
FPS = 24; D = json.load(open(TIMED)); SH = D['shots']; TOTAL = D['total']; os.makedirs(OUT, exist_ok=True)
ss = lambda t: t * t * t * (t * (t * 6 - 15) + 10)
INKC = (.03, .025, .05, 1)

def img(path, noncolor=False):
    im = bpy.data.images.load(path, check_existing=True)
    if noncolor: im.colorspace_settings.name = 'Non-Color'
    return im
def nodes(m): m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); return nt
def N(nt, t, **kw):
    n = nt.nodes.new(t)
    for k, v in kw.items(): setattr(n, k, v)
    return n
def L(nt, a, b): nt.links.new(a, b)
def mth(nt, op, a, b=None):
    m = N(nt, 'ShaderNodeMath'); m.operation = op
    for i, v in enumerate((a, b)):
        if v is None: continue
        if isinstance(v, (int, float)): m.inputs[i].default_value = v
        else: L(nt, v, m.inputs[i])
    return m.outputs[0]
def maprange(nt, v, a, b, c=0, d=1):
    m = N(nt, 'ShaderNodeMapRange'); L(nt, v, m.inputs['Value'])
    for k, x in (('From Min', a), ('From Max', b), ('To Min', c), ('To Max', d)): m.inputs[k].default_value = x
    return m.outputs['Result']
def mixrgb(nt, fac, a, b, blend='MIX'):
    m = N(nt, 'ShaderNodeMixRGB'); m.blend_type = blend
    for i, v in ((0, fac), (1, a), (2, b)):
        if isinstance(v, (int, float)): m.inputs[i].default_value = v
        elif isinstance(v, tuple): m.inputs[i].default_value = v if len(v) == 4 else (*v, 1)
        else: L(nt, v, m.inputs[i])
    return m.outputs['Color']
def mixsh(nt, fac, a, b):
    m = N(nt, 'ShaderNodeMixShader')
    if isinstance(fac, (int, float)): m.inputs[0].default_value = fac
    else: L(nt, fac, m.inputs[0])
    L(nt, a, m.inputs[1]); L(nt, b, m.inputs[2]); return m.outputs[0]
def addsh(nt, a, b): m = N(nt, 'ShaderNodeAddShader'); L(nt, a, m.inputs[0]); L(nt, b, m.inputs[1]); return m.outputs[0]
def emission(nt, col, strength):
    e = N(nt, 'ShaderNodeEmission')
    if isinstance(col, tuple): e.inputs['Color'].default_value = col if len(col) == 4 else (*col, 1)
    else: L(nt, col, e.inputs['Color'])
    if isinstance(strength, (int, float)): e.inputs['Strength'].default_value = strength
    else: L(nt, strength, e.inputs['Strength'])
    return e.outputs[0]
def finish(nt, sh): o = N(nt, 'ShaderNodeOutputMaterial'); L(nt, sh, o.inputs['Surface'])
def flat_mat(name, col, rough=.8, emit=0.0):
    m = bpy.data.materials.new(name); nt = nodes(m); b = N(nt, 'ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough
    sh = b.outputs[0]
    if emit: sh = addsh(nt, sh, emission(nt, col, emit))
    finish(nt, sh); return m
def emit_mat(name, col, strength): m = bpy.data.materials.new(name); nt = nodes(m); finish(nt, emission(nt, col, strength)); return m
def toon_mat(name, col, emit=.18):
    m = bpy.data.materials.new(name); nt = nodes(m); t = N(nt, 'ShaderNodeBsdfToon'); t.inputs['Color'].default_value = (*col, 1); t.inputs['Size'].default_value = .75; t.inputs['Smooth'].default_value = .02
    finish(nt, addsh(nt, t.outputs[0], emission(nt, col, emit))); return m
def ink_mat():
    m = bpy.data.materials.new('ink'); nt = nodes(m); g = N(nt, 'ShaderNodeNewGeometry'); tr = N(nt, 'ShaderNodeBsdfTransparent')
    finish(nt, mixsh(nt, g.outputs['Backfacing'], emission(nt, INKC, 1), tr.outputs[0])); return m
def inkhull(o, ink, th=.035):
    o.data.materials.append(ink); sm = o.modifiers.new('ink', 'SOLIDIFY'); sm.thickness = th; sm.use_flip_normals = True; sm.material_offset = 1; sm.offset = 1
def box(name, loc, size, mat):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.object; o.name = name; o.scale = size; o.data.materials.append(mat); return o
def plane(name, loc, sx, sy, mat):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc); o = bpy.context.object; o.name = name; o.data.transform(__import__('mathutils').Matrix.Diagonal((sx, sy, 1, 1))); o.data.materials.append(mat); return o
def kf(o, path, f, v):
    setattr(o, path, v); o.keyframe_insert(path, frame=f)

# ---------------- shaders shared by the sets ----------------
def sh_frost(nt, tc, scale=3.2):
    vo = N(nt, 'ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = scale; L(nt, tc.outputs['Object'], vo.inputs['Vector'])
    c = mixrgb(nt, maprange(nt, vo.outputs['Distance'], 0, .035), (.5, .75, .92), (.8, .92, 1.0))
    b = N(nt, 'ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value = .2; L(nt, c, b.inputs['Base Color']); return b.outputs[0]
def sh_lava(nt, tc, scale=3.2, em=2.0, width=.009):
    vo = N(nt, 'ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = scale; L(nt, tc.outputs['Object'], vo.inputs['Vector'])
    crack = mth(nt, 'SUBTRACT', 1, maprange(nt, vo.outputs['Distance'], 0, width))
    b = N(nt, 'ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value = (.03, .018, .018, 1); b.inputs['Roughness'].default_value = .85
    return addsh(nt, b.outputs[0], emission(nt, (1.0, .35, .06), mth(nt, 'MULTIPLY', crack, em)))
def sh_tones(nt, tc, tones, scale=.22):
    nz = N(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = 2; L(nt, tc.outputs['Object'], nz.inputs['Vector'])
    cr = N(nt, 'ShaderNodeValToRGB'); cr.color_ramp.interpolation = 'CONSTANT'; L(nt, nz.outputs['Fac'], cr.inputs['Fac']); el = cr.color_ramp.elements
    el[0].position, el[0].color = 0, (*tones[0], 1); el[1].position, el[1].color = .56, (*tones[1], 1); e = el.new(.45); e.color = (*tones[2], 1)
    d = N(nt, 'ShaderNodeBsdfDiffuse'); L(nt, cr.outputs['Color'], d.inputs['Color']); return d.outputs[0]
def split_fac(nt, tc, soft=.35, wob=1.2):
    """0 on the ice side (x < 0), 1 on the magma side (x > 0), with a wobbly border."""
    sx = N(nt, 'ShaderNodeSeparateXYZ'); L(nt, tc.outputs['Object'], sx.inputs[0])
    nz = N(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .5 / wob; L(nt, tc.outputs['Object'], nz.inputs['Vector'])
    v = mth(nt, 'ADD', sx.outputs['X'], mth(nt, 'MULTIPLY', mth(nt, 'SUBTRACT', nz.outputs['Fac'], .5), 3 * wob))
    return maprange(nt, v, -soft, soft)

SKIES = {
 'dusk': dict(h=(1.0, .52, .3), z=(.03, .03, .1), mid=((.05, (.98, .6, .4)), (.14, (.7, .36, .5)), (.3, (.28, .16, .4))), cloud=((1.0, .62, .5), (.22, .14, .34), (.62, .32, .52)), sun=(1, .78, .45), key=(1.0, .6, .32), kdir=(.2, -.96, -.18), ken=6, fill=(.55, .7, 1.0)),
 'magma': dict(h=(1.0, .34, .1), z=(.03, .015, .02), mid=((.05, (.95, .26, .1)), (.14, (.42, .1, .1)), (.3, (.14, .05, .07))), cloud=((.5, .16, .1), (.07, .03, .04), (.2, .07, .07)), sun=(1, .6, .3), key=(1.0, .45, .22), kdir=(.2, -.96, -.18), ken=6, fill=(.9, .5, .4)),
 'day': dict(h=(.78, .9, 1.0), z=(.08, .26, .72), mid=((.08, (.62, .82, 1.0)), (.3, (.24, .5, .92))), cloud=((1, 1, 1), (.9, .93, 1), (1, 1, 1)), sun=(1, .97, .85), key=(1.0, .93, .8), kdir=(.35, -.55, -.75), ken=3.2, fill=(.7, .82, 1.0)),
 'hall': dict(h=(.72, .8, .95), z=(.55, .62, .9), mid=((.3, (.66, .74, .95)),), cloud=((.7, .78, .95), (.6, .68, .92), (.66, .74, .95)), sun=(.9, .95, 1), key=(.95, .95, 1.0), kdir=(.25, -.5, -.8), ken=3.2, fill=(.7, .75, 1.0)),
}
def world(kind):
    S = SKIES[kind]; w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; nt = nodes(w)
    tc = N(nt, 'ShaderNodeTexCoord'); sx = N(nt, 'ShaderNodeSeparateXYZ'); L(nt, tc.outputs['Generated'], sx.inputs[0])
    ramp = N(nt, 'ShaderNodeValToRGB'); L(nt, sx.outputs['Z'], ramp.inputs['Fac']); el = ramp.color_ramp.elements
    el[0].position, el[0].color = 0, (*S['h'], 1); el[1].position, el[1].color = .62, (*S['z'], 1)
    for pos, col in S['mid']: e = el.new(pos); e.color = (*col, 1)
    cv = N(nt, 'ShaderNodeVectorMath'); cv.operation = 'MULTIPLY'; cv.inputs[1].default_value = (1.6, 1.6, 7.0); L(nt, tc.outputs['Generated'], cv.inputs[0])
    cn = N(nt, 'ShaderNodeTexNoise'); cn.inputs['Scale'].default_value = 1.4; cn.inputs['Detail'].default_value = 3; cn.inputs['Roughness'].default_value = .45; L(nt, cv.outputs[0], cn.inputs['Vector'])
    cm = mth(nt, 'MULTIPLY', maprange(nt, cn.outputs['Fac'], .55, .575), maprange(nt, sx.outputs['Z'], .03, .1))
    cr = N(nt, 'ShaderNodeValToRGB'); L(nt, sx.outputs['Z'], cr.inputs['Fac']); e2 = cr.color_ramp.elements
    e2[0].position, e2[0].color = .04, (*S['cloud'][0], 1); e2[1].position, e2[1].color = .35, (*S['cloud'][1], 1); e = e2.new(.13); e.color = (*S['cloud'][2], 1)
    sky = mixrgb(nt, cm, ramp.outputs['Color'], cr.outputs['Color'])
    sun_to = Vector([-c for c in S['kdir']]).normalized()
    dt = N(nt, 'ShaderNodeVectorMath'); dt.operation = 'DOT_PRODUCT'; dt.inputs[1].default_value = sun_to; L(nt, tc.outputs['Generated'], dt.inputs[0])
    glow = mth(nt, 'POWER', maprange(nt, dt.outputs['Value'], .93, 1.0), 3)
    col = mixrgb(nt, glow, sky, S['sun'], 'ADD')
    bg = N(nt, 'ShaderNodeBackground'); L(nt, col, bg.inputs['Color']); out = N(nt, 'ShaderNodeOutputWorld'); L(nt, bg.outputs[0], out.inputs['Surface'])
    sc = bpy.context.scene
    def sun(name, d, energy, angle, c, shadow=True):
        l = bpy.data.lights.new(name, 'SUN'); l.energy = energy; l.angle = math.radians(angle); l.color = c
        try: l.use_shadow = shadow
        except AttributeError: pass
        o = bpy.data.objects.new(name, l); sc.collection.objects.link(o); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector(d).normalized().to_track_quat('-Z', 'Y'); return o
    sun('key', S['kdir'], S['ken'], 2.5, S['key']); sun('fill', (.5, .75, -.45), 1.3, 60, S['fill'], shadow=False)
    return bg, Vector(S['kdir']).normalized()

# ---------------- props ----------------
def low_rock(seed, mat, ink):
    rr = random.Random(seed); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=.5); o = bpy.context.object; ph = [rr.uniform(0, 6) for _ in range(3)]
    for v in o.data.vertices:
        x, y, z = v.co; k = 1 + .16 * math.sin(3 * x + ph[0]) * math.cos(2.5 * y + ph[1]) + .12 * math.sin(4 * z + ph[2]) + rr.uniform(-.06, .06)
        v.co = (x * k * 1.15, y * k, (z * k * .72 if z > -.1 else z * k * .3))
    o.data.materials.append(mat); inkhull(o, ink, .03); return o
def ice_mat():
    m = bpy.data.materials.new('ice'); nt = nodes(m); b = N(nt, 'ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value = (.55, .85, 1.0, 1); b.inputs['Roughness'].default_value = .12
    for k, v in (('Transmission Weight', .55), ('Emission Color', (.35, .8, 1.0, 1)), ('Emission Strength', .8)):
        try: b.inputs[k].default_value = v
        except KeyError: pass
    lw = N(nt, 'ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .35
    finish(nt, mixsh(nt, lw.outputs['Facing'], b.outputs[0], emission(nt, (.85, .97, 1), 2.2))); return m
def lavarock_mat():
    m = bpy.data.materials.new('lavarock'); nt = nodes(m); tc = N(nt, 'ShaderNodeTexCoord')
    t = N(nt, 'ShaderNodeBsdfToon'); t.inputs['Color'].default_value = (.06, .035, .035, 1); t.inputs['Size'].default_value = .7; t.inputs['Smooth'].default_value = .02
    nz = N(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.2; nz.inputs['Detail'].default_value = 3; L(nt, tc.outputs['Object'], nz.inputs['Vector'])
    vein = mth(nt, 'MULTIPLY', maprange(nt, nz.outputs['Fac'], .47, .5), maprange(nt, nz.outputs['Fac'], .5, .53, 1, 0))
    finish(nt, addsh(nt, t.outputs[0], emission(nt, (1.0, .32, .05), mth(nt, 'MULTIPLY', vein, 4)))); return m
def spikes(rnd, mat, ink, centre, n, spread=3.2, hmax=4.6, grow=None, xclamp=None):
    """A cluster of leaning 6-sided spikes (ice shards or lava spires); grow = seconds at which they burst up."""
    out = []
    for k in range(n):
        a = rnd.uniform(0, 2 * math.pi); dist = rnd.uniform(.3, spread); x, y = centre[0] + math.cos(a) * dist * 1.4, centre[1] + math.sin(a) * dist
        if xclamp and not (xclamp[0] <= x <= xclamp[1]): continue
        h = rnd.uniform(.35, 1) * hmax * (1.2 - dist / (spread * 1.4)); lean = .12 + dist * .16; r = h * rnd.uniform(.12, .18)
        bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=r, radius2=r * .12, depth=h, location=(x, y, h * .42)); o = bpy.context.object
        o.rotation_euler = (-(y - centre[1]) / max(dist, .1) * lean, (x - centre[0]) / max(dist, .1) * lean, rnd.uniform(0, 6)); o.data.materials.append(mat); inkhull(o, ink)
        if grow is not None:
            f0 = int(grow * FPS) + rnd.randint(1, 10)
            for f, s in ((f0, .02), (f0 + 5, 1.12), (f0 + 8, 1.0)): o.scale = (s ** .5, s ** .5, s); o.keyframe_insert('scale', frame=f)
        out.append(o)
    return out
def mist_mat(col, strength, dens=.4):
    m = bpy.data.materials.new('mist'); nt = nodes(m); tc = N(nt, 'ShaderNodeTexCoord')
    nz = N(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.5; nz.inputs['Detail'].default_value = 6; L(nt, tc.outputs['UV'], nz.inputs['Vector'])
    mp = N(nt, 'ShaderNodeMapping'); mp.inputs['Location'].default_value = (-1, -1, 0); mp.inputs['Scale'].default_value = (2, 2, 1); L(nt, tc.outputs['UV'], mp.inputs['Vector'])
    gr = N(nt, 'ShaderNodeTexGradient'); gr.gradient_type = 'QUADRATIC_SPHERE'; L(nt, mp.outputs[0], gr.inputs['Vector'])
    a = mth(nt, 'MULTIPLY', mth(nt, 'MULTIPLY', nz.outputs['Fac'], gr.outputs['Fac']), dens); tr = N(nt, 'ShaderNodeBsdfTransparent')
    finish(nt, mixsh(nt, a, tr.outputs[0], emission(nt, col, strength))); return m
def veils(rnd, cam, mat, n, box_, size, rise, nfr):
    for k in range(n):
        x, y, z = (rnd.uniform(*box_[i]) for i in range(3)); v = plane('veil', (x, y, z), rnd.uniform(*size), rnd.uniform(*size) * .45, mat)
        v.constraints.new('COPY_ROTATION').target = cam; v.visible_shadow = False
        v.keyframe_insert('location', frame=1); v.location.x += rnd.uniform(.3, 1) * size[0] * .2; v.location.z += rise; v.keyframe_insert('location', frame=max(2, nfr))
def motes(rnd, col, strength, n, box_, rise, nfr, radius=.012):
    m = emit_mat('mote', col, strength); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=radius); g0 = bpy.context.object; g0.data.materials.append(m); g0.location = (0, 0, -50)
    for k in range(n):
        p = g0.copy(); bpy.context.scene.collection.objects.link(p); x, y, z = (rnd.uniform(*box_[i]) for i in range(3)); p.visible_shadow = False
        dz = rnd.uniform(*rise); p.location = (x, y, z); p.keyframe_insert('location', frame=1); p.location = (x + dz * .3, y, z + dz); p.keyframe_insert('location', frame=max(2, nfr))

# ---------------- sets ----------------
def ground(name, build_shader, size=400, z=0):
    m = bpy.data.materials.new(name); nt = nodes(m); tc = N(nt, 'ShaderNodeTexCoord'); finish(nt, build_shader(nt, tc)); return plane(name, (0, 0, z), size, size, m), m
def sea(z=-.4, col=(.04, .1, .3)):
    m = bpy.data.materials.new('sea'); nt = nodes(m); b = N(nt, 'ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = .18
    wv = N(nt, 'ShaderNodeTexWave'); wv.inputs['Scale'].default_value = .4; bp = N(nt, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = .08
    L(nt, wv.outputs['Fac'], bp.inputs['Height']); L(nt, bp.outputs['Normal'], b.inputs['Normal']); finish(nt, b.outputs[0]); return plane('sea', (0, 0, z), 4000, 4000, m)

def set_ice(sh, rnd, cam, nfr, ink):
    ground('floor', lambda nt, tc: sh_frost(nt, tc))
    spikes(rnd, ice_mat(), ink, (.4, 4.2), 16, grow=0.0 if sh.get('cast') else None)
    rk = toon_mat('rock', (.38, .3, .4))
    for (x, y, s) in ((-3.4, 2.4, 1.6), (3.6, 6, 2.6), (-5, 9, 3.2)): o = low_rock(int(x * 7), rk, ink); o.location = (x, y, s * .2); o.scale = (s, s, s)
    veils(rnd, cam, mist_mat((.8, .88, 1.0), .45), 6, ((-2.5, 2.5), (-1.2, 2.5), (.2, .3)), (2.5, 4), 0, nfr)
    motes(rnd, (.8, .95, 1), 6, 90, ((-3, 3), (-1.5, 6), (0, 3.2)), (.4, 1.1), nfr)
def set_magma(sh, rnd, cam, nfr, ink):
    ground('floor', lambda nt, tc: sh_lava(nt, tc))
    spikes(rnd, lavarock_mat(), ink, (.4, 4.2), 14, grow=0.0 if sh.get('cast') else None)
    veils(rnd, cam, mist_mat((.42, .22, .2), .6), 7, ((-2.5, 2.5), (-1.2, 3), (.4, 1.8)), (2, 3.5), .7, nfr)
    motes(rnd, (1.0, .38, .06), 14, 90, ((-3, 3), (-1.5, 6), (0, 3.2)), (1.4, 3.0), nfr)
def set_duel(sh, rnd, cam, nfr, ink):
    ground('floor', lambda nt, tc: mixsh(nt, split_fac(nt, tc), sh_frost(nt, tc), sh_lava(nt, tc)))
    spikes(rnd, ice_mat(), ink, (-3.2, 4.6), 12, spread=2.6, xclamp=(-9, -.9)); spikes(rnd, lavarock_mat(), ink, (3.2, 4.6), 12, spread=2.6, xclamp=(.9, 9))
    veils(rnd, cam, mist_mat((.8, .88, 1.0), .45), 4, ((-3.5, -.6), (-1.2, 2.5), (.2, .3)), (2.5, 4), 0, nfr)
    veils(rnd, cam, mist_mat((.42, .22, .2), .6), 4, ((.6, 3.5), (-1.2, 3), (.4, 1.8)), (2, 3.5), .7, nfr)
    motes(rnd, (.8, .95, 1), 6, 50, ((-3.5, -.2), (-1.5, 6), (0, 3.2)), (.4, 1.1), nfr); motes(rnd, (1.0, .38, .06), 14, 50, ((.2, 3.5), (-1.5, 6), (0, 3.2)), (1.4, 3.0), nfr)
def set_hq(sh, rnd, cam, nfr, ink):
    def floor(nt, tc):
        ck = N(nt, 'ShaderNodeTexChecker'); ck.inputs['Scale'].default_value = .5; ck.inputs['Color1'].default_value = (.36, .37, .46, 1); ck.inputs['Color2'].default_value = (.29, .3, .4, 1); L(nt, tc.outputs['Object'], ck.inputs['Vector'])
        d = N(nt, 'ShaderNodeBsdfDiffuse'); L(nt, ck.outputs['Color'], d.inputs['Color']); return d.outputs[0]
    ground('floor', floor)
    wall, roof, win, gold = toon_mat('wall', (.9, .9, .94)), toon_mat('roof', (.2, .36, .7)), flat_mat('win', (.12, .16, .3), .3), toon_mat('gold', (.85, .68, .2))
    for (x, w, h, y) in ((0, 16, 10, 15), (-13, 7, 15, 17), (13, 7, 15, 17), (-24, 10, 8, 19), (24, 10, 8, 19)):
        o = box('keep', (x, y, h / 2), (w, 5, h), wall); inkhull(o, ink, .05); r = box('roof', (x, y, h + .5), (w + 1.2, 6.2, 1), roof); inkhull(r, ink, .05)
        for k in range(int(w // 2.2)):
            for j in range(int(h // 3)): box('w', (x - w / 2 + 1.3 + k * 2.2, y - 2.52, 2 + j * 3), (.8, .05, 1.4), win)
    for s in (-1, 1): p = box('post', (s * 5.5, 9, 2.2), (.5, .5, 4.4), wall); inkhull(p, ink, .03); box('cap', (s * 5.5, 9, 4.6), (.8, .8, .35), gold)
    fl = box('flag', (0, 12.4, 8.2), (3.2, .05, 2), toon_mat('flag', (.2, .36, .7)))
def set_elders(sh, rnd, cam, nfr, ink):
    m = bpy.data.materials.new('hallfloor'); nt = nodes(m); b = N(nt, 'ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value = (.1, .12, .42, 1); b.inputs['Roughness'].default_value = .25; finish(nt, b.outputs[0])
    plane('floor', (0, 0, 0), 60, 60, m); plane('carpet', (0, 1.5, .01), 4.5, 30, flat_mat('carpet', (.1, .42, .22), .9))
    wall = toon_mat('hallwall', (.74, .78, .93), .35); box('wall', (0, 8, 7), (44, .5, 14), wall)
    glass = emit_mat('glass', (.75, .92, 1.0), 2.2); gold = toon_mat('gold', (.85, .68, .2), .3)
    for k in range(-4, 5):
        x = k * 3.1; box('win', (x, 7.7, 5.2), (1.3, .08, 6), glass)
        bpy.ops.mesh.primitive_cylinder_add(radius=.65, depth=.08, location=(x, 7.7, 8.2), rotation=(math.radians(90), 0, 0)); bpy.context.object.data.materials.append(glass)
    for s in (-1, 1): p = box('pillar', (s * 5.2, 5.5, 5), (.7, .7, 10), gold); inkhull(p, ink, .03)
def set_sea(sh, rnd, cam, nfr, ink):
    sea(-.3, (.03, .16, .42))
    m = bpy.data.materials.new('road'); nt = nodes(m); tc = N(nt, 'ShaderNodeTexCoord'); finish(nt, sh_frost(nt, tc, 2.2))
    road = plane('road', (0, 0, 0), 2.6, 1, m); road.data.transform(__import__('mathutils').Matrix.Translation((0, .5, 0))); tc_ = None   # origin at the back edge, grows forward
    road.location = (0, -40, 0)
    for f, t in ((1, 0), (max(2, nfr), (nfr - 1) / FPS)): road.scale = (1, 40 + BIKE_Y0 + BIKE_V * t + 1.6, 1); road.keyframe_insert('scale', frame=f)
    im = toon_mat('isle', (.2, .3, .5), .5)
    bpy.ops.mesh.primitive_cone_add(vertices=7, radius1=40, radius2=4, depth=60, location=(25, 330, 28)); bpy.context.object.data.materials.append(im)
    bpy.ops.mesh.primitive_cone_add(vertices=9, radius1=90, radius2=40, depth=10, location=(25, 330, 4)); bpy.context.object.data.materials.append(im)
    chunk = ice_mat()
    for k in range(14): x = rnd.choice((-1, 1)) * rnd.uniform(1.5, 2.6); y = rnd.uniform(-4, 22); o = box('chunk', (x, y, -.12), (rnd.uniform(.3, .8), rnd.uniform(.3, .8), .3), chunk); o.rotation_euler = (rnd.uniform(-.2, .2), rnd.uniform(-.2, .2), rnd.uniform(0, 3))
BIKE_Y0, BIKE_V = 0.0, 2.6
def bike(root, ink):
    fr, tyre = toon_mat('bikeframe', (.16, .3, .22), .25), toon_mat('tyre', (.05, .05, .07), .1)
    for y in (-.56, .56):
        bpy.ops.mesh.primitive_torus_add(major_radius=.34, minor_radius=.035, location=(0, y, .37), rotation=(0, math.radians(90), 0)); w = bpy.context.object; w.data.materials.append(tyre); w.parent = root
    def bar(a, b, r=.025):
        a, b = Vector(a), Vector(b); bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=(b - a).length, location=(a + b) / 2); o = bpy.context.object
        o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (b - a).to_track_quat('Z', 'Y'); o.data.materials.append(fr); o.parent = root; return o
    bar((0, -.56, .37), (0, -.1, .95)); bar((0, -.1, .95), (0, .45, 1.0)); bar((0, .45, 1.0), (0, .56, .37)); bar((0, -.1, .95), (0, 0, .38)); bar((0, 0, .38), (0, -.56, .37)); bar((0, 0, .38), (0, .45, 1.0))
    bar((-.3, .45, 1.12), (.3, .45, 1.12), .02); bar((0, .45, 1.0), (0, .45, 1.12), .02); box('seat', (0, -.12, 1.0), (.2, .3, .06), tyre).parent = root
def set_island(sh, rnd, cam, nfr, ink):
    state = sh.get('state', 'split'); sea(-.4, (.04, .1, .3) if state != 'green' else (.03, .2, .5)); Rr = 40
    def h(x, y):
        r = math.hypot(x, y); e = max(0, 1 - (r / Rr) ** 4)
        return 3.2 * e + .8 * math.sin(x * .21) * math.cos(y * .17) * e - (2.5 if r > Rr else 0) - max(0, (r - Rr) / 3) * 2
    me = bpy.data.meshes.new('isle'); bm = bmesh.new(); n = 70; G = 100 / n; V = {}
    for i in range(n + 1):
        for j in range(n + 1): x, y = -50 + i * G, -50 + j * G; V[i, j] = bm.verts.new((x, y, h(x, y)))
    for i in range(n):
        for j in range(n): bm.faces.new((V[i, j], V[i + 1, j], V[i + 1, j + 1], V[i, j + 1]))
    bm.to_mesh(me); bm.free(); isl = bpy.data.objects.new('isle', me); bpy.context.scene.collection.objects.link(isl)
    m = bpy.data.materials.new('isle'); nt = nodes(m); tc = N(nt, 'ShaderNodeTexCoord'); val = N(nt, 'ShaderNodeValue')
    both = mixsh(nt, split_fac(nt, tc, 1.2, 6), sh_frost(nt, tc, .22), sh_lava(nt, tc, .2, 3.0, .08))
    green = sh_tones(nt, tc, ((.16, .34, .12), (.3, .46, .16), (.42, .36, .2)), .09)
    finish(nt, mixsh(nt, val.outputs[0], green, both)); isl.data.materials.append(m)
    f_on, f_full = (int(.15 * FPS), int(1.3 * FPS)) if state == 'transform' else (1, 1)
    val.outputs[0].default_value = 0 if state in ('green', 'transform') else 1
    if state == 'transform':
        val.outputs[0].keyframe_insert('default_value', frame=f_on); val.outputs[0].default_value = 1; val.outputs[0].keyframe_insert('default_value', frame=f_full)
    def grow(o):
        if state != 'transform': return
        f0 = f_on + rnd.randint(0, f_full - f_on); s = o.scale.copy()
        o.scale = (s.x * .02, s.y * .02, s.z * .02); o.keyframe_insert('scale', frame=f0); o.scale = s * 1.12; o.keyframe_insert('scale', frame=f0 + 5); o.scale = s; o.keyframe_insert('scale', frame=f0 + 8)
    if state != 'green':
        icem, rockm, hot = ice_mat(), lavarock_mat(), emit_mat('crater', (1.0, .45, .08), 9)
        for (x, y, r, hh) in ((22, 12, 8, 12), (14, -16, 6.5, 9), (30, -6, 5.5, 8)):   # volcanoes with glowing craters
            bpy.ops.mesh.primitive_cone_add(vertices=9, radius1=r, radius2=r * .32, depth=hh, location=(x, y, 2 + hh / 2)); v = bpy.context.object; v.data.materials.append(rockm); inkhull(v, ink, .25); grow(v)
            bpy.ops.mesh.primitive_cylinder_add(vertices=9, radius=r * .26, depth=.4, location=(x, y, 2 + hh + .05)); c = bpy.context.object; c.data.materials.append(hot); grow(c)
        for k in range(16):                                                                # ice peaks
            a = rnd.uniform(0, 6.28); d = rnd.uniform(4, 34); x, y = -abs(math.cos(a) * d) - 5, math.sin(a) * d; hh = rnd.uniform(4, 12)
            if math.hypot(x, y) > 36: continue
            bpy.ops.mesh.primitive_cone_add(vertices=5, radius1=hh * .3, radius2=.1, depth=hh, location=(x, y, 2 + hh / 2)); v = bpy.context.object; v.rotation_euler = (rnd.uniform(-.15, .15), rnd.uniform(-.15, .15), rnd.uniform(0, 6)); v.data.materials.append(icem); inkhull(v, ink, .2); grow(v)
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=6.5, depth=.3, location=(0, -2, 3.25)); lk = bpy.context.object; lk.data.materials.append(flat_mat('lake', (.05, .25, .6), .1))
    else:
        tree = toon_mat('tree', (.1, .3, .12), .2)
        for k in range(40):
            a = rnd.uniform(0, 6.28); d = rnd.uniform(3, 33); x, y = math.cos(a) * d, math.sin(a) * d
            bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=1.6, radius2=0, depth=4.5, location=(x, y, h(x, y) + 2.2)); bpy.context.object.data.materials.append(tree)
    fx = ' '.join(sh.get('fx', []))
    if 'smoke' in fx or state == 'transform': veils(rnd, cam, mist_mat((.2, .1, .1), .5, .55), 8, ((8, 34), (-20, 18), (14, 26)), (16, 26), 7, nfr)
    if 'ship' in fx:
        hull = box('hull', (0, 0, 0), (2.2, 6, 1.6), toon_mat('hull', (.55, .32, .16), .3)); inkhull(hull, ink, .08)
        sail = box('sail', (0, .4, 4.2), (3.6, .12, 4.2), toon_mat('sail', (.96, .95, .9), .4)); mast = box('mast', (0, .2, 3.4), (.2, .2, 6), toon_mat('mast', (.4, .25, .12), .2))
        e = bpy.data.objects.new('ship', None); bpy.context.scene.collection.objects.link(e)
        for o in (hull, sail, mast): o.parent = e
        e.location = (-3, -84, .3); e.keyframe_insert('location', frame=1); e.location = (-2, -72, .3); e.keyframe_insert('location', frame=max(2, nfr))
SETS = dict(ice=(set_ice, 'dusk'), magma=(set_magma, 'magma'), duel=(set_duel, 'dusk'), hq=(set_hq, 'day'), elders=(set_elders, 'hall'), sea=(set_sea, 'day'), island=(set_island, 'dusk'))

# ---------------- cameras: (pos0, pos1, target0, target1, lens) ----------------
def mir(c): f = lambda p: (-p[0], p[1], p[2]); return (f(c[0]), f(c[1]), f(c[2]), f(c[3]), c[4])
CAMS = {
 'low_push': ((-.7, -4.3, 1.05), (-.25, -3.2, 1.15), (0, 0, 1.45), (0, 0, 1.5), 30),
 'push': ((.5, -4.5, 1.5), (.15, -3.35, 1.5), (0, 0, 1.4), (0, 0, 1.45), 30),
 'close_push': ((-.35, -3.0, 1.75), (-.1, -2.3, 1.8), (0, 0, 1.85), (0, 0, 1.9), 32),
 'face_push': ((.3, -2.5, 1.85), (.05, -1.75, 1.9), (0, 0, 1.95), (0, 0, 1.98), 34),
 'hero_low': ((.6, -3.6, .55), (.25, -2.9, .65), (0, 0, 1.55), (0, 0, 1.6), 28),
 'two_push': ((-.35, -4.3, 1.45), (.1, -3.55, 1.5), (0, 0, 1.35), (0, 0, 1.4), 28),
 'two_wide': ((.7, -5.5, 1.8), (.2, -4.6, 1.65), (0, 0, 1.4), (0, 0, 1.4), 28),
 'two_low': ((-.5, -4.2, .6), (0, -3.6, .7), (0, 0, 1.5), (0, 0, 1.5), 28),
 'wide_push': ((-.6, -6.6, 1.7), (0, -5.6, 1.6), (0, .3, 1.5), (0, .3, 1.5), 26),
 'pan_r': ((-.8, -4.4, 1.5), (.9, -4.2, 1.5), (0, 0, 1.4), (1.7, 0, 1.4), 30),
 'establish': ((-3.5, -7.5, 2.4), (-1.2, -5.6, 1.9), (0, 3.5, 1.6), (0, 3.5, 1.9), 26),
 'crane_island': ((0, -105, 60), (12, -86, 44), (0, 0, 2), (0, 0, 4), 35),
 'orbit_island_low': ((-62, -72, 16), (-34, -84, 21), (0, 0, 6), (0, 0, 6), 35),
 'pull_island': ((0, -62, 30), (0, -118, 68), (0, 0, 4), (0, 0, 2), 35),
 'ship_follow': ((-9, -112, 5), (-5, -98, 6.5), (0, 0, 9), (0, 0, 9), 35),
}
CAMS['low_push_r'] = mir(CAMS['low_push']); CAMS['close_push_r'] = mir(CAMS['close_push']); CAMS['pan_l'] = mir(CAMS['pan_r']); CAMS['establish_r'] = mir(CAMS['establish'])

# ---------------- character cards ----------------
def pose(moves, t):
    dx = dz = 0.0; sz = 1 + .014 * math.sin(t * 3.3); fl = 1.0
    for m in moves:
        k, t0 = m[0], m[1]; a = m[2] if len(m) > 2 else 0; tt = t - t0
        if k == 'hop' and 0 <= tt < .3: p = math.sin(tt / .3 * math.pi); dz += .28 * p; sz *= 1 + .06 * p
        elif k == 'drop':
            if tt < 0: dz += 7
            elif tt < .18: dz += 7 * (1 - tt / .18)
            elif tt < .42: sz *= 1 - .15 * math.sin((tt - .18) / .24 * math.pi)
        elif k == 'enter' and tt < .4: p = max(0, tt / .4); dx += a * 7 * (1 - p) ** 3
        elif k == 'exit' and tt > 0: p = min(1.5, tt / .7); dx += a * 8 * p * p
        elif k == 'walkoff' and tt > 0: dx += a * 1.5 * tt; dz += .05 * abs(math.sin(tt * 9))
        elif k == 'lunge' and 0 <= tt < .32: dx += a * .75 * math.sin(tt / .32 * math.pi)
        elif k == 'recoil' and 0 <= tt < .4: p = math.sin(tt / .4 * math.pi); dx += a * .4 * p; sz *= 1 - .08 * p
        elif k == 'shake' and 0 <= tt < (a or 1): dx += .035 * math.sin(tt * 60)
        elif k == 'turn' and tt > 0: fl = 1 - 2 * min(1, tt / .17)
    fl = max(.08, abs(fl))          # a turn is a quick squeeze through thin (no mirrored card)
    return dx, dz, sz, fl
def card(c, cam, key_dir, nfr, ink):
    sc = bpy.context.scene; look = c['look']; base = look.split('_')[0]; meta = json.load(open(os.path.join(CARD, look + '.json')))
    u = 2.4 / 6.4 * c.get('s', 1); mpp = u / meta['R']; w, h, fx, fy = meta['w'] * mpp, meta['h'] * mpp, meta['feet_x'] * mpp, meta['feet_y'] * mpp
    FLIP = bool(c.get('flip'))
    if FLIP: fx = w - fx
    def mesh(name):
        me = bpy.data.meshes.new(name); me.from_pydata([(-fx, -(h - fy), 0), (w - fx, -(h - fy), 0), (w - fx, fy, 0), (-fx, fy, 0)], [], [(0, 1, 2, 3)])
        uv = me.uv_layers.new(); [setattr(uv.data[i], 'uv', q) for i, q in enumerate(((1, 0), (0, 0), (0, 1), (1, 1)) if FLIP else ((0, 0), (1, 0), (1, 1), (0, 1)))]; return me
    m = bpy.data.materials.new('card'); nt = nodes(m)
    def tex(suffix, non=False, interp='Cubic'):
        t = N(nt, 'ShaderNodeTexImage'); t.image = img(os.path.join(CARD, look + suffix), non); t.interpolation = interp; t.extension = 'CLIP'; return t
    ci, ni, fi, gi, gw = tex('.png'), tex('_n.png', True), tex('_power.png'), tex('_grow.png', True, 'Linear'), tex('_glow.png', True)
    nm = N(nt, 'ShaderNodeNormalMap'); L(nt, ni.outputs['Color'], nm.inputs['Color'])
    hs = N(nt, 'ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = 1.12; L(nt, ci.outputs['Color'], hs.inputs['Color'])
    tv = N(nt, 'ShaderNodeValue'); MAG = base == 'magmaAdm'
    t0 = mth(nt, 'SUBTRACT', tv.outputs[0], .012); t1 = mth(nt, 'SUBTRACT', tv.outputs[0], .035)
    rv = N(nt, 'ShaderNodeMapRange'); L(nt, gi.outputs['Color'], rv.inputs['Value']); L(nt, t0, rv.inputs['From Min']); L(nt, tv.outputs[0], rv.inputs['From Max']); rv.inputs['To Min'].default_value, rv.inputs['To Max'].default_value = 1, 0
    rb = N(nt, 'ShaderNodeMapRange'); L(nt, gi.outputs['Color'], rb.inputs['Value']); L(nt, t1, rb.inputs['From Min']); L(nt, t0, rb.inputs['From Max'])
    fa = mth(nt, 'MULTIPLY', fi.outputs['Alpha'], rv.outputs['Result']); rim = mth(nt, 'MULTIPLY', mth(nt, 'MULTIPLY', rb.outputs['Result'], rv.outputs['Result']), .85)
    col = mixrgb(nt, rim, mixrgb(nt, fa, hs.outputs['Color'], fi.outputs['Color']), (.2, .015, .01) if MAG else (.03, .14, .42))
    b = N(nt, 'ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value = .7; L(nt, col, b.inputs['Base Color']); L(nt, nm.outputs['Normal'], b.inputs['Normal'])
    sh = addsh(nt, b.outputs[0], emission(nt, col, .85))
    sh = addsh(nt, sh, emission(nt, col, mth(nt, 'ADD', mth(nt, 'MULTIPLY', gw.outputs['Color'], 2.2 if MAG else 7.0), mth(nt, 'MULTIPLY', fa, 1.0 if MAG else 0.0))))
    alpha = mth(nt, 'MAXIMUM', maprange(nt, ci.outputs['Alpha'], .35, .65), maprange(nt, fa, .35, .65)); tr = N(nt, 'ShaderNodeBsdfTransparent')
    finish(nt, mixsh(nt, alpha, tr.outputs[0], sh))
    root = bpy.data.objects.new('root_' + look, None); sc.collection.objects.link(root)
    o = bpy.data.objects.new('card_' + look, mesh('card')); o.data.materials.append(m); sc.collection.objects.link(o); o.parent = root
    o.constraints.new('COPY_ROTATION').target = cam; o.visible_shadow = False
    tw = bpy.data.objects.new('twin_' + look, mesh('twin')); tw.data.materials.append(m); sc.collection.objects.link(tw); tw.parent = root
    tw.rotation_euler = (math.radians(90), 0, -math.atan2(-key_dir.x, -key_dir.y))
    for k in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_volume_scatter'): setattr(tw, k, False)
    # power (frost / magma) creeping over the body
    pw = c.get('power'); tmax = .36 if MAG else .48; tv.outputs[0].default_value = -1
    if pw:
        for f in range(1, nfr + 1):
            q = min(1, max(0, ((f - 1) / FPS - pw[0]) / pw[1])); tv.outputs[0].default_value = -.02 + tmax * (1 - (1 - q) ** 2); tv.outputs[0].keyframe_insert('default_value', frame=f)
    x0, y0, z0 = c.get('x', 0), c.get('y', 0), (-.12 if c.get('bike') else .01); flip = 1; moves = c.get('moves', [])
    for f in range(1, nfr + 1):
        t = (f - 1) / FPS; dx, dz, sz, fl = pose(moves, t); yy = y0 + (BIKE_Y0 + BIKE_V * t if c.get('bike') else 0)
        root.location = (x0 + dx, yy, z0 + dz); root.scale = (flip * fl / math.sqrt(sz), 1, sz)
        root.keyframe_insert('location', frame=f); root.keyframe_insert('scale', frame=f)
    if c.get('bike'): bike(root, ink)
    if MAG:   # the lava fists light what is around him
        for (lx, lz, en) in ((-.6, 1.56, 10), (.45, .93, 7)):
            lt = bpy.data.lights.new('fist', 'POINT'); lt.energy = en; lt.color = (1.0, .42, .12); lt.shadow_soft_size = .15
            lo = bpy.data.objects.new('fist', lt); sc.collection.objects.link(lo); lo.parent = root; lo.location = (lx, -.45, lz)
    return root

def burst(cam, t0, big=False):
    """A star-shaped impact flash between the fighters (gold and white), 5 frames."""
    n = 14; R1, R2 = (1.9, .7) if big else (1.0, .38); verts = [(0, 0, 0)] + [(math.cos(i / (2 * n) * 2 * math.pi) * (R1 if i % 2 == 0 else R2), math.sin(i / (2 * n) * 2 * math.pi) * (R1 if i % 2 == 0 else R2), 0) for i in range(2 * n)]
    for k, (col, s, dy) in enumerate((((1.0, .78, .2), 1.0, 0), ((1, 1, .95), .55, -.02))):
        me = bpy.data.meshes.new('burst'); me.from_pydata([(x * s, y * s, 0) for x, y, _ in verts], [], [(0, i + 1, (i + 1) % (2 * n) + 1) for i in range(2 * n)])
        o = bpy.data.objects.new('burst', me); bpy.context.scene.collection.objects.link(o); o.data.materials.append(emit_mat('burst', col, 1.6)); o.location = (0, -.5 + dy, 1.35)
        o.constraints.new('COPY_ROTATION').target = cam; o.visible_shadow = False; f0 = int(t0 * FPS) + 1
        for f, sc_ in ((f0 - 1, 0), (f0, .7), (f0 + 2, 1.25), (f0 + 4, 0)): o.scale = (sc_, sc_, sc_); o.keyframe_insert('scale', frame=max(1, f))

# ---------------- one shot ----------------
def build(i, sh, nfr):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; rnd = random.Random(7 + i)
    sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = SAMPLES; cy.seed = 0; cy.use_animated_seed = False; cy.use_adaptive_sampling = False
    try: cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'
    except TypeError: cy.use_denoising = False
    cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces, cy.transmission_bounces, cy.transparent_max_bounces = 5, 2, 2, 4, 12
    cy.sample_clamp_indirect = 8; cy.caustics_reflective = cy.caustics_refractive = False
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, PCT
    sc.render.fps = FPS; sc.frame_start, sc.frame_end = 1, nfr; sc.render.image_settings.file_format = 'PNG'
    try: sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
    except Exception as e: print('look', e)
    builder, sky = SETS[sh['set']]
    if sh['set'] == 'island' and sh.get('state') == 'green': sky = 'day'
    bg, key_dir = world(sky); ink = ink_mat()
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    tgt = bpy.data.objects.new('tgt', None); sc.collection.objects.link(tgt)
    con = cam.constraints.new('TRACK_TO'); con.target = tgt; con.track_axis = 'TRACK_NEGATIVE_Z'; con.up_axis = 'UP_Y'
    cn = sh.get('cam', 'push'); far = sh['set'] == 'island'
    cam.data.dof.use_dof = not far; cam.data.dof.aperture_fstop = 4.0; cam.data.clip_end = 3000
    for f in range(1, nfr + 1):
        t = (f - 1) / FPS; e = ss((f - 1) / max(1, nfr - 1))
        if cn in ('bike_follow', 'bike_wide'):
            by = BIKE_Y0 + BIKE_V * t; p = (.9 - .5 * e, by - 3.9 + .5 * e, 1.75) if cn == 'bike_follow' else (3.4 - .6 * e, by - 6.5 + 2.2 * e, 3.6 - .8 * e); q = (0, by + 1.5, 1.35); lens = 30 if cn == 'bike_follow' else 26
        else:
            p0, p1, q0, q1, lens = CAMS[cn]; p = [a + (b - a) * e for a, b in zip(p0, p1)]; q = [a + (b - a) * e for a, b in zip(q0, q1)]
        cam.location = p; cam.keyframe_insert('location', frame=f); tgt.location = q; tgt.keyframe_insert('location', frame=f); cam.data.lens = lens
        cam.data.dof.focus_distance = (Vector(p) - Vector(q)).length; cam.data.keyframe_insert('dof.focus_distance', frame=f)
    builder(sh, rnd, cam, nfr, ink)
    for c in sh.get('cast', []): card(c, cam, key_dir, nfr, ink)
    for fx in sh.get('fx', []):
        if fx.startswith('bursts:'): [burst(cam, float(x)) for x in fx[7:].split(',')]
        elif fx.startswith('bigburst:'): burst(cam, float(fx[9:]), True)
        elif fx == 'daynight':   # ten days go by: the sky dims and brightens
            for f in range(1, nfr + 1): bg.inputs['Strength'].default_value = .55 + .45 * math.cos((f - 1) / FPS * 2 * math.pi * 1.6); bg.inputs['Strength'].keyframe_insert('default_value', frame=f)
        elif fx == 'zzz':
            zm = emit_mat('zzz', (1, 1, 1), 2.5)
            for k in range(3):
                bpy.ops.object.text_add(location=(.55 + k * .22, -.3, 2.25 + k * .3)); z = bpy.context.object; z.data.body = 'Z'; z.data.extrude = .01; z.data.materials.append(zm); z.constraints.new('COPY_ROTATION').target = cam; z.visible_shadow = False
                f0 = 1 + k * 9
                for f, s_ in ((f0, 0.0), (f0 + 6, .22 + k * .07), (f0 + 40, .26 + k * .07)): z.scale = (s_, s_, s_); z.keyframe_insert('scale', frame=f)
                z.keyframe_insert('location', frame=f0); z.location.z += .5; z.location.x += .2; z.keyframe_insert('location', frame=f0 + 60)
    try:
        ng = bpy.data.node_groups.new('comp', 'CompositorNodeTree'); sc.compositing_node_group = ng; ng.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
        rl = ng.nodes.new('CompositorNodeRLayers'); go = ng.nodes.new('NodeGroupOutput'); gl = ng.nodes.new('CompositorNodeGlare')
        gl.inputs['Type'].default_value = 'Bloom'; gl.inputs['Threshold'].default_value = 1.25; gl.inputs['Strength'].default_value = .35; gl.inputs['Size'].default_value = .55
        ng.links.new(rl.outputs['Image'], gl.inputs['Image']); ng.links.new(gl.outputs['Image'], go.inputs[0])
    except Exception as e: print('no bloom:', e)
    return sc

rng = range(len(SH))
if '-' in ONLY: a, b = map(int, ONLY.split('-')); rng = range(a, b + 1)
for i in rng:
    sh = SH[i]; g0 = round(sh['t0'] * FPS); g1 = round((SH[i + 1]['t0'] if i + 1 < len(SH) else TOTAL) * FPS); nfr = g1 - g0
    todo = [nfr // 2 + 1] if ONLY == 'still' else [f for f in range(1, nfr + 1) if not os.path.exists(os.path.join(OUT, 'f%05d.png' % (g0 + f - 1)))]
    if not todo: continue
    sc = build(i, sh, nfr)
    for f in todo:
        sc.frame_set(f); sc.render.filepath = os.path.join(OUT, ('s%02d.png' % i) if ONLY == 'still' else 'f%05d.png' % (g0 + f - 1)); bpy.ops.render.render(write_still=True); print('shot', i, 'frame', f, '/', nfr, flush=True)
print('ALL DONE', flush=True)
