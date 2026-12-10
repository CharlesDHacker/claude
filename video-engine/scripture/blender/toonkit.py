# Toon kit for the reference look: FLAT colour + one soft-edged shadow tone (computed from a fixed light in camera space,
# so it reads as drawn, not lit), thick even ink lines (Freestyle), and smooth simple shapes.
import bpy, bmesh, math, os, mathutils
from mathutils import Vector, Matrix
TEX = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tex')
INK = (0.010, 0.007, 0.018)

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c) + (1,)

def _mix(nt, fac, a, b, blend='MIX'):
    n = nt.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = blend; n.clamp_result = True
    ins = [i for i in n.inputs if i.type == 'RGBA']
    for sock, v in ((n.inputs[0], fac), (ins[0], a), (ins[1], b)):
        if isinstance(v, (int, float, tuple)): sock.default_value = v
        else: nt.links.new(v, sock)
    return [o for o in n.outputs if o.type == 'RGBA'][0]

def _maprange(nt, src, a, b, c=0., d=1.):
    m = nt.nodes.new('ShaderNodeMapRange'); nt.links.new(src, m.inputs[0]); m.inputs[1].default_value = a; m.inputs[2].default_value = b; m.inputs[3].default_value = c; m.inputs[4].default_value = d; return m.outputs[0]

LIGHT = (-.72, .55, .42)   # camera space: left, up, toward the viewer
def toon(name, col, shade=None, decal=None, grain=.035, soft=.09, rim=.0, straw=False, stripes=None):
    m = bpy.data.materials.new(name); nt = m.node_tree; N = nt.nodes; L = nt.links
    for n in list(N):
        if n.type != 'OUTPUT_MATERIAL': N.remove(n)
    out = [n for n in N if n.type == 'OUTPUT_MATERIAL'][0]
    tc = N.new('ShaderNodeTexCoord'); geo = N.new('ShaderNodeNewGeometry')
    base = srgb(col) if isinstance(col, str) else col
    rgb = N.new('ShaderNodeRGB'); rgb.outputs[0].default_value = base; cur = rgb.outputs[0]
    if decal:
        img, sx, sz = decal[:3]; oz = decal[3] if len(decal) > 3 else 0
        im = N.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(os.path.join(TEX, img), check_existing=True); im.extension = 'CLIP'; im.interpolation = 'Cubic'
        sep = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sep.inputs[0])
        mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY_ADD'; L.new(sep.outputs[0], mu.inputs[0]); mu.inputs[1].default_value = 1 / sx; mu.inputs[2].default_value = .5
        mv = N.new('ShaderNodeMath'); mv.operation = 'MULTIPLY_ADD'; L.new(sep.outputs[2], mv.inputs[0]); mv.inputs[1].default_value = 1 / sz; mv.inputs[2].default_value = .5 - oz / sz
        cb = N.new('ShaderNodeCombineXYZ'); L.new(mu.outputs[0], cb.inputs[0]); L.new(mv.outputs[0], cb.inputs[1]); L.new(cb.outputs[0], im.inputs[0])
        sn = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Normal'], sn.inputs[0])
        fm = _maprange(nt, sn.outputs[1], -.2, -.4)
        fa = N.new('ShaderNodeMath'); fa.operation = 'MULTIPLY'; L.new(im.outputs['Alpha'], fa.inputs[0]); L.new(fm, fa.inputs[1])
        cur = _mix(nt, fa.outputs[0], cur, im.outputs['Color'])
    if straw:
        wv = N.new('ShaderNodeTexWave'); wv.wave_type = 'RINGS'; wv.inputs['Scale'].default_value = 70; wv.inputs['Distortion'].default_value = .6; wv.inputs['Detail Scale'].default_value = 3; L.new(tc.outputs['Object'], wv.inputs['Vector'])
        cur = _mix(nt, _maprange(nt, wv.outputs['Fac'], .78, .97, 0, .3), cur, srgb('#b07a1e'))
    if stripes:
        sw = N.new('ShaderNodeTexWave'); sw.wave_type = 'BANDS'; sw.bands_direction = 'X'; sw.inputs['Scale'].default_value = stripes[0]; sw.inputs['Distortion'].default_value = 0; L.new(tc.outputs['Object'], sw.inputs['Vector'])
        cur = _mix(nt, _maprange(nt, sw.outputs['Fac'], .9, .97), cur, srgb(stripes[1]))
    # one soft-edged shadow tone from a fixed drawing light (camera space)
    vt = N.new('ShaderNodeVectorTransform'); vt.vector_type = 'NORMAL'; vt.convert_from = 'WORLD'; vt.convert_to = 'CAMERA'; L.new(geo.outputs['Normal'], vt.inputs[0])
    # Blender camera space looks down -Z with +Y up; flip z so +z faces the viewer
    fl = N.new('ShaderNodeVectorMath'); fl.operation = 'MULTIPLY'; fl.inputs[1].default_value = (1, 1, -1); L.new(vt.outputs[0], fl.inputs[0])
    dp = N.new('ShaderNodeVectorMath'); dp.operation = 'DOT_PRODUCT'; L.new(fl.outputs[0], dp.inputs[0]); dp.inputs[1].default_value = Vector(LIGHT).normalized()
    lit = _maprange(nt, dp.outputs['Value'], -.02, -.02 + soft)
    sh = shade or (base[0] * .66, base[1] * .6, min(1, base[2] * .82 + .012), 1)
    if isinstance(sh, str): sh = srgb(sh)
    shc = _mix(nt, 1.0, sh, cur, 'MULTIPLY') if decal else None
    if decal:  # shade the decal too: multiply by the shadow ratio
        ratio = (sh[0] / max(base[0], 1e-3), sh[1] / max(base[1], 1e-3), sh[2] / max(base[2], 1e-3), 1)
        shc = _mix(nt, 1.0, cur, ratio, 'MULTIPLY'); cur = _mix(nt, lit, shc, cur)
    else:
        cur = _mix(nt, lit, sh, cur)
    # light rim on the lit edge (the reference's thin glow along the silhouette)
    if rim:
        lw = N.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .5
        rf = _maprange(nt, lw.outputs['Facing'], .82, .9, 0, rim); rm = N.new('ShaderNodeMath'); rm.operation = 'MULTIPLY'; L.new(rf, rm.inputs[0]); L.new(lit, rm.inputs[1])
        cur = _mix(nt, rm.outputs[0], cur, (1, .97, .9, 1), 'SCREEN')
    # paper grain
    if grain:
        nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 60; nz.inputs['Detail'].default_value = 4; L.new(tc.outputs['Object'], nz.inputs['Vector'])
        g = _maprange(nt, nz.outputs['Fac'], .3, .7, 1 - grain, 1 + grain); gc = N.new('ShaderNodeCombineColor'); [L.new(g, gc.inputs[k]) for k in range(3)]
        cur = _mix(nt, 1.0, cur, gc.outputs[0], 'MULTIPLY')
    em = N.new('ShaderNodeEmission'); L.new(cur, em.inputs['Color']); em.inputs['Strength'].default_value = 1
    L.new(em.outputs[0], out.inputs['Surface'])
    return m

