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


# ---------- Session 2: foot troops of Ages 3–5 (emblem row 2: cross, saltire, chevron, roundel) ----------

def earlySpear(s):
    s.body(tunic='team', armour='tunic', legs='wraps', kilt='team', sleeves=True)
    s.beard()
    s.helmet('spangenhelm')
    s.shield('round', row=2, rim='iron', body='wood')
    s.spear(1.0)
    return 'spear'


def earlyArcher(s):
    s.body(tunic='team', armour='tunic', legs='wraps', kilt='team', sleeves=True)
    s.beard()
    s.helmet('hood', crest='clothDark')
    s.bow()
    return 'bow'


def earlySkirm(s):
    s.body(tunic='team', armour='tunic', legs='wraps', kilt='team')
    s.beard()
    s.helmet('headband', crest='teamDark')
    s.shield('parma', row=2, rim='wood', body='wood')
    s.javelins(2)
    return 'javelin'


def frankish(s):
    s.body(tunic='team', armour='mail', legs='mail', kilt=None)
    s.beard()
    s.helmet('nasal')
    s.shield('kite', row=2, rim='iron')
    s.sword('gladius')
    return 'sword'


def byzantine(s):
    # Skoutatoi: lamellar over a padded coat, a large oval shield, a spear.
    s.body(tunic='team', armour='lorica', legs='trousers', kilt='team', sleeves=True)
    s.beard()
    s.helmet('spangenhelm')
    s.shield('oval', row=2, rim='bronze')
    s.spear(1.0)
    return 'spear'


def varangian(s):
    # The Emperor's axemen: mail, a round shield on the back, the long Dane axe.
    s.body(tunic='team', armour='mail', legs='trousers', kilt=None)
    s.beard('hair')
    s.helmet('nasal')
    s.shield('round', row=2, rim='iron', on_back=True)
    s.axe('dane')
    return 'twohand'


def medSpear(s):
    s.body(tunic='team', armour='jack', legs='hose', kilt=None)
    s.helmet('kettle')
    s.shield('heater', row=2, rim='iron')
    s.spear(1.0)
    return 'spear'


def longbow(s):
    s.body(tunic='team', armour='jack', legs='hose', kilt=None, sleeves=True)
    s.helmet('sallet')
    s.bow(long=True)
    return 'bow'


def longbowElite(s):
    # Royal livery: white with the team colour; the Legendary archers.
    s.body(tunic='white', armour='surcoat', legs='hose', kilt=None, sleeves=True)
    s.helmet('sallet')
    s.bow(long=True)
    return 'bow'


def crossbowman(s):
    s.body(tunic='team', armour='jack', legs='hose', kilt=None, sleeves=True)
    s.helmet('kettle')
    s.crossbow()
    return 'gun'


def genoese(s):
    s.body(tunic='team', armour='surcoat', legs='hose', kilt=None, sleeves=True)
    s.helmet('kettle')
    s.shield('pavise', row=2)
    s.crossbow()
    return 'gun'


def schiltron(s):
    s.body(tunic='team', armour='jack', legs='bare', kilt='team')
    s.beard()
    s.helmet('bonnet', crest='teamDark')
    s.spear(1.9)
    return 'pike'


def menAtArms(s):
    # Dismounted men-at-arms in full plate, visored bascinets and poleaxes.
    s.body(tunic='team', armour='plate', legs='plate', kilt=None)
    s.helmet('bascinet', crest='team')
    s.axe('poleaxe')
    return 'twohand'


def pikeman(s):
    s.body(tunic='team', armour='bronze', legs='hose', kilt=None, sleeves=True)
    s.beard()
    s.helmet('morion', crest=None)
    s.spear(2.0)
    return 'pike'


def halberdier(s):
    s.body(tunic='team', armour='plate', legs='hose', kilt=None, sleeves=True)
    s.helmet('morion', crest='team')
    s.axe('halberd')
    return 'twohand'


def landsknecht(s):
    s.body(tunic='team', armour='puffed', legs='hose', kilt=None, sleeves=True)
    s.beard()
    s.helmet('beret', crest='teamDark')
    s.spear(2.0)
    return 'pike'


