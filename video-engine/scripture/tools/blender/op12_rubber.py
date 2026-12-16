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
        'FPS', 'LIN', 'zip_path', 'nodes', 'N', 'L', 'mth', 'maprange', 'mixrgb', 'mixsh', 'addsh', 'emission', 'finish', 'vivid', '_TM', 'cone')
G = {}          # per-shot handles: the rubber ground, the jiggly props


def register(E):
    g = globals()
    for k in NEED: g[k] = E[k]
    E['SKIES']['toonday'] = dict(h=(.62, .84, 1.0), z=(.1, .32, .86), mid=((.1, (.5, .76, 1.0)),), cloud=((1, 1, 1), (.9, .93, 1), (1, 1, 1)),
                                 sun=(1, .98, .9), key=(1.0, .94, .84), kdir=(.3, -.6, -.75), ken=1.35, fill=(.72, .84, 1.0))
    E['SKYG']['toonday'] = ((0, (.7, .86, 1.0)), (.1, (.3, .6, 1.0)), (.35, (.08, .32, .86)), (.8, (.03, .14, .5)))
    E['RIMS']['toonday'] = E['LIN']((255, 250, 236))
    E['SKIES']['moonnight'] = dict(h=(.36, .44, .9), z=(.02, .04, .2), mid=((.12, (.2, .28, .74)),), cloud=((1, 1, 1), (.86, .88, 1.0), (1, 1, 1)),      # the creator's Gear-5 roof: navy night, moon, white clouds
                                   sun=(.9, .94, 1.0), key=(1.0, .9, .78), kdir=(.3, -.6, -.75), ken=1.45, fill=(.46, .52, 1.0))
    E['SKYG']['moonnight'] = ((0, (.42, .5, .95)), (.1, (.22, .32, .82)), (.35, (.07, .12, .48)), (.8, (.02, .04, .2)))
    E['RIMS']['moonnight'] = E['LIN']((236, 240, 255))
    E['SKIES']['firenight'] = dict(h=(.5, .14, .2), z=(.03, .02, .08), mid=((.15, (.4, .1, .22)),), cloud=((.3, .12, .2), (.2, .08, .16), (.26, .1, .2)),
                                   sun=(1, .5, .3), key=(1.0, .55, .32), kdir=(-.35, -.5, -.78), ken=2.0, fill=(.4, .36, .9))
    E['SKYG']['firenight'] = ((0, (1.0, .42, .18)), (.08, (.72, .16, .2)), (.3, (.24, .06, .2)), (.8, (.03, .02, .08)))
    E['RIMS']['firenight'] = E['LIN']((255, 150, 80))
    E['SKIES']['void'] = dict(h=(.03, .02, .06), z=(0, 0, .02), mid=((.3, (.02, .01, .04)),), cloud=((.1, .1, .1),) * 3,
                              sun=(1, 1, 1), key=(.9, .9, 1.0), kdir=(.2, -.6, -.75), ken=1.4, fill=(.5, .5, .9))
    E['SKYG']['void'] = ((0, (.05, .02, .08)), (.5, (.01, .0, .03)), (1, (0, 0, 0)))
    E['RIMS']['void'] = E['LIN']((220, 220, 255))
    E['SETS'].update(skullroof=(set_skullroof, 'firenight'), rubberroof=(set_rubberroof, 'moonnight'), drumdark=(set_drumdark, 'void'),
                     cloudsky=(set_cloudsky, 'toonday'))
    E['MOOD']['skullroof'] = dict(lift=(.95, .96, 1.06), gamma=(1.0, 1.0, 1.02), gain=(1.1, .98, .92), haze=(.5, .16, .2), haze_k=.35, mist=(6, 40),
                                  sat=1.25, contrast=14, vig=.55, bloom=.9)
    E['MOOD']['rubberroof'] = dict(lift=(1.0, 1.0, 1.02), gamma=(1.0, 1.0, 1.0), gain=(1.04, 1.03, 1.0), haze=(.5, .7, 1.0), haze_k=.06, mist=(16, 90),
                                   sat=1.3, contrast=14, vig=.5, bloom=.4)
    E['MOOD']['drumdark'] = dict(lift=(1.0, 1.0, 1.04), gamma=(1.0, 1.0, 1.0), gain=(1.0, 1.0, 1.04), haze=(.0, .0, .02), haze_k=.0, mist=(8, 60),
                                 sat=1.1, contrast=10, vig=.7, bloom=1.0)
    E['MOOD']['cloudsky'] = dict(E['MOOD']['rubberroof'])
    E['MOOD']['rubberroof'] = dict(lift=(.98, 1.0, 1.06), gamma=(1.0, 1.0, 1.02), gain=(1.06, 1.02, 1.0), haze=(.2, .26, .7), haze_k=.12, mist=(12, 80),
                                   sat=1.3, contrast=14, vig=.6, bloom=.6)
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
        'dragon_cam': ((1.3, -5.0, 1.0), (1.0, -4.4, 1.25), (.1, 1.0, 2.3), (.1, 1.0, 2.45), 24),          # low, looking up past him at the dragon overhead
        'rope_cam':   ((.7, -8.8, 1.9), (.4, -8.2, 2.2), (.15, 0, 3.0), (.15, 0, 3.05), 24),          # the giant and his jump rope fill the frame
        'giant_up':   ((.3, -10.5, .5), (.15, -9.4, .7), (0, 0, 3.9), (0, 0, 4.1), 24),          # the whole giant, looking up from his feet
        'face_cu':    ((.18, -2.35, 1.9), (.06, -1.95, 1.92), (0, 0, 1.86), (0, 0, 1.88), 30),       # the face fills the frame: reactions
        'roof_high':  ((.9, -2.9, 4.4), (.6, -2.5, 4.0), (0, .1, .9), (0, .1, 1.0), 24),          # from above: the bounce, the roof around him
    })
    E['FX'].update(zipcloud=fx_zipcloud, soul=fx_soul, mallet=fx_mallet, drums=fx_drums, bolt=fx_bolt, dragon=fx_dragon, steam=fx_steam, shine=fx_shine, popring=fx_popring, capword=fx_capword, speedlines=fx_speedlines)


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
        for tt, loc, sc_ in ((ts - .06, src, 0.0), (ts, src, 1.0), (ts + .3, hit + off, 1.5), (ts + .36, hit + off + Vector((0, .25, .1)), 2.1), (ts + .95, out, .9), (ts + 1.0, out, 0.0)):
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
    mo = ball('moon', (-9, 60, 26), 5.0, emit_mat('moon', (1.0, .97, .86), 2.2)); mo.visible_shadow = False                  # the big moon
    motes(rnd, (.85, .9, 1.0), 1.6, 70, ((-8, 8), (-1, 14), (.3, 7)), (.2, .6), nfr, radius=.018)                          # sparkles drifting in the air
    if opt(sh, 'stamina'): stamina_meter(sh, cam, nfr)
    if opt(sh, 'peel') is not None: peel(ink, float(opt(sh, 'peel')), nfr)      # a sheet of floor whips up behind him and the dragon's fire bounces off it
    for o in jig: jiggle(o, tlist(opt(sh, 'jig')) + [t[0] if isinstance(t, list) else t for t in tlist(opt(sh, 'ripple'))], nfr)
    if opt(sh, 'shine') is not None: fx_shine('shine:%s' % opt(sh, 'shine'), rnd, cam, nfr)