# ---------------- geometry helpers ----------------
def _apply(o):
    bpy.context.view_layer.objects.active = o
    for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)

def finish(o, mt, par, smooth=180):
    if mt: o.data.materials.append(mt)
    o.parent = par
    for p in o.data.polygons: p.use_smooth = True
    return o

def rbox(name, size, r, loc, mt, par, segs=6, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.name = name
    o.data.transform(Matrix.Diagonal(Vector(tuple(size) + (1,))))
    b = o.modifiers.new('bv', 'BEVEL'); b.width = r; b.segments = segs; b.limit_method = 'NONE'; _apply(o)
    o.location = loc; o.rotation_euler = rot; o = finish(o, mt, par)
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    try: bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
    except Exception: pass
    o.select_set(False); return o

def pill(name, rx, ry, h, loc, mt, par, rot=(0, 0, 0), bev=None, taper=1.0, verts=48):
    """vertical cylinder with rounded top and bottom (heads, torsos, shorts legs)"""
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=1, depth=h, end_fill_type='TRIFAN'); o = bpy.context.object; o.name = name
    for v in o.data.vertices:
        k = taper if v.co.z > 0 else 1.0; v.co.x *= rx * k; v.co.y *= ry * k
    bw = bev if bev is not None else min(rx, ry, h / 2) * .5
    if bw > 0: b = o.modifiers.new('bv', 'BEVEL'); b.width = bw; b.segments = 8; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(60); _apply(o)
    o.location = loc; o.rotation_euler = rot; return finish(o, mt, par)

def ball(name, r, loc, mt, par, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=40, ring_count=24); o = bpy.context.object; o.name = name
    o.data.transform(Matrix.Diagonal(Vector(tuple(scale) + (1,)))); o.location = loc; return finish(o, mt, par)

def tube(name, pts, r, mt, par, r_end=None):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 6; cu.use_fill_caps = True; cu.resolution_u = 16
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for i, (p, c) in enumerate(zip(sp.bezier_points, pts)):
        p.co = c; p.handle_left_type = p.handle_right_type = 'AUTO'
        if r_end is not None: p.radius = 1 + (r_end / r - 1) * i / (len(pts) - 1)
    o = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(o); o.data.materials.append(mt); o.parent = par; return o

def plate(name, w, h, t, loc, mt, par, rot=(0, 0, 0)):
    return rbox(name, (w, t, h), min(t * .45, .03), loc, mt, par, segs=3, rot=rot)

def empty(name, par=None, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(o); o.parent = par; o.location = loc; return o

# ---------------- scene setup ----------------
def setup(scene, res=(1080, 1920), ink=8.5, bg=None):
    sc = scene
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 12; sc.cycles.use_denoising = False; sc.cycles.device = 'CPU'
    sc.cycles.max_bounces = 0; sc.render.filter_size = 1.2
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    sc.render.film_transparent = bg is None; sc.render.resolution_x, sc.render.resolution_y = res
    w = bpy.data.worlds.new('w'); sc.world = w; w.node_tree.nodes['Background'].inputs[0].default_value = srgb(bg or '#000000')
    sc.render.use_freestyle = True; sc.render.line_thickness_mode = 'ABSOLUTE'; sc.render.line_thickness = 1
    fs = sc.view_layers[0].freestyle_settings; fs.crease_angle = math.radians(100)
    ls = fs.linesets[0] if len(fs.linesets) else fs.linesets.new('ink')
    ls.select_by_visibility = True; ls.select_by_edge_types = True
    ls.select_silhouette = True; ls.select_border = True; ls.select_crease = False; ls.select_contour = True; ls.select_external_contour = True
    if ls.linestyle is None: ls.linestyle = bpy.data.linestyles.new('ink')
    st = ls.linestyle; st.color = INK[:3]; st.thickness = ink; st.thickness_position = 'CENTER'; st.caps = 'ROUND'
    g = st.geometry_modifiers.new('wob', 'PERLIN_NOISE_1D'); g.frequency = 4; g.amplitude = .8; g.octaves = 1
    st.use_chaining = True; st.chaining = 'PLAIN'
    return st
