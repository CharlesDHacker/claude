"""OP12 (the rubber awakening): the rubber world. Loaded by tools/blender/op09_render.py like the op11 set modules.

What the show does when the hero awakens, and how it is built here (docs/op12-plan.md):
  * the ground turns to rubber: it ripples out in rings from where he lands or slaps it (a Wave modifier on a dense grid),
    it stretches up like a trampoline when he grabs it and snaps back with a wobble (a Hook pulled by an animated empty),
    and a whole section peels up like a sheet and bends back (SimpleDeform BEND, keyed with a spring);
  * every surface is toy rubber: a saturated toon colour, a hard white specular blob that slides as the camera moves, a soft
    lighter rim (rubber_mat);
  * things jiggle: roof ornaments, lanterns and props squash and stretch on a damped spring after each hit (jiggle);
  * cartoon physics: a lightning bolt grabbed and bent into a rope, a dragon swung like a jump rope, the heartbeat drums
    (white rings pulsing out), steam puffing off him when it ends.
Sets: 'skullroof' (night, fire, before the awakening), 'rubberroof' (the same roof under a bright cartoon sky, rubber),
'drumdark' (black void with the heartbeat), 'cloudsky' (above the clouds, for the giant and the jump rope).
Timed options are seconds from the shot start (the timeline resolves "@N05.2" strings):
  ripple: [t, ...] or [[t, x, y, amp], ...]   rubber rings from (x, y) (default under the cast)
  pull:   [t0, t1, x, height]                  the ground is grabbed at x and stretched up to height, then snaps back
  peel:   t                                    the slab in front of the cast peels up into a curved shield and wobbles
  jig:    [t, ...]                             every jiggly prop on the set bounces at these times
FX (shot 'fx' list): 'drums:t0:t1:bpm', 'bolt:t0', 'dragon:t0:mode' (mode fly | rope), 'steam:t0', 'shine:t0', 'popring:t'.
Naming rule: only visual descriptions here (the hero, the dragon emperor, the white form), never names.
"""
import bpy, bmesh, math, random
from mathutils import Vector

NEED = ('box', 'cyl', 'ball', 'plane', 'tube_curve', 'torus', '_mesh_obj', 'toon_mat', 'flat_mat', 'emit_mat', 'inkhull', 'puffs', 'motes',
        'FPS', 'LIN', 'nodes', 'N', 'L', 'mth', 'maprange', 'mixrgb', 'mixsh', 'addsh', 'emission', 'finish', 'vivid', '_TM', 'cone')
G = {}          # per-shot handles: the rubber ground, the jiggly props


def register(E):
    g = globals()
    for k in NEED: g[k] = E[k]
    E['SKIES']['toonday'] = dict(h=(.62, .84, 1.0), z=(.1, .32, .86), mid=((.1, (.5, .76, 1.0)),), cloud=((1, 1, 1), (.9, .93, 1), (1, 1, 1)),
                                 sun=(1, .98, .9), key=(1.0, .94, .84), kdir=(.3, -.6, -.75), ken=1.35, fill=(.72, .84, 1.0))
    E['SKYG']['toonday'] = ((0, (.7, .86, 1.0)), (.1, (.3, .6, 1.0)), (.35, (.08, .32, .86)), (.8, (.03, .14, .5)))
    E['RIMS']['toonday'] = E['LIN']((255, 250, 236))
    E['SKIES']['firenight'] = dict(h=(.5, .14, .2), z=(.03, .02, .08), mid=((.15, (.4, .1, .22)),), cloud=((.3, .12, .2), (.2, .08, .16), (.26, .1, .2)),
                                   sun=(1, .5, .3), key=(1.0, .55, .32), kdir=(-.35, -.5, -.78), ken=2.0, fill=(.4, .36, .9))
    E['SKYG']['firenight'] = ((0, (1.0, .42, .18)), (.08, (.72, .16, .2)), (.3, (.24, .06, .2)), (.8, (.03, .02, .08)))
    E['RIMS']['firenight'] = E['LIN']((255, 150, 80))
    E['SKIES']['void'] = dict(h=(.03, .02, .06), z=(0, 0, .02), mid=((.3, (.02, .01, .04)),), cloud=((.1, .1, .1),) * 3,
                              sun=(1, 1, 1), key=(.9, .9, 1.0), kdir=(.2, -.6, -.75), ken=1.4, fill=(.5, .5, .9))
    E['SKYG']['void'] = ((0, (.05, .02, .08)), (.5, (.01, .0, .03)), (1, (0, 0, 0)))
    E['RIMS']['void'] = E['LIN']((220, 220, 255))
    E['SETS'].update(skullroof=(set_skullroof, 'firenight'), rubberroof=(set_rubberroof, 'toonday'), drumdark=(set_drumdark, 'void'),
                     cloudsky=(set_cloudsky, 'toonday'))
    E['MOOD']['skullroof'] = dict(lift=(.95, .96, 1.06), gamma=(1.0, 1.0, 1.02), gain=(1.1, .98, .92), haze=(.5, .16, .2), haze_k=.35, mist=(6, 40),
                                  sat=1.25, contrast=14, vig=.55, bloom=.9)
    E['MOOD']['rubberroof'] = dict(lift=(1.0, 1.0, 1.02), gamma=(1.0, 1.0, 1.0), gain=(1.04, 1.03, 1.0), haze=(.5, .7, 1.0), haze_k=.06, mist=(16, 90),
                                   sat=1.3, contrast=14, vig=.5, bloom=.4)
    E['MOOD']['drumdark'] = dict(lift=(1.0, 1.0, 1.04), gamma=(1.0, 1.0, 1.0), gain=(1.0, 1.0, 1.04), haze=(.0, .0, .02), haze_k=.0, mist=(8, 60),
                                 sat=1.1, contrast=10, vig=.7, bloom=1.0)
    E['MOOD']['cloudsky'] = dict(E['MOOD']['rubberroof'])
    E['CAMS'].update({
        'roof_push':  ((.3, -3.0, 1.3), (.15, -2.5, 1.3), (0, 0, 1.2), (0, 0, 1.22), 28),            # he fills about 60% of the frame's height
        'roof_close': ((.25, -3.1, .95), (.1, -2.6, 1.0), (0, 0, 1.45), (0, 0, 1.5), 30),        # low hero close-up: he fills the frame like the warden shots
        'roof_low':   ((-.7, -3.2, .4), (-.45, -2.7, .5), (0, .3, 1.5), (0, .3, 1.6), 24),      # low hero push: the ground fills the bottom of frame
        'roof_wide':  ((1.4, -7.2, 2.6), (.9, -6.4, 2.3), (0, .8, 1.3), (0, .8, 1.3), 26),
        'pull_push':  ((1.0, -3.7, 1.2), (.8, -3.2, 1.3), (.3, 0, 1.2), (.3, 0, 1.35), 26),       # the grabbed ground at x ~ .7
        'peel_low':   ((-.5, -3.9, .75), (-.3, -3.4, .85), (0, .3, 1.45), (0, .3, 1.55), 24),      # low, looking up past him at the wall of floor behind
        'drum_push':  ((0, -3.4, 1.0), (0, -2.6, .95), (0, 0, .7), (0, 0, .7), 30),
        'sky_up':     ((0, -6.2, .7), (0, -5.3, 1.0), (0, 0, 2.5), (0, 0, 2.7), 24),             # looking up at the giant
        'sky_wide':   ((2.2, -12.5, 3.2), (1.6, -11.0, 3.4), (0, 0, 3.4), (0, 0, 3.4), 22),
    })
    E['FX'].update(drums=fx_drums, bolt=fx_bolt, dragon=fx_dragon, steam=fx_steam, shine=fx_shine, popring=fx_popring, capword=fx_capword, speedlines=fx_speedlines)