def stamina_meter(sh, cam, nfr):
    """The stamina battery (five cells) draining cell by cell, the last one blinking red. 'stamina': [t0, t1] hangs it on the
    camera as a HUD; [t0, t1, x, z, w0, w1] hangs it in the world above him so he can grab it: between w0 and w1 he wrings it
    like a wet towel (it twists, squashes, and yellow drops of energy squeeze out and fall) and the cells drain faster."""
    st = [float(v) for v in opt(sh, 'stamina')]; t0, t1 = st[0], st[1]; world = len(st) >= 6
    ink = emit_mat('hudink', (.03, .02, .06), 1); root = bpy.data.objects.new('stamina', None); bpy.context.scene.collection.objects.link(root)
    if world: root.location = (st[2], -.3, st[3]); root.rotation_euler = (math.radians(90), 0, 0); root.scale = (1.15, 1.15, 1)
    else: root.parent = cam; root.location = (0, .66, -1.4); root.scale = (.8, .8, 1)
    halves = []
    for s_ in (-1, 1):                         # two halves so it can twist in opposite directions when wrung
        hv = bpy.data.objects.new('stamhalf', None); bpy.context.scene.collection.objects.link(hv); hv.parent = root; halves.append((hv, s_))
    plane('hudback', (0, 0, 0), .78, .17, ink).parent = root; plane('hudrim', (0, 0, -.001), .82, .21, emit_mat('hudrim', (1, 1, 1), 1)).parent = root
    bm = bmesh.new(); bm.faces.new([bm.verts.new((x * .05 - .31, y * .06, .001)) for x, y in ((.3, 1), (-.6, -.1), (0, -.1), (-.3, -1), (.6, .15), (0, .15))])     # a lightning-bolt badge
    _mesh_obj('hudbolt', bm, (0, 0, 0), emit_mat('hudbolt', (1.0, .9, .3), 1.3)).parent = root
    cells = []
    for k in range(5):
        c = plane('cell', (-.19 + k * .11, 0, .001), .09, .11, emit_mat('cell%d' % k, (1.0, .8, .12), 1.2)); c.parent = root; cells.append(c)
    last = plane('cellred', (-.19, 0, .0015), .09, .11, emit_mat('cellred', (1.0, .15, .15), 1.6)); last.parent = root
    w0, w1 = (st[4], st[5]) if world else (9e9, 9e9)
    for f in range(1, nfr + 1):
        t = (f - 1) / FPS; left = 5 - 5 * max(0.0, min(1.0, (t - t0) / max(.1, t1 - t0)))
        for k, c in enumerate(cells):
            s_ = 1.0 if k < math.ceil(left - 1e-6) else 0.0; c.scale = (s_, s_, 1); c.keyframe_insert('scale', frame=f)
        r_ = 1.0 if (0 < left < 1.2 and int(t * 8) % 2 == 0) else 0.0                 # the last cell turns red and blinks
        last.scale = (r_, r_, 1); last.keyframe_insert('scale', frame=f)
        if world:
            pop = min(1.0, max(0.0, (t - (t0 - 1.2)) / .15)); pop *= 1 + .3 * math.sin(min(1.0, pop) * math.pi)      # it pops into view a little before the drain
            wr = max(0.0, min(1.0, (t - w0) / .2)) * max(0.0, min(1.0, (w1 - t) / .12))
            tw = wr * (.35 * math.sin((t - w0) * 18))                                                         # wringing: a fast back-and-forth twist
            root.scale = (1.15 * pop * (1 - .28 * wr), 1.15 * pop * (1 + .35 * wr + .15 * tw), 1); root.rotation_euler = (math.radians(90), tw * .5, 0)
            root.keyframe_insert('scale', frame=f); root.keyframe_insert('rotation_euler', frame=f)
    if world:                                  # drops of energy squeezed out, falling to the roof
        dm = emit_mat('stamdrop', (1.0, .82, .15), 2.2); rs = random.Random(16)
        for k in range(10):
            ts = w0 + .15 + k * (w1 - w0 - .2) / 10; x = st[2] + rs.uniform(-.35, .35); q = ball('stamdrop', (x, -.3, st[3] - .1), .045, dm); q.visible_shadow = False
            for tq, z, sc_ in ((ts - .06, st[3] - .1, 0.0), (ts, st[3] - .1, 1.0), (ts + .35, max(.3, st[3] - 1.0), 1.0), (ts + .65, .05, 1.3), (ts + .7, .05, 0.0)):
                q.location = (x, -.3, z); q.scale = (sc_, sc_, sc_ * 1.4); q.keyframe_insert('location', frame=fr(tq)); q.keyframe_insert('scale', frame=fr(tq))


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
    lt = bpy.data.lights.new('heart', 'POINT'); lt.color = (1, .95, .85); lo = bpy.data.objects.new('heart', lt); bpy.context.scene.collection.objects.link(lo); lo.location = (0, -.55, 1.42)          # chest height, not the belt
    for f in range(1, nfr + 1): lt.energy = 0; lt.keyframe_insert('energy', frame=f)
    while t < t1:
        for j, dt in enumerate((0, .2)):                     # ba ... dum
            tt = t + dt; f0 = fr(tt)
            if f0 > nfr: break
            r = torus('drum', (0, -.2, 1.42), .3, .03, mat, (math.radians(90), 0, 0)); r.visible_shadow = False
            r.scale = (.2, .2, .2); r.keyframe_insert('scale', frame=f0); r.scale = (6, 6, 6); r.keyframe_insert('scale', frame=f0 + 14)
            r.hide_render = True; r.keyframe_insert('hide_render', frame=max(1, f0 - 1)); r.hide_render = False; r.keyframe_insert('hide_render', frame=f0); r.hide_render = True; r.keyframe_insert('hide_render', frame=f0 + 15)
            for ff, en in ((f0, 0), (f0 + 2, 110 if j == 0 else 70), (f0 + 9, 0)): lt.energy = en; lt.keyframe_insert('energy', frame=min(nfr, ff))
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


