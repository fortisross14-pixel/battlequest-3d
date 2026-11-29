"""
Builds the baked soldier models from the kit (Blender bpy). Run with the bpy venv:
    <venv>/bin/python scripts/models/build_troops.py [name ...]
Writes src/assets/models/<name>.bin/.json and assets3d/<name>.blend for each model.
Which troop uses which model (and which shield emblems) is in src/render3d/models.ts.

Emblem rows (painted in src/render3d/vat.ts): row 0 Egypt and Rome, row 1 Greece,
row 2 later ages.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from kit import Soldier  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'src/assets/models')
BLEND = os.path.join(ROOT, 'assets3d')


def hoplite(s):
    s.body(tunic='team', armour='linen', legs='greaves')
    s.beard()
    s.helmet('corinthian', crest='team')
    s.shield('aspis', row=1)
    s.spear(1.0)
    return 'spear'


def sarissa(s):
    # Macedonian phalangite: Phrygian helmet, small round shield, the 5.5 m sarissa.
    s.body(tunic='team', armour='linen', legs='greaves')
    s.beard()
    s.helmet('phrygian')
    s.shield('parma', row=1)
    s.spear(2.0)
    return 'pike'


def egyptSpear(s):
    s.body(tunic='white', armour='bare', legs='bare', kilt='white', trim='team')
    s.helmet('wig')
    s.shield('tall', row=0, rim='wood', body='wood')
    s.spear(0.9)
    return 'spear'


def egyptArcher(s):
    s.body(tunic='white', armour='bare', legs='bare', kilt='white', trim='team')
    s.helmet('wig')
    s.bow()
    return 'bow'


def greekArcher(s):
    # Cretan and Scythian-style archers: a tunic, a cap, a bow and quiver.
    s.body(tunic='team', armour='tunic', legs='bare', kilt='team', sleeves=True)
    s.beard()
    s.helmet('headband', crest='teamTrim')
    s.bow()
    return 'bow'


def peltast(s):
    # Thracian-style skirmisher: crescent pelte, javelins, a pointed cap.
    s.body(tunic='team', armour='tunic', legs='wraps', kilt='team')
    s.beard()
    s.helmet('thracian', crest='team')
    s.shield('pelte', row=1)
    s.javelins(2)
    return 'javelin'


def sparabara(s):
    # Persian shield-bearer archers: a cloth hood and a tall wicker spara set before them.
    s.body(tunic='team', armour='tunic', legs='trousers', kilt='team', sleeves=True)
    s.beard()
    s.helmet('tiara')
    s.shield('spara')
    s.bow()
    return 'bow'


def italicSpear(s):
    # Classical spearmen (Italic, Hispanic, Gallic levies): Montefortino helmet, oval shield.
    s.body(tunic='team', armour='leather', legs='bare', kilt='team')
    s.beard()
    s.helmet('montefortino', crest='team')
    s.shield('oval', row=0, rim='iron')
    s.spear(0.95)
    return 'spear'


def velite(s):
    # Roman light infantry: a wolf-skin hood, a small round parma, javelins.
    s.body(tunic='team', armour='tunic', legs='bare', kilt='team')
    s.helmet('wolfhood')
    s.shield('parma', row=0, rim='iron')
    s.javelins(2)
    return 'javelin'


def legionary(s):
    s.body(tunic='team', armour='lorica', legs='bare', kilt='team')
    s.helmet('galea', crest='team')
    s.shield('scutum', row=0, rim='bronze')
    s.sword('gladius')
    return 'sword'


def legioX(s):
    # Caesar's Tenth: the legionary with a gold-trimmed shield boss and a gold crest.
    s.body(tunic='team', armour='lorica', legs='bare', kilt='team', trim='gold')
    s.helmet('galea', crest='gold')
    s.shield('scutum', row=0, rim='gold')
    s.sword('gladius')
    return 'sword'


def auxArcher(s):
    # Roman auxiliary archers (often eastern): a conical helmet, mail, a bow; shield on the back.
    s.body(tunic='team', armour='lorica', legs='trousers', kilt='team', sleeves=True)
    s.beard()
    s.helmet('phrygian')
    s.shield('round', row=0, on_back=True, rim='iron')
    s.bow()
    return 'bow'


def sacredBand(s):
    # The Theban Sacred Band: hoplites in bronze cuirasses with Boeotian helmets.
    s.body(tunic='team', armour='bronze', legs='greaves')
    s.beard()
    s.helmet('corinthian', crest='teamTrim')
    s.shield('aspis', row=1)
    s.spear(1.0)
    return 'spear'


MODELS = {f.__name__: f for f in [hoplite, sarissa, egyptSpear, egyptArcher, greekArcher, peltast, sparabara, italicSpear, velite, legionary, legioX, auxArcher, sacredBand]}

if __name__ == '__main__':
    names = sys.argv[1:] or list(MODELS)
    for n in names:
        s = Soldier(n)
        weapon = MODELS[n](s)
        m = s.rig_and_bake(weapon, OUT, BLEND)
        print(f'{n}: {m["triangles"]} triangles, {m["vertices"]} vertices, {m["frames"]} frames')