# ---------------------------------------------------------------- helpers
def fr(t): return 1 + int(round(float(t) * FPS))
def tlist(v):
    if v is None: return []
    return [v] if isinstance(v, (int, float, str)) else list(v)


def rubber_mat(name, col, gloss=1.0, emit=.3, rim=.35):
    """Toy rubber: saturated toon diffuse, a hard white specular blob (toon glossy), a soft lighter rim, a little self-light."""
    key = 'rub_' + name
    if key in _TM: return _TM[key]
    m = bpy.data.materials.new(key); nt = nodes(m); c = vivid(col, 1.3)
    t = N(nt, 'ShaderNodeBsdfToon'); t.inputs['Color'].default_value = (*c, 1); t.inputs['Size'].default_value = .62; t.inputs['Smooth'].default_value = .04
    gl = N(nt, 'ShaderNodeBsdfToon'); gl.component = 'GLOSSY'; gl.inputs['Color'].default_value = (gloss, gloss, gloss, 1); gl.inputs['Size'].default_value = .16; gl.inputs['Smooth'].default_value = .03
    lw = N(nt, 'ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .4
    rc = tuple(min(1.0, v * .55 + .45) for v in c)
    sh = addsh(nt, addsh(nt, t.outputs[0], gl.outputs[0]), emission(nt, c, emit))
    sh = addsh(nt, sh, mixsh(nt, mth(nt, 'MULTIPLY', maprange(nt, lw.outputs['Facing'], .55, .8), rim), N(nt, 'ShaderNodeBsdfTransparent').outputs[0], emission(nt, rc, .9)))
    finish(nt, sh); _TM[key] = m; return m


def grid(name, sx, sy, nx, ny, loc, mat):
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=nx, y_segments=ny, size=.5)
    for v in bm.verts: v.co.x *= sx; v.co.y *= sy
    o = _mesh_obj(name, bm, loc, mat, smooth=True); return o


def spring_curve(t, t0, freq=5.5, decay=4.5):
    """0 before t0; then a damped oscillation starting at 1 (for a bounce that rings out)."""
    if t < t0: return 0.0
    u = t - t0; return math.exp(-decay * u) * math.cos(2 * math.pi * freq * u)


def jiggle(o, times, nfr, amp=.22, freq=5.0, decay=4.0, base=None):
    """Squash and stretch on a damped spring after each hit: wide-and-short, then tall-and-thin, ringing out."""
    sx0, sy0, sz0 = base or tuple(o.scale)
    if not times: return
    for f in range(1, nfr + 1, 1):
        t = (f - 1) / FPS; k = sum(amp * spring_curve(t, float(ti), freq, decay) for ti in times)
        o.scale = (sx0 * (1 + k), sy0 * (1 + k), sz0 * (1 - k * 1.3)); o.keyframe_insert('scale', frame=f)


def ripple(obj, t0, x=0.0, y=0.0, amp=.12, speed=.11, width=.9, life=60, nfr=1):
    """Rubber rings running out from (x, y) across the ground and dying away."""
    w = obj.modifiers.new('ripple', 'WAVE'); w.use_x = w.use_y = True; w.use_normal = False; w.use_cyclic = False
    w.start_position_x, w.start_position_y = x - obj.location.x, y - obj.location.y
    w.time_offset = fr(t0); w.speed = speed; w.height = amp; w.width = width; w.narrowness = 1.2; w.damping_time = life * .7; w.lifetime = life; w.falloff_radius = 9.0
    return w