CARDDIR = __import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__file__), '..', '..', 'build', 'rickshot'))


def art_mat(name, fn, strength=1.0, repeat=False):
    """A painted card's material: the image's own flat colours, self-lit (drawn art must not pick up scene shading), alpha cut-out."""
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); nt = nodes(m)
    tex = N(nt, 'ShaderNodeTexImage'); tex.image = bpy.data.images.load(__import__('os').path.join(CARDDIR, fn), check_existing=True); tex.extension = 'REPEAT' if repeat else 'CLIP'
    em = N(nt, 'ShaderNodeEmission'); em.inputs['Strength'].default_value = strength; L(nt, tex.outputs['Color'], em.inputs['Color'])
    tr = N(nt, 'ShaderNodeBsdfTransparent'); mx_ = N(nt, 'ShaderNodeMixShader'); L(nt, tex.outputs['Alpha'], mx_.inputs[0]); L(nt, tr.outputs[0], mx_.inputs[1]); L(nt, em.outputs[0], mx_.inputs[2])
    finish(nt, mx_.outputs[0]); return m


def art_card(name, fn, ppm, origin_px, parent, z, strength=1.0):
    """A painted image as a flat card in its parent's XY plane: ppm pixels per metre, origin_px (from the top left) at the pivot."""
    m = art_mat('art_' + fn, fn, strength); w, h = m.node_tree.nodes['Image Texture'].image.size; ox, oy = origin_px; k = 1.0 / ppm
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('uv')
    vs = [bm.verts.new(v) for v in ((-ox * k, -(h - oy) * k, 0), ((w - ox) * k, -(h - oy) * k, 0), ((w - ox) * k, oy * k, 0), (-ox * k, oy * k, 0))]
    f = bm.faces.new(vs)
    for lp, t in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): lp[uv].uv = t
    piv = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(piv); piv.parent = parent; piv.location = (0, 0, z)
    o = _mesh_obj(name + '_card', bm, (0, 0, 0), m); o.parent = piv; o.visible_shadow = False
    return piv