def arquebusier(s):
    s.body(tunic='team', armour='jack', legs='hose', kilt=None, sleeves=True)
    s.beard()
    s.helmet('morion', crest='team')
    s.arquebus()
    return 'gun'


def janissary(s):
    s.body(tunic='team', armour='tunic', legs='trousers', kilt='team', sleeves=True, trim='gold')
    s.beard()
    s.helmet('bork')
    s.arquebus(long=True)
    return 'gun'


def samurai(s):
    s.body(tunic='team', armour='lacquer', legs='hose', kilt=None)
    s.helmet('kabuto')
    s.sashimono()
    s.katana()
    return 'twohand'


def mexica(s):
    s.body(tunic='white', armour='cotton', legs='bare', kilt='white', trim='team')
    s.helmet('feathers', crest='team')
    s.shield('round', row=0, rim='feather')
    s.macuahuitl()
    return 'sword'


def eagleJaguar(s):
    s.body(tunic='team', armour='cotton', legs='bare', kilt='team')
    s.helmet('eagle', crest='team')
    s.shield('round', row=0, rim='gold')
    s.macuahuitl()
    return 'sword'


# ---------- Session 3: horses, riders, chariots, elephants, guns, generals ----------

def rider(s, cloth=None, trim=None, barding=False):
    s.horse(cloth=cloth, trim=trim, barding=barding)
    s.seat()
    s.mount = 'horse'


def lightHorseJav(s):
    rider(s)
    s.body(tunic='team', armour='tunic', legs='bare', kilt='team')
    s.beard()
    s.helmet('headband', crest='teamTrim')
    s.javelins(2)
    return 'javelin'


def numidian(s):
    rider(s)
    s.body(tunic='team', armour='tunic', legs='bare', kilt='team')
    s.helmet('headband', crest='white')
    s.shield('parma', row=0, rim='wood', body='hide')
    s.javelins(2)
    return 'javelin'


def iberianHorse(s):
    rider(s, cloth='teamDark')
    s.body(tunic='team', armour='leather', legs='bare', kilt='team')
    s.beard()
    s.helmet('montefortino', crest='team')
    s.shield('round', row=0, rim='iron')
    s.spear(1.1)
    return 'spear'


def horseArcherCap(s):
    rider(s)
    s.body(tunic='team', armour='tunic', legs='trousers', kilt='team', sleeves=True)
    s.beard()
    s.helmet('thracian', crest='team')
    s.bow()
    return 'bow'


def horseArcherFur(s):
    rider(s)
    s.body(tunic='team', armour='leather', legs='trousers', kilt='team', sleeves=True)
    s.helmet('hood', crest='fur')
    s.bow()
    return 'bow'


def earlyHorse(s):
    rider(s)
    s.body(tunic='team', armour='tunic', legs='trousers', kilt='team', sleeves=True)
    s.beard()
    s.helmet('spangenhelm')
    s.shield('round', row=2, rim='iron', body='wood')
    s.spear(1.1)
    return 'spear'


def hobelar(s):
    rider(s)
    s.body(tunic='team', armour='jack', legs='hose', kilt=None, sleeves=True)
    s.helmet('kettle')
    s.javelins(2)
    return 'javelin'


def lightLancer(s):
    rider(s)
    s.body(tunic='team', armour='jack', legs='hose', kilt=None, sleeves=True)
    s.helmet('morion', crest='team')
    s.spear(1.25)
    return 'spear'


def sipahi(s):
    rider(s, cloth='teamDark', trim='gold')
    s.body(tunic='team', armour='mail', legs='trousers', kilt=None, sleeves=True)
    s.beard()
    s.helmet('turban')
    s.shield('round', row=2, rim='gold')
    s.spear(1.2)
    return 'spear'


def companion(s):
    rider(s, cloth='teamDark', trim='gold')
    s.body(tunic='team', armour='linen', legs='bare', kilt='team', trim='gold')
    s.beard()
    s.helmet('boeotian')
    s.spear(1.3)
    return 'spear'


def cataphract(s):
    rider(s, barding=True)
    s.body(tunic='team', armour='mail', legs='mail', kilt=None)
    s.helmet('spangenhelm')
    s.spear(1.45)
    return 'spear'