def pull(obj, t0, t1, x, y, height, nfr, radius=1.6):
    """The ground grabbed and stretched up like a trampoline: a rounded peak rises under his hand, holds with a wobble, then
    lets go and the rubber rings. (A vertex group with a smooth falloff round the grab point, pushed up by a Displace modifier
    whose strength is keyed; the Hook modifier first used here never moved the mesh.)"""
    vg = obj.vertex_groups.new(name='pull'); lx, ly = x - obj.location.x, y - obj.location.y
    for v in obj.data.vertices:
        d = math.hypot(v.co.x - lx, v.co.y - ly) / radius
        if d < 1: vg.add([v.index], (1 - d * d) ** 2, 'REPLACE')
    m = obj.modifiers.new('pull', 'DISPLACE'); m.direction = 'Z'; m.vertex_group = 'pull'; m.mid_level = 0.0
    for f in range(1, nfr + 1):
        t = (f - 1) / FPS
        if t < t0: z = 0
        elif t < t1: u = min(1, (t - t0) / .35); z = height * (1 - (1 - u) ** 3) + .04 * math.sin((t - t0) * 9) * height
        else: z = height * spring_curve(t, t1, 3.2, 3.0)
        m.strength = z; m.keyframe_insert('strength', frame=f)
    return m


def peel(ink, t0, nfr, hinge_y=.95, w=3.4, d=2.3, fire=True):
    """A sheet of the rubber floor peeled up into a wall behind him (between him and the dragon): it hinges on its near edge,
    whips up past upright, wobbles and settles leaning back, with waves running through it. The dragon's fire arrives as a
    stream of glowing blobs, splashes on the far side and bounces back into the sky. (The first version bent a slab with
    SimpleDeform in front of the lens: it never lifted, and a shield in front would have hidden him anyway.)"""
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=40, y_segments=30, size=.5)
    for v in bm.verts: v.co.x *= w; v.co.y = (v.co.y + .5) * d          # the sheet lies from the hinge (local y = 0) away from the camera
    sheet = _mesh_obj('peelsheet', bm, (0, hinge_y, .03), rubber_mat('peelsheet', (.5, .56, .95), .8, .35), smooth=True)
    so = sheet.modifiers.new('thick', 'SOLIDIFY'); so.thickness = .07
    wv = sheet.modifiers.new('wob', 'WAVE'); wv.use_x = False; wv.use_y = True; wv.use_cyclic = True; wv.height = .09; wv.width = .9; wv.speed = .09; wv.time_offset = fr(t0); wv.narrowness = 1.3
    inkhull(sheet, ink, .02)
    for f in range(1, nfr + 1):
        t = (f - 1) / FPS
        if t < t0: a = 0
        else: u = min(1, (t - t0) / .28); a = 78 * (1 - (1 - u) ** 2) + 22 * spring_curve(t, t0 + .28, 2.6, 3.2)
        sheet.rotation_euler = (math.radians(a), 0, 0); sheet.keyframe_insert('rotation_euler', frame=f)
    if not fire: return sheet
    hot = [emit_mat('fireball%d' % k, c, 4.0) for k, c in enumerate(((1.0, .5, .08), (1.0, .8, .2), (1.0, .3, .05)))]
    rs = random.Random(5); src, hit = Vector((2.6, 10.0, 5.2)), Vector((0, hinge_y + 1.15, 2.0))      # the fire lands on the FAR side of the wall: it shows over the top and round the edges, never in front of him
    lt = bpy.data.lights.new('firelight', 'POINT'); lt.color = (1.0, .55, .2); lt.shadow_soft_size = .8; lo = bpy.data.objects.new('firelight', lt); bpy.context.scene.collection.objects.link(lo); lo.location = (0, hinge_y + 1.2, 2.2)
    for k in range(26):
        ts = t0 + .45 + k * .055; q = ball('fireball', tuple(src), rs.uniform(.22, .42), hot[k % 3]); q.visible_shadow = False
        off = Vector((rs.uniform(-.9, .9), 0, rs.uniform(-.5, .7))); out = Vector((rs.uniform(-3.5, 3.5), 9.0 + rs.uniform(-1, 2), 7.5 + rs.uniform(-1, 2)))
        for tt, loc, sc_ in ((ts - .01, src, 0.0), (ts, src, 1.0), (ts + .3, hit + off, 1.5), (ts + .36, hit + off + Vector((0, .25, .1)), 2.1), (ts + .95, out, .9), (ts + 1.0, out, 0.0)):
            q.location = loc; q.scale = (sc_, sc_, sc_); q.keyframe_insert('location', frame=fr(tt)); q.keyframe_insert('scale', frame=fr(tt))
    for f in range(1, nfr + 1):
        t = (f - 1) / FPS; on = max(0.0, min(1.0, (t - t0 - .6) / .2)) * max(0.0, min(1.0, (t0 + 2.6 - t) / .4))
        lt.energy = 1500 * on * (.8 + .2 * math.sin(t * 40)); lt.keyframe_insert('energy', frame=f)
    return sheet


def opt(sh, k, d=None): return sh.get(k, d)