def fx_dragon(fx, rnd, cam, nfr):
    """The dragon, drawn flat like the cast (painted by tools/op12_dragon_card.py from the user's reference): a scaled blue
    body with a gold belly and a black flame mane laid along a ribbon, the painted head at its front, claws gripping flame
    clouds underneath. 'dragon:t0:fly' snakes in from the right, rears up over the hero and breathes fire at him;
    'dragon:t0:rope' is the giant hero's jump rope: held near both ends, its middle swung round him, in front going down and
    behind going up, in time with his hops. (History: a glowing tube, then a 3D model the user called bad.)"""
    js = __import__('json'); os_ = __import__('os')
    p = fx.split(':'); t0 = float(p[1]); mode = p[2] if len(p) > 2 else 'fly'
    hj = js.load(open(os_.path.join(CARDDIR, 'dragon_head.json'))); bj = js.load(open(os_.path.join(CARDDIR, 'dragon_body.json'))); cj = js.load(open(os_.path.join(CARDDIR, 'dragon_claw.json')))
    WB = .78 if mode == 'fly' else .44; band = bj['y1'] - bj['y0']; ppm = band / WB; mid = (bj['y0'] + bj['y1']) / 2
    up_k, dn_k = mid / band, (bj['h'] - mid) / band; tile = bj['w'] / ppm; sg = 1 if mode == 'fly' else -1; Y0 = 3.2 if mode == 'fly' else 0.0
    root = bpy.data.objects.new('dragon', None); bpy.context.scene.collection.objects.link(root); root.rotation_euler = (math.radians(90), 0, 0); root.location = (0, Y0, 0)
    n = 110; LEN = 13.0 if mode == 'fly' else 9.5
    def taper(a): return .16 + .84 * (1 - a ** 1.7)                  # a = 0 at the neck, 1 at the tail tip
    def centre(t, a):
        """The spine at fraction a (0 neck, 1 tail) at time t, in the root's flat plane (x right, y up)."""
        tt = max(0.0, t - t0)
        if mode == 'fly':
            uh = 7.6 * (1 - (1 - min(1.0, tt / 1.0)) ** 3) + .22 * tt; u = uh - a * LEN
            back = uh - u                                        # metres behind the head: the body climbs away into the sky in S-curves, the head dips at the hero
            return (9.4 - u, 3.2 + .3 * back + .75 * math.sin(back * .95 - tt * 1.6) * min(1.0, back / 1.6) + .08 * math.sin(tt * 5 + u * .9))
        ph = 2 * math.pi * (tt - .44) / .55 + math.pi; b = 1 - a * 1.1          # b: 1 at his right fist (the neck) .. 0 at his left fist .. -.1 the tail tip hanging past it
        sw = math.sin(math.pi * max(0.0, min(1.0, b)))
        return (2.0 * (2 * b - 1), 2.9 + 3.0 * sw * math.cos(ph - .55 * sw) + min(0.0, b) * 7 + .1 * math.sin(tt * 9 + b * 7) * (1 - sw))
    def spine(t):
        C = [centre(t, i / (n - 1)) for i in range(n)]; out = []
        for i, (x, y) in enumerate(C):
            ax, ay = C[max(0, i - 1)]; bx_, by_ = C[min(n - 1, i + 1)]; dx, dy = bx_ - ax, by_ - ay; d = math.hypot(dx, dy) or 1e-9
            out.append((x, y, dx / d, dy / d))
        return out
    def ribbon(t):
        vs = []
        for i, (x, y, tx, ty) in enumerate(spine(t)):
            k = taper(i / (n - 1)) * WB; nx, ny = -ty * sg, tx * sg
            vs += [(x + nx * k * up_k, y + ny * k * up_k, 0), (x - nx * k * dn_k, y - ny * k * dn_k, 0)]
        return vs
    v0 = ribbon(0.0); bm = bmesh.new(); uv = bm.loops.layers.uv.new('uv'); bv = [bm.verts.new(v) for v in v0]
    for i in range(n - 1):
        f = bm.faces.new((bv[2 * i + 1], bv[2 * i + 3], bv[2 * i + 2], bv[2 * i])); u0, u1 = i / (n - 1) * LEN / tile, (i + 1) / (n - 1) * LEN / tile
        for lp, tc in zip(f.loops, ((u0, 0), (u1, 0), (u1, 1), (u0, 1))): lp[uv].uv = tc
    body = _mesh_obj('dragon_body', bm, (0, 0, 0), art_mat('art_dragon_body', 'dragon_body.png', 1.0, repeat=True)); body.parent = root; body.visible_shadow = False
    body.shape_key_add(name='basis', from_mix=False)
    hppm = hj['neck_h'] / WB * .92; head = art_card('dragon_head', 'dragon_head.png', hppm, (hj['neck_x'] - 40, hj['neck_y']), root, .03); head.scale = (sg, 1, 1)
    claws = [(art_card('dragon_claw%d' % k, 'dragon_claw.png', ppm * 1.15, (cj['top_x'], cj['top_y']), root, z_), a_) for k, (a_, z_) in enumerate(((.17, .015), (.22, -.015), (.62, -.016)) if mode == 'fly' else ())]
    flames = [(art_card('dragon_flame%d' % k, 'dragon_flame.png', ppm * 1.0, (350, 230), root, -.03 - .004 * k), a_) for k, a_ in enumerate((.42, .82))] if mode == 'fly' else []
    for f in range(1, nfr + 1):
        t = (f - 1) / FPS; tt = max(0.0, t - t0); kb = body.shape_key_add(name='f%d' % f, from_mix=False)
        for d_, v in zip(kb.data, ribbon(t)): d_.co = v
        for ff, val in ((f - 1, 0.0), (f, 1.0), (f + 1, 0.0)): kb.value = val; kb.keyframe_insert('value', frame=ff)
        S = spine(t); x, y, tx, ty = S[0]
        ang = math.atan2(ty * sg, tx * sg) * .8
        if mode == 'rope': ang = -(math.radians(58) + .16 * math.sin(tt * 23))          # held by the neck: the head sticks up out of his fist and rattles
        head.location = (x, y, .03); head.rotation_euler = (0, 0, ang * sg); head.keyframe_insert('location', frame=f); head.keyframe_insert('rotation_euler', frame=f)
        for k, (cl, a_) in enumerate(claws):
            i = int(a_ * (n - 1)); x, y, tx, ty = S[i]; kk = taper(a_) * WB
            cl.location = (x + ty * sg * kk * .2, y - tx * sg * kk * .2, cl.location.z); cl.scale = (sg * taper(a_), taper(a_), 1)
            cl.rotation_euler = (0, 0, (math.atan2(ty * sg, tx * sg) * .6 + .22 * math.sin(tt * 7 + k * 2)) * sg + (math.pi if (mode == 'rope' and tx * sg < 0) else 0))
            cl.keyframe_insert('location', frame=f); cl.keyframe_insert('rotation_euler', frame=f); cl.keyframe_insert('scale', frame=f)
        for k, (fl, a_) in enumerate(flames):
            i = int(a_ * (n - 1)); x, y, tx, ty = S[i]; pu = 1 + .12 * math.sin(tt * 11 + k * 3)
            fl.location = (x, y - WB * taper(a_) * .75, fl.location.z); fl.scale = (pu * (1 if k % 2 else -1), pu, 1); fl.keyframe_insert('location', frame=f); fl.keyframe_insert('scale', frame=f)
        if mode == 'rope':
            ph = 2 * math.pi * (tt - .44) / .55 + math.pi; root.location = (0, Y0 - 1.1 * math.sin(ph), 0); root.keyframe_insert('location', frame=f)
    if mode == 'fly':                                                # the fire breath: glowing blobs from the mouth down at the hero, with an orange light
        hot = [emit_mat('breath%d' % k, c, 4.0) for k, c in enumerate(((1.0, .5, .08), (1.0, .8, .2), (1.0, .3, .05)))]; rs = random.Random(8); tf = t0 + 1.12
        x, y, tx, ty = spine(tf + .1)[0]; mouth = Vector((x - 3.3 * WB, Y0 - .1, y - .25 * WB)); tgt = Vector((.5, .3, .7))
        broot = bpy.data.objects.new('breathroot', None); bpy.context.scene.collection.objects.link(broot)
        for k in range(22):
            ts = tf + k * .035; q = art_card('breath', 'dragon_flame.png', 700, (350, 230), broot, 0); q.rotation_euler = (math.radians(90), 0, rs.uniform(-.4, .4)); q.location = mouth
            off = Vector((rs.uniform(-.5, .5), 0, rs.uniform(-.4, .4)))
            for tq, loc, sc_ in ((ts - .06, mouth, 0.0), (ts, mouth, .8), (ts + .5, tgt + off, 2.6), (ts + .56, tgt + off, 3.0)):
                q.location = loc; q.scale = (sc_ * (1 if k % 2 else -1), sc_, sc_); q.keyframe_insert('location', frame=fr(tq)); q.keyframe_insert('scale', frame=fr(tq))
        lt = bpy.data.lights.new('breathlight', 'POINT'); lt.color = (1.0, .55, .2); lt.shadow_soft_size = .8; lo = bpy.data.objects.new('breathlight', lt); bpy.context.scene.collection.objects.link(lo); lo.location = (.6, -.6, 2.4)
        for f in range(1, nfr + 1):
            t = (f - 1) / FPS; lt.energy = 900 * max(0.0, min(1.0, (t - tf) / .25)) * (.8 + .2 * math.sin(t * 40)); lt.keyframe_insert('energy', frame=f)


