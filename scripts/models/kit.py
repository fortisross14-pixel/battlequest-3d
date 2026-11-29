"""
BattleQuest 3D soldier kit for Blender (bpy). Shared by scripts/models/build_troops.py.

A soldier = a body (legs, kilt or tunic, torso armour, head) + a helmet or hat + a shield +
weapons, all low-poly parts skinned rigidly to one 11-bone rig, posed by weapon class and
baked to a vertex-animation file the game draws instanced (src/render3d/vat.ts).

Texture layout (painted by the game, 1024²):
- palette cells: 64 px squares in the top two rows (y 0–128), index i at (i % 16, i // 16);
- shield emblems: three rows of four 256 px slots at y 256, 512, 768 (rows 0, 1, 2); a
  shield face's UVs point at slot 0 of its row and the game shifts them per soldier.
Axes: Blender Z up, the model faces +X, the shield arm is on the left (-Y).
"""
import json
import math
import os
import struct

import bpy  # noqa: E402 (bpy first: it provides bmesh and mathutils)
import bmesh
from mathutils import Euler, Matrix, Quaternion, Vector

# Keep in step with PALETTE in src/render3d/vat.ts.
PALETTE = [
    'skin', 'bronze', 'bronzeDark', 'linen', 'leather', 'wood', 'iron', 'team', 'teamDark', 'teamTrim',
    'hair', 'sandal', 'eye', 'white', 'fur', 'wicker', 'gold', 'cloth', 'clothDark', 'steel',
    'felt', 'feather', 'feather2', 'stone', 'hide',
]
CELL = {n: i for i, n in enumerate(PALETTE)}


def cell_uv(name):
    i = CELL[name]
    cx, cy = i % 16, i // 16
    return ((cx + 0.5) / 16, 1 - (cy + 0.5) / 16)


def emblem_rect(row):
    """UV rect (u0, v0, u1, v1) of slot 0 in an emblem row (v up)."""
    y0 = 256 + 256 * row
    return (0.0, 1 - (y0 + 256) / 1024, 0.25, 1 - y0 / 1024)


# Proportions (model units; a man stands about 0.6 tall).
HIP = 0.27
CHEST = 0.42
NECK = 0.455