# ---------------------------------------------------------------- the castle roof
def roof_dressing(rnd, ink, night):
    """The roof of the skull-island castle, kept to things that read at a glance: tile rows running away on both slopes, the
    ridge, and one landmark set off to the right behind the cast: the giant horned skull (cranium, two eye sockets, a nose
    hole, a row of teeth, two huge curved horns). No lanterns or ornaments: small bright props behind the cast only read as
    coloured dots. The skull is stone-lavender by day so the hero's white hair never sits on a white shape."""
    TILE = (.2, .22, .34) if night else (.34, .38, .62)
    tiles = [rubber_mat('tile%d%d' % (night, k), c, .7) for k, c in enumerate((TILE, tuple(v * .82 for v in TILE)))]
    for j in range(16):
        for s_ in (-1, 1):
            o = cyl('tilerow', (s_ * (3.0 + j * .32), 8, -.2 - j * .12), .14, 18, tiles[j % 2], 14, (math.radians(90), 0, 0)); inkhull(o, ink, .012)
    ridge = box('ridge', (0, 10.5, .5), (18, .7, .5), tiles[0]); inkhull(ridge, ink, .02)
    bone = toon_mat('skullbone%d' % night, (.3, .26, .36) if night else (.62, .6, .78), .3); dark = flat_mat('skulldark', (.03, .02, .05), .9)
    horn = toon_mat('skullhorn%d' % night, (.5, .42, .3) if night else (.95, .86, .62), .3); tooth = toon_mat('skulltooth%d' % night, (.42, .38, .44) if night else (.9, .9, .96), .3)
    SX, SY, SZ = 7.0, 24.0, 3.2
    cr = ball('cranium', (SX, SY, SZ), 5.0, bone); cr.scale = (1.08, .9, 1.0); inkhull(cr, ink, .06)
    jw = ball('skulljaw', (SX, SY - .6, SZ - 3.6), 3.5, bone); jw.scale = (1.0, .85, .8); inkhull(jw, ink, .05)
    for e_ in (-1, 1):
        so = ball('socket', (SX + e_ * 1.95, SY - 4.05, SZ + .5), 1.35, dark); so.scale = (1.0, .3, 1.12)
        if night: em = ball('socketglow', (SX + e_ * 1.95, SY - 4.3, SZ + .4), .35, emit_mat('socketglow', (1.0, .5, .15), 3.0))
        hpts = [(SX + e_ * 4.3, SY, SZ + 2.2), (SX + e_ * 7.2, SY, SZ + 2.6), (SX + e_ * 8.9, SY, SZ + 5.2), (SX + e_ * 8.4, SY, SZ + 8.2), (SX + e_ * 7.2, SY, SZ + 10.0)]
        hc = tube_curve('skullhorn', hpts, 1.0, horn, ink)
        for k_, pt in enumerate(hc.data.splines[0].points): pt.radius = 1.15 - .2 * k_
    ns = cone((SX, SY - 4.3, SZ - 1.3), .55, .9, dark, 3); ns.rotation_euler = (0, 0, math.radians(180))
    for k in range(7): t_ = box('skulltooth', (SX - 1.8 + k * .6, SY - 3.4, SZ - 3.1), (.5, .5, .9), tooth); inkhull(t_, ink, .02)
    return []


def rubber_ground(sh, ink, night, nfr):
    col = (.3, .36, .7) if not night else (.18, .16, .28)
    g = grid('ground', 40, 30, 160, 120, (0, 6, 0), toon_mat('ground%d' % night, vivid(col, 1.2), .3))
    for i, r_ in enumerate(tlist(opt(sh, 'ripple'))):
        t, x, y, a = (r_ + [0, 0, .12][len(r_) - 1:]) if isinstance(r_, list) else (r_, 0, 0, .12)
        ripple(g, t, x, y, a, nfr=nfr)
    p = opt(sh, 'pull')
    if p: pull(g, p[0], p[1], p[2] if len(p) > 2 else .7, .1, p[3] if len(p) > 3 else 1.4, nfr, radius=1.0)      # beside him at his own depth, not a hill in front of the lens
    G['ground'] = g
    lines = rubber_mat('tilelines%d' % night, tuple(v * .72 for v in col), .3, .2)      # tile seams painted as raised strips that ride the waves
    for j in range(9):
        s_ = grid('seam', 40, .05, 160, 1, (0, -2.6 + j * 1.1, .004), lines); s_.modifiers.new('sw', 'SHRINKWRAP').target = g
    return g


def set_skullroof(sh, rnd, cam, nfr, ink):
    jig = roof_dressing(rnd, ink, True); rubber_ground(sh, ink, True, nfr)
    motes(rnd, (1.0, .55, .2), 3.0, 140, ((-7, 7), (-2, 14), (.2, 6.5)), (1.2, 2.4), nfr, radius=.025)     # embers rising
    puffs(rnd, cam, 7, ((-12, 12), (14, 24), (3, 9)), (1.6, 3.0), (.3, .1, .14), .3, .6, nfr, ink)
    for f_ in range(5):                                       # fires burning along the far roofs
        lt = bpy.data.lights.new('fire', 'POINT'); lt.energy = 300; lt.color = (1.0, .45, .15); lt.shadow_soft_size = 1.5
        o = bpy.data.objects.new('fire', lt); bpy.context.scene.collection.objects.link(o); o.location = (-8 + f_ * 4, 12, 1.5)
    for o in jig: jiggle(o, tlist(opt(sh, 'jig')), nfr)


def set_rubberroof(sh, rnd, cam, nfr, ink):
    jig = roof_dressing(rnd, ink, False); g = rubber_ground(sh, ink, False, nfr)
    puffs(rnd, cam, 9, ((-16, 16), (16, 30), (4, 12)), (1.8, 3.4), (1, 1, 1), .75, .4, nfr, ink)          # big white cartoon clouds
    if opt(sh, 'peel') is not None: peel(ink, float(opt(sh, 'peel')), nfr)      # a sheet of floor whips up behind him and the dragon's fire bounces off it
    for o in jig: jiggle(o, tlist(opt(sh, 'jig')) + [t[0] if isinstance(t, list) else t for t in tlist(opt(sh, 'ripple'))], nfr)
    if opt(sh, 'shine') is not None: fx_shine('shine:%s' % opt(sh, 'shine'), rnd, cam, nfr)