def fx_zipcloud(fx, rnd, cam, nfr):
    """The balloon gag's cloud: 'zipcloud:t0:dur:x0:s'. While he zips round the sky (the 'zip' act, same path) he trails puffs
    of white cloud that bloom and fade; as he lands the last of it wraps round his neck as the ring of cloud and stays."""
    p = fx.split(':'); t0, dur, x0, s_ = float(p[1]), float(p[2]), float(p[3]), float(p[4]); ink = bpy.data.materials.get('ink')
    m = toon_mat('zipcloud', (1, 1, 1), .75); rs = random.Random(12); tt = t0
    while tt < t0 + dur - .1:
        u = (tt - t0) / dur; px, pz = zip_path(u); pos = Vector((x0 + px + rs.uniform(-.06, .06), .12, pz + 1.05 * s_ + rs.uniform(-.06, .06)))
        q = ball('zippuff', tuple(pos), rs.uniform(.1, .17) * s_, m); inkhull(q, ink, .012); q.visible_shadow = False
        for tq, sc_ in ((tt - .06, 0.0), (tt, .6), (tt + .2, 1.3), (tt + .75, .9), (tt + 1.0, 0.0)):
            q.scale = (sc_, sc_, sc_ * .8); q.keyframe_insert('scale', frame=fr(tq))
        tt += .045
    NZ = 1.47 * s_; R = .44 * s_
    for k in range(14):                       # the ring: puffs land one after another round his neck, front ones over his collar
        a = 2 * math.pi * k / 14 - math.pi / 2; ta = t0 + dur - .2 + k * .025
        q = ball('ringpuff', (x0 + R * math.cos(a), .42 * s_ * math.sin(a), NZ + .06 * s_ * math.sin(a)), rs.uniform(.13, .17) * s_, m); inkhull(q, ink, .012); q.visible_shadow = False
        for tq, sc_ in ((ta - .06, 0.0), (ta, 1.35), (ta + .12, .9), (ta + .2, 1.0)):
            q.scale = (sc_, sc_, sc_ * .75); q.keyframe_insert('scale', frame=fr(tq))