class Soldier:
    def __init__(self, name):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        self.name = name
        self.scene = bpy.context.scene
        self.parts = []

    # ---------- geometry helpers ----------
    @staticmethod
    def tf(bm, verts, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
        m = Matrix.Translation(loc) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((*scale, 1))
        bmesh.ops.transform(bm, matrix=m, verts=verts)

    @classmethod
    def cyl(cls, bm, r1, r2, h, seg, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), caps=True):
        g = bmesh.ops.create_cone(bm, cap_ends=caps, cap_tris=False, segments=seg, radius1=r1, radius2=r2, depth=h)
        cls.tf(bm, g['verts'], loc, rot, scale)
        return g['verts']

    @classmethod
    def box(cls, bm, sx, sy, sz, loc=(0, 0, 0), rot=(0, 0, 0), bevel=0.0):
        g = bmesh.ops.create_cube(bm, size=1)
        cls.tf(bm, g['verts'], loc, rot, (sx, sy, sz))
        if bevel:
            edges = list({e for v in g['verts'] for e in v.link_edges})
            bmesh.ops.bevel(bm, geom=edges, offset=bevel, segments=1, affect='EDGES')
        return g['verts']

    @classmethod
    def ico(cls, bm, r, sub, loc=(0, 0, 0), scale=(1, 1, 1)):
        g = bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
        cls.tf(bm, g['verts'], loc, (0, 0, 0), scale)
        return g['verts']

    @classmethod
    def sphere(cls, bm, r, segs, rings, loc=(0, 0, 0), scale=(1, 1, 1)):
        g = bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=r)
        cls.tf(bm, g['verts'], loc, (0, 0, 0), scale)
        return g['verts']

    def part(self, name, bone, build, color, decal=None):
        """A part built by `build(bm)`, coloured by a palette cell, skinned to `bone`.
        `decal` = (row, centre, radius_y, radius_z): planar UVs into an emblem row."""
        me = bpy.data.meshes.new(name)
        bm = bmesh.new()
        build(bm)
        uv = bm.loops.layers.uv.new('UVMap')
        dec = bm.faces.layers.int.new('decal')
        u, v = cell_uv(color)
        for f in bm.faces:
            f[dec] = 0
            for lp in f.loops:
                lp[uv].uv = (u, v)
        if decal:
            row, c, ry, rz = decal
            u0, v0, u1, v1 = emblem_rect(row)
            for f in bm.faces:
                f[dec] = 1
                for lp in f.loops:
                    p = lp.vert.co
                    du = -(p.y - c.y) / (2 * ry) + 0.5
                    dv = (p.z - c.z) / (2 * rz) + 0.5
                    lp[uv].uv = (u0 + du * (u1 - u0), v0 + dv * (v1 - v0))
        bm.to_mesh(me)
        bm.free()
        ob = bpy.data.objects.new(name, me)
        self.scene.collection.objects.link(ob)
        self.parts.append((ob, bone))
        return ob

    # ---------- body ----------
    def body(self, tunic='team', armour='linen', legs='greaves', kilt='team', skin='skin', trim='teamTrim', sleeves=False):
        P, cyl, box, ico = self.part, self.cyl, self.box, self.ico
        for side, sy in (('l', -0.045), ('r', 0.045)):
            thigh = {'trousers': 'cloth', 'hose': 'teamTrim' if side == 'l' else 'team', 'plate': 'steel', 'mail': 'iron'}.get(legs, skin)
            P(f'thigh_{side}', f'leg_{side}', lambda bm, sy=sy: cyl(bm, 0.03, 0.026, 0.12, 6, (0, sy, HIP - 0.07)), thigh)
            shin = {'greaves': 'bronze', 'bare': skin, 'trousers': 'cloth', 'wraps': 'linen', 'hose': 'team', 'plate': 'steel', 'mail': 'iron'}[legs]
            P(f'shin_{side}', f'shin_{side}', lambda bm, sy=sy: cyl(bm, 0.028, 0.023, 0.115, 6, (0.003, sy, 0.085)), shin)
            P(f'foot_{side}', f'shin_{side}', lambda bm, sy=sy: box(bm, 0.07, 0.038, 0.024, (0.016, sy, 0.012), bevel=0.006), 'sandal')
        if kilt:
            P('kilt', 'hips', lambda bm: cyl(bm, 0.085, 0.07, 0.075, 8, (0, 0, HIP + 0.005)), kilt)
            P('kiltTrim', 'hips', lambda bm: cyl(bm, 0.087, 0.087, 0.012, 8, (0, 0, HIP - 0.03)), trim)
        torso = {'linen': 'linen', 'bronze': 'bronze', 'lorica': 'iron', 'tunic': tunic, 'leather': 'leather', 'bare': skin,
                 'mail': 'iron', 'plate': 'steel', 'jack': 'linen', 'lacquer': 'hair', 'cotton': 'white', 'puffed': tunic, 'surcoat': tunic}[armour]
        P('torso', 'spine', lambda bm: cyl(bm, 0.072, 0.088, 0.13, 8, (0, 0, CHEST - 0.07), scale=(0.85, 1, 1)), torso)
        if armour == 'lorica':
            # Segmented bands over a team tunic.
            for k in range(3):
                P(f'band{k}', 'spine', lambda bm, k=k: cyl(bm, 0.082, 0.082, 0.012, 8, (0, 0, CHEST - 0.11 + k * 0.04), scale=(0.86, 1, 1)), 'steel')
        if armour in ('mail', 'plate', 'jack', 'surcoat'):
            # A surcoat or tabard in team colours over the armour (or a padded coat's quilting).
            col = 'team' if armour != 'jack' else 'clothDark'
            if armour == 'surcoat':
                col = 'white' if tunic == 'white' else 'team'
            P('tabard', 'spine', lambda bm: box(bm, 0.02, 0.12, 0.15, (0.07, 0, CHEST - 0.07), bevel=0.004), col)
            P('tabardSkirt', 'hips', lambda bm: cyl(bm, 0.088, 0.078, 0.09, 8, (0, 0, HIP - 0.0)), 'iron' if armour == 'mail' else 'steel' if armour == 'plate' else col)
        if armour == 'lacquer':
            # Samurai do: lacing in the team colour, kusazuri plates below.
            for k in range(3):
                P(f'lace{k}', 'spine', lambda bm, k=k: cyl(bm, 0.082, 0.082, 0.014, 8, (0, 0, CHEST - 0.11 + k * 0.04), scale=(0.86, 1, 1)), 'team')
            P('kusazuri', 'hips', lambda bm: cyl(bm, 0.095, 0.08, 0.085, 8, (0, 0, HIP - 0.005)), 'hair')
            P('sode_l', 'arm_l', lambda bm: box(bm, 0.05, 0.03, 0.07, (0, -0.125, CHEST - 0.03), bevel=0.004), 'team')
            P('sode_r', 'arm_r', lambda bm: box(bm, 0.05, 0.03, 0.07, (0, 0.125, CHEST - 0.03), bevel=0.004), 'team')
        if armour == 'puffed':
            # Landsknecht slashed and puffed sleeves in two colours.
            for side, sy in (('l', -0.105), ('r', 0.105)):
                P(f'puff_{side}', f'arm_{side}', lambda bm, sy=sy: ico(bm, 0.032, 1, (0, sy, CHEST - 0.04), (1, 1, 1.2)), 'teamTrim' if side == 'l' else 'team')
        P('belt', 'spine', lambda bm: cyl(bm, 0.075, 0.075, 0.016, 8, (0, 0, CHEST - 0.13), scale=(0.86, 1, 1)), 'leather' if armour != 'linen' else 'teamDark')
        P('shoulders', 'spine', lambda bm: box(bm, 0.11, 0.2, 0.03, (0, 0, CHEST - 0.005), bevel=0.01), torso if armour not in ('bare',) else skin)
        P('neck', 'head', lambda bm: cyl(bm, 0.025, 0.025, 0.04, 6, (0, 0, NECK - 0.01)), skin)
        P('face', 'head', lambda bm: ico(bm, 0.05, 1, (0.006, 0, NECK + 0.045), (1, 0.92, 1.08)), skin)
        arm = {'mail': 'iron', 'plate': 'steel', 'lacquer': 'hair'}.get(armour, tunic if sleeves else skin)
        for side, sy in (('l', -0.105), ('r', 0.105)):
            P(f'upper_{side}', f'arm_{side}', lambda bm, sy=sy: cyl(bm, 0.022, 0.019, 0.1, 6, (0, sy, CHEST - 0.055)), arm)
            P(f'fore_{side}', f'fore_{side}', lambda bm, sy=sy: cyl(bm, 0.019, 0.017, 0.09, 6, (0.045, sy, CHEST - 0.11), (0, math.pi / 2, 0)), skin)
            P(f'hand_{side}', f'fore_{side}', lambda bm, sy=sy: ico(bm, 0.02, 1, (0.095, sy, CHEST - 0.11)), skin)

    def beard(self, color='hair'):
        self.part('beard', 'head', lambda bm: self.ico(bm, 0.03, 1, (0.035, 0, NECK + 0.012), (0.8, 1.2, 0.9)), color)

    # ---------- helmets and hats ----------
    def helmet(self, kind, crest='team'):
        P, box, cyl, sph = self.part, self.box, self.cyl, self.sphere
        if kind == 'corinthian':
            def h(bm):
                sph(bm, 0.062, 8, 5, (0, 0, NECK + 0.058), (1.02, 0.95, 0.95))
                for sy in (-0.032, 0.032):
                    box(bm, 0.03, 0.012, 0.06, (0.045, sy, NECK + 0.02), (0, 0, 0.25 if sy > 0 else -0.25), bevel=0.004)
                box(bm, 0.012, 0.012, 0.04, (0.065, 0, NECK + 0.045))
                box(bm, 0.03, 0.09, 0.03, (-0.04, 0, NECK + 0.015), (0, 0.3, 0), bevel=0.005)
            P('helmet', 'head', h, 'bronze')
            self.crest_arc(crest, 'fore-aft')
        elif kind == 'spartan':
            self.helmet('corinthian', crest)
        elif kind == 'phrygian':
            def h(bm):
                sph(bm, 0.06, 8, 5, (0, 0, NECK + 0.055))
                cyl(bm, 0.045, 0.0, 0.08, 6, (0.02, 0, NECK + 0.12), (0, -0.7, 0))
                for sy in (-0.035, 0.035):
                    box(bm, 0.025, 0.01, 0.05, (0.04, sy, NECK + 0.02), bevel=0.003)
            P('helmet', 'head', h, 'bronze')
        elif kind == 'montefortino':
            def h(bm):
                sph(bm, 0.06, 8, 4, (0, 0, NECK + 0.06))
                cyl(bm, 0.068, 0.068, 0.01, 8, (0, 0, NECK + 0.04))
                cyl(bm, 0.008, 0.012, 0.025, 5, (0, 0, NECK + 0.12))
            P('helmet', 'head', h, 'bronze')
            P('plume', 'head', lambda bm: box(bm, 0.02, 0.02, 0.07, (-0.01, 0, NECK + 0.16), (0, -0.3, 0), bevel=0.004), crest)
        elif kind == 'galea':
            def h(bm):
                sph(bm, 0.062, 8, 4, (0, 0, NECK + 0.06))
                for sy in (-0.04, 0.04):
                    box(bm, 0.04, 0.01, 0.055, (0.03, sy, NECK + 0.025), bevel=0.003)
                box(bm, 0.035, 0.1, 0.02, (-0.045, 0, NECK + 0.025), (0, 0.4, 0), bevel=0.004)
                box(bm, 0.07, 0.012, 0.008, (0.055, 0, NECK + 0.075))
            P('helmet', 'head', h, 'steel')
            self.crest_arc(crest, 'across')
        elif kind == 'wig':
            P('hair', 'head', lambda bm: sph(bm, 0.056, 8, 4, (-0.008, 0, NECK + 0.05), (1, 1.05, 1.05)), 'hair')
            P('band', 'head', lambda bm: cyl(bm, 0.058, 0.058, 0.012, 8, (-0.005, 0, NECK + 0.065)), 'teamTrim')
        elif kind == 'tiara':
            # A Persian cloth hood that covers the chin.
            P('hood', 'head', lambda bm: sph(bm, 0.06, 8, 5, (-0.005, 0, NECK + 0.05), (1, 1.05, 1.15)), 'linen')
            P('hoodTop', 'head', lambda bm: cyl(bm, 0.04, 0.02, 0.05, 6, (-0.01, 0, NECK + 0.11), (0, -0.3, 0)), 'linen')
        elif kind == 'thracian':
            P('cap', 'head', lambda bm: cyl(bm, 0.055, 0.0, 0.11, 7, (0.005, 0, NECK + 0.1), (0, -0.45, 0)), crest)
            P('capBand', 'head', lambda bm: cyl(bm, 0.058, 0.058, 0.014, 8, (0, 0, NECK + 0.055)), 'teamDark')
        elif kind == 'wolfhood':
            P('hood', 'head', lambda bm: sph(bm, 0.062, 8, 4, (-0.005, 0, NECK + 0.06), (1, 1.02, 0.9)), 'fur')
            P('pelt', 'spine', lambda bm: box(bm, 0.03, 0.16, 0.14, (-0.08, 0, CHEST - 0.03), bevel=0.01), 'fur')
            for sy in (-0.03, 0.03):
                P(f'ear{sy}', 'head', lambda bm, sy=sy: self.cyl(bm, 0.014, 0.0, 0.03, 4, (-0.01, sy, NECK + 0.11)), 'fur')
        elif kind == 'headband':
            P('hair', 'head', lambda bm: sph(bm, 0.052, 8, 4, (-0.01, 0, NECK + 0.055), (1, 1, 0.9)), 'hair')
            P('band', 'head', lambda bm: cyl(bm, 0.054, 0.054, 0.012, 8, (0, 0, NECK + 0.06)), crest)
        elif kind == 'spangenhelm':
            P('helmet', 'head', lambda bm: (cyl(bm, 0.062, 0.0, 0.1, 8, (0, 0, NECK + 0.1)), cyl(bm, 0.063, 0.063, 0.03, 8, (0, 0, NECK + 0.055)), box(bm, 0.012, 0.01, 0.045, (0.062, 0, NECK + 0.035))), 'iron')
        elif kind == 'nasal':
            P('helmet', 'head', lambda bm: (cyl(bm, 0.062, 0.01, 0.1, 8, (0, 0, NECK + 0.095)), box(bm, 0.012, 0.01, 0.05, (0.063, 0, NECK + 0.035))), 'steel')
            P('coif', 'head', lambda bm: cyl(bm, 0.064, 0.06, 0.07, 8, (-0.005, 0, NECK + 0.02)), 'iron')
        elif kind == 'kettle':
            P('helmet', 'head', lambda bm: (sph(bm, 0.058, 8, 4, (0, 0, NECK + 0.065), (1, 1, 0.9)), cyl(bm, 0.11, 0.1, 0.012, 10, (0, 0, NECK + 0.06))), 'steel')
        elif kind == 'sallet':
            P('helmet', 'head', lambda bm: (sph(bm, 0.062, 8, 4, (0, 0, NECK + 0.06)), cyl(bm, 0.07, 0.04, 0.05, 8, (-0.05, 0, NECK + 0.035), (0, -1.2, 0))), 'steel')
        elif kind == 'bascinet':
            P('helmet', 'head', lambda bm: (sph(bm, 0.064, 8, 5, (0, 0, NECK + 0.055), (1.05, 1, 1.15)), cyl(bm, 0.03, 0.0, 0.07, 6, (0.075, 0, NECK + 0.045), (0, math.pi / 2, 0), (1, 1, 1.4))), 'steel')
            P('plume', 'head', lambda bm: box(bm, 0.025, 0.02, 0.07, (-0.02, 0, NECK + 0.14), (0, -0.4, 0), bevel=0.005), crest)
        elif kind == 'hood':
            P('hood', 'head', lambda bm: (sph(bm, 0.06, 8, 5, (-0.008, 0, NECK + 0.055), (1, 1.05, 1.05)), cyl(bm, 0.03, 0.0, 0.08, 5, (-0.07, 0, NECK + 0.05), (0, 1.9, 0))), crest)
        elif kind == 'bonnet':
            P('hair', 'head', lambda bm: sph(bm, 0.052, 8, 4, (-0.01, 0, NECK + 0.055), (1, 1, 0.9)), 'hair')
            P('bonnet', 'head', lambda bm: cyl(bm, 0.07, 0.06, 0.02, 10, (0, 0, NECK + 0.1), (0, 0.15, 0)), crest)
        elif kind == 'morion':
            def h(bm):
                sph(bm, 0.06, 8, 4, (0, 0, NECK + 0.065))
                box(bm, 0.18, 0.11, 0.008, (0, 0, NECK + 0.065))
                box(bm, 0.11, 0.008, 0.035, (0, 0, NECK + 0.12), bevel=0.004)
            P('helmet', 'head', h, 'steel')
            if crest:
                P('plume', 'head', lambda bm: box(bm, 0.04, 0.02, 0.06, (-0.05, 0, NECK + 0.13), (0, 0.6, 0), bevel=0.005), crest)
        elif kind == 'beret':
            P('hair', 'head', lambda bm: sph(bm, 0.052, 8, 4, (-0.01, 0, NECK + 0.055), (1, 1, 0.9)), 'hair')
            P('beret', 'head', lambda bm: cyl(bm, 0.1, 0.085, 0.03, 10, (0, 0, NECK + 0.1), (0, 0.2, 0.15)), crest)
            P('feather', 'head', lambda bm: box(bm, 0.12, 0.012, 0.03, (-0.02, 0.05, NECK + 0.15), (0.3, -0.7, 0.4)), 'white')
        elif kind == 'bork':
            P('hat', 'head', lambda bm: cyl(bm, 0.06, 0.07, 0.13, 8, (-0.01, 0, NECK + 0.13), (0, -0.25, 0)), 'white')
            P('flap', 'head', lambda bm: box(bm, 0.12, 0.08, 0.012, (-0.09, 0, NECK + 0.11), (0, -0.9, 0)), 'white')
            P('spoon', 'head', lambda bm: box(bm, 0.008, 0.02, 0.05, (0.055, 0, NECK + 0.11)), 'gold')
        elif kind == 'kabuto':
            def h(bm):
                sph(bm, 0.064, 8, 4, (0, 0, NECK + 0.065))
                cyl(bm, 0.11, 0.12, 0.03, 10, (-0.012, 0, NECK + 0.045), (0, 0.35, 0))
            P('helmet', 'head', h, 'hair')
            P('maedate', 'head', lambda bm: (box(bm, 0.008, 0.1, 0.02, (0.06, 0, NECK + 0.135), (0.0, 0, 0)), box(bm, 0.008, 0.02, 0.06, (0.06, -0.05, NECK + 0.16), (0.5, 0, 0)), box(bm, 0.008, 0.02, 0.06, (0.06, 0.05, NECK + 0.16), (-0.5, 0, 0))), 'gold')
        elif kind == 'jingasa':
            P('hat', 'head', lambda bm: cyl(bm, 0.12, 0.0, 0.06, 10, (0, 0, NECK + 0.11)), 'hair')
        elif kind == 'feathers':
            P('band', 'head', lambda bm: cyl(bm, 0.058, 0.058, 0.02, 8, (0, 0, NECK + 0.07)), 'gold')
            for k in range(5):
                a = -0.8 + k * 0.4
                P(f'feather{k}', 'head', lambda bm, a=a: cyl(bm, 0.018, 0.004, 0.1, 4, (-0.02, math.sin(a) * 0.05, NECK + 0.13), (a, -0.3, 0)), 'feather2' if k % 2 else crest)
        elif kind == 'eagle':
            P('helmet', 'head', lambda bm: sph(bm, 0.066, 8, 5, (-0.005, 0, NECK + 0.06), (1.05, 1, 1)), 'feather')
            P('beak', 'head', lambda bm: cyl(bm, 0.03, 0.0, 0.07, 5, (0.07, 0, NECK + 0.09), (0, math.pi / 2 + 0.3, 0)), 'gold')
            P('crestF', 'head', lambda bm: box(bm, 0.07, 0.012, 0.05, (-0.04, 0, NECK + 0.12), (0, -0.5, 0)), crest)
        elif kind == 'boeotian':
            P('helmet', 'head', lambda bm: (sph(bm, 0.058, 8, 4, (0, 0, NECK + 0.06)), cyl(bm, 0.09, 0.09, 0.012, 10, (0, 0, NECK + 0.045))), 'bronze')

    def crest_arc(self, color, direction):
        def c(bm):
            n = 7
            for i in range(n):
                a = math.pi * (0.15 + 0.7 * i / (n - 1))
                if direction == 'fore-aft':
                    loc = (math.cos(a) * 0.06, 0, NECK + 0.065 + math.sin(a) * 0.06)
                    rot = (0, -a + math.pi / 2, 0)
                    size = (0.03, 0.018, 0.045)
                else:
                    loc = (0, math.cos(a) * 0.06, NECK + 0.065 + math.sin(a) * 0.055)
                    rot = (a - math.pi / 2, 0, 0)
                    size = (0.018, 0.03, 0.045)
                self.box(bm, *size, loc, rot, bevel=0.004)
        self.part('crest', 'head', c, color)

    # ---------- shields ----------
    def shield(self, kind, row=1, rim='bronze', body='bronzeDark', on_back=False):
        P, cyl, box = self.part, self.cyl, self.box
        out = (0, math.pi / 2, 0)  # faces +X
        # The spara is set up before the archer (it stays put); a pavise hangs on the back.
        bone = 'spine' if on_back or kind == 'pavise' else 'hips' if kind == 'spara' else 'fore_l'
        if kind in ('aspis', 'parma', 'round'):
            r = {'aspis': 0.15, 'parma': 0.09, 'round': 0.11}[kind]
            c = Vector((0.13, -0.07, CHEST - 0.1)) if not on_back else Vector((-0.1, 0, CHEST - 0.06))
            o = out if not on_back else (0, -math.pi / 2, 0)
            P('shieldBody', bone, lambda bm: cyl(bm, r * 0.92, r, 0.03 if kind == 'aspis' else 0.018, 14, c + Vector((-0.016, 0, 0)), o), body)
            P('shieldRim', bone, lambda bm: (lambda g: self.tf(bm, g['verts'], c + Vector((0.002, 0, 0)), o))(bmesh.ops.create_cone(bm, cap_ends=False, segments=14, radius1=r + 0.011, radius2=r + 0.011, depth=0.02)), rim)

            def face(bm):
                g = bmesh.ops.create_circle(bm, cap_ends=True, segments=14, radius=r)
                self.tf(bm, g['verts'], c + Vector((0.004, 0, 0)), o)
                for v in g['verts']:
                    k = math.hypot(v.co.y - c.y, v.co.z - c.z) / r
                    v.co.x += 0.01 * (1 - k * k)
            P('shieldFace', bone, face, 'team', decal=(row, c, r, r))
        elif kind in ('scutum', 'oval', 'tall', 'spara', 'kite', 'heater', 'pavise'):
            w, h, curve = {'scutum': (0.17, 0.3, 0.6), 'oval': (0.15, 0.27, 0.0), 'tall': (0.14, 0.3, 0.0), 'spara': (0.22, 0.38, 0.0),
                           'kite': (0.15, 0.32, 0.3), 'heater': (0.14, 0.17, 0.2), 'pavise': (0.2, 0.36, 0.25)}[kind]
            point = kind in ('kite', 'heater')
            c = Vector((0.13, -0.07, CHEST - 0.12)) if not on_back else Vector((-0.1, 0, CHEST - 0.08))
            if kind == 'heater':
                c = Vector((0.13, -0.08, CHEST - 0.08))
            if kind == 'pavise':
                c = Vector((-0.11, 0, CHEST - 0.1))
            if kind == 'spara':
                c = Vector((0.2, -0.02, CHEST - 0.15))

            def plate(bm, depth, inset, oval):
                # A grid curved round the bearer (scutum) or flat; trimmed to an oval if asked.
                nu, nv = 6, 6
                verts = []
                for j in range(nv + 1):
                    row_v = []
                    for i in range(nu + 1):
                        uu = i / nu - 0.5
                        vv = j / nv - 0.5
                        yy = uu * (w - inset)
                        zz = vv * (h - inset)
                        if oval:
                            k = math.sqrt(max(0.0, 1 - (2 * vv) ** 2))
                            yy *= max(0.35, k)
                        if point and vv < 0.2:
                            # Kite and heater shields taper to a point at the bottom.
                            yy *= max(0.05, (vv + 0.5) / 0.7)
                        xx = -curve * (yy ** 2) + depth
                        row_v.append(bm.verts.new((c.x + xx, c.y + yy, c.z + zz)))
                    verts.append(row_v)
                for j in range(nv):
                    for i in range(nu):
                        bm.faces.new((verts[j][i], verts[j][i + 1], verts[j + 1][i + 1], verts[j + 1][i]))
            oval = kind == 'oval'
            P('shieldBody', bone, lambda bm: plate(bm, -0.012, 0.0, oval), 'wicker' if kind == 'spara' else body)
            if kind == 'tall':
                P('shieldTop', bone, lambda bm: cyl(bm, w / 2, w / 2, 0.012, 10, c + Vector((0.0, 0, h / 2)), out), 'teamDark')
            if kind != 'spara':
                P('shieldFace', bone, lambda bm: plate(bm, 0.0, 0.02, oval), 'team', decal=(row, c, w / 2, h / 2))
                P('boss', bone, lambda bm: self.sphere(bm, 0.03, 8, 4, c + Vector((0.008, 0, 0)), (0.6, 1, 1)), rim)
        elif kind == 'pelte':
            # The peltast's crescent shield of wicker and hide.
            c = Vector((0.12, -0.08, CHEST - 0.1))

            def pelte(bm):
                g = bmesh.ops.create_circle(bm, cap_ends=True, segments=12, radius=0.11)
                self.tf(bm, g['verts'], c, out)
                for v in g['verts']:
                    if v.co.z > c.z + 0.04:
                        v.co.z -= 0.035 * (1 - abs(v.co.y - c.y) / 0.11)
            P('shieldFace', bone, pelte, 'team', decal=(row, c, 0.11, 0.11))
            P('shieldBack', bone, lambda bm: (pelte(bm), self.tf(bm, list(bm.verts), (-0.012, 0, 0))), 'wicker')

    # ---------- weapons ----------
    def spear(self, length=1.0, level=True):
        cyl = self.cyl
        y, z = 0.105, CHEST - 0.11
        # Long pikes are gripped further back, so most of the shaft is in front.
        mid = 0.095 + (length - 1.0) * 0.7
        self.part('spear', 'fore_r', lambda bm: cyl(bm, 0.008, 0.008, length, 5, (mid, y, z), (0, math.pi / 2, 0)), 'wood')
        tip = mid + length / 2 + 0.04
        self.part('blade', 'fore_r', lambda bm: cyl(bm, 0.018, 0.0, 0.09, 4, (tip, y, z), (0, math.pi / 2, 0), (1, 0.45, 1)), 'iron')
        self.part('butt', 'fore_r', lambda bm: cyl(bm, 0.0, 0.01, 0.05, 4, (mid - length / 2 - 0.02, y, z), (0, math.pi / 2, 0)), 'bronze')

    def sword(self, kind='gladius'):
        y, z = 0.105, CHEST - 0.11
        ln = {'gladius': 0.13, 'kopis': 0.14, 'khopesh': 0.13}[kind]
        if kind == 'khopesh':
            self.part('blade', 'fore_r', lambda bm: (self.box(bm, 0.07, 0.008, 0.016, (0.13, y, z + 0.02), (0, -0.6, 0)), self.box(bm, 0.07, 0.008, 0.018, (0.18, y, z + 0.035), (0, 0.5, 0))), 'bronze')
        else:
            self.part('blade', 'fore_r', lambda bm: self.box(bm, ln, 0.008, 0.02, (0.1 + ln / 2, y, z + 0.0), (0, -0.25, 0)), 'steel')
        self.part('hilt', 'fore_r', lambda bm: self.box(bm, 0.012, 0.04, 0.012, (0.105, y, z)), 'gold' if kind == 'gladius' else 'wood')

    def bow(self, long=False):
        # A recurve bow in the left hand, held upright; a quiver on the back.
        c = Vector((0.1, -0.105, CHEST - 0.11))

        def b(bm):
            n = 8
            pts = []
            for i in range(n + 1):
                a = -1 + 2 * i / n
                pts.append((c.x + 0.03 * (1 - a * a) - 0.01 * a * a * a, c.y, c.z + a * (0.25 if long else 0.17)))
            for i in range(n):
                p0, p1 = Vector(pts[i]), Vector(pts[i + 1])
                mid = (p0 + p1) / 2
                d = p1 - p0
                rot = (0, math.atan2(d.x, d.z), 0)
                self.cyl(bm, 0.007, 0.007, d.length, 4, mid, rot)
        self.part('bow', 'fore_l', b, 'wood')
        self.part('string', 'fore_l', lambda bm: self.cyl(bm, 0.002, 0.002, 0.49 if long else 0.33, 3, (c.x - 0.005, c.y, c.z)), 'linen')
        self.part('quiver', 'spine', lambda bm: self.cyl(bm, 0.022, 0.025, 0.17, 6, (-0.07, 0.03, CHEST - 0.03), (0.4, 0.15, 0)), 'leather')
        self.part('arrows', 'spine', lambda bm: self.cyl(bm, 0.018, 0.018, 0.04, 6, (-0.075, 0.06, CHEST + 0.06), (0.4, 0.15, 0)), 'feather')

    def axe(self, kind='dane'):
        # Two-handed: the shaft rises from the right hand; the head at the top.
        y, z = 0.105, CHEST - 0.11
        ln = 0.55 if kind == 'dane' else 0.6
        self.part('haft', 'fore_r', lambda bm: self.cyl(bm, 0.008, 0.008, ln, 5, (0.095, y, z + ln / 2 - 0.12)), 'wood')
        top = z + ln - 0.12
        if kind == 'dane':
            self.part('axeHead', 'fore_r', lambda bm: self.box(bm, 0.07, 0.008, 0.06, (0.125, y, top - 0.03), bevel=0.003), 'steel')
        elif kind == 'poleaxe':
            self.part('axeHead', 'fore_r', lambda bm: (self.box(bm, 0.05, 0.008, 0.04, (0.12, y, top - 0.03)), self.box(bm, 0.03, 0.012, 0.03, (0.075, y, top - 0.03)), self.cyl(bm, 0.008, 0.0, 0.05, 4, (0.095, y, top + 0.02))), 'steel')
        elif kind == 'halberd':
            self.part('axeHead', 'fore_r', lambda bm: (self.box(bm, 0.06, 0.008, 0.07, (0.125, y, top - 0.04)), self.cyl(bm, 0.008, 0.0, 0.08, 4, (0.095, y, top + 0.03))), 'steel')

    def macuahuitl(self):
        y, z = 0.105, CHEST - 0.11
        self.part('club', 'fore_r', lambda bm: self.box(bm, 0.2, 0.01, 0.035, (0.19, y, z), (0, -0.25, 0)), 'wood')
        self.part('obsidian', 'fore_r', lambda bm: self.box(bm, 0.18, 0.012, 0.05, (0.2, y, z), (0, -0.25, 0)), 'hair')

    def katana(self):
        y, z = 0.105, CHEST - 0.11
        self.part('blade', 'fore_r', lambda bm: self.box(bm, 0.22, 0.006, 0.014, (0.2, y, z + 0.02), (0, -0.35, 0)), 'steel')
        self.part('tsuka', 'fore_r', lambda bm: self.box(bm, 0.06, 0.012, 0.012, (0.085, y, z)), 'team')

    def crossbow(self):
        # The stock along the forearm, the bow across it, a quiver of bolts at the hip.
        y, z = 0.105, CHEST - 0.11
        self.part('stock', 'fore_r', lambda bm: self.box(bm, 0.18, 0.016, 0.018, (0.13, y, z)), 'wood')
        self.part('prod', 'fore_r', lambda bm: self.box(bm, 0.012, 0.18, 0.012, (0.21, y, z + 0.01)), 'steel')
        self.part('boltcase', 'hips', lambda bm: self.box(bm, 0.03, 0.03, 0.08, (0.0, 0.085, HIP - 0.0), bevel=0.004), 'leather')

    def arquebus(self, long=False):
        y, z = 0.105, CHEST - 0.11
        ln = 0.42 if long else 0.34
        self.part('barrel', 'fore_r', lambda bm: self.cyl(bm, 0.008, 0.008, ln, 5, (0.07 + ln / 2, y, z + 0.01), (0, math.pi / 2, 0)), 'iron')
        self.part('stockA', 'fore_r', lambda bm: self.box(bm, 0.16, 0.018, 0.026, (0.06, y, z - 0.005), (0, 0.1, 0)), 'wood')
        self.part('bandolier', 'spine', lambda bm: self.box(bm, 0.02, 0.025, 0.17, (0.072, 0, CHEST - 0.06), (0.6, 0, 0)), 'leather')

    def sashimono(self):
        self.part('saoPole', 'spine', lambda bm: self.cyl(bm, 0.005, 0.005, 0.32, 4, (-0.075, 0, CHEST + 0.12)), 'wood')
        self.part('sashimono', 'spine', lambda bm: self.box(bm, 0.006, 0.09, 0.15, (-0.075, 0.048, CHEST + 0.17)), 'team')

    def javelins(self, n=2):
        y, z = 0.105, CHEST - 0.11
        self.part('jav', 'fore_r', lambda bm: self.cyl(bm, 0.006, 0.006, 0.55, 4, (0.08, y, z), (0, math.pi / 2, 0)), 'wood')
        self.part('javTip', 'fore_r', lambda bm: self.cyl(bm, 0.012, 0.0, 0.04, 4, (0.37, y, z), (0, math.pi / 2, 0)), 'iron')
        for k in range(n):
            self.part(f'spare{k}', 'fore_l', lambda bm, k=k: self.cyl(bm, 0.005, 0.005, 0.5, 4, (0.08, -0.12 - k * 0.012, CHEST - 0.09), (0, math.pi / 2 - 0.15, 0)), 'wood')

    # ---------- rig, animation, bake ----------
    def rig_and_bake(self, weapon, out_dir, blend_dir):
        arm_data = bpy.data.armatures.new('Rig')
        rig = bpy.data.objects.new('Rig', arm_data)
        self.scene.collection.objects.link(rig)
        bpy.context.view_layer.objects.active = rig
        bpy.ops.object.mode_set(mode='EDIT')
        eb = arm_data.edit_bones
        B = {}

        def bone(name, head, tail, parent=None):
            b = eb.new(name)
            b.head, b.tail = head, tail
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

        for ob, bname in self.parts:
            vg = ob.vertex_groups.new(name=bname)
            vg.add(list(range(len(ob.data.vertices))), 1.0, 'REPLACE')
        bpy.ops.object.select_all(action='DESELECT')
        for ob, _ in self.parts:
            ob.select_set(True)
        body = self.parts[0][0]
        bpy.context.view_layer.objects.active = body
        bpy.ops.object.join()
        body.name = self.name
        body.modifiers.new('Armature', 'ARMATURE').object = rig
        body.parent = rig

        rig.animation_data_create()
        pb = rig.pose.bones
        for p in pb:
            p.rotation_mode = 'QUATERNION'

        def rotw(name, axis, angle):
            p = pb[name]
            rest = p.bone.matrix_local.to_3x3()
            ax = Vector({'X': (1, 0, 0), 'Y': (0, 1, 0), 'Z': (0, 0, 1)}[axis])
            p.rotation_quaternion = p.rotation_quaternion @ Quaternion(rest.inverted() @ ax, angle)

        def loc(name, v):
            pb[name].location = v

        poses = POSES[weapon](rotw, loc)
        clips = []
        for cname, frames, fn in poses:
            act = bpy.data.actions.new(cname)
            rig.animation_data.action = act
            for f in range(frames):
                for p in pb:
                    p.rotation_quaternion = (1, 0, 0, 0)
                    p.location = (0, 0, 0)
                fn(f / frames)
                for p in pb:
                    p.keyframe_insert('rotation_quaternion', frame=f)
                    p.keyframe_insert('location', frame=f)
            clips.append((cname, frames, act))

        dg = bpy.context.evaluated_depsgraph_get()
        bm = bmesh.new()
        bm.from_mesh(body.data)
        bmesh.ops.triangulate(bm, faces=bm.faces)
        uvl = bm.loops.layers.uv['UVMap']
        decl = bm.faces.layers.int['decal']
        corners, verts_out, indices = {}, [], []
        for f in bm.faces:
            for lp in f.loops:
                k = (lp.vert.index, round(lp[uvl].uv.x, 5), round(lp[uvl].uv.y, 5), f[decl])
                if k not in corners:
                    corners[k] = len(verts_out)
                    verts_out.append(k)
                indices.append(corners[k])
        bm.free()

        frames, meta_clips = [], []
        for cname, n, act in clips:
            rig.animation_data.action = act
            start = len(frames)
            for f in range(n):
                self.scene.frame_set(f)
                dg.update()
                ev = body.evaluated_get(dg)
                m = ev.to_mesh()
                frames.append([v.co.copy() for v in m.vertices])
                ev.to_mesh_clear()
            meta_clips.append({'name': cname, 'start': start, 'frames': n})

        allc = [(c.x, c.z, -c.y) for co in frames for c in co]
        lo = [min(p[a] for p in allc) for a in range(3)]
        hi = [max(p[a] for p in allc) for a in range(3)]
        nv = len(verts_out)
        os.makedirs(out_dir, exist_ok=True)
        with open(os.path.join(out_dir, f'{self.name}.bin'), 'wb') as fh:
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
                    fh.write(struct.pack('<HHH', *[int(round((g[a] - lo[a]) / max(1e-9, hi[a] - lo[a]) * 65535)) for a in range(3)]))
        meta = {'name': self.name, 'vertices': nv, 'indices': len(indices), 'frames': len(frames), 'clips': meta_clips, 'min': lo, 'max': hi, 'triangles': len(indices) // 3}
        with open(os.path.join(out_dir, f'{self.name}.json'), 'w') as fh:
            json.dump(meta, fh, indent=1)
        os.makedirs(blend_dir, exist_ok=True)
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(blend_dir, f'{self.name}.blend'))
        return meta


