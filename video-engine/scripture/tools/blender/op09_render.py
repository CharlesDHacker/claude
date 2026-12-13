"""OP09 shot renderer: flat character cards in stylised lit 3D sets (house style, CLAUDE.md rule 12).
  PYTHONPATH=build/pybpy python3 tools/blender/op09_render.py -- build/op09.timed.json OUT_DIR PCT SAMPLES [still | A-B]
Frames are written as OUT_DIR/f%05d.png (global frame number at 24 fps); existing frames are skipped, so it resumes.
"still" renders only the middle frame of every shot (a storyboard); "A-B" renders shots A..B only."""
import bpy, bmesh, math, sys, os, json, random
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
TIMED, OUT, PCT, SAMPLES = argv[0], argv[1], int(argv[2]), int(argv[3]); ONLY = argv[4] if len(argv) > 4 else ''
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); CARD = os.path.join(ROOT, 'build', 'rickshot'); A = os.path.join(ROOT, 'build', 'assets', 'ph')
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
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.object; o.name = name; o.data.transform(__import__('mathutils').Matrix.Diagonal((*size, 1))); o.data.materials.append(mat); return o
def plane(name, loc, sx, sy, mat):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc); o = bpy.context.object; o.name = name; o.data.transform(__import__('mathutils').Matrix.Diagonal((sx, sy, 1, 1))); o.data.materials.append(mat); return o
def kf(o, path, f, v):
    setattr(o, path, v); o.keyframe_insert(path, frame=f)


# ---------------- the creator's world method (docs/ref/rick-style-short/world.md): real Poly Haven textures supply the
# detail (luminance), the colour is ours; ready-made Poly Haven models before any hand-built box; real cloudy skies.
import numpy as np
_LUM = {}
def lum_stats(im):
    if im.name not in _LUM:
        px = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(px); px = px.reshape(-1, 4)[::7]
        l = px[:, 0] * .2126 + px[:, 1] * .7152 + px[:, 2] * .0722; _LUM[im.name] = (float(l.mean()), float(l.std()) + 1e-4)
    return _LUM[im.name]
def vivid(col, k=1.45):
    m = sum(col[:3]) / 3; return tuple(max(0.0, min(1.6, m + (c - m) * k)) for c in col[:3])
def sh_cel(nt, tc, col, emit=.36, patch=.14, scale=.18):
    """Flat cartoon surface (the creator's look): a saturated colour in two painted tones, hard toon light step, self-lit."""
    c = vivid(col); base = (*c, 1)
    if tc is not None and patch:
        nz = N(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = 1; L(nt, tc.outputs['Object'], nz.inputs['Vector'])
        base = mixrgb(nt, maprange(nt, nz.outputs['Fac'], .5, .51), c, tuple(v * (1 - patch) for v in c))
    t = N(nt, 'ShaderNodeBsdfToon'); t.inputs['Size'].default_value = .62; t.inputs['Smooth'].default_value = .03
    if isinstance(base, tuple): t.inputs['Color'].default_value = base
    else: L(nt, base, t.inputs['Color'])
    return addsh(nt, t.outputs[0], emission(nt, base if not isinstance(base, tuple) else base, emit))
def sh_tex(nt, tc, tex, col, size=1.0, contrast=.8, rough=.85, bump=.35, coord='Object'):
    return sh_cel(nt, tc, col)          # photo textures dropped (user: "not just realism slop"); kept as the call site name
_TM = {}
def tex_mat(name, tex, col, size=1.0, contrast=.8, rough=.85, emit=0.0):
    if name in _TM: return _TM[name]
    m = bpy.data.materials.new(name); nt = nodes(m); tc = N(nt, 'ShaderNodeTexCoord'); sh = sh_tex(nt, tc, tex, col, size, contrast, rough)
    if emit: sh = addsh(nt, sh, emission(nt, col, emit))
    finish(nt, sh); _TM[name] = m; return m
KITS = {}
def kit(aid, tint=None, tint_mix=1.0):
    """Import a Poly Haven glTF once per scene: bake transforms, sit it on z = 0, keep its meshes for cheap linked copies."""
    if aid in KITS: return KITS[aid]
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(A, aid, aid + '.gltf')); bpy.context.view_layer.update()
    new = [o for o in bpy.data.objects if o not in before]; datas = []; lo = [1e9] * 3; hi = [-1e9] * 3
    for o in new:
        if o.type != 'MESH': continue
        o.data.transform(o.matrix_world); datas.append(o.data)
        for v in o.data.vertices:
            for i in range(3): lo[i] = min(lo[i], v.co[i]); hi[i] = max(hi[i], v.co[i])
    from mathutils import Matrix
    for d in datas: d.transform(Matrix.Translation((-(lo[0] + hi[0]) / 2, -(lo[1] + hi[1]) / 2, -lo[2])))
    for o in new: bpy.data.objects.remove(o)
    if tint:
        for d in datas:
            for m in d.materials:
                if not m or not m.use_nodes: continue
                for b in [n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED']:
                    lk = b.inputs['Base Color'].links
                    if not lk: b.inputs['Base Color'].default_value = (*tint, 1); continue
                    src = lk[0].from_socket; bw = m.node_tree.nodes.new('ShaderNodeRGBToBW'); m.node_tree.links.new(src, bw.inputs[0])
                    k = m.node_tree.nodes.new('ShaderNodeVectorMath'); k.operation = 'SCALE'; k.inputs[0].default_value = [c * 2.2 for c in tint]; m.node_tree.links.new(bw.outputs[0], k.inputs['Scale'])
                    mx = m.node_tree.nodes.new('ShaderNodeMixRGB'); mx.inputs[0].default_value = tint_mix; m.node_tree.links.new(src, mx.inputs[1]); m.node_tree.links.new(k.outputs[0], mx.inputs[2]); m.node_tree.links.new(mx.outputs[0], b.inputs['Base Color'])
    KITS[aid] = (datas, max(hi[i] - lo[i] for i in range(3))); return KITS[aid]      # sized by the longest side
def put(aid, loc, h, rz=0.0, tint=None, tint_mix=1.0, squash=1.0):
    datas, h0 = kit(aid, tint, tint_mix); e = bpy.data.objects.new(aid, None); bpy.context.scene.collection.objects.link(e); k = h / h0
    for d in datas: o = bpy.data.objects.new(aid, d); bpy.context.scene.collection.objects.link(o); o.parent = e
    e.location = loc; e.scale = (k, k, k * squash); e.rotation_euler[2] = rz; return e
def scatter_kit(rnd, aid, n, xr, yr, hr, tint=None, tint_mix=1.0, sink=.12, clear=True):
    for k in range(n):
        x, y, h = rnd.uniform(*xr), rnd.uniform(*yr), rnd.uniform(*hr)
        if clear and (math.hypot(x, y) < 1.4 or (y < 2.4 and abs(x) < 3.4)): continue
        put(aid, (x, y, -h * sink), h, rnd.uniform(0, 6.28), tint, tint_mix, rnd.uniform(.8, 1.15))

# ---------------- shaders shared by the sets ----------------
def sh_frost(nt, tc, scale=3.2):
    vo = N(nt, 'ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = scale * .55; L(nt, tc.outputs['Object'], vo.inputs['Vector'])
    c = mixrgb(nt, maprange(nt, vo.outputs['Distance'], .012, .02), (.1, .62, 1.0), (.6, .82, 1.0))
    nz = N(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .3 * scale / 3.2; nz.inputs['Detail'].default_value = 1; L(nt, tc.outputs['Object'], nz.inputs['Vector'])
    c = mixrgb(nt, maprange(nt, nz.outputs['Fac'], .52, .53), c, (.86, .93, 1.0))                # snow patches over the cracked ice
    t = N(nt, 'ShaderNodeBsdfToon'); t.inputs['Size'].default_value = .62; t.inputs['Smooth'].default_value = .03; L(nt, c, t.inputs['Color']); return addsh(nt, t.outputs[0], emission(nt, c, .4))
def sh_lava(nt, tc, scale=3.2, em=2.0, width=.009):
    vo = N(nt, 'ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = scale * .5; L(nt, tc.outputs['Object'], vo.inputs['Vector'])
    crack = mth(nt, 'SUBTRACT', 1, maprange(nt, vo.outputs['Distance'], .03 if scale >= 1 else .05, .045 if scale >= 1 else .07))
    c = mixrgb(nt, crack, (.085, .032, .028), (1.0, .5, .04)); core = mth(nt, 'SUBTRACT', 1, maprange(nt, vo.outputs['Distance'], .0, .02))
    c = mixrgb(nt, core, c, (1.0, .85, .3))
    t = N(nt, 'ShaderNodeBsdfToon'); t.inputs['Size'].default_value = .62; t.inputs['Smooth'].default_value = .03; L(nt, c, t.inputs['Color'])
    return addsh(nt, t.outputs[0], emission(nt, c, mth(nt, 'ADD', .22, mth(nt, 'MULTIPLY', crack, 1.5))))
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
 'dusk': dict(h=(1.0, .52, .3), z=(.03, .03, .1), mid=((.05, (.98, .6, .4)), (.14, (.7, .36, .5)), (.3, (.28, .16, .4))), cloud=((1.0, .62, .5), (.22, .14, .34), (.62, .32, .52)), sun=(1, .78, .45), key=(1.0, .6, .32), kdir=(.2, -.96, -.18), ken=3.0, fill=(.55, .7, 1.0)),
 'magma': dict(h=(1.0, .34, .1), z=(.03, .015, .02), mid=((.05, (.95, .26, .1)), (.14, (.42, .1, .1)), (.3, (.14, .05, .07))), cloud=((.5, .16, .1), (.07, .03, .04), (.2, .07, .07)), sun=(1, .6, .3), key=(1.0, .45, .22), kdir=(.2, -.96, -.18), ken=3.0, fill=(.9, .5, .4)),
 'day': dict(h=(.78, .9, 1.0), z=(.08, .26, .72), mid=((.08, (.62, .82, 1.0)), (.3, (.24, .5, .92))), cloud=((1, 1, 1), (.9, .93, 1), (1, 1, 1)), sun=(1, .97, .85), key=(1.0, .93, .8), kdir=(.35, -.55, -.75), ken=2.2, fill=(.7, .82, 1.0)),
 'hall': dict(h=(.72, .8, .95), z=(.55, .62, .9), mid=((.3, (.66, .74, .95)),), cloud=((.7, .78, .95), (.6, .68, .92), (.66, .74, .95)), sun=(.9, .95, 1), key=(.95, .95, 1.0), kdir=(.25, -.5, -.8), ken=1.8, fill=(.7, .75, 1.0)),
}
SKYG = {'dusk': ((0, (1.0, .62, .3)), (.1, (1.0, .42, .55)), (.3, (.6, .3, .95)), (.7, (.2, .14, .7))),
        'magma': ((0, (1.0, .5, .08)), (.12, (.9, .14, .05)), (.4, (.42, .03, .05)), (.8, (.14, .01, .04))),
        'day': ((0, (.78, .95, 1.0)), (.2, (.3, .74, 1.0)), (.7, (.04, .42, .98))), 'hall': ((0, (.5, .56, .95)), (.7, (.28, .28, .72)))}
def world(kind):
    S = SKIES[kind]; w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; nt = nodes(w)
    tc = N(nt, 'ShaderNodeTexCoord'); sx = N(nt, 'ShaderNodeSeparateXYZ'); L(nt, tc.outputs['Generated'], sx.inputs[0])
    ramp = N(nt, 'ShaderNodeValToRGB'); L(nt, sx.outputs['Z'], ramp.inputs['Fac']); el = ramp.color_ramp.elements; G = SKYG[kind.replace('_i', '')]
    el[0].position, el[0].color = G[0][0], (*G[0][1], 1); el[1].position, el[1].color = G[-1][0], (*G[-1][1], 1)
    for pos, col in G[1:-1]: e = el.new(pos); e.color = (*col, 1)
    bg = N(nt, 'ShaderNodeBackground'); L(nt, ramp.outputs['Color'], bg.inputs['Color']); bg.inputs['Strength'].default_value = 1.0
    bl = N(nt, 'ShaderNodeBackground'); bl.inputs['Color'].default_value = (*[.5 + .5 * v for v in G[1][1]], 1); bl.inputs['Strength'].default_value = .45
    lp = N(nt, 'ShaderNodeLightPath'); out = N(nt, 'ShaderNodeOutputWorld')
    L(nt, mixsh(nt, mth(nt, 'MAXIMUM', lp.outputs['Is Camera Ray'], lp.outputs['Is Glossy Ray']), bl.outputs[0], bg.outputs[0]), out.inputs['Surface'])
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
    m = bpy.data.materials.new('ice'); nt = nodes(m); lw = N(nt, 'ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .4
    c = mixrgb(nt, maprange(nt, lw.outputs['Facing'], .35, .37), (.85, .97, 1.0), (.2, .72, 1.0))
    t = N(nt, 'ShaderNodeBsdfToon'); t.inputs['Size'].default_value = .6; t.inputs['Smooth'].default_value = .02; L(nt, c, t.inputs['Color']); finish(nt, addsh(nt, t.outputs[0], emission(nt, c, .7))); return m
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


# ---------------- set dressing: fill the world at every depth ----------------
def cone(loc, r, h, mat, verts=6, r2=0.0, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=h, location=loc, rotation=rot); o = bpy.context.object; o.data.materials.append(mat); return o
def far_peaks(rnd, mat, n, xr, yr, hr, top=None):
    for k in range(n):
        x, y, h = rnd.uniform(*xr), rnd.uniform(*yr), rnd.uniform(*hr); o = cone((x, y, h / 2 - 1), h * rnd.uniform(.35, .6), h, mat, rnd.choice((5, 6, 7)), h * .04, (0, 0, rnd.uniform(0, 6)))
        if top: bpy.ops.mesh.primitive_cylinder_add(vertices=7, radius=h * .06, depth=.5, location=(x, y, h - 1)); bpy.context.object.data.materials.append(top)
def scatter_rocks(rnd, mat, ink, n, xr, yr, sr, hull=True):
    for k in range(n):
        x, y, sz = rnd.uniform(*xr), rnd.uniform(*yr), rnd.uniform(*sr)
        if math.hypot(x, y) < 1.3 or (y < 2.2 and abs(x) < 3.2): continue      # keep the lens side and the actors clear
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=.5, location=(x, y, sz * .18)); o = bpy.context.object; o.scale = (sz * rnd.uniform(.8, 1.4), sz, sz * rnd.uniform(.5, .9)); o.rotation_euler[2] = rnd.uniform(0, 6); o.data.materials.append(mat)
        if hull and sz > .5: inkhull(o, ink, .03)
def dress_ice(rnd, ink, xr=(-14, 14), near=True):
    icem = ice_mat(); pale = tex_mat('farice', 'snow_field_aerial', (.6, .72, .95), 14, .5, .8, .25); snow = tex_mat('snowdrift', 'snow_02', (.82, .88, 1.0), 2, .4, .8, .15)
    far_peaks(rnd, pale, 16, (xr[0] * 6, xr[1] * 6), (45, 150), (14, 46))
    for (cx, cy, n, hm) in ((xr[0] * .45, 9, 7, 3.4), (xr[1] * .5, 12, 8, 4.2), (xr[0] * .75, 18, 9, 6), (xr[1] * .25, 21, 9, 6.5), (xr[0] * .2, 30, 10, 9)):
        spikes(rnd, icem, ink, (cx, cy), n, spread=2.4, hmax=hm, xclamp=xr)
    scatter_kit(rnd, 'boulder_01', 16, xr, (-2.5, 28), (.4, 2.2), (.72, .8, .96), .85); scatter_kit(rnd, 'moon_rock_01', 22, xr, (-2.5, 22), (.15, .7), (.8, .88, 1.0), .9); scatter_rocks(rnd, icem, ink, 10, xr, (1, 20), (.3, 1.0))
    for k in range(10):   # snow drifts
        x, y = rnd.uniform(*xr), rnd.uniform(3, 30); bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=6, radius=1, location=(x, y, -.1)); o = bpy.context.object; o.scale = (rnd.uniform(2, 5), rnd.uniform(1.5, 3), rnd.uniform(.3, .7)); o.data.materials.append(snow)
def dress_magma(rnd, ink, xr=(-14, 14)):
    rockm = lavarock_mat(); dark = tex_mat('farrock', 'rocky_terrain_02', (.12, .06, .06), 12, .8, .9, .1); hot = emit_mat('hot', (1.0, .4, .06), 6); pool = emit_mat('pool', (1.0, .3, .04), 1.2)
    far_peaks(rnd, dark, 12, (xr[0] * 6, xr[1] * 6), (45, 150), (14, 40), top=hot)
    for (cx, cy, n, hm) in ((xr[0] * .45, 9, 7, 3.2), (xr[1] * .5, 12, 8, 4), (xr[0] * .75, 18, 9, 5.5), (xr[1] * .25, 22, 9, 6), (xr[0] * .2, 30, 10, 8)):
        spikes(rnd, rockm, ink, (cx, cy), n, spread=2.4, hmax=hm, xclamp=xr)
    scatter_kit(rnd, 'namaqualand_boulder_02', 16, xr, (-2.5, 28), (.4, 2.2), (.09, .06, .06), .9); scatter_kit(rnd, 'moon_rock_01', 22, xr, (-2.5, 22), (.15, .7), (.1, .07, .07), .9)
    scatter_kit(rnd, 'dead_tree_trunk', 6, xr, (4, 24), (1.4, 2.6), (.06, .04, .04), .9, sink=.02)
    for k in range(14):   # lava pools and streams
        x, y = rnd.uniform(*xr), rnd.uniform(-1.5, 28)
        if math.hypot(x, y) < 1.6: continue
        bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=1, depth=.03, location=(x, y, .015)); o = bpy.context.object; o.scale = (rnd.uniform(.5, 2.2), rnd.uniform(.4, 1.3), 1); o.rotation_euler[2] = rnd.uniform(0, 3); o.data.materials.append(pool)
    for k in range(6):    # fire fountains far off
        x, y = rnd.uniform(xr[0] * 2, xr[1] * 2), rnd.uniform(26, 60); cone((x, y, 3), .7, 7, hot, 5)
def crowd(look, spots, cam, key_dir, nfr, ink):
    for k, (x, y) in enumerate(spots): card(dict(look=look, x=x, y=y, flip=bool(k % 2), moves=[]), cam, key_dir, nfr, ink)


def puffs(rnd, cam, n, box_, size, col, emit=.55, rise=0.0, nfr=1, ink=None, grow=None):
    """Chunky cartoon clouds / smoke: clusters of flattened spheres, toon-shaded, with an ink outline."""
    m = toon_mat('puff%d' % int(col[0] * 99 + col[2] * 7), col, emit); out = []
    for k in range(n):
        cx, cy, cz = (rnd.uniform(*box_[i]) for i in range(3)); sz = rnd.uniform(*size); e = bpy.data.objects.new('puff', None); bpy.context.scene.collection.objects.link(e); e.location = (cx, cy, cz)
        for j in range(rnd.randint(5, 8)):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=8, radius=sz * rnd.uniform(.35, .6), location=(rnd.uniform(-sz, sz) * .8, rnd.uniform(-sz, sz) * .3, rnd.uniform(-sz, sz) * .28)); o = bpy.context.object
            o.data.materials.append(m); o.parent = e; o.visible_shadow = False
            for p_ in o.data.polygons: p_.use_smooth = True
            if ink: inkhull(o, ink, sz * .03)
        if rise or grow is not None:
            f0 = 1 if grow is None else int(grow * FPS) + rnd.randint(0, 8)
            if grow is not None: e.scale = (.02, .02, .02); e.keyframe_insert('scale', frame=f0); e.scale = (1, 1, 1); e.keyframe_insert('scale', frame=f0 + 8)
            e.keyframe_insert('location', frame=1); e.location.z += rise; e.location.x += rise * .25; e.keyframe_insert('location', frame=max(2, nfr))
        out.append(e)
    return out

