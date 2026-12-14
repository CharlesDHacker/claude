"""Creator-style test shot: a FLAT painted character card (tools/crcard.py) with a 3D sword, in their tiled room.
The character is 2D (user: "I said only the sword was 3d"); the sword is a real rod in the scene that crosses in front of the
card, and the fist that grips it is a second small card in front of the sword.
  PYTHONPATH=build/pybpy python3 tools/blender/cr3d.py OUT.png CARD.png FIST.png [pct]
Units: the face's half-width = 1. Camera looks along +y; screen right = +x; z up; head centre at the origin."""
import bpy, bmesh, math, sys, os
from mathutils import Vector, Matrix

OUT, CARD, FIST = sys.argv[1], sys.argv[2], sys.argv[3]; PCT = int(sys.argv[4]) if len(sys.argv) > 4 else 100
import json
TMP = os.path.dirname(os.path.abspath(OUT))
INK = (0.012, 0.010, 0.035); LDIR = Vector((.5, -.62, .6)).normalized()
lin = lambda c: tuple((v / 255) ** 2.2 for v in c)

bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene

# ---------------- materials: two flat tones with a hard edge, a light-blue rim on the side away from the light
def nt_of(m): m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); return nt
def cel(name, base, shadow=None, rim=.55, thr=.08, tex=None, half=None, spots=None, spotcol=(32, 26, 40), stripes=None):
    """tex: (png, half_x, half_z) projected on the FRONT of the object in its own coordinates.
    spots: [(direction, cos_radius)] dark blotches by surface direction (the hat). stripes: (c1, c2, freq) zigzag wrap along z."""
    m = bpy.data.materials.new(name); nt = nt_of(m); N = nt.nodes.new; Lk = nt.links.new
    b = lin(base); s = lin(shadow) if shadow else (b[0] * .50, b[1] * .52, b[2] * .72)
    geo = N('ShaderNodeNewGeometry'); dot = N('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'; Lk(geo.outputs['Normal'], dot.inputs[0]); dot.inputs[1].default_value = LDIR
    st = N('ShaderNodeMath'); st.operation = 'GREATER_THAN'; Lk(dot.outputs['Value'], st.inputs[0]); st.inputs[1].default_value = thr
    col = N('ShaderNodeMixRGB'); col.inputs[1].default_value = (*s, 1); col.inputs[2].default_value = (*b, 1); Lk(st.outputs[0], col.inputs[0]); cur = col.outputs[0]
    tc = N('ShaderNodeTexCoord')
    if stripes:
        c1, c2, fq = stripes; sep = N('ShaderNodeSeparateXYZ'); Lk(tc.outputs['Object'], sep.inputs[0])
        a = N('ShaderNodeMath'); a.operation = 'MULTIPLY'; Lk(sep.outputs['Z'], a.inputs[0]); a.inputs[1].default_value = fq
        f = N('ShaderNodeMath'); f.operation = 'FRACT'; Lk(a.outputs[0], f.inputs[0]); g = N('ShaderNodeMath'); g.operation = 'GREATER_THAN'; Lk(f.outputs[0], g.inputs[0]); g.inputs[1].default_value = .5
        mx = N('ShaderNodeMixRGB'); mx.inputs[1].default_value = (*lin(c1), 1); mx.inputs[2].default_value = (*lin(c2), 1); Lk(g.outputs[0], mx.inputs[0]); cur = mx.outputs[0]
    if spots:
        nrm = N('ShaderNodeVectorMath'); nrm.operation = 'NORMALIZE'; Lk(tc.outputs['Object'], nrm.inputs[0])
        for d, cr in spots:
            dd = N('ShaderNodeVectorMath'); dd.operation = 'DOT_PRODUCT'; Lk(nrm.outputs['Vector'], dd.inputs[0]); dd.inputs[1].default_value = Vector(d).normalized()
            gt = N('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; Lk(dd.outputs['Value'], gt.inputs[0]); gt.inputs[1].default_value = cr
            mx = N('ShaderNodeMixRGB'); Lk(gt.outputs[0], mx.inputs[0]); Lk(cur, mx.inputs[1]); mx.inputs[2].default_value = (*lin(spotcol), 1); cur = mx.outputs[0]
    if tex:
        png, hx, hz = tex; mp = N('ShaderNodeMapping'); mp.vector_type = 'POINT'; Lk(tc.outputs['Object'], mp.inputs['Vector'])
        mp.inputs['Rotation'].default_value = (math.radians(-90), 0, 0)        # object (x, z) -> texture (u, v)
        mp.inputs['Scale'].default_value = (.5 / hx, 1, .5 / hz)            # scale acts on the object axes, before the turn; mp.inputs['Location'].default_value = (.5, .5, 0)
        im = N('ShaderNodeTexImage'); im.image = bpy.data.images.load(png); im.extension = 'CLIP'; Lk(mp.outputs[0], im.inputs[0])
        fr = N('ShaderNodeSeparateXYZ'); Lk(geo.outputs['Normal'], fr.inputs[0]); neg = N('ShaderNodeMath'); neg.operation = 'LESS_THAN'; Lk(fr.outputs['Y'], neg.inputs[0]); neg.inputs[1].default_value = -.15
        al = N('ShaderNodeMath'); al.operation = 'MULTIPLY'; Lk(im.outputs['Alpha'], al.inputs[0]); Lk(neg.outputs[0], al.inputs[1])
        mx = N('ShaderNodeMixRGB'); Lk(al.outputs[0], mx.inputs[0]); Lk(cur, mx.inputs[1]); Lk(im.outputs['Color'], mx.inputs[2]); cur = mx.outputs[0]
    if rim:                                                                    # their light-blue edge on the shadow side
        lw = N('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .5; e = N('ShaderNodeMath'); e.operation = 'GREATER_THAN'; Lk(lw.outputs['Facing'], e.inputs[0]); e.inputs[1].default_value = .72
        sd = N('ShaderNodeVectorMath'); sd.operation = 'DOT_PRODUCT'; Lk(geo.outputs['Normal'], sd.inputs[0]); sd.inputs[1].default_value = Vector((-.9, -.2, .2)).normalized()
        sg = N('ShaderNodeMath'); sg.operation = 'GREATER_THAN'; Lk(sd.outputs['Value'], sg.inputs[0]); sg.inputs[1].default_value = .35
        mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; Lk(e.outputs[0], mu.inputs[0]); Lk(sg.outputs[0], mu.inputs[1]); mu2 = N('ShaderNodeMath'); mu2.operation = 'MULTIPLY'; Lk(mu.outputs[0], mu2.inputs[0]); mu2.inputs[1].default_value = rim
        mx = N('ShaderNodeMixRGB'); Lk(mu2.outputs[0], mx.inputs[0]); Lk(cur, mx.inputs[1]); mx.inputs[2].default_value = (.42, .58, 1.0, 1); cur = mx.outputs[0]
    em = N('ShaderNodeEmission'); Lk(cur, em.inputs['Color']); out = N('ShaderNodeOutputMaterial'); Lk(em.outputs[0], out.inputs['Surface']); return m
def flat(name, c, strength=1.0):
    m = bpy.data.materials.new(name); nt = nt_of(m); em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (*lin(c), 1); em.inputs['Strength'].default_value = strength
    nt.links.new(em.outputs[0], nt.nodes.new('ShaderNodeOutputMaterial').inputs['Surface']); return m
def ink_mat():
    m = bpy.data.materials.new('ink'); nt = nt_of(m); N = nt.nodes.new; g = N('ShaderNodeNewGeometry'); tr = N('ShaderNodeBsdfTransparent'); em = N('ShaderNodeEmission'); em.inputs['Color'].default_value = (*INK, 1)
    mx = N('ShaderNodeMixShader'); nt.links.new(g.outputs['Backfacing'], mx.inputs[0]); nt.links.new(em.outputs[0], mx.inputs[1]); nt.links.new(tr.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], N('ShaderNodeOutputMaterial').inputs['Surface']); return m
INKM = ink_mat()

# ---------------- meshes
def obj(name, bm, mat, ink=.05, smooth=True, loc=(0, 0, 0)):
    me = bpy.data.meshes.new(name); bm.normal_update(); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    me.materials.append(mat); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.location = loc
    if ink:
        me.materials.append(INKM); sm = o.modifiers.new('ink', 'SOLIDIFY'); sm.thickness = ink; sm.use_flip_normals = True; sm.material_offset = 1; sm.offset = 1
    return o
def ball(name, c, r, mat, ink=.05, box=0.0, cut=None, seg=40):
    """Ellipsoid (r = (rx, ry, rz)); box > 0 squares it toward a rounded box; cut = keep only z above this (object units)."""
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=1)
    for v in bm.verts:
        n = v.co.normalized()
        if box:
            k = box; d = (abs(n.x) ** k + abs(n.y) ** k + abs(n.z) ** k) ** (1 / k); n = n / d
        v.co = Vector((n.x * r[0], n.y * r[1], n.z * r[2]))
    if cut is not None:
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < cut - 1e-4], context='VERTS')
        bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary])
    return obj(name, bm, mat, ink, loc=c)
