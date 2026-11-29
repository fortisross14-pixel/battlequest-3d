"""
BattleQuest 3D: the hoplite test unit, built in Blender (bpy) from script.

Run:  <venv>/bin/python scripts/models/build_hoplite.py
Out:  assets3d/hoplite.blend           (the source scene: mesh, armature, actions)
      src/assets/models/hoplite.bin    (geometry + baked animation frames for the game)
      src/assets/models/hoplite.json   (layout of the .bin)

How it works
- Low-poly parts (bevelled, faceted) are modelled with bmesh and joined into one mesh.
- Every part is skinned rigidly to one bone of a small armature.
- Colours come from a shared palette texture (painted in the game): each part's faces get
  the UV of one palette cell; the shield face gets UVs into an emblem slot (decal = 1), so
  the game can pick a different emblem per soldier.
- Three actions (idle, walk, thrust) are keyed on the bones and baked: for every frame the
  deformed vertex positions are written out (vertex animation), so the game can draw a whole
  formation as one instanced mesh with each soldier on its own frame.
Axes: Blender Z up, model faces +X, shield on the left (-Y). The game converts to Y up.
"""
import json
import math
import os
import struct

import bpy  # noqa: E402 (bpy first: it provides bmesh and mathutils)
import bmesh
from mathutils import Euler, Matrix, Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT_BIN = os.path.join(ROOT, 'src/assets/models/hoplite.bin')
OUT_JSON = os.path.join(ROOT, 'src/assets/models/hoplite.json')
OUT_BLEND = os.path.join(ROOT, 'assets3d/hoplite.blend')

# Palette cells (16 × 8 grid in the top half of the 1024² texture; the game paints them).
CELL = {
    'skin': 0, 'bronze': 1, 'bronzeDark': 2, 'linen': 3, 'leather': 4, 'wood': 5, 'iron': 6,
    'team': 7, 'teamDark': 8, 'teamTrim': 9, 'hair': 10, 'sandal': 11, 'eye': 12,
}


def cell_uv(name):
    i = CELL[name]
    cx, cy = i % 16, i // 16
    # Texture: top half holds the palette; UV v grows upwards (0 = bottom).
    return ((cx + 0.5) / 16, 1 - (cy + 0.5) / 16)


# ---------- Scene ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 24

parts = []  # (bmesh object name, bone name)


