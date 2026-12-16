"""OP11 sets, part B, for the shot engine (tools/blender/op09_render.py imports this and calls register(globals())).
Sets: clock (prison wall, one giant 24-hour clock), fruit (dark stage, the swirl fruit on a pedestal), tub (tiled bathroom, a full
bathtub), dinner (prison mess, a table in front with a bowl of stew and a poison bottle), home (a bright everyday kitchen).
Props in PROPS: heart, strawhat, bottle, fruit -> callable(parent_or_None, location, scale) returning the root object.
Timed options are seconds from the shot start (frame = 1 + t * 24). The cast stand at the origin facing the camera."""
import bpy, bmesh, math, os, random
from mathutils import Vector, Matrix

NEED = ('box', 'cyl', 'ball', 'plane', 'tube_curve', 'torus', '_mesh_obj', 'toon_mat', 'flat_mat', 'emit_mat', 'inkhull', 'grid_mat',
        'light_pool', 'anim_emit', 'emit_strength', 'motes', 'puffs', 'brick_mat', 'stripe_mat', 'glass_mat', 'nodes', 'N', 'L', 'mth',
        'maprange', 'mixrgb', 'mixsh', 'addsh', 'emission', 'finish', 'vivid', 'LIN', 'LIVE', 'ink_mat')
FPS = 24
TAU = 2 * math.pi


# ---------------- small helpers ----------------
def fr(t): return 1 + int(round(float(t) * FPS))
def opt(sh, k):
    v = sh.get(k)
    try: return None if v is None or v is False else float(v)
    except (TypeError, ValueError): return None
def link(o): bpy.context.scene.collection.objects.link(o); return o
def empty(name, loc=(0, 0, 0), parent=None):
    o = link(bpy.data.objects.new(name, None)); o.location = loc; o.parent = parent; return o
def P(o, parent): o.parent = parent; return o
def _ink(): return bpy.data.materials.get('ink') or ink_mat()
def _ink_lit():
    """The engine's ink hull, but see-through to shadow rays, so a round prop keeps its cel light and dark side under the hull."""
    m = bpy.data.materials.get('ink_lit')
    if m: return m
    m = bpy.data.materials.new('ink_lit'); nt = nodes(m); g = N(nt, 'ShaderNodeNewGeometry'); lp = N(nt, 'ShaderNodeLightPath'); tr = N(nt, 'ShaderNodeBsdfTransparent')
    finish(nt, mixsh(nt, mth(nt, 'MAXIMUM', g.outputs['Backfacing'], lp.outputs['Is Shadow Ray']), emission(nt, (.03, .025, .05, 1), 1), tr.outputs[0])); return m
def K(o, path, keys):
    for f, v in keys:
        if path == 'scale' and isinstance(v, (int, float)): v = (v, v, v)
        setattr(o, path, v); o.keyframe_insert(path, frame=max(1, int(f)))
def ksock(sock, keys):
    for f, v in keys: sock.default_value = v; sock.keyframe_insert('default_value', frame=max(1, int(f)))
def appear(o, f0, s=1.0):
    """Hidden (scale 0) until f0, then a cartoon pop: overshoot, undershoot, settle."""
    if isinstance(s, (int, float)): s = (s, s, s)
    if f0 <= 1: o.scale = s; return
    k = lambda a: tuple(v * a for v in s)
    K(o, 'scale', [(1, k(0)), (f0 - 1, k(0)), (f0, k(.35)), (f0 + 3, k(1.22)), (f0 + 6, k(.9)), (f0 + 9, k(1.05)), (f0 + 12, k(1))])
def lamp(name, kind, loc, energy, col, size=.25, parent=None):
    l = bpy.data.lights.new(name, kind); l.energy = energy; l.color = col; l.shadow_soft_size = size
    o = link(bpy.data.objects.new(name, l)); o.location = loc; o.parent = parent; return o
def cel2(name, c1, c2=None, emit=.4):
    """Toon material whose colour can be keyed from c1 to c2: returns (material, fac socket)."""
    m = bpy.data.materials.new(name); nt = nodes(m); v = N(nt, 'ShaderNodeValue'); v.outputs[0].default_value = 0.0
    col = (*c1, 1) if c2 is None else mixrgb(nt, v.outputs[0], c1, c2)
    t = N(nt, 'ShaderNodeBsdfToon'); t.inputs['Size'].default_value = .62; t.inputs['Smooth'].default_value = .03
    if isinstance(col, tuple): t.inputs['Color'].default_value = col
    else: L(nt, col, t.inputs['Color'])
    finish(nt, addsh(nt, t.outputs[0], emission(nt, col, emit))); return m, v.outputs[0]