# ---------- Poses by weapon class: (clip name, frames, pose(t)) ----------

def _walk(rotw, loc, t):
    a = t * 2 * math.pi
    s = math.sin(a)
    rotw('leg_l', 'Y', 0.45 * s)
    rotw('leg_r', 'Y', -0.45 * s)
    rotw('shin_l', 'Y', -0.5 * max(0, math.sin(a + 1.3)))
    rotw('shin_r', 'Y', -0.5 * max(0, -math.sin(a + 1.3)))
    loc('hips', (0, 0, 0.007 * abs(math.cos(a))))
    rotw('spine', 'Y', 0.08)
    rotw('spine', 'Z', 0.05 * s)


def _idle(rotw, loc, t):
    s = math.sin(t * 2 * math.pi)
    rotw('spine', 'Y', 0.03 + 0.015 * s)
    loc('hips', (0, 0, 0.002 * s))
    rotw('head', 'Z', 0.08 * math.sin(t * 2 * math.pi + 1))


def _stance(rotw):
    rotw('leg_l', 'Y', -0.35)
    rotw('leg_r', 'Y', 0.3)
    rotw('shin_l', 'Y', -0.25)


def poses_spear(rotw, loc):
    def ready():
        rotw('arm_l', 'Y', -0.25)
        rotw('fore_l', 'Y', 0.25)
        rotw('arm_r', 'Y', -0.2)
        rotw('fore_r', 'Y', 0.12)

    def melee(t):
        ready()
        a = t * 2 * math.pi
        lunge, draw = max(0.0, math.sin(a)), max(0.0, -math.sin(a))
        rotw('spine', 'Y', 0.12 + 0.18 * lunge)
        rotw('spine', 'Z', 0.12 * lunge - 0.06 * draw)
        rotw('arm_r', 'Y', -0.55 * lunge + 0.25 * draw)
        rotw('fore_r', 'Y', 0.45 * lunge - 0.2 * draw)
        loc('hips', (0.025 * lunge, 0, -0.01))
        _stance(rotw)
    return [('idle', 8, lambda t: (ready(), _idle(rotw, loc, t))), ('walk', 16, lambda t: (ready(), _walk(rotw, loc, t))), ('melee', 12, melee)]