def set_drumdark(sh, rnd, cam, nfr, ink):
    fl = plane('floor', (0, 4, 0), 40, 30, flat_mat('voidfloor', (.02, .015, .03), .9)); fl.visible_shadow = False
    motes(rnd, (1, 1, 1), 2.0, 80, ((-5, 5), (-1, 8), (.1, 5)), (.3, .8), nfr, radius=.012)


def set_cloudsky(sh, rnd, cam, nfr, ink):
    puffs(rnd, cam, 22, ((-18, 18), (-4, 30), (-1.2, .4)), (1.6, 3.2), (1, 1, 1), .8, 0, nfr, ink)          # a floor of clouds
    puffs(rnd, cam, 8, ((-22, 22), (24, 40), (4, 14)), (2.4, 4.2), (1, 1, 1), .75, .5, nfr, ink)
    roof = ball('islandtop', (0, 18, -6), 9, rubber_mat('isl', (.42, .46, .74), .5)); roof.scale = (1.6, 1, .5); inkhull(roof, ink, .06)


# ---------------------------------------------------------------- effects
def fx_drums(fx, rnd, cam, nfr):
    """The heartbeat drums: on every beat two white rings burst out from his chest and a glow pulses (ba-dum, ba-dum)."""
    p = fx.split(':'); t0, t1, bpm = float(p[1]), float(p[2]), float(p[3]) if len(p) > 3 else 100
    mat = emit_mat('drumring', (1, 1, 1), 2.0); glow = emit_mat('drumglow', (1, .96, .85), 3.0)
    beat = 60 / bpm; t = t0; k = 0
    lt = bpy.data.lights.new('heart', 'POINT'); lt.color = (1, .95, .85); lo = bpy.data.objects.new('heart', lt); bpy.context.scene.collection.objects.link(lo); lo.location = (0, -.5, 1.0)
    for f in range(1, nfr + 1): lt.energy = 0; lt.keyframe_insert('energy', frame=f)
    while t < t1:
        for j, dt in enumerate((0, .2)):                     # ba ... dum
            tt = t + dt; f0 = fr(tt)
            if f0 > nfr: break
            r = torus('drum', (0, -.2, 1.0), .3, .03, mat, (math.radians(90), 0, 0)); r.visible_shadow = False
            r.scale = (.2, .2, .2); r.keyframe_insert('scale', frame=f0); r.scale = (6, 6, 6); r.keyframe_insert('scale', frame=f0 + 14)
            r.hide_render = True; r.keyframe_insert('hide_render', frame=max(1, f0 - 1)); r.hide_render = False; r.keyframe_insert('hide_render', frame=f0); r.hide_render = True; r.keyframe_insert('hide_render', frame=f0 + 15)
            for ff, en in ((f0, 0), (f0 + 2, 160 if j == 0 else 100), (f0 + 9, 0)): lt.energy = en; lt.keyframe_insert('energy', frame=min(nfr, ff))
        t += beat; k += 1


def fx_bolt(fx, rnd, cam, nfr):
    """A lightning bolt: a zigzag of white-hot light strikes, then is grabbed and bends into a soft rubber rope that swings."""
    t0 = float(fx.split(':')[1]); core = emit_mat('boltcore', (1, 1, .92), 4.0); halo = emit_mat('bolthalo', (1, .9, .3), 1.6)
    n = 12; zig = [(.55 + (.22 if k % 2 else -.22) * (0 if k in (0, n - 1) else 1), -.3, 6.5 - k * .5) for k in range(n)]
    o = tube_curve('bolt', zig, .04, core); h = tube_curve('bolthalo', zig, .07, halo); h.visible_shadow = o.visible_shadow = False
    for ob in (o, h):
        pts = ob.data.splines[0].points
        for f in range(1, nfr + 1):
            t = (f - 1) / FPS; u = max(0.0, min(1.0, (t - t0 - .35) / .45)); u = u * u * (3 - 2 * u)
            for k, pt in enumerate(pts):
                zx, zy, zz = zig[k]; a = k / (n - 1)                                  # rope: a hanging loop held at both ends, swinging
                sw = .25 * math.sin((t - t0) * 6) * u
                rx, ry, rz = .55 - .9 + 1.8 * a, -.45 + sw * math.sin(a * math.pi), .95 - .72 * math.sin(a * math.pi) * (1 - .15 * math.sin((t - t0) * 9))      # held at hand height, sagging to his shins: never across his face
                pt.co = (zx + (rx - zx) * u, zy + (ry - zy) * u, zz + (rz - zz) * u, 1); pt.keyframe_insert('co', frame=f)
        ob.hide_render = True; ob.keyframe_insert('hide_render', frame=1); ob.hide_render = False; ob.keyframe_insert('hide_render', frame=fr(t0))
    fl = bpy.data.lights.new('flash', 'POINT'); fl.color = (1, .95, .7); fo = bpy.data.objects.new('flash', fl); bpy.context.scene.collection.objects.link(fo); fo.location = (.5, -1, 3)
    for ff, en in ((1, 0), (fr(t0), 0), (fr(t0) + 1, 4000), (fr(t0) + 6, 600), (fr(t0) + 14, 150)): fl.energy = en; fl.keyframe_insert('energy', frame=max(1, ff))


