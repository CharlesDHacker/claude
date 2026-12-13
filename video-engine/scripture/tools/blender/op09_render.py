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
def sh_tex(nt, tc, tex, col, size=1.0, contrast=.8, rough=.85, bump=.35, coord='Object'):
    """Principled shader: box-projected Poly Haven texture as luminance x our colour, at two scales against tiling."""
    im = img(os.path.join(A, tex, 'Diffuse.jpg')); mean, std = lum_stats(im); outs = []
    for sc_, rot in ((1 / size, 0.0), (.37 / size, 1.1)):
        mp = N(nt, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (sc_, sc_, sc_); mp.inputs['Rotation'].default_value[2] = rot; L(nt, tc.outputs[coord], mp.inputs['Vector'])
        t = N(nt, 'ShaderNodeTexImage'); t.image = im; t.projection = 'BOX'; t.projection_blend = .25; L(nt, mp.outputs[0], t.inputs['Vector']); outs.append(t.outputs['Color'])
    nz = N(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .05; L(nt, tc.outputs[coord], nz.inputs['Vector'])
    both = mixrgb(nt, maprange(nt, nz.outputs['Fac'], .4, .6), outs[0], outs[1])
    bw = N(nt, 'ShaderNodeRGBToBW'); L(nt, both, bw.inputs[0]); k = maprange(nt, bw.outputs[0], mean - 2.2 * std, mean + 2.2 * std, 1 - contrast, 1 + contrast)
    cm = N(nt, 'ShaderNodeVectorMath'); cm.operation = 'SCALE'; cm.inputs[0].default_value = col[:3]; L(nt, k, cm.inputs['Scale'])
    b = N(nt, 'ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value = rough; L(nt, cm.outputs[0], b.inputs['Base Color'])
    bp = N(nt, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .03; L(nt, bw.outputs[0], bp.inputs['Height']); L(nt, bp.outputs['Normal'], b.inputs['Normal'])
    return b.outputs[0]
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
    vo = N(nt, 'ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = scale; L(nt, tc.outputs['Object'], vo.inputs['Vector'])
    c = mixrgb(nt, maprange(nt, vo.outputs['Distance'], 0, .035), (.5, .75, .92), (.8, .92, 1.0))
    b = N(nt, 'ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value = .2; L(nt, c, b.inputs['Base Color'])
    nz = N(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .35 * scale / 3.2; nz.inputs['Detail'].default_value = 3; L(nt, tc.outputs['Object'], nz.inputs['Vector'])
    return mixsh(nt, maprange(nt, nz.outputs['Fac'], .5, .56), b.outputs[0], sh_tex(nt, tc, 'snow_02', (.74, .82, .98), 2.5 * 3.2 / scale, .5, .8))
def sh_lava(nt, tc, scale=3.2, em=2.0, width=.009):
    vo = N(nt, 'ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = scale; L(nt, tc.outputs['Object'], vo.inputs['Vector'])
    crack = mth(nt, 'SUBTRACT', 1, maprange(nt, vo.outputs['Distance'], 0, width))
    return addsh(nt, sh_tex(nt, tc, 'burned_ground_01', (.075, .05, .05), 2.0 if scale >= 1 else 14.0, .9, .9), emission(nt, (1.0, .35, .06), mth(nt, 'MULTIPLY', crack, em)))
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
HDR = dict(dusk=('sky_sunset_4k.hdr', 14, (.8, .62, 1.35), 2.3, .8, .45), magma=('sky_sunset_4k.hdr', 14, (1.5, .34, .2), 1.9, .55, .35), dusk_i=('sky_sunset_4k.hdr', 215, (.8, .62, 1.35), 2.3, .8, .5),
           day=('sky_day_4k.hdr', 200, (.9, 1, 1.1), 1.7, 1.0, .55), hall=('sky_day_4k.hdr', 200, (1, 1, 1.05), 1.1, 1.0, .6))
def world(kind):
    S = SKIES[kind]; f, rot, tint, sat, cam_s, lit_s = HDR[kind]; w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; nt = nodes(w)
    tc = N(nt, 'ShaderNodeTexCoord'); mp = N(nt, 'ShaderNodeMapping'); mp.inputs['Rotation'].default_value[2] = math.radians(rot); L(nt, tc.outputs['Generated'], mp.inputs['Vector'])
    env = N(nt, 'ShaderNodeTexEnvironment'); env.image = img(os.path.join(A, f)); L(nt, mp.outputs[0], env.inputs['Vector'])
    hs = N(nt, 'ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = sat; L(nt, env.outputs['Color'], hs.inputs['Color'])
    col = mixrgb(nt, 1.0, hs.outputs['Color'], tint, 'MULTIPLY')
    bg = N(nt, 'ShaderNodeBackground'); L(nt, col, bg.inputs['Color']); bg.inputs['Strength'].default_value = cam_s
    bl = N(nt, 'ShaderNodeBackground'); L(nt, col, bl.inputs['Color']); bl.inputs['Strength'].default_value = lit_s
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

# ---------------- sets ----------------
def ground(name, build_shader, size=400, z=0):
    m = bpy.data.materials.new(name); nt = nodes(m); tc = N(nt, 'ShaderNodeTexCoord'); finish(nt, build_shader(nt, tc)); return plane(name, (0, 0, z), size, size, m), m
def sea(z=-.4, col=(.02, .3, .8)):
    m = bpy.data.materials.new('sea'); nt = nodes(m); b = N(nt, 'ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = .18
    wv = N(nt, 'ShaderNodeTexWave'); wv.inputs['Scale'].default_value = .4; bp = N(nt, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = .08
    L(nt, wv.outputs['Fac'], bp.inputs['Height']); L(nt, bp.outputs['Normal'], b.inputs['Normal']); finish(nt, b.outputs[0]); return plane('sea', (0, 0, z), 4000, 4000, m)

def set_ice(sh, rnd, cam, nfr, ink):
    ground('floor', lambda nt, tc: sh_frost(nt, tc))
    spikes(rnd, ice_mat(), ink, (.4, 4.2), 16, grow=0.0 if sh.get('cast') else None)
    dress_ice(rnd, ink)
    veils(rnd, cam, mist_mat((.8, .88, 1.0), .45), 6, ((-2.5, 2.5), (-1.2, 2.5), (.2, .3)), (2.5, 4), 0, nfr)
    puffs(rnd, cam, 9, ((-60, 60), (40, 120), (14, 46)), (6, 13), (1.0, .82, .9), .6, 1.5, nfr, ink)
    motes(rnd, (.8, .95, 1), 6, 90, ((-3, 3), (-1.5, 6), (0, 3.2)), (.4, 1.1), nfr)
def set_magma(sh, rnd, cam, nfr, ink):
    ground('floor', lambda nt, tc: sh_lava(nt, tc))
    spikes(rnd, lavarock_mat(), ink, (.4, 4.2), 14, grow=0.0 if sh.get('cast') else None)
    dress_magma(rnd, ink)
    puffs(rnd, cam, 8, ((-9, 9), (6, 26), (2.5, 9)), (1.2, 2.6), (.3, .16, .16), .35, 2.5, nfr, ink)
    puffs(rnd, cam, 8, ((-60, 60), (40, 120), (14, 46)), (6, 13), (1.0, .5, .3), .5, 1.5, nfr, ink)
    motes(rnd, (1.0, .38, .06), 14, 90, ((-3, 3), (-1.5, 6), (0, 3.2)), (1.4, 3.0), nfr)
def set_duel(sh, rnd, cam, nfr, ink):
    ground('floor', lambda nt, tc: mixsh(nt, split_fac(nt, tc), sh_frost(nt, tc), sh_lava(nt, tc)))
    spikes(rnd, ice_mat(), ink, (-3.2, 4.6), 12, spread=2.6, xclamp=(-9, -.9)); spikes(rnd, lavarock_mat(), ink, (3.2, 4.6), 12, spread=2.6, xclamp=(.9, 9))
    dress_ice(rnd, ink, (-14, -1.2)); dress_magma(rnd, ink, (1.2, 14))
    puffs(rnd, cam, 5, ((-60, -4), (40, 120), (14, 46)), (6, 13), (1.0, .82, .9), .6, 1.5, nfr, ink); puffs(rnd, cam, 5, ((4, 60), (40, 120), (14, 46)), (6, 13), (1.0, .5, .3), .5, 1.5, nfr, ink); puffs(rnd, cam, 6, ((1.5, 9), (5, 22), (2.5, 8)), (1.2, 2.4), (.3, .16, .16), .35, 2.5, nfr, ink)
    veils(rnd, cam, mist_mat((.8, .88, 1.0), .45), 4, ((-3.5, -.6), (-1.2, 2.5), (.2, .3)), (2.5, 4), 0, nfr)
    veils(rnd, cam, mist_mat((.42, .22, .2), .6), 4, ((.6, 3.5), (-1.2, 3), (.4, 1.8)), (2, 3.5), .7, nfr)
    motes(rnd, (.8, .95, 1), 6, 50, ((-3.5, -.2), (-1.5, 6), (0, 3.2)), (.4, 1.1), nfr); motes(rnd, (1.0, .38, .06), 14, 50, ((.2, 3.5), (-1.5, 6), (0, 3.2)), (1.4, 3.0), nfr)
def set_hq(sh, rnd, cam, nfr, ink):
    ground('floor', lambda nt, tc: sh_tex(nt, tc, 'cobblestone_floor_01', (.46, .45, .5), 2.2, .7, .8))
    wall, roof, win, gold = tex_mat('wall', 'beige_wall_001', (.82, .82, .88), 3, .35, .8, .12), tex_mat('roof', 'grey_roof_tiles', (.16, .3, .62), 2.5, .7, .6, .1), flat_mat('win', (.1, .14, .28), .25), toon_mat('gold', (.85, .68, .2))
    for (x, w, h, y) in ((0, 16, 10, 15), (-13, 7, 15, 17), (13, 7, 15, 17), (-24, 10, 8, 19), (24, 10, 8, 19)):
        o = box('keep', (x, y, h / 2), (w, 5, h), wall); inkhull(o, ink, .05); r = box('roof', (x, y, h + .5), (w + 1.2, 6.2, 1), roof); inkhull(r, ink, .05)
        for k in range(int(w // 2.2)):
            for j in range(int(h // 3)): box('w', (x - w / 2 + 1.3 + k * 2.2, y - 2.52, 2 + j * 3), (.8, .05, 1.4), win)
    for s in (-1, 1): p = box('post', (s * 5.5, 9, 2.2), (.5, .5, 4.4), wall); inkhull(p, ink, .03); box('cap', (s * 5.5, 9, 4.6), (.8, .8, .35), gold)
    fl = box('flag', (0, 12.4, 8.2), (3.2, .05, 2), toon_mat('flag', (.2, .36, .7)))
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
    for x in (-18, -6, 6, 18):                                                                                   # watchtowers with roofs
        t = box('tower', (x, 22, 11), (3, 3, 22), wall); inkhull(t, ink, .06); cone((x, 22, 23.5), 2.8, 3.5, roof, 4, 0, (0, 0, math.radians(45)))
    cs = [(x, y) for y in (4.2, 5.6, 7.0) for x in (-6.2, -4.7, -3.2, -1.7, 1.7, 3.2, 4.7, 6.2) if rnd.random() < .7]
    crowd('marine', [(x + rnd.uniform(-.25, .25), y) for x, y in cs], cam, KEYDIR[0], nfr, ink)                   # ranks of marines watching
def set_elders(sh, rnd, cam, nfr, ink):
    plane('floor', (0, 0, 0), 60, 60, tex_mat('hallfloor', 'marble_01', (.14, .17, .5), 3, .6, .16)); plane('carpet', (0, 1.5, .01), 4.5, 30, flat_mat('carpet', (.1, .42, .22), .9))
    wall = tex_mat('hallwall', 'marble_01', (.72, .76, .92), 4, .3, .4, .25); box('wall', (0, 8, 7), (44, .5, 14), wall)
    for s_ in (-1, 1): box('sidewall', (s_ * 16, 0, 7), (.5, 30, 14), wall)
    box('ceiling', (0, 0, 14), (44, 30, .4), wall)
    glass = emit_mat('glass', (.75, .92, 1.0), 2.2); gold = toon_mat('gold', (.85, .68, .2), .3)
    for k in range(-4, 5):
        x = k * 3.1; box('win', (x, 7.7, 5.2), (1.3, .08, 6), glass)
        bpy.ops.mesh.primitive_cylinder_add(radius=.65, depth=.08, location=(x, 7.7, 8.2), rotation=(math.radians(90), 0, 0)); bpy.context.object.data.materials.append(glass)
    for s in (-1, 1): p = box('pillar', (s * 5.2, 5.5, 5), (.7, .7, 10), gold); inkhull(p, ink, .03)
    red, green = toon_mat('drape', (.55, .1, .14), .3), toon_mat('throne', (.1, .45, .25), .25)
    for k in range(-4, 4): box('drape', (k * 3.1 + 1.55, 7.68, 6.2), (.7, .06, 7.5), red); box('tassel', (k * 3.1 + 1.55, 7.64, 2.3), (.9, .06, .25), gold)
    for x in (-8.5, -3, 3, 8.5):                                             # marble columns down the hall
        for y in (1.5, 4.5): bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=.4, depth=11, location=(x * 1.25, y, 5.5)); cl = bpy.context.object; cl.data.materials.append(wall); inkhull(cl, ink, .03); box('base', (x * 1.25, y, .2), (1.1, 1.1, .4), gold)
    for x in (-3.4, 0, 3.4):                                                 # real chandeliers, lit
        put('Chandelier_01', (x, 3.2, 7.6), 2.6); box('chain', (x, 3.2, 12), (.05, .05, 4), gold)
        lt = bpy.data.lights.new('chand', 'POINT'); lt.energy = 260; lt.color = (1, .86, .62); lt.shadow_soft_size = .5; lo = bpy.data.objects.new('chand', lt); bpy.context.scene.collection.objects.link(lo); lo.location = (x, 3.0, 7.2)
    for x in (-6.4, 6.4): box('plinth', (x, 6.4, .6), (.8, .8, 1.2), wall); put('marble_bust_01', (x, 6.4, 1.2), 1.1, math.radians(180))
    if len(sh.get('cast', [])) >= 5:                                         # an armchair throne behind each of the five
        for c in sh['cast']: put('ArmChair_01', (c['x'], c.get('y', 0) + .95, 0), 1.6, math.radians(180), (.1, .42, .22), .85)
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
    state = sh.get('state', 'split'); sea(-.4, (.02, .32, .85)); Rr = 40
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
    green = sh_tex(nt, tc, 'aerial_grass_rock', (.3, .46, .2), 30, .7, .9)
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
    rk_ = tex_mat('searock', 'rocky_terrain_02', (.34, .32, .4), 8, .8, .9, .08); foam = emit_mat('foam', (.9, .96, 1), .8)
    for k in range(22): a = rnd.uniform(-.9, 4.0); d = rnd.uniform(44, 70); hh = rnd.uniform(1.5, 6); cone((math.cos(a) * d, math.sin(a) * d, hh * .3), hh * .6, hh, rk_, 5, hh * .12, (0, 0, a))   # sea stacks
    bpy.ops.mesh.primitive_torus_add(major_radius=41.5, minor_radius=.8, major_segments=64, location=(0, 0, -.4)); fr_ = bpy.context.object; fr_.scale = (1, 1, .15); fr_.data.materials.append(foam)          # surf
    for k in range(70): plane('cap', (rnd.uniform(-130, 130), rnd.uniform(-130, 130), -.37), rnd.uniform(2, 6), rnd.uniform(.25, .5), foam)
    if state != 'green':
        pale = ice_mat(); pool = emit_mat('river', (1.0, .35, .05), 4)
        for k in range(8): a = rnd.uniform(1.9, 3.6); d = rnd.uniform(46, 75); hh = rnd.uniform(3, 9); cone((math.cos(a) * d, math.sin(a) * d, hh * .35), hh * .8, hh, pale, 5, hh * .15, (0, 0, a))  # icebergs off the frozen side
        for (x, y, r_, ln) in ((20, 6, .3, 22), (16, -12, -.5, 16), (28, -2, 1.2, 14), (10, 16, 1.9, 12)):    # lava rivers running to the sea
            rv_ = plane('river', (x + math.cos(r_) * ln / 2, y + math.sin(r_) * ln / 2, 3.1), ln, 1.4, pool); rv_.rotation_euler[2] = r_; grow(rv_)
        for k in range(18): a = rnd.uniform(-1.3, 1.3); d = rnd.uniform(6, 36); o_ = cone((math.cos(a) * d, math.sin(a) * d, 4), 1.2, 4.5, rockm, 5); grow(o_)                          # basalt spires
    else:
        hill = toon_mat('hill', (.2, .42, .16), .2); hut, rf = toon_mat('hut', (.9, .86, .74), .3), toon_mat('hutroof', (.7, .3, .2), .3)
        for k in range(9): a = rnd.uniform(0, 6.28); d = rnd.uniform(6, 28); bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=6, radius=1, location=(math.cos(a) * d, math.sin(a) * d, 2.6)); o_ = bpy.context.object; o_.scale = (rnd.uniform(4, 8), rnd.uniform(3, 6), rnd.uniform(1.5, 3.5)); o_.data.materials.append(hill)
        for k in range(60): a = rnd.uniform(0, 6.28); d = rnd.uniform(3, 35); x, y = math.cos(a) * d, math.sin(a) * d; cone((x, y, h(x, y) + 2.2), 1.5, 4.4, tree, 6)
        for k in range(9): x, y = -8 + (k % 3) * 3.2 + rnd.uniform(-.5, .5), -20 + (k // 3) * 3.2; box('hut', (x, y, h(x, y) + 1), (2, 2, 2), hut); cone((x, y, h(x, y) + 2.8), 1.9, 1.6, rf, 4, 0, (0, 0, .785))
    fx = ' '.join(sh.get('fx', []))
    if state != 'green':
        puffs(rnd, cam, 12, ((8, 34), (-20, 18), (14, 34)), (4, 8), (.55, .4, .38), .4, 6, nfr, ink, grow=.3 if state == 'transform' else None)
        puffs(rnd, cam, 8, ((-34, -6), (-22, 22), (6, 12)), (3, 6), (.95, .97, 1.0), .6, 1, nfr, ink, grow=.3 if state == 'transform' else None)
    puffs(rnd, cam, 10, ((-140, 140), (60, 200), (20, 60)), (10, 22), (1.0, .9, .95), .6, 2, nfr, ink)
    if 'ship' in fx:
        e = put('dutch_ship_medium', (0, 0, 0), 11, math.radians(90))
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
    """Acting channels at time t (seconds into the shot) from a list of acts [name, t0, args...]. Units: painter head units."""
    bx, hw = R['bx'], R['hw']; sx = {-1: bx - (hw - .1), 1: bx + (hw - .1)}
    c = dict(lean=1.1 * math.sin(t * 2.1 + seed) + .5 * math.sin(t * 5.3 + seed * 2), tilt=1.6 * math.sin(t * 2.6 + seed * 3) + .8 * math.sin(t * 6.1 + seed), hop=0.0, dx=0.0, squash=1 + .014 * math.sin(t * 3.3 + seed),
             hd=[0.0, .012 * math.sin(t * 8.9 + seed)], h={-1: [sx[-1] - .16, 2.72 + .02 * math.sin(t * 3 + seed)], 1: [sx[1] + .16, 2.72 + .02 * math.sin(t * 3.4 + seed)]},
             f={-1: [bx - R.get('fw', .32) + .02, 5.1], 1: [bx + R.get('fw', .32) + .02, 5.1]}, flip=1.0)
    def to(side, tgt, w):
        for i in (0, 1): c['h'][side][i] += (tgt[i] - c['h'][side][i]) * w
    for a in acts:
        k, t0 = a[0], a[1]; tt = t - t0; g = a[2:] 
        def hold(rise=.25):   # eased in, optionally eased out at an "until" time given as the last number
            w = sm(tt / rise)
            if g and isinstance(g[-1], (int, float)) and k not in ('punch', 'recoil', 'walk', 'shake', 'enter', 'exit', 'raise', 'point'): w *= 1 - sm((t - g[-1]) / .3)
            return w
        if k == 'pocket': w = hold(); to(-1, (sx[-1] + .14, 2.82), w); to(1, (sx[1] - .14, 2.82), w)
        elif k == 'raise': s_ = g[0]; w = sm(tt / .3) * (1 - sm((t - g[1]) / .3) if len(g) > 1 else 1); to(s_, (sx[s_] + s_ * .62, .98 + .04 * math.sin(t * 5)), w)
        elif k == 'point': s_ = g[0]; w = sm(tt / .22) * (1 - sm((t - g[1]) / .3) if len(g) > 1 else 1); to(s_, (sx[s_] + s_ * 1.38, 1.3 + .03 * math.sin(t * 7)), w); c['lean'] += s_ * 5 * w
        elif k == 'fists': w = hold(.2); to(-1, (bx - .62, 1.75 + .05 * math.sin(t * 9)), w); to(1, (bx + .62, 1.75 + .05 * math.sin(t * 9 + 2)), w); c['squash'] -= .03 * w
        elif k == 'cross': w = hold(); to(-1, (bx + .3, 1.72), w); to(1, (bx - .26, 1.82), w)
        elif k == 'salute': w = hold(.25); to(1, (bx + .66, .28), w)
        elif k == 'hips': w = hold(); to(-1, (sx[-1] - .02, 2.3), w); to(1, (sx[1] + .02, 2.3), w)
        elif k == 'punch':   # side, dir: anticipation back, thrust, hold, return
            s_, d_ = g[0], g[1]
            if 0 <= tt < .95:
                ant = sm(tt / .16) * (1 - sm((tt - .16) / .08)); thr = sm((tt - .16) / .08) * (1 - sm((tt - .42) / .4))
                to(s_, (sx[s_] - d_ * .45, 1.65), ant); to(s_, (sx[s_] + d_ * 1.55, 1.42), thr); c['lean'] += -d_ * 7 * ant + d_ * 14 * thr; c['dx'] += d_ * (.3 * thr - .08 * ant); c['squash'] += -.06 * ant + .05 * thr
                c['f'][d_][0] += d_ * .3 * thr
        elif k == 'recoil':  # dir of the knock-back
            d_ = g[0]; w = bump(tt, .5); c['lean'] += d_ * 13 * w; c['dx'] += d_ * .32 * w; c['squash'] -= .07 * w; c['tilt'] += d_ * 9 * w; to(-1, (bx - .7, 1.5), w); to(1, (bx + .7, 1.5), w)
        elif k == 'walk':    # dir, speed (m/s), optional stop time
            d_, v_ = g[0], g[1]; te = g[2] if len(g) > 2 else 1e9
            if tt > 0:
                on = 1 - sm((t - te) / .25); ph = tt * 11.5
                for s_ in (-1, 1): q = math.sin(ph + (0 if s_ < 0 else math.pi)); c['f'][s_][0] += d_ * .34 * q * on; c['f'][s_][1] -= .2 * max(0, math.cos(ph + (0 if s_ < 0 else math.pi))) * on; c['h'][s_][0] -= d_ * .3 * q * on
                c['hop'] += .04 * abs(math.sin(ph)) * on; c['lean'] += d_ * 4 * on; c['dx'] += d_ * v_ * (min(t, te) - t0)
        elif k == 'shake':   # handshake toward dir
            d_ = g[0]; w = sm(tt / .25); to(d_, (sx[d_] + d_ * .7, 1.95 + .13 * math.sin(max(0, tt - .25) * 15)), w); c['lean'] += d_ * 4 * w
        elif k == 'nod': c['tilt'] += 9 * math.sin(tt * 10) * bump(tt, g[0] if g else .6)
        elif k == 'snore': c['squash'] += .035 * math.sin(tt * 2.6); c['tilt'] += 6 + 3 * math.sin(tt * 2.6); c['hd'][1] += .03 * math.sin(tt * 2.6)
        elif k == 'shiver' and 0 <= tt < (g[0] if g else 1): c['dx'] += .03 * math.sin(tt * 62)
        elif k == 'hop' and 0 <= tt < .3: p_ = math.sin(tt / .3 * math.pi); c['hop'] += .28 * p_; c['squash'] += .06 * p_
        elif k == 'drop':
            if tt < 0: c['hop'] += 7
            elif tt < .18: c['hop'] += 7 * (1 - tt / .18)
            elif tt < .42: c['squash'] -= .15 * math.sin((tt - .18) / .24 * math.pi)
        elif k == 'enter' and tt < .4: c['dx'] += g[0] * 7 * (1 - max(0, tt / .4)) ** 3
        elif k == 'exit' and tt > 0: c['dx'] += g[0] * 8 * min(1.5, tt / .7) ** 2
        elif k == 'turn' and tt > 0: c['flip'] = max(.08, abs(1 - 2 * min(1, tt / .17)))
    return c
def toon(cdef, cam, key_dir, nfr, ink, seed):
    sc = bpy.context.scene; look = cdef['look']; R = RIGS[look.replace('_nap', '')]; MAG = look == 'magmaAdm'; s_ = cdef.get('s', 1)
    head_look = 'iceAdm_naprig_head' if look == 'iceAdm_nap' else look + '_rig_head'; body_look = look.replace('_nap', '') + '_rig'; face = cdef.get('face', 0)
    if face: body_look = look + '_siderig'; head_look = body_look + '_head'; R = dict(R, hw=.36, fw=.13)      # side profile: narrow body, limbs from the middle; acts are authored facing right
    pl = bpy.data.objects.new('toon_' + look, None); sc.collection.objects.link(pl); pl.constraints.new('COPY_ROTATION').target = cam
    bm_, tv = card_mat(body_look, MAG); hm_, _ = card_mat(head_look, False)
    hip = M2(R['bx'], 2.96); neck = M2(0, 1.02); bx, hw = R['bx'], R['hw']
    mx = -1 if face < 0 else 1; XM = lambda q: (q[0] * mx, q[1])
    body = quad_obj('body', body_look, bm_, hip, pl, 0, mx); head = quad_obj('head', head_look, hm_, neck, pl, .015, mx)
    tw = quad_obj('twin', body_look, bm_, (0, 0), None, 0); tw.visible_shadow = True; tw.rotation_euler = (math.radians(90), 0, -math.atan2(-key_dir.x, -key_dir.y))
    for k in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_volume_scatter'): setattr(tw, k, False)
    sleeve, legm, skin, shoe = limb_mat(R['sleeve'], ink), limb_mat(R['leg'], ink), emit_mat('skin', R['skin'], .9), emit_mat('shoe', R['shoe'], .8); inkm = emit_mat('inkflat', INKC[:3], 1)
    wide = R.get('wide', 1.0)
    def curve(name, mat, r, z):
        cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 3; cu.use_fill_caps = True; sp = cu.splines.new('BEZIER'); sp.bezier_points.add(2)
        for p_ in sp.bezier_points: p_.handle_left_type = p_.handle_right_type = 'AUTO'
        o = bpy.data.objects.new(name, cu); sc.collection.objects.link(o); o.data.materials.append(mat); o.parent = pl; o.location.z = z; o.visible_shadow = False; return o, sp
    arms = {sd: curve('arm', sleeve, .135 * U * wide, (-.02 if (face and sd < 0) else .03)) for sd in (-1, 1)}; legs = {sd: curve('leg', legm, .15 * U * wide, .012) for sd in (-1, 1)}
    hands = {sd: disc_obj('hand', .17 * U, .16 * U, skin, inkm, pl, .05) for sd in (-1, 1)}; feet = {sd: disc_obj('foot', .27 * U, .11 * U, shoe, inkm, pl, .02) for sd in (-1, 1)}
    props = {}
    pw = cdef.get('power'); prop_sides = ((-1, 1) if MAG else (-1,)) if (pw and R.get('prop')) else ()
    for sd in prop_sides:
        pm_, _ = card_mat(body_look + '_prop', MAG); anchor = M2(0, 0) if MAG else M2(-1.18, 1.0); props[sd] = quad_obj('prop', body_look + '_prop', pm_, anchor, pl, .06, mx)
    tmax = .36 if MAG else .48; tv.outputs[0].default_value = -1; acts = cdef.get('acts', []); x0, y0 = cdef.get('x', 0), cdef.get('y', 0)
    A1, A2, L1, L2 = .8 * U, .74 * U, 1.1 * U, 1.05 * U
    for f in range(1, nfr + 1):
        t = (f - 1) / FPS; c = acting(R, acts, t, seed)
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
            for bp, q in zip(arms[sd][1].bezier_points, (S, E, T)): bp.co = (q[0], q[1], 0); bp.keyframe_insert('co', frame=f); bp.keyframe_insert('handle_left', frame=f); bp.keyframe_insert('handle_right', frame=f)
            show_hand = sd not in props or not MAG
            for o in hands[sd]: o.location.x, o.location.y = T; o.scale = (1, 1, 1) if show_hand else (0, 0, 0); o.keyframe_insert('location', frame=f)
            if sd in props: po = props[sd]; po.location = (T[0], T[1] + (.04 if MAG else .02), .06 + (.01 if sd > 0 else 0)); po.keyframe_insert('location', frame=f)
            Hh = M2(bx + sd * (.1 if face else .28), 2.98); F = M2(*c['f'][sd]); F = (F[0], F[1] - c['hop'] * 0)
            K, F = ik2(Hh, F, L1, L2, (lambda e: e[0]) if face else (lambda e, sd=sd: sd * e[0] * (1 if abs(F[0] - Hh[0]) < .25 * U else 0) + e[0] * (F[0] - Hh[0])))   # side-on: knees bend forward                               # knees bend outward
            Hh, K, F = XM(Hh), XM(K), XM(F)
            for bp, q in zip(legs[sd][1].bezier_points, (Hh, K, F)): bp.co = (q[0], q[1], 0); bp.keyframe_insert('co', frame=f); bp.keyframe_insert('handle_left', frame=f); bp.keyframe_insert('handle_right', frame=f)
            for o in feet[sd]: o.location.x, o.location.y = F[0] + (mx * .12 * U if face else sd * .1 * U), F[1] + .02; o.keyframe_insert('location', frame=f)
    if MAG and pw:
        for sd in (-1, 1):
            lt = bpy.data.lights.new('fist', 'POINT'); lt.energy = 9; lt.color = (1.0, .42, .12); lt.shadow_soft_size = .15; lo = bpy.data.objects.new('fist', lt); sc.collection.objects.link(lo); lo.parent = props[sd]; lo.location = (0, 0, .4)
    return pl

def burst(cam, t0, big=False):
    """A star-shaped impact flash between the fighters (gold and white), 5 frames."""
    n = 14; R1, R2 = (1.9, .7) if big else (1.0, .38); verts = [(0, 0, 0)] + [(math.cos(i / (2 * n) * 2 * math.pi) * (R1 if i % 2 == 0 else R2), math.sin(i / (2 * n) * 2 * math.pi) * (R1 if i % 2 == 0 else R2), 0) for i in range(2 * n)]
    for k, (col, s, dy) in enumerate((((1.0, .78, .2), 1.0, 0), ((1, 1, .95), .55, -.02))):
        me = bpy.data.meshes.new('burst'); me.from_pydata([(x * s, y * s, 0) for x, y, _ in verts], [], [(0, i + 1, (i + 1) % (2 * n) + 1) for i in range(2 * n)])
        o = bpy.data.objects.new('burst', me); bpy.context.scene.collection.objects.link(o); o.data.materials.append(emit_mat('burst', col, 1.6)); o.location = (0, -.5 + dy, 1.35)
        o.constraints.new('COPY_ROTATION').target = cam; o.visible_shadow = False; f0 = int(t0 * FPS) + 1
        for f, sc_ in ((f0 - 1, 0), (f0, .7), (f0 + 2, 1.25), (f0 + 4, 0)): o.scale = (sc_, sc_, sc_); o.keyframe_insert('scale', frame=max(1, f))

KEYDIR = [None]
# ---------------- one shot ----------------
def build(i, sh, nfr):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; rnd = random.Random(7 + i); _TM.clear(); KITS.clear(); _LUM.clear()
    sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = SAMPLES; cy.seed = 0; cy.use_animated_seed = False; cy.use_adaptive_sampling = False
    try: cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'
    except TypeError: cy.use_denoising = False
    cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces, cy.transmission_bounces, cy.transparent_max_bounces = 5, 2, 2, 4, 12
    cy.sample_clamp_indirect = 8; cy.caustics_reflective = cy.caustics_refractive = False
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, PCT
    sc.render.fps = FPS; sc.frame_start, sc.frame_end = 1, nfr; sc.render.image_settings.file_format = 'PNG'
    try: sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'
    except Exception as e: print('look', e)
    sc.view_settings.exposure = .25
    builder, sky = SETS[sh['set']]
    if sh['set'] == 'island' and sh.get('state') == 'green': sky = 'day'
    if sh['set'] == 'island' and sky == 'dusk': SKIES['dusk_i'] = SKIES['dusk']; sky = 'dusk_i'
    bg, key_dir = world(sky); ink = ink_mat(); KEYDIR[0] = key_dir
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
    for k_, c in enumerate(sh.get('cast', [])): (toon(c, cam, key_dir, nfr, ink, 1.7 * k_ + i) if c['look'] in RIGS or c['look'] == 'iceAdm_nap' else card(c, cam, key_dir, nfr, ink))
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