def poses_pike(rotw, loc):
    # The sarissa held low and level with both hands, point well forward.
    def ready():
        rotw('arm_l', 'Y', -0.5)
        rotw('fore_l', 'Y', 0.3)
        rotw('arm_r', 'Y', -0.15)
        rotw('fore_r', 'Y', 0.05)

    def melee(t):
        ready()
        a = t * 2 * math.pi
        push = max(0.0, math.sin(a))
        # Lean into it, and keep the pike level (the arms counter the lean).
        rotw('spine', 'Y', 0.08 + 0.06 * push)
        rotw('arm_r', 'Y', -0.08 - 0.06 * push)
        rotw('arm_l', 'Y', -0.08 - 0.06 * push)
        loc('hips', (0.03 * push, 0, -0.01))
        _stance(rotw)
    return [('idle', 8, lambda t: (ready(), _idle(rotw, loc, t))), ('walk', 16, lambda t: (ready(), _walk(rotw, loc, t))), ('melee', 12, melee)]


def poses_sword(rotw, loc):
    def ready():
        rotw('arm_l', 'Y', -0.25)
        rotw('fore_l', 'Y', 0.25)
        rotw('arm_r', 'Y', -0.35)
        rotw('fore_r', 'Y', -0.2)

    def melee(t):
        a = t * 2 * math.pi
        k = math.sin(a)
        rotw('arm_l', 'Y', -0.35)
        rotw('fore_l', 'Y', 0.25)
        # Raise the blade, then a downward cut past the shield.
        rotw('arm_r', 'Y', -1.6 + 1.2 * max(0.0, k))
        rotw('fore_r', 'Y', -0.6 + 0.9 * max(0.0, k))
        rotw('spine', 'Y', 0.1 + 0.2 * max(0.0, k))
        rotw('spine', 'Z', 0.15 * k)
        _stance(rotw)
    return [('idle', 8, lambda t: (ready(), _idle(rotw, loc, t))), ('walk', 16, lambda t: (ready(), _walk(rotw, loc, t))), ('melee', 12, melee)]


