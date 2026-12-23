"""OP11 sets, part A: the prison hall and the prison toilet stall (docs/op11-plan.md, "Sets").
Loaded by tools/blender/op09_render.py (hook above KEYDIR): register(E) gets the engine's globals(), pulls the shared helpers from it
and adds SETS['prison'], SETS['toilet'], a 'jail' sky, their MOODs and a few cameras. The look is the OP09 one: toon/cel shading, vivid
flat colour, ink hulls, a MOOD grade with bloom and vignette, Standard view transform, no photo textures.

Staging contract: the cast stand at the world origin facing the camera (camera at y = -3..-5, looking at z ~ 1.45), ground at z = 0.
Timed options are seconds from the shot start (numbers, or strings the timeline has already resolved):
  prison  "melt": t   the stone block in the back wall at x = 1.3 sags and drips purple goo (puddle, purple glow, fumes)
          "bars": t   an iron portcullis slams down in front of the camera at y = -0.6 (falls, bounces, dust, camera shake)
  toilet  "shake": t  the stall rattles for 1.5 s (walls jitter, the sign swings, the lid clatters, dust falls, shake lines)
          "bars": t   the portcullis slams down in front of the stall at y = -0.7
          "paper": t  the paper roll spins and unspools to the floor
The toilet: bowl front at y = -0.45, seat rim at z = 0.97 (see TOILET_RIM); a figure at the origin is hidden by the bowl below the rim.
"""
import bpy, bmesh, math, random
from mathutils import Vector, Matrix

NEED = ('box', 'cyl', 'ball', 'plane', 'tube_curve', 'torus', '_mesh_obj', 'toon_mat', 'flat_mat', 'emit_mat', 'inkhull', 'grid_mat',
        'brick_mat', 'light_pool', 'anim_emit', 'emit_strength', 'motes', 'puffs', 'LIVE', 'FPS', 'LIN', 'nodes', 'N', 'L', 'mth', 'maprange',
        'mixrgb', 'mixsh', 'addsh', 'emission', 'finish', 'vivid', 'mist_mat', 'veils', '_TM')
TOILET_RIM = .97


def register(E):
    g = globals()
    for k in NEED: g[k] = E[k]
    # a grim indoor sky (only seen through gaps): deep teal, a dim warm key (torchlight) and a cold fill; warm rim on the cast
    E['SKIES']['jail'] = dict(h=(.1, .3, .36), z=(.02, .06, .1), mid=((.3, (.06, .2, .26)),), cloud=((.2, .4, .45), (.1, .2, .26), (.15, .3, .36)),
                              sun=(1, .8, .6), key=(1.0, .78, .55), kdir=(.3, -.55, -.78), ken=1.7, fill=(.45, .75, 1.0))
    E['SKYG']['jail'] = ((0, (.08, .28, .32)), (.35, (.04, .14, .2)), (.8, (.01, .04, .07)))
    E['RIMS']['jail'] = E['LIN']((255, 196, 130))
    E['SETS']['prison'] = (set_prison, 'jail')
    E['SETS']['toilet'] = (set_toilet, 'hall')
    # teal shadows, warm highlights, heavy vignette, strong bloom on the torches and the goo
    E['MOOD']['prison'] = dict(lift=(.9, 1.0, 1.07), gamma=(.97, 1.0, 1.03), gain=(1.08, 1.0, .93), haze=(.06, .24, .3), haze_k=.55, mist=(5, 26),
                               sat=1.22, contrast=14, vig=.55, bloom=.85)
    E['MOOD']['toilet'] = dict(lift=(.97, 1.0, 1.03), gamma=(1.0, 1.0, 1.01), gain=(1.05, 1.03, .98), haze=(.55, .8, .8), haze_k=.12, mist=(6, 30),
                               sat=1.14, contrast=8, vig=.45, bloom=.6)
    E['CAMS'].update({
        'hall_deep': ((1.3, -5.2, 1.35), (.85, -4.3, 1.45), (-.4, 3, 1.75), (-.4, 3, 1.75), 26),     # low and right: the corridor recedes past the cast
        'melt_push': ((.5, -2.9, 1.55), (.95, -1.6, 1.5), (1.0, 1.2, 1.45), (1.25, 2.6, 1.35), 30),  # push onto the melting block (x = 1.3)
        'loo_push': ((.35, -3.7, 1.45), (.1, -3.0, 1.42), (0, 0, 1.3), (0, 0, 1.32), 30),          # the sitter and the toilet bowl
        'loo_wide': ((-.55, -4.9, 1.75), (-.2, -4.3, 1.65), (0, .3, 1.45), (0, .3, 1.45), 28),      # the whole stall: window, sign, roll
    })


# ---------------------------------------------------------------- small shared helpers
def fr(t): return 1 + int(round(t * FPS))
def opt(sh, k):
    v = sh.get(k)
    if v is None: return None
    try: return float(v)
    except (TypeError, ValueError): return None
def grp(loc, rz=0.0, name='grp'):
    e = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(e); e.location = loc; e.rotation_euler[2] = rz; return e
def P(o, e): o.parent = e; return o
def link_light(name, kind, loc, col, energy, soft=.1):
    l = bpy.data.lights.new(name, kind); l.color = col; l.energy = energy; l.shadow_soft_size = soft
    o = bpy.data.objects.new(name, l); bpy.context.scene.collection.objects.link(o); o.location = loc; return o
def glow_mat(col, strength):
    """A soft round glow: transparent at the rim, emissive in the middle (for camera-facing halo discs)."""
    m = bpy.data.materials.new('glow'); nt = nodes(m); tc = N(nt, 'ShaderNodeTexCoord'); gr = N(nt, 'ShaderNodeTexGradient'); gr.gradient_type = 'SPHERICAL'
    L(nt, tc.outputs['Object'], gr.inputs['Vector']); tr = N(nt, 'ShaderNodeBsdfTransparent')
    f = mth(nt, 'POWER', gr.outputs['Fac'], 1.6); finish(nt, mixsh(nt, f, tr.outputs[0], emission(nt, col, strength))); return m
