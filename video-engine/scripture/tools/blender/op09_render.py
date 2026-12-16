"""OP09 shot renderer: flat character cards in stylised lit 3D sets (house style, CLAUDE.md rule 12).
  PYTHONPATH=build/pybpy python3 tools/blender/op09_render.py -- build/op09.timed.json OUT_DIR PCT SAMPLES [still | A-B]
Frames are written as OUT_DIR/f%05d.png (global frame number at 24 fps); existing frames are skipped, so it resumes.
"still" renders only the middle frame of every shot (a storyboard); "A-B" renders shots A..B only."""
import bpy, bmesh, math, sys, os, json, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import mocap_rig as MR      # real motion capture for the rig (opt-in: "mocap": 1)
import oldacts as OA                                                                          # the old engine's acting (OP06), the default
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
TIMED, OUT, PCT, SAMPLES = argv[0], argv[1], int(argv[2]), int(argv[3]); ONLY = argv[4] if len(argv) > 4 else ''
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); CARD = os.path.join(ROOT, 'build', 'rickshot'); A = os.path.join(ROOT, 'build', 'assets', 'ph')
FPS = 24; D = json.load(open(TIMED)); SH = D['shots']; TOTAL = D['total']; os.makedirs(OUT, exist_ok=True)
ss = lambda t: t * t * t * (t * (t * 6 - 15) + 10)
NEWER = os.path.getmtime(os.environ['OP09_NEWER']) if os.environ.get('OP09_NEWER') else None      # re-render in place: frames older than this file count as missing
def stale(fp):
    dj = os.environ.get('OP09_DONEJPG')          # frames already converted to JPEG elsewhere count as done (resume after a restart)
    if dj and os.path.exists(os.path.join(dj, os.path.basename(fp)[:-4] + '.jpg')): return False
    return not os.path.exists(fp) or (NEWER is not None and os.path.getmtime(fp) < NEWER)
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
def _mesh_obj(name, bm, loc, mat, rot=None, smooth=False):
    # Primitives are built through the data API, not bpy.ops: every operator call re-evaluates the whole scene, so a detailed set took minutes.
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if smooth:
        for p_ in me.polygons: p_.use_smooth = True
    if mat: me.materials.append(mat)
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.location = loc
    if rot: o.rotation_euler = rot
    return o
def box(name, loc, size, mat):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=size, verts=bm.verts); return _mesh_obj(name, bm, loc, mat)
def plane(name, loc, sx, sy, mat):
    bm = bmesh.new(); bm.faces.new([bm.verts.new((x * sx, y * sy, 0)) for x, y in ((-.5, -.5), (.5, -.5), (.5, .5), (-.5, .5))]); return _mesh_obj(name, bm, loc, mat)
def cyl(name, loc, r, depth, mat, verts=16, rot=None, r2=None, sm=False):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=verts, radius1=r, radius2=r if r2 is None else r2, depth=depth); o = _mesh_obj(name, bm, loc, mat, rot)
    if sm:
        for p_ in o.data.polygons: p_.use_smooth = len(p_.vertices) == 4
    return o