def poses_bow(rotw, loc):
    def ready():
        rotw('arm_l', 'Y', -0.2)
        rotw('fore_l', 'Y', -0.3)
        rotw('arm_r', 'Y', -0.15)

    def shoot(t):
        # Raise the bow, draw to the cheek, release, lower.
        k = math.sin(t * math.pi)
        rotw('arm_l', 'Y', -0.2 - 1.15 * k)
        rotw('fore_l', 'Y', -0.3 + 0.3 * k)
        rotw('arm_l', 'Z', 0.25 * k)
        rotw('arm_r', 'Y', -0.15 - 1.2 * k)
        rotw('fore_r', 'Y', -0.2 - 1.6 * k * (1 if t < 0.75 else 0.4))
        rotw('spine', 'Z', -0.3 * k)
        rotw('head', 'Z', 0.25 * k)
        _stance(rotw)

    def melee(t):
        ready()
        a = t * 2 * math.pi
        rotw('arm_r', 'Y', -0.9 + 0.7 * max(0.0, math.sin(a)))
        rotw('spine', 'Y', 0.1 + 0.1 * max(0.0, math.sin(a)))
        _stance(rotw)
    return [('idle', 8, lambda t: (ready(), _idle(rotw, loc, t))), ('walk', 16, lambda t: (ready(), _walk(rotw, loc, t))), ('melee', 12, melee), ('shoot', 16, shoot)]