def dragon_parts(ink):
    """The blue eastern dragon's head, built to read as a dragon at a glance (the first one was a blue ball on a tube): a long
    upper jaw and a hinged lower jaw open on a red mouth with white fangs, a cream chin and throat, heavy brows over yellow
    slit-pupil eyes, two long branching cream horns, a cream mane fanned behind the skull, a beard, two long whiskers."""
    blue, blued = toon_mat('dragon', (.1, .36, .95), .4), toon_mat('dragond', (.04, .14, .55), .35)
    cream, red, white = toon_mat('dbelly', (1.0, .9, .6), .75), toon_mat('dmouth', (.85, .1, .14), .5), toon_mat('dtooth', (1, 1, .96), .8)      # strongly self-lit: plain toon cream went grey-olive under the blue sky
    eye, pup = emit_mat('deye', (1.0, .85, .15), 1.6), flat_mat('dpup', (.02, .02, .03))
    head = bpy.data.objects.new('dhead', None); bpy.context.scene.collection.objects.link(head)
    def part(o, hull=.025):
        o.parent = head
        if hull: inkhull(o, ink, hull)
        return o
    sk = part(ball('skull', (0, 0, .05), .62, blue)); sk.scale = (1.0, 1.25, .85)
    up = part(ball('upperjaw', (0, -.95, .0), .46, blue)); up.scale = (.85, 1.75, .5)
    nz = part(ball('nose', (0, -1.7, .1), .22, blue), .015); nz.scale = (1.2, .8, .7)
    lo = part(ball('lowerjaw', (0, -.8, -.42), .38, cream)); lo.scale = (.78, 1.6, .38); lo.rotation_euler = (math.radians(-16), 0, 0)
    mo = part(ball('mouth', (0, -.85, -.2), .34, red), 0); mo.scale = (.7, 1.5, .36); mo.rotation_euler = (math.radians(-8), 0, 0)
    for s_ in (-1, 1):
        for k in range(4):         # fangs along both jaws
            f_ = part(cone((s_ * (.3 - k * .035), -.55 - k * .3, -.12), .07, .22, white, 6), 0); f_.rotation_euler = (math.radians(180), 0, 0)
            g_ = part(cone((s_ * (.26 - k * .03), -.5 - k * .3, -.5 - k * .06), .06, .18, white, 6), 0)
        br = part(box('brow', (s_ * .34, -.42, .44), (.42, .5, .14), blued), .012); br.rotation_euler = (math.radians(18), math.radians(s_ * 22), math.radians(s_ * 12))
        ey = part(ball('deye', (s_ * .4, -.55, .28), .15, eye), .01); pu = part(box('dpupil', (s_ * .46, -.68, .28), (.03, .06, .2), pup), 0)
        h1 = tube_curve('dhorn', [(s_ * .32, .25, .45), (s_ * .55, .7, .95), (s_ * .62, 1.25, 1.5), (s_ * .5, 1.8, 2.1)], .1, cream, ink); h1.parent = head
        h2 = tube_curve('dhornb', [(s_ * .58, .9, 1.15), (s_ * .95, 1.1, 1.5), (s_ * 1.15, 1.45, 1.75)], .07, cream, ink); h2.parent = head
        for k_, pt in enumerate(h1.data.splines[0].points): pt.radius = 1.2 - .28 * k_
        wh = tube_curve('whisker', [(s_ * .34, -1.55, -.02), (s_ * 1.0, -1.9, .2), (s_ * 1.7, -1.5, .75), (s_ * 2.2, -1.7, 1.3), (s_ * 2.5, -1.2, 1.7)], .045, cream, ink); wh.parent = head
        for k in range(4):         # the mane fanned out behind the skull
            mn = part(cone((s_ * (.25 + k * .2), .55 + k * .08, .1 + k * .14), .2, .95, cream, 6), .012); mn.rotation_euler = (math.radians(-62 - k * 6), math.radians(s_ * (20 + k * 16)), 0)
    for k in range(3): bd = part(cone(((k - 1) * .16, -.35 + k * .0, -.72), .1, .5, cream, 6), .01); bd.rotation_euler = (math.radians(200), 0, math.radians((k - 1) * 14))
    return head, blue, cream