def new_part(name, bone, build, color, decal=False, shade=None):
    """Builds a part with bmesh, gives every face the palette UV (or emblem UVs)."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    build(bm)
    uv = bm.loops.layers.uv.new('UVMap')
    dec = bm.faces.layers.int.new('decal')
    u, v = cell_uv(color)
    for f in bm.faces:
        f[dec] = 0
        for l in f.loops:
            l[uv].uv = (u, v)
    if decal:
        decal(bm, uv, dec)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    parts.append((ob, bone))
    return ob


def tf(bm, verts, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    m = Matrix.Translation(loc) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((*scale, 1))
    bmesh.ops.transform(bm, matrix=m, verts=verts)


def cyl(bm, r1, r2, h, seg, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    g = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=seg, radius1=r1, radius2=r2, depth=h)
    tf(bm, g['verts'], loc, rot, scale)
    return g['verts']


def box(bm, sx, sy, sz, loc=(0, 0, 0), rot=(0, 0, 0), bevel=0.0):
    g = bmesh.ops.create_cube(bm, size=1)
    tf(bm, g['verts'], loc, rot, (sx, sy, sz))
    if bevel:
        edges = list({e for v in g['verts'] for e in v.link_edges})
        bmesh.ops.bevel(bm, geom=edges, offset=bevel, segments=1, affect='EDGES')
    return g['verts']


def ico(bm, r, sub, loc=(0, 0, 0), scale=(1, 1, 1)):
    g = bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    tf(bm, g['verts'], loc, (0, 0, 0), scale)
    return g['verts']


def uvsphere(bm, r, segs, rings, loc=(0, 0, 0), scale=(1, 1, 1)):
    g = bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=r)
    tf(bm, g['verts'], loc, (0, 0, 0), scale)
    return g['verts']


# Proportions (model units; the whole man stands about 0.62 tall).
HIP = 0.27
CHEST = 0.42
NECK = 0.455

# Legs: thigh (bare), knee, bronze greave, sandal.
for side, sy in (('l', -0.045), ('r', 0.045)):
    new_part(f'thigh_{side}', f'leg_{side}', lambda bm, sy=sy: cyl(bm, 0.03, 0.026, 0.12, 6, (0, sy, HIP - 0.07)), 'skin')
    new_part(f'greave_{side}', f'shin_{side}', lambda bm, sy=sy: cyl(bm, 0.03, 0.024, 0.115, 6, (0.004, sy, 0.085)), 'bronze')
    new_part(f'foot_{side}', f'shin_{side}', lambda bm, sy=sy: box(bm, 0.07, 0.038, 0.024, (0.016, sy, 0.012), bevel=0.006), 'sandal')

# Kilt (pteruges) in team colour, and the linen corselet with a trim band.
new_part('kilt', 'hips', lambda bm: cyl(bm, 0.085, 0.07, 0.075, 8, (0, 0, HIP + 0.005)), 'team')
new_part('kiltTrim', 'hips', lambda bm: cyl(bm, 0.087, 0.087, 0.012, 8, (0, 0, HIP - 0.03)), 'teamTrim')
new_part('corselet', 'spine', lambda bm: cyl(bm, 0.072, 0.088, 0.13, 8, (0, 0, CHEST - 0.07), scale=(0.85, 1, 1)), 'linen')
new_part('belt', 'spine', lambda bm: cyl(bm, 0.075, 0.075, 0.016, 8, (0, 0, CHEST - 0.13), scale=(0.86, 1, 1)), 'teamDark')
new_part('shoulders', 'spine', lambda bm: box(bm, 0.11, 0.2, 0.03, (0, 0, CHEST - 0.005), bevel=0.01), 'linen')

# Head, beard, and the Corinthian helmet with a crest.
new_part('neck', 'head', lambda bm: cyl(bm, 0.025, 0.025, 0.04, 6, (0, 0, NECK - 0.01)), 'skin')
new_part('face', 'head', lambda bm: ico(bm, 0.05, 1, (0.006, 0, NECK + 0.045), (1, 0.92, 1.08)), 'skin')
new_part('beard', 'head', lambda bm: ico(bm, 0.03, 1, (0.035, 0, NECK + 0.012), (0.8, 1.2, 0.9)), 'hair')


def helmet(bm):
    # Dome over the head, cheek guards forward, a nose guard, an eye slot left open.
    uvsphere(bm, 0.062, 8, 5, (0, 0, NECK + 0.058), (1.02, 0.95, 0.95))
    for sy in (-0.032, 0.032):
        box(bm, 0.03, 0.012, 0.06, (0.045, sy, NECK + 0.02), (0, 0, 0.25 if sy > 0 else -0.25), bevel=0.004)
    box(bm, 0.012, 0.012, 0.04, (0.065, 0, NECK + 0.045))
    # Neck guard.
    box(bm, 0.03, 0.09, 0.03, (-0.04, 0, NECK + 0.015), (0, 0.3, 0), bevel=0.005)


new_part('helmet', 'head', helmet, 'bronze')


def crest(bm):
    # A high horsehair crest: an arc of short segments from brow to nape.
    n = 7
    for i in range(n):
        a = math.pi * (0.15 + 0.7 * i / (n - 1))
        x = math.cos(a) * 0.06
        z = NECK + 0.065 + math.sin(a) * 0.06
        box(bm, 0.03, 0.018, 0.045, (x, 0, z), (0, -a + math.pi / 2, 0), bevel=0.004)


new_part('crest', 'head', crest, 'team')
new_part('crestHolder', 'head', lambda bm: box(bm, 0.11, 0.014, 0.012, (-0.002, 0, NECK + 0.112), bevel=0.003), 'bronzeDark')

# Arms: the spear arm (right, +Y) and the shield arm (left, -Y).
for side, sy in (('l', -0.105), ('r', 0.105)):
    new_part(f'upper_{side}', f'arm_{side}', lambda bm, sy=sy: cyl(bm, 0.022, 0.019, 0.1, 6, (0, sy, CHEST - 0.055)), 'skin')
    new_part(f'fore_{side}', f'fore_{side}', lambda bm, sy=sy: cyl(bm, 0.019, 0.017, 0.09, 6, (0.045, sy, CHEST - 0.11), (0, math.pi / 2, 0)), 'skin')
    new_part(f'hand_{side}', f'fore_{side}', lambda bm, sy=sy: ico(bm, 0.02, 1, (0.095, sy, CHEST - 0.11)), 'skin')


# The aspis: a deep, round, dished shield with a bronze rim; the face carries the emblem.
SH_C = Vector((0.13, -0.07, CHEST - 0.1))
SH_R = 0.15
# The shield faces forward (+X): its disc lies in the Y–Z plane.
FACE_OUT = (0, math.pi / 2, 0)


def shield_body(bm):
    # The bowl behind the face.
    cyl(bm, SH_R * 0.92, SH_R, 0.04, 16, SH_C + Vector((-0.02, 0, 0)), FACE_OUT)


def shield_rim(bm):
    g = bmesh.ops.create_cone(bm, cap_ends=False, segments=16, radius1=SH_R + 0.013, radius2=SH_R + 0.013, depth=0.022)
    tf(bm, g['verts'], SH_C + Vector((0.002, 0, 0)), FACE_OUT)


def shield_face(bm):
    # A 16-gon disc facing out (+X), its centre pushed out a little (the aspis is dished).
    g = bmesh.ops.create_circle(bm, cap_ends=True, segments=16, radius=SH_R)
    tf(bm, g['verts'], SH_C + Vector((0.004, 0, 0)), FACE_OUT)
    for v in g['verts']:
        r = math.hypot(v.co.y - SH_C.y, v.co.z - SH_C.z) / SH_R
        v.co.x += 0.012 * (1 - r * r)


def face_decal(bm, uv, dec):
    # Planar UVs into emblem slot 0 (bottom row of the texture, first quarter); the game
    # shifts them per soldier to pick the emblem. Seen from the front: +Y is the viewer's left.
    for f in bm.faces:
        f[dec] = 1
        for l in f.loops:
            p = l.vert.co
            du = -(p.y - SH_C.y) / (2 * SH_R) + 0.5
            dv = (p.z - SH_C.z) / (2 * SH_R) + 0.5
            l[uv].uv = (du * 0.25, 0.25 + dv * 0.25)


new_part('shieldBody', 'fore_l', shield_body, 'bronzeDark')
new_part('shieldRim', 'fore_l', shield_rim, 'bronze')
new_part('shieldFace', 'fore_l', shield_face, 'team', decal=face_decal)

# The dory: a 2.4 m spear (about 1.15 here), leaf blade forward, bronze butt-spike behind.
SP_Y = 0.105
SP_Z = CHEST - 0.11


def spear(bm):
    cyl(bm, 0.008, 0.008, 1.0, 5, (0.095, SP_Y, SP_Z), (0, math.pi / 2, 0))


def blade(bm):
    v = cyl(bm, 0.018, 0.0, 0.09, 4, (0.64, SP_Y, SP_Z), (0, math.pi / 2, 0), (1, 0.45, 1))
    return v


new_part('spear', 'fore_r', spear, 'wood')
new_part('blade', 'fore_r', blade, 'iron')
new_part('butt', 'fore_r', lambda bm: cyl(bm, 0.0, 0.01, 0.05, 4, (-0.43, SP_Y, SP_Z), (0, math.pi / 2, 0)), 'bronze')

# ---------- Armature ----------
arm_data = bpy.data.armatures.new('Rig')
rig = bpy.data.objects.new('Rig', arm_data)
scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='EDIT')
eb = arm_data.edit_bones
B = {}


def bone(name, head, tail, parent=None):
    b = eb.new(name)
    b.head = head
    b.tail = tail
    if parent:
        b.parent = B[parent]
    B[name] = b


bone('hips', (0, 0, HIP), (0, 0, HIP + 0.05))
bone('spine', (0, 0, HIP + 0.04), (0, 0, CHEST), 'hips')
bone('head', (0, 0, NECK - 0.02), (0, 0, NECK + 0.1), 'spine')
for side, sy in (('l', -0.105), ('r', 0.105)):
    bone(f'arm_{side}', (0, sy, CHEST), (0, sy, CHEST - 0.105), 'spine')
    bone(f'fore_{side}', (0, sy, CHEST - 0.105), (0.09, sy, CHEST - 0.11), f'arm_{side}')
for side, sy in (('l', -0.045), ('r', 0.045)):
    bone(f'leg_{side}', (0, sy, HIP), (0, sy, 0.15), 'hips')
    bone(f'shin_{side}', (0, sy, 0.15), (0, sy, 0.02), f'leg_{side}')
bpy.ops.object.mode_set(mode='OBJECT')

# Join the parts into one mesh, with a vertex group per bone.
for ob, bname in parts:
    vg = ob.vertex_groups.new(name=bname)
    vg.add(list(range(len(ob.data.vertices))), 1.0, 'REPLACE')
bpy.ops.object.select_all(action='DESELECT')
for ob, _ in parts:
    ob.select_set(True)
body = parts[0][0]
bpy.context.view_layer.objects.active = body
bpy.ops.object.join()
body.name = 'Hoplite'
mod = body.modifiers.new('Armature', 'ARMATURE')
mod.object = rig
body.parent = rig

# ---------- Animation ----------
rig.animation_data_create()
pb = rig.pose.bones
for p in pb:
    p.rotation_mode = 'QUATERNION'

from mathutils import Quaternion  # noqa: E402


def rotw(name, axis, angle):
    """Rotates a bone about a world axis (in its rest frame): 'Y' pitches forward/back."""
    p = pb[name]
    rest = p.bone.matrix_local.to_3x3()
    ax = Vector({'X': (1, 0, 0), 'Y': (0, 1, 0), 'Z': (0, 0, 1)}[axis])
    q = Quaternion(rest.inverted() @ ax, angle)
    p.rotation_quaternion = p.rotation_quaternion @ q

CLIPS = []  # (name, frames)


def key_clip(name, frames, pose_fn):
    act = bpy.data.actions.new(name)
    rig.animation_data.action = act
    for f in range(frames):
        t = f / frames
        for p in pb:
            p.rotation_quaternion = (1, 0, 0, 0)
            p.location = (0, 0, 0)
        pose_fn(t)
        for p in pb:
            p.keyframe_insert('rotation_quaternion', frame=f)
            p.keyframe_insert('location', frame=f)
    CLIPS.append((name, frames, act))


def ready_pose():
    # Shield held square to the front, spear levelled underarm, point a little down.
    rotw('arm_l', 'Y', -0.25)
    rotw('fore_l', 'Y', 0.25)
    rotw('arm_r', 'Y', -0.2)
    rotw('fore_r', 'Y', 0.12)


def idle(t):
    ready_pose()
    s = math.sin(t * 2 * math.pi)
    rotw('spine', 'Y', 0.03 + 0.015 * s)
    pb['hips'].location = (0, 0, 0.002 * s)
    rotw('head', 'Z', 0.08 * math.sin(t * 2 * math.pi + 1))


def walk(t):
    ready_pose()
    a = t * 2 * math.pi
    s = math.sin(a)
    rotw('leg_l', 'Y', 0.45 * s)
    rotw('leg_r', 'Y', -0.45 * s)
    rotw('shin_l', 'Y', -0.5 * max(0, math.sin(a + 1.3)))
    rotw('shin_r', 'Y', -0.5 * max(0, -math.sin(a + 1.3)))
    pb['hips'].location = (0, 0, 0.007 * abs(math.cos(a)))
    rotw('spine', 'Y', 0.08)
    rotw('spine', 'Z', 0.05 * s)


def thrust(t):
    ready_pose()
    # Brace, draw back a little, then a quick thrust forward and recover.
    a = t * 2 * math.pi
    lunge = max(0.0, math.sin(a))
    draw = max(0.0, -math.sin(a))
    rotw('spine', 'Y', 0.12 + 0.18 * lunge)
    rotw('spine', 'Z', 0.12 * lunge - 0.06 * draw)
    rotw('arm_r', 'Y', -0.55 * lunge + 0.25 * draw)
    rotw('fore_r', 'Y', 0.45 * lunge - 0.2 * draw)
    pb['hips'].location = (0.025 * lunge, 0, -0.01)
    rotw('leg_l', 'Y', -0.35)
    rotw('leg_r', 'Y', 0.3)
    rotw('shin_l', 'Y', -0.25)


key_clip('idle', 8, idle)
key_clip('walk', 16, walk)
key_clip('thrust', 12, thrust)

# ---------- Bake ----------
dg = bpy.context.evaluated_depsgraph_get()
base = body.data
# Triangulate the base for export (index order stays the same for every frame).
base_bm = bmesh.new()
base_bm.from_mesh(base)
bmesh.ops.triangulate(base_bm, faces=base_bm.faces)
uvl = base_bm.loops.layers.uv['UVMap']
decl = base_bm.faces.layers.int['decal']
# Unshared corners: split by UV and decal so each corner keeps its own UV.
corners = {}
verts_out = []  # (original vert index, u, v, decal)
indices = []
for f in base_bm.faces:
    for l in f.loops:
        k = (l.vert.index, round(l[uvl].uv.x, 5), round(l[uvl].uv.y, 5), f[decl])
        if k not in corners:
            corners[k] = len(verts_out)
            verts_out.append(k)
        indices.append(corners[k])
base_bm.free()


def frame_positions():
    dg.update()
    ev = body.evaluated_get(dg)
    m = ev.to_mesh()
    co = [v.co.copy() for v in m.vertices]
    ev.to_mesh_clear()
    return co


frames = []
clips_meta = []
for name, n, act in CLIPS:
    rig.animation_data.action = act
    start = len(frames)
    for f in range(n):
        scene.frame_set(f)
        frames.append(frame_positions())
    clips_meta.append({'name': name, 'start': start, 'frames': n})

# Bounds for 16-bit quantisation (Blender → game axes: x, z, -y).
xs, ys, zs = [], [], []
for co in frames:
    for c in co:
        xs.append(c.x); ys.append(c.z); zs.append(-c.y)
lo = [min(xs), min(ys), min(zs)]
hi = [max(xs), max(ys), max(zs)]

nv = len(verts_out)
os.makedirs(os.path.dirname(OUT_BIN), exist_ok=True)
with open(OUT_BIN, 'wb') as fh:
    # uv (2 × f32), decal (u8, padded to 4 bytes per vertex), index (u16), frames (3 × u16 per vertex per frame)
    for (_, u, v, d) in verts_out:
        fh.write(struct.pack('<ff', u, v))
    for (_, _, _, d) in verts_out:
        fh.write(struct.pack('<B', d))
    fh.write(b'\0' * ((4 - nv % 4) % 4))
    for i in indices:
        fh.write(struct.pack('<H', i))
    if len(indices) % 2:
        fh.write(b'\0\0')
    for co in frames:
        for (vi, _, _, _) in verts_out:
            c = co[vi]
            g = (c.x, c.z, -c.y)
            q = [int(round((g[a] - lo[a]) / max(1e-9, hi[a] - lo[a]) * 65535)) for a in range(3)]
            fh.write(struct.pack('<HHH', *q))

meta = {
    'name': 'hoplite',
    'vertices': nv,
    'indices': len(indices),
    'frames': len(frames),
    'clips': clips_meta,
    'min': lo,
    'max': hi,
    'triangles': len(indices) // 3,
}
with open(OUT_JSON, 'w') as fh:
    json.dump(meta, fh, indent=1)

os.makedirs(os.path.dirname(OUT_BLEND), exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND)
print('hoplite:', meta['triangles'], 'triangles,', nv, 'vertices,', len(frames), 'frames,', os.path.getsize(OUT_BIN), 'bytes')