def poses_javelin(rotw, loc):
    def ready():
        rotw('arm_l', 'Y', -0.3)
        rotw('fore_l', 'Y', 0.2)
        rotw('arm_r', 'Y', -0.5)
        rotw('fore_r', 'Y', -0.3)

    def throw(t):
        # Draw the javelin back overhead, then hurl it.
        k = math.sin(t * 2 * math.pi)
        back = max(0.0, -k)
        fwd = max(0.0, k)
        rotw('arm_l', 'Y', -0.6)
        rotw('arm_r', 'Y', -2.2 + 0.6 * back - 0.6 * fwd)
        rotw('fore_r', 'Y', -0.4 - 0.4 * back + 0.9 * fwd)
        rotw('spine', 'Z', -0.35 * back + 0.25 * fwd)
        rotw('spine', 'Y', -0.1 * back + 0.25 * fwd)
        _stance(rotw)

    def melee(t):
        ready()
        a = t * 2 * math.pi
        lunge = max(0.0, math.sin(a))
        rotw('arm_r', 'Y', -0.4 * lunge)
        rotw('fore_r', 'Y', 0.6 * lunge)
        rotw('spine', 'Y', 0.1 + 0.15 * lunge)
        _stance(rotw)
    return [('idle', 8, lambda t: (ready(), _idle(rotw, loc, t))), ('walk', 16, lambda t: (ready(), _walk(rotw, loc, t))), ('melee', 12, melee), ('shoot', 12, throw)]


