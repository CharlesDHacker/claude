# Blender world: the island split by the ten-day admiral duel. The left half (-x) burns forever (black basalt, lava rivers,
# a burning sea, volcanic spires, dead trees); the right half (+x) is frozen forever (ice plains, ice spikes, a frozen
# sea, glacier cliffs). The duel ground at the origin stays fairly flat for the paper characters.
# Run headless:  blender -b -P tools/blender/duel_isle.py -- worlds/duelIsle.glb
# Axes: Blender is z-up; the glTF export turns Blender +y into engine -z (away from the camera), so backdrops sit at +y.
# Material names tell the engine how to shade each mesh: rock*, ash*, ice*, snow*, lava* (glows), steam*.
import bpy, bmesh, math, random, sys
from mathutils import Vector, noise

out = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "duelIsle.glb"
random.seed(909)
bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene

def mat(name, col):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*col, 1)
    if name.startswith("lava"): b.inputs["Emission Color"].default_value = (*col, 1); b.inputs["Emission Strength"].default_value = 3
    return m

def obj_from_bm(name, bm, m):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new(name, me); scn.collection.objects.link(ob)
    me.materials.append(m); return ob

def color_layer(me):
    return me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")

def smooth(a, b, x): t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def mix(c1, c2, t): return tuple(c1[i] + (c2[i] - c1[i]) * t for i in range(3))

# ---- terrain: one grid, height from noise, flat at the duel ground, rising to ridges at the back ----
N, S = 180, 180.0
bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=N, y_segments=N, size=S / 2)
def height(x, y):
    r = math.hypot(x, y * 1.3); flat = smooth(7, 22, r)
    h = noise.noise(Vector((x * .045, y * .045, 1.7))) * 2.2 + noise.noise(Vector((x * .16, y * .16, 4.1))) * .5
    back = smooth(25, 85, y) * (10 + 9 * noise.noise(Vector((x * .03, 3.3, y * .02))))   # mountains behind
    rift = -1.4 * math.exp(-(x * x) / 6) * smooth(10, 30, abs(y))                         # a crack down the middle
    return (h + .15 * noise.noise(Vector((x * .7, y * .7, 9)))) * (.12 + .88 * flat) + back * (.4 + .6 * flat) + rift
for v in bm.verts: v.co.z = height(v.co.x, v.co.y)
ter = obj_from_bm("terrain", bm, mat("rock_ground", (1, 1, 1)))
col = color_layer(ter.data)
BAS, BAS2, EMB = (.09, .06, .07), (.2, .1, .08), (.75, .2, .05)
ICE, ICE2, SNOW = (.55, .78, .95), (.3, .55, .85), (.92, .96, 1.0)
for i, v in enumerate(ter.data.vertices):
    x, y, z = v.co; n = noise.noise(Vector((x * .3, y * .3, 2))); side = smooth(-3, 3, x + 2.5 * noise.noise(Vector((0, y * .08, 5))))
    fire = mix(BAS, BAS2, .5 + .5 * n)
    if z < .2 and abs(x) > 3: fire = mix(fire, EMB, .35 * smooth(.2, -.6, z))   # hot low ground glows red
    ice = mix(ICE2, ICE, .5 + .5 * n); ice = mix(ice, SNOW, smooth(.3, 2.5, z) * .8)
    c = mix(fire, ice, side); col.data[i].color = (*c, 1)
bpy.context.view_layer.objects.active = ter; ter.select_set(True); bpy.ops.object.shade_smooth()

def add(prim, name, m, loc, scale=(1, 1, 1), rot=(0, 0, 0), **kw):
    getattr(bpy.ops.mesh, "primitive_" + prim + "_add")(location=loc, rotation=rot, **kw)
    ob = bpy.context.active_object; ob.name = name; ob.scale = scale; ob.data.materials.append(m); return ob

def ground(x, y): return height(x, y)

# ---- the burning half ----
lava, lava2, ash, rock = mat("lava_river", (1.0, .38, .06)), mat("lava_sea", (1.0, .25, .03)), mat("ash_tree", (.08, .06, .06)), mat("rock_spire", (.13, .09, .09))
# lava rivers: ribbons that wind from the mountains to the sea, laid just over the ground
for k in range(5):
    x0 = -14 - k * 9 + random.uniform(-3, 3); pts = []
    for j in range(60):
        y = 70 - j * 2.2; x = x0 + 6 * math.sin(j * .18 + k) + 3 * noise.noise(Vector((k, j * .1, 0)))
        pts.append((x, y))
    bm = bmesh.new(); W = .9 + k * .25; prev = None
    for j, (x, y) in enumerate(pts):
        a = bm.verts.new((x - W, y, ground(x - W, y) + .06)); b = bm.verts.new((x + W, y, ground(x + W, y) + .06))
        if prev: bm.faces.new((prev[0], prev[1], b, a))
        prev = (a, b)
    obj_from_bm("lava_river_%d" % k, bm, lava)