def fx_soul(fx, rnd, cam, nfr):
    """'soul:t0:tback:x:z': his heart stops and his little ghost (tools/op12_dragon_card.py paints it) floats up out of his chest,
    wobbling, harp-style; at tback it is yanked back down like a rubber band (stretched tall) and snaps into him."""
    p = fx.split(':'); t0, tb, x, z = float(p[1]), float(p[2]), float(p[3]), float(p[4])
    root = bpy.data.objects.new('soulroot', None); bpy.context.scene.collection.objects.link(root); root.rotation_euler = (math.radians(90), 0, 0)
    g = art_card('soul', 'soul.png', 560, (300, 260), root, 0, .95)
    for f in range(1, nfr + 1):
        t = (f - 1) / FPS
        if t < t0: sc_, zz, xx, sy = 0.0, z, x, 1.0
        elif t < tb:
            u = t - t0; sc_ = min(1.0, u / .25); zz = z + 1.45 * (1 - math.exp(-2.2 * u)) + .05 * math.sin(u * 5); xx = x + .16 * math.sin(u * 3.4); sy = 1 + .06 * math.sin(u * 7)
        else:
            u = min(1.0, (t - tb) / .14); sc_ = 1.0 if u < 1 else 0.0; zz = z + 1.45 * (1 - u ** 2); xx = x; sy = 1 + 1.1 * u
        g.location = (xx, zz, .32); g.scale = (sc_ / max(.6, sy ** .5), sc_ * sy, 1); g.keyframe_insert('location', frame=f); g.keyframe_insert('scale', frame=f)