def ball(name, loc, r, mat, ico=None):
    bm = bmesh.new()
    if ico is None: bmesh.ops.create_uvsphere(bm, u_segments=14, v_segments=8, radius=r)
    else: bmesh.ops.create_icosphere(bm, subdivisions=ico, radius=r)
    return _mesh_obj(name, bm, loc, mat, smooth=ico is None)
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
            r_ = sz * rnd.uniform(.35, .6); o = ball('puffball', (rnd.uniform(-sz, sz) * .8, rnd.uniform(-sz, sz) * .3, rnd.uniform(-sz, sz) * .28), r_, m)
            o.parent = e; o.visible_shadow = False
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
    o = cyl('hiproof', loc, .7071, 1, None, 4, r2=.7071 * top)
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
def navy_sign():
    """The keep's brush-lettered sign as a texture: two big characters with a gull emblem between them (as on the user's reference of the base)."""
    from PIL import Image, ImageDraw, ImageFont
    out = os.path.join(CARD, 'hq_sign_v3.png')
    if not os.path.exists(out):
        Wd, Ht = 2000, 520; im = Image.new('RGBA', (Wd, Ht), (0, 0, 0, 0)); d = ImageDraw.Draw(im); col = (26, 26, 34, 255)
        f = ImageFont.truetype('/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf', 400)
        for ch, x in (('海', 330), ('軍', 1670)): d.text((x, Ht // 2 - 20), ch, font=f, fill=col, anchor='mm', stroke_width=18, stroke_fill=col)
        for s_ in (-1, 1):                                                       # the emblem: two wings sweeping out from a knot, with two tails
            d.arc([1000 + min(0, s_ * 250), 150, 1000 + max(0, s_ * 250), 400], 180, 360, fill=col, width=50)
            d.line([(1000 + s_ * 250 - s_ * 22, 270), (1000 + s_ * 300, 350)], fill=col, width=40); d.line([(1000 + s_ * 30, 300), (1000 + s_ * 80, 430)], fill=col, width=34)
        d.ellipse([955, 225, 1045, 315], fill=col); im.save(out)
    return out
def wall_quad(name, cx, y, cz, w, h, mat):
    """A flat panel standing on a wall, facing the yard (-y), with plain 0..1 UVs."""
    me = bpy.data.meshes.new(name); me.from_pydata([(cx - w / 2, y, cz - h / 2), (cx + w / 2, y, cz - h / 2), (cx + w / 2, y, cz + h / 2), (cx - w / 2, y, cz + h / 2)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(); [setattr(uv.data[i], 'uv', q) for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]
    o = bpy.data.objects.new(name, me); o.data.materials.append(mat); bpy.context.scene.collection.objects.link(o); o.visible_shadow = False; return o
def brick_mat(name, col, bw=1.5, bh=.62, emit=.42):
    """Flat cartoon masonry: stone blocks in two close tones with a darker joint line (reads as built wall, not a blank box)."""
    if name in _TM: return _TM[name]
    m = bpy.data.materials.new(name); nt = nodes(m); tc = N(nt, 'ShaderNodeTexCoord'); xyz = N(nt, 'ShaderNodeSeparateXYZ'); L(nt, tc.outputs['Object'], xyz.inputs[0])
    cb = N(nt, 'ShaderNodeCombineXYZ'); L(nt, mth(nt, 'ADD', xyz.outputs['X'], xyz.outputs['Y']), cb.inputs[0]); L(nt, xyz.outputs['Z'], cb.inputs[1])
    b = N(nt, 'ShaderNodeTexBrick'); L(nt, cb.outputs[0], b.inputs['Vector']); c = vivid(col, 1.15)
    b.inputs['Color1'].default_value = (*c, 1); b.inputs['Color2'].default_value = (*[v * .93 for v in c], 1); b.inputs['Mortar'].default_value = (*[v * .56 for v in c], 1)
    b.inputs['Scale'].default_value = 1; b.inputs['Mortar Size'].default_value = .05; b.inputs['Mortar Smooth'].default_value = 0; b.inputs['Brick Width'].default_value = bw; b.inputs['Row Height'].default_value = bh
    t = N(nt, 'ShaderNodeBsdfToon'); t.inputs['Size'].default_value = .62; t.inputs['Smooth'].default_value = .03; L(nt, b.outputs['Color'], t.inputs['Color'])
    finish(nt, addsh(nt, t.outputs[0], emission(nt, b.outputs['Color'], emit))); _TM[name] = m; return m
def prism(name, y0, y1, z0, z1, wb, wt, mat):
    """A wall block whose sides lean in (wide at the foot, narrower at the top), front and back upright."""
    v = [(-wb, y0, z0), (wb, y0, z0), (wb, y1, z0), (-wb, y1, z0), (-wt, y0, z1), (wt, y0, z1), (wt, y1, z1), (-wt, y1, z1)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0)])
    o = bpy.data.objects.new(name, me); o.data.materials.append(mat); bpy.context.scene.collection.objects.link(o); return o
def yard_detail(rnd, ink):
    """The yard floor is not a blank sheet: painted patches, a worn stone path, pebbles, cracks and grass tufts."""
    lite, darkp = toon_mat('sandlite', (.8, .66, .46), .34), toon_mat('sanddark', (.5, .37, .25), .3)
    for k in range(26):                                                          # big flat painted patches, lighter and darker dirt
        o = cyl('patch', (rnd.uniform(-11, 11), rnd.uniform(-7, 14), .008 + k * .0004), 1, .012, lite if k % 3 else darkp, 10)
        o.scale = (rnd.uniform(.5, 1.9), rnd.uniform(.25, .8), 1); o.rotation_euler[2] = rnd.uniform(-.5, .5); o.visible_shadow = False
    slab = [toon_mat('slab%d' % k, c, .2) for k, c in enumerate(((.6, .56, .5), (.54, .51, .47), (.66, .62, .55)))]      # worn flagstones, a little greyer than the dirt, never white
    for iy in range(22):                                                         # a worn stone path up the middle to the stairs
        for ix in range(4):
            if rnd.random() < .12: continue
            o = box('slab', (-2.13 + ix * 1.42 + (.7 if iy % 2 else 0) - .35, -6.0 + iy * 1.0, .006), (1.3 + rnd.uniform(-.08, .05), .9 + rnd.uniform(-.06, .04), .012), slab[rnd.randrange(3)])
            o.rotation_euler[2] = rnd.uniform(-.03, .03); o.visible_shadow = False; inkhull(o, ink, .006)
    for k in range(22):                                                          # cracks and scuffs in the dirt
        x, y = rnd.choice((-1, 1)) * rnd.uniform(3.2, 10), rnd.uniform(-6, 13); a = rnd.uniform(0, 3.14)
        for j in range(3):
            c = plane('crack', (x + math.cos(a) * j * .42, y + math.sin(a) * j * .42, .022), rnd.uniform(.35, .6), .045, darkp); c.rotation_euler[2] = a + rnd.uniform(-.5, .5); c.visible_shadow = False
    peb = [toon_mat('peb%d' % k, c, .3) for k, c in enumerate(((.5, .47, .44), (.66, .6, .52), (.38, .32, .28)))]
    for k in range(110):                                                         # pebbles and small stones
        x, y = rnd.uniform(-10, 10), rnd.uniform(-6.5, 14)
        if abs(x) < 3.0 and rnd.random() < .3: continue
        r = rnd.uniform(.05, .16) * (2.2 if k % 17 == 0 else 1); o = ball('pebble', (x, y, r * .3), r, peb[k % 3], ico=1)
        o.scale = (1, rnd.uniform(.6, 1), rnd.uniform(.4, .65)); o.rotation_euler[2] = rnd.uniform(0, 3); o.visible_shadow = False
        if r > .14: inkhull(o, ink, .012)
    grass = toon_mat('tuft', (.16, .6, .2), .35)
    for k in range(46):                                                          # grass tufts along the path edge and the wall foot
        x, y = (rnd.choice((-1, 1)) * rnd.uniform(2.9, 3.5), rnd.uniform(-6, 14)) if k % 2 else (rnd.choice((-1, 1)) * rnd.uniform(3.6, 11), rnd.uniform(11.5, 14.2))
        for j in range(4): cyl('blade', (x + rnd.uniform(-.12, .12), y + rnd.uniform(-.1, .1), .16), .045, rnd.uniform(.26, .42), grass, 4, (rnd.uniform(-.35, .35), rnd.uniform(-.35, .35), 0), 0.004).visible_shadow = False
    wear = toon_mat('slabwear', (.74, .7, .62), .22); chip = toon_mat('slabcrack', (.3, .27, .25), .15)
    for k in range(40):                                                          # the stones themselves: worn pale patches and hairline cracks
        x, y = rnd.uniform(-2.7, 2.7), rnd.uniform(-5.5, 11)
        if k % 2: o = cyl('wear', (x, y, .0135), 1, .002, wear, 9); o.scale = (rnd.uniform(.16, .4), rnd.uniform(.08, .2), 1); o.rotation_euler[2] = rnd.uniform(-.6, .6); o.visible_shadow = False
        else:
            a = rnd.uniform(0, 3.14)
            for j in range(3): c = plane('slabcrack', (x + math.cos(a) * j * .2, y + math.sin(a) * j * .2, .014), rnd.uniform(.18, .3), .022, chip); c.rotation_euler[2] = a + rnd.uniform(-.6, .6); c.visible_shadow = False
    for k in range(60):                                                          # grass and moss pushing up through the joints, most of it near the lens
        x, y = rnd.uniform(-2.8, 2.8), -6.5 + rnd.randrange(0, 12 if k % 3 else 20) + rnd.uniform(-.05, .05)
        for j in range(3): cyl('jointgrass', (x + rnd.uniform(-.09, .09), y + rnd.uniform(-.03, .03), .09), .03, rnd.uniform(.12, .24), grass, 4, (rnd.uniform(-.4, .4), rnd.uniform(-.4, .4), 0), 0.003).visible_shadow = False
    for k in range(44):                                                          # small stones scattered on the path where the camera looks
        x, y = rnd.uniform(-2.6, 2.6), rnd.uniform(-5, 3.5); r = rnd.uniform(.03, .075); o = ball('pathpebble', (x, y, .012 + r * .3), r, peb[k % 3], ico=1); o.scale = (1, rnd.uniform(.6, 1), rnd.uniform(.4, .6)); o.visible_shadow = False
def set_hq(sh, rnd, cam, nfr, ink):
    """The navy base, built from the user's reference picture: a huge pale stone keep with leaning sides and the brush sign with the
    gull emblem, a red-and-white castle of dark roofs on top, round white towers with green tops and a little town climbing up to it,
    stairs up the middle, a grey-blue brick wall with black dome cannons, tall rock peaks with red lookouts either side. The yard in
    front is detailed dirt (path, pebbles, cracks, tufts) and marines patrol it, so the background is never still."""
    ground('floor', lambda nt, tc: sh_cel(nt, tc, (.7, .55, .38), .32, .1, .4)); yard_detail(rnd, ink)
    stone = brick_mat('keepstone', (.9, .9, .88), 2.2, .9, .5); pale = brick_mat('palestone', (.96, .95, .92), 1.4, .6, .52); bluew = brick_mat('bluebrick', (.56, .68, .84), 1.5, .55, .4)
    white = toon_mat('plaster', (.97, .95, .9), .6); roof = toon_mat('slate', (.1, .15, .27), .32); eave = toon_mat('eave', (.04, .05, .1), .2); red = toon_mat('rail', (.8, .1, .08), .45)
    gold = toon_mat('gold', (1.0, .78, .15), .4); dark = toon_mat('door', (.08, .09, .16), .2); green = (.2, .62, .22); iron = toon_mat('iron', (.07, .07, .09), .12)
    def bastion(x, y, r, h, bush=True):
        t = cyl('bastion', (x, y, h / 2), r, h, pale, 18); inkhull(t, ink, .06); c = cyl('bastioncap', (x, y, h - .1), r * 1.07, .5, white, 18); inkhull(c, ink, .05)
        for k in range(3): wall_quad('slit', x + (k - 1) * r * .5, y - r * (1.0 if k == 1 else .88) - .02, h * .62, .28, .9, dark)
        if bush: puffs(rnd, cam, 1, ((x - .1, x + .1), (y - .1, y + .1), (h + r * .25, h + r * .3)), (r * .7, r * .8), green, .4, 0, nfr, ink)
    def house(x, y, z, k, tall=1.0):
        w, d, h = rnd.uniform(1.7, 2.6), rnd.uniform(1.6, 2.2), rnd.uniform(1.4, 2.3) * tall; b = box('house', (x, y, z + h / 2), (w, d, h), hwall[k % 3]); inkhull(b, ink, .035)
        hiproof((x, y, z + h + .45), w + .5, d + .5, .9, hroof[k % 3], ink, .25); wall_quad('hwin', x + rnd.uniform(-.3, .3), y - d / 2 - .02, z + h * .55, .4, .5, dark)
    hroof = [toon_mat('hroof%d' % k, c, .38) for k, c in enumerate(((.78, .24, .16), (.22, .36, .62), (.7, .32, .2)))]; hwall = [toon_mat('hwall%d' % k, c, .45) for k, c in enumerate(((.97, .93, .84), (.9, .86, .78), (.98, .9, .78)))]
    # --- the wall across the yard: grey-blue brick, black dome cannons on top, a gate in the middle between two round towers
    for s_ in (-1, 1):
        wl = box('yardwall', (s_ * 14.5, 15.2, 1.7), (22, 1.8, 3.4), bluew); inkhull(wl, ink, .06); cp = box('coping', (s_ * 14.5, 15.2, 3.5), (22.3, 2.1, .3), white); inkhull(cp, ink, .04)
        for k in range(4):
            x = s_ * (6.6 + k * 5.2); dm = ball('dome', (x, 15.2, 3.65), .95, iron); dm.scale.z = .8; inkhull(dm, ink, .04); cyl('barrel', (x, 14.3, 3.95), .26, 1.5, iron, 10, (math.radians(80), 0, 0))
        bastion(s_ * 4.6, 15.4, 1.9, 5.4); bastion(s_ * 24, 15.4, 2.6, 6.2)
    # --- the town: three terraces stepping up to the keep, round towers at their corners, little houses, stairs up the middle
    for (y0, y1, zt, hwid) in ((20, 32, 4.6, 20), (32, 44, 8.0, 18), (44, 56, 11.0, 16)):
        for s_ in (-1, 1): t = box('terrace', (s_ * (hwid + 2.6) / 2, (y0 + y1) / 2, zt / 2), (hwid - 2.6, y1 - y0, zt), pale); inkhull(t, ink, .06)      # split left and right of the stair
        for s_ in (-1, 1): bastion(s_ * (hwid - .5), y0 + .6, 2.9, zt + 2.6); bastion(s_ * hwid * .52, y0 + .2, 2.1, zt + 1.5, bush=bool(zt < 9))
        for k in range(14 if zt < 11 else 0): house(rnd.choice((-1, 1)) * rnd.uniform(3.6, hwid - 3.5), rnd.uniform(y0 + 2.2, y1 - 1.5), zt, k)
        for s_ in (-1, 1):                                                       # a packed row right at the terrace edge, tall enough to be seen from the yard
            x = 3.9
            while x < hwid - 4.2:
                if abs(x - hwid * .52) > 2.6: house(s_ * x, y0 + 1.5 + rnd.uniform(0, .5), zt, rnd.randrange(3), rnd.uniform(1.3, 2.1))
                x += rnd.uniform(2.3, 2.9)
        puffs(rnd, cam, 5, ((-hwid + 2, hwid - 2), (y0 + 2, y1 - 2), (zt + .5, zt + .9)), (.7, 1.2), green, .4, 0, nfr, ink)                                # trees between the houses
    stepm, riser = toon_mat('step', (.78, .76, .72), .38), toon_mat('riser', (.42, .42, .46), .25)
    for (ya, yb, za, zb) in ((16.2, 21.5, 0, 4.6), (27, 32.5, 4.6, 8.0), (39, 44.5, 8.0, 11.0)):                                                          # the stair: three flights with pale side walls
        n = 7
        for k in range(n):
            zt_ = za + (zb - za) * (k + 1) / n; st = box('stair', (0, ya + (k + .5) * (yb - ya) / n, zt_ / 2), (4.6, (yb - ya) / n + .02, zt_), stepm); st.visible_shadow = False
            box('riser', (0, ya + k * (yb - ya) / n - .02, zt_ - .06), (4.6, .04, .12), riser).visible_shadow = False
        for s_ in (-1, 1): sw = box('stairwall', (s_ * 2.55, (ya + yb) / 2, (zb + 1.0) / 2), (.5, yb - ya + .4, zb + 1.0), pale); inkhull(sw, ink, .04)
    box('landing', (0, 24.2, 2.3), (4.6, 5.6, 4.6), stepm).visible_shadow = False; box('landing1', (0, 35.7, 4.0), (4.6, 6.6, 8.0), stepm).visible_shadow = False; box('landing2', (0, 50.2, 5.5), (4.6, 11.6, 11.0), stepm).visible_shadow = False
    wall_quad('gate', 0, 55.92, 13.2, 3.0, 4.4, dark); cyl('gatearch', (0, 55.92, 15.4), 1.5, .08, dark, 24, (math.radians(90), 0, 0))
    # --- the keep: leaning sides, the sign, buttresses at its foot, a row of cannon ports and a red rail along its top
    kp = prism('keep', 56, 70, 11, 26, 15.5, 12.2, stone); inkhull(kp, ink, .09)
    wall_quad('sign', 0, 55.9, 20.0, 20.5, 5.33, flat_card_mat(navy_sign(), (.012, .012, .02)))
    for k in range(9):
        if k == 4: continue
        x = (k - 4) * 3.3; bt = prism('buttress', 54.6, 56.1, 11, 16.4 - abs(k - 4) * .12, .62, .34, white); bt.location.x = x; inkhull(bt, ink, .04)
    for k in range(8): cyl('port', ((k - 3.5) * 2.9, 55.93, 24.2), .62, .1, dark, 14, (math.radians(90), 0, 0)); cyl('gun', ((k - 3.5) * 2.9, 55.3, 24.15), .3, 1.5, iron, 10, (math.radians(84), 0, 0))       # a gun in every port
    for k in range(10):
        if k not in (4, 5): wall_quad('keepwin', (k - 4.5) * 2.75, 55.9, 13.6, .7, 1.5, dark)                                                              # a row of windows low on the keep
    rl = box('toprail', (0, 63, 26.35), (25.4, 14.8, .7), red); inkhull(rl, ink, .05)
    for s_ in (-1, 1): tr = box('turret', (s_ * 11.2, 57.6, 27.9), (2.3, 2.3, 3.2), white); inkhull(tr, ink, .05); hiproof((s_ * 11.2, 57.6, 30.0), 3.3, 3.3, 1.5, hroof[0], ink, .1)
    # --- the castle on top: white storeys with red posts and rails under dark curved roofs, a gold finial
    z = 26.7
    for i, (w, d, h) in enumerate(((16, 9, 3.4), (11.5, 7, 3.0), (7.5, 5, 2.6))):
        t_ = box('storey', (0, 63, z + h / 2), (w, d, h), white); inkhull(t_, ink, .05); box('redband', (0, 63, z + h - .35), (w + .12, d + .12, .5), red); box('redfoot', (0, 63, z + .3), (w + .5, d + .5, .6), red)
        for k in range(int(w / 1.6) + 1): box('redpost', (-w / 2 + k * w / int(w / 1.6), 63 - d / 2 - .1, z + h / 2), (.26, .2, h), red)
        for k in range(int(w / 3.2)): wall_quad('cwin', -w / 2 + (k + .5) * w / int(w / 3.2), 63 - d / 2 - .06, z + h * .5, .8, h * .42, dark)
        ev = box('eave', (0, 63, z + h + .18), (w + 3.0, d + 3.0, .36), eave); inkhull(ev, ink, .04); hiproof((0, 63, z + h + .36 + .8), w + 2.4, d + 2.4, 1.6, roof, ink, .58)
        gb = cone((0, 63 - d / 2 - 1.0, z + h + 1.0), 1.5, 1.6, roof, 3, rot=(0, 0, math.radians(90))); gb.scale = (1, .5, 1)                                       # a little gable on the front of each roof
        for s_ in (-1, 1): cone((s_ * (w / 2 + 1.6), 63 - d / 2 - 1.6, z + h + .75), .32, 1.7, eave, 5, rot=(math.radians(-28), s_ * math.radians(38), 0))
        z += h + 1.5
    hiproof((0, 63, z + 1.4), 6.4, 4.4, 3.4, roof, ink, .05); cone((0, 63, z + 4.0), .32, 2.2, gold, 8)
    # --- rock peaks either side, each with a red lookout and a flag; mist round their feet
    rock, rock2, rock3 = toon_mat('peak', (.74, .6, .42), .34), toon_mat('peak2', (.58, .44, .3), .3), toon_mat('peak3', (.86, .74, .56), .38); flagm = toon_mat('flag', (.1, .11, .16), .2)
    for (px_, py_, pr_, ph_, m_) in ((-29, 58, 11.5, 41, rock), (-17.5, 47, 5.2, 25, rock2), (30, 60, 12, 38, rock), (18.5, 49, 5.2, 23, rock2), (-44, 76, 12, 26, rock2), (45, 78, 13, 24, rock2)):
        pk = cyl('peak', (px_, py_, ph_ / 2), pr_, ph_, m_, 7, r2=pr_ * .2); pk.rotation_euler[2] = rnd.uniform(0, 1); inkhull(pk, ink, .09)
        sh2 = cyl('shoulder', (px_ + pr_ * .3, py_ - pr_ * .25, ph_ * .3), pr_ * .62, ph_ * .6, rock2 if m_ is rock else rock, 6, r2=pr_ * .1); sh2.rotation_euler[2] = rnd.uniform(0, 1); inkhull(sh2, ink, .07)
        for j in range(4):                                                       # crags and ledges: buttresses of rock climbing the peak, so it is not a smooth cone
            a = rnd.uniform(0, 6.28); hh = ph_ * rnd.uniform(.3, .82); rr = pr_ * rnd.uniform(.22, .4); cg = cyl('crag', (px_ + math.cos(a) * pr_ * .42, py_ + math.sin(a) * pr_ * .34 - pr_ * .12, hh / 2), rr, hh, (rock2, rock, rock3)[j % 3], 5, r2=rr * .18); cg.rotation_euler = (rnd.uniform(-.07, .07), rnd.uniform(-.07, .07), rnd.uniform(0, 2)); inkhull(cg, ink, .07)
        cap = cyl('peakcap', (px_, py_, ph_ * .86), pr_ * .36, ph_ * .28, rock3, 7, r2=pr_ * .21); cap.rotation_euler[2] = rnd.uniform(0, 1); inkhull(cap, ink, .06)      # a shoulder, so it is not a plain cone
        if ph_ > 22.5:
            dk_ = box('lkdeck', (px_, py_, ph_ + .2), (3.0, 3.0, .3), red); inkhull(dk_, ink, .04); hiproof((px_, py_, ph_ + 3.1), 3.9, 3.9, 1.3, roof, ink, .3)                # an open red frame: deck, four posts, rails
            for ax in (-1, 1):
                for ay in (-1, 1): box('lkpost', (px_ + ax * 1.2, py_ + ay * 1.2, ph_ + 1.4), (.2, .2, 2.4), red)
                box('lkrail', (px_, py_ + ax * 1.2, ph_ + 1.1), (2.6, .12, .14), red); box('lkrail', (px_ + ax * 1.2, py_, ph_ + 1.1), (.12, 2.6, .14), red); box('lkrail2', (px_, py_ + ax * 1.2, ph_ + 2.3), (2.6, .12, .14), red)
            box('fpole', (px_ + .9, py_, ph_ + 5.2), (.12, .12, 3.6), iron); fl = cone((px_ + 1.9, py_, ph_ + 6.3), .8, 2.0, flagm, 3, rot=(0, math.radians(90), 0)); fl.scale.y = .08
    puffs(rnd, cam, 7, ((-40, -12), (40, 62), (1.5, 5)), (3.5, 6), (1, 1, 1), .75, 0, nfr, ink); puffs(rnd, cam, 7, ((12, 40), (40, 62), (1.5, 5)), (3.5, 6), (1, 1, 1), .75, 0, nfr, ink)
    puffs(rnd, cam, 10, ((-90, 90), (85, 150), (26, 60)), (8, 15), (1, 1, 1), .65, 1.5, nfr, ink)                                         # big white clouds behind
    # --- yard dressing
    blue, whitem = toon_mat('banner', (.16, .3, .66), .3), toon_mat('white', (.95, .95, .97), .3)
    for x in (-11, -8, 8, 11): p = box('pole', (x, 10.5, 3.5), (.16, .16, 7), iron); b = box('ban', (x + .75, 10.5, 5.6), (1.3, .05, 2.6), blue); box('stripe', (x + .75, 10.46, 5.6), (1.3, .05, .35), whitem)
    for x, y in ((-4.9, 10.6), (-5.6, 11.0), (5.0, 10.7), (5.8, 11.1), (-7.9, 11.2), (7.9, 11.4)): put('wooden_crate_01', (x, y, 0), rnd.uniform(.7, 1.0), rnd.uniform(0, 1.5))
    for x, y in ((-4.2, 11.4), (4.3, 11.5), (-8.7, 10.0), (8.7, 10.1)): put('barrel_03', (x, y, 0), 1.05, rnd.uniform(0, 3))
    for x in (-10.5, -3.4, 3.4, 10.5): put('street_lamp_01', (x, 12.6, 0), 4.6, 0)
    sea(-.6, (.04, .2, .45))
    for k, (x, a_) in enumerate(((-5.4, [['hips', 0.0]]), (-3.5, [['salute', .5, 1.6]]), (3.5, [['pocket', 0.0], ['nod', .8, .6]]), (5.4, [['cross', 0.0]]))):                # guards by the gate: rigs that shift and breathe, not frozen cards
        toon(dict(look='marine', x=x, y=9.4, acts=a_), cam, KEYDIR[0], nfr, ink, 20.5 + k * 3.3)
    # patrols: two files of marines marching across the yard in opposite directions (user: "have the soldiers walking in the background so it's active")
    for k, x in enumerate((-5.2, -3.3, -1.1, 1.4)): toon(dict(look='marine', face=1, x=x, y=5.4, acts=[['walk', -1.2, 1, 1.05]]), cam, KEYDIR[0], nfr, ink, 3.1 + k * 1.7)
    for k, x in enumerate((5.6, 3.5, 1.5, -1.2)): toon(dict(look='marine', face=-1, x=x, y=7.2, acts=[['walk', -1.2, 1, 1.05]]), cam, KEYDIR[0], nfr, ink, 9.3 + k * 2.3)
def set_elders(sh, rnd, cam, nfr, ink):
    fm = bpy.data.materials.new('halltiles'); ntf = nodes(fm); tcf = N(ntf, 'ShaderNodeTexCoord'); ck = N(ntf, 'ShaderNodeTexChecker'); L(ntf, tcf.outputs['Object'], ck.inputs['Vector']); ck.inputs['Scale'].default_value = .62
    ck.inputs['Color1'].default_value = (.05, .06, .3, 1); ck.inputs['Color2'].default_value = (.12, .14, .5, 1); tf = N(ntf, 'ShaderNodeBsdfToon'); L(ntf, ck.outputs['Color'], tf.inputs['Color']); finish(ntf, addsh(ntf, tf.outputs[0], emission(ntf, ck.outputs['Color'], .3)))
    plane('floor', (0, 0, 0), 60, 60, fm); plane('carpet', (0, 1.5, .01), 4.5, 30, toon_mat('carpet', (.1, .42, .22), .3))       # checkered marble, a green runner with gold edges and a row of diamonds
    for s_ in (-1, 1): plane('carpetedge', (s_ * 2.05, 1.5, .012), .22, 30, toon_mat('carpetgold', (.85, .62, .14), .35))
    for k in range(-9, 9): dm_ = plane('diamond', (0, k * 1.5 + .4, .013), .7, .7, toon_mat('carpetdia', (.06, .3, .15), .25)); dm_.rotation_euler[2] = math.radians(45)
    wall = tex_mat('hallwall', 'marble_01', (.07, .06, .2), 4, .3, .4, .12); box('wall', (0, 8, 7), (44, .5, 14), wall)
    for s_ in (-1, 1): box('sidewall', (s_ * 16, 0, 7), (.5, 30, 14), wall)
    box('ceiling', (0, 0, 14), (44, 30, .4), wall)
    glass = emit_mat('glass', (.55, .82, 1.0), 1.35); gold = toon_mat('gold', (.55, .42, .12), .12); bar = emit_mat('winbar', (.04, .05, .2), 1)
    shm = bpy.data.materials.new('shaft'); nts = nodes(shm); trs = N(nts, 'ShaderNodeBsdfTransparent'); finish(nts, mixsh(nts, .08, trs.outputs[0], emission(nts, (.62, .88, 1.0), 1.2)))
    for k in range(-4, 5):
        x = k * 3.1; box('win', (x, 7.7, 4.5), (2.0, .08, 7.4), glass)
        bpy.ops.mesh.primitive_cylinder_add(radius=1.0, depth=.08, location=(x, 7.7, 8.2), rotation=(math.radians(90), 0, 0)); bpy.context.object.data.materials.append(glass)
        sf = box('shaft', (x + .5, 5.5, 3.2), (1.7, 5.6, .02), shm); sf.rotation_euler = (math.radians(48), 0, math.radians(-8)); sf.visible_shadow = False      # light pouring in: short, so it stays behind the figures
        box('mullion', (x, 7.63, 4.5), (.1, .06, 7.4), bar); [box('transom', (x, 7.63, zz), (2.0, .06, .1), bar) for zz in (2.4, 4.4, 6.4)]                   # window bars, so the glass is not one white hole
        pool = plane('pool', (x + .7, 3.4, .014), 1.6, 2.6, shm); pool.rotation_euler[2] = math.radians(-8)                                               # the light landing on the floor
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

# ======================= OP10 sets, built from the user's references =======================
# future: docs/ref/op10/future_island_city.jpg + future_island_sky.jpg (a retro-future city: glass domes on gold saucers, striped poles,
# floating gold ring chains, a pink bulb tower, blue domed towers, a block tower, a controller sign, palms; a cloud column with the lab
# dome on top). lab: docs/ref/op10/lab_ref.webp (a teal industrial lab: green egg capsules on hose feet, hazard-striped machines, cyan
# light strips, a bolted porthole, a robot arm, pipes overhead, mist). User: "they shouldn't ever be low poly. Same for the background."
def tube_curve(name, pts, r, mat, ink=None, res=4):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = res; cu.use_fill_caps = True; sp = cu.splines.new('NURBS'); sp.points.add(len(pts) - 1)
    for p_, q in zip(sp.points, pts): p_.co = (*q, 1)
    sp.use_endpoint_u = True; sp.order_u = min(4, len(pts))
    o = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(o); o.data.materials.append(mat)
    if ink: o.data.materials.append(ink); sm = o.modifiers.new('ink', 'SOLIDIFY'); sm.thickness = r * .25; sm.use_flip_normals = True; sm.material_offset = 1; sm.offset = 1
    return o
def torus(name, loc, R_, r_, mat, rot=(0, 0, 0), seg=40):
    bm = bmesh.new(); vs = []
    for i in range(seg):
        a = i / seg * 2 * math.pi
        for j in range(10): b = j / 10 * 2 * math.pi; vs.append(bm.verts.new(((R_ + r_ * math.cos(b)) * math.cos(a), (R_ + r_ * math.cos(b)) * math.sin(a), r_ * math.sin(b))))
    for i in range(seg):
        for j in range(10): bm.faces.new([vs[i * 10 + j], vs[((i + 1) % seg) * 10 + j], vs[((i + 1) % seg) * 10 + (j + 1) % 10], vs[i * 10 + (j + 1) % 10]])
    return _mesh_obj(name, bm, loc, mat, rot, smooth=True)
def stripe_mat(name, c1, c2, k=2.2, slant=.6):
    if name in _TM: return _TM[name]
    m = bpy.data.materials.new(name); nt = nodes(m); tc = N(nt, 'ShaderNodeTexCoord'); xyz = N(nt, 'ShaderNodeSeparateXYZ'); L(nt, tc.outputs['Object'], xyz.inputs[0])
    at = mth(nt, 'ARCTAN2', xyz.outputs['Y'], xyz.outputs['X']); f = mth(nt, 'FRACT', mth(nt, 'ADD', mth(nt, 'MULTIPLY', xyz.outputs['Z'], k), mth(nt, 'MULTIPLY', at, slant)))
    c = mixrgb(nt, mth(nt, 'GREATER_THAN', f, .5), vivid(c1), vivid(c2)); t = N(nt, 'ShaderNodeBsdfToon'); L(nt, c, t.inputs['Color']); t.inputs['Size'].default_value = .62
    finish(nt, addsh(nt, t.outputs[0], emission(nt, c, .42))); _TM[name] = m; return m
def glass_mat(name, col=(.7, .9, 1.0), a=.78):
    m = bpy.data.materials.new(name); nt = nodes(m); tr = N(nt, 'ShaderNodeBsdfTransparent'); lw = N(nt, 'ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .35
    e = emission(nt, col, .9); finish(nt, mixsh(nt, mth(nt, 'MAXIMUM', 1 - a, mth(nt, 'MULTIPLY', lw.outputs['Facing'], .8)), tr.outputs[0], e)); return m

# ======================= the living world (docs/ref/op10/creator_living_world.mp4): buildings bounce to the beat, windows light up in
# waves and flicker, signs blink, round towers turn, rings spin, balloons bob, lights pool on the ground =======================
LIVE = dict(nfr=1, beat=60 / 96)          # set per shot by the jungle/lab builders; the music bed runs at 96 BPM
def emit_strength(m):
    for n_ in m.node_tree.nodes:
        if n_.type == 'EMISSION': return n_.inputs['Strength']
def anim_emit(m, base, amp, period, phase=0.0, kind='pulse'):
    """Key a material's emission strength over the shot: 'pulse' (smooth glow), 'flicker' (lights catching), 'wave' (off, then on and staying on)."""
    st = emit_strength(m); nfr = LIVE['nfr']
    if st is None: return
    for f in range(1, nfr + 1, 2):
        t = (f - 1) / FPS
        if kind == 'pulse': v = base + amp * (.5 + .5 * math.sin((t / period + phase) * 2 * math.pi))
        elif kind == 'flicker': v = base + amp * (1 if math.sin(t * 37 + phase * 11) + math.sin(t * 13 + phase * 5) > -.3 else .15)
        else: v = base * .15 + (base + amp - base * .15) * min(1, max(0, (t - phase) / .25))
        st.default_value = v; st.keyframe_insert('default_value', frame=f)
def live_group(fn, x, y, bounce=.035, spin=0.0, phase=0.0):
    """Build something with fn(), gather what it made under one empty at its foot, and key a squash-and-stretch bounce on the beat
    (and an optional slow turn), so the city moves like the reference's."""
    before = set(bpy.data.objects); fn(); new = [o for o in bpy.data.objects if o not in before and o.parent is None]
    e = bpy.data.objects.new('livegroup', None); bpy.context.scene.collection.objects.link(e); e.location = (x, y, 0)
    for o in new: o.parent = e; o.matrix_parent_inverse = e.matrix_world.inverted()
    nfr, beat = LIVE['nfr'], LIVE['beat']
    for f in range(1, nfr + 1, 2):
        t = (f - 1) / FPS; b = (t / beat + phase) % 1.0; pop = math.exp(-b * 6) * math.sin(b * math.pi * 2.5)
        e.scale = (1 - bounce * .5 * pop, 1 - bounce * .5 * pop, 1 + bounce * pop); e.keyframe_insert('scale', frame=f)
        if spin: e.rotation_euler[2] = spin * t; e.keyframe_insert('rotation_euler', frame=f)
    return e
def light_pool(x, y, r, col, strength=.8):
    """A soft glowing pool of light on the ground (under lamps, in front of doors, round glowing tanks)."""
    m = bpy.data.materials.new('pool'); nt = nodes(m); tc = N(nt, 'ShaderNodeTexCoord'); gr = N(nt, 'ShaderNodeTexGradient'); gr.gradient_type = 'SPHERICAL'
    mp = N(nt, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / r, 1 / r, 1); L(nt, tc.outputs['Object'], mp.inputs['Vector']); L(nt, mp.outputs['Vector'], gr.inputs['Vector'])
    tr = N(nt, 'ShaderNodeBsdfTransparent'); add = N(nt, 'ShaderNodeAddShader'); L(nt, tr.outputs[0], add.inputs[0]); L(nt, emission(nt, col, strength), add.inputs[1])
    finish(nt, mixsh(nt, gr.outputs['Fac'], tr.outputs[0], add.outputs[0]));
    o = cyl('lightpool', (x, y, .02), r, .002, m, 40); o.visible_shadow = False; return o
def windows_ring(x, y, z, r, n, h, mat):
    if emit_strength(mat) is not None and LIVE['nfr'] > 1:   # every ring of windows gets its own lights: some switch on in a wave, some flicker
        mat = mat.copy(); k_ = random.random(); anim_emit(mat, .5, 1.1, 1.0, k_ * 1.2, 'wave' if k_ < .5 else 'flicker')
    for k in range(n):
        a = k / n * 2 * math.pi; w_ = box('win', (x + math.cos(a) * r, y + math.sin(a) * r, z), (.06, 2 * math.pi * r / n * .45, h), mat); w_.rotation_euler[2] = a; w_.visible_shadow = False
def palm2(x, y, h, rnd, ink):
    """A smooth palm: a curving ringed trunk and drooping fronds made of many leaflets."""
    trunk, ring_, leaf, leaf2 = toon_mat('palmtrunk', (.6, .4, .22), .32), toon_mat('palmring', (.42, .26, .12), .25), toon_mat('palmleaf', (.14, .66, .3), .42), toon_mat('palmleaf2', (.08, .48, .22), .35)
    lean = rnd.uniform(-.25, .25); pts = [(x + math.sin(lean) * h * (t ** 1.6), y, h * t) for t in np.linspace(0, 1, 6)]
    tube_curve('palmtrunk', pts, .24, trunk, ink)
    for k in range(1, 9):
        t = k / 9; cyl('palmband', (x + math.sin(lean) * h * (t ** 1.6), y, h * t), .27, .07, ring_, 16, sm=True)
    tx, tz = x + math.sin(lean) * h, h; ball('coconut', (tx + .15, y - .1, tz - .25), .18, toon_mat('coconut', (.35, .22, .1), .25)); ball('coconut', (tx - .12, y - .14, tz - .3), .17, toon_mat('coconut', (.35, .22, .1), .25))
    for k in range(9):
        a = k / 9 * 2 * math.pi + rnd.uniform(-.15, .15); L_ = rnd.uniform(2.0, 2.6); spine = [(tx + math.cos(a) * L_ * u, y + math.sin(a) * L_ * u, tz + .5 * u - 1.6 * u * u) for u in np.linspace(0, 1, 8)]
        tube_curve('frond', spine, .035, leaf2)
        for j in range(1, 8):
            u = j / 8; c_ = spine[j]; ln_ = .55 * math.sin(u * math.pi) + .15
            for s_ in (-1, 1):
                b_ = a + s_ * 1.3; tip = (c_[0] + math.cos(b_) * ln_, c_[1] + math.sin(b_) * ln_, c_[2] - .25 - .2 * u)
                bm = bmesh.new(); v = [bm.verts.new(c_), bm.verts.new(((c_[0] + tip[0]) / 2 + math.cos(a) * .08, (c_[1] + tip[1]) / 2 + math.sin(a) * .08, (c_[2] + tip[2]) / 2 + .03)), bm.verts.new(tip), bm.verts.new(((c_[0] + tip[0]) / 2 - math.cos(a) * .08, (c_[1] + tip[1]) / 2 - math.sin(a) * .08, (c_[2] + tip[2]) / 2))]
                bm.faces.new(v); o = _mesh_obj('leaflet', bm, (0, 0, 0), leaf if (j + (s_ > 0)) % 2 else leaf2); o.visible_shadow = False
def dome_saucer(x, y, s_, rnd, ink):
    """A glass dome on a gold saucer, on a red-and-white striped pole, with a little town inside (the reference's signature building)."""
    gold, gold2 = toon_mat('gold', (1.0, .78, .2), .45), toon_mat('golddark', (.85, .55, .12), .35); pole = stripe_mat('barber', (.9, .16, .14), (.98, .96, .92))
    c = cyl('pole', (x, y, 4 * s_), .55 * s_, 8 * s_, pole, 32, sm=True); inkhull(c, ink, .05)
    for k in range(3): torus('polering', (x, y, (1.5 + k * 2.4) * s_), .58 * s_, .09 * s_, gold)
    sc_ = cyl('saucer', (x, y, 8.3 * s_), 3.8 * s_, .7 * s_, gold, 48, sm=True, r2=3.3 * s_); inkhull(sc_, ink, .07); torus('saucerrim', (x, y, 8.0 * s_), 3.75 * s_, .14 * s_, gold2)
    cyl('saucerbelly', (x, y, 7.7 * s_), 2.6 * s_, .5 * s_, gold2, 40, sm=True, r2=1.0 * s_)
    for k in range(4): b = box('minihouse', (x + rnd.uniform(-1.6, 1.6) * s_, y + rnd.uniform(-1.2, 1.2) * s_, 9.2 * s_), (.7 * s_, .7 * s_, rnd.uniform(.8, 1.8) * s_), toon_mat('minih%d' % (k % 3), ((.95, .6, .3), (.4, .7, .95), (.95, .9, .8))[k % 3], .4)); inkhull(b, ink, .03)
    puffs(rnd, None, 2, ((x - 1.5 * s_, x + 1.5 * s_), (y - 1, y + 1), (9 * s_, 9.3 * s_)), (.5 * s_, .7 * s_), (.2, .62, .3), .4, 0, 1, ink)
    d = ball('glassdome', (x, y, 8.6 * s_), 3.3 * s_, glass_mat('glass_d')); d.scale.z = .95; d.visible_shadow = False
    ball('glint', (x - 1.4 * s_, y - 2.3 * s_, 10.6 * s_), .35 * s_, emit_mat('glint', (1, 1, 1), 1.6)).scale = (1, .3, 1.6)
def blue_tower(x, y, h, rnd, ink):
    blue, blue2, white, gold = toon_mat('tblue', (.2, .42, .9), .4), toon_mat('tblue2', (.12, .26, .7), .32), toon_mat('twhite', (.95, .96, 1), .5), toon_mat('gold', (1.0, .78, .2), .45)
    c = cyl('btower', (x, y, h / 2), 2.0, h, blue, 40, sm=True); inkhull(c, ink, .06)
    for k in range(int(h / 2.2)): windows_ring(x, y, 1.4 + k * 2.2, 2.02, 14, .8, emit_mat('twin', (.8, .95, 1), .9)); torus('band', (x, y, 2.4 + k * 2.2), 2.03, .07, white)
    cyl('btcap', (x, y, h + .2), 2.6, .5, white, 40, sm=True); d = ball('btdome', (x, y, h + .3), 2.3, blue2); inkhull(d, ink, .05)
    for k in range(8): a = k / 8 * 2 * math.pi; p_ = ball('porthole', (x + math.cos(a) * 2.0, y + math.sin(a) * 2.0, h + 1.2), .3, white); torus('portring', (x + math.cos(a) * 2.05, y + math.sin(a) * 2.05, h + 1.2), .3, .06, gold, (math.pi / 2, 0, a + math.pi / 2))
    cyl('antenna', (x, y, h + 3.2), .08, 1.6, white, 12); ball('antennatip', (x, y, h + 4.1), .25, toon_mat('tred', (.95, .25, .25), .5))
def bulb_tower(x, y, ink):
    pink, pink2, white = toon_mat('tpink', (.92, .38, .7), .45), toon_mat('tpink2', (.75, .22, .55), .35), toon_mat('twhite', (.95, .96, 1), .5)
    c = cyl('bneck', (x, y, 4), 1.3, 8, pink2, 32, sm=True, r2=.9); inkhull(c, ink, .05); b = ball('bulb', (x, y, 11), 4.0, pink); inkhull(b, ink, .08)
    for k in range(3): torus('bulbband', (x, y, 9 + k * 1.6), 4.0 * math.cos(math.asin(min(.99, abs(9 + k * 1.6 - 11) / 4.0))), .1, white)
    c = cyl('spire', (x, y, 16), .5, 2.5, pink2, 24, sm=True, r2=.3); inkhull(c, ink, .04)
def block_tower(x, y, ink, rnd):
    ora, yel, dark = toon_mat('torange', (.98, .55, .22), .42), toon_mat('tyellow', (1.0, .82, .35), .45), emit_mat('tslot', (.12, .14, .3), 1)
    z = 0
    for k, (w, d, h) in enumerate(((3.2, 3.2, 4), (2.6, 2.6, 3.4), (3.4, 2.2, 1.6), (1.6, 1.6, 3), (2.6, 1.8, 1.4))):
        b = box('block', (x + (k % 2) * .4, y, z + h / 2), (w, d, h), ora if k % 2 == 0 else yel); inkhull(b, ink, .05)
        for j in range(3): box('slot', (x + (k % 2) * .4 - w * .3 + j * w * .3, y - d / 2 - .02, z + h * .6), (w * .18, .05, h * .3), dark)
        z += h
def controller_sign(x, y, z, ink):
    body = box('controller', (x, y, z), (4.4, .6, 1.9), toon_mat('cpurple', (.62, .32, .85), .45)); bv = body.modifiers.new('bevel', 'BEVEL'); bv.width = .5; bv.segments = 6; inkhull(body, ink, .05)
    wht, red = toon_mat('cwhite', (.98, .98, 1), .5), toon_mat('cred', (.9, .2, .3), .5)
    box('dpadh', (x - 1.2, y - .32, z), (.9, .08, .28), wht); box('dpadv', (x - 1.2, y - .32, z), (.28, .08, .9), wht)
    for (ox, oz) in ((1.0, .3), (1.4, 0), (1.0, -.3), (.6, 0)): cyl('cbtn', (x + ox, y - .33, z + oz), .14, .08, red, 16, (math.pi / 2, 0, 0))
    box('signpost', (x, y + .1, z / 2), (.25, .25, z), toon_mat('tgrey', (.6, .62, .7), .35))
def ring_chain(pts, gold):
    for i in range(len(pts) - 1):
        a, b = pts[i], pts[i + 1]; ang = math.atan2(b[1] - a[1], b[0] - a[0]); o = torus('chainring', a, .6, .1, gold, (math.pi / 2, 0, ang + (math.pi / 2 if i % 2 else 0)), 28)
        for f in (1, max(2, LIVE['nfr'])): o.rotation_euler[1] = (f / FPS) * 2.2 + i * .4; o.keyframe_insert('rotation_euler', frame=f)      # each ring turns as the chain floats
PASTEL = ((.35, .78, .85), (.98, .55, .45), (1.0, .82, .38), (.66, .55, .92), (.45, .62, .98), (.55, .85, .55), (.98, .62, .8))
def fut_building(x, y, rnd, ink, kind=None, h=None):
    """One retro-future building, smooth and dressed: round tower with disc floors, rounded block with portholes and a roof dome,
    kiosk with a striped awning and a round sign, or a stacked capsule tower."""
    kind = kind or rnd.choice(('round', 'block', 'kiosk', 'capsule', 'round', 'block'))
    c1, c2 = rnd.sample(PASTEL, 2); m1, m2 = toon_mat('fb%d%d%d' % tuple(int(v * 9) for v in c1), c1, .42), toon_mat('fb%d%d%d' % tuple(int(v * 9) for v in c2), c2, .42)
    white, gold, win = toon_mat('twhite', (.95, .96, 1), .5), toon_mat('gold', (1.0, .78, .2), .45), emit_mat('fwin', (.75, .95, 1), .9)
    h = h or rnd.uniform(4, 11)
    if kind == 'round':
        r = rnd.uniform(1.2, 2.2); c = cyl('fround', (x, y, h / 2), r, h, m1, 40, sm=True); inkhull(c, ink, .05)
        for k in range(int(h / 1.6)):
            z = 1.0 + k * 1.6; d = cyl('fdisc', (x, y, z), r * 1.22, .18, m2 if k % 2 else white, 40, sm=True); inkhull(d, ink, .03); windows_ring(x, y, z + .7, r + .02, 12, .55, win)
        b = ball('froof', (x, y, h), r * 1.02, m2); b.scale.z = .6; inkhull(b, ink, .04); cyl('fant', (x, y, h + r * .6 + .6), .06, 1.2, white, 10); ball('fanttip', (x, y, h + r * .6 + 1.25), .16, emit_mat('fred', (1, .3, .3), 1.4))
    elif kind == 'block':
        w, d_ = rnd.uniform(2.2, 3.6), rnd.uniform(2, 3); b = box('fblock', (x, y, h / 2), (w, d_, h), m1); bv = b.modifiers.new('bevel', 'BEVEL'); bv.width = .35; bv.segments = 5; inkhull(b, ink, .05)
        box('fstripe', (x, y - d_ / 2 - .01, h * .25), (w * .98, .04, .35), m2); box('fstripe2', (x, y - d_ / 2 - .01, h * .75), (w * .98, .04, .2), m2)
        for k in range(int(h / 1.4)):
            for j in range(3): xx = x - w * .3 + j * w * .3; cyl('fport', (xx, y - d_ / 2 - .03, 1.2 + k * 1.4), .26, .06, win, 20, (math.pi / 2, 0, 0)); torus('fportr', (xx, y - d_ / 2 - .05, 1.2 + k * 1.4), .28, .05, white, (math.pi / 2, 0, 0), 24)
        dm = ball('fbdome', (x, y, h), min(w, d_) * .42, m2); inkhull(dm, ink, .04)
    elif kind == 'kiosk':
        h = rnd.uniform(2.4, 3.2); c = cyl('fkiosk', (x, y, h / 2), 1.4, h, m1, 32, sm=True); inkhull(c, ink, .04)
        aw = cyl('fawning', (x, y, h + .25), 1.9, .6, stripe_mat('awn%d' % int(c2[0] * 9), c2, (.98, .97, .94), 0, 4), 32, sm=True, r2=1.2); inkhull(aw, ink, .04)
        cyl('fkwin', (x, y - .02, h * .55), 1.42, h * .35, win, 32, sm=True)
        sgn = cyl('fsign', (x, y - .3, h + 1.4), .7, .16, m2, 32, (math.pi / 2, 0, 0), sm=True); inkhull(sgn, ink, .03); torus('fsignring', (x, y - .4, h + 1.4), .7, .07, gold, (math.pi / 2, 0, 0), 32)
        ball('fsigndot', (x, y - .42, h + 1.4), .3, white).scale.y = .3
    else:
        z = 0
        for k in range(3):
            r = rnd.uniform(1.0, 1.6); hh = rnd.uniform(1.6, 2.6); e = ball('fcap', (x, y, z + hh / 2 + .3), r, m1 if k % 2 == 0 else m2); e.scale.z = hh / (2 * r); inkhull(e, ink, .04)
            torus('fcapband', (x, y, z + hh / 2 + .3), r * 1.02, .08, gold); windows_ring(x, y, z + hh / 2 + .3, r * 1.0, 10, .35, win); z += hh
        cyl('fcapspire', (x, y, z + .9), .25, 1.6, white, 16, sm=True, r2=.05)
def city_fill(rnd, ink):
    """Fill the space behind the plaza with MORE of the detailed reference buildings (glass domes on gold saucers, blue domed towers,
    bulb towers, block towers, kiosks), not generic shapes (user: the generic filler looked worse than the hero buildings)."""
    for j, (x, y, k) in enumerate(((-5.6, 14.5, .55), (6.2, 15.5, .6), (11.5, 21, .7), (-12, 16, .6), (2.5, 31, .75))): live_group(lambda x=x, y=y, k=k: dome_saucer(x, y, k, rnd, ink), x, y, .03, .25 * (1 if j % 2 else -1), j * .17)
    for j, (x, y, h) in enumerate(((8.5, 30, 12), (-4.5, 31, 15), (-14, 34, 10))): live_group(lambda x=x, y=y, h=h: blue_tower(x, y, h, rnd, ink), x, y, .025, .12, .3 + j * .21)
    live_group(lambda: bulb_tower(-8.5, 42, ink), -8.5, 42, .05, 0, .5); live_group(lambda: block_tower(11, 13.5, ink, rnd), 11, 13.5, .04, 0, .1)
    for j, (x, y) in enumerate(((-3.6, 11), (3.8, 11.5), (-8.2, 12))): live_group(lambda x=x, y=y: fut_building(x, y, rnd, ink, 'kiosk'), x, y, .06, 0, j * .33)
    gold = toon_mat('gold', (1.0, .78, .2), .45)
    for (x, y) in ((-9.5, 10.5), (9.2, 10)):                              # more star poles
        st = cyl('starpole', (x, y, 2.8), .28, 5.6, toon_mat('tred', (.95, .25, .25), .5), 24, sm=True, r2=.1); inkhull(st, ink, .04); torus('starring', (x, y, 4.8), .8, .12, gold)
        star = [(math.cos(math.radians(90 + 36 * k)) * (1 if k % 2 == 0 else .45), math.sin(math.radians(90 + 36 * k)) * (1 if k % 2 == 0 else .45)) for k in range(10)]
        bm = bmesh.new(); vv = [bm.verts.new((a * .7, 0, b * .7)) for a, b in star]; bm.faces.new(vv); so = _mesh_obj('star', bm, (x, y, 6.2), toon_mat('starg', (1, .82, .25), .55)); so.modifiers.new('sol', 'SOLIDIFY').thickness = .2; inkhull(so, ink, .03)
    white = toon_mat('twhite', (.95, .96, 1), .5)
    for k in range(6):                                                    # a few floating balloons
        x, y, z = rnd.uniform(-12, 12), rnd.uniform(18, 32), rnd.uniform(10, 16); col = rnd.choice(PASTEL)
        def bal(x=x, y=y, z=z, col=col, k=k):
            b = ball('balloon', (x, y, z), .9, toon_mat('bal%d' % k, col, .5)); b.scale.z = 1.2; inkhull(b, ink, .03); cyl('balstring', (x, y, z - 1.7), .02, 1.4, white, 6); cyl('balbasket', (x, y, z - 2.5), .28, .3, gold, 16, sm=True)
        e = live_group(bal, x, y, 0, 0)
        for f in range(1, LIVE['nfr'] + 1, 3): e.location.z = .35 * math.sin((f / FPS) * 1.7 + k); e.keyframe_insert('location', frame=f)     # bobbing
    for s_ in (-1, 1):                                                    # hedges and lamp posts lining the plaza edge
        for k in range(5):
            x = s_ * (3.2 + k * 1.7); hd = ball('hedge', (x, 9.2, .45), .6, toon_mat('hedge', (.16, .55, .28), .38)); hd.scale = (1.3, .8, .75); inkhull(hd, ink, .03)
            cyl('lamp', (x + s_ * .8, 8.8, 1.4), .07, 2.8, white, 12); lg_ = emit_mat('lampg', (1, .95, .8), 1.3); ball('lampglobe', (x + s_ * .8, 8.8, 2.9), .25, lg_); anim_emit(lg_, 1.0, .8, 1.6, rnd.random(), 'pulse')
            light_pool(x + s_ * .8, 8.8, 1.3, (1, .9, .6), .5)
def set_jungle(sh, rnd, cam, nfr, ink):
    LIVE['nfr'] = nfr
    """The future island: a plaza in a retro-future city (see the header above)."""
    tm = bpy.data.materials.new('plaza'); nt = nodes(tm); tc = N(nt, 'ShaderNodeTexCoord'); br = N(nt, 'ShaderNodeTexBrick'); L(nt, tc.outputs['Object'], br.inputs['Vector'])
    br.inputs['Color1'].default_value = (*vivid((.62, .55, .5)), 1); br.inputs['Color2'].default_value = (*vivid((.5, .54, .68)), 1); br.inputs['Mortar'].default_value = (*vivid((.32, .3, .4)), 1)
    br.inputs['Scale'].default_value = .9; br.inputs['Mortar Size'].default_value = .03; br.inputs['Brick Width'].default_value = 1.2; br.inputs['Row Height'].default_value = 1.2
    t = N(nt, 'ShaderNodeBsdfToon'); L(nt, br.outputs['Color'], t.inputs['Color']); finish(nt, addsh(nt, t.outputs[0], emission(nt, br.outputs['Color'], .22))); plane('floor', (0, 0, 0), 200, 200, tm)
    teal, gold, white = toon_mat('inlay', (.2, .75, .8), .4), toon_mat('gold', (1.0, .78, .2), .45), toon_mat('twhite', (.95, .96, 1), .5)
    for r_ in (3.0, 4.2): torus('inlay', (0, 1.5, .01), r_, .12, teal if r_ < 4 else gold); 
    grassm, flower = toon_mat('bedgrass', (.22, .66, .3), .38), [toon_mat('flw%d' % k, c, .5) for k, c in enumerate(((1, .4, .55), (1, .85, .3), (.6, .5, 1)))]
    for s_ in (-1, 1):                                                   # planted beds with curbs, flowers and palms either side
        bed = cyl('bed', (s_ * 5.6, 3.5, .15), 2.4, .3, grassm, 40, sm=True); c = cyl('curb', (s_ * 5.6, 3.5, .1), 2.55, .22, white, 40, sm=True); inkhull(c, ink, .03)
        for k in range(14): a = rnd.uniform(0, 6.28); rr = rnd.uniform(.3, 2.1); f_ = ball('flower', (s_ * 5.6 + math.cos(a) * rr, 3.5 + math.sin(a) * rr, .4), .13, flower[k % 3]); f_.visible_shadow = False
        palm2(s_ * 5.6, 3.5, 5.5, rnd, ink)
    puffs(rnd, cam, 6, ((-9, -6), (4, 9), (.5, 1.2)), (.7, 1.2), (.12, .5, .25), .38, 0, nfr, ink); puffs(rnd, cam, 6, ((6, 9), (4, 9), (.5, 1.2)), (.7, 1.2), (.12, .5, .25), .38, 0, nfr, ink)
    for x_, y_ in ((-3.2, 7.5), (3.4, 7.8)):                            # traffic lights
        box('tlpole', (x_, y_, 1.6), (.12, .12, 3.2), toon_mat('tgrey', (.6, .62, .7), .35)); hb = box('tlbox', (x_, y_, 3.4), (.45, .35, 1.2), toon_mat('tlgreen', (.25, .55, .35), .3)); inkhull(hb, ink, .03)
        for j, col in enumerate(((1, .25, .2), (1, .8, .2), (.3, 1, .4))):
            tm_ = emit_mat('tl%d' % j, col, 1.4); ball('tlamp', (x_, y_ - .2, 3.75 - j * .36), .13, tm_)
            st_ = emit_strength(tm_)
            for f in range(1, LIVE['nfr'] + 1, 2): st_.default_value = 2.2 if int(((f - 1) / FPS) / .8 + j * 2) % 3 == 0 else .2; st_.keyframe_insert('default_value', frame=f)     # the lights cycle
    city_fill(rnd, ink)
    dome_saucer(-1.5, 22, .9, rnd, ink); dome_saucer(9, 30, .75, rnd, ink); dome_saucer(-13, 34, .7, rnd, ink)
    blue_tower(-9, 20, 11, rnd, ink); blue_tower(14, 24, 13, rnd, ink); bulb_tower(4.5, 36, ink); block_tower(-17, 26, ink, rnd)
    controller_sign(-1.8, 12.5, 3.4, ink)
    st = cyl('starpole', (6.5, 15, 3.5), .35, 7, toon_mat('tred', (.95, .25, .25), .5), 24, sm=True, r2=.12); inkhull(st, ink, .04); torus('starring', (6.5, 15, 6.0), 1.0, .14, gold)
    star = [(math.cos(math.radians(90 + 36 * k)) * (1 if k % 2 == 0 else .45), math.sin(math.radians(90 + 36 * k)) * (1 if k % 2 == 0 else .45)) for k in range(10)]
    bm = bmesh.new(); vv = [bm.verts.new((x * .9, 0, y * .9)) for x, y in star]; bm.faces.new(vv); bmesh.ops.extrude_face_region(bm, geom=bm.faces[:]); bmesh.ops.translate(bm, vec=(0, .25, 0), verts=[v for v in bm.verts if v not in vv])
    so = _mesh_obj('star', bm, (6.5, 15, 7.8), toon_mat('starg', (1, .82, .25), .55)); inkhull(so, ink, .04)
    ring_chain([(-14 + k * 1.1, 26 + 6 * math.sin(k * .22), 14 + 3.5 * math.sin(k * .16)) for k in range(26)], gold)
    for k in range(7):                                                   # far skyline: pastel towers and saucers
        x_ = -40 + k * 13 + rnd.uniform(-3, 3); h_ = rnd.uniform(8, 18); c = cyl('farbld', (x_, 60, h_ / 2), rnd.uniform(2.5, 4), h_, toon_mat('far%d' % (k % 3), ((.6, .8, .95), (.9, .75, .9), (.75, .9, .85))[k % 3], .55), 32, sm=True); inkhull(c, ink, .08)
        cyl('fardisc', (x_, 60, h_ + .3), 4.5, .5, toon_mat('fardisk', (.95, .95, 1), .6), 40, sm=True)
    # the cloud column with the lab dome on top and its tilted blue ring, far behind
    puffs(rnd, cam, 14, ((-14, 14), (110, 130), (8, 40)), (8, 14), (1, 1, 1), .7, 0, nfr, ink)
    puffs(rnd, cam, 8, ((-22, 22), (110, 130), (38, 46)), (10, 16), (1, 1, 1), .72, 0, nfr, ink)
    ld = ball('labdome', (0, 120, 56), 11, toon_mat('labdome', (.72, .48, .82), .5)); inkhull(ld, ink, .2)
    torus('labring', (0, 120, 58), 16, .9, toon_mat('labring', (.3, .5, .95), .5), (math.radians(14), math.radians(-10), 0), 64)
    puffs(rnd, cam, 8, ((-70, 70), (80, 150), (20, 60)), (7, 13), (1, 1, 1), .68, 1.5, nfr, ink)
    motes(rnd, (1.0, .7, .3), 5, 30, ((-4, 4), (2.5, 8), (.5, 3.5)), (.6, 1.4), nfr)        # sparks stay behind the cast (one drifted across a face)
def set_lab(sh, rnd, cam, nfr, ink):
    LIVE['nfr'] = nfr
    """The cloning lab (see the header above)."""
    fm = bpy.data.materials.new('labfloor'); ntf = nodes(fm); tcf = N(ntf, 'ShaderNodeTexCoord'); br = N(ntf, 'ShaderNodeTexBrick'); L(ntf, tcf.outputs['Object'], br.inputs['Vector'])
    br.inputs['Color1'].default_value = (.16, .34, .4, 1); br.inputs['Color2'].default_value = (.18, .38, .44, 1); br.inputs['Mortar'].default_value = (.08, .18, .24, 1); br.inputs['Scale'].default_value = .5
    br.inputs['Mortar Size'].default_value = .012; br.inputs['Brick Width'].default_value = 2.0; br.inputs['Row Height'].default_value = 1.2; br.offset = 0
    tf = N(ntf, 'ShaderNodeBsdfToon'); L(ntf, br.outputs['Color'], tf.inputs['Color']); gl = N(ntf, 'ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .15
    finish(ntf, addsh(ntf, mixsh(ntf, .25, tf.outputs[0], gl.outputs[0]), emission(ntf, br.outputs['Color'], .5))); plane('floor', (0, 0, 0), 60, 60, fm)
    navy, navy2, steel, cyan = toon_mat('lnavy', (.16, .26, .48), .38), toon_mat('lnavy2', (.1, .18, .36), .3), toon_mat('lsteel', (.42, .58, .66), .38), emit_mat('lcyan', (.3, .95, 1.0), 1.5)
    haz = stripe_mat('hazard', (1, .78, .1), (.08, .08, .1), 3.0, 0); black = toon_mat('lhose', (.06, .08, .1), .15); band = toon_mat('lband', (.7, .74, .78), .4)
    box('backwall', (0, 9, 6), (30, .5, 12), toon_mat('lwall', (.22, .4, .5), .4)); box('ceiling', (0, 3, 9), (30, 14, .4), navy2)
    for s_ in (-1, 1): box('sidewall', (s_ * 9.5, 2, 6), (.5, 16, 12), toon_mat('lwall', (.22, .4, .5), .4))
    for k in range(-4, 5): box('wallpanel', (k * 3.2, 8.72, 4.5), (2.8, .06, 5.5), toon_mat('lpanel', (.26, .46, .56), .4)); box('wallstrip', (k * 3.2, 8.68, 1.3), (2.4, .05, .12), cyan)
    for (x, y, w, h) in ((-6.5, 6.5, 3.2, 4.2), (6.5, 6.0, 3.4, 4.6), (-3.2, 7.6, 2.4, 3.0), (3.4, 7.8, 2.2, 3.4)):          # machines with light strips and hazard bands
        m_ = box('machine', (x, y, h / 2), (w, 1.8, h), navy); bv = m_.modifiers.new('bevel', 'BEVEL'); bv.width = .12; bv.segments = 3; inkhull(m_, ink, .05)
        for j in range(3): cy_ = emit_mat('lcyanf', (.3, .95, 1.0), 1.5); anim_emit(cy_, .8, 1.2, .9, rnd.random(), 'flicker'); box('mstrip', (x - w * .3 + j * .25, y - .92, h * .62), (.1, .04, h * .3), cy_)
        box('mhaz', (x + w * .1, y - .92, h * .85), (w * .5, .05, .35), haz); box('mpanel', (x + w * .15, y - .93, h * .35), (w * .35, .04, h * .25), navy2)
    lens = (6.2, 4.6, 3.0)                                               # the bolted porthole machine
    c = cyl('porthousing', lens, 1.6, 2.2, steel, 48, (math.radians(90), 0, math.radians(20)), sm=True); inkhull(c, ink, .05)
    torus('portring', (lens[0] - .35, lens[1] - 1.05, lens[2]), 1.35, .16, navy, (math.radians(90), 0, math.radians(20)))
    cyl('portlens', (lens[0] - .4, lens[1] - 1.12, lens[2]), 1.15, .12, emit_mat('lens', (.6, 1, 1), 1.4), 40, (math.radians(90), 0, math.radians(20)))
    for k in range(14): a = k / 14 * 2 * math.pi; ball('bolt', (lens[0] - .35 + math.cos(a) * 1.35 * math.cos(math.radians(20)), lens[1] - 1.12 + math.cos(a) * 1.35 * math.sin(math.radians(20)), lens[2] + math.sin(a) * 1.35), .08, band)
    cyl('porthaz', (lens[0], lens[1], 1.0), 1.7, .5, haz, 48, sm=True)
    liquid = bpy.data.materials.new('tankliquid'); nl = nodes(liquid); tr = N(nl, 'ShaderNodeBsdfTransparent'); lw = N(nl, 'ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .4
    finish(nl, mixsh(nl, mth(nl, 'MAXIMUM', .45, lw.outputs['Facing']), tr.outputs[0], emission(nl, (.25, 1.0, .5), 1.25))); anim_emit(liquid, .9, .9, 1.4, 0, 'pulse')
    dark = emit_mat('tankkid', (.03, .18, .1), 1)
    for i, (x, y) in enumerate(((0, 1.6), (-2.6, 2.6), (2.6, 2.6), (-4.8, 4.0))):              # green egg capsules on hose feet
        cyl('capbase', (x, y, .55), .95, .5, steel, 40, sm=True); torus('capband', (x, y, .82), .95, .07, band); cyl('capcollar', (x, y, 1.0), .82, .35, navy, 40, sm=True)
        e = ball('capsule', (x, y, 2.35), 1.0, liquid); e.scale = (.95, .95, 1.35); e.visible_shadow = False; torus('caprim', (x, y, 3.45), .55, .08, band)
        cyl('captop', (x, y, 3.75), .55, .5, steel, 32, sm=True, r2=.3); cyl('captube', (x, y, 5.5), .12, 3.2, black, 16)
        b = ball('kid', (x, y + .05, 2.25), .3, dark); b.scale.z = 1.45; ball('kidhead', (x, y + .05, 2.9), .24, dark)
        light_pool(x, y - .2, 1.9, (.3, 1, .55), .6)
        for j in range(6):
            bb = ball('bubble', (x + rnd.uniform(-.5, .5), y - .4, 1.4), .05, emit_mat('bubble', (.85, 1, .9), 1.5)); z0 = rnd.uniform(0, 1.9)
            for f in range(1, nfr + 1, 3): bb.location.z = 1.4 + (z0 + (f / FPS) * .9) % 1.9; bb.keyframe_insert('location', frame=f)     # bubbles rising and looping
        for a in (0, 1.6, 3.2, 4.7):                                    # curved black hoses splaying out to the floor
            ca, sa = math.cos(a), math.sin(a); tube_curve('hose', [(x + ca * .5, y + sa * .5, .5), (x + ca * 1.0, y + sa * 1.0, .45), (x + ca * 1.35, y + sa * 1.35, .2), (x + ca * 1.45, y + sa * 1.45, .02)], .14, black, ink)
            for t_ in (.3, .7): torus('hoseband', (x + ca * (1.0 + .4 * t_), y + sa * (1.0 + .4 * t_), .38 - .3 * t_), .15, .03, band, (0, math.radians(60), a))
    for k in range(5):                                                   # pipes and cables overhead
        tube_curve('pipe', [(-9, 2 + k * 1.3, 8.2 - k * .1), (0, 2 + k * 1.3, 8.4), (9, 2 + k * 1.3, 8.2)], .16 + .04 * (k % 2), steel if k % 2 else navy, ink)
    for k in range(4): x = rnd.uniform(-5, 5); tube_curve('cable', [(x, 5, 8.6), (x + .6, 4.5, 6.0), (x + 1.4, 4.2, 5.8), (x + 2.0, 4.0, 8.4)], .07, black)
    arm = [(3.5, 4.5, 0), (3.5, 4.5, 2.4), (2.4, 3.4, 3.2), (1.6, 2.8, 2.6)]                       # a robot arm reaching toward the middle capsule
    for a, b in zip(arm, arm[1:]): tube_curve('armseg', [a, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), b], .18, steel, ink); ball('joint', b, .26, navy)
    for s_ in (-1, 1): tube_curve('claw', [arm[-1], (arm[-1][0] - .3, arm[-1][1] - .2, arm[-1][2] + s_ * .25), (arm[-1][0] - .55, arm[-1][1] - .35, arm[-1][2] + s_ * .1)], .06, navy2)
    veils(rnd, cam, mist_mat((.4, .8, .85), .35), 5, ((-5, 5), (2, 7), (.3, 1.2)), (3, 5), 0, nfr)
    motes(rnd, (.6, 1.0, .9), 3, 50, ((-4, 4), (-1, 5), (.3, 3.5)), (.4, .9), nfr)

def grid_mat(name, c1, c2, scale, mortar=.012, wall=False):
    """Flat tiles with thin grout lines, as painted (emission): the creator's tiled rooms."""
    m = bpy.data.materials.new(name); nt = nodes(m); tc = N(nt, 'ShaderNodeTexCoord'); br = N(nt, 'ShaderNodeTexBrick'); br.offset = 0; br.inputs['Scale'].default_value = scale
    br.inputs['Color1'].default_value = (*c1, 1); br.inputs['Color2'].default_value = (*c1, 1); br.inputs['Mortar'].default_value = (*c2, 1); br.inputs['Mortar Size'].default_value = mortar
    br.inputs['Brick Width'].default_value = .5; br.inputs['Row Height'].default_value = .5
    mp = N(nt, 'ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (math.radians(-90) if wall else 0, 0, 0); L(nt, tc.outputs['Object'], mp.inputs['Vector']); L(nt, mp.outputs[0], br.inputs['Vector']); finish(nt, emission(nt, br.outputs['Color'], 1)); return m
def set_tile(sh, rnd, cam, nfr, ink):
    """The surgeon's room in the creator's video: blue tiled wall turned a little off square, a pale band, dark wainscot, tiled floor,
    a monitor with a green pulse, a soft glow behind the cast."""
    room = bpy.data.objects.new('room', None); bpy.context.scene.collection.objects.link(room)
    wall = box('wall', (0, 3.2, 2.2), (14, .1, 7), grid_mat('wall', LIN((92, 168, 230)), LIN((40, 104, 180)), 2.2, wall=True)); band = box('band', (0, 3.12, 1.25), (14, .06, .1), emit_mat('band', LIN((206, 226, 246)), 1))
    wains = box('wains', (0, 3.13, .6), (14, .06, 1.2), grid_mat('wains', LIN((40, 100, 180)), LIN((22, 62, 130)), 2.2, wall=True)); mon = box('monitor', (-1.9, 2.9, 1.55), (.62, .2, .7), emit_mat('mon', LIN((10, 16, 30)), 1))
    pulse = box('pulse', (-1.9, 2.78, 1.55), (.42, .02, .03), emit_mat('pulse', (.05, 1.0, .35), 2.2))
    for o_ in (wall, band, wains, mon, pulse): o_.parent = room; o_.visible_shadow = False
    room.rotation_euler[2] = math.radians(-12)
    fl = plane('floor', (0, 0, 0), 9, 9, grid_mat('floor', LIN((62, 132, 204)), LIN((40, 100, 172)), 1.6))
    gl = bpy.data.objects.new('glow', bpy.data.lights.new('glow', 'AREA')); bpy.context.scene.collection.objects.link(gl); gl.data.energy = 260; gl.data.color = (.55, .8, 1.0); gl.data.size = 3; gl.location = (.9, 2.4, 2.6); gl.rotation_euler = (math.radians(100), 0, 0)
def set_studio(sh, rnd, cam, nfr, ink):
    """A plain backdrop for looking at a character: pale floor, soft wall."""
    plane('floor', (0, 0, 0), 30, 30, toon_mat('studiofloor', LIN((206, 214, 226)), .35)); w_ = box('wall', (0, 6, 4), (40, .2, 10), toon_mat('studiowall', LIN((168, 190, 216)), .5)); w_.visible_shadow = False
SETS = dict(studio=(set_studio, 'day'), tile=(set_tile, 'hall'), jungle=(set_jungle, 'day'), lab=(set_lab, 'hall'), fists=(set_fists, 'dusk'), ice=(set_ice, 'dusk'), magma=(set_magma, 'magma'), duel=(set_duel, 'dusk'), hq=(set_hq, 'day'), elders=(set_elders, 'hall'), sea=(set_sea, 'day'), island=(set_island, 'dusk'))

# ---------------- cameras: (pos0, pos1, target0, target1, lens) ----------------
def mir(c): f = lambda p: (-p[0], p[1], p[2]); return (f(c[0]), f(c[1]), f(c[2]), f(c[3]), c[4])
CAMS = {
 'low_push': ((-.7, -3.8, 1.05), (-.25, -3.0, 1.15), (0, 0, 1.45), (0, 0, 1.5), 30),
 'push': ((.5, -3.9, 1.5), (.15, -3.0, 1.5), (0, 0, 1.4), (0, 0, 1.45), 30),
 'close_push': ((-.35, -3.0, 1.75), (-.1, -2.3, 1.8), (0, 0, 1.85), (0, 0, 1.9), 32),
 'face_push': ((.3, -2.5, 1.85), (.05, -1.75, 1.9), (0, 0, 1.95), (0, 0, 1.98), 34),
 'hero_low': ((.6, -3.6, .55), (.25, -2.9, .65), (0, 0, 1.55), (0, 0, 1.6), 28),
 'two_push': ((-.3, -3.6, 1.55), (.08, -3.15, 1.6), (0, 0, 1.5), (0, 0, 1.55), 28),
 'two_fight': ((-.3, -4.7, 1.55), (.1, -4.2, 1.6), (0, 0, 1.45), (0, 0, 1.5), 28),        # room for the recoil: nobody is knocked out of frame
 'two_wide': ((.7, -5.5, 1.8), (.2, -4.6, 1.65), (0, 0, 1.4), (0, 0, 1.4), 28),
 'two_low': ((-.5, -4.2, .6), (0, -3.6, .7), (0, 0, 1.5), (0, 0, 1.5), 28),
 'wide_push': ((-.5, -5.0, 1.7), (0, -4.3, 1.6), (0, .3, 1.45), (0, .3, 1.45), 26),
 'pan_r': ((-.8, -3.7, 1.5), (.9, -3.55, 1.5), (0, 0, 1.4), (1.7, 0, 1.4), 30),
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
    fa = mth(nt, 'MULTIPLY', fi.outputs['Alpha'], rv.outputs['Result']); rim = mth(nt, 'MULTIPLY', mth(nt, 'MULTIPLY', mth(nt, 'MULTIPLY', rb.outputs['Result'], rv.outputs['Result']), .85), fi.outputs['Alpha'])   # the reveal edge exists only where the power layer does
    dk = N(nt, 'ShaderNodeMixRGB'); dk.blend_type = 'SUBTRACT'; dk.use_clamp = True; dk.inputs[0].default_value = 1; L(nt, hs.outputs['Color'], dk.inputs[1]); dk.inputs[2].default_value = (.012, .012, .012, 1)      # painted ink lines down to near-black
    col = mixrgb(nt, rim, mixrgb(nt, fa, dk.outputs['Color'], fi.outputs['Color']), (.2, .015, .01) if MAG else (.03, .14, .42))
    b = N(nt, 'ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value = .7; L(nt, col, b.inputs['Base Color']); L(nt, nm.outputs['Normal'], b.inputs['Normal'])
    sh = addsh(nt, b.outputs[0], emission(nt, col, .85))
    sh = addsh(nt, sh, emission(nt, col, mth(nt, 'ADD', mth(nt, 'MULTIPLY', gw.outputs['Color'], 2.2 if MAG else 7.0), mth(nt, 'MULTIPLY', fa, 1.0 if MAG else 0.0))))
    alpha = mth(nt, 'MAXIMUM', maprange(nt, ci.outputs['Alpha'], .35, .65), maprange(nt, fa, .35, .65)); tr = N(nt, 'ShaderNodeBsdfTransparent')
    finish(nt, mixsh(nt, alpha, tr.outputs[0], sh))
    return m, tv
def pedal_legs(root, cam, nfr, rim_col):
    """The bike rider's legs, really pedalling: two 2-bone tube legs from the hips to feet that go round the crank, half a turn apart
    (seen from behind, the knees pump out and in). Same outline stack as every other limb."""
    sc = bpy.context.scene; pl = bpy.data.objects.new('ridelegs', None); sc.collection.objects.link(pl); pl.parent = root; pl.constraints.new('COPY_ROTATION').target = cam
    legm = limb_mat(LIN((240, 238, 246)), None); inkm = emit_mat('inkflat', PINK, 1); shoe = emit_mat('shoe', LIN((36, 30, 44)), .8)
    contm, stickm, rimm = emit_mat('contour', OL['ink_col'], 1), emit_mat('sticker', OL['stick_col'], 1), emit_mat('rimlight', rim_col or CUR['rim'], 1)
    P_, H_, I_, S_ = OL['part'] * HW, OL['hair'] * HW, OL['ink'] * HW, OL['stick'] * HW; RX, RY = CUR['d'] * OL['rim'][0] * HW, OL['rim'][1] * HW; DZ = .0004; r = .185 * U - .003
    def curve(name, mat, rad, z):
        cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = rad; cu.bevel_resolution = 4; cu.use_fill_caps = True; sp = cu.splines.new('POLY'); sp.points.add(6)
        o = bpy.data.objects.new(name, cu); sc.collection.objects.link(o); o.data.materials.append(mat); o.parent = pl; o.location.z = z; o.scale = (1, 1, .003); o.visible_shadow = False; return o, sp
    legs, feet = {}, {}; EXT = (0, 0, -(abs(RX) + RY), 0, 0, 0)
    for sd in (-1, 1):
        z = -.0006 - (.0014 if sd < 0 else 0); o, sp = curve('rleg', legm, r, z); ho, hsp = curve('rleg_hair', inkm, r + H_, z - DZ)
        rc, rsp = curve('rleg_rim', rimm, r + H_, z - 2 * DZ); rc.location = (RX, RY, z - 2 * DZ)
        io, isp = curve('rleg_ink', inkm, r + P_, z - 3 * DZ); co, csp = curve('rleg_cont', contm, r + P_ + I_, CONT_Z); so, ssp = curve('rleg_st', stickm, r + P_ + I_ + S_, STICK_Z)
        legs[sd] = [sp, hsp, rsp, isp, csp, ssp]; feet[sd] = disc_obj('rshoe', .2 * U, .11 * U, shoe, inkm, pl, .0003) + disc_obj('rshoe_c', .2 * U + I_, .11 * U + I_, contm, contm, pl, CONT_Z) + disc_obj('rshoe_s', .2 * U + I_ + S_, .11 * U + I_ + S_, stickm, stickm, pl, STICK_Z)
    L1 = L2 = .33
    for f in range(1, nfr + 1):
        ph = 2 * math.pi * 1.3 * (f - 1) / FPS
        for sd in (-1, 1):
            a = ph + (0 if sd < 0 else math.pi); Hh = (sd * .1, .99); F = (sd * .17, .50 + .16 * math.sin(a)); K, F = ik2(Hh, F, L1, L2, lambda e, sd=sd: sd * e[0])
            setlimb(legs[sd], Hh, K, F, f, EXT)
            for o in feet[sd]: o.location.x, o.location.y = F[0] + sd * .02, F[1] - .03; o.keyframe_insert('location', frame=f)
def card(c, cam, key_dir, nfr, ink):
    sc = bpy.context.scene; look = c['look']
    if c.get('bike') and os.path.exists(os.path.join(CARD, look + '_ride.json')): look = look + '_ride'           # the rider is painted without legs: pedal_legs() adds real ones
    base = look.split('_')[0]; meta = json.load(open(os.path.join(CARD, look + '.json')))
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
    outline_card(o, look, (0, 0), -1 if FLIP else 1, 0, RIM_OF.get(base))          # single-card characters (crowd, the rider) get the same border and edge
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
        root.location = (x0 + dx + (.03 * math.sin(2 * math.pi * 1.3 * t) if c.get('bike') else 0), yy, z0 + dz); root.scale = (flip * fl / math.sqrt(sz), 1, sz)      # the bike weaves a little with each pedal stroke
        root.keyframe_insert('location', frame=f); root.keyframe_insert('scale', frame=f)
    if c.get('bike'):
        bike(root, ink)
        if look.endswith('_ride'): pedal_legs(root, cam, nfr, RIM_OF.get(base))
    if MAG:   # the lava fists light what is around him
        for (lx, lz, en) in ((-.6, 1.56, 10), (.45, .93, 7)):
            lt = bpy.data.lights.new('fist', 'POINT'); lt.energy = en; lt.color = (1.0, .42, .12); lt.shadow_soft_size = .15
            lo = bpy.data.objects.new('fist', lt); sc.collection.objects.link(lo); lo.parent = root; lo.location = (lx, -.45, lz)
    return root



# ======================= outlines, the way our old videos drew them =======================
# Every character part gets one bold EVEN ink line; behind the whole character sits a cream "sticker" border and, behind
# that, an orange edge offset to one side. All three are real layers on the character's plane, so they follow every pose.
def halo_png(look, grow_m, tag, band=None):
    """A grown copy of a card's silhouette (flat white, anti-aliased edge). With band=(dx, dy) in card pixels it is instead the
    rim band: the grown silhouette minus itself shifted by (dx, dy), which is exactly how the old engine cut its rim light.
    Returns (path, pad in card pixels)."""
    from PIL import Image
    from scipy import ndimage as ndi
    meta = json.load(open(os.path.join(CARD, look + '.json'))); mpp = U / meta['R']; r = max(0, grow_m / mpp); pad = int(r) + 4
    src = os.path.join(CARD, look + '.png'); bt = ('_%d_%d' % (round(band[0] * 10), round(band[1] * 10))) if band else ''
    out = os.path.join(CARD, 'halo', '%s_%s_%d%s_%d.png' % (look, tag, int(r * 10), bt, int(os.path.getmtime(src))))
    if not os.path.exists(out):
        os.makedirs(os.path.dirname(out), exist_ok=True); a = np.asarray(Image.open(src))[..., 3] > 110
        a = np.pad(a, pad); dist = ndi.distance_transform_edt(~a); al = np.clip(r - dist + .5, 0, 1).astype(np.float32)
        if band: al = np.clip(al - ndi.shift(al, (band[1], band[0]), order=1, mode='constant', cval=0), 0, 1)
        Image.fromarray(np.dstack([np.full(a.shape, 255, np.uint8)] * 3 + [(al * 255).astype(np.uint8)]), 'RGBA').save(out)
    return out, pad
_PAINTED = {}
def painted_ink_m(look):
    """How thick the ink already painted round a card is (metres on the plane): the lower quartile of the dark runs at its edge,
    capped so black hair does not count as outline."""
    if look not in _PAINTED:
        from PIL import Image
        meta = json.load(open(os.path.join(CARD, look + '.json'))); im = np.asarray(Image.open(os.path.join(CARD, look + '.png'))).astype(np.float32)
        a = im[..., 3] > 110; lum = im[..., :3].mean(-1); H_, W_ = a.shape; runs = []
        for y in range(0, H_, max(1, H_ // 80)):
            xs = np.where(a[y])[0]
            if len(xs) < 10: continue
            for x, st in ((xs[0], 1), (xs[-1], -1)):
                n = 0
                while 0 <= x < W_ and a[y, x] and lum[y, x] < 70: n += 1; x += st
                if n: runs.append(n)
        px = float(np.percentile(runs, 25)) if runs else 0.0; _PAINTED[look] = min(px, .022 * 1.44 * meta['R']) * U / meta['R']
    return _PAINTED[look]
def flat_card_mat(path, col):
    m = bpy.data.materials.new('halo'); nt = nodes(m); t = N(nt, 'ShaderNodeTexImage'); t.image = img(path); t.interpolation = 'Cubic'; t.extension = 'CLIP'
    tr = N(nt, 'ShaderNodeBsdfTransparent'); finish(nt, mixsh(nt, maprange(nt, t.outputs['Alpha'], .35, .65), tr.outputs[0], emission(nt, col, 1))); return m
def outline_card(card_obj, look, pivot, mx, zc, rim_col=None, head=False):
    """The old engine's finish on one painted card. On the card: its ink line fattened to the old weight (a grown copy just behind)
    and the rim-light band laid over the outer part of that ink on the lit side (just in front). Behind the whole figure: the dark
    contour ring and the cream sticker border. All are children of the card, so they hinge with it."""
    fat = max(0.0, OL['head' if head else 'part'] * HW - painted_ink_m(look)); inkw, stw = OL['ink'] * HW, OL['stick'] * HW; rc = rim_col or CUR['rim']
    meta = json.load(open(os.path.join(CARD, look + '.json'))); ppm = meta['R'] / U
    def lay(tag, grow, col, z, band=None):
        path, pad = halo_png(look, grow, tag, band); o = quad_obj('halo', look, flat_card_mat(path, col), pivot, card_obj, 0, mx, pad); o.location = (0, 0, z)
    lay('pink', fat, PINK, -.0004)
    lay('rim', fat, rc, .0002, (-CUR['d'] * mx * OL['rim'][0] * HW * ppm, OL['rim'][1] * HW * ppm))
    lay('ink', fat + inkw, OL['ink_col'], CONT_Z - zc); lay('st', fat + inkw + stw, OL['stick_col'], STICK_Z - zc)

# ======================= the toon rig (docs/ref/rick-style-short/characters.md section 4) =======================
# One rig for every person: a body card and a head card on a camera-facing plane, arms and legs as 2-bone IK tubes,
# hand discs, feet, a held prop. Everything is posed per frame from acting channels, so nobody stands in one pose.
U = 2.4 / 6.4                                    # metres per head unit
def M2(x, y): return ((x - .09) * U, (5.15 - y) * U)          # painter units (y down, origin head) -> plane metres (y up, origin feet)
LIN = lambda c: tuple(((v / 255) ** 2.2) for v in c)
HW = 2 * .72 * U                                  # head width in metres: outline sizes are fractions of it
# Outline spec taken from the old engine (p3d/engine3d.js finish(): rim light on the lit side, then ring(4.5u, '#160c08') ink and
# ring(9u, 'rgba(255,246,228,.92)') cream behind the figure) and measured on old frames; sizes as fractions of head width.
# Measured (outline audit, 2026-12-13): part ink 9/272 of head width (head line 11/272), rim band = silhouette minus itself shifted
# (7, 3)/272 and painted OVER the ink on the lit side (a 2/272 hairline of ink stays between band and fill), contour ring 4.5/272,
# cream 4.5/272 beyond it. `sil` is the thin old ink kept for shadow figures.
OL = dict(part=.033, head=.039, hair=.007, sil=.016, ink=.0166, stick=.018, rim=(.0257, .011), ink_col=LIN((22, 12, 8)), stick_col=LIN((240, 222, 190)))
RIMS = {'dusk': LIN((176, 222, 255)), 'magma': LIN((240, 120, 48)), 'day': LIN((250, 206, 150)), 'hall': LIN((200, 218, 255))}    # the rim takes the scene's light colour, as before
RIM_OF = {'cloneShark': LIN((255, 150, 60)), 'cloneHawk': LIN((255, 150, 60)), 'cloneSnake': LIN((255, 150, 60)), 'cloneBear': LIN((255, 150, 60)), 'iceAdm': LIN((140, 222, 255)), 'iceAdm_nap': LIN((140, 222, 255)), 'iceBack': LIN((140, 222, 255)), 'magmaAdm': LIN((236, 104, 28))}   # the two admirals carry their own element's colour
CONT_Z, STICK_Z = -.0040, -.0048                 # depth of the contour ring and the cream border behind a figure's plane. Kept within millimetres of the parts:
#   20-30 mm back, perspective slid the rings toward the frame centre and the ring vanished on every outward-facing edge.
PINK = (.009, .006, .012)                         # part ink: near-black, as in the old videos (the earlier slate read grey on white)
CUR = dict(rim=RIMS['day'], d=-1)                 # d: which side the light is on (-1 = viewer's left, matching the painted cel shadows on the lower right)
RIGS = {
 'iceAdm': dict(bx=.08, hw=.66, sleeve=LIN((98, 58, 162)), leg=LIN((240, 238, 246)), skin=LIN((152, 98, 66)), shoe=LIN((36, 30, 44)), prop='crystal'),
 'magmaAdm': dict(bx=.06, hw=.8, sleeve=LIN((142, 30, 36)), leg=LIN((142, 30, 36)), skin=LIN((200, 146, 104)), shoe=LIN((26, 22, 30)), prop='fist', wide=1.25),
 'fleetAdm': dict(bx=.06, hw=.78, sleeve=LIN((244, 242, 248)), leg=LIN((244, 242, 248)), skin=LIN((214, 158, 118)), shoe=LIN((30, 26, 36))),
 'marine': dict(bx=.06, hw=.66, sleeve=LIN((244, 242, 248)), leg=LIN((244, 242, 248)), skin=LIN((214, 160, 120)), shoe=LIN((30, 26, 36))),
 'elder_blond': dict(bx=.06, hw=.68, sleeve=LIN((78, 22, 34)), leg=LIN((78, 22, 34)), skin=LIN((222, 172, 126)), shoe=LIN((20, 18, 24))),
 'elder_robe': dict(bx=.06, hw=.68, sleeve=LIN((236, 230, 216)), leg=LIN((236, 230, 216)), skin=LIN((222, 180, 150)), shoe=LIN((20, 18, 24))),
 'elder_stache': dict(bx=.06, hw=.68, sleeve=LIN((26, 24, 34)), leg=LIN((26, 24, 34)), skin=LIN((214, 150, 120)), shoe=LIN((20, 18, 24))),
 'elder_tall': dict(bx=.06, hw=.68, sleeve=LIN((30, 34, 70)), leg=LIN((30, 34, 70)), skin=LIN((224, 180, 146)), shoe=LIN((20, 18, 24))),
 'cloneShark': dict(iris=(250, 190, 60), cuffs=(((90, 255, 170), 1.6, 1.2, .2),), bx=.06, hw=1.05, sleeve=LIN((236, 234, 228)), leg=LIN((236, 234, 228)), skin=LIN((176, 118, 80)), shoe=LIN((40, 40, 52)), wide=1.45),
 'cloneHawk': dict(iris=(245, 130, 40), sword3d=1, cuffs=(((236, 236, 244), .8, 1.45, .14), ((90, 255, 170), 1.6, 1.2, .34)), bx=.06, hw=.62, sleeve=LIN((244, 244, 246)), leg=LIN((30, 28, 36)), skin=LIN((150, 96, 64)), shoe=LIN((40, 40, 52))),
 'cloneSnake': dict(fem=1, iris=(240, 200, 40), cuffs=(((90, 255, 170), 1.6, 1.3, .18),), bx=.06, hw=.6, sleeve=LIN((150, 96, 64)), leg=LIN((150, 96, 64)), skin=LIN((150, 96, 64)), shoe=LIN((40, 40, 52))),
 'cloneBear': dict(iris=(250, 200, 70), bx=.06, hw=1.08, sleeve=LIN((26, 26, 40)), leg=LIN((240, 240, 244)), skin=LIN((116, 80, 62)), shoe=LIN((40, 40, 52)), wide=1.6),
 'genius': dict(bx=.06, hw=.74, sleeve=LIN((246, 246, 250)), leg=LIN((60, 56, 80)), skin=LIN((232, 190, 150)), shoe=LIN((40, 36, 48))),
 # creator-style character on the same skeleton (tools/crcard.py rig parts): thin ink, no sticker layers, thick sleeves, bare legs,
 # coat fronts on springs, a painted face, the long sword as a 3D rod in the screen-left hand
 'surgeonCR': dict(cr=1, painted_face=1, bx=.09, hw=1.1, fw=.3, arm_w=1.6, leg_w=1.12, hand_k=1.45, flaps=(('L', -.88, 1.14), ('R', .88, 1.14)), sword3d='rod', sword_side=-1,
                   sleeve=LIN((28, 40, 112)), leg=LIN((236, 204, 156)), skin=LIN((242, 206, 164)), shoe=LIN((24, 22, 38))),
 # the Rick's clips body with a skin tone, sleeves and pants (tools/crcard.py rick_base): his proportions, one dark-plum line, no sticker layers
 'rickBase': dict(cr=1, ink_w=.022, ink_col=LIN((27, 22, 34)), head_s=1.0, head_dy=0.0, dot_eyes=1, bx=.0, hw=.98, sh_y=1.12, fw=.32, hip_w=.36, hip_y=2.5, leg_len=1.2,
                  arm_len=1.08, arm_w=.36, leg_w=.32, hand_k=.42, foot_k=(.8, .55), sleeve=LIN((58, 104, 186)), leg=LIN((62, 66, 88)), skin=LIN((236, 192, 152)), shoe=LIN((30, 26, 36))),
 'surgeon': dict(bx=.06, hw=.7, sleeve=LIN((34, 48, 128)), leg=LIN((232, 212, 170)), skin=LIN((232, 190, 150)), shoe=LIN((26, 22, 30)),
                 cuffs=(((44, 60, 150), .9, 1.3, .12),)),   # OP11 the surgeon: navy coat sleeves, cream trousers, his long sword
 'fishKnight': dict(bx=.06, hw=.62, sleeve=LIN((70, 136, 226)), leg=LIN((58, 92, 176)), skin=LIN((70, 136, 226)), shoe=LIN((214, 48, 48)), wide=1.1, hand_k=1.1, kael_eyes=1, lid_k=.12, eye_dx=.3, one_eye=-1, eye_col=(1.0, .7, .05), slit=1, grin_smile=1, fangs=1, teeth_col=(1.0, .82, .25), mouth_w=.62, facemap={'neutral': 'grin', 'kind': 'grin', 'happy': 'grin'}, arm_w=1.05, leg_w=1.1, leg_len=.9),
 'fishKnightArm': dict(bx=.06, hw=.74, sleeve=LIN((84, 88, 108)), leg=LIN((84, 88, 108)), skin=LIN((70, 136, 226)), shoe=LIN((52, 54, 70)), wide=1.1, hand_k=1.1, kael_eyes=1, lid_k=.12, eye_dx=.3, one_eye=-1, eye_col=(1.0, .7, .05), slit=1, grin_smile=1, fangs=1, teeth_col=(1.0, .82, .25), mouth_w=.62, facemap={'neutral': 'grin', 'kind': 'grin', 'happy': 'grin'}, arm_w=1.05, leg_w=1.1, leg_len=.9),
 'fishKnightUnd': dict(bx=.06, hw=.74, sleeve=LIN((84, 88, 108)), leg=LIN((84, 88, 108)), skin=LIN((70, 136, 226)), shoe=LIN((52, 54, 70)), wide=1.1, hand_k=1.1, kael_eyes=1, lid_k=.12, eye_dx=.3, one_eye=-1, eye_col=(.03, .03, .05), slit=1, grin_smile=1, fangs=1, teeth_col=(1.0, .82, .25), mouth_w=.62, facemap={'neutral': 'grin', 'kind': 'grin', 'happy': 'grin'}, arm_w=1.05, leg_w=1.1, leg_len=.9),
 'warden': dict(bx=.06, hw=.86, sleeve=LIN((38, 38, 54)), leg=LIN((30, 30, 44)), skin=LIN((176, 190, 212)), shoe=LIN((20, 18, 26)), wide=1.35, hand_k=1.25,
                cuffs=(((206, 208, 220), .9, 1.3, .22), ((140, 40, 66), .9, 1.3, 1.0))),   # OP11 poison warden: black sleeves, a maroon armband, grey cuffs, blue-grey hands
 'rubberKid': dict(head_s=1.0, head_dy=.04, eye_k=1.2, eye_y=.04, shorts=((48, 94, 200), .72, 1.8, (196, 196, 236)), kael_eyes=1, lid_k=.12, eye_dx=.33, arc_eyes=1, grin_smile=1, mouth_w=.62, facemap={'happy': 'grin', 'kind': 'grin'}, arm_w=1.12, leg_w=1.2, hand_k=1.12,  leg_len=.99, bx=.06, hw=.72, sleeve=LIN((236, 181, 126)), leg=LIN((236, 181, 126)), skin=LIN((236, 181, 126)), shoe=LIN((150, 108, 66)), hip_y=3.0, hip_w=.4, fw=.5),   # OP12 rubber hero: bare arms and shins, sandals
 'rubberWhite': dict(head_s=1.0, head_dy=.04, eye_k=1.26, eye_y=.06, grin_h=1.45, open_k=1.7, arc_eyes=1, grin_smile=1, kael_eyes=1, lid_k=.12, eye_dx=.4, ringeye=(214, 48, 66), short_sleeve=1, cuffs=(((252, 252, 255), .9, 1.14, .96),), arm_w=1.12, leg_w=1.2, hand_k=1.12, facemap={'neutral': 'grin', 'kind': 'grin', 'happy': 'joy', 'bored': 'cocky', 'angry': 'effort', 'rage': 'effort', 'alert': 'wow'}, mouth_w=.92,  leg_len=.99, bx=.06, hw=.72, sleeve=LIN((250, 250, 254)), leg=LIN((236, 181, 126)), skin=LIN((236, 181, 126)), shoe=LIN((150, 108, 66)), hip_y=3.0, hip_w=.4, fw=.5, jelly=1, hose=1, shorts=((252, 252, 255), .72, 1.8, (222, 214, 252))),        # the awakened form: white sleeves with a puffy cloud cuff
 'rubberOld': dict(shorts=((84, 102, 158), .72, 1.8, (196, 196, 220)), brow_w=0.26, brow_h=.07,  leg_len=.97, bx=.06, hw=.6, hip_w=.4, fw=.42, sleeve=LIN((222, 186, 156)), leg=LIN((222, 186, 156)), skin=LIN((222, 186, 156)), shoe=LIN((150, 108, 66)), hip_y=3.0, arm_len=.92),
 'dragonEmp': dict(brow_w=0.4, bx=.06, hw=1.12, hip_y=3.95, leg_len=.55, sleeve=LIN((214, 166, 128)), sleeve_r=LIN((196, 62, 44)), leg=LIN((74, 84, 78)), skin=LIN((214, 166, 128)), shoe=LIN((20, 18, 24)), wide=1.6, hand_k=1.4, hip_w=.5, fw=.55, sh_y=1.0,
                cuffs=(((24, 22, 30), .9, 1.35, .2), ((210, 180, 60), 1.1, 1.0, .27))),      # the dragon emperor: bare arms (the left in red scale tattoo), black spiked wristbands with a gold edge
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
    """Flat cartoon fill for arms and legs (their ink line is a separate, slightly fatter tube behind them)."""
    m = bpy.data.materials.new('limb'); nt = nodes(m); t = N(nt, 'ShaderNodeBsdfToon'); t.inputs['Color'].default_value = (*col, 1); t.inputs['Size'].default_value = .7; t.inputs['Smooth'].default_value = .02
    finish(nt, addsh(nt, t.outputs[0], emission(nt, col, .75))); return m
def disc_obj(name, rx, ry, mat, inkm, parent, z):
    out = []
    for k, (m_, g) in enumerate(((inkm, 1.0), (mat, .8))):
        me = bpy.data.meshes.new(name); n = 20; me.from_pydata([(0, 0, 0)] + [(math.cos(i / n * 6.2832) * rx * g, math.sin(i / n * 6.2832) * ry * g, 0) for i in range(n)], [], [(0, i + 1, (i + 1) % n + 1) for i in range(n)])
        o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.data.materials.append(m_); o.parent = parent; o.location.z = z + k * .0002; o.visible_shadow = False; out.append(o)
    return out
def quad_obj(name, look, mat, pivot, parent, z, mx=1, pad=0):
    """A painted card as a quad on the plane, with its object origin at pivot (plane metres) so it can hinge there."""
    meta = json.load(open(os.path.join(CARD, look + '.json'))); mpp = U / meta['R']; w, h, fx, fy = (meta['w'] + 2 * pad) * mpp, (meta['h'] + 2 * pad) * mpp, (meta['feet_x'] + pad) * mpp, (meta['feet_y'] + pad) * mpp
    px, py = pivot; me = bpy.data.meshes.new(name); me.from_pydata([(-fx - .09 * U * 0 - px, -(h - fy) - py, 0), (w - fx - px, -(h - fy) - py, 0), (w - fx - px, fy - py, 0), (-fx - px, fy - py, 0)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(); [setattr(uv.data[i], 'uv', q) for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]
    if mx < 0:
        for v in me.vertices: v.co.x = -v.co.x
    o = bpy.data.objects.new(name, me); o.data.materials.append(mat); bpy.context.scene.collection.objects.link(o); o.parent = parent; o.location = (px * mx, py, z); o.visible_shadow = False; return o
def hair_card(look, mat, pivot, head, nfr, mx=1, nx=14, ny=14, amp=.06, z=-.0006, pin=True, speed=1.1):
    """Flowing hair (the white form): the hair card as a dense grid behind the head, parented to it, rippled sideways by a
    noise displacement whose texture scrolls upward, so the curls flicker and flow like white flames; the scalp end stays put."""
    meta = json.load(open(os.path.join(CARD, look + '.json'))); mpp = U / meta['R']; w, h, fx, fy = meta['w'] * mpp, meta['h'] * mpp, meta['feet_x'] * mpp, meta['feet_y'] * mpp
    px, py = pivot; x0, x1, y0, y1 = -fx - px, w - fx - px, -(h - fy) - py, fy - py
    vs, fs, uvs = [], [], []
    for j in range(ny + 1):
        for i in range(nx + 1): vs.append((x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny, 0))
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; fs.append((a, a + 1, a + nx + 2, a + nx + 1))
    me = bpy.data.meshes.new('hair'); me.from_pydata(vs, [], fs); uv = me.uv_layers.new()
    for poly in me.polygons:
        for li in poly.loop_indices: v = me.vertices[me.loops[li].vertex_index].co; uv.data[li].uv = ((v.x - x0) / (x1 - x0), (v.y - y0) / (y1 - y0))
    if mx < 0:
        for v in me.vertices: v.co.x = -v.co.x
    o = bpy.data.objects.new('hair', me); o.data.materials.append(mat); bpy.context.scene.collection.objects.link(o); o.parent = head; o.location = (0, 0, z); o.visible_shadow = False
    vg = o.vertex_groups.new(name='flow'); top = max(v.co.y for v in me.vertices); base = top - (top - min(v.co.y for v in me.vertices)) * .62
    for v in me.vertices: vg.add([v.index], (max(0.0, min(1.0, (v.co.y - base) / (top - base))) ** 1.3) if pin else 1.0, 'REPLACE')
    em = bpy.data.objects.new('hairflow', None); bpy.context.scene.collection.objects.link(em)
    tex = bpy.data.textures.new('hairflow', 'CLOUDS'); tex.noise_scale = .9; tex.noise_depth = 1
    for ax, k in (('X', 1.0), ('Y', .45)):
        d = o.modifiers.new('flow' + ax, 'DISPLACE'); d.texture = tex; d.texture_coords = 'OBJECT'; d.texture_coords_object = em; d.direction = ax; d.vertex_group = 'flow'; d.mid_level = .5; d.strength = amp * U * k * 9
    for f in range(1, nfr + 1, 2): em.location = (0, 0, (f - 1) / FPS * speed); em.keyframe_insert('location', frame=f)
    return o
def cartoon_env(t, t0, rise, hold, fall, over=.18):
    """0 before t0; snaps up to 1 with an overshoot, holds, snaps back with a rubber wobble."""
    if t < t0: return 0.0
    u = t - t0
    if u < rise: x = u / rise; return 1 + over * math.sin(x * math.pi) - (1 - x) ** 3      # overshoots past 1 on the way up
    if u < rise + hold: return 1.0 + .06 * math.sin((u - rise) * 18) * math.exp(-(u - rise) * 6)
    v = u - rise - hold
    if v < fall: x = v / fall; return (1 - x * x) * (1 - .1 * math.sin(x * 12))
    return -.12 * math.exp(-(v - fall) * 5) * math.sin((v - fall) * 22)                   # rings out after it snaps back
def zip_path(u):
    """A let-go balloon's flight (metres, relative to where he stood): loops left and right, up and around, landing back on the spot."""
    u = max(0.0, min(1.0, u)); e = math.sin(math.pi * u)
    return .95 * math.sin(2 * math.pi * 1.5 * u) * (1 - .25 * u), e * (.9 + .25 * math.sin(2 * math.pi * 2.5 * u))
def act_env(acts, name, t, rise, hold, fall):
    """Sum of cartoon envelopes for every act called name: [name, t0, (duration)]."""
    return sum(cartoon_env(t, a[1], rise, (a[2] if len(a) > 2 and isinstance(a[2], (int, float)) else hold), fall) for a in acts if a[0] == name)
def acting(R, acts, t, seed, quiet=False):
    """Acting channels at time t (seconds into the shot) from a list of acts [name, t0, args...]. Units: painter head units.
    Raw targets only: toon() runs them through springs, so every change overshoots a little and settles (fluid, never a snap-and-freeze)."""
    bx, hw = R['bx'], R['hw']; sx = {-1: bx - (hw - .1), 1: bx + (hw - .1)}; SD = R.get('side', False)   # SD: profile, facing +x
    c = dict(lean=1.7 * math.sin(t * 2.1 + seed) + .7 * math.sin(t * 5.3 + seed * 2), tilt=2.6 * math.sin(t * 2.6 + seed * 3) + 1.0 * math.sin(t * 6.1 + seed), hop=0.0, dx=0.0, squash=1 + .02 * math.sin(t * 3.3 + seed),
             hd=[0.0, .014 * math.sin(t * 8.9 + seed)], h={-1: [sx[-1] - .16 + .03 * math.sin(t * 2.3 + seed), 2.72 + .03 * math.sin(t * 3 + seed)], 1: [sx[1] + .16 + .03 * math.sin(t * 2.7 + seed), 2.72 + .03 * math.sin(t * 3.4 + seed)]},
             f={-1: [bx - R.get('fw', .32) + .02, 5.1], 1: [bx + R.get('fw', .32) + .02, 5.1]}, flip=1.0, own={-1: 0.0, 1: 0.0}, legown=0.0, puff=1.0, roll=0.0)
    if quiet: c['lean'] = c['tilt'] = 0.0; c['squash'] = 1.0                                     # motion capture supplies the idle life
    c['puff'] = 1 + .32 * act_env(acts, 'inflate', t, .3, .9, .25)      # blown up like a balloon, then deflated with a wobble
    for a in acts:            # ['zip', t0, dur]: let go like a balloon, he zips round the sky spinning, flailing and deflating, then lands
        if a[0] == 'zip' and a[1] - .05 <= t <= a[1] + a[2] + .6:
            u = (t - a[1]) / a[2]
            if u <= 1:
                px, pz = zip_path(u); c['dx'] += px; c['hop'] += pz; c['puff'] = max(c['puff'], 1 + .3 * (1 - u) ** .7 * (1 + .06 * math.sin(t * 55)))
                c['roll'] = 2 * math.pi * 2 * (u * u * (3 - 2 * u)); c['lean'] += 20 * math.sin(t * 19); c['tilt'] += 25 * math.sin(t * 31)      # two full spins, fast in the middle
                for sd in (-1, 1): c['h'][sd][0] += sd * .5 + .25 * math.sin(t * 27 + sd); c['h'][sd][1] -= .9 + .5 * math.sin(t * 23 + sd * 2)     # arms flapping up
                for sd in (-1, 1): c['f'][sd][1] -= .5 + .4 * math.sin(t * 21 + sd)                                                               # legs kicking
            else: c['squash'] *= 1 - .22 * math.exp(-7 * (u - 1) * a[2]) * math.cos(30 * (u - 1) * a[2])                                         # lands with a squash and a wobble
    if R.get('jelly') and not quiet:     # the awakened form never holds still: a rubbery bounce, wobble and sway all the time
        c['squash'] += .06 * math.sin(t * 7.6 + seed); c['tilt'] += 6 * math.sin(t * 4.3 + seed); c['lean'] += 3 * math.sin(t * 3.1 + seed * 2); c['hop'] += .04 * abs(math.sin(t * 5.4 + seed))
    if SD: c['h'] = {-1: [bx - .1, 2.7 + .03 * math.sin(t * 3 + seed)], 1: [bx + .16, 2.72 + .03 * math.sin(t * 3.4 + seed)]}; c['f'] = {-1: [bx - .3, 5.1], 1: [bx + .34, 5.1]}      # arms hang straight, a fighting stance
    def to(side, tgt, w):
        for i in (0, 1): c['h'][side][i] += (tgt[i] - c['h'][side][i]) * w
        c['own'][side] = max(c['own'][side], w)                                                   # this hand is placed on purpose (over the capture)
    for a in acts:
        k, t0 = a[0], a[1]; tt = t - t0; g = a[2:]
        def hold(rise=.2):   # eased in, optionally eased out at an "until" time given as the last number
            w = sm(tt / rise) if t0 > 1e-6 else 1.0         # an act that starts at (or before) the cut is already in its pose on frame 1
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
                c['legown'] = max(c['legown'], sm(tt / .08) * (1 - sm((tt - .8) / .1))); c['f'][d_][0] += d_ * (-.25 * ant + 1.25 * thr); c['f'][d_][1] -= .5 * ant + 1.25 * thr; c['lean'] += d_ * 4 * ant - d_ * 13 * thr; c['squash'] -= .05 * ant; to(-1, (bx - .5, 1.6), thr); to(1, (bx + .5, 1.7), thr)
        elif k == 'recoil':  # dir of the knock-back: head snaps, arms fly, a stagger step, then recover
            d_ = g[0]; w = bump(tt, .55); w2 = bump(tt, .22)
            c['lean'] += d_ * 11 * w; c['dx'] += d_ * .28 * w; c['squash'] -= .09 * w2; c['tilt'] += d_ * 14 * w2 + d_ * 5 * w; c['hop'] += .08 * w2
            to(-1, (bx + .1 + d_ * .5, 1.15) if SD else (bx - .8, 1.3), w); to(1, (bx + .4 + d_ * .5, .95) if SD else (bx + .8, 1.2), w); c['f'][d_][0] += d_ * .3 * w
        elif k == 'walk':    # dir, speed (m/s), optional stop time
            d_, v_ = g[0], g[1]; te = g[2] if len(g) > 2 else 1e9
            if tt > 0:
                on = 1 - sm((t - te) / .25); ph = tt * 11.5; c['legown'] = max(c['legown'], on)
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
def setlimb(sp, a, j, b, f, ext=None, r=.22):
    """Two straight bones with a small rounded corner at the joint (a quadratic fillet), keyed on frame f.
    ext: for each spline, how far past both end points it runs (an outline tube is longer than its fill, so cut ends get a line)."""
    p0 = (j[0] + (a[0] - j[0]) * r, j[1] + (a[1] - j[1]) * r); p1 = (j[0] + (b[0] - j[0]) * r, j[1] + (b[1] - j[1]) * r); pts = [a]
    for k in range(5): t = k / 4; pts.append(((1 - t) ** 2 * p0[0] + 2 * t * (1 - t) * j[0] + t * t * p1[0], (1 - t) ** 2 * p0[1] + 2 * t * (1 - t) * j[1] + t * t * p1[1]))
    pts.append(b)
    da = math.hypot(a[0] - j[0], a[1] - j[1]) or 1e-6; db = math.hypot(b[0] - j[0], b[1] - j[1]) or 1e-6
    for n_, sp_ in enumerate(sp if isinstance(sp, (list, tuple)) else [sp]):
        g = ext[n_] if ext else 0; pp = list(pts)
        if g: pp[0] = (a[0] + (a[0] - j[0]) / da * g, a[1] + (a[1] - j[1]) / da * g); pp[-1] = (b[0] + (b[0] - j[0]) / db * g, b[1] + (b[1] - j[1]) / db * g)
        for pt, q in zip(sp_.points, pp): pt.co = (q[0], q[1], 0, 1); pt.keyframe_insert('co', frame=f)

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
 'effort': dict(eo=.74, sl=8, by=-.05, ba=17, ms=.3, mo=0, mt=1, pw=1.0),       # straining: brows down, eyes narrowed, teeth gritted
 'wow': dict(eo=1.06, sl=0, by=.13, ba=-7, ms=.5, mo=.55, mt=0, pw=1.0),          # delighted surprise: eyes wide, small pupils, mouth open
 'cocky': dict(eo=.6, sl=6, by=-.02, ba=10, ms=.9, mo=0, mt=0, pw=1.0),          # a low-lidded smirk before he shows off
 'joy': dict(eo=.12, sl=0, by=.1, ba=-8, ms=1.0, mo=.9, mt=1, pw=1.0),        # laughing: eyes squeezed into joy arcs over the huge open grin
 'grin': dict(eo=1.0, sl=0, by=.06, ba=-5, ms=1.0, mo=.75, mt=1, pw=1.3),     # eyes squeezed into joy arcs over the big open grin     # the awakened form's wide toothy grin
}
DEFFACE = {'fishKnight': 'grin', 'fishKnightArm': 'grin', 'fishKnightUnd': 'grin', 'rubberKid': 'happy', 'rubberWhite': 'grin', 'rubberOld': 'bored', 'dragonEmp': 'angry', 'warden': 'angry', 'surgeon': 'smug', 'cloneShark': 'angry', 'cloneHawk': 'bored', 'cloneSnake': 'smug', 'cloneBear': 'neutral', 'genius': 'happy', 'iceAdm': 'bored', 'iceAdm_nap': 'sleep', 'magmaAdm': 'angry', 'fleetAdm': 'kind', 'marine': 'alert'}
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
        elif k == 'shock': ev += [(t0, 'shock', False), (t0 + .8, None, False)]
        elif k in ('sad', 'upset'): ev.append((t0, 'sad', True))
        elif k == 'flex': ev += [(t0, 'smug', False), (t0 + 1.2, None, False)]
        elif k == 'stretch': ev += [(t0, 'bored', False), (t0 + 1.4, None, False)]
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
        elif k == 'laugh' and not (len(a) > 2 and isinstance(a[-1], (int, float)) and t > a[-1]): fc['mo'] = .55 + .3 * math.sin(tt * 26); fc['eo'] = .12
        elif k == 'snore': fc['mo'] = .3 + .18 * math.sin(tt * 2.6)
        elif k == 'look': fc['lx'], fc['ly'] = a[2], a[3]
    return fc
def poly_obj(name, pts, mat, parent, z):
    me = bpy.data.meshes.new(name); me.from_pydata([(x, y, 0) for x, y in pts], [], [tuple(range(len(pts)))])
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.data.materials.append(mat); o.parent = parent; o.location.z = z; o.visible_shadow = False; return o
def ribbon_obj(name, pts, hw, mat, parent, z):
    """A drawn stroke: a ribbon along pts whose half-width follows hw (one value per point), so lines taper like brush strokes."""
    vs, fs = [], []; n = len(pts)
    for i, (x, y) in enumerate(pts):
        a, b = pts[max(0, i - 1)], pts[min(n - 1, i + 1)]; dx, dy = b[0] - a[0], b[1] - a[1]; L_ = math.hypot(dx, dy) or 1e-9; nx, ny = -dy / L_, dx / L_
        vs += [(x + nx * hw[i], y + ny * hw[i], 0), (x - nx * hw[i], y - ny * hw[i], 0)]
    for i in range(n - 1): fs.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fs)
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.data.materials.append(mat); o.parent = parent; o.location.z = z; o.visible_shadow = False; return o
def rect_obj(name, w, h, mat, parent, z):
    me = bpy.data.meshes.new(name); me.from_pydata([(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)], [], [(0, 1, 2, 3)])
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.data.materials.append(mat); o.parent = parent; o.location.z = z; o.visible_shadow = False; return o
def toon(cdef, cam, key_dir, nfr, ink, seed):
    sc = bpy.context.scene; look = cdef['look']; R = RIGS[look.replace('_nap', '')]; MAG = look == 'magmaAdm'; s_ = cdef.get('s', 1)
    head_look = 'iceAdm_naprig_head' if look == 'iceAdm_nap' else look + '_rig_head'; body_look = look.replace('_nap', '') + '_rig'; face = cdef.get('face', 0)
    if face: body_look = look + '_siderig'; head_look = body_look + '_head'; R = dict(R, hw=.36, fw=.13, side=True)      # side profile: narrow body, limbs from the middle; acts are authored facing right
    pl = bpy.data.objects.new('toon_' + look, None); sc.collection.objects.link(pl); cr_ = pl.constraints.new('COPY_ROTATION'); cr_.target = cam; cr_.mix_mode = 'BEFORE'      # BEFORE: the card's own Z rotation rolls it in the picture plane (the balloon spin)
    bm_, tv = card_mat(body_look, MAG); hm_, _ = card_mat(head_look, False); SIL = bool(cdef.get('sil'))
    if SIL: bm_ = sil_mat(body_look); hm_ = sil_mat(head_look)
    hip = M2(R['bx'], 2.96); neck = M2(0, 1.02); bx, hw = R['bx'], R['hw']
    mx = -1 if face < 0 else 1; XM = lambda q: (q[0] * mx, q[1])
    body = quad_obj('body', body_look, bm_, hip, pl, 0, mx); head = quad_obj('head', head_look, hm_, neck, pl, .0015, mx)
    sash = quad_obj('sash', body_look + '_sash', card_mat(body_look + '_sash', False)[0], hip, pl, .0068, mx) if (R.get('shorts') and os.path.exists(os.path.join(CARD, body_look + '_sash.json'))) else None      # in front of the shorts legs
    if os.path.exists(os.path.join(CARD, look + '_rig_hair.json')) and not face:      # flowing hair card behind the head
        hair_card(look + '_rig_hair', card_mat(look + '_rig_hair', False)[0], neck, head, nfr, mx)
    if os.path.exists(os.path.join(CARD, look + '_rig_fringe.json')) and not face and not SIL:      # the front locks: over the face skin, under the eyes and brows, no outline of their own
        hair_card(look + '_rig_fringe', card_mat(look + '_rig_fringe', False)[0], neck, head, nfr, mx, amp=.012, z=.0004)
    if os.path.exists(os.path.join(CARD, look + '_rig_smoke.json')) and not face and not SIL:   # the smoke band floating behind him, always drifting
        hair_card(look + '_rig_smoke', card_mat(look + '_rig_smoke', False)[0], (0, 0), pl, nfr, mx, nx=22, ny=22, amp=.045, z=-.004, pin=False, speed=.7)
    tw = quad_obj('twin', body_look, bm_, (0, 0), None, 0); tw.visible_shadow = True; tw.rotation_euler = (math.radians(90), 0, -math.atan2(-key_dir.x, -key_dir.y))
    for k in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_volume_scatter'): setattr(tw, k, False)
    sleeve, legm, skin, shoe = limb_mat(R['sleeve'], ink), limb_mat(R['leg'], ink), emit_mat('skin', R['skin'], .9), emit_mat('shoe', R['shoe'], .8); inkm = emit_mat('inkflat', PINK if not SIL else INKC[:3], 1)
    if SIL: sleeve = legm = skin = shoe = emit_mat('silflat', SILC, 1)
    wide = R.get('wide', 1.0)
    def curve(name, mat, r, z, parent=None, n=7):
        cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 4; cu.use_fill_caps = True; sp = cu.splines.new('POLY'); sp.points.add(n - 1)
        o = bpy.data.objects.new(name, cu); sc.collection.objects.link(o); o.data.materials.append(mat); o.parent = parent or pl; o.location.z = z; o.visible_shadow = False
        o.scale = (1, 1, FLAT)         # pressed flat like a paper cut-out, so the outline layers behind it stack by depth and never swallow it
        return o, sp
    PARTM, HAIRM, INKM, STM = OL['sil' if SIL else 'part'] * HW, OL['hair'] * HW, OL['ink'] * HW, OL['stick'] * HW; RIMX, RIMY = CUR['d'] * OL['rim'][0] * HW, OL['rim'][1] * HW
    CR = bool(R.get('cr'))                                # the creator's drawing: one thin dark-navy line, no rim band, no contour ring, no sticker border
    if CR: PARTM, HAIRM, INKM, STM, RIMX, RIMY = R.get('ink_w', .0145) * HW, .002 * HW, 0.0, 0.0, 0.0, 0.0
    FLAT, DZ = .003, .0004                                # tube flattening, and the depth step between one part's own layers
    rimc = RIM_OF.get(look, CUR['rim']); contm, stickm, rimm = emit_mat('contour', OL['ink_col'], 1), emit_mat('sticker', OL['stick_col'], 1), emit_mat('rimlight', rimc, 1)
    if CR: inkm = emit_mat('inkcr', R.get('ink_col', (.012, .010, .035)), 1); contm = stickm = rimm = inkm
    def flatcopy(name, data, mat, loc):
        o = bpy.data.objects.new(name, data); sc.collection.objects.link(o); o.parent = pl; o.location = loc; o.scale = (1, 1, FLAT); o.visible_shadow = False
        if mat: o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = mat
        return o
    def limb(name, mat, r, z):
        """A limb, the way the old engine drew a part. On the limb: fill, a hairline of ink, the rim-light band (a copy of the
        hairline tube shifted toward the light, so it only shows on the lit side) and the full ink line behind those. Just behind
        the whole figure: the dark contour ring and the cream sticker border. The rim copy is a little SHORTER than the limb
        (third item returned: how far each tube runs past the end points), so it never pokes out past a cut end onto the body.
        Shadow figures get the fill and a thin ink only."""
        o, sp = curve(name, mat, r, z); sps = [sp]
        if SIL: io, isp = curve(name + '_ink', inkm, r + PARTM, z - 3 * DZ); return o, sps + [isp], (0, 0)
        ho, hsp = curve(name + '_hair', inkm, r + HAIRM, z - DZ); ro, rsp = curve(name + '_rim', rimm, r + HAIRM, z - 2 * DZ); ro.location = (RIMX, RIMY, z - 2 * DZ)
        io, isp = curve(name + '_ink', inkm, r + PARTM, z - 3 * DZ)
        co, csp = curve(name + '_cont', contm, r + PARTM + INKM, CONT_Z); so, ssp = curve(name + '_st', stickm, r + PARTM + INKM + STM, STICK_Z)
        return o, sps + [hsp, rsp, isp, csp, ssp], (0, 0, -(abs(RIMX) + RIMY), 0, 0, 0)
    def blobpart(name, rx, ry, mat, z):
        """Hand or foot: the same stack as a limb, as discs. Offsets ride in custom props."""
        k0 = max(.5, 1 - .016 * HW / min(rx, ry)); fx_, fy_ = rx * k0, ry * k0; out = []
        layers = [(mat, 0, z, 0, 0), (inkm, PARTM, z - 3 * DZ / 3, 0, 0)] if SIL else [(mat, 0, z, 0, 0), (inkm, HAIRM, z - DZ / 3, 0, 0), (rimm, HAIRM, z - 2 * DZ / 3, RIMX, RIMY), (inkm, PARTM, z - DZ, 0, 0), (contm, PARTM + INKM, CONT_Z, 0, 0), (stickm, PARTM + INKM + STM, STICK_Z, 0, 0)]
        for m_, g, zz, ox, oy in layers:
            me = bpy.data.meshes.new(name); n = 22; me.from_pydata([(0, 0, 0)] + [(math.cos(i / n * 6.2832) * (fx_ + g), math.sin(i / n * 6.2832) * (fy_ + g), 0) for i in range(n)], [], [(0, i + 1, (i + 1) % n + 1) for i in range(n)])
            o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.data.materials.append(m_); o.parent = pl; o.location.z = zz; o.visible_shadow = False; o['ox'] = ox; o['oy'] = oy; out.append(o)
        return out
    # every part has its own depth slot 1.5 mm apart (its layers take 3 * DZ = 1.2 mm below it), so no part's ink can cut through another part:
    # far arm -1.5, body 0, head 1.5 (face parts up to 2.8), legs 3 / 4.5, feet 6 / 7.5, arms 9 / 10.5, hands 12 / 13.5, fists 15 / 16.5 (mm)
    aw, lw_ = R.get('arm_w', wide), R.get('leg_w', wide); hk = R.get('hand_k', 1.0)
    sleeve_r = limb_mat(R['sleeve_r'], ink) if R.get('sleeve_r') else sleeve      # one arm in its own colour (a tattooed arm)
    arms = {sd: limb('arm', sleeve_r if sd > 0 else sleeve, .16 * U * aw - .003, (-.0015 if (face and sd < 0) else (.009 if sd < 0 else .0105))) for sd in (-1, 1)}; legs = {sd: limb('leg', legm, .185 * U * lw_ - .003, (.003 if sd < 0 else .0045) * (-1 if R.get('legs_behind') else 1)) for sd in (-1, 1)}      # legs_behind: shorts / coat hem cover the tops of the legs
    hands = {sd: blobpart('hand', .2 * U * hk, .19 * U * hk, skin, (.012 if sd < 0 else .0135)) for sd in (-1, 1)}; fk = R.get('foot_k', (1.0, 1.0)); feet = {sd: blobpart('foot', .34 * U * (1 + (lw_ - 1) * .7) * fk[0], .14 * U * fk[1], shoe, (.006 if sd < 0 else .0075)) for sd in (-1, 1)}
    fore = {sd: limb('fore', limb_mat(R['skin'], ink), .16 * U * aw - .003, (.009 if sd < 0 else .0105) + .0002) for sd in (-1, 1)} if R.get('short_sleeve') else None      # bare forearms below a short sleeve
    shorts = R.get('shorts')            # (colour, length as a share of the thigh, width vs the leg, hem colour): a shorts leg that follows each thigh
    sleg = {sd: limb('sleg', limb_mat(LIN(shorts[0]), ink), .185 * U * lw_ * shorts[2], (.0052 if sd < 0 else .0058)) for sd in (-1, 1)} if shorts else None
    shem = {sd: blobpart('shem', .185 * U * lw_ * shorts[2] * 1.12, .085 * U, emit_mat('shem', LIN(shorts[3]), .95), (.0054 if sd < 0 else .006)) for sd in (-1, 1)} if shorts else None
    cuffs = {sd: [(blobpart('cuff', (.16 * U * wide - .003) * rm, (.16 * U * wide - .003) * rm, emit_mat('cuff', LIN(col_), em), (.0108 if sd < 0 else .0123)), k_) for (col_, em, rm, k_) in R.get('cuffs', ())] for sd in (-1, 1)}      # rolled sleeves and glowing armbands
    if not SIL and not CR: outline_card(body, body_look, hip, mx, 0, rimc); outline_card(head, head_look, neck, mx, .0015, rimc, head=True)
    flaps = []                                          # coat fronts: their own cards hung from the shoulders, swung by springs (the creator's coat follows the arm and lags the body)
    for tag, fx_, fy_ in R.get('flaps', ()):
        fm_, _ = card_mat(body_look + '_flap' + tag, False); piv = M2(fx_, fy_); flaps.append((quad_obj('flap', body_look + '_flap' + tag, fm_, piv, pl, .0009, mx), piv, -1 if fx_ < bx else 1))
    if os.environ.get('OP09_NOBODY'): body.hide_render = head.hide_render = True          # debug: limbs and outline layers only
    HSC, HDY = R.get('head_s', .72), R.get('head_dy', .3)          # how big the head art sits on the skeleton (Rick's own head is full size, centred on the origin)
    props = {}; su = HSC * U
    def HP(hx, hy): q = M2(hx * HSC, hy * HSC + HDY); return ((q[0] - neck[0]) * mx, q[1] - neck[1])      # head art units -> the head object's own space
    FR = None
    if SIL:   # two pale eyes glowing out of the dark
        eg = emit_mat('sileye', (.85, .95, 1.0), 2.2)
        for ex_ in (-.27, .27):
            for o_ in disc_obj('eye', .075 * U, .035 * U, eg, eg, head, .0004): o_.location.x, o_.location.y = HP(ex_, -.02)
    elif not R.get('painted_face'):     # the acting face (a creator-style head carries its own painted face for now)
        white, mdark = emit_mat('eyewhite', (.97, .95, .9), .95), emit_mat('mouthdark', (.32, .04, .07), .9); EY = .03 if look == 'fleetAdm' else R.get('eye_y', -.02)
        EDX = R.get('eye_dx', .27); eyes = [] if look == 'iceAdm_nap' else ([(.5, -.04, -1)] if face else [(-EDX, EY, -1), (EDX, EY, 1)])       # (x, y, which end of the lid is the inner one)
        if R.get('one_eye') and not face: eyes = [e for e in eyes if e[2] != R['one_eye']]          # the other eye is under a painted eyepatch
        sclera = emit_mat('sclera', R['eye_col'], .95) if R.get('eye_col') else white                 # a coloured eye (the fish knight's yellow eye)
        FR = dict(eyes=[], mouth=(.67, .5, .3) if face else (0, .49, R.get('mouth_w', .4)))
        su0_ = su; su = su0_ * R.get('eye_k', 1.0)          # eye_k: bigger eyes, lids, joy arcs (a goofier face)
        for (ex_, ey_, e_) in eyes:
            FEM = R.get('fem'); ek = 1.1 if FEM else 1.0
            IR = R.get('iris'); ik = 1.35 if IR else 1.0
            DOT = R.get('dot_eyes')                   # Rick's eyes: two small black ovals, no white
            dsc = disc_obj('eye', (.001 if DOT else R.get('eye_rx', .24)) * su * ek, (.001 if DOT else R.get('eye_ry', .21)) * su * ek, white, inkm, head, .0006); pu = disc_obj('pupil', (.075 if DOT else .1) * su * ek * ik, (.13 if DOT else .11) * su * ek * ik, emit_mat('iris', LIN(IR), 1) if IR else inkm, inkm, head, .001)
            KE = R.get('kael_eyes')
            if KE:    # drawn eyes: an almond white (outer corner a little higher), the lid a tapered lash stroke with a flick past the outer corner
                od = e_; rx_, th_, bh_, tl_ = .24 * su, .12 * su, .16 * su, .02 * su
                def almond(g):
                    U_ = [-1 + 2 * k / 16 for k in range(17)]
                    return [(od * u * (rx_ + g), (th_ + g) * max(0, 1 - u * u) ** .8 + tl_ * u) for u in U_] + [(od * u * (rx_ + g), -(bh_ + g) * max(0, 1 - u * u) ** .62 + tl_ * u) for u in reversed(U_[1:-1])]
                for o_ in dsc: o_.data = poly_obj('tmp', almond(.02 * su if o_ is dsc[0] else 0), inkm if o_ is dsc[0] else sclera, head, 0).data
                for o_ in [x for x in bpy.data.objects if x.name.startswith('tmp')]: bpy.data.objects.remove(o_)
                for o_ in pu: o_.scale = (1, 1, 1)
                if R.get('slit'):            # a slit pupil: the pupil discs squeezed thin and tall
                    for o_ in pu: o_.data = poly_obj('tmp', [(math.cos(a_ / 16 * 6.2832) * (.045 if o_ is pu[1] else .062) * su, math.sin(a_ / 16 * 6.2832) * (.14 if o_ is pu[1] else .16) * su) for a_ in range(16)], o_.data.materials[0], head, 0).data
                    for o_ in [x for x in bpy.data.objects if x.name.startswith('tmp')]: bpy.data.objects.remove(o_)
                if not R.get('ringeye'):
                    for o_ in disc_obj('eyeglint', .03 * su, .03 * su, white, white, pu[1], .0005): o_.location.x, o_.location.y = -.035 * su, .045 * su
            if IR:    # star-shaped pupils, as the clone kids have
                rs = .07 * su * ek; bm = bmesh.new(); vv = [bm.verts.new((math.cos(math.radians(90 + 36 * k)) * rs * (1 if k % 2 == 0 else .42), math.sin(math.radians(90 + 36 * k)) * rs * (1 if k % 2 == 0 else .42), 0)) for k in range(10)]; bm.faces.new(vv)
                st_ = _mesh_obj('starpupil', bm, (0, 0, .0001), inkm); st_.parent = pu[1]; st_.visible_shadow = False
                hl_ = disc_obj('irisglint', .025 * su, .025 * su, white, white, pu[1], .00015); [setattr(o_.location, 'x', -.035 * su) or setattr(o_.location, 'y', .035 * su) for o_ in hl_]
            lid = rect_obj('lid', (.001 if DOT else R.get('lid_w', .52)) * su * ek, .07 * su if FEM else (.001 if DOT else R.get('lid_h', .095)) * su, inkm, head, .0012); br = rect_obj('brow', .44 * su if FEM else (.4 * su if IR else (.26 * su if DOT else R.get('brow_w', .54) * su)), .05 * su if FEM else (.09 * su if IR else (.045 * su if DOT else R.get('brow_h', .12) * su)), inkm, head, .0013)
            if KE:
                od = e_; rx_, th_, tl_ = .24 * su, .12 * su, .02 * su; lp, lw = [], []
                for k in range(22):
                    u = -1 + 2.12 * k / 21
                    if u <= 1: lp.append((od * u * rx_, th_ * max(0, 1 - u * u) ** .8 + tl_ * u - th_)); lw.append((.016 + .034 * max(0, math.sin((u + 1.1) / 2.2 * math.pi)) ** .8) * su)
                    else: lp.append((od * (rx_ + (u - 1) * .3 * su), tl_ - th_ - (u - 1) * .1 * su)); lw.append(.014 * su)      # a plain heavy lid line, no lash flick
                lid.data = ribbon_obj('tmp', lp, lw, inkm, head, 0).data
                bp, bw = [], []
                for k in range(12): u = -1 + 2 * k / 11; bp.append((od * u * .22 * su, (.018 * (1 - u * u) + .02 * u) * su)); bw.append((.05 - .016 * (u + 1)) * su)
                br.data = ribbon_obj('tmp', bp, bw, inkm, head, 0).data
                for o_ in [x for x in bpy.data.objects if x.name.startswith('tmp')]: bpy.data.objects.remove(o_)
            if FEM:   # a feminine face: thin brows, lashes flicking out at the outer corner, blush, rose lips
                sg = 1 if ex_ > 0 else -1
                for (lx, ly, ang, ln_) in ((.27, .02, 35, .16), (.22, .06, 62, .12)): la = rect_obj('lash', ln_ * su, .04 * su, inkm, lid, .0001); la.location = (sg * lx * su, ly * su, .0001); la.rotation_euler[2] = math.radians(sg * ang)
                for o_ in disc_obj('blush', .15 * su, .07 * su, emit_mat('blush', (.95, .45, .5), .9), emit_mat('blush', (.95, .45, .5), .9), head, .0005): o_.location.x, o_.location.y = HP(ex_ + sg * .05, ey_ + .3)
            if R.get('ringeye'):      # red ring irises with a dark core and a glint (the awakened form)
                for o_ in pu: o_.data.materials[0] = emit_mat('ringred', LIN(R['ringeye']), 1.0) if o_ is pu[1] else inkm
                disc_obj('ringcore', .046 * su, .05 * su, inkm, inkm, pu[1], .0003)      # a big dark pupil inside a thin red ring (friendly, not wild)
                for o_ in disc_obj('ringglint', .022 * su, .022 * su, white, white, pu[1], .0005): o_.location.x, o_.location.y = -.03 * su, .035 * su
            ll = None
            if R.get('lower_lid'):    # Kael's eye: a thin line under the eye as well as the heavy upper lid
                ll = rect_obj('lowlid', R.get('eye_rx', .24) * 1.7 * su, .024 * su, inkm, head, .0011); ll.location.x, ll.location.y = HP(ex_, ey_ + R.get('eye_ry', .21) * .95)
            arc = None
            if R.get('arc_eyes'):     # the creator's laughing eyes: a thick upturned arc (eyes squeezed shut with joy)
                ap = [(math.cos(math.radians(12 + 156 * k / 16)) * .19 * su, math.sin(math.radians(12 + 156 * k / 16)) * .15 * su - .07 * su) for k in range(17)]
                arc = ribbon_obj('joyarc', ap, [(.008 + .034 * math.sin(k / 16 * math.pi) ** .7) * su for k in range(17)], inkm, head, .0012); arc.location.x, arc.location.y = HP(ex_, ey_)
            FR['eyes'].append(dict(c=HP(ex_, ey_), e=e_, dsc=dsc, pu=pu, lid=lid, br=br, by=HP(ex_, ey_ - .37 * R.get('eye_k', 1.0))[1], arc=arc, ll=ll))
        FR['sue'] = su; su = su0_
        mxp, myp, mw = FR['mouth']; FR['mc'] = HP(mxp, myp); FR['mw'] = mw * su
        if R.get('fem'): FR['mw'] = mw * su * .7
        FR['line'] = curve('mouth', emit_mat('lips', (.55, .12, .18), 1) if R.get('fem') else inkm, .03 * su, .0008, head, 5); FR['open'] = disc_obj('mopen', .19 * su * R.get('open_k', 1.0), .17 * su * R.get('open_k', 1.0), mdark, inkm, head, .0008)
        if R.get('open_k'):                      # a cartoon open mouth: a tongue in the bottom of it
            ok_ = R['open_k']; tq_ = disc_obj('otongue', .11 * su * ok_, .06 * su * ok_, emit_mat('tongue', (.95, .42, .5), .95), emit_mat('tongue', (.95, .42, .5), .95), FR['open'][-1], .0001)
            for o_ in tq_: o_.location.y = -.085 * su * ok_
        tg = bpy.data.objects.new('teeth', None); sc.collection.objects.link(tg); tg.parent = head; tg.location = (*FR['mc'], .0009); FR['teeth'] = tg
        if R.get('grin_smile'):                  # a huge open laughing grin: a D-shaped mouth, a row of top teeth, a tongue
            def dshape(nm, sx_, sy_, mat_, z_, top=.07, dip=.05):
                bm = bmesh.new(); pts = [((u / 10) * sx_, top * su - dip * su * (u / 10) ** 2) for u in range(-10, 11)] + [(math.sin(a_) * sx_, top * su - dip * su - sy_ * math.cos(a_) * .9) for a_ in [math.pi / 2 - k * math.pi / 16 for k in range(1, 16)]]
                bm.faces.new([bm.verts.new((x_, y_, 0)) for x_, y_ in pts]); o_ = _mesh_obj(nm, bm, (0, 0, z_), mat_); o_.parent = tg; o_.visible_shadow = False; return o_
            GH = R.get('grin_h', 1.0); dshape('gb', mw * su * .62, .3 * su * GH, inkm, 0); dshape('gr', mw * su * .55, .25 * su * GH, emit_mat('mouthred', (.62, .08, .14), .95), .0001)
            tmat = emit_mat('teethcol', R['teeth_col'], .95) if R.get('teeth_col') else white
            dshape('gt', mw * su * .55, .07 * su, tmat, .0002, top=.055, dip=.04)
            if R.get('fangs'):                     # two big fangs jutting UP from the lower jaw (an underbite), over the mouth's top edge
                for s_f in (-1, 1):
                    for k_f, (g_f, m_f) in enumerate(((.022 * su, inkm), (0, tmat))):
                        bm = bmesh.new(); bm.faces.new([bm.verts.new(v) for v in ((s_f * mw * su * .3 - .05 * su - g_f, -.2 * su - g_f, 0), (s_f * mw * su * .3 + .05 * su + g_f, -.2 * su - g_f, 0), (s_f * mw * su * .3, .1 * su + g_f, 0))])
                        o_f = _mesh_obj('fang', bm, (0, 0, .0004 + .0001 * k_f), m_f); o_f.parent = tg; o_f.visible_shadow = False
            tq = disc_obj('tongue', mw * su * .26, .09 * su, emit_mat('tongue', (.95, .42, .5), .95), inkm, tg, .0002); [setattr(o_.location, 'y', -.16 * su * R.get('grin_h', 1.0)) for o_ in tq]
            gg = bpy.data.objects.new('grit', None); sc.collection.objects.link(gg); gg.parent = head; gg.location = (*FR['mc'], .0009); FR['grit'] = gg      # clenched teeth for effort and pain (the grin is for joy)
            for nm_, sx_, sy_, mat_, z_, tp_ in (('gtb', mw * su * .6, .2 * su, inkm, 0, .075), ('gtw', mw * su * .53, .13 * su, white, .0001, .05)):      # the same D mouth as the grin, clamped nearly shut: a wide strip of teeth
                o_ = dshape(nm_, sx_, sy_, mat_, z_, top=tp_, dip=.035); o_.parent = gg
            for k_ in (-2, -1, 0, 1, 2): rect_obj('gtl', .014 * su, .15 * su, inkm, gg, .0002).location = (k_ * mw * su * .2, -.02 * su, .0002)
            rect_obj('gtm', mw * su * 1.0, .012 * su, inkm, gg, .0003).location.y = -.03 * su
        else:
            rect_obj('tb', mw * su * 1.2, .22 * su, inkm, tg, 0); rect_obj('tw', mw * su * 1.06, .14 * su, white, tg, .0001)
            for k_ in (-1, 0, 1): rect_obj('tl', .018 * su, .14 * su, inkm, tg, .0002).location.x = k_ * mw * su * .27
    pw = cdef.get('power'); prop_sides = R.get('prop_sides', (-1, 1)) if ((pw or R.get('always_prop')) and R.get('prop')) else ()          # powered up: both fists are wrapped (lava, or ice hugging the hand)
    for sd in prop_sides:
        pm_, _ = card_mat(body_look + '_prop', MAG); anchor = M2(0, 0); props[sd] = quad_obj('prop', body_look + '_prop', pm_, anchor, pl, .015, mx); outline_card(props[sd], body_look + '_prop', anchor, mx, .015 + (.0015 if sd > 0 else 0), rimc)
    SW = None
    SWSD = R.get('sword_side', 1)
    if R.get('sword3d') == 'rod':   # the surgeon's long sword as the creator shows it: a real 3D rod stood beside him, gripped low, taller than his hat
        SW = bpy.data.objects.new('sword', None); sc.collection.objects.link(SW); SW.parent = pl; SW.rotation_euler[2] = math.radians(5.5)
        rx90 = (math.radians(90), 0, 0); blk, whi, gold, red = emit_mat('rodblack', (.012, .011, .022), 1), emit_mat('rodwhite', (.9, .9, .96), 1), emit_mat('rodgold', (.9, .55, .04), 1), emit_mat('rodred', (.75, .03, .04), 1)
        sb = cyl('scabbard', (0, .66, 0), .03, 2.16, blk, 14, rx90, sm=True); sb.parent = SW; inkhull(sb, ink, .006)
        for k in range(8):                               # the wrapped hilt: black and white bands
            hb = cyl('hilt', (0, 1.78 + k * .075, 0), .026, .075, whi if k % 2 else blk, 12, rx90, sm=True); hb.parent = SW
        for k in range(7):                               # white crosses down the scabbard
            for a_ in (45, -45): xb = box('cross', (0, -.2 + k * .29, .031), (.045, .009, .003), whi); xb.parent = SW; xb.rotation_euler[2] = math.radians(a_)
        for a_ in (0, 90): gd = box('guard', (0, 1.74, 0), (.3, .03, .03), gold); gd.parent = SW; gd.rotation_euler[1] = math.radians(a_); inkhull(gd, ink, .006)
        for (dx_, dz_) in ((0, 0), (-.06, 0), (.06, 0), (0, .05)): tf = ball('tuft', (dx_, 1.6, dz_), .055, whi); tf.parent = SW; inkhull(tf, ink, .006)
        ts = cyl('tassel', (.06, 1.36, .03), .03, .1, red, 10, rx90, r2=.004); ts.parent = SW; inkhull(ts, ink, .005)
        for o_ in SW.children: o_.visible_shadow = False
    elif R.get('sword3d'):   # his real sword (docs/ref/op10/swordsman_sword_ref.jpg): a huge curved black blade longer than he is, a pale blue edge band,
        # a long gold cross-guard, a long white wrapped grip and a gold pommel, carried over his shoulder. Built in 3D and lit with the scene.
        SW = bpy.data.objects.new('sword', None); sc.collection.objects.link(SW); SW.parent = pl; SW.rotation_euler[2] = math.radians(-38)
        blk, edge, goldm = toon_mat('swordblack', (.07, .07, .1), .25), emit_mat('swordedge', (.62, .84, 1.0), 1.3), toon_mat('swordgold', (1.0, .8, .25), .5)
        L_, W_, T_, bend = 2.1, .15, .02, .18
        def bladestrip(name, w0, w1, mat, z):
            bm = bmesh.new(); n = 24; top, bot = [], []
            for i in range(n + 1):
                u = i / n; y = .28 + u * L_; xo = bend * (u ** 2)                       # a gentle curve toward the back
                w_ = (w0 + (w1 - w0) * u) * (1 - .55 * max(0, (u - .9) / .1))         # tapers to the point
                top.append(bm.verts.new((xo + w_, y, z))); bot.append(bm.verts.new((xo - (W_ * .5 if w0 > 0 else 0), y, z)))
            for i in range(n): bm.faces.new([bot[i], top[i], top[i + 1], bot[i + 1]])
            bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=T_); o = _mesh_obj(name, bm, (0, 0, 0), mat); o.parent = SW; o.visible_shadow = False; return o
        bl = bladestrip('blade', W_ * .5, W_ * .45, blk, 0); inkhull(bl, inkm, .006)
        ed = bladestrip('bladeedge', W_ * .5 + .065, W_ * .45 + .055, edge, -.002)            # the pale blue cutting edge showing along one side
        gd = box('crossguard', (0, .27, 0), (.5, .045, .045), goldm); gd.parent = SW; inkhull(gd, inkm, .005)
        for g_s in (-1, 1): c_ = box('guardcap', (g_s * .26, .27, 0), (.04, .06, .06), goldm); c_.parent = SW
        gp = bpy.data.materials.new('swordgrip'); ntg = nodes(gp); tcg = N(ntg, 'ShaderNodeTexCoord'); xg = N(ntg, 'ShaderNodeSeparateXYZ'); L(ntg, tcg.outputs['Object'], xg.inputs[0])
        fg = mth(ntg, 'FRACT', mth(ntg, 'MULTIPLY', mth(ntg, 'ADD', xg.outputs['Z'], mth(ntg, 'MULTIPLY', xg.outputs['X'], 1.2)), 22.0)); cg = mixrgb(ntg, mth(ntg, 'GREATER_THAN', fg, .78), (.97, .97, .98), (.55, .55, .62))
        tg_ = N(ntg, 'ShaderNodeBsdfToon'); L(ntg, cg, tg_.inputs['Color']); finish(ntg, addsh(ntg, tg_.outputs[0], emission(ntg, cg, .45)))
        g_ = cyl('grip', (0, .02, 0), .042, .5, gp, 20, (math.radians(90), 0, 0), sm=True); g_.parent = SW; inkhull(g_, inkm, .005)
        pm_ = cyl('pommel', (0, -.25, 0), .036, .06, goldm, 20, (math.radians(90), 0, 0), sm=True); pm_.parent = SW; inkhull(pm_, inkm, .004)
    tmax = .36 if MAG else .48; tv.outputs[0].default_value = -1; acts = cdef.get('acts', []); x0, y0 = cdef.get('x', 0), cdef.get('y', 0)
    A1, A2, L1, L2 = .8 * U * R.get('arm_len', 1), .74 * U * R.get('arm_len', 1), 1.12 * U * R.get('leg_len', 1), 1.06 * U * R.get('leg_len', 1); dface = cdef.get('mood') or DEFFACE.get(look, 'neutral')
    SP = None                                           # spring state: every channel chases its target, overshoots a little and settles
    MOV = MR.Mo(acts, dface, seed, nfr / FPS) if cdef.get('mocap') else None                        # real captured motion (opt-in; the user preferred the old acting)
    OLD = None if (MOV or cdef.get('procedural') or look == 'iceAdm_nap') else OA.Old(acts, dface, seed, nfr / FPS)   # the old engine's poses, snaps and life
    KEEP = ('headshake', 'turn', 'walk', 'snore', 'shiver', 'enter', 'exit', 'shake', 'zip', 'inflate')      # acting() handles these on top of the old engine's poses
    pacts = [a for a in acts if a[0] not in MR.ACTMAP] if MOV else ([a for a in acts if a[0] in KEEP] if OLD else acts); LEGM = L1 + L2; lerp2 = lambda a, b, w: (a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w)
    facts = acts
    if OLD:                                             # faces follow the old expression track (sampled at 24 fps), mouths still flap on talk and laugh
        facts, last = [], None
        for k_ in range(-2, nfr + 1):
            tt_ = k_ / FPS; nm_ = OLD.at(tt_)['expr'] or dface
            if nm_ != last: facts.append(['face', tt_, nm_]); last = nm_
        for a in acts:
            if a[0] == 'talk': facts.append(['talk', a[1], a[1] + 2.0])
            if a[0] == 'laugh': facts.append(['laugh', a[1], a[1] + 1.3])
        if any(a[0] == 'face' for a in acts):           # faces set by hand win over the pose track
            facts = [x for x in facts if x[0] != 'face'] + [['face', -9.0, dface]] + [a for a in acts if a[0] == 'face']
    if R.get('facemap'):                                # a character's own take on each expression (the white form grins through everything)
        facts = [[x[0], x[1], R['facemap'].get(x[2], x[2])] + x[3:] if x[0] == 'face' and len(x) > 2 else x for x in facts]
    HANDS = {}
    def spring(key, target, k=.42, d=.52):
        x, v = SP.get(key, (target, 0.0)); v = v * d + (target - x) * k; x += v; SP[key] = (x, v); return x
    for f in range(-11, nfr + 1):                       # 12 frames of pre-roll so the springs are already alive on frame 1
        t = (f - 1) / FPS; c = acting(R, pacts, t, seed, quiet=MOV is not None)
        if SP is None: SP = {}
        TN = max(-1.0, min(1.0, sum(a[2] * max(0.0, min(1.0, (t - (a[1] - .1)) / .14)) * max(0.0, min(1.0, 1 - (t - (a[3] if len(a) > 3 else 9e9)) / .16)) for a in acts if a[0] == 'turnto')))
        TN = spring('tn', TN, .4, .5); c['lean'] += 7 * TN; c['hd'][0] += .12 * TN          # ['turnto', t0, dir, t1]: he faces what he is acting on (head and features slide that way, body leans in)
        for sd in (-1, 1):
            c['h'][sd] = [spring(('hx', sd), c['h'][sd][0]), spring(('hy', sd), c['h'][sd][1])]
            c['f'][sd] = [spring(('fx', sd), c['f'][sd][0], .55, .4), spring(('fy', sd), c['f'][sd][1], .55, .4)]
        lean0 = SP.get('lean', (c['lean'], 0))[0]; c['lean'] = spring('lean', c['lean'], .34, .56); lv = c['lean'] - lean0
        c['tilt'] = spring('tilt', c['tilt'] + max(-10, min(10, lv * 2.4)), .36, .58)                 # the head lags behind the body, then catches up
        c['squash'] = spring('sq', c['squash'], .5, .45)
        if f < 1: continue
        if OLD:                                                                                 # the old engine: snap poses, stance, weight shift, bob, beats, squash
            o_ = OLD.at(t); c['lean'] += o_['lean']; c['tilt'] += o_['tilt'] + 6 * o_['beat']; c['hop'] += (-o_['drop'] + .6 * o_['jump']) * U
            c['dx'] += o_['hipX'] * U + o_['shake'] * .035 * math.sin(t * 95) + o_['push']; c['squash'] *= o_['squash']
            c['hd'][0] += o_['twist'] * .05; c['hd'][1] -= .03 * o_['beat']
            sp_ = o_['spin']; c['flip'] *= max(.06, abs(sp_))      # a paper turn: the card narrows to an edge and opens again (a mirrored card showed its blank back for a few frames)
            for sd in (-1, 1):
                j_ = 0 if sd < 0 else 1; c['f'][sd] = [bx + sd * (R.get('fw', .32) + o_['w'] / 2 + o_['kx'][j_]) + .02 - o_['hipX'], 5.1 + o_['drop'] - o_['lift'][j_]]
        if MOV:                                                                                 # the capture: body lean, head, hips dropping into bent knees, feet planted
            m = MOV.at(t, bool(face)); c['lean'] += m['lean']; c['tilt'] += m['tilt']; c['hop'] += LEGM * m['drop']; c['dx'] += max(-.3, min(.3, LEGM * m['plant']))
        if pw: q = min(1, max(0, (t - pw[0]) / pw[1])); tv.outputs[0].default_value = -.02 + tmax * (1 - (1 - q) ** 2); tv.outputs[0].keyframe_insert('default_value', frame=f)
        sq = c['squash']; rl_ = c.get('roll', 0.0); hr_ = 1.15 * s_; pl.location = (x0 + c['dx'] * (face or 1) + hr_ * math.sin(rl_), y0, .01 + c['hop'] - cdef.get('sink', 0) + hr_ * (1 - math.cos(rl_))); pl.rotation_euler = (0, 0, rl_); pl.keyframe_insert('rotation_euler', frame=f); pf = c.get('puff', 1.0); pl.scale = (s_ * c['flip'] / math.sqrt(sq) * pf, s_ * sq * pf, s_ * pf); pl.keyframe_insert('location', frame=f); pl.keyframe_insert('scale', frame=f)      # sink: sitting on a toilet, standing in a tub
        tw.location = (x0 + c['dx'] * (face or 1), y0, .01 + c['hop']); tw.scale = (s_, s_, s_); tw.keyframe_insert('location', frame=f)
        th = -math.radians(c['lean']); ct, st = math.cos(th), math.sin(th)
        def lean_pt(p):  dx_, dy_ = p[0] - hip[0], p[1] - hip[1]; return (hip[0] + dx_ * ct - dy_ * st, hip[1] + dx_ * st + dy_ * ct)
        body.rotation_euler[2] = th * mx; body.keyframe_insert('rotation_euler', frame=f)
        if sash is not None: sash.rotation_euler[2] = th * mx; sash.keyframe_insert('rotation_euler', frame=f)
        nk = lean_pt(neck); head.location = ((nk[0] + c['hd'][0] * U) * mx, nk[1] + c['hd'][1] * U, .0015); head.rotation_euler[2] = (th * .6 - math.radians(c['tilt'])) * mx; head.keyframe_insert('location', frame=f); head.keyframe_insert('rotation_euler', frame=f)
        HS = {}
        for sd in (-1, 1):
            S = lean_pt(M2(bx + sd * (hw - .1), R.get('sh_y', 1.22))); T = M2(*c['h'][sd]); T = (T[0] + (nk[0] - neck[0]) * .5, T[1])
            E, T = ik2(S, T, A1, A2, lambda e, sd=sd: -e[1] * 1.0 + sd * e[0] * .6)            # elbow hangs down and out
            if MOV:                                                                             # captured arm, unless an act places this hand on purpose
                nu, nv = m['arm'][sd]; Em = (S[0] + nu[0] * A1, S[1] + nu[1] * A1); Tm = (Em[0] + nv[0] * A2, Em[1] + nv[1] * A2)
                w_ = 1.0 if (SW is not None and sd == SWSD) else min(1.0, c['own'][sd]); E, T = lerp2(Em, E, w_), lerp2(Tm, T, w_)
            if OLD and not (SW is not None and sd == SWSD):                                        # old pose angles: upper arm out from hanging, forearm relative; turned with the body
                a_, b_ = o_['Q'][0 if sd < 0 else 1]; rt = lambda v: (v[0] * ct - v[1] * st, v[0] * st + v[1] * ct)
                u_ = rt((math.sin(a_) * sd, -math.cos(a_))); v_ = rt((math.sin(a_ + b_) * sd, -math.cos(a_ + b_)))
                E = (S[0] + u_[0] * A1, S[1] + u_[1] * A1); T = (E[0] + v_[0] * A2, E[1] + v_[1] * A2)
            for a_s in acts:                                                                    # ['gstretch', t0, side, reach, (dy)]: a rubber arm shooting out
                if a_s[0] == 'gstretch' and len(a_s) > 2 and a_s[2] * mx == sd:
                    w_s = cartoon_env(t, a_s[1], .1, a_s[5] if len(a_s) > 5 else .3, .22, .12)      # optional 6th value: how long the arm stays out
                    if w_s:
                        reach = (a_s[3] if len(a_s) > 3 else 3.0) * (A1 + A2); dy_ = (a_s[4] if len(a_s) > 4 else 0) * U
                        Tg = (S[0] + sd * reach, S[1] + dy_); Tn = (T[0] + (Tg[0] - T[0]) * w_s, T[1] + (Tg[1] - T[1]) * w_s)
                        sag = .12 * U * math.sin(min(1, w_s) * math.pi) * (1 if t - a_s[1] > .3 else -1)
                        E = ((S[0] + Tn[0]) / 2, (S[1] + Tn[1]) / 2 + sag); T = Tn
            for a_g in acts:                                                                    # ['grip', t0, side, t1, x_world, z_from, z_to, rise]: a rubber arm reaches a world point, grabs it and hauls it up
                if a_g[0] == 'grip' and len(a_g) > 6 and a_g[2] * mx == sd:
                    g0, g1, gx, gz0, gz1 = a_g[1], a_g[3], a_g[4], a_g[5], a_g[6]; rise_ = a_g[7] if len(a_g) > 7 else .3
                    w_g = max(0.0, min(1.0, (t - (g0 - .22)) / .16)) * max(0.0, min(1.0, 1 - (t - g1) / .12))
                    if w_g > 0:
                        u_g = max(0.0, min(1.0, (t - g0) / rise_)); zz = gz0 + (gz1 - gz0) * (1 - (1 - u_g) ** 3) + (.05 * (gz1 - gz0) * math.sin((t - g0) * 9) if t > g0 + rise_ else 0)
                        Tg = ((gx - x0 - c['dx']) / s_, (zz - c['hop']) / s_); Tn = (T[0] + (Tg[0] - T[0]) * w_g, T[1] + (Tg[1] - T[1]) * w_g)
                        E = ((S[0] + Tn[0]) / 2 + sd * .05 * U, (S[1] + Tn[1]) / 2 - .04 * U); T = Tn
            HANDS[(f, sd)] = T
            S, E, T = XM(S), XM(E), XM(T)
            hr_ = .48 if R.get('hose') else .22                                                 # hose: the elbow is one long curve (rubber-hose arms), not a corner
            if R.get('hose'): bow_ = .1 * U * sd * mx * (1 + .4 * math.sin(t * 5 + sd)); E = (E[0] + bow_, E[1] - abs(bow_) * .5)          # a loose rubbery bow even when the arm is straight
            setlimb(arms[sd][1], S, E, T, f, arms[sd][2], hr_)
            if fore: Es = (E[0] + (S[0] - E[0]) * .12, E[1] + (S[1] - E[1]) * .12); setlimb(fore[sd][1], Es, E, T, f, fore[sd][2], hr_)
            show_hand = sd not in props
            for o in hands[sd]: o.location.x, o.location.y = T[0] + o['ox'], T[1] + o['oy']; o.scale = (1, 1, 1) if show_hand else (0, 0, 0); o.keyframe_insert('location', frame=f)
            for (objs, k_) in cuffs[sd]:
                for o in objs: o.location.x, o.location.y = T[0] + (E[0] - T[0]) * k_ + o['ox'], T[1] + (E[1] - T[1]) * k_ + o['oy']; o.keyframe_insert('location', frame=f)
            if sd in props: po = props[sd]; po.location = (T[0], T[1] + .03, .015 + (.0015 if sd > 0 else 0)); po.keyframe_insert('location', frame=f)
            if SW is not None and sd == SWSD and R.get('sword3d') == 'rod': SW.location = (T[0], T[1], .02); SW.keyframe_insert('location', frame=f)      # stood in front of the body; the fist is drawn over it
            HS[sd] = (S, T)
            if SW is not None and sd == SWSD and R.get('sword3d') != 'rod': SW.location = (T[0], T[1] + .02, -.0035)      # behind the head and body: the blade rests over his shoulder; SW.keyframe_insert('location', frame=f)
            Hh = M2(bx + sd * (.06 if face else R.get('hip_w', .28)), R.get('hip_y', 2.98)); F = M2(*c['f'][sd])
            K, F = ik2(Hh, F, L1, L2, (lambda e: e[0]) if face else (lambda e, sd=sd: sd * e[0] * (1 if abs(F[0] - Hh[0]) < .25 * U else 0) + e[0] * (F[0] - Hh[0])))   # side-on: knees bend forward; front-on: outward
            if MOV and c['legown'] < 1:
                lu, lw = m['leg'][sd]; Km = (Hh[0] + lu[0] * L1, Hh[1] + lu[1] * L1); Fm = (Km[0] + lw[0] * L2, Km[1] + lw[1] * L2); K, F = lerp2(Km, K, c['legown']), lerp2(Fm, F, c['legown'])
            Hh, K, F = XM(Hh), XM(K), XM(F)
            setlimb(legs[sd][1], Hh, K, F, f, legs[sd][2])
            if sleg:                                                                            # the shorts leg rides the thigh, so bent knees take the shorts with them
                kk = shorts[1]; Hs = (Hh[0] + (Hh[0] - K[0]) * .18, Hh[1] + (Hh[1] - K[1]) * .18); Bs = (Hh[0] + (K[0] - Hh[0]) * kk, Hh[1] + (K[1] - Hh[1]) * kk)
                setlimb(sleg[sd][1], Hs, ((Hs[0] + Bs[0]) / 2, (Hs[1] + Bs[1]) / 2), Bs, f, sleg[sd][2]); ang_ = math.atan2(K[1] - Hh[1], K[0] - Hh[0]) + math.pi / 2
                for o in shem[sd]: o.location.x, o.location.y = Bs[0] + o['ox'], Bs[1] + o['oy']; o.rotation_euler[2] = ang_; o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_euler', frame=f)
            for o in feet[sd]: o.location.x, o.location.y = F[0] + (mx * .16 * U if face else sd * .1 * U) + o['ox'], F[1] + .03 + o['oy']; o.keyframe_insert('location', frame=f)
        for fo, piv, fsd in flaps:                                                              # coat fronts: pulled up and out by a raised arm, lagging the body, overshooting, settling
            S_, T_ = HS[fsd * mx] if (fsd * mx) in HS else HS[fsd]; rise = max(0.0, min(1.0, (T_[1] - S_[1]) / (1.3 * U) + .15)); out_ = max(0.0, min(1.0, abs(T_[0] - S_[0]) / (1.2 * U)))
            tgt = fsd * (.2 * rise + .1 * out_ * rise) - th * .55 - fsd * .0 + .9 * (SP.get(('flapdx', fsd), (c['dx'], 0))[0] - c['dx'])
            SP[('flapdx', fsd)] = (SP.get(('flapdx', fsd), (c['dx'], 0))[0] * .7 + c['dx'] * .3, 0)
            ang = spring(('flap', fsd), tgt, .2, .78); pv = lean_pt(piv); fo.location = (pv[0] * mx, pv[1], .0009); fo.rotation_euler[2] = (th + ang) * mx
            fo.keyframe_insert('location', frame=f); fo.keyframe_insert('rotation_euler', frame=f)
        if FR:                                                                                  # pose the face
            fc = face_at(facts, t, dface, seed); op = max(.05, fc['eo']); tsh = TN * .12 * su * mx; fc['lx'] += .9 * TN
            sue = FR.get('sue', su)
            for E_ in FR['eyes']:
                cx_, cy_ = E_['c']; e_ = E_['e'] * mx; cx_ += tsh - (.035 * sue * mx * TN if e_ * TN * mx > 0 else 0)
                pv = max(0.0, act_env(acts, 'pop', t, .1, .8, .2))                       # cartoon eyes: shoot out of the head on springs, huge
                ox_, oy_, gk = e_ * .22 * sue * pv, .32 * sue * pv, 1 + 2.3 * pv; op_ = op if pv < .05 else 1.0
                for k_o, o in enumerate(E_['dsc']):         # ink and white keep their own depth (coplanar they z-fight into grey streaks)
                    o.location.x, o.location.y = cx_ + ox_, cy_ + oy_; o.location.z = .0006 + .0002 * k_o + .01 * pv; o.scale = (gk, op_ * gk, 1); o.keyframe_insert('scale', frame=f); o.keyframe_insert('location', frame=f)
                for o in E_['pu']: o.location.x, o.location.y = cx_ + fc['lx'] * .05 * sue * mx + (.03 * sue * mx if face else 0), cy_ + fc['ly'] * .04 * sue - .02 * sue * op + oy_; o.location.x += ox_; o.location.z = .001 + .0002 * E_['pu'].index(o) + .0102 * pv; o.scale = (fc['pw'] * (1 + 1.6 * pv), fc['pw'] * (1 + 1.6 * pv) * min(1, op * 1.4), 1); o.keyframe_insert('location', frame=f); o.keyframe_insert('scale', frame=f)
                if E_.get('arc') is not None:
                    shut = op < .3; E_['arc'].scale = (1, 1, 1) if shut else (0, 0, 0); E_['arc'].keyframe_insert('scale', frame=f)
                    for o in E_['pu'] + E_['dsc']: o.scale = (0, 0, 0) if shut else o.scale; o.keyframe_insert('scale', frame=f)
                    for o in ([E_['ll']] if E_.get('ll') is not None else []): o.scale = (0, 0, 0) if shut else (1, 1, 1); o.keyframe_insert('scale', frame=f)
                if E_.get('arc') is not None: E_['lid'].scale = (0, 0, 0) if op < .3 else (1, 1, 1); E_['lid'].keyframe_insert('scale', frame=f)
                lid = E_['lid']; lid.location.x, lid.location.y = cx_, cy_ + R.get('lid_k', .168) * sue * op - .01 * sue; lid.rotation_euler[2] = math.radians(fc['sl']) * e_; lid.keyframe_insert('location', frame=f); lid.keyframe_insert('rotation_euler', frame=f)
                br = E_['br']; br.location.x, br.location.y = cx_, E_['by'] + fc['by'] * sue + (.05 * sue if (dface == 'smug' and E_['e'] > 0) else 0); br.rotation_euler[2] = math.radians(fc['ba']) * e_; br.keyframe_insert('location', frame=f); br.keyframe_insert('rotation_euler', frame=f)
            jd = max(0.0, act_env(acts, 'jaw', t, .12, .8, .25)) + .7 * max(0.0, act_env(acts, 'pop', t, .1, .8, .2))   # jaw drops to the floor
            if jd > .02: fc = dict(fc, mo=max(fc['mo'], 1.0 + 2.2 * jd), mt=0)
            mcx, mcy = FR['mc']; mcx += tsh * .9; mw_ = FR['mw']; opened = fc['mo'] > .08; teeth = fc['mt'] > .5
            for i_, pt in enumerate(FR['line'][1].points): u_ = i_ / 4 * 2 - 1; pt.co = (u_ * mw_ / 2, fc['ms'] * .11 * su * (u_ * u_ - .5), 0, 1); pt.keyframe_insert('co', frame=f)
            ln = FR['line'][0]; ln.location = (mcx, mcy, .0008); ln.scale = (0, 0, 0) if (opened or teeth) else (1, 1, 1); ln.keyframe_insert('scale', frame=f)
            for o in FR['open']: o.location.x, o.location.y = mcx, mcy - .03 * su; o.scale = (.8 + .25 * fc['mo'], fc['mo'], 1) if (opened and not teeth) else (0, 0, 0); o.keyframe_insert('scale', frame=f)
            grit = teeth and FR.get('grit') is not None and fc['ms'] < .7
            FR['teeth'].scale = (1, 1, 1) if (teeth and not grit) else (0, 0, 0); FR['teeth'].keyframe_insert('scale', frame=f)
            if FR.get('grit') is not None: g_ = FR['grit']; g_.scale = (1, 1, 1) if grit else (0, 0, 0); g_.location.x = FR['mc'][0] + tsh * .9; g_.keyframe_insert('scale', frame=f); g_.keyframe_insert('location', frame=f)
            FR.setdefault('tx0', FR['teeth'].location.x); FR['teeth'].location.x = FR['tx0'] + tsh * .9; FR['teeth'].keyframe_insert('location', frame=f)
    if OLD: old_fx(OLD, pl, curve, inkm, HANDS, bx, nfr)
    if MAG and pw:
        for sd in (-1, 1):
            lt = bpy.data.lights.new('fist', 'POINT'); lt.energy = 9; lt.color = (1.0, .42, .12); lt.shadow_soft_size = .15; lo = bpy.data.objects.new('fist', lt); sc.collection.objects.link(lo); lo.parent = props[sd]; lo.location = (0, 0, .4)
    return pl

def old_fx(OLD, pl, curve, inkm, HANDS, bx, nfr):
    """The old engine's marks on the character (p3d/acts.js actFx): wobble lines (( )) boiling at 12 fps around a shaking or straining
    body or head, a four-point glint that pops and spins, and a flat impact ring at the feet."""
    white, gold = emit_mat('wob', (1, 1, 1), 1.2), emit_mat('glint', (1.0, .97, .75), 2.0)
    for fx in OLD.fx:
        if fx['type'] == 'wiggle':
            cx, cy, Rr = (bx, 2.25, 1.25) if fx['at'] == 'body' else (0, .15, .95)
            f0, f1 = max(1, int(fx['t0'] * FPS) + 1), min(nfr, int(fx['t1'] * FPS) + 1)
            if f1 <= f0: continue
            for sd in (-1, 1):
                for j in range(3):
                    h = Rr * (.5 - j * .1); rad = h * 1.6 * U
                    for nm_, mat, r_, z_ in (('wob_ink', inkm, .016, .03), ('wob', white, .008, .031)):
                        o, sp = curve(nm_, mat, r_, z_, pl, 9)
                        for i, pt in enumerate(sp.points):
                            an = (-math.pi / 5 + i / 8 * 2 * math.pi / 5) + (math.pi if sd < 0 else 0); pt.co = (math.cos(an) * rad, math.sin(an) * rad, 0, 1)
                        base = M2(cx + sd * (Rr * 1.15 + j * .16) - sd * h * 1.4, cy)
                        for f in range(f0 - 1, f1 + 2):
                            st_ = (f * 12) // FPS; jit = math.sin(st_ * 2.7 + j * 1.9 + sd) * .05; yj = math.cos(st_ * 1.3 + j) * .04
                            o.location = (base[0] + sd * jit * U, base[1] + yj * U, z_); o.keyframe_insert('location', frame=f)
                            on = f0 <= f <= f1; o.scale = (1, 1, .003) if on else (0, 0, 0); o.keyframe_insert('scale', frame=f)
                        for fc_ in o.animation_data.action.fcurves if hasattr(o.animation_data.action, 'fcurves') else []:
                            for kp in fc_.keyframe_points: kp.interpolation = 'CONSTANT'
        elif fx['type'] == 'glint':
            f0 = max(1, int(fx['t'] * FPS) + 1); me = bpy.data.meshes.new('glint'); s_ = .22
            vs = [(0, 0, 0)] + [(math.cos(i / 8 * 2 * math.pi) * (s_ if i % 2 == 0 else s_ * .2), math.sin(i / 8 * 2 * math.pi) * (s_ if i % 2 == 0 else s_ * .2), 0) for i in range(8)]
            me.from_pydata(vs, [], [(0, i + 1, (i + 1) % 8 + 1) for i in range(8)]); o = bpy.data.objects.new('glint', me); bpy.context.scene.collection.objects.link(o); o.data.materials.append(gold); o.parent = pl
            for k_, f in enumerate(range(f0 - 1, f0 + 12)):
                T = HANDS.get((max(1, min(nfr, f)), -1)) if fx['at'] == 'hand' else M2(.35, -.6)
                kk = (f - f0) / 11; sc_ = 0 if f < f0 else (kk / .2 if kk < .2 else 1 - (kk - .2) / .8 * .6) * (1 if kk <= 1 else 0)
                o.location = ((T[0] if T else 0) + .1, (T[1] if T else 1) + .25, .035); o.scale = (sc_, sc_, sc_); o.rotation_euler[2] = kk * 1.2
                o.keyframe_insert('location', frame=max(1, f)); o.keyframe_insert('scale', frame=max(1, f)); o.keyframe_insert('rotation_euler', frame=max(1, f))
        elif fx['type'] == 'ring':
            f0 = max(1, int(fx['t'] * FPS) + 1); rg = torus('oldring', (0, 0, 0), .5, .03, white, (0, 0, 0), 40); rg.parent = pl; rg.location = (M2(bx, 5.15)[0], M2(bx, 5.15)[1], .02)
            rg.scale = (0, 0, 0); rg.keyframe_insert('scale', frame=max(1, f0 - 1))
            for f, k_ in ((f0, .3), (f0 + 4, 1.3 * fx.get('size', 1)), (f0 + 8, 0)): rg.scale = (k_, k_ * .32, k_); rg.keyframe_insert('scale', frame=f)

def op11_fx(fx, rnd, cam, nfr):
    """OP11 effects, 'name:t0' (seconds from the shot start):
    room     a pale-blue dome with a bright rim grows from above the cast's raised hand to cover the set, overshoots and settles
    heart    a red cartoon heart pops out beside the surgeon's hand and beats (from the set module's PROPS, else a built heart)
    poison   purple glowing blobs and drips rise round the warden, with a purple light pulsing on him
    strawhat a straw hat lies in a bubbling purple puddle in front of the cast"""
    name, t0 = fx.split(':')[0], float(fx.split(':')[1]); f0 = 1 + int(t0 * FPS); sc = bpy.context.scene
    if name == 'room':
        m = bpy.data.materials.new('room'); nt = nodes(m); lw = N(nt, 'ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .3
        pw = mth(nt, 'POWER', lw.outputs['Facing'], 3.0); ad = N(nt, 'ShaderNodeMath', operation='MULTIPLY_ADD', use_clamp=True); L(nt, pw, ad.inputs[0]); ad.inputs[1].default_value = 1.0; ad.inputs[2].default_value = .08
        em = emission(nt, (.45, .82, 1.0), 2.6); tr = N(nt, 'ShaderNodeBsdfTransparent'); finish(nt, mixsh(nt, ad.outputs[0], tr.outputs[0], em))
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=32, radius=1); dome = _mesh_obj('room', bm, (0, 0, 0), m, smooth=True)
        for k in ('visible_shadow', 'visible_diffuse', 'visible_glossy'): setattr(dome, k, False)
        lt = bpy.data.objects.new('roomlight', bpy.data.lights.new('roomlight', 'POINT')); sc.collection.objects.link(lt); lt.data.color = (.45, .8, 1.0)
        for f in range(1, nfr + 1):
            u = (f - f0) / 10.0
            if u < 0: r, z, en = .001, 2.4, 0
            else:
                e = 1 - (1 - min(u, 1)) ** 3 + (.06 * math.sin(math.pi * u) if u < 1 else .02 * math.exp(-(u - 1) * 2) * math.sin((u - 1) * 6)); r = .15 + 2.25 * e; z = 2.4 * (1 - min(1, e)) + .1; en = 220 * math.exp(-max(0, u) * 1.5)
            dome.location = (.35 * (1 - min(1, max(0, u))), 0, z); dome.scale = (r, r, r); lt.location = dome.location; lt.data.energy = en
            dome.keyframe_insert('location', frame=f); dome.keyframe_insert('scale', frame=f); lt.keyframe_insert('location', frame=f); lt.data.keyframe_insert('energy', frame=f)
    elif name == 'heart':
        P_ = globals().get('PROPS', {})
        if 'heart' in P_: h = P_['heart'](None, (.38, -.6, 1.85), .8)
        else:
            m = toon_mat('heart', (1.0, .05, .08), .5); h = bpy.data.objects.new('heart', None); sc.collection.objects.link(h); h.location = (.38, -.6, 1.85)
            for sx in (-1, 1): b = ball('lobe', (sx * .09, 0, .06), .12, m); b.parent = h
            c_ = cone((0, 0, -.08), .17, .26, m, verts=24, rot=(math.pi, 0, 0)); c_.parent = h
        for f in range(1, nfr + 1):
            u = (f - f0) / 6.0; k = 0 if u < 0 else min(1, u) * (1 + .18 * max(0, math.sin((f - f0) / FPS * 2 * math.pi * 1.6)) ** 6); h.scale = (k, k, k); h.keyframe_insert('scale', frame=f)
    elif name == 'poison':
        m = emit_mat('poison', (.62, .12, 1.0), 2.4); m2 = toon_mat('poisond', (.42, .06, .66), .5)
        lt = bpy.data.objects.new('poisonlight', bpy.data.lights.new('poisonlight', 'POINT')); sc.collection.objects.link(lt); lt.location = (0, -.6, .35); lt.data.color = (.7, .2, 1.0)
        for f in range(1, nfr + 1): lt.data.energy = 0 if f < f0 else 40 + 15 * math.sin(f * .5); lt.data.keyframe_insert('energy', frame=f)
        for k in range(26):
            a_ = rnd.uniform(0, 2 * math.pi); rr = rnd.uniform(.55, 1.1); x, y = math.cos(a_) * rr, -.15 + math.sin(a_) * .25; s0 = rnd.uniform(.05, .13); b = ball('blob', (x, y, .2), s0, m if k % 3 else m2)
            d0 = f0 + rnd.randint(0, 14); sp = rnd.uniform(.9, 1.6)
            for f in range(1, nfr + 1):
                t_ = (f - d0) / FPS; vis = 0 if t_ < 0 else min(1, t_ * 4)
                b.location = (x + .08 * math.sin(f * .2 + k), y, .2 + max(0, t_) * sp * .9); b.scale = (vis,) * 3; b.keyframe_insert('location', frame=f); b.keyframe_insert('scale', frame=f)
    elif name == 'strawhat':
        P_ = globals().get('PROPS', {}); pud = cyl('puddle', (-.4, -.75, .01), .62, .02, emit_mat('puddle', (.5, .08, .82), 1.6), verts=40); pud.scale = (1, .55, 1)
        if 'strawhat' in P_: P_['strawhat'](None, (-.4, -.75, .06), .8)
        else:
            mt = toon_mat('straw', (1.0, .82, .32), .4); cyl('brim', (-.4, -.75, .05), .4, .03, mt, verts=32); cyl('crown', (-.4, -.75, .16), .22, .2, mt, verts=32); cyl('band', (-.4, -.75, .1), .225, .06, toon_mat('band', (.86, .08, .1), .4), verts=32)
        mb = emit_mat('bub', (.75, .3, 1.0), 2.0)
        for k in range(9):
            b = ball('bub', (-.4 + rnd.uniform(-.5, .5), -.75 + rnd.uniform(-.25, .25), .03), .04, mb); ph = rnd.uniform(0, 1)
            for f in range(1, nfr + 1): u = ((f / FPS + ph) % .8) / .8; k_ = 0 if f < f0 else math.sin(u * math.pi); b.scale = (k_,) * 3; b.keyframe_insert('scale', frame=f)

def burst(cam, t0, big=False, loc=(0, -.5, 1.35), k=1.0):
    """A star-shaped impact flash between the fighters (gold and white), 5 frames."""
    n = 14; R1, R2 = (1.9, .7) if big else (1.0, .38); verts = [(0, 0, 0)] + [(math.cos(i / (2 * n) * 2 * math.pi) * (R1 if i % 2 == 0 else R2), math.sin(i / (2 * n) * 2 * math.pi) * (R1 if i % 2 == 0 else R2), 0) for i in range(2 * n)]
    for k, (col, s, dy) in enumerate((((1.0, .78, .2), 1.0, 0), ((1, 1, .95), .55, -.02))):
        me = bpy.data.meshes.new('burst'); me.from_pydata([(x * s, y * s, 0) for x, y, _ in verts], [], [(0, i + 1, (i + 1) % (2 * n) + 1) for i in range(2 * n)])
        o = bpy.data.objects.new('burst', me); bpy.context.scene.collection.objects.link(o); o.data.materials.append(emit_mat('burst', col, 1.6)); o.location = (loc[0], loc[1] + dy, loc[2])
        o.constraints.new('COPY_ROTATION').target = cam; o.visible_shadow = False; f0 = int(t0 * FPS) + 1
        for f, sc_ in ((f0 - 1, 0), (f0, .7 * k), (f0 + 2, 1.25 * k), (f0 + 4, 0)): o.scale = (sc_, sc_, sc_); o.keyframe_insert('scale', frame=max(1, f))
    f0 = int(t0 * FPS) + 1; rng_ = random.Random(int(t0 * 100))
    rg = torus('shockring', (loc[0], loc[1] - .05, loc[2]), .5, .035, emit_mat('ring', (1, 1, 1), 2.0), (math.radians(90), 0, 0), 48); rg.constraints.new('COPY_ROTATION').target = cam; rg.visible_shadow = False      # a white shockwave ring that races out
    for f, sc_ in ((f0 - 1, 0), (f0, .4), (f0 + 5, 2.6 if big else 1.8), (f0 + 6, 0)): rg.scale = (sc_, sc_, sc_); rg.keyframe_insert('scale', frame=max(1, f))
    for j in range(10):                                                    # debris chunks and sparks flying out
        a = j / 10 * 2 * math.pi + rng_.uniform(-.3, .3); sp = rng_.uniform(.9, 1.6) * (1.6 if big else 1.0)
        ch = ball('debris', loc, rng_.uniform(.03, .07), emit_mat('spark', (1, .85, .4), 1.8) if j % 3 == 0 else toon_mat('debris', (.35, .3, .32), .3), ico=1); ch.visible_shadow = False
        ch.scale = (0, 0, 0); ch.keyframe_insert('scale', frame=max(1, f0 - 1)); ch.scale = (1, 1, 1); ch.keyframe_insert('scale', frame=f0)
        ch.location = loc; ch.keyframe_insert('location', frame=f0); ch.location = (loc[0] + math.cos(a) * sp, loc[1] - .2, loc[2] + math.sin(a) * sp - .25); ch.keyframe_insert('location', frame=f0 + 8)
        ch.scale = (0, 0, 0); ch.keyframe_insert('scale', frame=f0 + 9)

# per-set mood for the creator's finish (lift/gamma/gain colour balance, the haze colour distance fades into, mist start/depth in metres)
MOOD = {
 'jungle': dict(lift=(.98, .97, 1.04), gamma=(1.0, 1.0, 1.02), gain=(1.08, 1.02, .94), haze=(.62, .8, 1.0), haze_k=.32, mist=(10, 70), sat=1.18, contrast=10, vig=.42, bloom=.55),
 'tile':   dict(lift=(.98, 1.0, 1.04), gamma=(1.0, 1.0, 1.02), gain=(1.0, 1.02, 1.05), haze=(.5, .72, .95), haze_k=.15, mist=(6, 30), sat=1.08, contrast=5, vig=.4, bloom=.5),
 'lab':    dict(lift=(.9, 1.0, 1.08), gamma=(.94, 1.0, 1.04), gain=(.9, 1.04, 1.06), haze=(.24, .52, .58), haze_k=.6, mist=(4, 22), sat=1.15, contrast=14, vig=.5, bloom=.7),
}
# extra sets and props for later episodes live in their own modules (tools/blender/op11_sets_*.py); each registers into SETS, MOOD, CAMS
FX = {}     # effect name -> handler(fx, rnd, cam, nfr); filled by set modules
for _m in ('op11_sets_a', 'op11_sets_b', 'op12_rubber'):
    try: __import__(_m).register(globals())
    except ImportError: pass
KEYDIR = [None]
# ---------------- one shot ----------------
def build(i, sh, nfr):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; rnd = random.Random(7 + i); _TM.clear(); KITS.clear(); _LUM.clear()
    sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = SAMPLES; cy.seed = 0; cy.use_animated_seed = False; cy.use_adaptive_sampling = False
    try: cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'
    except TypeError: cy.use_denoising = False
    cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces, cy.transmission_bounces, cy.transparent_max_bounces = 5, 2, 2, 4, 96
    if os.environ.get('OP09_FAST'): cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces, cy.transmission_bounces = 2, 1, 1, 1      # flat toon shading needs almost no indirect light      # every card and outline layer is a see-through quad: a ray can cross dozens where two characters overlap (12 left black bars there)
    cy.sample_clamp_indirect = 8; cy.caustics_reflective = cy.caustics_refractive = False; sc.render.use_persistent_data = True
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, PCT
    sc.render.fps = FPS; sc.frame_start, sc.frame_end = 1, nfr; sc.render.image_settings.file_format = 'PNG'
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = 0      # Standard keeps colours as painted (AgX greyed them)
    builder, sky = SETS[sh['set']]
    if sh['set'] == 'island' and sh.get('state') in ('green', 'gas', 'sealed'): sky = 'day'
    if sh['set'] == 'island' and sky == 'dusk': SKIES['dusk_i'] = SKIES['dusk']; sky = 'dusk_i'
    bg, key_dir = world(sky); ink = ink_mat(); KEYDIR[0] = key_dir; CUR['rim'] = RIMS[sky.replace('_i', '')]
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    tgt = bpy.data.objects.new('tgt', None); sc.collection.objects.link(tgt)
    con = cam.constraints.new('TRACK_TO'); con.target = tgt; con.track_axis = 'TRACK_NEGATIVE_Z'; con.up_axis = 'UP_Y'
    cn = sh.get('cam', 'push'); far = sh['set'] in ('island', 'fists')
    cam.data.dof.use_dof = not far; cam.data.dof.aperture_fstop = 2.2 if sh['set'] in MOOD else 4.0;      # shallow focus: the background softens behind the cast
    cam.data.clip_end = 3000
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
        if fx.startswith('bursts:'): [burst(cam, float(x.split('@')[0]), False, (float(x.split('@')[1]) if '@' in x else 0, -.5, 1.5)) for x in fx[7:].split(',')]      # 't@x': time and where across the frame
        elif fx.startswith('bigburst:'): burst(cam, float(fx[9:]), True)
        elif fx.split(':')[0] in ('room', 'heart', 'poison', 'strawhat'): op11_fx(fx, rnd, cam, nfr)      # OP11 effects
        elif fx.split(':')[0] in FX: FX[fx.split(':')[0]](fx, rnd, cam, nfr)                               # module effects (OP12 rubber world)
        elif fx == 'blizzard': motes(rnd, (1, 1, 1), 2.2, 340, ((-9, 9), (-3, 14), (.2, 7.5)), (-3.2, -1.4), nfr, radius=.03)
        elif fx == 'daynight':   # ten days go by: the sky dims and brightens
            for f in range(1, nfr + 1): bg.inputs['Strength'].default_value = .55 + .45 * math.cos((f - 1) / FPS * 2 * math.pi * 1.6); bg.inputs['Strength'].keyframe_insert('default_value', frame=f)
        elif fx == 'zzz':
            zm = emit_mat('zzz', (1, 1, 1), 2.5)
            for k in range(3):
                bpy.ops.object.text_add(location=(.32 + k * .15, -.3, 2.25 + k * .3)); z = bpy.context.object; z.data.body = 'Z'; z.data.extrude = .01; z.data.materials.append(zm); z.constraints.new('COPY_ROTATION').target = cam; z.visible_shadow = False
                f0 = 1 + k * 9
                for f, s_ in ((f0, 0.0), (f0 + 6, .22 + k * .07), (f0 + 40, .26 + k * .07)): z.scale = (s_, s_, s_); z.keyframe_insert('scale', frame=f)
                z.keyframe_insert('location', frame=f0); z.location.z += .5; z.location.x += .08; z.keyframe_insert('location', frame=f0 + 60)
    try:
        ng = bpy.data.node_groups.new('comp', 'CompositorNodeTree'); sc.compositing_node_group = ng; ng.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
        rl = ng.nodes.new('CompositorNodeRLayers'); go = ng.nodes.new('NodeGroupOutput'); gl = ng.nodes.new('CompositorNodeGlare')
        gl.inputs['Type'].default_value = 'Bloom'; gl.inputs['Threshold'].default_value = 1.25; gl.inputs['Strength'].default_value = .35; gl.inputs['Size'].default_value = .55
        MD = MOOD.get(sh['set'])
        if not MD:
            ng.links.new(rl.outputs['Image'], gl.inputs['Image']); ng.links.new(gl.outputs['Image'], go.inputs[0])
        else:
            # the reference creator's finish (docs/ref/op10 notes): every scene has a mood colour, distance fades into haze, bright things glow,
            # contrast and saturation are pushed, and the corners fall off to dark
            sc.view_layers[0].use_pass_mist = True; ms = sc.world.mist_settings; ms.start, ms.depth, ms.falloff = MD['mist'][0], MD['mist'][1], 'QUADRATIC'
            def mix(blend, fac, a, b):
                m_ = ng.nodes.new('ShaderNodeMix'); m_.data_type = 'RGBA'; m_.blend_type = blend
                if isinstance(fac, float): m_.inputs[0].default_value = fac
                else: ng.links.new(fac, m_.inputs[0])
                for i_, v_ in ((6, a), (7, b)):
                    if isinstance(v_, tuple): m_.inputs[i_].default_value = (*v_, 1)
                    else: ng.links.new(v_, m_.inputs[i_])
                return m_.outputs[2]
            mm = ng.nodes.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; ng.links.new(rl.outputs['Mist'], mm.inputs[0]); mm.inputs[1].default_value = MD['haze_k']
            hz = mix('MIX', mm.outputs[0], rl.outputs['Image'], MD['haze'])
            ng.links.new(hz, gl.inputs['Image']); gl.inputs['Strength'].default_value = MD.get('bloom', .5); gl.inputs['Threshold'].default_value = .95
            cb = ng.nodes.new('CompositorNodeColorBalance'); ng.links.new(gl.outputs['Image'], cb.inputs['Image'])
            for nm_, v_ in (('Lift', MD['lift']), ('Gamma', MD['gamma']), ('Gain', MD['gain'])):
                for i_ in cb.inputs:
                    if i_.name == nm_ and i_.type == 'RGBA': i_.default_value = (*v_, 1)
            hs_ = ng.nodes.new('CompositorNodeHueSat'); ng.links.new(cb.outputs['Image'], hs_.inputs['Image']); hs_.inputs['Saturation'].default_value = MD.get('sat', 1.15)
            bc = ng.nodes.new('CompositorNodeBrightContrast'); ng.links.new(hs_.outputs['Image'], bc.inputs['Image']); bc.inputs['Contrast'].default_value = MD.get('contrast', 10)
            el = ng.nodes.new('CompositorNodeEllipseMask'); el.inputs['Size'].default_value = (.95, .72); bl_ = ng.nodes.new('CompositorNodeBlur'); bl_.inputs['Size'].default_value = (220, 220)
            ng.links.new(el.outputs['Mask'], bl_.inputs['Image']); vm = ng.nodes.new('ShaderNodeMapRange'); ng.links.new(bl_.outputs['Image'], vm.inputs['Value']); vm.inputs['To Min'].default_value = 1 - MD.get('vig', .42)
            out_ = mix('MULTIPLY', 1.0, bc.outputs['Image'], vm.outputs['Result'])
            ng.links.new(out_, go.inputs[0])
    except Exception as e: print('no bloom:', e)
    return sc

rng = range(len(SH))
if ONLY.startswith('still:'): rng = [int(v) for v in ONLY[6:].split(',')]; ONLY = 'still'      # storyboard of chosen shots
elif '-' in ONLY: a, b = map(int, ONLY.split('-')); rng = range(a, b + 1)
for i in rng:
    sh = SH[i]; g0 = round(sh['t0'] * FPS); g1 = round((SH[i + 1]['t0'] if i + 1 < len(SH) else TOTAL) * FPS); nfr = g1 - g0
    todo = [nfr // 2 + 1] if ONLY == 'still' else [f for f in range(1, nfr + 1) if stale(os.path.join(OUT, 'f%05d.png' % (g0 + f - 1)))]
    if os.environ.get('OP09_WORKER'):            # "k/n": this worker takes every n-th frame, so parallel workers never render the same one
        wk_, nw_ = map(int, os.environ['OP09_WORKER'].split('/')); todo = [f for f in todo if (g0 + f - 1) % nw_ == wk_]
    if not todo: continue
    sc = build(i, sh, nfr)
    for f in todo:
        if ONLY != 'still' and not stale(os.path.join(OUT, 'f%05d.png' % (g0 + f - 1))): continue      # another worker finished it meanwhile
        sc.frame_set(f)
        if os.environ.get('OP09_HIDE'):         # debug: hide objects by name prefix, and render only a window of the frame
            for ob in sc.objects:
                if any(ob.name.startswith(q) for q in os.environ['OP09_HIDE'].split(',')): ob.hide_render = True
        if os.environ.get('OP09_BORDER'): sc.render.use_border = True; sc.render.border_min_x, sc.render.border_min_y, sc.render.border_max_x, sc.render.border_max_y = map(float, os.environ['OP09_BORDER'].split(','))
        if os.environ.get('OP09_PROBE'):        # debug: which objects cover this point of the frame? "x,y" as fractions from the top-left
            from bpy_extras.object_utils import world_to_camera_view
            px_, py_ = map(float, os.environ['OP09_PROBE'].split(',')); dg = bpy.context.evaluated_depsgraph_get(); hits = []
            for ob in sc.objects:
                if ob.type not in ('MESH', 'CURVE', 'FONT') or ob.hide_render: continue
                oe = ob.evaluated_get(dg); cs = [world_to_camera_view(sc, sc.camera, oe.matrix_world @ Vector(c)) for c in oe.bound_box]
                xs, ys, zs = [c.x for c in cs], [1 - c.y for c in cs], [c.z for c in cs]
                if min(xs) <= px_ <= max(xs) and min(ys) <= py_ <= max(ys) and min(zs) > 0: hits.append((min(zs), ob.name, ob.parent.name if ob.parent else '-', round(min(xs), 3), round(max(xs), 3), round(min(ys), 3), round(max(ys), 3), tuple(round(v, 4) for v in ob.location), ob.visible_camera))
            for h in sorted(hits): print('PROBE', h, flush=True)
            continue
        sc.render.filepath = os.path.join(OUT, ('s%02d.png' % i) if ONLY == 'still' else 'f%05d.png' % (g0 + f - 1)); bpy.ops.render.render(write_still=True); print('shot', i, 'frame', f, '/', nfr, flush=True)
print('ALL DONE', flush=True)