def fx_dragon(fx, rnd, cam, nfr):
    """The dragon: a long tapering blue body with a cream belly, a ridge of gold spikes along its back and two clawed arms,
    led by its head. 'fly' weaves across the sky behind the cast; 'rope' is swung round the giant hero in a jump-rope loop."""
    p = fx.split(':'); t0 = float(p[1]); mode = p[2] if len(p) > 2 else 'fly'
    ink = bpy.data.materials.get('ink'); head, blue, cream = dragon_parts(ink); n = 22
    R0 = .5 if mode == 'rope' else .42; HS = 1.45 if mode == 'rope' else 1.25; head.scale = (HS, HS, HS)
    body = tube_curve('dbody', [(0, 0, 0)] * n, R0, blue, ink, res=6); bel = tube_curve('dbelly', [(0, 0, 0)] * n, R0 * .72, cream, None, res=5)
    for ob in (body, bel):
        for k, pt in enumerate(ob.data.splines[0].points): pt.radius = .22 + .78 * math.sin(min(1.0, (k / (n - 1)) * 1.15) * math.pi / 2) ** .8      # thin tail, thick toward the head
    gold = toon_mat('dspike', (1.0, .74, .1), .75); NS = 16
    spikes = [cone((0, 0, 0), R0 * .42, R0 * 1.1, gold, 5) for _ in range(NS)]
    for sp_ in spikes: inkhull(sp_, ink, .012); sp_.rotation_mode = 'QUATERNION'
    arms = []
    for s_ in (-1, 1):
        ar = bpy.data.objects.new('darm', None); bpy.context.scene.collection.objects.link(ar); ar.rotation_mode = 'QUATERNION'
        up_ = cyl('darm_u', (s_ * R0 * 1.3, 0, -R0 * .5), R0 * .28, R0 * 1.3, blue, 8, (0, math.radians(s_ * 60), 0)); up_.parent = ar; inkhull(up_, ink, .012)
        for k in range(3): cl = cone((s_ * R0 * 1.95, (k - 1) * R0 * .3, -R0 * 1.0), R0 * .12, R0 * .5, cream, 5); cl.rotation_euler = (math.radians(180), 0, 0); cl.parent = ar
        arms.append(ar)
    for f in range(1, nfr + 1):
        t = (f - 1) / FPS; tt = max(0.0, t - t0); pts = []
        for k in range(n):
            a = k / (n - 1)
            if mode == 'rope':      # a loop round the hero (x ~ 0), spinning about the X axis: in front, under his feet, behind, over his head
                ph = tt * 5.5 + a * 2.6; R_ = 4.4 + .5 * math.sin(a * math.pi)
                pts.append((-3.6 + 7.2 * a, -math.sin(ph) * R_ * .7, 3.6 + math.cos(ph) * R_))
            else:                   # head (a = 1) first, weaving left to right behind the cast
                x = -2.4 + tt * 2.6 + (a - 1) * 7.0; pts.append((x, 3.6 + .7 * math.sin(a * 6.5 + tt * 3), 2.7 + .6 * math.sin(a * 5.5 + tt * 2.6)))
        V = [Vector(q) for q in pts]
        for pt, q in zip(body.data.splines[0].points, V): pt.co = (*q, 1); pt.keyframe_insert('co', frame=f)
        for k, (pt, q) in enumerate(zip(bel.data.splines[0].points, V)):
            tg = (V[min(n - 1, k + 1)] - V[max(0, k - 1)]).normalized(); side = tg.cross(Vector((0, -1, 0))); dn = Vector((0, 0, -1)) if side.length < .1 else tg.cross(side.normalized())
            if dn.z > 0: dn = -dn
            rk = body.data.splines[0].points[k].radius; q2 = q + dn * R0 * .34 * rk + Vector((0, -R0 * .12 * rk, 0)); pt.co = (*q2, 1); pt.keyframe_insert('co', frame=f)
        for j, sp_ in enumerate(spikes):
            u = .12 + .8 * j / (NS - 1); kf = u * (n - 1); k0 = int(kf); q = V[k0].lerp(V[min(n - 1, k0 + 1)], kf - k0)
            tg = (V[min(n - 1, k0 + 1)] - V[k0]).normalized(); upv = Vector((0, 0, 1)) - tg * tg.z
            upv = upv.normalized() if upv.length > .05 else Vector((0, -1, 0)); rk = .22 + .78 * math.sin(min(1.0, u * 1.15) * math.pi / 2) ** .8
            sp_.location = q + upv * R0 * rk * 1.05; sp_.rotation_quaternion = upv.to_track_quat('Z', 'Y'); sp_.scale = (rk, rk, rk)
            sp_.keyframe_insert('location', frame=f); sp_.keyframe_insert('rotation_quaternion', frame=f)
        hd = V[-1]; dr = (V[-1] - V[-2]).normalized()
        head.location = hd + dr * R0 * .6; head.rotation_euler = dr.to_track_quat('-Y', 'Z').to_euler(); head.keyframe_insert('location', frame=f); head.keyframe_insert('rotation_euler', frame=f)
        ka = int(.74 * (n - 1)); ta = (V[ka + 1] - V[ka]).normalized()
        for ar in arms: ar.location = V[ka]; ar.rotation_quaternion = ta.to_track_quat('-Y', 'Z'); ar.keyframe_insert('location', frame=f); ar.keyframe_insert('rotation_quaternion', frame=f)


def fx_steam(fx, rnd, cam, nfr):
    """Steam pouring off him as the power runs out (he shrivels): white puffs rising and growing."""
    t0 = float(fx.split(':')[1])
    puffs(rnd, cam, 9, ((-.8, .8), (-.4, .3), (.6, 2.6)), (.25, .45), (1, 1, 1), .9, 1.6, nfr, bpy.data.materials.get('ink'), grow=t0)


def fx_shine(fx, rnd, cam, nfr):
    """The awakening's light: a white sun-burst behind the cast (rays turning slowly) and a bloom flash."""
    t0 = float(fx.split(':')[1]); m = emit_mat('rays', (.78, .9, 1.0), .9); root = bpy.data.objects.new('rays', None); bpy.context.scene.collection.objects.link(root); root.location = (0, 2.5, 2.0)
    for k in range(10):
        a = k / 10 * 2 * math.pi; bm = bmesh.new(); w = .12
        vs = [bm.verts.new(v) for v in ((0, 0, 0), (math.cos(a - w) * 9, 0, math.sin(a - w) * 9), (math.cos(a + w) * 9, 0, math.sin(a + w) * 9))]; bm.faces.new(vs)
        o = _mesh_obj('ray', bm, (0, 0, 0), m); o.parent = root; o.visible_shadow = False
    root.rotation_euler = (0, 0, 0)
    for f in range(1, nfr + 1):
        t = (f - 1) / FPS; s_ = 0 if t < t0 else min(1.0, (t - t0) / .25); root.scale = (s_, 1, s_); root.rotation_euler[1] = t * .35
        root.keyframe_insert('scale', frame=f); root.keyframe_insert('rotation_euler', frame=f)


def fx_popring(fx, rnd, cam, nfr):
    """A flat white impact ring on the ground with stars (for bounces and landings)."""
    t0 = float(fx.split(':')[1]); m = emit_mat('popring', (1, 1, 1), 3.0)
    r = torus('popring', (0, 0, .03), .4, .04, m); r.visible_shadow = False
    for ff, s_ in ((max(1, fr(t0) - 1), 0.0), (fr(t0), .3), (fr(t0) + 10, 4.0), (fr(t0) + 11, 0.0)): r.scale = (s_, s_, s_ * .4); r.keyframe_insert('scale', frame=ff)