def flames(rnd, ink, n, xr, yr, hr):
    """Cut-out cartoon flames: an orange tongue with a yellow heart, flickering."""
    mo, my = emit_mat('flame_o', (1.0, .38, .03), 1.6), emit_mat('flame_y', (1.0, .86, .2), 1.8)
    for k in range(n):
        x, y, h = rnd.uniform(*xr), rnd.uniform(*yr), rnd.uniform(*hr)
        if math.hypot(x, y) < 1.6: continue
        for m_, k_, dy in ((mo, 1.0, 0), (my, .55, -.03)):
            o = cone((x, y + dy, h * k_ / 2), h * .26 * k_, h * k_, m_, 5); o.scale = (1, .25, 1); o.visible_shadow = False
            for f in range(1, 200, 5): o.scale = (1 + .12 * math.sin(f * .9 + k), .25, 1 + .16 * math.sin(f * 1.3 + k * 2)); o.keyframe_insert('scale', frame=f)

def win_mat(name, wallc, sx=1.7, sz=2.4):
    """Flat cartoon wall with a painted grid of small windows and a darker trim band per storey."""
    if name in _TM: return _TM[name]
    m = bpy.data.materials.new(name); nt = nodes(m); tc = N(nt, 'ShaderNodeTexCoord'); xyz = N(nt, 'ShaderNodeSeparateXYZ'); L(nt, tc.outputs['Object'], xyz.inputs[0])
    u = mth(nt, 'ADD', mth(nt, 'ADD', xyz.outputs['X'], xyz.outputs['Y']), 200.0)
    fx = mth(nt, 'FRACT', mth(nt, 'DIVIDE', u, sx)); fz = mth(nt, 'FRACT', mth(nt, 'DIVIDE', mth(nt, 'ADD', xyz.outputs['Z'], 200.0), sz))
    w = mth(nt, 'MULTIPLY', mth(nt, 'MULTIPLY', mth(nt, 'GREATER_THAN', fx, .3), mth(nt, 'LESS_THAN', fx, .7)), mth(nt, 'MULTIPLY', mth(nt, 'GREATER_THAN', fz, .28), mth(nt, 'LESS_THAN', fz, .74)))
    band = mth(nt, 'LESS_THAN', fz, .09); wc = vivid(wallc)
    c = mixrgb(nt, band, mixrgb(nt, w, wc, (.1, .1, .36)), tuple(v * .68 for v in wc))
    t = N(nt, 'ShaderNodeBsdfToon'); t.inputs['Size'].default_value = .62; t.inputs['Smooth'].default_value = .03; L(nt, c, t.inputs['Color']); finish(nt, addsh(nt, t.outputs[0], emission(nt, c, .34))); _TM[name] = m; return m
def hiproof(loc, w, d, h, mat, ink, top=.18):
    """A hip roof (castle style): a 4-sided frustum stretched to the footprint."""
    from mathutils import Matrix
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=.7071, radius2=.7071 * top, depth=1, location=loc); o = bpy.context.object
    o.data.transform(Matrix.Rotation(math.pi / 4, 4, 'Z')); o.data.transform(Matrix.Diagonal((w, d, h, 1))); o.data.materials.append(mat); inkhull(o, ink, .07); return o
SILC = (.012, .012, .045)
def sil_mat(look):
    """A card as a flat dark silhouette (the shadowy world leaders)."""
    m = bpy.data.materials.new('sil'); nt = nodes(m); t = N(nt, 'ShaderNodeTexImage'); t.image = img(os.path.join(CARD, look + '.png')); t.interpolation = 'Cubic'; t.extension = 'CLIP'
    tr = N(nt, 'ShaderNodeBsdfTransparent'); finish(nt, mixsh(nt, maprange(nt, t.outputs['Alpha'], .35, .65), tr.outputs[0], emission(nt, SILC, 1))); return m
# ---------------- sets ----------------
def ground(name, build_shader, size=400, z=0):
    m = bpy.data.materials.new(name); nt = nodes(m); tc = N(nt, 'ShaderNodeTexCoord'); finish(nt, build_shader(nt, tc)); return plane(name, (0, 0, z), size, size, m), m
def sea(z=-.4, col=(0, .6, 1.0), ticks=260, span=170):
    m = bpy.data.materials.new('sea'); nt = nodes(m); tc = N(nt, 'ShaderNodeTexCoord'); finish(nt, sh_cel(nt, tc, (.02, .45, .95), .45, .07, .03)); o = plane('sea', (0, 0, z), 4000, 4000, m)
    wm = emit_mat('wavetick', (1, 1, 1), 1.0); rr = random.Random(5)
    for k in range(ticks):   # little white wave marks
        x, y = rr.uniform(-span, span), rr.uniform(-span, span * 1.6); t = plane('tick', (x, y, z + .03), rr.uniform(.8, 2.2) * (1 + abs(y) / 60), .12 * (1 + abs(y) / 60), wm); t.visible_shadow = False
    return o

def set_ice(sh, rnd, cam, nfr, ink):
    ground('floor', lambda nt, tc: sh_frost(nt, tc))
    spikes(rnd, ice_mat(), ink, (.4, 4.2), 16, grow=0.0 if sh.get('cast') else None)
    dress_ice(rnd, ink)
    puffs(rnd, cam, 16, ((-13, 13), (4, 28), (.5, 1.2)), (.6, 1.3), (.92, .95, 1), .5, 0, nfr, ink)                     # snow-heaped trees and drifts
    puffs(rnd, cam, 9, ((-60, 60), (40, 120), (14, 46)), (6, 13), (1.0, .82, .9), .6, 1.5, nfr, ink)
    motes(rnd, (.8, .95, 1), 6, 90, ((-3, 3), (-1.5, 6), (0, 3.2)), (.4, 1.1), nfr)