def floor_mat(name, c1, c2, mortar, scale, bw=1.0, rh=1.0, emit=.32, wall=False):
    """Painted floor slabs / tiles / planks: a brick pattern on the ground plane (or on a front face with wall=True), toon lit."""
    m = bpy.data.materials.new(name); nt = nodes(m); tc = N(nt, 'ShaderNodeTexCoord'); br = N(nt, 'ShaderNodeTexBrick')
    mp = N(nt, 'ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (math.radians(-90) if wall else 0, 0, 0); L(nt, tc.outputs['Object'], mp.inputs['Vector']); L(nt, mp.outputs[0], br.inputs['Vector'])
    br.inputs['Color1'].default_value = (*c1, 1); br.inputs['Color2'].default_value = (*c2, 1); br.inputs['Mortar'].default_value = (*mortar, 1)
    br.inputs['Scale'].default_value = scale; br.inputs['Mortar Size'].default_value = .02; br.inputs['Brick Width'].default_value = bw; br.inputs['Row Height'].default_value = rh
    t = N(nt, 'ShaderNodeBsdfToon'); t.inputs['Size'].default_value = .7; L(nt, br.outputs['Color'], t.inputs['Color'])
    finish(nt, addsh(nt, t.outputs[0], emission(nt, br.outputs['Color'], emit))); return m
def checker_mat(name, c1, c2, scale, emit=.4):
    m = bpy.data.materials.new(name); nt = nodes(m); tc = N(nt, 'ShaderNodeTexCoord'); ch = N(nt, 'ShaderNodeTexChecker'); L(nt, tc.outputs['Object'], ch.inputs['Vector'])
    ch.inputs['Color1'].default_value = (*c1, 1); ch.inputs['Color2'].default_value = (*c2, 1); ch.inputs['Scale'].default_value = scale
    t = N(nt, 'ShaderNodeBsdfToon'); t.inputs['Size'].default_value = .7; L(nt, ch.outputs['Color'], t.inputs['Color'])
    finish(nt, addsh(nt, t.outputs[0], emission(nt, ch.outputs['Color'], emit))); return m
def beam_mat(name, col, top=.22, bottom=.03):
    """A see-through light shaft: brighter toward the lamp (Generated z = 1 at the top)."""
    m = bpy.data.materials.new(name); nt = nodes(m); tc = N(nt, 'ShaderNodeTexCoord'); sx = N(nt, 'ShaderNodeSeparateXYZ'); L(nt, tc.outputs['Generated'], sx.inputs[0])
    fac = maprange(nt, sx.outputs['Z'], 0, 1, bottom, top); tr = N(nt, 'ShaderNodeBsdfTransparent')
    finish(nt, mixsh(nt, fac, tr.outputs[0], emission(nt, col, 1.0))); return m
def prism(name, pts, depth, loc, mat, rot=None, parent=None):
    """A flat 2D shape (points as (x, z), facing -y) given thickness: icons, wedges, leaves, hands."""
    bm = bmesh.new(); f = [bm.verts.new((x, -depth / 2, z)) for x, z in pts]; b = [bm.verts.new((x, depth / 2, z)) for x, z in pts]; n = len(pts)
    bm.faces.new(f); bm.faces.new(list(reversed(b)))
    for i in range(n): j = (i + 1) % n; bm.faces.new([f[i], f[j], b[j], b[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = _mesh_obj(name, bm, loc, mat, rot); o.parent = parent; return o
def lathe(name, prof, loc, mat, seg=32, parent=None, smooth=True):
    """A turned solid from a (radius, z) profile that starts and ends on the axis: bowls, pots, bottles, hats."""
    bm = bmesh.new(); rings = []
    for r, z in prof:
        rings.append([bm.verts.new((0, 0, z))] if r < 1e-6 else [bm.verts.new((r * math.cos(i / seg * TAU), r * math.sin(i / seg * TAU), z)) for i in range(seg)])
    for A, B in zip(rings, rings[1:]):
        if len(A) == 1 and len(B) == 1: continue
        for i in range(seg):
            j = (i + 1) % seg
            if len(A) == 1: bm.faces.new([A[0], B[i], B[j]])
            elif len(B) == 1: bm.faces.new([A[i], A[j], B[0]])
            else: bm.faces.new([A[i], A[j], B[j], B[i]])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = _mesh_obj(name, bm, loc, mat, smooth=smooth); o.parent = parent; return o
def sq_ring(ax, ay, cy=0.0, n=48, pw=4.0):
    out = []
    for i in range(n):
        a = i / n * TAU; c, s = math.cos(a), math.sin(a)
        out.append((ax * math.copysign(abs(c) ** (2 / pw), c), cy + ay * math.copysign(abs(s) ** (2 / pw), s)))
    return out
def loft(name, rings, loc, mat, n=48, pw=4.0, parent=None):
    """Rounded-rectangle rings (z, ax, ay, cy) joined in order, capped at both ends: a tub, a rug, a stool seat."""
    bm = bmesh.new(); vs = [[bm.verts.new((x, y, z)) for x, y in sq_ring(ax, ay, cy, n, pw)] for z, ax, ay, cy in rings]
    bm.faces.new(vs[0]); bm.faces.new(list(reversed(vs[-1])))
    for A, B in zip(vs, vs[1:]):
        for i in range(n): j = (i + 1) % n; bm.faces.new([A[i], A[j], B[j], B[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = _mesh_obj(name, bm, loc, mat, smooth=True); o.parent = parent; return o
def cone_(name, loc, r, h, mat, verts=12, rot=None, parent=None):
    o = cyl(name, loc, r, h, mat, verts, rot, r2=0.0); o.parent = parent; return o
_FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def text3d(name, body, loc, size, mat, ink=None, parent=None, ext=.015, rot=(math.pi / 2, 0, 0)):
    cu = bpy.data.curves.new(name, 'FONT'); cu.body = body; cu.size = size; cu.extrude = ext; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
    if os.path.exists(_FONT):
        try: cu.font = bpy.data.fonts.load(_FONT, check_existing=True)
        except Exception: pass
    o = link(bpy.data.objects.new(name, cu)); o.location = loc; o.rotation_euler = rot; o.parent = parent; o.data.materials.append(mat)
    if ink: o.data.materials.append(ink); sm = o.modifiers.new('ink', 'SOLIDIFY'); sm.thickness = size * .06; sm.use_flip_normals = True; sm.material_offset = 1; sm.offset = 1
    o.visible_shadow = False; return o
def wall_glow(x, y, z, r, col, strength=.7):
    o = light_pool(0, 0, r, col, strength); o.location = (x, y, z); o.rotation_euler = (math.pi / 2, 0, 0); return o
def flame(loc, h, nfr, seed, parent=None):
    """A cut-out cartoon flame (orange tongue, yellow heart) that flickers."""
    out = []
    for m_, k_, dy in ((emit_mat('flame_o', (1.0, .36, .03), 2.2), 1.0, 0), (emit_mat('flame_y', (1.0, .86, .25), 2.6), .58, -.02)):
        o = cone_('flame', (loc[0], loc[1] + dy, loc[2] + h * k_ / 2), h * .3 * k_, h * k_, m_, 8, parent=parent); o.visible_shadow = False; out.append(o)
        for f in range(1, nfr + 2, 3): o.scale = (1 + .14 * math.sin(f * .9 + seed), .3, 1 + .2 * math.sin(f * 1.37 + seed * 2)); o.keyframe_insert('scale', frame=f)
    return out
def chain(p0, p1, sag, mat, n=18):
    """A hanging iron chain of alternating links between two wall points (x, y, z)."""
    for i in range(n):
        u = (i + .5) / n; x = p0[0] + (p1[0] - p0[0]) * u; z = p0[2] + (p1[2] - p0[2]) * u - sag * 4 * u * (1 - u)
        dz = (p1[2] - p0[2]) - sag * 4 * (1 - 2 * u); dx = p1[0] - p0[0]; phi = math.atan2(-dz, dx)
        o = torus('link', (x, p0[1], z), .055, .016, mat, (math.pi / 2 if i % 2 else 0, phi, 0), 16); o.scale = (1.5, 1, 1)
        if i % 2 == 0: o.rotation_euler = (0, phi, 0)
        o.visible_shadow = False
def sparkle(loc, r, mat, cam, f0=1, nfr=100, phase=0.0):
    """A four-point twinkle star that faces the camera and pulses."""
    pts = []
    for i in range(8):
        a = i / 8 * TAU; rr = r if i % 2 == 0 else r * .22; pts.append((math.sin(a) * rr, math.cos(a) * rr))
    o = prism('sparkle', pts, .005, loc, mat); o.data.transform(Matrix.Rotation(math.pi / 2, 4, 'X')); o.constraints.new('COPY_ROTATION').target = cam; o.visible_shadow = False
    keys = [(1, 0)] if f0 > 1 else []
    for f in range(max(1, f0), nfr + 2, 3): keys.append((f, .35 + .65 * abs(math.sin((f - f0) / FPS * 3.2 + phase))))
    K(o, 'scale', keys); return o
def shake_lines(x, y, z, side, f0, f1, ink):
    """Comic motion strokes beside something that rattles."""
    for k in range(3):
        zz = z + (k - 1) * .17; o = tube_curve('shake', [(x, y, zz - .08), (x + side * .08, y, zz), (x, y, zz + .08)], .018, emit_mat('shakeln', (1, 1, 1), 1.6))
        o.visible_shadow = False; keys = [(1, 0), (f0 - 1, 0)]
        for f in range(f0, f1, 2): keys.append((f, 1.0 if (f // 2 + k) % 2 == 0 else .6))
        keys.append((f1, 0)); K(o, 'scale', keys)
def bubbles_burst(centre, spread, n, mat, f0, nfr, rnd, rise=(.25, .6), size=(.03, .07), parent=None, period=(10, 18)):
    """Bubbles that keep popping up out of a surface from f0: each grows, rises a little, pops, and comes back."""
    for k in range(n):
        x, y = centre[0] + rnd.uniform(-spread[0], spread[0]), centre[1] + rnd.uniform(-spread[1], spread[1]); r = rnd.uniform(*size)
        b = ball('bub', (x, y, centre[2]), r, mat); b.parent = parent; b.visible_shadow = False
        per = rnd.randint(*period); ph = rnd.randint(0, per); dz = rnd.uniform(*rise)
        sk, lk = [(1, 0), (max(1, f0 - 1), 0)], [(1, (x, y, centre[2]))]
        f = f0 + ph % per
        while f < nfr + per:
            sk += [(f, 0), (f + per * .55, 1.0), (f + per * .85, 1.15), (f + per * .86, 0)]; lk += [(f, (x, y, centre[2])), (f + per * .85, (x, y, centre[2] + dz))]; f += per
        K(b, 'scale', sk); K(b, 'location', lk)

def place_props(sh):
    """Shot option "set_props": [[name, x, y, z, scale], ...] puts PROPS (heart, strawhat, bottle, fruit) into the set."""
    for it in sh.get('set_props', []) or []:
        fn = PROPS_.get(it[0])
        if fn: fn(None, (float(it[1]), float(it[2]), float(it[3])), float(it[4]) if len(it) > 4 else 1.0)
PROPS_ = {}


# ======================= 1. clock: a prison wall with one giant 24-hour clock =======================
# wedges: (option, start angle, end angle in degrees clockwise from the top, colour, icon, label); 24 h = 360 degrees
WEDGES = (('w1', 0, 150, (150, 52, 232), 'toilet', '10H', 38), ('w2', 150, 270, (40, 52, 150), 'moon', '8H', 0), ('w3', 270, 360, (255, 204, 34), 'pen', '4H', 0))
def icon_toilet(parent, ink, mat):
    shapes = [[(-.52, .1), (-.24, .1), (-.24, .62), (-.52, .62)], [(-.58, .6), (-.18, .6), (-.18, .72), (-.58, .72)],
              [(.12 + .4 * math.cos(-a / 20 * math.pi), .12 + .34 * math.sin(-a / 20 * math.pi)) for a in range(21)],
              [(-.06, -.12), (.3, -.12), (.36, -.52), (-.12, -.52)], [(-.3, .12), (.56, .12), (.56, .21), (-.3, .21)]]
    for k, p in enumerate(shapes): inkhull(prism('toilet', p, .05, (0, -.01 * k, 0), mat, parent=parent), ink, .025)
def icon_moon(parent, ink, mat):
    r, c, r2 = .62, .38, .56
    x = (r * r - r2 * r2 + c * c) / (2 * c); z = math.sqrt(max(0, r * r - x * x)); t0 = math.atan2(z, x); p1 = math.atan2(z, x - c)
    pts = [(r * math.cos(t0 + (TAU - 2 * t0) * i / 30), r * math.sin(t0 + (TAU - 2 * t0) * i / 30)) for i in range(31)]
    pts += [(c + r2 * math.cos((TAU - p1) - (TAU - 2 * p1) * i / 30), r2 * math.sin((TAU - p1) - (TAU - 2 * p1) * i / 30)) for i in range(1, 30)]
    o = prism('moon', pts, .05, (-.08, 0, 0), mat, (0, math.radians(-25), 0), parent); inkhull(o, ink, .025)
    for (sx, sz, sr) in ((.45, .42, .13), (.55, -.2, .08)):
        st = [((sr if i % 2 == 0 else sr * .4) * math.sin(i / 10 * TAU), (sr if i % 2 == 0 else sr * .4) * math.cos(i / 10 * TAU)) for i in range(10)]
        inkhull(prism('star', st, .04, (sx, 0, sz), mat, parent=parent), ink, .02)
def icon_pen(parent, ink, mat, dark):
    g = empty('pen', (0, 0, 0), parent); g.rotation_euler = (0, math.radians(38), 0)
    inkhull(prism('penbody', [(-.15, -.3), (.15, -.3), (.15, .62), (-.15, .62)], .05, (0, 0, 0), dark, parent=g), ink, .025)
    inkhull(prism('penband', [(-.16, -.3), (.16, -.3), (.16, -.16), (-.16, -.16)], .05, (0, -.01, 0), mat, parent=g), ink, .02)
    inkhull(prism('pennib', [(-.15, -.3), (.15, -.3), (0, -.72)], .05, (0, 0, 0), mat, parent=g), ink, .025)
    prism('penslit', [(-.012, -.38), (.012, -.38), (.012, -.62), (-.012, -.62)], .06, (0, -.01, 0), dark, parent=g)
    prism('penclip', [(.04, .2), (.09, .2), (.09, .55), (.04, .55)], .06, (0, -.01, 0), mat, parent=g)

def build_clock(sh, nfr, ink, C, R, rnd):
    root = empty('clock', C)
    iron, gold, cream = toon_mat('clockback', LIN((24, 26, 48)), .25), toon_mat('bezel', LIN((240, 176, 40)), .45), toon_mat('cream', LIN((252, 244, 222)), .6)
    red = toon_mat('hand', LIN((230, 36, 40)), .5)
    inkhull(P(cyl('clockplate', (0, .02, 0), R * 1.13, .18, iron, 64, (math.pi / 2, 0, 0), sm=True), root), ink, .05)
    P(torus('bezel', (0, -.08, 0), R * 1.05, .11, gold, (math.pi / 2, 0, 0), 72), root)
    P(torus('bezelin', (0, -.11, 0), R * .985, .035, cream, (math.pi / 2, 0, 0), 72), root)
    for k in range(24):
        a = k / 24 * TAU; P(ball('rivet', (math.sin(a) * R * 1.13, -.1, math.cos(a) * R * 1.13), .045, gold), root)
    # wedges, dim or lit
    ts = {w[0]: opt(sh, w[0]) for w in WEDGES}; anyopt = any(v is not None for v in ts.values())
    events = []
    for name, a0, a1, rgb, icon, label, loff in WEDGES:
        c = LIN(rgb); dim = tuple(.4 * v + .045 for v in c); m, fac = cel2('wedge_' + name, dim, vivid(c, 1.2), .2); st = emit_strength(m)
        n = max(8, int((a1 - a0) / 3)); pts = [(0, 0)] + [(math.sin(math.radians(a0 + (a1 - a0) * i / n)) * R * .96, math.cos(math.radians(a0 + (a1 - a0) * i / n)) * R * .96) for i in range(n + 1)]
        piv = empty('wedge_' + name, (0, -.12, 0), root); w = prism('wedge', pts, .06, (0, 0, 0), m, parent=piv); inkhull(w, ink, .03)
        mid = math.radians((a0 + a1) / 2); ir = R * .42
        ic = empty('icon', (math.sin(mid) * ir, -.06, math.cos(mid) * ir), piv); s_ic = R * (.36 if a1 - a0 > 100 else .3); ic.scale = (s_ic, s_ic, s_ic)
        light_icon = toon_mat('iconw', LIN((255, 250, 240)), .7); dark_icon = toon_mat('icond', LIN((30, 30, 70)), .4)
        if icon == 'toilet': icon_toilet(ic, ink, light_icon)
        elif icon == 'moon': icon_moon(ic, ink, toon_mat('moon', LIN((255, 238, 150)), .8))
        else: icon_pen(ic, ink, light_icon, dark_icon)
        lr = R * (.66 if loff else .74); la = mid + math.radians(loff); text3d('label', label, (math.sin(la) * lr, -.07, math.cos(la) * lr - .02), R * .23, light_icon, ink, piv)
        t = ts[name]; lit_now = (t is None and not anyopt) or (t is not None and t < 0)
        if lit_now or t is None:
            fac.default_value = 1.0 if lit_now else 0.0; st.default_value = .55 if lit_now else .3
            if not lit_now: ic.scale = tuple(v * .85 for v in ic.scale)
            continue
        f0 = fr(t); events.append((t, (a0 + a1) / 2))
        ksock(fac, [(1, 0), (f0 - 1, 0), (f0 + 2, 1)]); ksock(st, [(1, .3), (f0 - 1, .3), (f0 + 2, 2.6), (f0 + 10, 1.2), (f0 + 20, .75)])
        K(piv, 'scale', [(1, 1), (f0 - 1, 1), (f0 + 3, 1.2), (f0 + 7, .94), (f0 + 11, 1.05), (f0 + 15, 1.0)])
        K(piv, 'location', [(1, (0, -.12, 0)), (f0 - 1, (0, -.12, 0)), (f0 + 3, (0, -.34, 0)), (f0 + 14, (0, -.2, 0))])
        rg = torus('popring', (math.sin(mid) * R * .55, -.4, math.cos(mid) * R * .55), R * .35, .04, emit_mat('popring', vivid(c, 1.3), 3.0), (math.pi / 2, 0, 0), 48); rg.parent = root; rg.visible_shadow = False
        K(rg, 'scale', [(1, 0), (f0 - 1, 0), (f0, .3), (f0 + 6, 1.6), (f0 + 9, 2.0), (f0 + 10, 0)])
        gl = lamp('wedgeglow', 'POINT', (math.sin(mid) * R * .5, -1.0, math.cos(mid) * R * .5), 0, vivid(c, 1.2), .4, root)
        K(gl.data, 'energy', [(1, 0), (f0 - 1, 0), (f0 + 3, 260), (f0 + 16, 90)])
    for a in (0, 150, 270):                                   # cream spokes between the wedges
        o = box('spoke', (math.sin(math.radians(a)) * R * .48, -.17, math.cos(math.radians(a)) * R * .48), (.05, .02, R * .96), cream); o.rotation_euler = (0, math.radians(a), 0); o.parent = root
    for k in range(24):                                       # hour ticks, long every six hours
        a = k / 24 * TAU; big = k % 6 == 0; rr = R * (.86 if big else .91)
        o = box('tick', (math.sin(a) * rr, -.18, math.cos(a) * rr), (.06 if big else .03, .02, R * (.15 if big else .06)), cream); o.rotation_euler = (0, a, 0); o.parent = root
    hp = empty('handpivot', (0, -.42, 0), root)
    inkhull(prism('hand', [(-.05 * R, -.2 * R), (.05 * R, -.2 * R), (.035 * R, .58 * R), (.1 * R, .6 * R), (0, .84 * R), (-.1 * R, .6 * R), (-.035 * R, .58 * R)], .04, (0, 0, 0), red, parent=hp), ink, .03)
    inkhull(P(cyl('cap', (0, -.47, 0), R * .08, .08, gold, 24, (math.pi / 2, 0, 0), sm=True), root), ink, .02)
    gm = emit_mat('glint', (1, 1, 1), 1.3)                    # a cartoon glass glint, upper left
    for k, (a0_, a1_, rr) in enumerate(((300, 335, .9), (340, 350, .9))):
        pts = [(math.sin(math.radians(a0_ + (a1_ - a0_) * i / 8)) * R * rr, math.cos(math.radians(a0_ + (a1_ - a0_) * i / 8)) * R * rr) for i in range(9)]
        tube_curve('glint', [(x, -.5, z) for x, z in pts], .022, gm).parent = root
    # the hand sweeps: it reaches each wedge's middle as that wedge pops, otherwise it simply goes round
    events.sort()
    if events:
        a = events[0][1] - 75; keys = [(1, a)]
        for t, mid in events:
            tgt = mid
            while tgt < a: tgt += 360
            if fr(t) <= 1: keys = [(1, tgt)]
            else: keys.append((fr(t), tgt))
            a = tgt
        keys.append((max(keys[-1][0] + 1, nfr + 1), a + 30 * (nfr + 1 - keys[-1][0]) / FPS))
    else: keys = [(1, 10), (nfr + 1, 10 + 60 * nfr / FPS)]
    K(hp, 'rotation_euler', [(f, (0, math.radians(v), 0)) for f, v in keys])
    return root

def set_clock(sh, rnd, cam, nfr, ink):
    _set_clock(sh, rnd, cam, nfr, ink); place_props(sh)
def _set_clock(sh, rnd, cam, nfr, ink):
    """A prison wall (teal stone blocks, a plinth, torches, chains, a barred high window, tally marks scratched on the stone) carrying
    one giant round clock: a 24-hour day cut into three wedges (10 h purple with a toilet, 8 h navy with a moon, 4 h yellow with a pen)."""
    LIVE['nfr'] = nfr
    plane('floor', (0, 0, 0), 40, 40, floor_mat('clockfloor', LIN((70, 86, 110)), LIN((62, 76, 100)), LIN((30, 36, 52)), 1.4, 1.4, .9))
    box('wall', (0, 2.75, 4.5), (18, .5, 9), brick_mat('prisonwall', LIN((70, 140, 158)), 1.3, .55, .42)).visible_shadow = False
    pl = box('plinth', (0, 2.46, .3), (18, .12, .6), toon_mat('plinth', LIN((40, 86, 104)), .3)); inkhull(pl, ink, .02)
    box('plinthtop', (0, 2.4, .62), (18, .14, .06), toon_mat('plinthcap', LIN((90, 160, 176)), .4))
    C = (float(sh.get('clock_x', .45)), 2.42, float(sh.get('clock_z', 3.0))); R = float(sh.get('clock_r', 1.08))
    build_clock(sh, nfr, ink, C, R, rnd)
    wall_glow(C[0], 2.49, C[2], R * 1.9, LIN((120, 220, 255)), .35)
    iron = toon_mat('iron', LIN((40, 40, 52)), .2); wood = toon_mat('torchwood', LIN((120, 70, 36)), .3)
    for k, tx in enumerate((C[0] - R - .75, C[0] + R + .75)):           # wall torches either side of the clock
        box('bracket', (tx, 2.38, 2.2), (.08, .24, .08), iron); inkhull(cyl('torch', (tx, 2.26, 2.35), .06, .5, wood, 10, (math.radians(-12), 0, 0)), ink, .015)
        inkhull(cyl('cup', (tx, 2.2, 2.62), .07, .16, iron, 12, r2=.12), ink, .015)
        flame((tx, 2.18, 2.68), .42, nfr, k * 3.1); lp = lamp('torchlight', 'POINT', (tx, 2.0, 2.9), 90, (1.0, .55, .2), .3)
        K(lp.data, 'energy', [(f, 75 + 25 * math.sin(f * .7 + k)) for f in range(1, nfr + 2, 4)])
        wall_glow(tx, 2.49, 2.85, .95, (1.0, .55, .2), .55)
    win = (C[0] - R - .9, 4.75)                                          # a barred high window with a night sky
    box('winsky', (win[0], 2.49, win[1]), (.9, .02, .75), emit_mat('night', LIN((20, 30, 90)), 1)).visible_shadow = False
    ball('winmoon', (win[0] + .2, 2.47, win[1] + .15), .1, emit_mat('winmoon', (1, .95, .7), 2.0))
    inkhull(box('winsill', (win[0], 2.42, win[1] - .42), (1.1, .14, .1), toon_mat('sill', LIN((50, 100, 120)), .3)), ink, .02)
    for k in range(5): inkhull(cyl('winbar', (win[0] - .36 + k * .18, 2.45, win[1]), .025, .78, iron, 8), ink, .012)
    shaft = plane('shaft', (0, 0, 0), 1, 1, beam_mat('shaft', LIN((150, 200, 255)), .12, .0)); shaft.scale = (.85, 3.2, 1)
    shaft.location = (win[0] + .5, 1.6, 3.2); shaft.rotation_euler = (math.radians(60), 0, math.radians(-12)); shaft.visible_shadow = False
    scratch = emit_mat('scratch', LIN((200, 236, 240)), .9)                 # tally marks: someone counting days
    for g in range(4):
        gx, gz = C[0] + .55 + (g % 2) * .62, 1.0 + (g // 2) * .42
        if g == 3: gx = C[0] + .55
        for j in range(4): box('tally', (gx + j * .09, 2.485, gz), (.022, .01, .3), scratch).visible_shadow = False
        o = box('tally', (gx + .135, 2.48, gz), (.022, .01, .44), scratch); o.rotation_euler = (0, math.radians(62), 0); o.visible_shadow = False
    chain((-2.4, 2.4, 3.4), (-1.5, 2.4, 3.1), .55, iron, 18)
    for x in (-2.4, -1.5): torus('ring', (x, 2.44, 3.42 if x < -2 else 3.12), .07, .02, iron, (math.pi / 2, 0, 0), 16)
    bk = lathe('bucket', [(0, 0), (.17, 0), (.2, .32), (.21, .33), (.19, .33), (.16, .03), (0, .03)], (1.75, 1.5, 0), toon_mat('bucket', LIN((120, 140, 160)), .35), 24); inkhull(bk, ink, .015)
    straw = toon_mat('straw', LIN((230, 190, 80)), .4)
    for k in range(40):
        x, y = rnd.uniform(-2.6, -1.0), rnd.uniform(1.4, 2.3); o = cyl('straw', (x, y, .03), .008, rnd.uniform(.25, .45), straw, 4, (math.pi / 2 - .1, 0, rnd.uniform(0, 3.1))); o.visible_shadow = False
    motes(rnd, (1.0, .8, .5), 4, 36, ((-2.5, 3.5), (.8, 2.3), (.4, 4.5)), (.4, 1.0), nfr)


# ======================= 2. fruit: a dark vivid stage, a spotlight, a pedestal, the swirl fruit =======================
def make_fruit(parent, loc, s=1.0, ink=None, bite_dir=None, spin=None, nfr=1):
    """The swirl fruit: a lumpy purple body covered in curling swirl lines, a curled stem with a leaf, a glint. Returns (root, body)."""
    ink = ink or _ink(); R = .36
    root = empty('fruit', loc, parent); root.scale = (s, s, s); body = None
    def surf(d, k=1.0):
        d = Vector(d).normalized(); lump = 1 + .05 * math.sin(5 * math.atan2(d.y, d.x)) * (1 - abs(d.z))
        if d.z > .72: lump -= .5 * (d.z - .72)
        v = d * R * lump * k; v.z *= .93; return v
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=80, v_segments=48, radius=1)
    for v in bm.verts: v.co = surf(v.co)
    skin = toon_mat('fruitskin', LIN((166, 70, 236)), .45); lines = toon_mat('fruitswirl', LIN((84, 20, 150)), .3)
    body = _mesh_obj('fruitbody', bm, (0, 0, 0), skin, smooth=True); body.parent = root; inkhull(body, _ink_lit(), .014)
    n = 26; gold = math.pi * (3 - math.sqrt(5)); swirls = []
    for i in range(n):                                        # swirl curls spread evenly over the skin
        z = 1 - 2 * (i + .5) / n; rr = math.sqrt(1 - z * z); d = Vector((math.cos(gold * i) * rr, math.sin(gold * i) * rr, z))
        if d.z > .68 or d.z < -.9: continue
        u = d.cross(Vector((0, 0, 1))).normalized(); w = d.cross(u); sz = .4 * (1.05 - abs(d.z) * .3); turn = 1 if i % 2 else -1
        pts = []
        for j in range(22):
            th = .35 + j / 21 * 2.2 * math.pi; rad = sz * th / (2.55 * math.pi)
            pts.append(tuple(surf(d * 1.0 + (u * math.cos(th * turn) + w * math.sin(th * turn)) * rad, 1.018)))
        swirls.append((P(tube_curve('swirl', pts, .015, lines), body), d.copy()))
    stem = toon_mat('stem', LIN((70, 120, 40)), .35)
    sp = [(0, 0, R * .78), (0, 0, R * 1.08), (R * .06, 0, R * 1.3), (R * .3, 0, R * 1.42), (R * .46, 0, R * 1.28), (R * .4, 0, R * 1.1), (R * .22, 0, R * 1.12), (R * .22, 0, R * 1.26)]
    P(tube_curve('stem', sp, .03, stem, ink), body)
    lpts = [(R * .55 * u_, R * .22 * math.sin(math.pi * u_)) for u_ in [i / 10 for i in range(11)]] + [(R * .55 * u_, -R * .22 * math.sin(math.pi * u_)) for u_ in [i / 10 for i in range(9, 0, -1)]]
    lf = prism('leaf', lpts, .012, (-R * .03, 0, R * .92), toon_mat('leaf', LIN((60, 190, 70)), .45), (math.radians(-55), math.radians(-28), math.radians(150)), body); inkhull(lf, ink, .012)
    g = ball('glint', tuple(surf((-.5, -.62, .6), 1.0)), R * .14, emit_mat('fglint', (1, 1, 1), 1.4)); g.scale = (1, .3, .55); g.rotation_euler = (0, math.radians(35), 0); g.parent = root; g.visible_shadow = False
    if spin:                                                  # slow turn (radians per second)
        K(body, 'rotation_euler', [(f, (0, 0, spin * (f - 1) / FPS)) for f in range(1, nfr + 8, 6)])
    return root, body, surf, swirls

def make_bin(loc, ink, rnd):
    """A dented metal bin with a ribbed body, a tilted lid and a peel hanging over the rim."""
    root = empty('bin', loc); metal = stripe_mat('binmetal', LIN((120, 170, 110)), LIN((84, 128, 80)), 0.0, 10 / TAU)
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=40, radius1=.3, radius2=.37, depth=.82)
    for v in bm.verts: v.co.z += .41
    bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) > .5], cuts=8, use_grid_fill=False)
    for v in bm.verts:
        d = (Vector((v.co.x, v.co.y, 0)).normalized() - Vector((.5, -.86, 0)).normalized()).length
        k = math.exp(-(d / .3) ** 2 - ((v.co.z - .45) / .16) ** 2) * .09; r_ = Vector((v.co.x, v.co.y, 0)); v.co -= r_.normalized() * k * (1 if r_.length > .01 else 0)
    o = _mesh_obj('binbody', bm, (0, 0, 0), metal, smooth=False); o.parent = root; inkhull(o, ink, .02)
    rim = toon_mat('binrim', LIN((160, 200, 150)), .4); P(torus('binrim', (0, 0, .82), .375, .03, rim), root); P(torus('binband', (0, 0, .2), .315, .022, rim), root)
    lid = lathe('binlid', [(0, .1), (.08, .1), (.1, .07), (.39, .02), (.41, 0), (0, 0)], (0, 0, 0), rim, 40); lid.parent = root; lid.location = (-.06, .05, .9); lid.rotation_euler = (math.radians(14), math.radians(-24), 0); inkhull(lid, ink, .015)
    P(torus('lidhandle', (0, 0, .13), .06, .015, metal, (math.pi / 2, 0, 0), 16), lid)
    peel = toon_mat('peel', LIN((255, 214, 40)), .5)
    for k in range(3):
        a = math.radians(-70 + k * 22); x0, y0 = math.cos(a) * .35, math.sin(a) * .35
        P(tube_curve('peel', [(x0 * .8, y0 * .8, .86), (x0, y0, .9), (x0 * 1.12, y0 * 1.12, .8), (x0 * 1.15, y0 * 1.15, .62 + k * .03)], .035, peel, ink), root)
    return root

def fly(f0, nfr, centre, rad, ph, rnd, ink):
    body, wing = toon_mat('fly', LIN((20, 20, 30)), .2), emit_mat('wing', LIN((220, 240, 255)), 1.1)
    e = empty('fly', centre); b = ball('flybody', (0, 0, 0), .038, body); b.scale = (1.3, 1, 1); b.parent = e; inkhull(b, ink, .006)
    ball('flyeye', (.04, -.02, .015), .015, emit_mat('flyeye', (1, .15, .1), 1.2)).parent = e
    ws = []
    for s_ in (-1, 1):
        w = ball('flywing', (0, s_ * .02, .04), .035, wing); w.scale = (.6, 1.0, .25); w.parent = e; w.visible_shadow = False; ws.append((w, s_))
    sp = rnd.uniform(2.2, 3.4) * rnd.choice((-1, 1)); lk = [(1, (centre[0] + rad, centre[1], centre[2]))]
    for f in range(max(1, f0), nfr + 2, 2):
        t = (f - f0) / FPS; a = ph + sp * t; lk.append((f, (centre[0] + math.cos(a) * rad, centre[1] + math.sin(a) * rad * .7, centre[2] + .12 * math.sin(t * 7 + ph))))
    K(e, 'location', lk); appear(e, f0, 1.0)
    for w, s_ in ws: K(w, 'rotation_euler', [(f, (s_ * (.7 if f % 2 else -.4), 0, 0)) for f in range(max(1, f0), nfr + 2)])
    return e

def set_fruit(sh, rnd, cam, nfr, ink):
    _set_fruit(sh, rnd, cam, nfr, ink); place_props(sh)
def _set_fruit(sh, rnd, cam, nfr, ink):
    """A dark, vivid stage: glossy violet floor, an indigo wall with a magenta halo and rings, a spotlight cone falling on a cream and
    gold pedestal, sparkles; the swirl fruit floats and turns above it."""
    LIVE['nfr'] = nfr; cast = bool(sh.get('cast'))
    fx = float(sh.get('fruit_x', .8 if cast else 0.0)); fy = .3; fz = 1.62
    fm = bpy.data.materials.new('stagefloor'); nt = nodes(fm); t = N(nt, 'ShaderNodeBsdfToon'); t.inputs['Color'].default_value = (*LIN((44, 22, 84)), 1); g = N(nt, 'ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = .12
    finish(nt, addsh(nt, mixsh(nt, .35, t.outputs[0], g.outputs[0]), emission(nt, LIN((44, 22, 84)), .35))); plane('floor', (0, 0, 0), 40, 40, fm)
    box('backwall', (0, 5.0, 5), (30, .3, 12), toon_mat('stagewall', LIN((14, 18, 64)), .5)).visible_shadow = False
    wall_glow(fx * .5, 4.84, 2.2, 2.6, LIN((40, 190, 255)), .55)
    for k, (r_, c_) in enumerate(((1.9, (255, 90, 220)), (2.5, (80, 220, 255)), (3.2, (255, 200, 60)))):
        o = torus('haloring', (fx * .5, 4.8, 2.4), r_, .03, emit_mat('halo%d' % k, LIN(c_), 2.2), (math.pi / 2, 0, 0), 96); o.visible_shadow = False
    for k in range(14):                                       # bulbs along a stage arch
        a = math.radians(-80 + k * 160 / 13); bm_ = emit_mat('bulb', LIN((255, 220, 140)), 2.5); anim_emit(bm_, 1.6, 1.4, .9, k * .13, 'pulse')
        ball('bulb', (fx * .5 + math.sin(a) * 3.9, 4.75, 2.0 + math.cos(a) * 3.9), .09, bm_).visible_shadow = False
    gold, creamm = toon_mat('pgold', LIN((255, 190, 40)), .5), toon_mat('pcream', LIN((250, 236, 210)), .5)
    inkhull(box('plinth', (fx, fy, .08), (.95, .95, .16), creamm), ink, .02); inkhull(box('plinth2', (fx, fy, .2), (.8, .8, .08), gold), ink, .015)
    inkhull(cyl('shaft', (fx, fy, .6), .26, .76, stripe_mat('flute', LIN((250, 236, 210)), LIN((214, 196, 170)), 0.0, 12 / TAU), 24), ink, .02)
    inkhull(box('capital', (fx, fy, 1.02), (.8, .8, .1), creamm), ink, .02); torus('ptrim', (fx, fy, .95), .28, .03, gold)
    rg = torus('magicring', (fx, fy, 1.09), .3, .025, emit_mat('magic', LIN((200, 110, 255)), 2.5), seg=48); anim_emit(rg.data.materials[0], 1.6, 1.6, 1.3, 0, 'pulse')
    cone_m = beam_mat('spotcone', LIN((255, 236, 200)), .2, .02); sc_ = cyl('spotbeam', (fx, fy, 3.5), .95, 7.0, cone_m, 48, r2=.12); sc_.visible_shadow = False
    sp = lamp('spot', 'SPOT', (fx, fy - .4, 7.0), 2600, LIN((255, 236, 210)), .2); sp.data.spot_size = math.radians(34); sp.data.spot_blend = .35; sp.rotation_euler = (math.radians(3.5), 0, 0)
    light_pool(fx, fy, 1.1, LIN((255, 220, 180)), .7)
    for nm_, lp_, e_, c_ in (('rimL', (fx - 2.2, 2.5, 2.6), 300, (90, 160, 255)), ('rimR', (fx + 2.2, 2.0, 2.2), 260, (255, 80, 200))): lamp(nm_, 'POINT', lp_, e_, LIN(c_), .5).visible_glossy = False      # no light blobs in the glossy floor
    # the fruit, its bite and the bin
    spin = .22; tb = opt(sh, 'bite'); bite_dir = None
    if tb is not None:
        th = spin * max(0, tb); wd = Vector((math.sin(math.radians(24)), -math.cos(math.radians(24)), .22)).normalized()
        bite_dir = Vector((wd.x * math.cos(-th) - wd.y * math.sin(-th), wd.x * math.sin(-th) + wd.y * math.cos(-th), wd.z))
    root, body, surf, swirls = make_fruit(None, (fx, fy, fz), 1.0, ink, bite_dir, spin, nfr)
    K(root, 'location', [(f, (fx, fy, fz + .06 * math.sin((f - 1) / FPS * 2.4))) for f in range(1, nfr + 2, 3)])
    for k in range(6): sparkle((fx + math.cos(k * 1.05) * .62, fy - .35, fz + math.sin(k * 1.05) * .5), .07, emit_mat('spk', (1, .95, .8), 2.5), cam, 1, nfr, k)
    if tb is not None:
        f0 = fr(tb); R = .36; d = Vector(bite_dir).normalized(); up = Vector((0, 0, 1)); tv = (up - d * d.dot(up)).normalized()
        # the bite is a shape key: skin inside three bite spheres is pushed inward onto their far side, and those faces turn to flesh
        fm_, ffac = cel2('flesh', LIN((166, 70, 236)), LIN((252, 238, 205)), .45); body.data.materials.append(fm_); fi = len(body.data.materials) - 1
        sph = [(Vector(surf(d)) - d * .03 + tv * j * .11, .15 if j == 0 else .13) for j in (-1, 0, 1)]
        body.shape_key_add(name='Basis', from_mix=False); kb = body.shape_key_add(name='bite', from_mix=False); inside = set()
        for i, v in enumerate(body.data.vertices):
            p_ = v.co.copy(); moved = False
            for _ in range(3):
                for c, r in sph:
                    w = p_ - c
                    if w.length < r - 1e-5: wd = w.dot(d); p_ = p_ - d * (wd + math.sqrt(max(0.0, wd * wd - w.length_squared + r * r))); moved = True
            if moved: kb.data[i].co = p_; inside.add(i)
        for poly in body.data.polygons:
            if sum(1 for vi in poly.vertices if vi in inside) >= len(poly.vertices) - 1: poly.material_index = fi
        K(kb, 'value', [(1, 0), (f0 - 1, 0), (f0, 1)]); ksock(ffac, [(1, 0), (f0 - 1, 0), (f0, 1)])
        for so, sd in swirls:                                 # swirls on the bitten chunk go with it
            if sd.angle(d) < math.radians(42): K(so, 'scale', [(1, 1), (f0 - 1, 1), (f0, 0)])
        crumbs = toon_mat('crumb', LIN((250, 236, 200)), .5)
        wp = Vector((fx, fy, fz)) + Vector((math.sin(math.radians(24)), -math.cos(math.radians(24)), .22)).normalized() * R
        for k in range(7):                                    # crumbs fly off the bite
            c = ball('crumb', tuple(wp), .025, crumbs, ico=1); a = k / 7 * TAU
            K(c, 'scale', [(1, 0), (f0 - 1, 0), (f0, 1), (f0 + 10, 1), (f0 + 12, 0)]); K(c, 'location', [(f0, tuple(wp)), (f0 + 11, (wp.x + .5 * math.cos(a) + .3, wp.y - .2, wp.z + .45 * math.sin(a) - .2))])
        green = LIN((130, 230, 60))
        puffs(rnd, cam, 4, ((fx + .15, fx + .5), (fy - .45, fy - .25), (fz - .05, fz + .3)), (.05, .08), green, .7, .5, nfr, ink, grow=tb + .1)
        sm = emit_mat('stink', LIN((150, 255, 70)), 1.6)
        for k in range(3):                                    # wavy stink lines rising
            x0 = fx - .18 + k * .2; pts = [(x0 + .045 * math.sin(j * 1.9 + k), fy - .3, fz + .42 + j * .07) for j in range(6)]
            o = tube_curve('stinkline', pts, .011, sm, ink); o.visible_shadow = False; appear(o, f0 + 4 + k * 3, 1.0)
            K(o, 'location', [(1, (0, 0, 0)), (f0, (0, 0, 0)), (nfr + 1, (0, 0, .35))])
        for k in range(4): fly(f0 + 6 + k * 4, nfr, (fx, fy - .15, fz + .05), .5 + k * .06, k * 1.6, rnd, ink)
    tbin = opt(sh, 'bin')
    if tbin is not None:
        bx = float(sh.get('bin_x', fx + .78 if fx < .5 else fx - .85)); f0 = fr(tbin); bs = .72
        b = make_bin((bx, fy - .1, 0), ink, rnd); b.rotation_euler = (0, 0, math.radians(-10)); b.scale = (bs, bs, bs)
        if f0 > 1: K(b, 'scale', [(f, tuple(v * bs for v in s3)) for f, s3 in ((1, (0, 0, 0)), (f0 - 1, (0, 0, 0)), (f0, (.5, .5, .3)), (f0 + 3, (.9, .9, 1.3)), (f0 + 6, (1.12, 1.12, .82)), (f0 + 9, (.96, .96, 1.06)), (f0 + 12, (1, 1, 1)))])
        puffs(rnd, cam, 4, ((bx - .45, bx + .45), (fy - .4, fy - .1), (.05, .15)), (.08, .14), LIN((200, 190, 220)), .6, .25, nfr, ink, grow=tbin)
    motes(rnd, LIN((255, 160, 255)), 5, 40, ((-2, 2.5), (.5, 4), (.2, 4)), (.4, 1.2), nfr)


# ======================= 3. tub: a bright tiled bathroom with a full bathtub =======================
def make_duck(loc, ink, parent=None):
    e = empty('duck', loc, parent); y = toon_mat('duck', LIN((255, 214, 36)), .55); o = toon_mat('beak', LIN((255, 120, 20)), .5)
    b = ball('duckbody', (0, 0, .05), .11, y); b.scale = (1.35, 1, .78); b.parent = e; inkhull(b, ink, .01)
    h = ball('duckhead', (.09, 0, .15), .07, y); h.parent = e; inkhull(h, ink, .008)
    bk = ball('duckbeak', (.165, 0, .14), .035, o); bk.scale = (1.4, .9, .5); bk.parent = e; inkhull(bk, ink, .006)
    tl = cone_('ducktail', (-.15, 0, .1), .04, .09, y, 8, (0, math.radians(-50), 0), e)
    for s_ in (-1, 1): ball('duckeye', (.12, s_ * .045, .17), .014, emit_mat('eye', LIN((20, 20, 30)), 1)).parent = e
    return e
def set_tub(sh, rnd, cam, nfr, ink):
    _set_tub(sh, rnd, cam, nfr, ink); place_props(sh)
def _set_tub(sh, rnd, cam, nfr, ink):
    """A bright tiled bathroom: aqua tiled walls with a blue band, a checker floor, a white bathtub with gold feet facing the camera (front
    wall y = -0.45, rim z = 0.62), foam and a rubber duck on the water, taps, a striped shower curtain, a shelf, a towel, a window."""
    LIVE['nfr'] = nfr; td = opt(sh, 'drain'); f0 = fr(td) if td is not None else None; dims = []
    plane('floor', (0, 0, 0), 30, 30, checker_mat('bathfloor', LIN((240, 248, 255)), LIN((120, 200, 236)), 2.4, .45))
    wm = grid_mat('bathwall', LIN((196, 238, 246)), LIN((120, 190, 210)), 3.0, wall=True); dims.append(emit_strength(wm))
    box('wall', (0, 2.5, 3), (14, .2, 6), wm).visible_shadow = False
    for s_ in (-1, 1):
        w2 = box('sidewall', (s_ * 3.2, 0, 3), (.2, 6, 6), wm); w2.visible_shadow = False
    bm_ = grid_mat('bathband', LIN((40, 130, 220)), LIN((20, 80, 160)), 3.0, wall=True); dims.append(emit_strength(bm_)); box('band', (0, 2.38, 1.25), (14, .05, .34), bm_).visible_shadow = False
    sk = box('skirting', (0, 2.37, .08), (14, .06, .16), toon_mat('skirt', LIN((40, 110, 200)), .4)); sk.visible_shadow = False
    enamel = toon_mat('enamel', LIN((250, 252, 255)), .55); gold = toon_mat('tubgold', LIN((255, 190, 50)), .5)
    cy = .05
    tub = loft('tub', [(.12, .95, .42, cy), (.3, 1.0, .47, cy), (.55, 1.05, .5, cy), (.6, 1.09, .53, cy), (.64, 1.08, .52, cy), (.64, .99, .43, cy), (.58, .96, .41, cy), (.4, .9, .36, cy), (.2, .84, .3, cy)], (0, 0, 0), enamel, 64, 4.0)
    inkhull(tub, ink, .025)
    for sx in (-1, 1):
        for sy in (-1, 1):
            ft = ball('foot', (sx * .78, cy + sy * .3, .1), .09, gold); ft.scale = (1, 1, 1.25); inkhull(ft, ink, .01)
            for k in range(3): ball('claw', (sx * .78 + (k - 1) * .05, cy + sy * .3 - .08, .03), .035, gold)
    # water, foam, duck: all ride on one empty that drops when the tub drains
    wl = empty('waterlevel', (0, 0, .5))
    m = bpy.data.materials.new('water'); nt = nodes(m); tc = N(nt, 'ShaderNodeTexCoord'); xyz = N(nt, 'ShaderNodeSeparateXYZ'); L(nt, tc.outputs['Object'], xyz.inputs[0])
    spin = N(nt, 'ShaderNodeValue'); spin.outputs[0].default_value = 0.0
    PX = .55; dx_ = mth(nt, 'SUBTRACT', xyz.outputs['X'], PX); ang = mth(nt, 'ADD', mth(nt, 'ARCTAN2', xyz.outputs['Y'], dx_), spin.outputs[0])
    cxy = N(nt, 'ShaderNodeCombineXYZ'); L(nt, dx_, cxy.inputs[0]); L(nt, xyz.outputs['Y'], cxy.inputs[1]); rad = N(nt, 'ShaderNodeVectorMath'); rad.operation = 'LENGTH'; L(nt, cxy.outputs[0], rad.inputs[0])
    sw = mth(nt, 'GREATER_THAN', mth(nt, 'FRACT', mth(nt, 'ADD', mth(nt, 'MULTIPLY', ang, 3 / TAU), mth(nt, 'MULTIPLY', rad.outputs['Value'], 4.5))), .55)
    near = maprange(nt, rad.outputs['Value'], .12, .42, 1, 0)                     # the swirl shows round the plug only
    val = N(nt, 'ShaderNodeValue'); val.outputs[0].default_value = 0.0; wc = mixrgb(nt, mth(nt, 'MULTIPLY', mth(nt, 'MULTIPLY', sw, near), val.outputs[0]), LIN((70, 200, 240)), LIN((215, 250, 255)))
    tt = N(nt, 'ShaderNodeBsdfToon'); L(nt, wc, tt.inputs['Color']); es = emission(nt, wc, .6); finish(nt, addsh(nt, tt.outputs[0], es))
    bmw = bmesh.new(); rings = [bmw.verts.new((0, 0, 0))]; nr, ns = 10, 48; vv = [[None] * ns for _ in range(nr)]
    for i in range(nr):
        for j, (x, y) in enumerate(sq_ring(.97 * (i + 1) / nr, .42 * (i + 1) / nr, 0, ns, 2 + 2 * (i + 1) / nr)): vv[i][j] = bmw.verts.new((x, y, 0))
    for j in range(ns): bmw.faces.new([rings[0], vv[0][j], vv[0][(j + 1) % ns]])
    for i in range(nr - 1):
        for j in range(ns): bmw.faces.new([vv[i][j], vv[i + 1][j], vv[i + 1][(j + 1) % ns], vv[i][(j + 1) % ns]])
    water = _mesh_obj('water', bmw, (0, 0, 0), m, smooth=True); water.parent = wl; water.location = (0, cy, 0)
    foam = toon_mat('foam', LIN((255, 255, 255)), .7); fg = empty('foam', (0, 0, 0), wl)
    for k in range(80):                                        # foam piled along the sides and ends, a few heaps near the front rim
        side = k % 4
        if side == 0: x, y = rnd.uniform(-.92, -.45), rnd.uniform(-.32, .38)
        elif side == 1: x, y = rnd.uniform(.3, .92), rnd.choice((-1, 1)) * rnd.uniform(.26, .38)
        elif side == 2: x, y = rnd.choice((-1, 1)) * rnd.uniform(.3, .9), rnd.uniform(-.38, -.28)
        else: x, y = rnd.uniform(-.9, .9), rnd.uniform(.3, .4)
        r_ = rnd.uniform(.05, .12); b = ball('foam', (x, cy + y, rnd.uniform(.0, .07)), r_, foam); b.parent = fg; b.visible_shadow = False
    duck = make_duck((-.55, cy - .1, .0), ink, wl); duck.rotation_euler = (0, 0, math.radians(-25))
    K(duck, 'location', [(f, (-.55 + .03 * math.sin(f * .11), cy - .1, .012 * math.sin(f * .2))) for f in range(1, nfr + 2, 4)])
    glassb = glass_mat('soapbub', (.85, .95, 1.0), .82)
    for k in range(9):                                        # soap bubbles floating up
        x0, z0 = rnd.uniform(-1.1, 1.1), rnd.uniform(.75, 1.6); b = ball('soapbubble', (x0, rnd.uniform(-.4, .5), z0), rnd.uniform(.04, .09), glassb); b.visible_shadow = False
        K(b, 'location', [(1, tuple(b.location)), (nfr + 1, (x0 + rnd.uniform(-.2, .2), b.location.y, z0 + rnd.uniform(.4, .8)))])
    chrome = toon_mat('chrome', LIN((200, 214, 230)), .5)
    tx = .98                                                  # taps on the right end of the rim
    inkhull(cyl('tapbase', (tx, cy + .25, .68), .05, .1, chrome, 16, sm=True), ink, .008)
    tube_curve('spout', [(tx, cy + .25, .7), (tx, cy + .25, .86), (tx - .05, cy + .2, .92), (tx - .16, cy + .14, .88), (tx - .2, cy + .12, .8)], .032, chrome, ink)
    for k, (dy, c_) in enumerate(((.12, (230, 40, 40)), (.38, (40, 120, 240)))):
        cyl('tapstem', (tx, cy + dy, .7), .025, .1, chrome, 10)
        for a in (0, math.pi / 2): o = box('tapx', (tx, cy + dy, .77), (.14, .03, .03), chrome); o.rotation_euler = (0, 0, a + .4)
        ball('tapcap', (tx, cy + dy, .79), .03, emit_mat('tapcap', LIN(c_), 1.0))
    cyl('rod', (-.75, .55, 2.35), .02, .9, toon_mat('rod', LIN((120, 140, 170)), .25), 10, (0, math.pi / 2, 0))
    bmc = bmesh.new(); nx_, nz_ = 40, 6; gv = [[bmc.verts.new((-1.2 + .5 * i / nx_, .55 + .05 * math.sin(i / nx_ * 7 * TAU / 2), .75 + 1.6 * j / nz_)) for j in range(nz_ + 1)] for i in range(nx_ + 1)]
    for i in range(nx_):                                      # a bunched shower curtain at the left end: one pleated sheet, striped
        for j in range(nz_): bmc.faces.new([gv[i][j], gv[i + 1][j], gv[i + 1][j + 1], gv[i][j + 1]])
    bmesh.ops.solidify(bmc, geom=bmc.faces[:], thickness=.015)
    cu_ = _mesh_obj('curtain', bmc, (0, 0, 0), stripe_mat('curtain', LIN((255, 255, 255)), LIN((90, 200, 245)), 0.0, 0.0), smooth=True)
    cm = bpy.data.materials.new('curtainm'); nt2 = nodes(cm); tc2 = N(nt2, 'ShaderNodeTexCoord'); x2 = N(nt2, 'ShaderNodeSeparateXYZ'); L(nt2, tc2.outputs['Object'], x2.inputs[0])
    cc2 = mixrgb(nt2, mth(nt2, 'GREATER_THAN', mth(nt2, 'FRACT', mth(nt2, 'MULTIPLY', x2.outputs['X'], 14)), .5), LIN((255, 255, 255)), LIN((90, 200, 245))); t2 = N(nt2, 'ShaderNodeBsdfToon'); L(nt2, cc2, t2.inputs['Color'])
    finish(nt2, addsh(nt2, t2.outputs[0], emission(nt2, cc2, .5))); cu_.data.materials[0] = cm; inkhull(cu_, ink, .012)
    sv = toon_mat('shelf', LIN((255, 255, 255)), .55); inkhull(box('shelf', (1.55, 2.25, 1.62), (.8, .22, .04), sv), ink, .01)
    for k, c_ in enumerate(((255, 90, 150), (90, 220, 120), (120, 120, 255))):
        o = lathe('shampoo', [(0, 0), (.06, 0), (.065, .2), (.03, .25), (.03, .3), (0, .3)], (1.3 + k * .24, 2.2, 1.64), toon_mat('sham%d' % k, LIN(c_), .5), 16); inkhull(o, ink, .008)
    tw = box('towel', (-1.75, 2.33, 1.35), (.5, .05, .8), stripe_mat('towel', LIN((255, 120, 160)), LIN((255, 200, 220)), 7.0, 0)); inkhull(tw, ink, .015)
    cyl('towelbar', (-1.75, 2.3, 1.76), .02, .65, chrome, 8, (0, math.pi / 2, 0))
    wv = box('window', (-.3, 2.38, 2.55), (1.0, .04, .65), emit_mat('frost', LIN((200, 236, 255)), .95)); dims.append(emit_strength(wv.data.materials[0]))
    inkhull(box('winframe', (-.3, 2.4, 2.55), (1.12, .03, .77), sv), ink, .01); box('winmull', (-.3, 2.36, 2.55), (.04, .02, .65), sv)
    rug = loft('rug', [(0, .55, .2, 0), (.02, .55, .2, 0)], (.15, -.8, 0), toon_mat('rug', LIN((255, 110, 150)), .7), 48, 3.0); inkhull(rug, ink, .01)
    lmp = lamp('bathfill', 'AREA', (0, -1.5, 3.0), 320, LIN((255, 248, 236))); lmp.data.size = 3; lmp.rotation_euler = (math.radians(35), 0, 0)
    lw = lamp('winlight', 'POINT', (-.3, 1.8, 2.5), 120, LIN((220, 240, 255)), .6)
    if f0 is not None:                                        # the drain: swirl, vortex, water drops, foam shrinks, light dims
        sk_ = water.shape_key_add(name='Basis', from_mix=False); vk = water.shape_key_add(name='vortex', from_mix=False)
        for i, v in enumerate(water.data.vertices):
            r_ = math.hypot((v.co.x - PX) / .45, v.co.y / .45); vk.data[i].co.z = v.co.z - .16 * math.exp(-(r_ / .5) ** 2)
        K(vk, 'value', [(1, 0), (f0, 0), (f0 + 14, 1)])
        ksock(val.outputs[0], [(1, 0), (f0, 0), (f0 + 10, 1)])
        ksock(spin.outputs[0], [(f, 0.0 if f <= f0 else -4.0 * (f - f0) / FPS) for f in range(1, nfr + 8, 6)])
        K(wl, 'location', [(1, (0, 0, .5)), (f0 + 4, (0, 0, .5)), (f0 + 44, (0, 0, .36))])
        K(fg, 'scale', [(1, 1), (f0 + 4, 1), (f0 + 44, .6)])
        for s_ in dims:
            if s_ is not None: b0 = s_.default_value; ksock(s_, [(1, b0), (f0, b0), (f0 + 30, b0 * .72)])
        for lo, e0 in ((lmp, 320), (lw, 120)): K(lo.data, 'energy', [(1, e0), (f0, e0), (f0 + 30, e0 * .6)])
        for o in bpy.data.objects:
            if o.name.startswith(('key', 'fill')) and o.type == 'LIGHT': e0 = o.data.energy; K(o.data, 'energy', [(1, e0), (f0, e0), (f0 + 30, e0 * .7)])
        bubbles_burst((PX, cy, .02), (.2, .12), 10, foam, f0 + 6, nfr, rnd, (.05, .15), (.02, .05), wl)
        sw_e = empty('swirl', (PX, cy, .012), wl); swm = emit_mat('swirlline', LIN((235, 252, 255)), 1.2)
        for k in range(3):                                    # white whirlpool streaks spinning round the drain
            a0 = k / 3 * TAU; pts = [(math.cos(a0 + u * 3.2) * (.05 + .24 * u), math.sin(a0 + u * 3.2) * (.05 + .24 * u) * .85, 0) for u in [i / 9 for i in range(10)]]
            o = tube_curve('swirlline', pts, .014, swm); o.parent = sw_e; o.visible_shadow = False
        appear(sw_e, f0 + 4, 1.0); K(sw_e, 'rotation_euler', [(f, (0, 0, 0 if f <= f0 else -5.0 * (f - f0) / FPS)) for f in range(1, nfr + 8, 4)])
    motes(rnd, (1, 1, 1), 2, 20, ((-1.5, 1.5), (-.5, 2), (.8, 2.6)), (.3, .7), nfr)


# ======================= 4. dinner: the prison mess, a table in front with stew and a poison bottle =======================
def make_bottle(parent, loc, s=1.0, ink=None):
    """A small glass bottle of glowing purple poison with a cork and a skull-and-crossbones label on the front."""
    ink = ink or _ink(); root = empty('bottle', loc, parent); root.scale = (s, s, s)
    glass, _ = cel2('bottleglass', LIN((150, 60, 230)), None, .75)
    b = lathe('bottlebody', [(0, 0), (.075, 0), (.082, .012), (.082, .15), (.07, .185), (.032, .21), (.028, .25), (.034, .258), (.028, .262), (0, .262)], (0, 0, 0), glass, 28, root); inkhull(b, ink, .008)
    ck = cyl('cork', (0, 0, .28), .026, .05, toon_mat('cork', LIN((190, 130, 70)), .4), 12, r2=.03); ck.parent = root; inkhull(ck, ink, .005)
    g = box('bglint', (-.045, -.07, .1), (.012, .01, .1), emit_mat('bglint', (1, 1, 1), 1.4)); g.parent = root; g.rotation_euler = (0, 0, math.radians(30))
    lab = cyl('label', (0, -.079, .085), .052, .006, toon_mat('label', LIN((24, 20, 36)), .2), 24, (math.pi / 2, 0, 0)); lab.parent = root
    bone = toon_mat('bone', LIN((250, 248, 236)), .8)
    for a in (40, -40): o = box('crossbone', (0, -.085, .072), (.07, .004, .011), bone); o.rotation_euler = (0, math.radians(a), 0); o.parent = root
    sk = ball('skull', (0, -.088, .095), .022, bone); sk.scale = (1, .3, .95); sk.parent = root
    box('jaw', (0, -.088, .074), (.024, .004, .012), bone).parent = root
    for x in (-.008, .008): ball('socket', (x, -.096, .093), .006, emit_mat('socket', LIN((24, 20, 36)), 1)).parent = root
    return root
def make_bowl(loc, ink):
    root = empty('bowl', loc); tin = toon_mat('tin', LIN((150, 174, 206)), .45)
    b = lathe('bowlbody', [(0, 0), (.1, 0), (.11, .02), (.13, .025), (.21, .085), (.245, .15), (.25, .165), (.228, .165), (.2, .1), (.12, .055), (0, .05)], (0, 0, 0), tin, 40, root); inkhull(b, ink, .01)
    P(torus('bowlrim', (0, 0, .162), .24, .012, toon_mat('tinrim', LIN((200, 214, 236)), .5), seg=48), root)
    stew_m, fac = cel2('stew', LIN((180, 92, 36)), LIN((150, 40, 230)), .45); st = emit_strength(stew_m)
    stew = lathe('stew', [(0, .145), (.12, .142), (.2, .135), (.215, .125), (.21, .09), (0, .09)], (0, 0, 0), stew_m, 40, root)
    bits = empty('stewbits', (0, 0, 0), root); rr = random.Random(3)
    for k, c_ in enumerate(((255, 130, 30), (250, 230, 170), (90, 200, 60), (120, 60, 30))):
        mm = toon_mat('chunk%d' % k, LIN(c_), .45)
        for j in range(4):
            a, r_ = rr.uniform(0, TAU), rr.uniform(.03, .16)
            o = (ball('pea', (math.cos(a) * r_, math.sin(a) * r_, .148), .018, mm) if k == 2 else box('chunk', (math.cos(a) * r_, math.sin(a) * r_, .15), (.04, .04, .03), mm))
            o.rotation_euler = (rr.uniform(-.4, .4), rr.uniform(-.4, .4), rr.uniform(0, 3)); o.parent = bits; inkhull(o, ink, .004)
    return root, stew, fac, st, bits
def set_dinner(sh, rnd, cam, nfr, ink):
    _set_dinner(sh, rnd, cam, nfr, ink); place_props(sh)
def _set_dinner(sh, rnd, cam, nfr, ink):
    """The prison mess: pale green painted brick over a dark green dado, a serving hatch glowing warm with a pot and steam, a chalk
    menu (only stew), barred high windows, hanging lamps, long tables and benches behind, and a heavy wooden table in front of the
    cast (top z = 0.95, front edge y = -0.6) with a tin bowl of stew, a spoon, bread, a cup and a small skull bottle."""
    LIVE['nfr'] = nfr
    plane('floor', (0, 0, 0), 40, 40, checker_mat('messfloor', LIN((150, 170, 160)), LIN((100, 120, 116)), 1.6, .4))
    box('wall', (0, 3.4, 4), (16, .2, 8), brick_mat('messwall', LIN((176, 206, 178)), 1.0, .4, .45)).visible_shadow = False
    box('dado', (0, 3.27, .65), (16, .06, 1.3), toon_mat('dado', LIN((40, 110, 90)), .38)).visible_shadow = False
    box('dadoline', (0, 3.23, 1.32), (16, .05, .06), toon_mat('dadoline', LIN((255, 200, 50)), .5))
    wood, wood2 = floor_mat('plank', LIN((214, 140, 72)), LIN((196, 124, 62)), LIN((110, 60, 28)), 2.4, 3.0, .5, .4), toon_mat('woodleg', LIN((150, 88, 44)), .34)
    iron = toon_mat('miron', LIN((50, 54, 66)), .2)
    hx = 1.45                                                  # serving hatch
    box('hatch', (hx, 3.28, 1.75), (1.3, .04, .9), emit_mat('hatchglow', LIN((255, 150, 60)), 1.2)).visible_shadow = False
    inkhull(box('hatchframe_t', (hx, 3.22, 2.24), (1.45, .1, .1), iron), ink, .01); inkhull(box('hatchledge', (hx, 3.05, 1.3), (1.5, .4, .07), toon_mat('ledge', LIN((200, 210, 220)), .45)), ink, .012)
    box('shutter', (hx, 3.2, 2.36), (1.4, .12, .16), stripe_mat('shutter', LIN((200, 60, 50)), LIN((240, 220, 200)), 9.0, 0))
    pot = lathe('bigpot', [(0, 0), (.3, 0), (.32, .4), (.34, .42), (.3, .42), (0, .4)], (hx + .2, 3.35, 1.34), toon_mat('bigpot', LIN((120, 130, 150)), .35), 32); inkhull(pot, ink, .015)
    puffs(rnd, cam, 4, ((hx - .2, hx + .5), (3.1, 3.2), (1.9, 2.4)), (.12, .2), (1, 1, 1), .6, .5, nfr, None)
    bd = box('menu', (-1.35, 3.25, 2.3), (1.1, .04, .8), toon_mat('chalkboard', LIN((30, 70, 50)), .3)); inkhull(box('menuframe', (-1.35, 3.27, 2.3), (1.22, .03, .92), wood2), ink, .01)
    chalk = emit_mat('chalk', LIN((240, 244, 236)), 1.0)
    for k, w in enumerate(('MENU', 'STEW', 'STEW', 'MORE STEW')): text3d('menutext', w, (-1.35, 3.2, 2.56 - k * .17), .13 if k else .15, chalk)
    for wx in (-.1, 2.7):                                      # barred high windows
        box('messwin', (wx, 3.28, 3.5), (.8, .03, .55), emit_mat('daysky', LIN((150, 210, 255)), 1.4)).visible_shadow = False
        for k in range(4): inkhull(cyl('mbar', (wx - .27 + k * .18, 3.24, 3.5), .022, .58, iron, 8), ink, .01)
    lampm = emit_mat('lampbulb', LIN((255, 230, 160)), 3.0)
    for lx, ly in ((-1.2, 1.2), (1.2, 1.5), (0, 2.6)):         # hanging lamps
        cyl('cord', (lx, ly, 4.4), .01, 1.6, iron, 6); sh_ = cyl('shade', (lx, ly, 3.55), .32, .3, toon_mat('shade', LIN((40, 120, 100)), .35), 24, r2=.08); inkhull(sh_, ink, .012)
        ball('lampbulb', (lx, ly, 3.4), .08, lampm); lamp('messlamp', 'POINT', (lx, ly, 3.3), 160, LIN((255, 220, 160)), .3); light_pool(lx, ly, 1.1, LIN((255, 220, 160)), .35)
    tray = toon_mat('tray', LIN((170, 186, 206)), .45)
    for ty, tz in ((1.55, 0), (2.55, 0)):                      # long tables and benches behind the cast
        inkhull(box('btable', (0, ty, .78), (5.6, .8, .08), wood), ink, .015)
        for lx in (-2.5, -.8, .8, 2.5): box('btleg', (lx, ty, .38), (.1, .6, .76), wood2)
        for by in (ty - .62, ty + .62): inkhull(box('bench', (0, by, .45), (5.6, .32, .07), wood), ink, .012); [box('bleg', (lx, by, .21), (.08, .25, .42), wood2) for lx in (-2.4, 0, 2.4)]
        for k in range(5):
            x = -2.2 + k * 1.1 + rnd.uniform(-.2, .2); inkhull(box('btray', (x, ty + rnd.uniform(-.15, .15), .835), (.42, .3, .03), tray), ink, .006)
            ball('blob', (x - .07, ty, .86), .06, toon_mat('blob', LIN((180, 92, 36)), .4)).scale.z = .5
    # the table in front of the cast: everything on it rides on one empty so it can rattle
    tbl = empty('table', (0, 0, 0)); ty0, ty1 = -.6, -.04; tyc = (ty0 + ty1) / 2
    inkhull(P(box('tabletop', (0, tyc, .9), (3.4, ty1 - ty0, .1), wood), tbl), ink, .02)
    inkhull(P(box('apron', (0, ty0 + .05, .78), (3.2, .06, .16), wood2), tbl), ink, .012)
    woodv = floor_mat('plankv', LIN((200, 126, 62)), LIN((184, 112, 54)), LIN((100, 54, 24)), 2.4, 3.0, .32, .36, wall=True)
    fp = P(box('frontpanel', (0, ty0 + .1, .45), (3.2, .1, .74), woodv), tbl); inkhull(fp, ink, .015)
    for sx_ in (-.75, .75):                                   # iron straps and bolts: a heavy bolted-down prison table
        P(box('strap', (sx_, ty0 + .045, .45), (.1, .02, .74), iron), tbl)
        for bz in (.2, .45, .7): P(ball('bolt', (sx_, ty0 + .03, bz), .022, toon_mat('boltm', LIN((170, 176, 190)), .45)), tbl)
    for lx in (-1.55, 1.55):
        for ly in (ty0 + .07, ty1 - .07): inkhull(P(box('tleg', (lx, ly, .42), (.14, .14, .84), wood2), tbl), ink, .012)
    bx, by = float(sh.get('bowl_x', .3)), -.3
    bowl, stew, fac, st, bits = make_bowl((bx, by, .95), ink); bowl.parent = tbl; bowl.scale = (1.3, 1.3, 1.3)
    sp = empty('spoon', (bx + .38, by - .05, .955), tbl); sp.rotation_euler = (0, 0, math.radians(-30)); steel = toon_mat('spoon', LIN((210, 220, 236)), .5)
    inkhull(P(box('spoonhandle', (.12, 0, .008), (.24, .03, .012), steel), sp), ink, .005); sb = P(ball('spoonbowl', (-.04, 0, .016), .045, steel), sp); sb.scale = (1.4, 1, .35); inkhull(sb, ink, .005)
    bread = ball('bread', (-1.0, -.32, .99), .1, toon_mat('bread', LIN((230, 160, 70)), .45)); bread.scale = (1.4, .9, .55); bread.parent = tbl; inkhull(bread, ink, .01)
    cup = lathe('cup', [(0, 0), (.06, 0), (.065, .14), (.055, .14), (.05, .01), (0, .01)], (-.7, -.22, .95), tray, 20, tbl); inkhull(cup, ink, .006)
    bpos = (float(sh.get('bottle_x', -.42)), -.32, .95); bpiv = empty('bottlepivot', bpos, tbl); bot = make_bottle(bpiv, (0, 0, 0), 1.25, ink)
    puffs(rnd, cam, 3, ((bx - .12, bx + .12), (by - .05, by + .05), (1.2, 1.4)), (.05, .09), (1, 1, 1), .55, .45, nfr, None)
    tp = opt(sh, 'pour')
    if tp is not None:                                         # the bottle rises over the bowl, tips, purple pours, the stew turns, bubbles and glows
        f0 = fr(tp); fa = max(1, f0 - 10); tilt = math.radians(118); hx_, hz_ = bx - .33, 1.42
        K(bpiv, 'location', [(1, bpos), (fa, bpos), (f0, (hx_, by, hz_))]); K(bpiv, 'rotation_euler', [(1, (0, 0, 0)), (fa, (0, 0, 0)), (f0, (0, tilt, 0))])
        mouth = Vector((hx_, by, hz_)) + Vector((math.sin(tilt), 0, math.cos(tilt))) * .3 * 1.25
        pm = emit_mat('poison', LIN((190, 70, 255)), 2.2)
        stream = tube_curve('pourstream', [tuple(mouth), (mouth.x + .02, by, mouth.z - .05), (bx, by, 1.2), (bx, by, 1.14)], .028, pm, ink); stream.visible_shadow = False
        cu = stream.data; K(cu, 'bevel_factor_end', [(1, 0), (f0, 0), (f0 + 5, 1)]); K(cu, 'bevel_factor_start', [(1, 0), (f0 + 40, 0), (f0 + 48, 1)])
        ksock(fac, [(1, 0), (f0 + 3, 0), (f0 + 16, 1)]); ksock(st, [(1, .45), (f0 + 3, .45), (f0 + 16, 1.6), (f0 + 22, 1.0)] + [(f, 1.0 + .6 * abs(math.sin((f - f0) * .25))) for f in range(f0 + 24, nfr + 2, 4)])
        bubbles_burst((bx, by, 1.14), (.2, .15), 14, emit_mat('pbub', LIN((210, 120, 255)), 1.8), f0 + 8, nfr, rnd, (.04, .14), (.02, .045))
        gl = lamp('poisonglow', 'POINT', (bx, by - .1, 1.35), 0, LIN((190, 80, 255)), .2); K(gl.data, 'energy', [(1, 0), (f0 + 4, 0), (f0 + 16, 90)])
        puffs(rnd, cam, 4, ((bx - .2, bx + .2), (by - .1, by + .05), (1.2, 1.5)), (.07, .12), LIN((170, 80, 255)), .9, .5, nfr, ink, grow=tp + .7)
        for k in range(5):                                     # splash drops
            d_ = ball('splash', (bx, by, 1.1), .022, pm); a = k / 5 * math.pi
            K(d_, 'scale', [(1, 0), (f0 + 4, 0), (f0 + 5, 1), (f0 + 13, 1), (f0 + 14, 0)]); K(d_, 'location', [(f0 + 4, (bx, by, 1.1)), (f0 + 9, (bx + .2 * math.cos(a), by - .05, 1.28)), (f0 + 13, (bx + .3 * math.cos(a), by - .08, 1.12))])
    tr = opt(sh, 'rumble')
    if tr is not None:                                         # the table rattles, things on it hop
        f0 = fr(tr); f1 = f0 + int(1.3 * FPS); rr = random.Random(11); lk, rk = [(1, (0, 0, 0)), (f0 - 1, (0, 0, 0))], [(1, (0, 0, 0)), (f0 - 1, (0, 0, 0))]
        for f in range(f0, f1, 2): a = 1 - .5 * (f - f0) / (f1 - f0); lk.append((f, (rr.uniform(-.025, .025) * a, rr.uniform(-.01, .01) * a, rr.uniform(0, .02) * a))); rk.append((f, (rr.uniform(-.012, .012) * a, rr.uniform(-.015, .015) * a, rr.uniform(-.01, .01) * a)))
        lk.append((f1, (0, 0, 0))); rk.append((f1, (0, 0, 0))); K(tbl, 'location', lk); K(tbl, 'rotation_euler', rk)
        for o, base in ((bowl, Vector(bowl.location)), (sp, Vector(sp.location)), (bpiv, Vector(bpiv.location))):
            if tp is not None and o is bpiv: continue
            hk = [(1, tuple(base)), (f0 - 1, tuple(base))] + [(f, tuple(base + Vector((0, 0, .035 if (f // 3) % 2 else 0)))) for f in range(f0 + 1, f1, 3)] + [(f1, tuple(base))]; K(o, 'location', hk)
        K(bits, 'location', [(1, (0, 0, 0)), (f0 - 1, (0, 0, 0))] + [(f, (0, 0, .02 if (f // 2) % 2 else 0)) for f in range(f0, f1, 2)] + [(f1, (0, 0, 0))])
        for s_ in (-1, 1): shake_lines(s_ * .82, -.72, .5, s_, f0, f1, ink); shake_lines(bx + s_ * .42, by - .1, 1.12, s_, f0, f1, ink)
    motes(rnd, (1.0, .9, .7), 3, 30, ((-2.5, 2.5), (.5, 3), (.5, 3.5)), (.3, .8), nfr)


# ======================= 5. home: a bright everyday kitchen =======================
def set_home(sh, rnd, cam, nfr, ink):
    _set_home(sh, rnd, cam, nfr, ink); place_props(sh)
def _set_home(sh, rnd, cam, nfr, ink):
    """Real life: butter-yellow striped wallpaper, a white tiled splash-back, a wood floor, mint cabinets with a wood counter, a sink
    under a window with gingham curtains, a cream stove with a red pot (x = -0.6), a fridge, a wall clock, a calendar, a fruit bowl,
    a sky-blue door with a brass lever (door centre x = -1.6), and a potted flower on a stool (x = 1.2)."""
    LIVE['nfr'] = nfr; W = 2.4
    for o in bpy.data.objects:                               # the day sun is too strong indoors
        if o.type == 'LIGHT' and o.name.startswith(('key', 'fill')): o.data.energy *= .7
    for x_, y_ in ((-1.4, .2), (1.6, .2), (-1.4, 1.6), (1.6, 1.6)):
        cyl('downlight', (x_, y_, 3.29), .1, .02, emit_mat('downlight', LIN((255, 246, 220)), 2.5), 20).visible_shadow = False
    plane('floor', (0, 0, 0), 30, 30, floor_mat('woodfloor', LIN((214, 172, 126)), LIN((200, 158, 114)), LIN((150, 106, 70)), 1.1, 3.0, .45, .2))
    wp = bpy.data.materials.new('wallpaper2'); nt = nodes(wp); tc = N(nt, 'ShaderNodeTexCoord'); xyz = N(nt, 'ShaderNodeSeparateXYZ'); L(nt, tc.outputs['Object'], xyz.inputs[0])
    s_ = mth(nt, 'GREATER_THAN', mth(nt, 'FRACT', mth(nt, 'MULTIPLY', xyz.outputs['X'], 3.0)), .5); c_ = mixrgb(nt, s_, LIN((214, 238, 252)), LIN((190, 224, 248)))
    t_ = N(nt, 'ShaderNodeBsdfToon'); L(nt, c_, t_.inputs['Color']); finish(nt, addsh(nt, t_.outputs[0], emission(nt, c_, .3)))
    box('wall', (0, W + .1, 3), (14, .2, 6), wp).visible_shadow = False
    box('ceiling', (0, 0, 3.35), (14, 8, .1), toon_mat('ceiling', LIN((226, 216, 204)), .32)).visible_shadow = False
    inkhull(box('cornice', (0, W - .04, 3.25), (14, .12, .12), toon_mat('cornice', LIN((255, 255, 255)), .6)), ink, .01)
    box('kskirting', (0, W - .01, .07), (14, .04, .14), toon_mat('kskirting', LIN((255, 255, 255)), .55))
    pend = cyl('pendcord', (.35, .9, 2.9), .008, .9, toon_mat('cord', LIN((40, 40, 50)), .2), 6)
    inkhull(cyl('pendshade', (.35, .9, 2.38), .26, .24, toon_mat('pendshade', LIN((255, 120, 90)), .5), 24, r2=.07), ink, .01); ball('pendbulb', (.35, .9, 2.25), .07, emit_mat('pendbulb', LIN((255, 240, 200)), 3.0))
    box('splash', (.9, W - .01, 1.22), (3.6, .04, .6), grid_mat('splash', LIN((250, 252, 255)), LIN((180, 200, 220)), 4.0, wall=True)).visible_shadow = False
    white, mint, mint2 = toon_mat('kwhite', LIN((252, 250, 244)), .55), toon_mat('mint', LIN((255, 208, 96)), .45), toon_mat('mint2', LIN((246, 184, 64)), .42)
    wtop, brass, black = toon_mat('worktop', LIN((214, 160, 100)), .42), toon_mat('brass', LIN((255, 196, 70)), .5), toon_mat('kblack', LIN((30, 30, 40)), .2)
    # counter with cabinets and a sink
    inkhull(box('cabinets', (1.2, W - .32, .44), (2.9, .6, .88), mint), ink, .015); inkhull(box('worktop', (1.2, W - .32, .91), (3.0, .66, .05), wtop), ink, .012)
    for k in range(5):
        x = -.05 + k * .58; inkhull(box('cabdoor', (x, W - .63, .46), (.5, .02, .7), mint2), ink, .006); ball('knob', (x + .18, W - .66, .66), .025, brass)
    box('sinkhole', (1.0, W - .3, .935), (.7, .42, .01), toon_mat('sinkhole', LIN((150, 170, 190)), .3))
    chrome = toon_mat('kchrome', LIN((206, 216, 232)), .5); tube_curve('tap', [(1.0, W - .08, .93), (1.0, W - .08, 1.2), (1.0, W - .2, 1.28), (1.0, W - .3, 1.18)], .022, chrome, ink)
    # window with gingham curtains, sky and a tree outside
    box('kwinsky', (1.0, W - .005, 1.85), (1.0, .02, .8), emit_mat('kwinsky', LIN((120, 200, 255)), 1.3)).visible_shadow = False
    ball('kcloud', (.8, W - .01, 2.0), .14, emit_mat('kcloud', (1, 1, 1), 1.4)).scale = (2.0, .1, 1.0); [cyl('ktree', (1.3 + dx2, W - .012, 1.6 + dz2), rr2, .005, emit_mat('ktree', LIN((80, 200, 90)), 1.0), 24, (math.pi / 2, 0, 0)) for dx2, dz2, rr2 in ((0, 0, .16), (.14, -.04, .13), (-.12, -.05, .12), (.04, .12, .12))]
    inkhull(box('kwinframe', (1.0, W - .02, 1.85), (1.12, .03, .92), white), ink, .01); box('kmull', (1.0, W - .04, 1.85), (.04, .02, .8), white); box('kmull2', (1.0, W - .04, 1.85), (1.0, .02, .04), white)
    ging = checker_mat('gingham', LIN((240, 60, 60)), LIN((255, 240, 240)), 14.0, .5)
    for s2 in (-1, 1): o = box('curtain', (1.0 + s2 * .55, W - .08, 1.9), (.24, .06, .95), ging); inkhull(o, ink, .008)
    inkhull(box('valance', (1.0, W - .08, 2.38), (1.4, .07, .14), ging), ink, .008)
    # stove with the pot
    sx = -.62; inkhull(box('stove', (sx, W - .32, .45), (.7, .6, .9), white), ink, .015); box('cooktop', (sx, W - .32, .905), (.7, .6, .02), black)
    inkhull(box('backguard', (sx, W - .05, 1.05), (.7, .08, .26), white), ink, .01)
    box('ovenwin', (sx, W - .625, .45), (.46, .02, .3), emit_mat('ovenwin', LIN((255, 140, 50)), .9)); box('ovenbar', (sx, W - .66, .7), (.5, .03, .03), chrome)
    for k in range(4): cyl('stoveknob', (sx - .24 + k * .16, W - .64, .82), .03, .04, black, 12, (math.pi / 2, 0, 0))
    for (bx_, by_) in ((-.15, -.13), (.15, -.13), (-.15, .13), (.15, .13)): torus('burner', (sx + bx_, W - .32 + by_, .918), .09, .012, toon_mat('burner', LIN((80, 80, 90)), .3), seg=24)
    potp = (sx - .15, W - .45, .92); potroot = empty('potroot', potp); red = toon_mat('potred', LIN((230, 50, 50)), .5)
    inkhull(lathe('pot', [(0, 0), (.17, 0), (.18, .02), (.18, .24), (.19, .25), (.17, .25), (.16, .03), (0, .03)], (0, 0, 0), red, 32, potroot), ink, .012)
    for s2 in (-1, 1): inkhull(P(box('pothandle', (s2 * .22, 0, .2), (.08, .05, .03), black), potroot), ink, .005)
    lid = empty('potlid', (0, 0, .25), potroot); inkhull(lathe('lid', [(0, .06), (.04, .06), (.05, .045), (.19, .01), (.19, 0), (0, 0)], (0, 0, 0), red, 32, lid), ink, .01)
    P(ball('lidknob', (0, 0, .075), .03, black), lid)
    puffs(rnd, cam, 3, ((potp[0] - .1, potp[0] + .1), (potp[1], potp[1] + .05), (1.4, 1.6)), (.06, .1), (1, 1, 1), .55, .4, nfr, None)
    # fridge, clock, calendar, fruit bowl, shelf
    inkhull(box('fridge', (3.05, W - .35, 1.0), (.8, .7, 2.0), toon_mat('fridge', LIN((236, 246, 255)), .5)), ink, .02); box('fridgeline', (3.05, W - .71, 1.3), (.8, .02, .02), chrome)
    for k, c2 in enumerate(((255, 80, 80), (80, 160, 255), (255, 210, 40))): ball('magnet', (2.85 + k * .15, W - .72, 1.6 - k * .12), .03, toon_mat('mag%d' % k, LIN(c2), .6))
    ckx, ckz = 2.1, 2.62; ck = cyl('kclock', (ckx, W - .02, ckz), .17, .05, white, 32, (math.pi / 2, 0, 0)); inkhull(ck, ink, .012); torus('kclockrim', (ckx, W - .05, ckz), .17, .02, toon_mat('kclockrim', LIN((255, 120, 60)), .5), (math.pi / 2, 0, 0))
    for a, l2 in ((30, .12), (130, .085)): o = box('kclockhand', (ckx + math.sin(math.radians(a)) * l2 / 2, W - .06, ckz + math.cos(math.radians(a)) * l2 / 2), (.015, .01, l2), black); o.rotation_euler = (0, math.radians(a), 0)
    box('calendar', (-.62, W - .01, 1.75), (.36, .02, .44), white); box('calhead', (-.62, W - .02, 1.92), (.36, .02, .1), toon_mat('calhead', LIN((230, 50, 50)), .5))
    for r2 in range(3):
        for c2 in range(4): box('calday', (-.74 + c2 * .08, W - .025, 1.8 - r2 * .09), (.05, .01, .05), toon_mat('calday', LIN((200, 200, 210)), .4))
    fb = lathe('fruitbowl', [(0, 0), (.08, 0), (.17, .08), (.16, .085), (0, .02)], (2.1, W - .35, .935), toon_mat('fbowl', LIN((80, 160, 255)), .5), 24); inkhull(fb, ink, .008)
    for k, c2 in enumerate(((240, 40, 40), (255, 200, 30), (90, 200, 60), (255, 140, 20))): o = ball('kfruit', (2.02 + (k % 2) * .14, W - .35 + (k // 2) * .06 - .03, 1.04 + (k // 2) * .04), .06, toon_mat('kf%d' % k, LIN(c2), .5)); inkhull(o, ink, .005)
    for k in range(2):                                         # upper cabinets right of the window
        x = 1.85 + k * .5; inkhull(box('upcab', (x, W - .17, 2.05), (.48, .34, .7), mint), ink, .012); inkhull(box('upcabdoor', (x, W - .345, 2.05), (.4, .02, .6), mint2), ink, .005); ball('upknob', (x + (.14 if k else -.14), W - .37, 1.82), .025, brass)
    inkhull(box('kshelf', (-.62, W - .1, 2.2), (.75, .2, .04), wtop), ink, .008)
    for k, c2 in enumerate(((255, 160, 80), (200, 120, 255), (120, 200, 120))): inkhull(lathe('jar', [(0, 0), (.06, 0), (.06, .16), (.04, .18), (0, .18)], (-.85 + k * .22, W - .1, 2.22), toon_mat('jar%d' % k, LIN(c2), .5), 16), ink, .006)
    for k, c2 in enumerate(((80, 160, 255), (255, 110, 110))): o = cyl('plate', (-.5 + k * .1, W - .14, 2.35), .11, .02, toon_mat('plate%d' % k, LIN(c2), .5), 24, (math.radians(80), 0, 0)); inkhull(o, ink, .004)
    inkhull(box('hood', (-.62, W - .2, 1.72), (.66, .36, .22), white), ink, .01)
    inkhull(box('sign', (-1.6, W - .01, 2.6), (.62, .03, .24), toon_mat('signbg', LIN((255, 250, 236)), .6)), ink, .01)
    text3d('signtext', 'HOME', (-1.6, W - .035, 2.6), .15, toon_mat('signtxt', LIN((220, 60, 70)), .6))
    # the door (centre x = -1.6) with a brass lever that can melt
    dx = -1.6; inkhull(box('doorframe', (dx, W - .02, 1.08), (1.04, .06, 2.2), white), ink, .012)
    door = box('door', (dx, W - .07, 1.04), (.88, .06, 2.06), toon_mat('door', LIN((214, 128, 66)), .42)); inkhull(door, ink, .012)
    for (px, pz, ph) in ((-.2, 1.5, .7), (.2, 1.5, .7), (-.2, .5, .7), (.2, .5, .7)): inkhull(box('doorpanel', (dx + px, W - .105, pz), (.3, .02, ph), toon_mat('doorpanel', LIN((234, 156, 90)), .48)), ink, .005)
    hp = (dx + .3, W - .13, 1.0); inkhull(cyl('rose', hp, .065, .025, brass, 20, (math.pi / 2, 0, 0)), ink, .006); inkhull(box('keyplate', (hp[0], hp[1] + .005, hp[2] - .15), (.06, .015, .12), brass), ink, .004)
    hm, hfac = cel2('lever', LIN((255, 196, 70)), LIN((170, 60, 255)), .5); hst = emit_strength(hm)
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(.22, .045, .045), verts=bm.verts); bmesh.ops.translate(bm, vec=(-.11, -.04, 0), verts=bm.verts)
    bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if abs(e.verts[0].co.x - e.verts[1].co.x) > .1], cuts=10, use_grid_fill=True)
    lever = _mesh_obj('lever', bm, hp, hm); inkhull(lever, ink, .006)
    # wilting flower on a stool at x = 1.2
    fx, fy = float(sh.get('flower_x', 1.2)), .3
    stool = toon_mat('stool', LIN((200, 130, 70)), .4)
    inkhull(cyl('stoolseat', (fx, fy, .56), .22, .06, stool, 24, sm=True), ink, .01)
    for a in (45, 135, 225, 315): o = cyl('stoolleg', (fx + math.cos(math.radians(a)) * .13, fy + math.sin(math.radians(a)) * .13, .27), .025, .56, stool, 8); o.rotation_euler = (-math.sin(math.radians(a)) * .12, math.cos(math.radians(a)) * .12, 0)
    inkhull(lathe('flowerpot', [(0, 0), (.09, 0), (.12, .17), (.135, .18), (.135, .22), (.12, .22), (.11, .2), (0, .2)], (fx, fy, .59), toon_mat('terracotta', LIN((220, 100, 50)), .45), 24), ink, .01)
    cyl('soil', (fx, fy, .79), .11, .01, toon_mat('soil', LIN((90, 50, 30)), .3), 20)
    stemm, sfac = cel2('fstem', LIN((60, 180, 60)), LIN((90, 50, 90)), .4); petm, pfac = cel2('petal', LIN((255, 80, 150)), LIN((110, 20, 160)), .55); cen_m, cfac = cel2('fcentre', LIN((255, 210, 40)), LIN((60, 20, 70)), .5)
    tube_curve('stemlow', [(fx, fy, .79), (fx, fy, .9), (fx + .01, fy, 1.0)], .016, stemm, ink)
    piv = empty('flowerpivot', (fx + .01, fy, 1.0))
    tube_curve('stemhigh', [(0, 0, 0), (0, 0, .12), (-.01, 0, .26)], .016, stemm, ink).parent = piv
    head = empty('flowerhead', (-.01, 0, .3), piv); head.rotation_euler = (math.radians(-15), 0, 0)
    c = ball('fcentre', (0, -.02, 0), .055, cen_m); c.scale = (1, .55, 1); c.parent = head; inkhull(c, ink, .006)
    petals = []
    for k in range(9):
        a = k / 9 * TAU; p = ball('petal', (math.cos(a) * .095, 0, math.sin(a) * .095), .055, petm); p.scale = (1.0, .3, .62); p.rotation_euler = (0, -a, 0); p.parent = head; inkhull(p, ink, .005); petals.append(p)
    leaves = []
    for s2, z_ in ((-1, .88), (1, .97)):
        lp = [(.16 * u, .05 * math.sin(math.pi * u)) for u in [i / 8 for i in range(9)]] + [(.16 * u, -.05 * math.sin(math.pi * u)) for u in [i / 8 for i in range(7, 0, -1)]]
        lv = empty('leafpiv', (fx, fy, z_)); lv.rotation_euler = (0, math.radians(-30 if s2 > 0 else 210), 0); leaves.append((lv, s2))
        o = prism('fleaf', lp, .01, (0, 0, 0), stemm, parent=lv); inkhull(o, ink, .006)
    # options
    tw = opt(sh, 'wilt')
    if tw is not None:
        f0 = fr(tw); f1 = f0 + 30
        for s in (sfac, pfac, cfac): ksock(s, [(1, 0), (f0, 0), (f0 + 18, 1)])
        K(piv, 'rotation_euler', [(1, (0, 0, 0)), (f0 + 4, (0, 0, 0)), (f1, (math.radians(15), math.radians(78), 0)), (f1 + 5, (math.radians(12), math.radians(70), 0))])
        K(head, 'rotation_euler', [(1, (math.radians(-15), 0, 0)), (f0 + 4, (math.radians(-15), 0, 0)), (f1, (math.radians(-10), math.radians(55), 0))])
        for lv, s2 in leaves: r0 = tuple(lv.rotation_euler); K(lv, 'rotation_euler', [(1, r0), (f0 + 4, r0), (f1, (0, r0[1] + math.radians(50 * s2), 0))])
        for k, p in enumerate(petals[:3]):                     # three petals drop off
            K(p, 'location', [(1, tuple(p.location)), (f1 + k * 4, tuple(p.location)), (f1 + k * 4 + 14, (p.location.x + .1, p.location.y - .2, p.location.z - .9))])
        puffs(rnd, cam, 3, ((fx - .2, fx + .2), (fy - .2, fy), (1.1, 1.35)), (.06, .1), LIN((150, 70, 220)), .8, .4, nfr, ink, grow=tw + .3)
    th = opt(sh, 'handle')
    if th is not None:
        f0 = fr(th); bk = lever.shape_key_add(name='Basis', from_mix=False); mk = lever.shape_key_add(name='melt', from_mix=False)
        for i, v in enumerate(lever.data.vertices):
            u = min(1, -v.co.x / .22); mk.data[i].co = (v.co.x * .8, v.co.y * 1.15, v.co.z * (1 + 1.2 * u) - .26 * u ** 1.5)
        K(mk, 'value', [(1, 0), (f0, 0), (f0 + 26, 1)]); ksock(hfac, [(1, 0), (f0, 0), (f0 + 12, 1)]); ksock(hst, [(1, .5), (f0, .5), (f0 + 12, 1.8), (f0 + 30, 1.1)])
        goo = emit_mat('goo', LIN((170, 60, 255)), 1.5)
        for k in range(3):                                     # goo drips run down the door
            x0 = hp[0] - .05 - k * .045; d_ = ball('drip', (x0, hp[1] - .01, hp[2] - .06), .022, goo); d_.visible_shadow = False; fs = f0 + 10 + k * 6
            K(d_, 'scale', [(1, 0), (fs - 1, 0), (fs, (1, 1, 1)), (fs + 30, (.8, 1, 2.2))]); K(d_, 'location', [(1, tuple(d_.location)), (fs, tuple(d_.location)), (fs + 40, (x0, hp[1] - .01, hp[2] - .45 - k * .1))])
        gl = lamp('handleglow', 'POINT', (hp[0] - .08, hp[1] - .25, hp[2]), 0, LIN((180, 80, 255)), .1); K(gl.data, 'energy', [(1, 0), (f0, 0), (f0 + 12, 25)])
        puffs(rnd, cam, 2, ((hp[0] - .15, hp[0]), (hp[1] - .2, hp[1] - .1), (hp[2] + .05, hp[2] + .2)), (.05, .08), LIN((150, 70, 220)), .8, .35, nfr, ink, grow=th + .4)
    tpot = opt(sh, 'pot')
    if tpot is not None:
        f0 = fr(tpot); r0 = (0, 0, .25)
        K(lid, 'location', [(1, r0), (f0, r0), (f0 + 4, (.05, -.05, .55)), (f0 + 10, (.1, -.08, .42)), (f0 + 14, (.14, -.1, .5))])
        K(lid, 'rotation_euler', [(1, (0, 0, 0)), (f0, (0, 0, 0)), (f0 + 6, (math.radians(-25), math.radians(30), 0)), (f0 + 14, (math.radians(-15), math.radians(40), 0))])
        K(potroot, 'scale', [(1, 1), (f0, 1), (f0 + 2, (1.12, 1.12, .86)), (f0 + 5, (.95, .95, 1.1)), (f0 + 8, 1)])
        pm = emit_mat('potbub', LIN((180, 70, 255)), 1.8); pm2 = toon_mat('potbub2', LIN((130, 40, 220)), .8)
        for k in range(22):                                    # a fountain of purple bubbles
            a = rnd.uniform(0, TAU); r_ = rnd.uniform(.02, .12); b = ball('erupt', (potp[0], potp[1], potp[2] + .25), rnd.uniform(.035, .075), pm if k % 2 else pm2); b.visible_shadow = False
            if k % 2: inkhull(b, ink, .004)
            fs = f0 + 2 + k; per = rnd.randint(16, 26); keys_s, keys_l = [(1, 0), (fs - 1, 0)], [(1, tuple(b.location))]
            while fs < nfr + per:
                top = (potp[0] + math.cos(a) * r_ * 4, potp[1] + math.sin(a) * r_ - .15, potp[2] + .7 + rnd.uniform(0, .9))
                keys_s += [(fs, .3), (fs + per * .3, 1.1), (fs + per * .9, .9), (fs + per * .95, 0)]; keys_l += [(fs, (potp[0] + math.cos(a) * r_, potp[1] + math.sin(a) * r_, potp[2] + .25)), (fs + per * .95, top)]; fs += per
            K(b, 'scale', keys_s); K(b, 'location', keys_l)
        for k in range(4):                                     # overflow running down the pot
            a = math.radians(-120 + k * 25); o = ball('overflow', (potp[0] + math.cos(a) * .18, potp[1] + math.sin(a) * .18, potp[2] + .24), .035, pm); o.visible_shadow = False
            K(o, 'scale', [(1, 0), (f0 + 6 + k * 3, 0), (f0 + 8 + k * 3, (1, 1, 1)), (f0 + 34 + k * 3, (.9, .9, 2.4))]); K(o, 'location', [(1, tuple(o.location)), (f0 + 8 + k * 3, tuple(o.location)), (f0 + 34 + k * 3, (o.location.x, o.location.y, potp[2] + .1))])
        gl = lamp('potglow', 'POINT', (potp[0], potp[1] - .2, potp[2] + .6), 0, LIN((180, 80, 255)), .2); K(gl.data, 'energy', [(1, 0), (f0, 0), (f0 + 6, 160), (nfr + 1, 110)])
        wg = wall_glow(potp[0], W - .02, potp[2] + .7, 1.0, LIN((190, 90, 255)), .8); appear(wg, f0 + 2, 1.0)
        puffs(rnd, cam, 4, ((potp[0] - .25, potp[0] + .25), (potp[1] - .2, potp[1]), (potp[2] + .5, potp[2] + .9)), (.08, .14), LIN((160, 70, 240)), .8, .6, nfr, ink, grow=tpot + .2)
    lk = lamp('kitchensun', 'AREA', (1.0, W - .6, 2.0), 80, LIN((255, 240, 210))); lk.data.size = 1.0; lk.rotation_euler = (math.radians(-80), 0, 0)
    light_pool(1.0, 1.2, 1.4, LIN((255, 240, 190)), .35)
    motes(rnd, (1, .95, .8), 2.5, 24, ((-1.5, 2.5), (.5, 2.2), (.6, 2.6)), (.3, .7), nfr)


# ======================= props: callable(parent_or_None, location, scale) -> root object =======================
def prop_heart(parent, loc, s=1.0):
    """A red cartoon heart with a glint that beats (lub-dub) for the whole shot."""
    ink = _ink(); root = empty('heart', loc, parent); inner = empty('heartbeat', (0, 0, 0), root); inner.scale = (s, s, s)
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=1)
    for v in bm.verts:
        x, y, z = v.co; rho = math.hypot(x, z); phi = math.atan2(z, x); sp = math.sin(phi)
        r = (2 - 2 * sp + sp * math.sqrt(abs(math.cos(phi))) / (sp + 1.4)) / 4 * .22
        v.co = (rho * r * math.cos(phi), y * .1 * (.4 + .6 * rho), rho * r * math.sin(phi) + .1)
    o = _mesh_obj('heartbody', bm, (0, 0, 0), toon_mat('heart', LIN((236, 30, 60)), .55), smooth=True); o.parent = inner; inkhull(o, ink, .012)
    g = ball('heartglint', (-.07, -.088, .115), .03, emit_mat('hglint', (1, 1, 1), 1.4)); g.scale = (1, .3, .6); g.rotation_euler = (0, math.radians(35), 0); g.parent = inner
    nf = bpy.context.scene.frame_end or 200; per = int(.8 * FPS); keys = []
    for f in range(1, nf + per, per): keys += [(f, s), (f + 2, s * 1.16), (f + 5, s), (f + 7, s * 1.08), (f + 11, s)]
    K(inner, 'scale', keys); return root
def prop_strawhat(parent, loc, s=1.0):
    """A straw hat with a red band: a round crown and a wide brim with woven rings."""
    ink = _ink(); root = empty('strawhat', loc, parent); root.scale = (s, s, s)
    m = bpy.data.materials.new('straw'); nt = nodes(m); tc = N(nt, 'ShaderNodeTexCoord'); vm = N(nt, 'ShaderNodeVectorMath'); vm.operation = 'LENGTH'; L(nt, tc.outputs['Object'], vm.inputs[0])
    ring = mth(nt, 'GREATER_THAN', mth(nt, 'FRACT', mth(nt, 'MULTIPLY', vm.outputs['Value'], 34)), .8); c = mixrgb(nt, ring, LIN((250, 210, 100)), LIN((200, 150, 60)))
    t = N(nt, 'ShaderNodeBsdfToon'); t.inputs['Size'].default_value = .62; L(nt, c, t.inputs['Color']); finish(nt, addsh(nt, t.outputs[0], emission(nt, c, .5)))
    hat = lathe('hat', [(0, .2), (.1, .198), (.16, .185), (.19, .15), (.2, .06), (.205, .02), (.32, .02), (.42, .035), (.445, .048), (.44, .028), (.42, .014), (.2, .002), (0, .002)], (0, 0, 0), m, 48, root); inkhull(hat, ink, .01)
    band = cyl('hatband', (0, 0, .055), .203, .055, toon_mat('hatband', LIN((220, 30, 30)), .5), 48, sm=True); band.parent = root
    return root
def prop_bottle(parent, loc, s=1.0): return make_bottle(parent, loc, s)
def prop_fruit(parent, loc, s=1.0):
    return make_fruit(parent, loc, s, _ink())[0]


# ======================= registration =======================
def register(E):
    g = globals()
    for k in NEED:
        if k in E: g[k] = E[k]
    E['SKIES']['stage'] = dict(E['SKIES']['dusk'], key=(1.0, .86, 1.0), kdir=(.15, -.4, -.9), ken=1.2, fill=(.55, .4, 1.0))
    E['SKYG']['stage'] = ((0, (.08, .03, .2)), (.4, (.16, .05, .32)), (.8, (.04, .02, .12)))
    E['RIMS']['stage'] = LIN((235, 190, 255))
    E['SETS'].update(clock=(set_clock, 'hall'), fruit=(set_fruit, 'stage'), tub=(set_tub, 'day'), dinner=(set_dinner, 'hall'), home=(set_home, 'day'))
    E['MOOD'].update({
        'clock':  dict(lift=(.95, 1.0, 1.06), gamma=(1.0, 1.0, 1.03), gain=(1.08, 1.0, .96), haze=(.2, .38, .48), haze_k=.2, mist=(6, 30), sat=1.2, contrast=12, vig=.5, bloom=.65),
        'fruit':  dict(lift=(1.0, .94, 1.08), gamma=(1.0, .97, 1.04), gain=(1.06, .98, 1.06), haze=(.2, .08, .35), haze_k=.25, mist=(6, 25), sat=1.25, contrast=14, vig=.6, bloom=.8),
        'tub':    dict(lift=(.98, 1.0, 1.03), gamma=(1.0, 1.0, 1.02), gain=(1.04, 1.03, 1.0), haze=(.75, .92, 1.0), haze_k=.12, mist=(6, 30), sat=1.15, contrast=8, vig=.35, bloom=.5),
        'dinner': dict(lift=(.97, 1.0, 1.0), gamma=(1.0, 1.0, 1.0), gain=(1.1, 1.02, .92), haze=(.35, .45, .4), haze_k=.2, mist=(6, 30), sat=1.18, contrast=12, vig=.5, bloom=.65),
        'home':   dict(lift=(.98, .99, 1.0), gamma=(1.0, 1.0, 1.0), gain=(1.0, 1.0, .97), haze=(.9, .92, .95), haze_k=.05, mist=(6, 30), sat=1.15, contrast=12, vig=.38, bloom=.35),
    })
    E['CAMS'].update({
        'clock_push':  ((.6, -2.7, 2.7), (.45, -1.9, 2.95), (.45, 2.4, 2.95), (.45, 2.4, 3.0), 30),       # the clock fills the frame, the cast's heads at the bottom
        'fruit_push':  ((-.35, -3.7, 1.95), (-.1, -3.0, 1.85), (.15, .3, 1.35), (.15, .3, 1.4), 30),       # the fruit and the pedestal top (fruit at x = 0)
        'fruit_low':   ((.4, -2.6, .7), (.15, -2.1, .8), (0, .3, 1.5), (0, .3, 1.55), 28),
        'tub_push':    ((.4, -3.3, 1.85), (.1, -2.6, 1.72), (0, .1, .92), (0, .1, .95), 30),            # the whole tub, a sunk figure's head mid-frame
        'tub_close':   ((-.3, -2.4, 1.9), (-.1, -1.9, 1.75), (0, .1, .95), (0, .1, 1.0), 32),
        'tub_drain':   ((.85, -2.1, 2.3), (.7, -1.8, 2.2), (.5, .05, .42), (.5, .05, .4), 30),       # down onto the plug end for the drain
        'bowl_push':   ((.55, -1.7, 1.75), (.4, -1.2, 1.6), (.3, -.3, .98), (.3, -.3, 1.0), 32),        # down into the stew
        'pot_push':    ((-.2, -.9, 1.85), (-.4, -.2, 1.65), (-.75, 1.95, 1.1), (-.77, 1.95, 1.12), 32),
        'flower_push': ((.95, -2.0, 1.55), (1.1, -1.4, 1.4), (1.2, .3, 1.05), (1.2, .3, 1.1), 32),
        'handle_push': ((-1.0, -.9, 1.45), (-1.2, -.1, 1.3), (-1.3, 2.25, 1.0), (-1.3, 2.25, .98), 32),
    })
    E.setdefault('PROPS', {}).update(heart=prop_heart, strawhat=prop_strawhat, bottle=prop_bottle, fruit=prop_fruit); PROPS_.update(E['PROPS'])