FONT = __import__('os').path.join(__import__('os').path.dirname(__file__), '..', '..', 'fonts', 'nunito-900.ttf')


def fx_capword(fx, rnd, cam, nfr):
    """A caption word as a real rubber object in the scene (the fourth-wall gag): it pops in where the burned-in caption sits,
    then gets grabbed. 'capword:t0:t1:mode:x:z:WORD'. mode 'stretch': pulled sideways like taffy to the right, wobbling, then
    let go so it snaps back and jiggles; 'bounce': a slab he lands on, sagging like a trampoline at each beat; 'squish': squashed
    flat and popping back. The word's own burned-in caption is dropped for those frames (tools/op12_capgrab.py)."""
    p = fx.split(':'); t0, t1, mode, x, z, word = float(p[1]), float(p[2]), p[3], float(p[4]), float(p[5]), ':'.join(p[6:])
    cu = bpy.data.curves.new('capword', 'FONT'); cu.body = word; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.extrude = .03; cu.bevel_depth = .008; cu.size = .23
    try: cu.font = bpy.data.fonts.load(__import__('os').path.abspath(FONT), check_existing=True)
    except Exception: pass
    o = bpy.data.objects.new('capword', cu); bpy.context.scene.collection.objects.link(o)
    yel = emit_mat('capyel', (1.0, .74, .05), .95); o.data.materials.append(yel)      # flat self-lit yellow, just under the bloom threshold
    cu2 = cu.copy(); cu2.extrude = 0; cu2.bevel_depth = .024; cu2.materials.clear(); cu2.materials.append(emit_mat('capink', (.03, .02, .05), 1))      # a fatter dark copy behind the word is its outline
    o2 = bpy.data.objects.new('capword_ink', cu2); bpy.context.scene.collection.objects.link(o2); o2.parent = o; o2.location = (0, 0, -.045); o2.visible_shadow = False
    o.rotation_euler = (math.radians(90), 0, 0); o.location = (x, -.3, z); o.visible_shadow = False
    for f in range(1, nfr + 1):
        t = (f - 1) / FPS
        if t < t0 - .1 or t > t1 + .9: o.scale = (0, 0, 0)
        else:
            pop = min(1.0, max(0.0, (t - t0 + .1) / .1)); pop = pop * (1 + .25 * math.sin(pop * math.pi))
            sx = sz = 1.0
            if mode == 'stretch':
                u = 0 if t < t0 + .15 else min(1.0, (t - t0 - .15) / .35)
                hold = 1.0 if t <= t1 else 0.0
                k = (1 - (1 - u) ** 3) * hold
                sx = 1 + .95 * k + .06 * math.sin(t * 30) * k; sz = 1 - .4 * k
                if t > t1: sx = 1 + 1.2 * spring_curve(t, t1, 4.5, 4.0); sz = 1 - .3 * spring_curve(t, t1, 4.5, 4.0)
                o.location.x = x
            elif mode == 'bounce':
                k = sum(spring_curve(t, b, 3.5, 4.0) for b in [t0 + .15 + j * .55 for j in range(8)] if b < t1)
                sz = 1 - .45 * k; sx = 1 + .25 * k; o.location.z = z - .12 * k
            elif mode == 'squish':
                k = spring_curve(t, t0 + .2, 4.0, 3.5); sz = 1 - .6 * max(0, k); sx = 1 + .5 * max(0, k)
            out = 1.0 if t <= t1 + .5 else max(0.0, 1 - (t - t1 - .5) / .3)
            o.scale = (sx * pop * out, pop * out, sz * pop * out)
        o.keyframe_insert('scale', frame=f); o.keyframe_insert('location', frame=f)


def fx_speedlines(fx, rnd, cam, nfr):
    """Manga focus lines: thin white streaks pointing in from the frame edges, redrawn every two frames (boiling), on the
    camera so they frame him like a cartoon panel. 'speedlines:t0:t1'."""
    p = fx.split(':'); t0, t1 = float(p[1]), float(p[2]); m = emit_mat('speedline', (1, 1, 1), 1.6)
    root = bpy.data.objects.new('speedlines', None); bpy.context.scene.collection.objects.link(root); root.parent = cam; root.location = (0, 0, -1.0)
    lines = []
    for k in range(34):
        bm = bmesh.new(); a = k / 34 * 2 * math.pi; r0 = .62; r1 = r0 + .5
        w = .006 + .006 * (k % 3)
        vs = [bm.verts.new(v) for v in ((math.cos(a - w) * r1, math.sin(a - w) * r1 * 1.8, 0), (math.cos(a + w) * r1, math.sin(a + w) * r1 * 1.8, 0), (math.cos(a) * r0, math.sin(a) * r0 * 1.8, 0))]
        bm.faces.new(vs); o = _mesh_obj('sl', bm, (0, 0, 0), m); o.parent = root; o.visible_shadow = False; lines.append((o, a))
    for f in range(1, nfr + 1, 2):
        t = (f - 1) / FPS; on = t0 <= t <= t1
        for o, a in lines:
            jit = rnd.uniform(.85, 1.25) if on else 0.0
            o.scale = (jit, jit, 1); o.rotation_euler[2] = rnd.uniform(-.03, .03); o.keyframe_insert('scale', frame=f); o.keyframe_insert('rotation_euler', frame=f)
            try:
                for fc in o.animation_data.action.fcurves:
                    for kp in fc.keyframe_points: kp.interpolation = 'CONSTANT'
            except Exception: pass