def spline(pts, n=10):
    if len(pts) < 3: return [Vector(p) for p in pts]
    q = [Vector(pts[0])] + [Vector(p) for p in pts] + [Vector(pts[-1])]; out = []
    for i in range(1, len(q) - 2):
        p0, p1, p2, p3 = q[i - 1], q[i], q[i + 1], q[i + 2]
        for k in range(n): t = k / n; out.append(.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    return out + [Vector(pts[-1])]
def tube(name, pts, r, mat, ink=.05, r1=None, seg=20, caps=True):
    """A round tube swept along the points (sleeves, legs, the scabbard), with rounded ends."""
    P = spline(pts); n = len(P); bm = bmesh.new(); rings = []; up = Vector((0, 1, 0))
    for i, p in enumerate(P):
        t = (P[min(n - 1, i + 1)] - P[max(0, i - 1)]).normalized(); a = t.cross(up)
        if a.length < 1e-4: a = t.cross(Vector((1, 0, 0)))
        a.normalize(); b = t.cross(a).normalized(); rr = r + ((r1 if r1 is not None else r) - r) * i / (n - 1)
        rings.append([bm.verts.new(p + (a * math.cos(k / seg * 2 * math.pi) + b * math.sin(k / seg * 2 * math.pi)) * rr) for k in range(seg)])
    for i in range(n - 1):
        for k in range(seg): bm.faces.new([rings[i][k], rings[i][(k + 1) % seg], rings[i + 1][(k + 1) % seg], rings[i + 1][k]])
    if caps:
        for ring, tip, sgn, rr in ((rings[0], P[0], -1, r), (rings[-1], P[-1], 1, r1 if r1 is not None else r)):
            t = (P[1] - P[0]).normalized() if sgn < 0 else (P[-1] - P[-2]).normalized(); c = bm.verts.new(tip + t * sgn * rr * .55)
            for k in range(seg):
                f = [ring[k], ring[(k + 1) % seg], c]; bm.faces.new(f if sgn > 0 else f[::-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); return obj(name, bm, mat, ink)
def torus(name, c, R_, r_, mat, rot=(0, 0, 0), ink=.02, seg=28, s2=10):
    bm = bmesh.new(); rings = []
    for i in range(seg):
        a = i / seg * 2 * math.pi; ctr = Vector((math.cos(a) * R_, 0, math.sin(a) * R_)); rad = ctr.normalized()
        rings.append([bm.verts.new(ctr + (rad * math.cos(k / s2 * 2 * math.pi) + Vector((0, 1, 0)) * math.sin(k / s2 * 2 * math.pi)) * r_) for k in range(s2)])
    for i in range(seg):
        for k in range(s2): bm.faces.new([rings[i][k], rings[(i + 1) % seg][k], rings[(i + 1) % seg][(k + 1) % s2], rings[i][(k + 1) % s2]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); o = obj(name, bm, mat, ink, loc=c); o.rotation_euler = rot; return o
def boxo(name, c, h, mat, ink=.04, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2)
    for v in bm.verts: v.co = Vector((v.co.x * h[0], v.co.y * h[1], v.co.z * h[2]))
    o = obj(name, bm, mat, ink, smooth=False, loc=c); o.rotation_euler = rot; return o
def coat(name, mat, z0, z1, top, hem, gap=.42, th=.07, ink=.05, flare=0.0, seg=44, rows=12):
    """An open coat: a shell round the body from the shoulders (z0) to the hem (z1), split down the front, round shoulders."""
    bm = bmesh.new(); grid = []
    for j in range(rows + 1):
        v = j / rows; z = z0 + (z1 - z0) * v; hx = top[0] + (hem[0] - top[0]) * v; hy = top[1] + (hem[1] - top[1]) * v
        sh = min(1.0, .62 + 2.6 * v) if v < .15 else 1.0                       # the shoulders round in toward the neck
        a0 = math.asin(min(.95, gap / (hx * sh))); row = []
        for i in range(seg + 1):
            a = a0 + (2 * math.pi - 2 * a0) * i / seg                           # angle from the front (-y), going round
            k = 4.0; c_, s_ = math.sin(a), -math.cos(a); d = (abs(c_) ** k + abs(s_) ** k) ** (1 / k)
            edge = abs(i / seg - .5) * 2                                        # 1 at the front edges
            x = c_ / d * hx * sh + (flare * v * edge ** 3 * (1 if c_ > 0 else -1)); y = s_ / d * hy * sh
            row.append(bm.verts.new((x, y, z)))
        grid.append(row)
    for j in range(rows):
        for i in range(seg): bm.faces.new([grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=th)
    return obj(name, bm, mat, ink)

# ---------------- the flat character card and the fist card (always square to the camera)
def card(png, y, meta_png=None, pad=0):
    meta = json.load(open((meta_png or png)[:-4] + '.json')); R = meta['R']; hx, hy = meta['head']; w, h = (meta['w'] + 2 * pad) / R, (meta['h'] + 2 * pad) / R
    x0, z1 = -(hx + pad) / R, (hy + pad) / R; bm = bmesh.new(); vs = [bm.verts.new(v) for v in ((x0, y, z1 - h), (x0 + w, y, z1 - h), (x0 + w, y, z1), (x0, y, z1))]; f = bm.faces.new(vs)
    uv = bm.loops.layers.uv.new()
    for l, c_ in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[uv].uv = c_
    m = bpy.data.materials.new('card'); nt = nt_of(m); N = nt.nodes.new; im = N('ShaderNodeTexImage'); im.image = bpy.data.images.load(png); im.extension = 'CLIP'; im.interpolation = 'Cubic'
    em = N('ShaderNodeEmission'); nt.links.new(im.outputs['Color'], em.inputs['Color']); tr = N('ShaderNodeBsdfTransparent'); mx = N('ShaderNodeMixShader')
    nt.links.new(im.outputs['Alpha'], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], N('ShaderNodeOutputMaterial').inputs['Surface'])
    return obj('card', bm, m, 0, smooth=False)
if os.path.exists(CARD[:-4] + '_glow.png'): card(CARD[:-4] + '_glow.png', .12, CARD, json.load(open(CARD[:-4] + '.json')).get('glow_pad', 0))      # their soft blue halo
card(CARD, 0.0)
if FIST and os.path.exists(FIST): card(FIST, -.05)              # the fist sits between the body and the sword: the rod passes in front of it
WHITE = cel('white', (240, 240, 250), (176, 178, 214), rim=0); GOLD = cel('gold', (246, 196, 44), (190, 130, 20), rim=0)
# the sword, in 3D: a long black rod with white crosses, a gold cross guard, a fur tuft, a wrapped hilt, a red tassel
SW = [float(v) for v in os.environ.get('CR_SWORD', '-.98,-5.0,-1.84,3.3,1.36').split(',')]       # bottom x,z ; top x,z ; guard height
A, B = Vector((SW[0], -.15, SW[1])), Vector((SW[2], -.15, SW[3])); ax = (B - A).normalized(); G = A + ax * ((SW[4] - SW[1]) / ax.z); at = lambda t: A + ax * t
tube('scabbard', [tuple(A), tuple(G)], .075, cel('scab', (26, 24, 40), (12, 10, 22), rim=.35), ink=.035, seg=12)
tube('hilt', [tuple(G), tuple(B)], .062, cel('wrap', (240, 240, 250), (190, 190, 220), rim=0, stripes=((26, 24, 40), (240, 240, 250), 5.5)), ink=.03, seg=12)
WX = flat('wx', (240, 240, 250))
for k in range(9):
    p = at(.5 + k * .7) + Vector((0, -.078, 0))
    for r_ in (45, -45): boxo('x', tuple(p), (.05, .004, .012), WX, ink=0, rot=(0, math.radians(r_), 0))
for r_ in (0, 90): boxo('guard', tuple(G), (.42, .035, .035), GOLD, ink=.03, rot=(0, math.radians(8), math.radians(r_)))
ball('guardhub', tuple(G), (.1, .1, .08), GOLD, ink=.03, seg=14)
for k, (dx, dy) in enumerate(((0, 0), (-.17, 0), (.17, 0), (0, -.12), (-.1, .1), (.1, .1))): ball('tuft', tuple(G - ax * .42 + Vector((dx, dy, 0))), (.15, .15, .13), WHITE, ink=.035, seg=14)
tp = G + Vector((.14, -.08, -.3)); tube('cord', [tuple(G + Vector((.1, -.06, -.05))), tuple(tp + Vector((0, 0, -.5)))], .012, flat('cord', (60, 20, 30)), ink=0, seg=6)
bmc = bmesh.new(); bmesh.ops.create_cone(bmc, cap_ends=True, segments=14, radius1=.085, radius2=.01, depth=.28); obj('tassel', bmc, cel('red', (224, 40, 44), (150, 20, 40), rim=0), ink=.025, loc=tuple(tp + Vector((0, 0, -.68))))
ball('knot', tuple(tp + Vector((0, 0, -.52))), (.045, .045, .045), cel('red2', (224, 40, 44), (150, 20, 40), rim=0), ink=.02, seg=10)

# ---------------- their room: blue tile wall, pale band, dark wainscot, speckled floor, a monitor; all flat colour
def tile(name, c1, c2, scale, mortar=.012):
    m = bpy.data.materials.new(name); nt = nt_of(m); N = nt.nodes.new; tc = N('ShaderNodeTexCoord'); br = N('ShaderNodeTexBrick'); br.offset = 0; br.inputs['Scale'].default_value = scale
    br.inputs['Color1'].default_value = (*lin(c1), 1); br.inputs['Color2'].default_value = (*lin(c1), 1); br.inputs['Mortar'].default_value = (*lin(c2), 1); br.inputs['Mortar Size'].default_value = mortar
    br.inputs['Brick Width'].default_value = .5; br.inputs['Row Height'].default_value = .5; nt.links.new(tc.outputs['Object'], br.inputs['Vector'])
    em = N('ShaderNodeEmission'); nt.links.new(br.outputs['Color'], em.inputs['Color']); nt.links.new(em.outputs[0], N('ShaderNodeOutputMaterial').inputs['Surface']); return m
def plane(name, c, sx, sy, mat, rot=(0, 0, 0)):
    bm = bmesh.new(); vs = [bm.verts.new((x * sx, y * sy, 0)) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; bm.faces.new(vs); o = obj(name, bm, mat, 0, smooth=False, loc=c); o.rotation_euler = rot; return o
def soft(name, col, alpha, size=1.0, invert=False):
    """A soft round patch of colour (a glow, or a dark vignette when inverted): emission through a radial falloff."""
    m = bpy.data.materials.new(name); nt = nt_of(m); N = nt.nodes.new; Lk = nt.links.new; tc = N('ShaderNodeTexCoord'); g = N('ShaderNodeTexGradient'); g.gradient_type = 'SPHERICAL'
    mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / size, 1 / size, 1 / size); Lk(tc.outputs['Object'], mp.inputs['Vector']); Lk(mp.outputs[0], g.inputs['Vector'])
    a = N('ShaderNodeMath'); a.operation = 'MULTIPLY'; a.inputs[1].default_value = alpha
    if invert: iv = N('ShaderNodeMath'); iv.operation = 'SUBTRACT'; iv.inputs[0].default_value = 1.0; Lk(g.outputs['Fac'], iv.inputs[1]); pw = N('ShaderNodeMath'); pw.operation = 'POWER'; Lk(iv.outputs[0], pw.inputs[0]); pw.inputs[1].default_value = 1.6; Lk(pw.outputs[0], a.inputs[0])
    else: pw = N('ShaderNodeMath'); pw.operation = 'POWER'; Lk(g.outputs['Fac'], pw.inputs[0]); pw.inputs[1].default_value = 1.5; Lk(pw.outputs[0], a.inputs[0])
    em = N('ShaderNodeEmission'); em.inputs['Color'].default_value = (*lin(col), 1); tr = N('ShaderNodeBsdfTransparent'); mx = N('ShaderNodeMixShader'); Lk(a.outputs[0], mx.inputs[0]); Lk(tr.outputs[0], mx.inputs[1]); Lk(em.outputs[0], mx.inputs[2])
    Lk(mx.outputs[0], N('ShaderNodeOutputMaterial').inputs['Surface']); return m
room = bpy.data.objects.new('room', None); sc.collection.objects.link(room)
for o_ in (plane('wall', (0, 5.5, 3), 16, 10, tile('wall', (44, 118, 192), (18, 60, 128), .9), rot=(math.radians(90), 0, 0)),
           plane('band', (0, 5.45, -2.05), 16, .17, flat('band', (206, 226, 246)), rot=(math.radians(90), 0, 0)),
           plane('wains', (0, 5.47, -3.8), 16, 1.6, tile('wains', (20, 62, 134), (10, 36, 92), .9), rot=(math.radians(90), 0, 0)),
           boxo('monitor', (-4.3, 4.7, -.6), (.75, .3, .95), flat('mon', (10, 16, 30)), ink=.05),
           tube('pulse', [(-4.9, 4.38, -.6), (-4.6, 4.38, -.6), (-4.5, 4.38, -.2), (-4.38, 4.38, -.95), (-4.25, 4.38, -.6), (-3.75, 4.38, -.6)], .028, flat('pulse', (60, 255, 150), 2.2), ink=0, seg=6, caps=False)):
    o_.parent = room
room.rotation_euler = (math.radians(-4), math.radians(5), math.radians(-13))                 # their wall runs off at an angle behind him, the lines tilting
plane('floor', (0, 0, -5.42), 16, 12, tile('floor', (30, 86, 158), (20, 64, 132), .8))
gl = plane('glow', (1.3, 4.2, 1.6), 4.2, 4.2, soft('glow', (170, 220, 255), .7, 4.2), rot=(math.radians(90), 0, 0))
for (bx, bz, br, ba) in ((2.6, 3.4, .42, .5), (1.6, 4.1, .3, .4), (3.3, 2.5, .26, .45), (-.6, 4.4, .22, .3)): plane('bokeh', (bx, 4.0, bz), br, br, soft('bokeh', (200, 232, 255), ba, br), rot=(math.radians(90), 0, 0))
plane('vignette', (0, 3.6, -.2), 9, 12, soft('vig', (4, 14, 44), .8, 9.5, invert=True), rot=(math.radians(90), 0, 0))
# ---------------- camera and render
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; tg = bpy.data.objects.new('tg', None); sc.collection.objects.link(tg)
c = cam.constraints.new('TRACK_TO'); c.target = tg; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
CV = [float(v) for v in os.environ.get('CR_CAM', '.15,-.9,-.3,92').split(',')]
cam.location = (CV[0], -21.6, CV[1]); tg.location = (CV[0], 0, CV[2]); cam.data.lens = CV[3]
cam.data.dof.use_dof = True; cam.data.dof.focus_object = tg; cam.data.dof.aperture_fstop = 1.4
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.2, .45, .8, 1)
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 24; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 0; sc.cycles.transparent_max_bounces = 24
sc.cycles.pixel_filter_type = 'BLACKMAN_HARRIS'; sc.cycles.filter_width = 1.2
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, PCT
sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = OUT
bpy.ops.render.render(write_still=True); print('saved', OUT)