# the burning sea on the far left
add("plane", "lava_sea", lava2, (-115, 0, -.4), (50, 120, 1))
# volcanic spires and a smoking volcano behind
for k in range(26):
    x, y = random.uniform(-80, -10), random.uniform(10, 75); h = random.uniform(4, 16)
    s = add("cone", "spire_%d" % k, rock, (x, y, ground(x, y) + h / 2 - .5), (random.uniform(1.2, 3), random.uniform(1.2, 3), h / 2), (random.uniform(-.15, .15), random.uniform(-.15, .15), random.uniform(0, 6)), vertices=7)
add("cone", "volcano", rock, (-45, 95, 14), (38, 30, 22), vertices=24, radius2=.18)
add("cylinder", "lava_crater", lava, (-45, 95, 36.2), (6.5, 5, .3))
# dead burnt trees near the duel ground
for k in range(14):
    x, y = random.uniform(-38, -7), random.uniform(-12, 30)
    if math.hypot(x, y) < 9: continue
    z = ground(x, y); h = random.uniform(2.5, 5); tr = add("cylinder", "tree_%d" % k, ash, (x, y, z + h / 2), (.18, .18, h / 2), (random.uniform(-.2, .2), random.uniform(-.2, .2), 0), vertices=6)
    for b in range(3):
        a = random.uniform(0, 6.28); add("cylinder", "branch_%d_%d" % (k, b), ash, (x + math.cos(a) * .6, y + math.sin(a) * .6, z + h * random.uniform(.55, .9)), (.07, .07, .9), (math.cos(a) * .9, math.sin(a) * .9, 0), vertices=5)
# glowing cracks in the near ground on the fire side
for k in range(40):
    x, y = random.uniform(-30, -3), random.uniform(-14, 20); L = random.uniform(1, 3.5); a = random.uniform(0, 3.14)
    add("cube", "lava_crack_%d" % k, lava, (x, y, ground(x, y) + .02), (L, .07, .04), (0, 0, a))

# ---- the frozen half ----
ice, ice2, snow = mat("ice_spike", (.62, .86, 1.0)), mat("ice_sea", (.7, .88, 1.0)), mat("snow_drift", (.95, .97, 1.0))
for k in range(70):
    x, y = random.uniform(6, 80), random.uniform(-10, 70)
    if math.hypot(x, y) < 9: continue
    h = random.uniform(1.5, 9) * (1 + y / 70); n = random.randint(1, 4)
    for j in range(n):
        add("cone", "ice_%d_%d" % (k, j), ice, (x + random.uniform(-1, 1), y + random.uniform(-1, 1), ground(x, y) + h * .4), (random.uniform(.4, 1.1), random.uniform(.4, 1.1), h * random.uniform(.5, 1)), (random.uniform(-.35, .35), random.uniform(-.35, .35), random.uniform(0, 6)), vertices=4)
# glacier cliffs behind the ice field
for k in range(12):
    x = 10 + k * 7 + random.uniform(-2, 2); y = 78 + random.uniform(-6, 6); h = random.uniform(14, 30)
    add("cube", "glacier_%d" % k, ice, (x, y, h / 2), (random.uniform(3, 5), random.uniform(3, 6), h / 2), (0, 0, random.uniform(-.3, .3)))
# a frozen tsunami: a curling wall of ice on the far right
bm = bmesh.new(); rows = []
for j in range(30):
    y = -40 + j * 4; row = []
    for i in range(14):
        t = i / 13; ang = t * 3.4
        row.append(bm.verts.new((118 - 10 * math.sin(ang) * (1 + .2 * math.sin(j * .4)), y, 12 * (1 - math.cos(ang)) * (1 + .15 * math.sin(j * .7)))))
    rows.append(row)
for j in range(len(rows) - 1):
    for i in range(13): bm.faces.new((rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]))
obj_from_bm("ice_wave", bm, ice)
add("plane", "ice_sea", ice2, (115, 0, -.35), (50, 120, 1))
for k in range(30):
    x, y = random.uniform(5, 40), random.uniform(-15, 25)
    if math.hypot(x, y) < 8: continue
    add("uv_sphere", "drift_%d" % k, snow, (x, y, ground(x, y) - .2), (random.uniform(1, 3), random.uniform(.8, 2), random.uniform(.3, .7)), segments=10, ring_count=6)

# ---- export ----
for ob in scn.objects: ob.select_set(True)
bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_apply=True, export_colors=True, export_normals=True, export_materials="EXPORT", export_yup=True)
print("wrote", out, len(scn.objects), "objects")