def fx_mallet(fx, rnd, cam, nfr):
    """The hammerspace mallet: 'mallet:tin:thit:tout:px:pz'. A huge cartoon mallet pops into his hands out of nowhere (a puff),
    winds back over his head, whips down onto the caption word at thit, bounces, and vanishes in a puff at tout. It pivots at
    his hands (px, pz), which the shot's grip acts hold there."""
    p = fx.split(':'); tin, thit, tout, px, pz = (float(v) for v in p[1:6]); ink = bpy.data.materials.get('ink')
    wood, head_c, band = toon_mat('mallwood', (.78, .5, .26), .3), toon_mat('mallhead', (.92, .66, .38), .3), toon_mat('mallband', (.42, .24, .12), .25)
    piv = bpy.data.objects.new('mallet', None); bpy.context.scene.collection.objects.link(piv); piv.location = (px, -.36, pz)
    L = 1.0; h = cyl('mallh', (0, 0, L / 2), .045, L, wood, 12); h.parent = piv; inkhull(h, ink, .012)
    hd = cyl('mallhd', (0, 0, L + .02), .26, .62, head_c, 20, (0, math.radians(90), 0)); hd.parent = piv; inkhull(hd, ink, .02)
    for sx in (-.24, .24): b_ = cyl('mallb', (sx, 0, L + .02), .27, .06, band, 20, (0, math.radians(90), 0)); b_.parent = piv
    def ang(t):                                          # degrees from straight up, positive swings toward +x (down onto the word)
        if t < thit - .45: return -25 + 4 * math.sin(t * 9)
        if t < thit - .12: return -25 - 30 * min(1.0, (t - (thit - .45)) / .25)      # the wind-up
        if t < thit: return -55 + (176 + 55) * ((t - (thit - .12)) / .12) ** 2        # the whip down
        return 176 - 22 * math.exp(-6 * (t - thit)) * abs(math.sin(14 * (t - thit)))   # the bounce off the word
    poof = toon_mat('poof', (1, 1, 1), .8)
    for tp in (tin, tout):
        for k in range(6):
            q = ball('poof', (px + rnd.uniform(-.35, .35), -.4, pz + .6 + rnd.uniform(-.3, .3)), rnd.uniform(.1, .18), poof); inkhull(q, ink, .01); q.visible_shadow = False
            for tq, sc_ in ((tp - .06, 0.0), (tp, 1.4), (tp + .25, .8), (tp + .4, 0.0)): q.scale = (sc_, sc_, sc_); q.keyframe_insert('scale', frame=fr(tq))
    for f in range(1, nfr + 1):
        t = (f - 1) / FPS; on = 1.0 if tin <= t <= tout else 0.0; pop = on * min(1.0, (t - tin) / .1) * (1 + .3 * math.sin(min(1.0, (t - tin) / .1) * math.pi)) if on else 0.0
        piv.rotation_euler = (0, math.radians(ang(t)), 0); piv.scale = (pop, pop, pop * (1 - .15 * math.exp(-8 * max(0.0, t - thit)) * (t > thit)))
        piv.keyframe_insert('rotation_euler', frame=f); piv.keyframe_insert('scale', frame=f)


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
            elif mode == 'squish':                 # bonked flat at t1 - .8: a pancake that wobbles, then peels back up at the end
                ti = t1 - .8; k = 0.0 if t < ti else (.82 - .12 * math.exp(-5 * (t - ti)) * math.cos(26 * (t - ti)))
                sz = 1 - k; sx = 1 + .65 * k; o.location.z = z - .06 * k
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