def poses_gun(rotw, loc):
    # Crossbows and arquebuses: carried at the hip; raised to the shoulder to aim and shoot.
    def ready():
        rotw('arm_r', 'Y', -0.15)
        rotw('fore_r', 'Y', 0.1)
        rotw('arm_l', 'Y', -0.5)
        rotw('fore_l', 'Y', -0.1)

    def shoot(t):
        # Raise, aim, the kick of the shot, lower (and reload).
        k = min(1.0, math.sin(t * math.pi) * 1.6)
        kick = 0.15 if 0.45 < t < 0.55 else 0.0
        rotw('arm_r', 'Y', -0.15 - 0.95 * k + kick)
        rotw('fore_r', 'Y', 0.1 + 0.85 * k - kick)
        rotw('arm_r', 'X', 0.35 * k)
        rotw('arm_l', 'Y', -0.5 - 0.6 * k)
        rotw('spine', 'Z', -0.25 * k)
        rotw('spine', 'Y', -0.05 * k + kick * 0.3)
        _stance(rotw)

    def melee(t):
        ready()
        a = t * 2 * math.pi
        b = max(0.0, math.sin(a))
        rotw('arm_r', 'Y', -0.6 * b)
        rotw('fore_r', 'Y', 0.5 * b)
        rotw('spine', 'Y', 0.1 + 0.15 * b)
        _stance(rotw)
    return [('idle', 8, lambda t: (ready(), _idle(rotw, loc, t))), ('walk', 16, lambda t: (ready(), _walk(rotw, loc, t))), ('melee', 12, melee), ('shoot', 16, shoot)]