def set_magma(sh, rnd, cam, nfr, ink):
    ground('floor', lambda nt, tc: sh_lava(nt, tc))
    spikes(rnd, lavarock_mat(), ink, (.4, 4.2), 14, grow=0.0 if sh.get('cast') else None)
    dress_magma(rnd, ink)
    puffs(rnd, cam, 8, ((-9, 9), (6, 26), (2.5, 9)), (1.2, 2.6), (.3, .16, .16), .35, 2.5, nfr, ink)
    flames(rnd, ink, 16, (-12, 12), (3, 24), (1.2, 3.6))
    puffs(rnd, cam, 8, ((-60, 60), (40, 120), (14, 46)), (6, 13), (1.0, .5, .3), .5, 1.5, nfr, ink)
    motes(rnd, (1.0, .38, .06), 14, 90, ((-3, 3), (-1.5, 6), (0, 3.2)), (1.4, 3.0), nfr)
def set_duel(sh, rnd, cam, nfr, ink):
    ground('floor', lambda nt, tc: mixsh(nt, split_fac(nt, tc), sh_frost(nt, tc), sh_lava(nt, tc)))
    spikes(rnd, ice_mat(), ink, (-3.2, 4.6), 12, spread=2.6, xclamp=(-9, -.9)); spikes(rnd, lavarock_mat(), ink, (3.2, 4.6), 12, spread=2.6, xclamp=(.9, 9))
    dress_ice(rnd, ink, (-14, -1.2)); dress_magma(rnd, ink, (1.2, 14))
    flames(rnd, ink, 10, (1.6, 12), (3, 22), (1.2, 3.4)); puffs(rnd, cam, 9, ((-13, -1.6), (4, 26), (.5, 1.2)), (.6, 1.3), (.92, .95, 1), .5, 0, nfr, ink)
    puffs(rnd, cam, 5, ((-60, -4), (40, 120), (14, 46)), (6, 13), (1.0, .82, .9), .6, 1.5, nfr, ink); puffs(rnd, cam, 5, ((4, 60), (40, 120), (14, 46)), (6, 13), (1.0, .5, .3), .5, 1.5, nfr, ink); puffs(rnd, cam, 6, ((1.5, 9), (5, 22), (2.5, 8)), (1.2, 2.4), (.3, .16, .16), .35, 2.5, nfr, ink)
    veils(rnd, cam, mist_mat((.8, .88, 1.0), .45), 4, ((-3.5, -.6), (-1.2, 2.5), (.2, .3)), (2.5, 4), 0, nfr)
    veils(rnd, cam, mist_mat((.42, .22, .2), .6), 4, ((.6, 3.5), (-1.2, 3), (.4, 1.8)), (2, 3.5), .7, nfr)
    motes(rnd, (.8, .95, 1), 6, 50, ((-3.5, -.2), (-1.5, 6), (0, 3.2)), (.4, 1.1), nfr); motes(rnd, (1.0, .38, .06), 14, 50, ((.2, 3.5), (-1.5, 6), (0, 3.2)), (1.4, 3.0), nfr)
def set_hq(sh, rnd, cam, nfr, ink):
    ground('floor', lambda nt, tc: sh_cel(nt, tc, (.6, .44, .3), .3, .1, .4))
    wallm = win_mat('keepwall', (.95, .74, .36)); wall = toon_mat('plainwall', vivid((.9, .68, .32)), .34); roof = toon_mat('roof', (.06, .3, .95), .4); gold = toon_mat('gold', (1.0, .78, .15), .4); dark = toon_mat('door', (.12, .08, .22), .2)
    Y = 24.0; z = 0.0
    for (w, d, h) in ((30, 12, 11), (21, 9.5, 8), (13, 7.5, 7)):                 # the keep: three stacked tiers, each under a blue hip roof
        t_ = box('tier', (0, Y, z + h / 2), (w, d, h), wallm); inkhull(t_, ink, .07); hiproof((0, Y, z + h + .9), w + 3.6, d + 3.6, 1.8, roof, ink, .72); z += h + 1.2
    hiproof((0, Y, z + 2.2), 10.5, 7, 4.4, roof, ink, .05); cone((0, Y, z + 5.4), .35, 2.4, gold, 8)                                     # pointed top roof with a gold finial
    box('plate', (0, Y - 4.82, 16.6), (7.5, .14, 3.2), roof); bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=1.15, depth=.1, location=(0, Y - 4.95, 16.6), rotation=(math.radians(90), 0, 0)); bpy.context.object.data.materials.append(toon_mat('emblem', (.97, .97, 1), .45))
    g = box('gate', (0, Y - 7.5, 4), (9, 3, 8), wall); inkhull(g, ink, .06); hiproof((0, Y - 7.5, 8.9), 11.5, 5.5, 1.8, roof, ink, .5)        # gate house with a tall arched door
    box('door', (0, Y - 9.03, 2.6), (3.6, .1, 5.2), dark); bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=1.8, depth=.1, location=(0, Y - 9.03, 5.2), rotation=(math.radians(90), 0, 0)); bpy.context.object.data.materials.append(dark)
    for s_ in (-1, 1):
        box('doortrim', (s_ * 2.05, Y - 9.06, 2.9), (.35, .12, 5.8), gold)
        wl = box('rampart', (s_ * 24.5, 15.6, 2.6), (31, 1.6, 5.2), wall); inkhull(wl, ink, .06)                                        # crenellated outer wall
        for k in range(10): box('merlon', (s_ * (10.5 + k * 3.1), 15.6, 5.75), (1.6, 1.6, 1.1), wall)
        bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=3.3, depth=18, location=(s_ * 19.5, 21, 9)); tw_ = bpy.context.object; tw_.data.materials.append(wallm); inkhull(tw_, ink, .07)   # round corner towers
        cn_ = cone((s_ * 19.5, 21, 20.6), 4.3, 5.2, roof, 14); inkhull(cn_, ink, .07); box('fpole', (s_ * 19.5, 21, 25.2), (.14, .14, 4.5), dark); box('tflag', (s_ * 19.5 + 1.3, 21, 26.4), (2.4, .06, 1.5), roof)
    for s in (-1, 1): p = box('post', (s * 5.5, 9, 2.2), (.5, .5, 4.4), wall); inkhull(p, ink, .03); box('cap', (s * 5.5, 9, 4.6), (.8, .8, .35), gold)
    blue, wood, iron, white = toon_mat('banner', (.16, .3, .66), .3), tex_mat('wood', 'brown_planks_03', (.5, .32, .16), 1.2), toon_mat('iron', (.12, .12, .16), .15), toon_mat('white', (.95, .95, .97), .3)
    for k in range(3): st = box('step', (0, 11.4 - k * .9, .25 * (3 - k) / 2), (17 + k * 1.6, 1, .25 * (3 - k)), wall); inkhull(st, ink, .03)      # wide steps up to the keep
    for x in (-11, -8, 8, 11):                                                                                   # banners on poles
        p = box('pole', (x, 10.5, 3.5), (.16, .16, 7), iron); b = box('ban', (x + .75, 10.5, 5.6), (1.3, .05, 2.6), blue); box('stripe', (x + .75, 10.46, 5.6), (1.3, .05, .35), white)
    for x, y in ((-6.5, 6.5), (6.5, 6.5), (-9.5, 8.2), (9.5, 8.2)): put('cannon_01', (x, y, 0), 2.3, math.radians(180) + (.25 if x < 0 else -.25))     # real cannons
    for x, y in ((-4.6, 7.6), (-5.4, 8.0), (4.8, 7.7), (5.6, 8.1), (3.6, 9.2), (-3.4, 9.4), (-7.8, 5.2), (7.9, 5.4)): put('wooden_crate_01', (x, y, 0), rnd.uniform(.7, 1.0), rnd.uniform(0, 1.5))
    for x, y in ((-4.0, 8.4), (4.2, 8.5), (-8.6, 6.0), (8.6, 6.1), (5.0, 9.0), (-2.6, 9.9)): put('barrel_03', (x, y, 0), 1.05, rnd.uniform(0, 3))
    for x in (-10.5, -3.6, 3.6, 10.5): put('street_lamp_01', (x, 9.6, 0), 4.6, 0)
    sea(-.6, (.04, .2, .45))
    for x, y, rz in ((-46, 60, .5), (48, 70, -.4)): put('dutch_ship_medium', (x, y, -1.2), 30, rz)
    puffs(rnd, cam, 9, ((-70, 70), (50, 130), (22, 50)), (7, 14), (1, 1, 1), .6, 1.5, nfr, ink)                                         # warships moored behind the fortress
    cs = [(x, y) for y in (4.2, 5.6, 7.0) for x in (-6.2, -4.7, -3.2, -1.7, 1.7, 3.2, 4.7, 6.2) if rnd.random() < .7]
    crowd('marine', [(x + rnd.uniform(-.25, .25), y) for x, y in cs], cam, KEYDIR[0], nfr, ink)                   # ranks of marines watching
def set_elders(sh, rnd, cam, nfr, ink):
    plane('floor', (0, 0, 0), 60, 60, tex_mat('hallfloor', 'marble_01', (.08, .08, .34), 3, .6, .16)); plane('carpet', (0, 1.5, .01), 4.5, 30, flat_mat('carpet', (.1, .42, .22), .9))
    wall = tex_mat('hallwall', 'marble_01', (.07, .06, .2), 4, .3, .4, .12); box('wall', (0, 8, 7), (44, .5, 14), wall)
    for s_ in (-1, 1): box('sidewall', (s_ * 16, 0, 7), (.5, 30, 14), wall)
    box('ceiling', (0, 0, 14), (44, 30, .4), wall)
    glass = emit_mat('glass', (.62, .88, 1.0), 2.6); gold = toon_mat('gold', (.55, .42, .12), .12)
    shm = bpy.data.materials.new('shaft'); nts = nodes(shm); trs = N(nts, 'ShaderNodeBsdfTransparent'); finish(nts, mixsh(nts, .13, trs.outputs[0], emission(nts, (.62, .88, 1.0), 1.2)))
    for k in range(-4, 5):
        x = k * 3.1; box('win', (x, 7.7, 4.5), (2.0, .08, 7.4), glass)
        bpy.ops.mesh.primitive_cylinder_add(radius=1.0, depth=.08, location=(x, 7.7, 8.2), rotation=(math.radians(90), 0, 0)); bpy.context.object.data.materials.append(glass)
        sf = box('shaft', (x + .6, 3.6, 3.9), (1.9, 9.5, .02), shm); sf.rotation_euler = (math.radians(48), 0, math.radians(-8)); sf.visible_shadow = False      # light pouring in
    for s in (-1, 1): p = box('pillar', (s * 5.2, 5.5, 5), (.7, .7, 10), gold); inkhull(p, ink, .03)
    red, green = toon_mat('drape', (.55, .1, .14), .3), toon_mat('throne', (.1, .45, .25), .25)
    for k in range(-4, 4): box('drape', (k * 3.1 + 1.55, 7.68, 6.2), (.7, .06, 7.5), red); box('tassel', (k * 3.1 + 1.55, 7.64, 2.3), (.9, .06, .25), gold)
    for x in (-8.5, -3, 3, 8.5):                                             # marble columns down the hall
        for y in (1.5, 4.5): bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=.4, depth=11, location=(x * 1.25, y, 5.5)); cl = bpy.context.object; cl.data.materials.append(wall); inkhull(cl, ink, .03); box('base', (x * 1.25, y, .2), (1.1, 1.1, .4), gold)
    for x in (-3.4, 0, 3.4):                                                 # real chandeliers, lit
        put('Chandelier_01', (x, 3.2, 7.6), 2.6); box('chain', (x, 3.2, 12), (.05, .05, 4), gold)
        lt = bpy.data.lights.new('chand', 'POINT'); lt.energy = 6; lt.color = (1, .86, .62); lt.shadow_soft_size = .5; lo = bpy.data.objects.new('chand', lt); bpy.context.scene.collection.objects.link(lo); lo.location = (x, 3.0, 7.2)
    for x in (-6.4, 6.4): box('plinth', (x, 6.4, .6), (.8, .8, 1.2), wall); put('marble_bust_01', (x, 6.4, 1.2), 1.1, math.radians(180))
    if len(sh.get('cast', [])) >= 5:                                         # an armchair throne behind each of the five
        for c in sh['cast']: put('ArmChair_01', (c['x'], c.get('y', 0) + .95, 0), 1.6, math.radians(180), (.01, .01, .03), 1.0)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, radius=.7, location=(-4.2, 3.2, 1.5)); gb = bpy.context.object; gb.data.materials.append(toon_mat('globe', (.2, .45, .8), .3)); inkhull(gb, ink, .03); box('stand', (-4.2, 3.2, .4), (.3, .3, .8), gold)