def shaft_mat(col, strength, dens):
    """A light shaft (on a tapered cylinder from cyl()): brightest at the window end, fading toward the floor and at its soft edges."""
    m = bpy.data.materials.new('shaft'); nt = nodes(m); tc = N(nt, 'ShaderNodeTexCoord'); xyz = N(nt, 'ShaderNodeSeparateXYZ'); L(nt, tc.outputs['Object'], xyz.inputs[0])
    lw = N(nt, 'ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .5
    along = maprange(nt, xyz.outputs['Z'], -.5, .5, 1.0, .25); edge = mth(nt, 'POWER', lw.outputs['Facing'], 2.0)
    a = mth(nt, 'MULTIPLY', mth(nt, 'MULTIPLY', along, mth(nt, 'SUBTRACT', 1.0, edge)), dens); tr = N(nt, 'ShaderNodeBsdfTransparent')
    finish(nt, mixsh(nt, a, tr.outputs[0], emission(nt, col, strength))); return m
def halo(loc, r, col, strength, cam, parent=None):
    o = plane('halo', loc, 2, 2, glow_mat(col, strength)); o.scale = (r, r, r); o.constraints.new('COPY_ROTATION').target = cam
    for k in ('visible_shadow', 'visible_diffuse', 'visible_glossy'): setattr(o, k, False)
    if parent: o.parent = parent
    return o
def cam_shake(cam, t, dur=.35, amp=.07):
    """Shake the camera after an impact: the camera is parented to a shaker empty that jitters with a decaying amplitude."""
    sh_ = cam.parent
    if sh_ is None:
        sh_ = bpy.data.objects.new('camshake', None); bpy.context.scene.collection.objects.link(sh_); cam.parent = sh_
    f0, n = fr(t), max(2, int(dur * FPS)); rr = random.Random(int(t * 1000))
    sh_.location = (0, 0, 0); sh_.keyframe_insert('location', frame=max(1, f0 - 1))
    for j in range(n):
        k = amp * (1 - j / n) ** 1.5; sh_.location = (rr.uniform(-k, k), 0, rr.uniform(-k, k) * 1.2); sh_.keyframe_insert('location', frame=f0 + j)
    sh_.location = (0, 0, 0); sh_.keyframe_insert('location', frame=f0 + n)
def scale_pop(o, f0, s1=1.0, over=1.15, d=5):
    o.scale = (0, 0, 0); o.keyframe_insert('scale', frame=max(1, f0 - 1))
    o.scale = (s1 * over,) * 3; o.keyframe_insert('scale', frame=f0 + d); o.scale = (s1,) * 3; o.keyframe_insert('scale', frame=f0 + d + 3)
def dust_burst(rnd, cam, ink, t, xr, y, col=(.62, .7, .72), n=7, size=(.22, .4)):
    """Chunky dust puffs that pop up at floor level, drift and shrink away."""
    ps = puffs(rnd, cam, n, (xr, (y - .15, y + .1), (.1, .3)), size, col, .5, 0, 1, ink, grow=t)
    for e in ps:
        f1 = fr(t) + 8; e.keyframe_insert('location', frame=f1); x0 = e.location.x; e.location.z += .35; e.location.x += .3 if x0 > 0 else -.3
        e.keyframe_insert('location', frame=f1 + 18); e.scale = (1.2, 1.2, 1.2); e.keyframe_insert('scale', frame=f1 + 8); e.scale = (0, 0, 0); e.keyframe_insert('scale', frame=f1 + 20)
def sparks(t, loc_list, rnd, n=14, col=(1, .8, .35)):
    m = emit_mat('spark', col, 3.0); f0 = fr(t)
    for j in range(n):
        x, y, z = loc_list[j % len(loc_list)]; a = rnd.uniform(.2, math.pi - .2); sp = rnd.uniform(.4, 1.0)
        s = ball('spark', (x, y, z), rnd.uniform(.015, .03), m, ico=1); s.visible_shadow = False
        s.scale = (0, 0, 0); s.keyframe_insert('scale', frame=max(1, f0 - 1)); s.scale = (1, 1, 1); s.keyframe_insert('scale', frame=f0)
        s.keyframe_insert('location', frame=f0); s.location = (x + math.cos(a) * sp, y - .25, z + math.sin(a) * sp * .7); s.keyframe_insert('location', frame=f0 + 6)
        s.location.z -= .3; s.keyframe_insert('location', frame=f0 + 10); s.scale = (0, 0, 0); s.keyframe_insert('scale', frame=f0 + 11)


# ---------------------------------------------------------------- the portcullis (both sets)
def bars_slam(sh, rnd, cam, ink, t, y, width=5.0, height=4.4, x0=0.0):
    """Heavy iron bars with spear tips and riveted cross rails drop from above, hit the floor, bounce twice and settle."""
    iron, iron2 = toon_mat('iron', (.16, .19, .25), .22), toon_mat('ironhi', (.32, .38, .46), .3); rivet = toon_mat('rivet', (.55, .6, .68), .4)
    e = grp((x0, y, 0), name='portcullis'); sp = .36; m_ = int((width / 2 - .25) / sp) + 1
    XS = sorted(s_ * (.27 + k * sp) for k in range(m_) for s_ in (-1, 1)); n = len(XS) - 1; width = XS[-1] - XS[0] + .2      # a wider gap in the middle keeps the face clear
    for x in XS:
        b = P(cyl('bar', (x, 0, height / 2 + .12), .05, height, iron, 12, sm=True), e); inkhull(b, ink, .018)
        tip = P(cyl('bartip', (x, 0, .07), .085, .26, iron2, 8, r2=0.0, rot=(math.pi, 0, 0)), e); inkhull(tip, ink, .012)
    for z in (.5, 3.05, height - .45):                                         # rails below and above the cast's head, never across a face
        r_ = P(box('rail', (0, -.02, z), (width + .2, .12, .16), iron), e); inkhull(r_, ink, .02)
        for x in XS: P(ball('rivet', (x, -.09, z), .035, rivet, ico=1), e)
    hd = P(box('header', (0, 0, height + .3), (width + .5, .3, .4), iron), e); inkhull(hd, ink, .03)
    for o in e.children: o.visible_shadow = True
    f0 = fr(t); top = 7.5; land = 5                                         # falls out of the top of frame for 5 frames (gravity), then two bounces
    e.location.z = top; e.keyframe_insert('location', frame=1); e.keyframe_insert('location', frame=max(1, f0 - 1))
    for j, z in enumerate((top * (1 - (k / land) ** 2) for k in range(1, land + 1))): e.location.z = z; e.keyframe_insert('location', frame=f0 + j)
    for df, z in ((2, .3), (4, 0.0), (5, .07), (6, 0.0)): e.location.z = z; e.keyframe_insert('location', frame=f0 + land - 1 + df)
    tl = t + (land - 1) / FPS
    cam_shake(cam, tl, .4, .085)
    dust_burst(rnd, cam, ink, tl, (x0 - 1.8, x0 + 1.8), y - .05, (.55, .66, .7), 8)
    sparks(tl, [(x0 + x, y - .05, .05) for x in XS[::2]], rnd)
    return e


# ---------------------------------------------------------------- prison pieces
def torch(x, y, z, rz, cam, rnd, nfr, ink, en=110):
    """A wall torch: iron bracket, wooden handle, cut-out flame (orange tongue, yellow heart) that flickers, a warm halo and a
    flickering warm point light. Local -y points into the room."""
    e = grp((x, y, z), rz, 'torch'); iron = toon_mat('tiron', (.12, .13, .16), .2); wood = toon_mat('twood', (.42, .22, .1), .3)
    for o in (box('tbrack', (0, -.13, -.12), (.07, .26, .06), iron), box('tplate', (0, -.02, -.05), (.18, .04, .3), iron)): P(o, e); inkhull(o, ink, .012)
    h = P(cyl('thandle', (0, -.26, .02), .04, .5, wood, 10, r2=.065, rot=(math.radians(-14), 0, 0)), e); inkhull(h, ink, .014)
    P(torus('tring', (0, -.25, -.1), .065, .018, iron, (0, 0, 0), 16), e)
    cup = P(cyl('tcup', (0, -.3, .3), .11, .14, iron, 12, r2=.13), e); inkhull(cup, ink, .014)
    mo, my = emit_mat('flame_o', (1.0, .42, .05), 3.2), emit_mat('flame_y', (1.0, .88, .3), 3.6)
    fl = []
    for m_, r_, h_, dy, dz in ((mo, .15, .5, -.3, .58), (my, .085, .3, -.37, .5)):
        c = P(cyl('flame', (0, dy, dz), r_, h_, m_, 8, r2=0.0), e); c.scale = (1, .5, 1); c.visible_shadow = False; fl.append(c)
    ph = rnd.uniform(0, 6)
    for f in range(1, nfr + 1, 2):
        tt = (f - 1) / FPS
        for k, c in enumerate(fl):
            c.scale = (1 + .14 * math.sin(tt * 19 + ph + k), .5, 1 + .2 * math.sin(tt * 27 + ph * 2 + k * 2) + .08 * math.sin(tt * 61 + ph)); c.keyframe_insert('scale', frame=f)
            c.rotation_euler[1] = .12 * math.sin(tt * 11 + ph + k); c.keyframe_insert('rotation_euler', frame=f)
    hl = halo((0, -.42, .55), .75, (1.0, .55, .2), .9, cam, e)
    sp_ = P(plane('torchsplash', (0, -.035, .4), 2, 2, glow_mat((1.0, .46, .12), 1.1)), e); sp_.rotation_euler[0] = math.radians(90); sp_.scale = (1.15, 1.3, 1)      # warm light painted on the cold stone
    for k in ('visible_shadow', 'visible_diffuse', 'visible_glossy'): setattr(sp_, k, False)
    lt = link_light('torchlight', 'POINT', (0, -.6, .55), (1.0, .45, .12), en, .12); lt.parent = e
    for f in range(1, nfr + 1, 2):
        tt = (f - 1) / FPS; k = 1 + .16 * math.sin(tt * 23 + ph) + .1 * math.sin(tt * 41 + ph * 3) + .06 * math.sin(tt * 7 + ph)
        lt.data.energy = en * k; lt.data.keyframe_insert('energy', frame=f); hl.scale = (.75 * (.9 + .12 * k),) * 3; hl.keyframe_insert('scale', frame=f)
    return e
def cell_door(x, y, rz, ink, rnd, nfr, w=1.25, h=2.3, eyes=False):
    """A barred cell door set into the wall: stone jambs and lintel, a black-teal cell behind, iron bars, rails, a brass lock. Local -y is the room."""
    e = grp((x, y, 0), rz, 'cell'); st = toon_mat('jamb', (.18, .42, .52), .4); iron = toon_mat('ciron', (.12, .14, .19), .22); brass = toon_mat('brass', (.95, .66, .18), .45)
    for s_ in (-1, 1): o = P(box('jamb', (s_ * (w / 2 + .15), -.1, h / 2 + .05), (.3, .22, h + .1), st), e); inkhull(o, ink, .02)
    o = P(box('lintel', (0, -.11, h + .25), (w + .66, .26, .34), st), e); inkhull(o, ink, .022)
    o = P(box('keystone', (0, -.15, h + .3), (.3, .3, .46), toon_mat('keyst', (.22, .5, .6), .42)), e); inkhull(o, ink, .02)
    dk = P(box('celldark', (0, -.012, h / 2), (w + .02, .02, h), emit_mat('celldark', (.008, .03, .045), 1)), e); dk.visible_shadow = False
    nb = 6
    for i in range(nb):
        b = P(cyl('cbar', (-w / 2 + .1 + i * (w - .2) / (nb - 1), -.15, h / 2), .035, h, iron, 10, sm=True), e); inkhull(b, ink, .012)
    for z in (.3, h * .55, h - .12): o = P(box('crail', (0, -.17, z), (w, .05, .09), iron), e); inkhull(o, ink, .012)
    o = P(box('lock', (w / 2 - .14, -.22, 1.12), (.18, .08, .24), brass), e); inkhull(o, ink, .012)
    P(box('keyhole', (w / 2 - .14, -.265, 1.1), (.03, .01, .08), emit_mat('kh', (.01, .01, .02), 1)), e)
    if eyes:                                                                       # someone is in there: two yellow eyes that blink
        em = emit_mat('celleyes', (1.0, .9, .3), 3.0)
        for s_ in (-1, 1):
            ey = P(ball('eye', (s_ * .11, -.03, 1.55), .05, em), e); ey.scale = (1, .3, .6)
            for f in range(1, nfr + 1, 2):
                tt = (f - 1) / FPS; bl = .05 if (tt % 2.3) < .12 else .6; ey.scale = (1, .3, bl); ey.keyframe_insert('scale', frame=f)
    return e
def chain(x, y, ztop, zbot, ink, nfr, ph=0.0, shackle=True):
    """A hanging iron chain of alternating links with a shackle ring at the end, swaying a little."""
    e = grp((x, y, ztop), 0, 'chain'); m = toon_mat('chain', (.24, .28, .34), .26); sp = .13; n = int((ztop - zbot) / sp)
    for k in range(n):
        o = P(torus('link', (0, 0, -k * sp - .07), .07, .02, m, (math.radians(90), 0, math.radians(90) * (k % 2)), 20), e); o.scale = (1, 1.35, 1)
    if shackle: o = P(torus('shackle', (0, 0, -n * sp - .16), .14, .032, m, (math.radians(90), 0, math.radians(90 * (n % 2))), 28), e); inkhull(o, ink, .01)
    for f in range(1, nfr + 1, 3):
        tt = (f - 1) / FPS; e.rotation_euler = (.03 * math.sin(tt * 1.3 + ph), .05 * math.sin(tt * 1.7 + ph), 0); e.keyframe_insert('rotation_euler', frame=f)
    return e
def slab_floor(name, c1, c2, mortar, scale=1.0, bw=1.3, rh=.9):
    """Big flagstones on the floor (XY), two close tones, dark joints, with darker wet patches; toon plus self-light."""
    m = bpy.data.materials.new(name); nt = nodes(m); tc = N(nt, 'ShaderNodeTexCoord'); br = N(nt, 'ShaderNodeTexBrick'); L(nt, tc.outputs['Object'], br.inputs['Vector'])
    br.inputs['Color1'].default_value = (*vivid(c1, 1.2), 1); br.inputs['Color2'].default_value = (*vivid(c2, 1.2), 1); br.inputs['Mortar'].default_value = (*mortar, 1)
    br.inputs['Scale'].default_value = scale; br.inputs['Mortar Size'].default_value = .03; br.inputs['Mortar Smooth'].default_value = 0
    br.inputs['Brick Width'].default_value = bw; br.inputs['Row Height'].default_value = rh
    nz = N(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .35; nz.inputs['Detail'].default_value = 1; L(nt, tc.outputs['Object'], nz.inputs['Vector'])
    c = mixrgb(nt, maprange(nt, nz.outputs['Fac'], .56, .565), br.outputs['Color'], tuple(v * .72 for v in vivid(c2, 1.2)))
    c = mixrgb(nt, mth(nt, 'LESS_THAN', br.outputs['Fac'], .5), c, br.outputs['Color'])    # joints stay crisp over the patches
    t = N(nt, 'ShaderNodeBsdfToon'); t.inputs['Size'].default_value = .62; t.inputs['Smooth'].default_value = .03; L(nt, c, t.inputs['Color'])
    finish(nt, addsh(nt, t.outputs[0], emission(nt, c, .38))); return m
def cracks(rnd, mat, n, xr, yr, z=.012, seg=(3, 5)):
    for k in range(n):
        x, y = rnd.uniform(*xr), rnd.uniform(*yr); a = rnd.uniform(0, math.pi)
        for j in range(rnd.randint(*seg)):
            l_ = rnd.uniform(.22, .45); a += rnd.uniform(-.7, .7)
            c = plane('crack', (x + math.cos(a) * l_ / 2, y + math.sin(a) * l_ / 2, z), l_, rnd.uniform(.03, .05), mat); c.rotation_euler[2] = a; c.visible_shadow = False
            x, y = x + math.cos(a) * l_, y + math.sin(a) * l_
            if rnd.random() < .35:                                                    # a short branch
                b_ = a + rnd.choice((-1, 1)) * rnd.uniform(.6, 1.1); bl = l_ * .6
                c = plane('crack', (x + math.cos(b_) * bl / 2, y + math.sin(b_) * bl / 2, z), bl, .025, mat); c.rotation_euler[2] = b_; c.visible_shadow = False
def wall_stones(rnd, ink, mats, n, xr, zr, y, avoid):
    """Single stones standing proud of the wall face, so the wall reads as built of blocks with real depth."""
    for k in range(n):
        x, z = rnd.uniform(*xr), rnd.uniform(*zr)
        if any(a[0] <= x <= a[1] and a[2] <= z <= a[3] for a in avoid): continue
        w, h = rnd.uniform(.6, 1.05), rnd.uniform(.32, .46); o = box('stone', (x, y - .05, z), (w, .14, h), mats[k % len(mats)]); o.visible_shadow = False; inkhull(o, ink, .02)
def melt_block(sh, rnd, cam, ink, nfr, t, x=1.3, y=3.2, z=1.55):
    """The block at x = 1.3 sags like wax under purple goo: shape-key sag, stone turning purple, drips running down the wall,
    a puddle spreading at the foot of the wall, bubbles, fumes and a purple light."""
    stone = (.2, .46, .58)
    m = bpy.data.materials.new('meltblock'); nt = nodes(m); val = N(nt, 'ShaderNodeValue'); val.outputs[0].default_value = 0.0
    c = mixrgb(nt, val.outputs[0], vivid(stone, 1.15), (.46, .1, 1.0)); tn = N(nt, 'ShaderNodeBsdfToon'); tn.inputs['Size'].default_value = .62; L(nt, c, tn.inputs['Color'])
    finish(nt, addsh(nt, tn.outputs[0], emission(nt, c, mth(nt, 'ADD', .42, mth(nt, 'MULTIPLY', val.outputs[0], .9)))))
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=5, use_grid_fill=True)
    bmesh.ops.scale(bm, vec=(.72, .3, .44), verts=bm.verts); blk = _mesh_obj('meltblock', bm, (x, y - .12, z), m); inkhull(blk, ink, .022)
    recess = box('recess', (x, y - .005, z), (.66, .02, .4), emit_mat('recess', (.01, .03, .05), 1)); recess.visible_shadow = False
    blk.shape_key_add(name='Basis', from_mix=False); kb = blk.shape_key_add(name='melt', from_mix=False)
    for i, v in enumerate(blk.data.vertices):
        vx, vy, vz = v.co; u = (vz + .22) / .44; cx = 1 - .45 * (vx / .36) ** 2
        kb.data[i].co = (vx * (1 + .28 * (1 - u)), vy - .16 * (1 - u) ** 1.5 - .02, vz - .3 * u * cx - .07 * (1 - u) * cx - .04)
    f0 = fr(t)
    for df, v in ((0, 0.0), (6, .25), (14, .62), (24, .9), (34, 1.0)): kb.value = v; kb.keyframe_insert('value', frame=f0 + df)
    kb.value = 0.0; kb.keyframe_insert('value', frame=1)
    for df, v in ((0, 0.0), (8, .55), (20, 1.0)): val.outputs[0].default_value = v; val.outputs[0].keyframe_insert('default_value', frame=f0 + df)
    goo = toon_mat('goo', (.42, .07, .95), .75); goo2 = emit_mat('goohot', (.6, .32, 1.0), 2.2); shine = emit_mat('gooshine', (1, .9, 1), 2.0)
    for k in range(7):                                                            # blobs bubbling out over the block's face
        bx, bz = x + rnd.uniform(-.32, .32), z + rnd.uniform(-.2, .12); b = ball('gooblob', (bx, y - .3 - rnd.uniform(0, .05), bz), rnd.uniform(.07, .13), goo if k % 3 else goo2)
        b.visible_shadow = False; inkhull(b, ink, .01); scale_pop(b, f0 + 2 + k * 2)
        b.keyframe_insert('location', frame=f0 + 12 + k * 2); b.location.z -= .22 * (1.2 - (bz - z + .2)); b.keyframe_insert('location', frame=f0 + 34)
        if k % 2 == 0: s = ball('shine', (bx - .03, y - .42, bz + .04), .025, shine); s.visible_shadow = False; scale_pop(s, f0 + 4 + k * 2)
    for k in range(5):                                                            # drips: a drop slides down the wall, leaving a goo streak
        dx = x + (-.3 + k * .15) + rnd.uniform(-.04, .04); d0 = f0 + 8 + k * 4 + rnd.randint(0, 4); z0 = z - .2; dur = rnd.randint(16, 26); zend = rnd.uniform(.05, .5) if k % 2 else .04
        dr = ball('drip', (dx, y - .17, z0), .065, goo2 if k % 2 else goo); dr.scale = (0, 0, 0); dr.keyframe_insert('scale', frame=max(1, d0 - 1))
        dr.scale = (1, 1, 1.5); dr.keyframe_insert('scale', frame=d0); dr.keyframe_insert('location', frame=d0); dr.location.z = zend; dr.keyframe_insert('location', frame=d0 + dur)
        st_ = cyl('streak', (0, 0, 0), .04, 1.0, goo, 10); st_.data.transform(Matrix.Translation((0, 0, -.5))); st_.location = (dx, y - .16, z0)
        st_.scale = (1, 1, 0); st_.keyframe_insert('scale', frame=d0); st_.scale = (1, 1, z0 - zend); st_.keyframe_insert('scale', frame=d0 + dur); st_.visible_shadow = False
    pud = cyl('goopuddle', (x, y - .45, .012), .55, .02, goo2, 40); pud.scale = (0, 0, 0); pud.keyframe_insert('scale', frame=f0 + 14)
    pud.scale = (1.0, .45, 1); pud.keyframe_insert('scale', frame=f0 + 30); pud.scale = (1.25, .55, 1); pud.keyframe_insert('scale', frame=f0 + 60); pud.visible_shadow = False
    rim = cyl('gooedge', (x, y - .45, .006), .6, .012, goo, 40); rim.scale = (0, 0, 0); rim.keyframe_insert('scale', frame=f0 + 14)
    rim.scale = (1.0, .45, 1); rim.keyframe_insert('scale', frame=f0 + 30); rim.scale = (1.25, .55, 1); rim.keyframe_insert('scale', frame=f0 + 60)
    bub = emit_mat('goobub', (.75, .55, 1), 2.4)
    for k in range(8):
        b = ball('bubble', (x + rnd.uniform(-.5, .5), y - .45 + rnd.uniform(-.15, .15), .04), .045, bub); ph = rnd.uniform(0, 1); b.visible_shadow = False
        for f in range(1, nfr + 1, 2): u = (((f - 1) / FPS + ph) % .7) / .7; k_ = 0 if f < f0 + 30 else math.sin(u * math.pi); b.scale = (k_,) * 3; b.keyframe_insert('scale', frame=f)
    lt = link_light('goolight', 'POINT', (x, y - .9, z - .2), (.55, .2, 1.0), 0, .2)
    for f in range(1, nfr + 1, 2):
        u = (f - f0) / 20.0; lt.data.energy = 0 if u < 0 else min(1, u) * (70 + 15 * math.sin(f * .4)); lt.data.keyframe_insert('energy', frame=f)
    hl = halo((x, y - .5, z - .1), 1.0, (.5, .25, 1.0), .7, cam); scale_pop(hl, f0 + 6, 1.0, 1.25, 10)
    puffs(rnd, cam, 4, ((x - .4, x + .4), (y - .5, y - .35), (z - .1, z + .2)), (.12, .2), (.55, .35, 1.0), .8, 1.1, nfr, ink, grow=t + .4)


# ---------------------------------------------------------------- the prison hall
def set_prison(sh, rnd, cam, nfr, ink):
    """The warden's prison hall: deep teal-blue stone, a barred corridor receding behind the cast (left of centre), cells, wall
    torches with warm flickering light against the cold stone, cracked flagstones, hanging chains."""
    LIVE['nfr'] = nfr
    W = brick_mat('pwall', (.07, .27, .4), 1.1, .5, .42); Wd = brick_mat('pwalld', (.05, .2, .32), 1.1, .5, .38)
    stones = [toon_mat('pst%d' % k, c, .42) for k, c in enumerate(((.08, .28, .4), (.07, .25, .37), (.1, .31, .43)))]
    quoin = toon_mat('pquoin', (.18, .44, .56), .42); dark = toon_mat('pdark', (.03, .1, .15), .3)
    fl = plane('floor', (0, 0, 0), 80, 80, slab_floor('pfloor', (.16, .3, .36), (.13, .26, .32), (.04, .09, .12), .8))
    OPEN = (-2.1, .5, 3.6)                                                         # the corridor mouth: x from, x to, height
    YW = 3.2                                                                        # the back wall's face
    for nm, cx, w, cz, h in (('bwall_l', (-12 + OPEN[0]) / 2, 12 + OPEN[0], 3.2, 6.4), ('bwall_r', (OPEN[1] + 12) / 2, 12 - OPEN[1], 3.2, 6.4),
                             ('bwall_top', (OPEN[0] + OPEN[1]) / 2, OPEN[1] - OPEN[0], (OPEN[2] + 6.4) / 2, 6.4 - OPEN[2])):
        o = box(nm, (cx, YW + .3, cz), (w, .6, h), W); o.visible_shadow = False
    plinth = box('plinth', (0, YW - .08, .2), (24, .2, .4), stones[1]); plinth.visible_shadow = False; inkhull(plinth, ink, .02)
    for s_ in (-1, 1):                                                              # side walls of the hall (seen in wide shots)
        o = box('sidewall', (s_ * 6.8, -3, 3.2), (.6, 13, 6.4), W); o.visible_shadow = False
    ceil = box('ceiling', (0, -3, 6.2), (14, 13.2, .4), dark); ceil.visible_shadow = False
    for yb in (-6, -3, 0, 2.6):                                                    # heavy stone ribs across the ceiling
        o = box('rib', (0, yb, 5.75), (14, .5, .6), stones[0]); o.visible_shadow = False; inkhull(o, ink, .04)
    # the corridor mouth: quoins, a lintel with a keystone
    for k in range(7):
        z = .25 + k * .5
        for xx, s_ in ((OPEN[0], -1), (OPEN[1], 1)):
            q = box('quoin', (xx + s_ * (.18 if k % 2 else .28), YW - .07, z), (.36 if k % 2 else .56, .18, .46), quoin); q.visible_shadow = False; inkhull(q, ink, .022)
    li = box('lintel', ((OPEN[0] + OPEN[1]) / 2, YW - .09, OPEN[2] + .22), (OPEN[1] - OPEN[0] + .9, .22, .44), quoin); inkhull(li, ink, .025); li.visible_shadow = False
    ks = box('keystone', ((OPEN[0] + OPEN[1]) / 2, YW - .14, OPEN[2] + .28), (.42, .3, .66), toon_mat('pkey', (.22, .5, .62), .44)); inkhull(ks, ink, .025)
    # the corridor: walls, low ceiling, torches and cells receding into teal haze, a warm glow at the far end
    YE = 24.0
    for xx, s_ in ((OPEN[0], -1), (OPEN[1], 1)):
        o = box('corrwall', (xx + s_ * .3, (YW + YE) / 2, 2.2), (.6, YE - YW, 4.4), Wd); o.visible_shadow = False
    o = box('corrceil', ((OPEN[0] + OPEN[1]) / 2, (YW + YE) / 2, OPEN[2] + .2), (OPEN[1] - OPEN[0] + 1.2, YE - YW, .4), dark); o.visible_shadow = False
    for k, yy in enumerate(range(int(YW) + 3, int(YE), 3)):
        o = box('corrrib', ((OPEN[0] + OPEN[1]) / 2, yy, OPEN[2] - .1), (OPEN[1] - OPEN[0], .35, .35), stones[0]); inkhull(o, ink, .03); o.visible_shadow = False
    endw = box('corrend', ((OPEN[0] + OPEN[1]) / 2, YE + .2, 2.2), (OPEN[1] - OPEN[0], .4, 4.4), Wd)
    gate = box('endglow', ((OPEN[0] + OPEN[1]) / 2, YE - .02, 1.2), (1.1, .04, 2.2), emit_mat('endglow', (1.0, .6, .25), 2.5))
    for i in range(5): o = cyl('endbar', ((OPEN[0] + OPEN[1]) / 2 - .44 + i * .22, YE - .1, 1.2), .03, 2.2, toon_mat('ciron', (.12, .14, .19), .22), 8)
    halo(((OPEN[0] + OPEN[1]) / 2, YE - .4, 1.3), 1.8, (1.0, .55, .2), .55, cam)
    for k, yy in enumerate((7.0, 11.5, 16.0, 20.5)):
        torch(OPEN[0], yy, 2.1, -math.pi / 2, cam, rnd, nfr, ink, 130)                   # on the left corridor wall, facing +x
        if k % 2 == 0: torch(OPEN[1], yy + 2.2, 2.1, math.pi / 2, cam, rnd, nfr, ink, 110)
        light_pool((OPEN[0] + OPEN[1]) / 2 - .4, yy, 1.1, (1.0, .5, .18), .35)
    for k, yy in enumerate((9.2, 13.7, 18.2)):
        cell_door(OPEN[0], yy, -math.pi / 2, ink, rnd, nfr, 1.1, 2.2, eyes=(k == 0))
        cell_door(OPEN[1], yy + 1.6, math.pi / 2, ink, rnd, nfr, 1.1, 2.2)
    # the back wall: proud stones, torches, cells, wall shackles, a small barred window with a cold beam
    avoid = [(OPEN[0] - .7, OPEN[1] + .7, 0, OPEN[2] + .7), (.85, 1.75, 1.2, 1.9), (1.6, 2.6, 1.5, 3.3), (-3.6, -2.4, 1.5, 3.3), (3.0, 4.9, 0, 2.9), (-5.7, -3.8, 0, 2.9), (1.4, 2.6, 4.0, 5.2)]
    wall_stones(rnd, ink, stones, 26, (-6.4, 6.4), (.6, 4.6), YW, avoid)
    melt_t = opt(sh, 'melt')
    if melt_t is not None: melt_block(sh, rnd, cam, ink, nfr, melt_t)
    else: o = box('block', (1.3, YW - .08, 1.55), (.72, .3, .44), toon_mat('pblock', (.2, .46, .58), .42)); inkhull(o, ink, .022)
    torch(2.05, YW, 2.3, 0, cam, rnd, nfr, ink, 220); torch(-3.0, YW, 2.3, 0, cam, rnd, nfr, ink, 200); torch(OPEN[0], 3.9, 2.2, -math.pi / 2, cam, rnd, nfr, ink, 160)
    light_pool(2.05, YW - .8, 1.5, (1.0, .5, .18), .6); light_pool(-3.0, YW - .8, 1.5, (1.0, .5, .18), .6); light_pool(-1.4, 3.9, 1.1, (1.0, .5, .18), .5)
    cell_door(3.95, YW, 0, ink, rnd, nfr, 1.3, 2.35); cell_door(-4.75, YW, 0, ink, rnd, nfr, 1.3, 2.35, eyes=True)
    for s_ in (-1, 1):
        for yy in (-1.5, -5.0): torch(s_ * 6.5, yy, 2.15, s_ * math.pi / 2, cam, rnd, nfr, ink, 90); cell_door(s_ * 6.5, yy - 1.8, s_ * math.pi / 2, ink, rnd, nfr, 1.3, 2.35)
    iron = toon_mat('wiron', (.2, .23, .3), .25)
    for xx in (3.0, -2.45):                                                        # wall shackles: ring plates with a short chain each
        for dx in (-.25, .25):
            p_ = box('ringplate', (xx + dx, YW - .03, 1.95), (.14, .06, .14), iron); inkhull(p_, ink, .01); chain(xx + dx, YW - .12, 1.9, 1.25, ink, nfr, dx * 7)
    win = box('pwin', (2.0, YW - .02, 4.6), (.8, .06, .6), emit_mat('pwinsky', (.45, .85, 1.0), 2.2)); win.visible_shadow = False
    for i in range(4): o = cyl('pwinbar', (1.7 + i * .2, YW - .08, 4.6), .03, .62, iron, 8); inkhull(o, ink, .008)
    o = box('pwinsill', (2.0, YW - .12, 4.27), (1.0, .26, .12), quoin); inkhull(o, ink, .015)
    beam = cyl('coldbeam', (0, 0, 0), .32, 1, shaft_mat((.5, .9, 1.0), 1.0, .14), 12, r2=.65)
    a, b = Vector((2.0, YW - .2, 4.5)), Vector((1.0, .8, 0.0)); d = b - a; beam.location = (a + b) / 2; beam.scale = (1, 1, d.length)
    beam.rotation_mode = 'QUATERNION'; beam.rotation_quaternion = d.to_track_quat('Z', 'Y'); beam.visible_shadow = False
    # hanging chains framing the cast (top of frame), and floor dressing kept clear of the cast
    for (x, y, zb, ph) in ((-1.55, 1.6, 2.7, 0), (1.85, 1.2, 3.1, 1.3), (-1.1, 2.4, 3.4, 2.2), (2.6, -.4, 3.6, 3.1), (-2.6, -.8, 3.3, 4.0)):
        chain(x, y, 5.5, zb, ink, nfr, ph)
    crk = toon_mat('pcrack', (.02, .06, .08), .2); cracks(rnd, crk, 14, (-5.5, 5.5), (-3, 3), seg=(3, 6))
    cracks(random.Random(3), crk, 3, (.8, 1.8), (2.2, 2.9), seg=(4, 6))
    pud = toon_mat('ppuddle', (.25, .55, .65), .65)
    for (x, y, r) in ((-1.9, -.6, .5), (1.7, .9, .35), (-.6, 2.2, .45)): o = cyl('puddle', (x, y, .008), r, .004, pud, 24); o.scale = (1, .5, 1); o.visible_shadow = False
    rub = [toon_mat('prub%d' % k, c, .35) for k, c in enumerate(((.16, .34, .42), (.22, .44, .52)))]
    for k in range(40):
        x, y = rnd.uniform(-5.5, 5.5), rnd.uniform(-3, 3.0)
        if abs(x) < 1.3 and y < 2.0: continue
        r = rnd.uniform(.04, .12); o = ball('rubble', (x, y, r * .4), r, rub[k % 2], ico=1); o.scale = (1, rnd.uniform(.6, 1), .6); o.visible_shadow = False
        if r > .09: inkhull(o, ink, .008)
    straw = toon_mat('straw', (.85, .66, .22), .4)
    for (x, y) in ((-3.9, 2.6), (3.3, 2.7), (-4.7, 1.9)):
        for j in range(16): o = cyl('straw', (x + rnd.uniform(-.4, .4), y + rnd.uniform(-.25, .25), .02), .012, rnd.uniform(.25, .45), straw, 4, (math.radians(88), 0, rnd.uniform(0, 3.14)))
    bk = cyl('bucket', (2.9, 2.5, .22), .22, .44, toon_mat('pbucket', (.42, .26, .14), .35), 16, r2=.26, sm=True); inkhull(bk, ink, .015)
    torus('bucketband', (2.9, 2.5, .36), .25, .02, iron, (0, 0, 0), 24); torus('bucketband', (2.9, 2.5, .1), .225, .02, iron, (0, 0, 0), 24)
    motes(rnd, (1.0, .6, .25), 8, 30, ((-3.5, 3.5), (1.5, 3.0), (1.2, 3.6)), (.8, 1.8), nfr)      # embers off the torches
    motes(rnd, (.6, .95, 1.0), 3, 40, ((-2.5, 2.5), (-.5, 3), (.3, 4.5)), (.2, .5), nfr)          # cold dust in the air
    veils(rnd, cam, mist_mat((.2, .5, .58), .4, .35), 4, ((-4, 4), (2.2, 3.0), (.15, .35)), (3, 5), 0, nfr)      # low mist along the wall foot
    bars_t = opt(sh, 'bars')
    if bars_t is not None: bars_slam(sh, rnd, cam, ink, bars_t, -.6)


# ---------------------------------------------------------------- the toilet stall
def toilet(e, ink, rnd):
    """A big funny white cartoon toilet facing the camera, built round its parent e (at the origin): bowl front at y = -0.45,
    seat rim at z ~ 0.97, raised lid and a fat tank behind. Returns (lid, tank lid, seat) for the shake."""
    white = toon_mat('porcelain', (.93, .96, 1.0), .6); white2 = toon_mat('porcelain2', (.86, .92, 1.0), .55); chrome = toon_mat('chrome', (.68, .78, .86), .55)
    water = emit_mat('water', (.35, .78, .95), 1.0)
    o = P(cyl('loo_foot', (0, .08, .03), .5, .06, white2, 32, sm=True), e); o.scale = (1, .8, 1); inkhull(o, ink, .02)
    o = P(cyl('loo_ped', (0, .08, .3), .44, .5, white, 32, r2=.33, sm=True), e); o.scale = (1, .78, 1); inkhull(o, ink, .025)
    o = P(cyl('loo_bowl', (0, 0, .73), .5, .46, white, 40, r2=.74, sm=True), e); o.scale = (1, .6, 1); inkhull(o, ink, .028)
    o = P(cyl('loo_water', (0, 0, .962), .6, .01, water, 32), e); o.scale = (1, .58, 1); o.visible_shadow = False
    seat = P(torus('loo_seat', (0, 0, TOILET_RIM), .66, .09, white, (0, 0, 0), 48), e); seat.scale = (1, .63, 1); inkhull(seat, ink, .02)
    lid = P(cyl('loo_lid', (0, .52, 1.45), .7, .08, white, 40, rot=(math.radians(-96), 0, 0), sm=True), e); lid.scale = (1, .66, 1); inkhull(lid, ink, .025)
    for s_ in (-1, 1): P(cyl('hinge', (s_ * .25, .47, 1.0), .05, .14, chrome, 12, rot=(0, math.radians(90), 0)), e)
    tank = P(box('loo_tank', (0, .86, 1.58), (1.62, .5, .9), white), e); bv = tank.modifiers.new('bevel', 'BEVEL'); bv.width = .1; bv.segments = 3; inkhull(tank, ink, .03)
    tl = P(box('loo_tanklid', (0, .84, 2.09), (1.74, .6, .12), white2), e); bv = tl.modifiers.new('bevel', 'BEVEL'); bv.width = .04; bv.segments = 2; inkhull(tl, ink, .022)
    o = P(cyl('flushbase', (-.6, .59, 1.88), .06, .06, chrome, 12, rot=(math.radians(90), 0, 0)), e); inkhull(o, ink, .01)
    o = P(box('flushlever', (-.47, .55, 1.88), (.26, .04, .05), chrome), e); inkhull(o, ink, .01)
    o = P(cyl('loo_pipe', (0, .62, 1.06), .1, .26, chrome, 14), e); inkhull(o, ink, .012)
    for s_ in (-1, 1): o = P(ball('boltcap', (s_ * .38, -.12, .07), .06, white2), e); o.scale = (1, 1, .7); inkhull(o, ink, .01)
    for k in range(2):                                                             # a spare roll stack on the tank lid
        r_ = P(cyl('spareroll', (.64 - k * .02, .86, 2.24 + k * .25), .14, .24, white, 20, sm=True), e); inkhull(r_, ink, .012)
        P(cyl('sparehole', (.64 - k * .02, .86, 2.37 + k * .25), .05, .01, toon_mat('card', (.6, .42, .26), .4), 12), e)
    return lid, tl, seat
def set_toilet(sh, rnd, cam, nfr, ink):
    """The joke of the video: a prison bathroom stall. Pale teal tiles, a big white toilet facing the camera, a paper roll beside the
    tank, a small barred window throwing a light shaft on the sitter, a red OCCUPIED sign, tally marks scratched by the tank."""
    LIVE['nfr'] = nfr
    tile, tile_d = (LIN((150, 222, 212)), LIN((92, 168, 164))), (LIN((52, 168, 166)), LIN((28, 116, 118)))
    plane('floor', (0, 0, 0), 30, 30, grid_mat('lfloor', LIN((196, 232, 226)), LIN((112, 164, 166)), 1.5))
    stall = grp((0, 0, 0), 0, 'stall'); YW = 1.12                                     # the back wall's face, just behind the tank
    o = P(box('lwall', (0, YW + .15, 2.6), (10, .3, 5.2), grid_mat('lwall', tile[0], tile[1], 2.4, wall=True)), stall); o.visible_shadow = False
    o = P(box('lwains', (0, YW - .02, .6), (10, .05, 1.2), grid_mat('lwains', tile_d[0], tile_d[1], 2.4, wall=True)), stall); o.visible_shadow = False
    o = P(box('lband', (0, YW - .04, 1.22), (10, .06, .08), emit_mat('lband', LIN((236, 248, 244)), 1)), stall); o.visible_shadow = False
    metal, metal2, chrome = toon_mat('partition', LIN((44, 150, 140)), .42), toon_mat('partition2', LIN((30, 112, 108)), .36), toon_mat('chrome', (.68, .78, .86), .55)
    for s_ in (-1, 1):                                                              # the stall partitions, on little legs, with a chrome top rail
        o = P(box('partition', (s_ * 1.5, .0, 1.45), (.07, 2.25, 2.55), metal), stall); inkhull(o, ink, .025)
        o = P(box('partrail', (s_ * 1.5, .0, 2.76), (.12, 2.3, .07), chrome), stall); inkhull(o, ink, .012)
        for yy in (-1.0, 1.0): P(cyl('partleg', (s_ * 1.5, yy, .09), .035, .18, chrome, 10), stall)
        for zz in (.6, 2.3): P(box('partbolt', (s_ * 1.46, -1.05, zz), (.05, .05, .1), metal2), stall)
    o = P(tube_curve('pipe', [(-5, YW - .12, 4.5), (0, YW - .12, 4.5), (5, YW - .12, 4.5)], .07, chrome, ink), stall)
    o = P(tube_curve('pipe2', [(-1.15, YW - .12, 4.5), (-1.15, YW - .12, 3.0), (-1.15, YW - .12, 2.3)], .05, chrome, ink), stall)
    # the window: barred, bright, throwing a warm light shaft down onto the sitter
    win = grp((-.72, YW, 3.35), 0, 'window'); win.parent = stall
    o = P(box('winframe', (0, -.04, 0), (.86, .1, .66), metal2), win); inkhull(o, ink, .02)
    o = P(box('winsky', (0, -.1, 0), (.7, .02, .5), emit_mat('winsky', (1.0, .95, .78), 3.0)), win); o.visible_shadow = False
    for i in range(4): o = P(cyl('winbar', (-.27 + i * .18, -.14, 0), .025, .56, toon_mat('wbar', (.14, .16, .2), .25), 8), win); inkhull(o, ink, .008)
    o = P(box('winsill', (0, -.14, -.36), (.98, .2, .08), toon_mat('sill', LIN((222, 240, 236)), .5)), win); inkhull(o, ink, .012)
    a, b = Vector((-.72, YW - .2, 3.3)), Vector((.15, -.25, .55)); d = b - a
    beam = cyl('shaft', (0, 0, 0), .32, 1, shaft_mat((1.0, .94, .72), 1.0, .22), 12, r2=.95); beam.location = (a + b) / 2; beam.scale = (1, 1, d.length)
    beam.rotation_mode = 'QUATERNION'; beam.rotation_quaternion = d.to_track_quat('Z', 'Y'); beam.visible_shadow = False
    sp = link_light('windowsun', 'SPOT', (-.72, YW - .35, 3.3), (1.0, .92, .74), 420, .15); sp.data.spot_size = math.radians(42); sp.data.spot_blend = .35
    sp.rotation_mode = 'QUATERNION'; sp.rotation_quaternion = (Vector((.1, -.2, 1.2)) - Vector(sp.location)).to_track_quat('-Z', 'Y')
    light_pool(.1, -.35, .9, (1.0, .92, .66), .4)
    motes(rnd, (1, .95, .8), 4, 40, ((-.6, .4), (-.2, .9), (.8, 3.0)), (-.4, .3), nfr, radius=.01)       # dust dancing in the shaft
    # the OCCUPIED sign, hanging from a nail on a string (swings when the stall shakes)
    sign = grp((.62, YW - .05, 3.0), 0, 'sign'); sign.parent = stall
    o = P(box('signplate', (0, -.03, -.27), (1.02, .05, .3), toon_mat('signred', LIN((222, 36, 46)), .55)), sign); inkhull(o, ink, .02)
    o = P(box('signedge', (0, -.058, -.27), (.94, .01, .23), emit_mat('signedge', LIN((255, 236, 226)), 1.0)), sign); o.visible_shadow = False
    o = P(box('signin', (0, -.064, -.27), (.9, .01, .19), emit_mat('signin', LIN((206, 24, 36)), 1.0)), sign); o.visible_shadow = False
    cu = bpy.data.curves.new('signtext', 'FONT'); cu.body = 'OCCUPIED'; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.size = .15; cu.extrude = .004
    for fp in ('/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'):
        try: cu.font = bpy.data.fonts.load(fp, check_existing=True); break
        except Exception: pass
    tx = bpy.data.objects.new('signtext', cu); bpy.context.scene.collection.objects.link(tx); tx.data.materials.append(emit_mat('signtext', (1, 1, 1), 1.3))
    tx.parent = sign; tx.location = (0, -.075, -.275); tx.rotation_euler = (math.radians(90), 0, 0); tx.visible_shadow = False
    for s_ in (-1, 1): P(tube_curve('string', [(0, -.02, 0), (s_ * .22, -.02, -.06), (s_ * .42, -.02, -.12)], .008, toon_mat('string', (.2, .15, .12), .3)), sign)
    P(ball('nail', (0, -.02, 0), .025, chrome), sign)
    # tally marks scratched on the wall left of the tank (days in here)
    tm = toon_mat('tally', LIN((40, 92, 96)), .35)
    for gidx in range(3):
        for j in range(4): o = P(box('tally', (-1.24 + gidx * .26 + j * .045, YW - .01, 2.32 - gidx * .0), (.018, .01, .2), tm), stall)
        o = P(box('tally', (-1.17 + gidx * .26, YW - .015, 2.32), (.24, .01, .018), tm), stall); o.rotation_euler[1] = math.radians(-35)
    # the paper roll beside the tank (spins on "paper")
    rh = grp((1.18, YW, 1.42), 0, 'rollholder'); rh.parent = stall
    o = P(box('holderplate', (0, -.02, .06), (.34, .04, .14), chrome), rh); inkhull(o, ink, .01)
    for s_ in (-1, 1): P(box('holderarm', (s_ * .15, -.14, .06), (.03, .24, .03), chrome), rh)
    roll = grp((0, -.27, 0), 0, 'roll'); roll.parent = rh
    paper = toon_mat('paper', (.98, .98, .96), .62)
    o = P(cyl('roll', (0, 0, 0), .2, .26, paper, 28, rot=(0, math.radians(90), 0), sm=True), roll); inkhull(o, ink, .014)
    P(cyl('rolltube', (0, 0, 0), .07, .27, toon_mat('card', (.6, .42, .26), .4), 16, rot=(0, math.radians(90), 0)), roll)
    for k in range(3): o = P(box('rollseam', (0, 0, 0), (.262, .012, .012), toon_mat('seam', (.72, .76, .8), .4)), roll); o.location = (0, -.2 * math.sin(k * 2.1), .2 * math.cos(k * 2.1)); o.rotation_euler[0] = k * 2.1
    sheet = bpy.data.objects.new('sheet', None); bpy.context.scene.collection.objects.link(sheet); sheet.parent = rh; sheet.location = (0, -.47, 0)
    sm_ = P(box('sheetstrip', (0, 0, -.5), (.25, .006, 1.0), paper), sheet); inkhull(sm_, ink, .006); sheet.scale = (1, 1, .3)
    # dressing: a plunger, a drain, a damp patch
    pl = grp((-1.08, .55, 0), 0, 'plunger')
    o = P(cyl('plcup', (0, 0, .07), .17, .14, toon_mat('plred', LIN((214, 40, 50)), .5), 20, r2=.1, sm=True), pl); inkhull(o, ink, .012)
    o = P(cyl('plstick', (0, 0, .55), .03, .9, toon_mat('plwood', (.62, .36, .16), .4), 10), pl); inkhull(o, ink, .008); pl.rotation_euler = (math.radians(-8), math.radians(14), 0)
    o = cyl('drain', (.75, -.75, .006), .12, .006, chrome, 20); o.visible_shadow = False
    for i in range(4): o = box('drainslot', (.75, -.81 + i * .04, .011), (.16, .012, .004), toon_mat('dslot', (.1, .14, .16), .3)); o.visible_shadow = False
    o = cyl('damp', (-.55, -.65, .004), .45, .004, toon_mat('damp', LIN((150, 204, 204)), .55), 24); o.scale = (1, .45, 1); o.visible_shadow = False
    # the toilet itself
    loo = grp((0, 0, 0), 0, 'toilet'); lid, tanklid, seat = toilet(loo, ink, rnd)
    # timed options
    t = opt(sh, 'shake')
    if t is not None:
        f0, n = fr(t), int(1.5 * FPS); rr = random.Random(11)
        for o_, amp, rot in ((stall, .035, .012), (loo, .02, .015)):
            o_.keyframe_insert('location', frame=max(1, f0 - 1)); o_.keyframe_insert('rotation_euler', frame=max(1, f0 - 1))
            for j in range(0, n, 1):
                k = amp * (.4 + .6 * math.sin(math.pi * min(1, j / 6)) if j < 6 else amp * (1 - (j - 6) / (n - 6)) ** .7)
                o_.location = (rr.uniform(-k, k), rr.uniform(-k, k) * .3, rr.uniform(-k, k) * .5); o_.rotation_euler = (0, rr.uniform(-rot, rot) * k / amp, rr.uniform(-rot, rot) * .5 * k / amp)
                o_.keyframe_insert('location', frame=f0 + j); o_.keyframe_insert('rotation_euler', frame=f0 + j)
            o_.location = (0, 0, 0); o_.rotation_euler = (0, 0, 0); o_.keyframe_insert('location', frame=f0 + n); o_.keyframe_insert('rotation_euler', frame=f0 + n)
        sign.keyframe_insert('rotation_euler', frame=max(1, f0 - 1))                   # the sign swings on its nail and settles
        for j in range(0, n + 30, 2): sign.rotation_euler[1] = .35 * math.sin(j * .45) * math.exp(-j / 28) * min(1, j / 4); sign.keyframe_insert('rotation_euler', frame=f0 + j)
        for o_, a_ in ((lid, .06), (tanklid, .05)):                                    # the lid and the tank lid clatter
            z0 = o_.location.z; o_.keyframe_insert('location', frame=max(1, f0 - 1))
            for j in range(0, n, 2): o_.location.z = z0 + (a_ if (j // 2) % 2 == 0 else 0) * (1 - j / n); o_.keyframe_insert('location', frame=f0 + j)
            o_.location.z = z0; o_.keyframe_insert('location', frame=f0 + n)
        lm = emit_mat('shakeline', (.04, .05, .08), 1)                                 # cartoon shake lines beside the tank and the partitions' tops
        for (x, z, s_) in ((-1.05, 1.75, -1), (1.05, 1.75, 1), (-1.08, 2.3, -1), (1.02, 2.55, 1)):
            for j in range(2):
                ln = tube_curve('shakeline', [(x + s_ * j * .1, -.1, z - .17), (x + s_ * (j * .1 + .05), -.1, z), (x + s_ * j * .1, -.1, z + .17)], .014, lm)
                ln.scale = (0, 0, 0); ln.keyframe_insert('scale', frame=max(1, f0 - 1))
                for jj in range(0, n, 3): ln.scale = (1, 1, 1) if (jj // 3 + j) % 2 == 0 else (.7, .7, .7); ln.keyframe_insert('scale', frame=f0 + jj)
                ln.scale = (0, 0, 0); ln.keyframe_insert('scale', frame=f0 + n)
        dm = emit_mat('dust', (.85, .95, .95), 1.2)
        for k in range(26):                                                            # dust shaken loose from the partition tops
            x, y = rnd.choice((-1, 1)) * rnd.uniform(.4, 1.45), rnd.uniform(-.8, .9); d_ = ball('dust', (x, y, 2.8), rnd.uniform(.012, .025), dm, ico=1); d_.visible_shadow = False
            s0 = f0 + rnd.randint(0, n - 10); d_.scale = (0, 0, 0); d_.keyframe_insert('scale', frame=max(1, s0 - 1)); d_.scale = (1, 1, 1); d_.keyframe_insert('scale', frame=s0)
            d_.keyframe_insert('location', frame=s0); d_.location.z = rnd.uniform(.2, 1.4); d_.location.x += rnd.uniform(-.15, .15); d_.keyframe_insert('location', frame=s0 + rnd.randint(18, 30))
    t = opt(sh, 'paper')
    if t is not None:
        f0 = fr(t); ang = 0.0; roll.keyframe_insert('rotation_euler', frame=max(1, f0 - 1)); sheet.keyframe_insert('scale', frame=max(1, f0 - 1))
        for j in range(0, 46):
            w = 28 * min(1, j / 3) * math.exp(-max(0, j - 10) / 14); ang += w / FPS
            roll.rotation_euler[0] = -ang; roll.keyframe_insert('rotation_euler', frame=f0 + j)
            sheet.scale = (1, 1, min(1.4, .3 + ang * .2)); sheet.keyframe_insert('scale', frame=f0 + j)
            sheet.rotation_euler[0] = .25 * math.sin(j * .6) * math.exp(-j / 20); sheet.keyframe_insert('rotation_euler', frame=f0 + j)
        pile = cyl('paperpile', (1.18, YW - .6, .03), .26, .06, paper, 20, sm=True); pile.scale = (0, 0, 0); pile.keyframe_insert('scale', frame=f0 + 10)
        pile.scale = (1.0, .7, 1); pile.keyframe_insert('scale', frame=f0 + 30); inkhull(pile, ink, .01)
    t = opt(sh, 'bars')
    if t is not None: bars_slam(sh, rnd, cam, ink, t, -.7, 4.6, 4.4)