def poses_twohand(rotw, loc):
    # Dane axes, poleaxes, halberds, katanas and clubs: two hands, overhead strike.
    def ready():
        rotw('arm_r', 'Y', -0.35)
        rotw('fore_r', 'Y', -0.35)
        rotw('arm_l', 'Y', -0.55)
        rotw('fore_l', 'Y', -0.2)
        rotw('arm_l', 'X', -0.25)

    def melee(t):
        a = t * 2 * math.pi
        k = math.sin(a)
        up = max(0.0, -k)
        down = max(0.0, k)
        rotw('arm_r', 'Y', -0.35 - 1.6 * up + 0.4 * down)
        rotw('fore_r', 'Y', -0.35 - 0.6 * up + 0.9 * down)
        rotw('arm_l', 'Y', -0.55 - 1.4 * up + 0.3 * down)
        rotw('arm_l', 'X', -0.25)
        rotw('spine', 'Y', -0.1 * up + 0.3 * down)
        _stance(rotw)
    return [('idle', 8, lambda t: (ready(), _idle(rotw, loc, t))), ('walk', 16, lambda t: (ready(), _walk(rotw, loc, t))), ('melee', 12, melee)]


POSES = {'spear': poses_spear, 'pike': poses_pike, 'sword': poses_sword, 'bow': poses_bow, 'javelin': poses_javelin, 'gun': poses_gun, 'twohand': poses_twohand}