def norman(s):
    rider(s)
    s.body(tunic='team', armour='mail', legs='mail', kilt=None)
    s.helmet('nasal')
    s.shield('kite', row=2, rim='iron')
    s.spear(1.35)
    return 'spear'


def turbanHeavy(s):
    rider(s, cloth='teamDark', trim='gold')
    s.body(tunic='team', armour='mail', legs='trousers', kilt=None, sleeves=True)
    s.beard()
    s.helmet('turban')
    s.shield('round', row=2, rim='bronze')
    s.spear(1.25)
    return 'spear'


def crusader(s):
    rider(s, cloth='white', trim='team')
    s.body(tunic='white', armour='surcoat', legs='mail', kilt=None)
    s.helmet('bascinet', crest='team')
    s.shield('heater', row=2, rim='iron')
    s.spear(1.35)
    return 'spear'


def knight(s):
    rider(s, cloth='team', trim='teamTrim')
    s.body(tunic='team', armour='surcoat', legs='mail', kilt=None)
    s.helmet('bascinet', crest='teamTrim')
    s.shield('heater', row=2, rim='iron')
    s.spear(1.35)
    return 'spear'


def gendarme(s):
    rider(s, cloth='team', barding=True)
    s.body(tunic='team', armour='plate', legs='plate', kilt=None)
    s.helmet('bascinet', crest='team')
    s.spear(1.4)
    return 'spear'


def chariotArcher(s):
    s.chariot()
    s.body(tunic='white', armour='bare', legs='bare', kilt='white', trim='team')
    s.helmet('wig')
    s.bow()
    return 'bow'


def scythedChariot(s):
    s.chariot(scythed=True)
    s.body(tunic='team', armour='tunic', legs='trousers', kilt='team', sleeves=True)
    s.beard()
    s.helmet('tiara')
    s.javelins(2)
    return 'javelin'


def warElephant(s):
    s.elephant()
    s.body(tunic='team', armour='tunic', legs='bare', kilt='team')
    s.helmet('headband', crest='teamTrim')
    s.javelins(1)
    return 'javelin'


def fieldGun(s):
    s.cannon()
    return 'cannon'


def gunner(s):
    s.body(tunic='team', armour='jack', legs='hose', kilt=None, sleeves=True)
    s.beard()
    s.helmet('headband', crest='teamDark')
    s.spear(0.7)
    return 'spear'


def guardRider(s):
    rider(s, cloth='team', trim='teamTrim')
    s.body(tunic='team', armour='bronze', legs='greaves', kilt='team')
    s.helmet('galea', crest='team')
    s.shield('round', row=0, rim='bronze')
    s.sword('gladius')
    return 'sword'


def generalRider(s):
    rider(s, cloth='teamDark', trim='gold')
    s.body(tunic='team', armour='bronze', legs='greaves', kilt='team', trim='gold')
    s.beard()
    s.helmet('corinthian', crest='gold')
    s.part('cape', 'spine', lambda bm: s.box(bm, 0.03, 0.18, 0.2, (-0.08, 0, 0.42 - 0.04), bevel=0.01), 'team')
    s.sword('gladius')
    return 'sword'


MODELS = {f.__name__: f for f in [lightHorseJav, numidian, iberianHorse, horseArcherCap, horseArcherFur, earlyHorse, hobelar, lightLancer, sipahi, companion, cataphract, norman, turbanHeavy, crusader, knight, gendarme, chariotArcher, scythedChariot, warElephant, fieldGun, gunner, guardRider, generalRider,
                                    hoplite, sarissa, egyptSpear, egyptArcher, greekArcher, peltast, sparabara, italicSpear, velite, legionary, legioX, auxArcher, sacredBand,
                                    earlySpear, earlyArcher, earlySkirm, frankish, byzantine, varangian, medSpear, longbow, longbowElite, crossbowman, genoese,
                                    schiltron, menAtArms, pikeman, halberdier, landsknecht, arquebusier, janissary, samurai, mexica, eagleJaguar]}

if __name__ == '__main__':
    names = sys.argv[1:] or list(MODELS)
    for n in names:
        s = Soldier(n)
        weapon = MODELS[n](s)
        m = s.rig_and_bake(weapon, OUT, BLEND)
        print(f'{n}: {m["triangles"]} triangles, {m["vertices"]} vertices, {m["frames"]} frames')