def set_sea(sh, rnd, cam, nfr, ink):
    sea(-.3, (.02, .32, .85))
    m = bpy.data.materials.new('road'); nt = nodes(m); tc = N(nt, 'ShaderNodeTexCoord'); finish(nt, sh_frost(nt, tc, 2.2))
    road = plane('road', (0, 0, 0), 2.6, 1, m); road.data.transform(__import__('mathutils').Matrix.Translation((0, .5, 0))); tc_ = None   # origin at the back edge, grows forward
    road.location = (0, -40, 0)
    for f, t in ((1, 0), (max(2, nfr), (nfr - 1) / FPS)): road.scale = (1, 40 + BIKE_Y0 + BIKE_V * t + 1.6, 1); road.keyframe_insert('scale', frame=f)
    im = toon_mat('isle', (.2, .3, .5), .5)
    bpy.ops.mesh.primitive_cone_add(vertices=7, radius1=40, radius2=4, depth=60, location=(25, 330, 28)); bpy.context.object.data.materials.append(im)
    bpy.ops.mesh.primitive_cone_add(vertices=9, radius1=90, radius2=40, depth=10, location=(25, 330, 4)); bpy.context.object.data.materials.append(im)
    puffs(rnd, cam, 10, ((-80, 80), (80, 220), (18, 50)), (8, 16), (1, 1, 1), .6, 1.5, nfr, ink)
    chunk = ice_mat(); foam = emit_mat('foam', (.9, .96, 1), .9); put('dutch_ship_medium', (-34, 120, -1), 26, .6)
    for k in range(90): plane('cap', (rnd.uniform(-40, 40), rnd.uniform(-6, 120), -.27), rnd.uniform(.6, 2.4), rnd.uniform(.08, .16), foam)          # whitecaps
    for k in range(7): x = rnd.choice((-1, 1)) * rnd.uniform(9, 45); y = rnd.uniform(25, 140); h_ = rnd.uniform(2, 7); cone((x, y, h_ * .4), h_ * .7, h_, chunk, 5, h_ * .1, (0, 0, rnd.uniform(0, 6)))   # icebergs
    for k in range(9):                                                             # gulls
        gx, gy, gz = rnd.uniform(-9, 9), rnd.uniform(14, 50), rnd.uniform(5, 13); me = bpy.data.meshes.new('gull'); me.from_pydata([(-.9, 0, .25), (0, 0, 0), (.9, 0, .25), (0, 0, .12)], [], [(0, 1, 3), (1, 2, 3)]); g = bpy.data.objects.new('gull', me); bpy.context.scene.collection.objects.link(g); g.data.materials.append(foam)
        g.location = (gx, gy, gz); g.keyframe_insert('location', frame=1); g.location = (gx + rnd.uniform(-3, 3), gy + 2, gz + .4); g.keyframe_insert('location', frame=max(2, nfr))
    for k in range(46): x = rnd.choice((-1, 1)) * rnd.uniform(1.5, 2.6); y = rnd.uniform(-4, 22); o = box('chunk', (x, y, -.12), (rnd.uniform(.3, .8), rnd.uniform(.3, .8), .3), chunk); o.rotation_euler = (rnd.uniform(-.2, .2), rnd.uniform(-.2, .2), rnd.uniform(0, 3))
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
    state = sh.get('state', 'split'); sea(-.4, (.02, .32, .85)); Rr = 40; GREEN = state in ('green', 'gas', 'sealed')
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
    gz = N(nt, 'ShaderNodeSeparateXYZ'); L(nt, tc.outputs['Object'], gz.inputs[0])
    green = mixsh(nt, maprange(nt, gz.outputs['Z'], 1.6, 1.7), sh_cel(nt, tc, (.95, .82, .5), .6), sh_cel(nt, tc, (.3, .85, .08), .55, .2, .12))
    finish(nt, mixsh(nt, val.outputs[0], green, both)); isl.data.materials.append(m)
    f_on, f_full = (int(.15 * FPS), int(1.3 * FPS)) if state == 'transform' else (1, 1)
    val.outputs[0].default_value = 0 if (GREEN or state == 'transform') else 1
    if state == 'transform':
        val.outputs[0].keyframe_insert('default_value', frame=f_on); val.outputs[0].default_value = 1; val.outputs[0].keyframe_insert('default_value', frame=f_full)
    def grow(o):
        if state != 'transform': return
        f0 = f_on + rnd.randint(0, f_full - f_on); s = o.scale.copy()
        o.scale = (s.x * .02, s.y * .02, s.z * .02); o.keyframe_insert('scale', frame=f0); o.scale = s * 1.12; o.keyframe_insert('scale', frame=f0 + 5); o.scale = s; o.keyframe_insert('scale', frame=f0 + 8)
    if not GREEN:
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
    rk_ = tex_mat('searock', 'rocky_terrain_02', (.34, .32, .4), 8, .8, .9, .08); foam = emit_mat('foam', (.9, .96, 1), .8)
    for k in range(22): a = rnd.uniform(-.9, 4.0); d = rnd.uniform(44, 70); hh = rnd.uniform(1.5, 6); cone((math.cos(a) * d, math.sin(a) * d, hh * .3), hh * .6, hh, rk_, 5, hh * .12, (0, 0, a))   # sea stacks
    bpy.ops.mesh.primitive_torus_add(major_radius=41.5, minor_radius=.8, major_segments=64, location=(0, 0, -.4)); fr_ = bpy.context.object; fr_.scale = (1, 1, .15); fr_.data.materials.append(foam)          # surf
    for k in range(70): plane('cap', (rnd.uniform(-130, 130), rnd.uniform(-130, 130), -.37), rnd.uniform(2, 6), rnd.uniform(.25, .5), foam)
    if not GREEN:
        pale = ice_mat(); pool = emit_mat('river', (1.0, .35, .05), 4)
        for k in range(8): a = rnd.uniform(1.9, 3.6); d = rnd.uniform(46, 75); hh = rnd.uniform(3, 9); cone((math.cos(a) * d, math.sin(a) * d, hh * .35), hh * .8, hh, pale, 5, hh * .15, (0, 0, a))  # icebergs off the frozen side
        for (x, y, r_, ln) in ((20, 6, .3, 22), (16, -12, -.5, 16), (28, -2, 1.2, 14), (10, 16, 1.9, 12)):    # lava rivers running to the sea
            rv_ = plane('river', (x + math.cos(r_) * ln / 2, y + math.sin(r_) * ln / 2, 3.1), ln, 1.4, pool); rv_.rotation_euler[2] = r_; grow(rv_)
        for k in range(18): a = rnd.uniform(-1.3, 1.3); d = rnd.uniform(6, 36); o_ = cone((math.cos(a) * d, math.sin(a) * d, 4), 1.2, 4.5, rockm, 5); grow(o_)                          # basalt spires
    else:
        puffs(rnd, cam, 60, ((-30, 30), (-30, 30), (5, 6.5)), (1.6, 2.8), (.22, .78, .06), .55, 0, nfr, ink)      # round puff trees
        domes = toon_mat('dome', (.97, .97, 1.0), .45); red = toon_mat('labred', (.95, .15, .1), .4)                 # the Government lab: white domes and a striped chimney
        for (dx_, dy_, r_) in ((4, 10, 4.2), (9, 7, 2.6), (0, 6.5, 2.2), (7.5, 12.5, 1.8)):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=10, radius=r_, location=(dx_, dy_, 3.6)); dm = bpy.context.object; dm.scale.z = .8; dm.data.materials.append(domes); inkhull(dm, ink, .12)
        for k_ in range(4): bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=.55, depth=1.6, location=(1.5, 12, 6.4 + k_ * 1.6)); bpy.context.object.data.materials.append(red if k_ % 2 else domes)
        if state in ('gas', 'sealed'):                                                                                  # the chemical weapon: purple gas swallowing the island
            gr_ = .25 if state == 'gas' else None
            puffs(rnd, cam, 34, ((-32, 32), (-30, 30), (5, 11)), (3.2, 6.5), (.72, .36, .98), .5, 2.5, nfr, ink, grow=gr_)
            for j in range(7): puffs(rnd, cam, 1, ((3, 5), (9, 11), (10 + j * 5.5, 11 + j * 5.5)), (4.5 + j * .9, 5.5 + j * .9), (.8, .45, 1.0), .55, 3, nfr, ink, grow=gr_)
        if state == 'sealed':                                                                                           # sealed off: a warning board on the shore
            ym = toon_mat('warn', (1.0, .82, .05), .5); bk = emit_mat('warnblack', (.02, .02, .02), 1)
            bd = box('board', (0, -47, 6.2), (20, .5, 6.4), ym); inkhull(bd, ink, .12)
            for s_ in (-1, 1): box('bpost', (s_ * 8.5, -47, 1.6), (.8, .8, 5), bk)
            for k_ in range(9): st_ = box('stripe', (-9 + k_ * 2.25, -47.28, 8.95), (1.0, .06, .7), bk); st_.rotation_euler[1] = .6
            bpy.ops.object.text_add(location=(0, -47.3, 4.6), rotation=(math.radians(90), 0, 0)); tx = bpy.context.object; tx.data.body = 'KEEP OUT'; tx.data.align_x = 'CENTER'; tx.data.size = 3.3; tx.data.extrude = .04; tx.data.materials.append(bk)
        hill = toon_mat('hill', (.3, .7, .12), .4); hut, rf = toon_mat('hut', (.9, .86, .74), .3), toon_mat('hutroof', (.7, .3, .2), .3)
        for k in range(9): a = rnd.uniform(0, 6.28); d = rnd.uniform(6, 28); bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=6, radius=1, location=(math.cos(a) * d, math.sin(a) * d, 2.6)); o_ = bpy.context.object; o_.scale = (rnd.uniform(4, 8), rnd.uniform(3, 6), rnd.uniform(1.5, 3.5)); o_.data.materials.append(hill)
        for k in range(60): a = rnd.uniform(0, 6.28); d = rnd.uniform(3, 35); x, y = math.cos(a) * d, math.sin(a) * d; cone((x, y, h(x, y) + 2.2), 1.5, 4.4, tree, 6)
        for k in range(9): x, y = -8 + (k % 3) * 3.2 + rnd.uniform(-.5, .5), -20 + (k // 3) * 3.2; box('hut', (x, y, h(x, y) + 1), (2, 2, 2), hut); cone((x, y, h(x, y) + 2.8), 1.9, 1.6, rf, 4, 0, (0, 0, .785))
    fx = ' '.join(sh.get('fx', []))
    if not GREEN:
        puffs(rnd, cam, 12, ((8, 34), (-20, 18), (14, 34)), (4, 8), (.55, .4, .38), .4, 6, nfr, ink, grow=.3 if state == 'transform' else None)
        puffs(rnd, cam, 34, ((-36, -4), (-30, 30), (4.5, 6)), (1.6, 3.0), (.92, .95, 1), .5, 0, nfr, ink, grow=.3 if state == 'transform' else None)
        for (sx_, sy_) in ((24, 10), (14, -14), (31, -4)):
            for j in range(6): puffs(rnd, cam, 1, ((sx_ + j * 1.5, sx_ + j * 1.5 + 1), (sy_, sy_ + 1), (16 + j * 6, 17 + j * 6)), (4 + j * .5, 5 + j * .5), (1.0, .78, .6), .7, 4, nfr, ink, grow=.3 if state == 'transform' else None)
    puffs(rnd, cam, 10, ((-140, 140), (60, 200), (20, 60)), (10, 22), (1.0, .9, .95), .6, 2, nfr, ink)
    if 'ship' in fx:
        e = put('dutch_ship_medium', (0, 0, 0), 11, math.radians(90))
        e.location = (-3, -84, .3); e.keyframe_insert('location', frame=1); e.location = (-2, -72, .3); e.keyframe_insert('location', frame=max(2, nfr))

def set_fists(sh, rnd, cam, nfr, ink):
    """The signature image (as in the creator's video): a giant ice fist smashing into a giant lava fist."""
    ground('floor', lambda nt, tc: mixsh(nt, split_fac(nt, tc), sh_frost(nt, tc), sh_lava(nt, tc)))
    dress_ice(rnd, ink, (-26, -5)); dress_magma(rnd, ink, (5, 26))
    puffs(rnd, cam, 7, ((-60, -6), (30, 110), (14, 46)), (6, 13), (1.0, .82, .9), .5, 1.5, nfr, ink); puffs(rnd, cam, 7, ((6, 60), (30, 110), (14, 46)), (6, 13), (1.0, .5, .3), .45, 1.5, nfr, ink)
    lm = bpy.data.materials.new('lavafist'); nt = nodes(lm); tc = N(nt, 'ShaderNodeTexCoord'); finish(nt, sh_lava(nt, tc, 1.4, 3.0))
    ti = .42; fi = int(ti * FPS) + 1; Z = 6.4
    def fist(side, mat):
        e = bpy.data.objects.new('fist', None); bpy.context.scene.collection.objects.link(e)
        parts = [((0, 0, 0), (2.4, 2.2, 2.9)), ((-3.2, 0, -.1), (4.0, 1.7, 2.0)), ((.95, -1.3, -.75), (1.9, .7, .85))] + [((1.75, 0, -1.08 + j * .72), (1.5, 2.3, .6)) for j in range(4)]   # palm, forearm, thumb, four knuckles
        for loc, size in parts:
            o = box('fpart', loc, size, mat); bv = o.modifiers.new('bev', 'BEVEL'); bv.width = .2; bv.segments = 3; inkhull(o, ink, .09); o.parent = e
        e.scale = (side, 1, 1)                      # the lava fist is the mirror image, punching the other way
        for f, x in ((1, -13), (fi - 3, -6.5), (fi, -1.95), (fi + 3, -2.7), (fi + 7, -2.15), (fi + 12, -2.3)): e.location = (x * side, 0, Z); e.keyframe_insert('location', frame=f)
        for f in range(fi, min(nfr, fi + 16) + 1): e.rotation_euler = (0, .05 * math.sin(f * 2.3) * max(0, 1 - (f - fi) / 16), .04 * math.sin(f * 3.1) * max(0, 1 - (f - fi) / 16)); e.keyframe_insert('rotation_euler', frame=f)
        return e
    fist(1, ice_mat()); fist(-1, lm)
    burst(cam, ti, True, (0, -2.2, Z), 3.2)
    rockm, icem = toon_mat('debris', (.1, .05, .05), .2), ice_mat()
    for k in range(26):                             # shards of ice and chunks of rock thrown out of the impact
        sd = -1 if k % 2 else 1; o = cone((0, 0, Z), rnd.uniform(.12, .3), rnd.uniform(.5, 1.3), icem if sd < 0 else rockm, 5); inkhull(o, ink, .03); o.rotation_euler = (rnd.uniform(0, 6), rnd.uniform(0, 6), 0)
        vx, vz, vy = sd * rnd.uniform(2, 9), rnd.uniform(1, 9), rnd.uniform(-3, 2)
        o.scale = (0, 0, 0); o.keyframe_insert('scale', frame=fi - 1); o.scale = (1, 1, 1); o.keyframe_insert('scale', frame=fi)
        for f in range(fi, nfr + 1, 2): u = (f - fi) / FPS; o.location = (vx * u, vy * u, Z + vz * u - 6 * u * u); o.keyframe_insert('location', frame=f); o.rotation_euler[0] += .5; o.keyframe_insert('rotation_euler', frame=f)
    bpy.ops.mesh.primitive_torus_add(major_radius=1, minor_radius=.07, location=(0, -1.6, Z), rotation=(math.radians(90), 0, 0)); rg = bpy.context.object; rg.data.materials.append(emit_mat('ring', (1, 1, .9), 2)); rg.visible_shadow = False
    for f, k_ in ((fi - 1, 0), (fi, 1.5), (fi + 6, 7), (fi + 9, 0)): rg.scale = (k_, k_, k_); rg.keyframe_insert('scale', frame=max(1, f))
SETS = dict(fists=(set_fists, 'dusk'), ice=(set_ice, 'dusk'), magma=(set_magma, 'magma'), duel=(set_duel, 'dusk'), hq=(set_hq, 'day'), elders=(set_elders, 'hall'), sea=(set_sea, 'day'), island=(set_island, 'dusk'))

# ---------------- cameras: (pos0, pos1, target0, target1, lens) ----------------
def mir(c): f = lambda p: (-p[0], p[1], p[2]); return (f(c[0]), f(c[1]), f(c[2]), f(c[3]), c[4])
CAMS = {
 'low_push': ((-.7, -4.3, 1.05), (-.25, -3.2, 1.15), (0, 0, 1.45), (0, 0, 1.5), 30),
 'push': ((.5, -4.5, 1.5), (.15, -3.35, 1.5), (0, 0, 1.4), (0, 0, 1.45), 30),
 'close_push': ((-.35, -3.0, 1.75), (-.1, -2.3, 1.8), (0, 0, 1.85), (0, 0, 1.9), 32),
 'face_push': ((.3, -2.5, 1.85), (.05, -1.75, 1.9), (0, 0, 1.95), (0, 0, 1.98), 34),
 'hero_low': ((.6, -3.6, .55), (.25, -2.9, .65), (0, 0, 1.55), (0, 0, 1.6), 28),
 'two_push': ((-.3, -3.5, 1.55), (.08, -2.85, 1.6), (0, 0, 1.5), (0, 0, 1.55), 28),
 'two_wide': ((.7, -5.5, 1.8), (.2, -4.6, 1.65), (0, 0, 1.4), (0, 0, 1.4), 28),
 'two_low': ((-.5, -4.2, .6), (0, -3.6, .7), (0, 0, 1.5), (0, 0, 1.5), 28),
 'wide_push': ((-.6, -6.6, 1.7), (0, -5.6, 1.6), (0, .3, 1.5), (0, .3, 1.5), 26),
 'pan_r': ((-.8, -4.4, 1.5), (.9, -4.2, 1.5), (0, 0, 1.4), (1.7, 0, 1.4), 30),
 'establish': ((-3.5, -7.5, 2.4), (-1.2, -5.6, 1.9), (0, 3.5, 1.6), (0, 3.5, 1.9), 26),
 'crane_island': ((0, -105, 60), (12, -86, 44), (0, 0, 2), (0, 0, 4), 35),
 'orbit_island_low': ((-62, -72, 16), (-34, -84, 21), (0, 0, 6), (0, 0, 6), 35),
 'pull_island': ((0, -62, 30), (0, -118, 68), (0, 0, 4), (0, 0, 2), 35),
 'ship_follow': ((-9, -112, 5), (-5, -98, 6.5), (0, 0, 9), (0, 0, 9), 35),
 'lake_push': ((0, -52, 38), (0, -28, 22), (0, -2, 3), (0, -2, 3), 35),
 'fists': ((1.5, -19, 3.6), (0, -14.5, 5.2), (0, 0, 6.4), (0, 0, 6.4), 30),
 'sign_push': ((-5, -84, 10), (-1.5, -72, 8.5), (0, -47, 6), (0, -47, 6.2), 35),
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
def card_mat(look, MAG):
    """Material for one painted card: colour + normal map, its power layer (frost / lava) revealed by a threshold, own glow."""
    m = bpy.data.materials.new('card'); nt = nodes(m)
    def tex(suffix, non=False, interp='Cubic'):
        t = N(nt, 'ShaderNodeTexImage'); t.image = img(os.path.join(CARD, look + suffix), non); t.interpolation = interp; t.extension = 'CLIP'; return t
    ci, ni, fi, gi, gw = tex('.png'), tex('_n.png', True), tex('_power.png'), tex('_grow.png', True, 'Linear'), tex('_glow.png', True)
    nm = N(nt, 'ShaderNodeNormalMap'); L(nt, ni.outputs['Color'], nm.inputs['Color'])
    hs = N(nt, 'ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = 1.12; L(nt, ci.outputs['Color'], hs.inputs['Color'])
    tv = N(nt, 'ShaderNodeValue')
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
    return m, tv
def card(c, cam, key_dir, nfr, ink):
    sc = bpy.context.scene; look = c['look']; base = look.split('_')[0]; meta = json.load(open(os.path.join(CARD, look + '.json')))
    u = 2.4 / 6.4 * c.get('s', 1); mpp = u / meta['R']; w, h, fx, fy = meta['w'] * mpp, meta['h'] * mpp, meta['feet_x'] * mpp, meta['feet_y'] * mpp
    FLIP = bool(c.get('flip'))
    if FLIP: fx = w - fx
    def mesh(name):
        me = bpy.data.meshes.new(name); me.from_pydata([(-fx, -(h - fy), 0), (w - fx, -(h - fy), 0), (w - fx, fy, 0), (-fx, fy, 0)], [], [(0, 1, 2, 3)])
        uv = me.uv_layers.new(); [setattr(uv.data[i], 'uv', q) for i, q in enumerate(((1, 0), (0, 0), (0, 1), (1, 1)) if FLIP else ((0, 0), (1, 0), (1, 1), (0, 1)))]; return me
    m, tv = card_mat(look, base == 'magmaAdm'); MAG = base == 'magmaAdm'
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


# ======================= the toon rig (docs/ref/rick-style-short/characters.md section 4) =======================
# One rig for every person: a body card and a head card on a camera-facing plane, arms and legs as 2-bone IK tubes,
# hand discs, feet, a held prop. Everything is posed per frame from acting channels, so nobody stands in one pose.
U = 2.4 / 6.4                                    # metres per head unit
def M2(x, y): return ((x - .09) * U, (5.15 - y) * U)          # painter units (y down, origin head) -> plane metres (y up, origin feet)
LIN = lambda c: tuple(((v / 255) ** 2.2) for v in c)
RIGS = {
 'iceAdm': dict(bx=.08, hw=.66, sleeve=LIN((98, 58, 162)), leg=LIN((240, 238, 246)), skin=LIN((152, 98, 66)), shoe=LIN((36, 30, 44)), prop='crystal'),
 'magmaAdm': dict(bx=.06, hw=.8, sleeve=LIN((142, 30, 36)), leg=LIN((142, 30, 36)), skin=LIN((200, 146, 104)), shoe=LIN((26, 22, 30)), prop='fist', wide=1.25),
 'fleetAdm': dict(bx=.06, hw=.78, sleeve=LIN((244, 242, 248)), leg=LIN((244, 242, 248)), skin=LIN((214, 158, 118)), shoe=LIN((30, 26, 36))),
 'marine': dict(bx=.06, hw=.66, sleeve=LIN((244, 242, 248)), leg=LIN((244, 242, 248)), skin=LIN((214, 160, 120)), shoe=LIN((30, 26, 36))),
 'elder_blond': dict(bx=.06, hw=.68, sleeve=LIN((78, 22, 34)), leg=LIN((78, 22, 34)), skin=LIN((222, 172, 126)), shoe=LIN((20, 18, 24))),
 'elder_robe': dict(bx=.06, hw=.68, sleeve=LIN((236, 230, 216)), leg=LIN((236, 230, 216)), skin=LIN((222, 180, 150)), shoe=LIN((20, 18, 24))),
 'elder_stache': dict(bx=.06, hw=.68, sleeve=LIN((26, 24, 34)), leg=LIN((26, 24, 34)), skin=LIN((214, 150, 120)), shoe=LIN((20, 18, 24))),
 'elder_tall': dict(bx=.06, hw=.68, sleeve=LIN((30, 34, 70)), leg=LIN((30, 34, 70)), skin=LIN((224, 180, 146)), shoe=LIN((20, 18, 24))),
 'elder_wig': dict(bx=.06, hw=.68, sleeve=LIN((22, 20, 28)), leg=LIN((22, 20, 28)), skin=LIN((210, 150, 120)), shoe=LIN((20, 18, 24))),
}
def sm(x): x = min(1, max(0, x)); return x * x * (3 - 2 * x)
def bump(tt, d): return math.sin(min(1, max(0, tt / d)) * math.pi) if 0 <= tt <= d else 0.0
def ik2(S, T, l1, l2, prefer):
    """2-bone IK in the plane. prefer(E) -> score; the higher-scoring elbow/knee side is used. Returns (joint, end)."""
    dx, dy = T[0] - S[0], T[1] - S[1]; d = math.hypot(dx, dy) or 1e-6; dmax = (l1 + l2) * .999
    if d > dmax: T = (S[0] + dx / d * dmax, S[1] + dy / d * dmax); dx, dy = T[0] - S[0], T[1] - S[1]; d = dmax
    d = max(d, abs(l1 - l2) + 1e-3); a = (l1 * l1 - l2 * l2 + d * d) / (2 * d); h = math.sqrt(max(0, l1 * l1 - a * a)); ux, uy = dx / d, dy / d
    c = [(S[0] + ux * a - uy * h * k, S[1] + uy * a + ux * h * k) for k in (1, -1)]
    return max(c, key=prefer), T
def limb_mat(col, ink):
    m = bpy.data.materials.new('limb'); nt = nodes(m); lw = N(nt, 'ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .5
    b = N(nt, 'ShaderNodeBsdfDiffuse'); b.inputs['Color'].default_value = (*col, 1)
    finish(nt, mixsh(nt, maprange(nt, lw.outputs['Facing'], .62, .7), addsh(nt, b.outputs[0], emission(nt, col, .4)), emission(nt, INKC, 1))); return m
def disc_obj(name, rx, ry, mat, inkm, parent, z):
    out = []
    for k, (m_, g) in enumerate(((inkm, 1.0), (mat, .8))):
        me = bpy.data.meshes.new(name); n = 20; me.from_pydata([(0, 0, 0)] + [(math.cos(i / n * 6.2832) * rx * g, math.sin(i / n * 6.2832) * ry * g, 0) for i in range(n)], [], [(0, i + 1, (i + 1) % n + 1) for i in range(n)])
        o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.data.materials.append(m_); o.parent = parent; o.location.z = z + k * .002; o.visible_shadow = False; out.append(o)
    return out
def quad_obj(name, look, mat, pivot, parent, z, mx=1):
    """A painted card as a quad on the plane, with its object origin at pivot (plane metres) so it can hinge there."""
    meta = json.load(open(os.path.join(CARD, look + '.json'))); mpp = U / meta['R']; w, h, fx, fy = meta['w'] * mpp, meta['h'] * mpp, meta['feet_x'] * mpp, meta['feet_y'] * mpp
    px, py = pivot; me = bpy.data.meshes.new(name); me.from_pydata([(-fx - .09 * U * 0 - px, -(h - fy) - py, 0), (w - fx - px, -(h - fy) - py, 0), (w - fx - px, fy - py, 0), (-fx - px, fy - py, 0)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(); [setattr(uv.data[i], 'uv', q) for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]
    if mx < 0:
        for v in me.vertices: v.co.x = -v.co.x
    o = bpy.data.objects.new(name, me); o.data.materials.append(mat); bpy.context.scene.collection.objects.link(o); o.parent = parent; o.location = (px * mx, py, z); o.visible_shadow = False; return o
def acting(R, acts, t, seed):
    """Acting channels at time t (seconds into the shot) from a list of acts [name, t0, args...]. Units: painter head units.
    Raw targets only: toon() runs them through springs, so every change overshoots a little and settles (fluid, never a snap-and-freeze)."""
    bx, hw = R['bx'], R['hw']; sx = {-1: bx - (hw - .1), 1: bx + (hw - .1)}; SD = R.get('side', False)   # SD: profile, facing +x
    c = dict(lean=1.7 * math.sin(t * 2.1 + seed) + .7 * math.sin(t * 5.3 + seed * 2), tilt=2.6 * math.sin(t * 2.6 + seed * 3) + 1.0 * math.sin(t * 6.1 + seed), hop=0.0, dx=0.0, squash=1 + .02 * math.sin(t * 3.3 + seed),
             hd=[0.0, .014 * math.sin(t * 8.9 + seed)], h={-1: [sx[-1] - .16 + .03 * math.sin(t * 2.3 + seed), 2.72 + .03 * math.sin(t * 3 + seed)], 1: [sx[1] + .16 + .03 * math.sin(t * 2.7 + seed), 2.72 + .03 * math.sin(t * 3.4 + seed)]},
             f={-1: [bx - R.get('fw', .32) + .02, 5.1], 1: [bx + R.get('fw', .32) + .02, 5.1]}, flip=1.0)
    if SD: c['h'] = {-1: [bx - .1, 2.7 + .03 * math.sin(t * 3 + seed)], 1: [bx + .16, 2.72 + .03 * math.sin(t * 3.4 + seed)]}; c['f'] = {-1: [bx - .3, 5.1], 1: [bx + .34, 5.1]}      # arms hang straight, a fighting stance
    def to(side, tgt, w):
        for i in (0, 1): c['h'][side][i] += (tgt[i] - c['h'][side][i]) * w
    for a in acts:
        k, t0 = a[0], a[1]; tt = t - t0; g = a[2:]
        def hold(rise=.2):   # eased in, optionally eased out at an "until" time given as the last number
            w = sm(tt / rise)
            if g and isinstance(g[-1], (int, float)) and k in ('pocket', 'fists', 'cross', 'salute', 'hips', 'cheer', 'shrug', 'talk', 'charge', 'wave', 'facepalm', 'laugh'): w *= 1 - sm((t - g[-1]) / .25)
            return w
        if k == 'pocket': w = hold(); to(-1, (bx - .05, 2.8) if SD else (sx[-1] + .14, 2.82), w); to(1, (bx + .2, 2.8) if SD else (sx[1] - .14, 2.82), w)
        elif k == 'raise': s_ = g[0]; w = sm(tt / .25) * (1 - sm((t - g[1]) / .3) if len(g) > 1 else 1); to(s_, (bx + .95, 1.05 + .06 * math.sin(t * 5)) if SD else (sx[s_] + s_ * .62, .98 + .06 * math.sin(t * 5)), w)
        elif k == 'point':
            s_ = g[0]; w = sm(tt / .16) * (1 - sm((t - g[1]) / .3) if len(g) > 1 else 1); jab = .12 * math.sin(max(0, tt) * 13) * math.exp(-max(0, tt) * 2.2)      # the finger jabs, then steadies
            to(s_, ((bx + 1.45 + jab, 1.35) if SD else (sx[s_] + s_ * (1.38 + jab), 1.3)), w); c['lean'] += (1 if SD else s_) * 7 * w; c['tilt'] -= 4 * w
        elif k == 'fists':
            w = hold(.18); c['squash'] -= .03 * w; bob = .07 * math.sin(t * 9)
            if SD: to(-1, (bx + .55, 1.95 + bob), w); to(1, (bx + .85, 1.6 - bob), w); c['lean'] += 5 * w; c['hop'] += .03 * abs(math.sin(t * 6)) * w      # guard up, bouncing on his toes
            else: to(-1, (bx - .62, 1.75 + bob), w); to(1, (bx + .62, 1.75 - bob), w)
        elif k == 'charge':      # powering up: fists low and wide, leaning back, the whole body shaking harder and harder
            w = hold(.2); u_ = min(1, max(0, tt) / 1.0); c['lean'] -= (6 if SD else 0) * w; c['squash'] -= .06 * w; c['dx'] += .035 * u_ * math.sin(tt * 70) * w; c['tilt'] -= 6 * w
            to(-1, ((bx + .3, 2.3) if SD else (sx[-1] - .45, 2.2)), w); to(1, ((bx + .65, 2.2) if SD else (sx[1] + .45, 2.2)), w)
        elif k == 'cross': w = hold(); to(-1, (bx + .3, 1.72), w); to(1, (bx - .26, 1.82), w)
        elif k == 'salute': w = hold(.18); to(1, (bx + .66, .28), w); c['squash'] += .03 * w; c['tilt'] -= 3 * w
        elif k == 'hips': w = hold(); to(-1, (sx[-1] - .02, 2.3), w); to(1, (sx[1] + .02, 2.3), w)
        elif k == 'cheer': w = hold(.15); p_ = .16 * math.sin(tt * 13); to(-1, (sx[-1] - .35, .35 + p_), w); to(1, (sx[1] + .35, .35 - p_), w); c['hop'] += .1 * abs(math.sin(tt * 6.5)) * w
        elif k == 'shrug': w = hold(.18); to(-1, (sx[-1] - .6, 1.75), w); to(1, (sx[1] + .6, 1.75), w); c['tilt'] += 7 * w; c['squash'] += .03 * w
        elif k == 'wave': w = hold(.18); s_ = g[0] if g and g[0] in (-1, 1) else 1; to(s_, (sx[s_] + s_ * (.6 + .22 * math.sin(tt * 12)), .55), w); c['tilt'] += s_ * 5 * w
        elif k == 'facepalm': w = hold(.2); to(1, (bx + .22, .22), w); c['tilt'] += 10 * w; c['lean'] += 4 * w
        elif k == 'talk':        # explaining: the hands take turns gesturing
            w = hold(.2); p_ = math.sin(tt * 5.5)
            to(1, ((bx + .9, 1.75 - .25 * max(0, p_)) if SD else (sx[1] + .45, 1.9 - .35 * max(0, p_))), w); to(-1, ((bx + .6, 2.1 - .25 * max(0, -p_)) if SD else (sx[-1] - .45, 1.9 - .35 * max(0, -p_))), w * .8); c['tilt'] += 4 * p_ * w
        elif k == 'laugh': w = hold(.15); c['squash'] += .05 * math.sin(tt * 26) * w; c['tilt'] -= 8 * w; c['hop'] += .03 * abs(math.sin(tt * 13)) * w
        elif k in ('punch', 'uppercut'):   # side, dir: wind up, throw, follow through, recover
            s_, d_ = g[0], g[1]
            if 0 <= tt < 1.0:
                ant = sm(tt / .16) * (1 - sm((tt - .16) / .07)); thr = sm((tt - .16) / .07) * (1 - sm((tt - .45) / .45))
                if k == 'punch': to(s_, (sx[s_] - d_ * .55, 1.7), ant); to(s_, (sx[s_] + d_ * 1.62, 1.42), thr)
                else: to(s_, (sx[s_] + d_ * .2, 2.6), ant); to(s_, (sx[s_] + d_ * 1.0, .55), thr); c['hop'] += .22 * thr
                to(-s_, ((bx + .35, 1.85) if SD else (sx[-s_] + .0, 1.9)), max(ant, thr) * .8)                         # the other fist pulls in to guard
                c['lean'] += -d_ * 10 * ant + d_ * 17 * thr; c['dx'] += d_ * (.34 * thr - .1 * ant); c['squash'] += -.08 * ant + .06 * thr; c['tilt'] += -d_ * 6 * ant + d_ * 8 * thr
                c['f'][d_][0] += d_ * .34 * thr; c['f'][d_][1] -= .1 * bump(tt - .14, .14)                             # a step into the punch
        elif k == 'kick':    # dir: the front leg snaps out
            d_ = g[0]
            if 0 <= tt < .9:
                ant = sm(tt / .14) * (1 - sm((tt - .14) / .07)); thr = sm((tt - .14) / .07) * (1 - sm((tt - .4) / .4))
                c['f'][d_][0] += d_ * (-.25 * ant + 1.25 * thr); c['f'][d_][1] -= .5 * ant + 1.25 * thr; c['lean'] += d_ * 4 * ant - d_ * 13 * thr; c['squash'] -= .05 * ant; to(-1, (bx - .5, 1.6), thr); to(1, (bx + .5, 1.7), thr)
        elif k == 'recoil':  # dir of the knock-back: head snaps, arms fly, a stagger step, then recover
            d_ = g[0]; w = bump(tt, .55); w2 = bump(tt, .22)
            c['lean'] += d_ * 16 * w; c['dx'] += d_ * .4 * w; c['squash'] -= .09 * w2; c['tilt'] += d_ * 14 * w2 + d_ * 5 * w; c['hop'] += .08 * w2
            to(-1, (bx + .1 + d_ * .5, 1.15) if SD else (bx - .8, 1.3), w); to(1, (bx + .4 + d_ * .5, .95) if SD else (bx + .8, 1.2), w); c['f'][d_][0] += d_ * .3 * w
        elif k == 'walk':    # dir, speed (m/s), optional stop time
            d_, v_ = g[0], g[1]; te = g[2] if len(g) > 2 else 1e9
            if tt > 0:
                on = 1 - sm((t - te) / .25); ph = tt * 11.5
                for s_ in (-1, 1): q = math.sin(ph + (0 if s_ < 0 else math.pi)); c['f'][s_][0] += d_ * .4 * q * on; c['f'][s_][1] -= .24 * max(0, math.cos(ph + (0 if s_ < 0 else math.pi))) * on; c['h'][s_][0] -= d_ * .38 * q * on
                c['hop'] += .06 * abs(math.sin(ph)) * on; c['lean'] += d_ * 5 * on; c['tilt'] += 2 * math.sin(ph) * on; c['dx'] += d_ * v_ * (min(t, te) - t0)
        elif k == 'shake':   # handshake toward dir
            d_ = g[0]; w = sm(tt / .22); to(d_, (sx[d_] + d_ * .7, 1.95 + .15 * math.sin(max(0, tt - .22) * 15)), w); c['lean'] += d_ * 5 * w; c['squash'] += .02 * math.sin(max(0, tt - .22) * 15) * w
        elif k == 'nod': c['tilt'] += 10 * math.sin(tt * 10) * bump(tt, g[0] if g else .6)
        elif k == 'headshake': c['hd'][0] += .09 * math.sin(tt * 13) * bump(tt, g[0] if g else .7)
        elif k == 'snore': c['squash'] += .04 * math.sin(tt * 2.6); c['tilt'] += 7 + 4 * math.sin(tt * 2.6); c['hd'][1] += .035 * math.sin(tt * 2.6)
        elif k == 'shiver' and 0 <= tt < (g[0] if g else 1): c['dx'] += .03 * math.sin(tt * 62)
        elif k == 'hop' and 0 <= tt < .34: p_ = math.sin(tt / .34 * math.pi); c['hop'] += .32 * p_; c['squash'] += .08 * p_ - .08 * bump(tt, .08)
        elif k == 'drop':
            if tt < 0: c['hop'] += 7
            elif tt < .18: c['hop'] += 7 * (1 - tt / .18)
            elif tt < .5: c['squash'] -= .2 * math.sin((tt - .18) / .32 * math.pi) * math.exp(-(tt - .18) * 3)
        elif k == 'enter' and tt < .4: c['dx'] += g[0] * 7 * (1 - max(0, tt / .4)) ** 3
        elif k == 'exit' and tt > 0: c['dx'] += g[0] * 8 * min(1.5, tt / .7) ** 2
        elif k == 'turn' and tt > 0: c['flip'] = max(.08, abs(1 - 2 * min(1, tt / .17)))
    return c
def setlimb(sp, a, j, b, f):
    """Two straight bones with a small rounded corner at the joint (a quadratic fillet), keyed on frame f."""
    r = .22; p0 = (j[0] + (a[0] - j[0]) * r, j[1] + (a[1] - j[1]) * r); p1 = (j[0] + (b[0] - j[0]) * r, j[1] + (b[1] - j[1]) * r); pts = [a]
    for k in range(5): t = k / 4; pts.append(((1 - t) ** 2 * p0[0] + 2 * t * (1 - t) * j[0] + t * t * p1[0], (1 - t) ** 2 * p0[1] + 2 * t * (1 - t) * j[1] + t * t * p1[1]))
    pts.append(b)
    for pt, q in zip(sp.points, pts): pt.co = (q[0], q[1], 0, 1); pt.keyframe_insert('co', frame=f)

# ---------------- the face rig: eyes, lids, pupils, brows and mouth are separate parts, so expressions change with the action
# channels: eo eye openness, sl lid slant (deg, + = angry), by brow raise, ba brow angle (deg, + = angry), ms mouth curve (+ smile / - frown),
#           mo mouth open, mt gritted teeth, pw pupil size
FACES = {
 'neutral': dict(eo=.85, sl=0, by=0, ba=0, ms=0, mo=0, mt=0, pw=1), 'bored': dict(eo=.48, sl=0, by=-.03, ba=2, ms=-.15, mo=0, mt=0, pw=1),
 'alert': dict(eo=1.05, sl=0, by=.08, ba=-3, ms=0, mo=0, mt=0, pw=1), 'kind': dict(eo=.8, sl=0, by=.04, ba=-7, ms=.6, mo=0, mt=0, pw=1),
 'happy': dict(eo=.9, sl=0, by=.07, ba=-6, ms=.95, mo=.4, mt=0, pw=1), 'angry': dict(eo=.66, sl=14, by=-.07, ba=23, ms=-.65, mo=0, mt=0, pw=1),
 'rage': dict(eo=.8, sl=17, by=-.08, ba=28, ms=0, mo=0, mt=1, pw=.85), 'shout': dict(eo=.95, sl=10, by=-.04, ba=20, ms=0, mo=1.0, mt=0, pw=.85),
 'shock': dict(eo=1.32, sl=0, by=.17, ba=-10, ms=0, mo=.75, mt=0, pw=.55), 'pain': dict(eo=.1, sl=9, by=-.06, ba=25, ms=0, mo=0, mt=1, pw=1),
 'smug': dict(eo=.56, sl=0, by=.05, ba=-5, ms=.7, mo=0, mt=0, pw=1), 'sleep': dict(eo=.05, sl=0, by=0, ba=-5, ms=0, mo=.42, mt=0, pw=1),
 'sad': dict(eo=.7, sl=-8, by=.02, ba=-17, ms=-.7, mo=0, mt=0, pw=1),
}
DEFFACE = {'iceAdm': 'bored', 'iceAdm_nap': 'sleep', 'magmaAdm': 'angry', 'fleetAdm': 'kind', 'marine': 'alert'}
def face_at(acts, t, default, seed):
    """Expression at time t. Acts set faces by themselves (a punch is rage -> shout, a hit is pain); ['face', t, name] sets one by hand.
    Faces swap in 2 frames (the creator's rule: no slow melts)."""
    ev = [(-9.0, default, True)]
    for a in acts:
        k, t0 = a[0], a[1]
        if k == 'face': ev.append((t0, a[2], True))
        elif k in ('punch', 'kick', 'uppercut'): ev += [(t0, 'rage', False), (t0 + .16, 'shout', False), (t0 + .62, None, False)]
        elif k == 'recoil': ev += [(t0, 'pain', False), (t0 + .55, None, False)]
        elif k == 'point': ev += [(t0, 'shout', False), (t0 + .55, None, False)]
        elif k == 'hop': ev += [(t0, 'shock', False), (t0 + .45, None, False)]
        elif k == 'drop': ev += [(t0 + .12, 'shock', False), (t0 + .75, None, False)]
        elif k == 'salute': ev += [(t0, 'alert', False), (t0 + .9, None, False)]
        elif k in ('shake', 'cheer', 'laugh', 'wave'): ev.append((t0, 'happy', True))
        elif k == 'charge': ev.append((t0, 'rage', True))
        elif k == 'fists': ev.append((t0, 'angry', True))
        elif k == 'snore': ev.append((t0, 'sleep', True))
        elif k in ('facepalm', 'headshake'): ev.append((t0, 'sad', k == 'facepalm'))
        elif k == 'shrug': ev += [(t0, 'smug', False), (t0 + .9, None, False)]
    ev.sort(key=lambda e: e[0]); base = default; names = []
    for tm, nm, keep in ev:
        if nm is None: nm = base
        elif keep: base = nm
        names.append((tm, nm))
    i = max(k for k, (tm, _) in enumerate(names) if tm <= t) if any(tm <= t for tm, _ in names) else 0
    cur = FACES[names[i][1]]; prev = FACES[names[i - 1][1]] if i > 0 else cur; w = sm((t - names[i][0]) / .085)
    fc = {k: prev[k] + (cur[k] - prev[k]) * w for k in cur}; fc['lx'] = fc['ly'] = 0.0
    ph = (t * .37 + seed * .29) % 1.0                                   # a blink every ~2.7 s
    if ph < .045 and fc['eo'] > .3: fc['eo'] *= 1 - .95 * math.sin(ph / .045 * math.pi)
    for a in acts:
        k, tt = a[0], t - a[1]
        if tt < 0: continue
        if k == 'talk' and not (len(a) > 2 and t > a[-1]): fc['mo'] = max(fc['mo'], .15 + .55 * abs(math.sin(tt * 12))); fc['mt'] = 0
        elif k == 'laugh': fc['mo'] = .55 + .3 * math.sin(tt * 26); fc['eo'] = .12
        elif k == 'snore': fc['mo'] = .3 + .18 * math.sin(tt * 2.6)
        elif k == 'look': fc['lx'], fc['ly'] = a[2], a[3]
    return fc
def rect_obj(name, w, h, mat, parent, z):
    me = bpy.data.meshes.new(name); me.from_pydata([(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)], [], [(0, 1, 2, 3)])
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.data.materials.append(mat); o.parent = parent; o.location.z = z; o.visible_shadow = False; return o
def toon(cdef, cam, key_dir, nfr, ink, seed):
    sc = bpy.context.scene; look = cdef['look']; R = RIGS[look.replace('_nap', '')]; MAG = look == 'magmaAdm'; s_ = cdef.get('s', 1)
    head_look = 'iceAdm_naprig_head' if look == 'iceAdm_nap' else look + '_rig_head'; body_look = look.replace('_nap', '') + '_rig'; face = cdef.get('face', 0)
    if face: body_look = look + '_siderig'; head_look = body_look + '_head'; R = dict(R, hw=.36, fw=.13, side=True)      # side profile: narrow body, limbs from the middle; acts are authored facing right
    pl = bpy.data.objects.new('toon_' + look, None); sc.collection.objects.link(pl); pl.constraints.new('COPY_ROTATION').target = cam
    bm_, tv = card_mat(body_look, MAG); hm_, _ = card_mat(head_look, False); SIL = bool(cdef.get('sil'))
    if SIL: bm_ = sil_mat(body_look); hm_ = sil_mat(head_look)
    hip = M2(R['bx'], 2.96); neck = M2(0, 1.02); bx, hw = R['bx'], R['hw']
    mx = -1 if face < 0 else 1; XM = lambda q: (q[0] * mx, q[1])
    body = quad_obj('body', body_look, bm_, hip, pl, 0, mx); head = quad_obj('head', head_look, hm_, neck, pl, .015, mx)
    tw = quad_obj('twin', body_look, bm_, (0, 0), None, 0); tw.visible_shadow = True; tw.rotation_euler = (math.radians(90), 0, -math.atan2(-key_dir.x, -key_dir.y))
    for k in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_volume_scatter'): setattr(tw, k, False)
    sleeve, legm, skin, shoe = limb_mat(R['sleeve'], ink), limb_mat(R['leg'], ink), emit_mat('skin', R['skin'], .9), emit_mat('shoe', R['shoe'], .8); inkm = emit_mat('inkflat', INKC[:3], 1)
    if SIL: sleeve = legm = skin = shoe = emit_mat('silflat', SILC, 1)
    wide = R.get('wide', 1.0)
    def curve(name, mat, r, z, parent=None, n=7):
        cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 4; cu.use_fill_caps = True; sp = cu.splines.new('POLY'); sp.points.add(n - 1)
        o = bpy.data.objects.new(name, cu); sc.collection.objects.link(o); o.data.materials.append(mat); o.parent = parent or pl; o.location.z = z; o.visible_shadow = False; return o, sp
    arms = {sd: curve('arm', sleeve, .16 * U * wide, (-.02 if (face and sd < 0) else .03)) for sd in (-1, 1)}; legs = {sd: curve('leg', legm, .185 * U * wide, .012) for sd in (-1, 1)}
    hands = {sd: disc_obj('hand', .2 * U, .19 * U, skin, inkm, pl, .05) for sd in (-1, 1)}; feet = {sd: disc_obj('foot', .34 * U, .14 * U, shoe, inkm, pl, .02) for sd in (-1, 1)}
    props = {}; su = .72 * U
    def HP(hx, hy): q = M2(hx * .72, hy * .72 + .3); return ((q[0] - neck[0]) * mx, q[1] - neck[1])      # head art units -> the head object's own space
    FR = None
    if SIL:   # two pale eyes glowing out of the dark
        eg = emit_mat('sileye', (.85, .95, 1.0), 2.2)
        for ex_ in (-.27, .27):
            for o_ in disc_obj('eye', .075 * U, .035 * U, eg, eg, head, .004): o_.location.x, o_.location.y = HP(ex_, -.02)
    else:     # the acting face
        white, mdark = emit_mat('eyewhite', (.97, .95, .9), .95), emit_mat('mouthdark', (.32, .04, .07), .9); EY = .03 if look == 'fleetAdm' else -.02
        eyes = [] if look == 'iceAdm_nap' else ([(.5, -.04, -1)] if face else [(-.27, EY, -1), (.27, EY, 1)])       # (x, y, which end of the lid is the inner one)
        FR = dict(eyes=[], mouth=(.67, .5, .3) if face else (0, .49, .4))
        for (ex_, ey_, e_) in eyes:
            dsc = disc_obj('eye', .24 * su, .21 * su, white, inkm, head, .006); pu = disc_obj('pupil', .1 * su, .1 * su, inkm, inkm, head, .01)
            lid = rect_obj('lid', .52 * su, .095 * su, inkm, head, .012); br = rect_obj('brow', .54 * su, .12 * su, inkm, head, .013)
            FR['eyes'].append(dict(c=HP(ex_, ey_), e=e_, dsc=dsc, pu=pu, lid=lid, br=br, by=HP(ex_, ey_ - .37)[1]))
        mxp, myp, mw = FR['mouth']; FR['mc'] = HP(mxp, myp); FR['mw'] = mw * su
        FR['line'] = curve('mouth', inkm, .03 * su, .008, head, 5); FR['open'] = disc_obj('mopen', .19 * su, .17 * su, mdark, inkm, head, .008)
        tg = bpy.data.objects.new('teeth', None); sc.collection.objects.link(tg); tg.parent = head; tg.location = (*FR['mc'], .009); FR['teeth'] = tg
        rect_obj('tb', mw * su * 1.2, .22 * su, inkm, tg, 0); rect_obj('tw', mw * su * 1.06, .14 * su, white, tg, .001)
        for k_ in (-1, 0, 1): rect_obj('tl', .018 * su, .14 * su, inkm, tg, .002).location.x = k_ * mw * su * .27
    pw = cdef.get('power'); prop_sides = ((-1, 1) if MAG else (-1,)) if (pw and R.get('prop')) else ()
    for sd in prop_sides:
        pm_, _ = card_mat(body_look + '_prop', MAG); anchor = M2(0, 0) if MAG else M2(-1.18, 1.0); props[sd] = quad_obj('prop', body_look + '_prop', pm_, anchor, pl, .06, mx)
    tmax = .36 if MAG else .48; tv.outputs[0].default_value = -1; acts = cdef.get('acts', []); x0, y0 = cdef.get('x', 0), cdef.get('y', 0)
    A1, A2, L1, L2 = .8 * U, .74 * U, 1.12 * U, 1.06 * U; dface = cdef.get('mood') or DEFFACE.get(look, 'neutral')
    SP = None                                           # spring state: every channel chases its target, overshoots a little and settles
    def spring(key, target, k=.42, d=.52):
        x, v = SP.get(key, (target, 0.0)); v = v * d + (target - x) * k; x += v; SP[key] = (x, v); return x
    for f in range(-11, nfr + 1):                       # 12 frames of pre-roll so the springs are already alive on frame 1
        t = (f - 1) / FPS; c = acting(R, acts, t, seed)
        if SP is None: SP = {}
        for sd in (-1, 1):
            c['h'][sd] = [spring(('hx', sd), c['h'][sd][0]), spring(('hy', sd), c['h'][sd][1])]
            c['f'][sd] = [spring(('fx', sd), c['f'][sd][0], .55, .4), spring(('fy', sd), c['f'][sd][1], .55, .4)]
        lean0 = SP.get('lean', (c['lean'], 0))[0]; c['lean'] = spring('lean', c['lean'], .34, .56); lv = c['lean'] - lean0
        c['tilt'] = spring('tilt', c['tilt'] + max(-10, min(10, lv * 2.4)), .36, .58)                 # the head lags behind the body, then catches up
        c['squash'] = spring('sq', c['squash'], .5, .45)
        if f < 1: continue
        if pw: q = min(1, max(0, (t - pw[0]) / pw[1])); tv.outputs[0].default_value = -.02 + tmax * (1 - (1 - q) ** 2); tv.outputs[0].keyframe_insert('default_value', frame=f)
        sq = c['squash']; pl.location = (x0 + c['dx'] * (face or 1), y0, .01 + c['hop']); pl.scale = (s_ * c['flip'] / math.sqrt(sq), s_ * sq, s_); pl.keyframe_insert('location', frame=f); pl.keyframe_insert('scale', frame=f)
        tw.location = (x0 + c['dx'] * (face or 1), y0, .01 + c['hop']); tw.scale = (s_, s_, s_); tw.keyframe_insert('location', frame=f)
        th = -math.radians(c['lean']); ct, st = math.cos(th), math.sin(th)
        def lean_pt(p):  dx_, dy_ = p[0] - hip[0], p[1] - hip[1]; return (hip[0] + dx_ * ct - dy_ * st, hip[1] + dx_ * st + dy_ * ct)
        body.rotation_euler[2] = th * mx; body.keyframe_insert('rotation_euler', frame=f)
        nk = lean_pt(neck); head.location = ((nk[0] + c['hd'][0] * U) * mx, nk[1] + c['hd'][1] * U, .015); head.rotation_euler[2] = (th * .6 - math.radians(c['tilt'])) * mx; head.keyframe_insert('location', frame=f); head.keyframe_insert('rotation_euler', frame=f)
        for sd in (-1, 1):
            S = lean_pt(M2(bx + sd * (hw - .1), 1.22)); T = M2(*c['h'][sd]); T = (T[0] + (nk[0] - neck[0]) * .5, T[1])
            E, T = ik2(S, T, A1, A2, lambda e, sd=sd: -e[1] * 1.0 + sd * e[0] * .6)            # elbow hangs down and out
            S, E, T = XM(S), XM(E), XM(T)
            setlimb(arms[sd][1], S, E, T, f)
            show_hand = sd not in props or not MAG
            for o in hands[sd]: o.location.x, o.location.y = T; o.scale = (1, 1, 1) if show_hand else (0, 0, 0); o.keyframe_insert('location', frame=f)
            if sd in props: po = props[sd]; po.location = (T[0], T[1] + (.04 if MAG else .02), .06 + (.01 if sd > 0 else 0)); po.keyframe_insert('location', frame=f)
            Hh = M2(bx + sd * (.06 if face else .28), 2.98); F = M2(*c['f'][sd])
            K, F = ik2(Hh, F, L1, L2, (lambda e: e[0]) if face else (lambda e, sd=sd: sd * e[0] * (1 if abs(F[0] - Hh[0]) < .25 * U else 0) + e[0] * (F[0] - Hh[0])))   # side-on: knees bend forward; front-on: outward
            Hh, K, F = XM(Hh), XM(K), XM(F)
            setlimb(legs[sd][1], Hh, K, F, f)
            for o in feet[sd]: o.location.x, o.location.y = F[0] + (mx * .16 * U if face else sd * .1 * U), F[1] + .03; o.keyframe_insert('location', frame=f)
        if FR:                                                                                  # pose the face
            fc = face_at(acts, t, dface, seed); op = max(.05, fc['eo'])
            for E_ in FR['eyes']:
                cx_, cy_ = E_['c']; e_ = E_['e'] * mx
                for o in E_['dsc']: o.location.x, o.location.y = cx_, cy_; o.scale = (1, op, 1); o.keyframe_insert('scale', frame=f)
                for o in E_['pu']: o.location.x, o.location.y = cx_ + fc['lx'] * .05 * su * mx + (.03 * su * mx if face else 0), cy_ + fc['ly'] * .04 * su - .02 * su * op; o.scale = (fc['pw'], fc['pw'] * min(1, op * 1.4), 1); o.keyframe_insert('location', frame=f); o.keyframe_insert('scale', frame=f)
                lid = E_['lid']; lid.location.x, lid.location.y = cx_, cy_ + .168 * su * op - .01 * su; lid.rotation_euler[2] = math.radians(fc['sl']) * e_; lid.keyframe_insert('location', frame=f); lid.keyframe_insert('rotation_euler', frame=f)
                br = E_['br']; br.location.x, br.location.y = cx_, E_['by'] + fc['by'] * su + (.05 * su if (dface == 'smug' and E_['e'] > 0) else 0); br.rotation_euler[2] = math.radians(fc['ba']) * e_; br.keyframe_insert('location', frame=f); br.keyframe_insert('rotation_euler', frame=f)
            mcx, mcy = FR['mc']; mw_ = FR['mw']; opened = fc['mo'] > .08; teeth = fc['mt'] > .5
            for i_, pt in enumerate(FR['line'][1].points): u_ = i_ / 4 * 2 - 1; pt.co = (u_ * mw_ / 2, fc['ms'] * .11 * su * (u_ * u_ - .5), 0, 1); pt.keyframe_insert('co', frame=f)
            ln = FR['line'][0]; ln.location = (mcx, mcy, .008); ln.scale = (0, 0, 0) if (opened or teeth) else (1, 1, 1); ln.keyframe_insert('scale', frame=f)
            for o in FR['open']: o.location.x, o.location.y = mcx, mcy - .03 * su; o.scale = (.8 + .25 * fc['mo'], fc['mo'], 1) if (opened and not teeth) else (0, 0, 0); o.keyframe_insert('scale', frame=f)
            FR['teeth'].scale = (1, 1, 1) if teeth else (0, 0, 0); FR['teeth'].keyframe_insert('scale', frame=f)
    if MAG and pw:
        for sd in (-1, 1):
            lt = bpy.data.lights.new('fist', 'POINT'); lt.energy = 9; lt.color = (1.0, .42, .12); lt.shadow_soft_size = .15; lo = bpy.data.objects.new('fist', lt); sc.collection.objects.link(lo); lo.parent = props[sd]; lo.location = (0, 0, .4)
    return pl

def burst(cam, t0, big=False, loc=(0, -.5, 1.35), k=1.0):
    """A star-shaped impact flash between the fighters (gold and white), 5 frames."""
    n = 14; R1, R2 = (1.9, .7) if big else (1.0, .38); verts = [(0, 0, 0)] + [(math.cos(i / (2 * n) * 2 * math.pi) * (R1 if i % 2 == 0 else R2), math.sin(i / (2 * n) * 2 * math.pi) * (R1 if i % 2 == 0 else R2), 0) for i in range(2 * n)]
    for k, (col, s, dy) in enumerate((((1.0, .78, .2), 1.0, 0), ((1, 1, .95), .55, -.02))):
        me = bpy.data.meshes.new('burst'); me.from_pydata([(x * s, y * s, 0) for x, y, _ in verts], [], [(0, i + 1, (i + 1) % (2 * n) + 1) for i in range(2 * n)])
        o = bpy.data.objects.new('burst', me); bpy.context.scene.collection.objects.link(o); o.data.materials.append(emit_mat('burst', col, 1.6)); o.location = (loc[0], loc[1] + dy, loc[2])
        o.constraints.new('COPY_ROTATION').target = cam; o.visible_shadow = False; f0 = int(t0 * FPS) + 1
        for f, sc_ in ((f0 - 1, 0), (f0, .7 * k), (f0 + 2, 1.25 * k), (f0 + 4, 0)): o.scale = (sc_, sc_, sc_); o.keyframe_insert('scale', frame=max(1, f))

KEYDIR = [None]
# ---------------- one shot ----------------
def build(i, sh, nfr):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; rnd = random.Random(7 + i); _TM.clear(); KITS.clear(); _LUM.clear()
    sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = SAMPLES; cy.seed = 0; cy.use_animated_seed = False; cy.use_adaptive_sampling = False
    try: cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'
    except TypeError: cy.use_denoising = False
    cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces, cy.transmission_bounces, cy.transparent_max_bounces = 5, 2, 2, 4, 12
    cy.sample_clamp_indirect = 8; cy.caustics_reflective = cy.caustics_refractive = False; sc.render.use_persistent_data = True
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, PCT
    sc.render.fps = FPS; sc.frame_start, sc.frame_end = 1, nfr; sc.render.image_settings.file_format = 'PNG'
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = 0      # Standard keeps colours as painted (AgX greyed them)
    builder, sky = SETS[sh['set']]
    if sh['set'] == 'island' and sh.get('state') in ('green', 'gas', 'sealed'): sky = 'day'
    if sh['set'] == 'island' and sky == 'dusk': SKIES['dusk_i'] = SKIES['dusk']; sky = 'dusk_i'
    bg, key_dir = world(sky); ink = ink_mat(); KEYDIR[0] = key_dir
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    tgt = bpy.data.objects.new('tgt', None); sc.collection.objects.link(tgt)
    con = cam.constraints.new('TRACK_TO'); con.target = tgt; con.track_axis = 'TRACK_NEGATIVE_Z'; con.up_axis = 'UP_Y'
    cn = sh.get('cam', 'push'); far = sh['set'] in ('island', 'fists')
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
    for k_, c in enumerate(sh.get('cast', [])): (toon(c, cam, key_dir, nfr, ink, 1.7 * k_ + i) if c['look'] in RIGS or c['look'] == 'iceAdm_nap' else card(c, cam, key_dir, nfr, ink))
    for fx in sh.get('fx', []):
        if fx.startswith('bursts:'): [burst(cam, float(x)) for x in fx[7:].split(',')]
        elif fx.startswith('bigburst:'): burst(cam, float(fx[9:]), True)
        elif fx == 'blizzard': motes(rnd, (1, 1, 1), 2.2, 340, ((-9, 9), (-3, 14), (.2, 7.5)), (-3.2, -1.4), nfr, radius=.03)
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
if ONLY.startswith('still:'): rng = [int(v) for v in ONLY[6:].split(',')]; ONLY = 'still'      # storyboard of chosen shots
elif '-' in ONLY: a, b = map(int, ONLY.split('-')); rng = range(a, b + 1)
for i in rng:
    sh = SH[i]; g0 = round(sh['t0'] * FPS); g1 = round((SH[i + 1]['t0'] if i + 1 < len(SH) else TOTAL) * FPS); nfr = g1 - g0
    todo = [nfr // 2 + 1] if ONLY == 'still' else [f for f in range(1, nfr + 1) if not os.path.exists(os.path.join(OUT, 'f%05d.png' % (g0 + f - 1)))]
    if not todo: continue
    sc = build(i, sh, nfr)
    for f in todo:
        sc.frame_set(f); sc.render.filepath = os.path.join(OUT, ('s%02d.png' % i) if ONLY == 'still' else 'f%05d.png' % (g0 + f - 1)); bpy.ops.render.render(write_still=True); print('shot', i, 'frame', f, '/', nfr, flush=True)
print('ALL DONE', flush=True)
