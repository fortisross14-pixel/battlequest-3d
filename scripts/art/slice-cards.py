"""Cuts the owner's 6x6 art sheets (art-sheets/) into card images (src/assets/cards/).

Usage: python3 scripts/art/slice-cards.py
Cell order is the one in docs/art/unit-card-prompt.md: left to right, top to bottom.
Re-run after replacing a sheet; a missing sheet is skipped.
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'src/assets/cards'
SIZE = 256

TROOPS = [
    'bronzeAgeSpearmen', 'bronzeAgeArchers', 'bronzeAgeChariots', 'antiquitySpearmen', 'antiquityArchers',
    'antiquitySkirmishers', 'antiquityLightCavalry', 'hoplitePhalanx', 'persianShieldArchers', 'spartanHoplites',
    'macedonianPhalanx', 'companionCavalry', 'thebanSacredBand', 'indianElephants', 'scythedChariots',
    'classicalSpearmen', 'classicalArchers', 'classicalSkirmishers', 'classicalLightCavalry', 'romanLegionaries',
    'carthaginianCavalry', 'parthianHorseArchers', 'romanAuxiliaries', 'cataphracts', 'classicalElephants',
    'hellenisticPhalanx', 'legioX',
]
GENERALS_1 = [
    'bronzeAgeCaptain', 'thutmoseIII', 'kingOfKadesh', 'ramessesII', 'muwatalliII', 'antiquityCaptain',
    'antiquityScout', 'shalmaneserIII', 'hadadezer', 'miltiades', 'datis', 'leonidas', 'xerxes', 'pausanias',
    'mardonius', 'epaminondas', 'cleombrotus', 'philipII', 'alexander', 'dariusIII', 'porus', 'pagondas',
    'agisII', 'cyrusYounger', 'agesilaus', 'ariobarzanes', 'sakaChiefs', 'classicalCaptain', 'classicalTribune',
    'pyrrhus', 'hannibal', 'scipioAfricanus', 'flamininus', 'aemiliusPaullus', 'crassus', 'vercingetorix',
]
GENERALS_2 = ['caesar', 'arminius', 'fritigern', 'xanthippus', 'hasdrubalBarca', 'shapurI', 'julian']

# Pass 2: Ages 3-5 (docs/art/ages-3-5-prompt.md).
TROOPS_3_5 = [
    'earlyMedievalSpearmen', 'earlyMedievalArchers', 'earlyMedievalSkirmishers', 'earlyMedievalLightCavalry',
    'frankishHeavyInfantry', 'byzantineSpearmen', 'normanKnights', 'turkicHorseArchers', 'varangianGuard',
    'seljukHeavyCavalry', 'crusaderKnights',
    'medievalSpearmen', 'medievalArchers', 'medievalCrossbowmen', 'medievalLightCavalry', 'feudalKnights',
    'mamlukCavalry', 'scottishSchiltron', 'longbowmen', 'dismountedMenAtArms', 'mongolHorseArchers',
    'englishLongbowElite', 'teutonicKnights', 'genoeseCrossbowmen',
    'explorationPikemen', 'explorationArquebusiers', 'explorationLightCavalry', 'explorationMenAtArms',
    'explorationFieldGuns', 'swissPikemen', 'landsknechts', 'gendarmes', 'sipahis', 'spanishArquebusiers',
    'samurai', 'janissaries',
]
MIXED_TROOPS = ['mexicaWarriors', 'eagleJaguarWarriors', 'hindustaniElephants']
MIXED_GENERALS = [
    'earlyMedievalCaptain', 'earlyMedievalScout', 'aetius', 'attila', 'narses', 'totila', 'khalidIbnAlWalid',
    'charlesMartel', 'ottoI', 'haroldGodwinson', 'haraldHardrada', 'williamConqueror', 'alpArslan', 'bohemond',
    'kilijArslan', 'frederickBarbarossa', 'belisarius', 'saadIbnAbiWaqqas', 'brianBoru', 'godfreyBouillon',
    'charlemagne',
    'medievalCaptain', 'medievalMarshal', 'saladin', 'richardI', 'subutai', 'baibars', 'williamWallace',
    'robertBruce', 'alexanderNevsky', 'edwardIII', 'henryV', 'kitbuqa',
]
GENERALS_6 = [
    'edwardII', 'johnII', 'ulrichVonJungingen', 'bayezidI',
    'explorationCaptain', 'explorationColonel', 'gonzaloCordoba', 'odaNobunaga', 'babur', 'suleimanI',
    'tokugawaIeyasu', 'gastonDeFoix', 'francisI', 'takedaShingen', 'charlesTheBold', 'francescoGonzaga',
    'nemours', 'ramonDeCardona', 'mexicaCihuacoatl', 'louisII', 'ibrahimLodi', 'takedaKatsuyori',
    'ishidaMitsunari', 'ranaSanga', 'franciscoPizarro', 'imagawaYoshimoto', 'uesugiKenshin', 'sebastianI',
]

SHEETS = [
    ('sheet-1-troops.webp', 'troops', TROOPS),
    ('sheet-2-generals.webp', 'generals', GENERALS_1),
    ('sheet-3-generals.webp', 'generals', GENERALS_2),
    ('sheet-4-troops.webp', 'troops', TROOPS_3_5),
    # Sheet 5: three troops, then generals from cell 4.
    ('sheet-5-mixed.webp', 'troops', MIXED_TROOPS),
    ('sheet-5-mixed.webp', 'generals', [None] * 3 + MIXED_GENERALS),
    ('sheet-6-generals.webp', 'generals', GENERALS_6),
]


def main() -> None:
    for name, folder, ids in SHEETS:
        src = ROOT / 'art-sheets' / name
        if not src.exists():
            print('skip', name)
            continue
        im = Image.open(src).convert('RGB')
        cell = im.width / 6
        (OUT / folder).mkdir(parents=True, exist_ok=True)
        for i, uid in enumerate(ids):
            if uid is None:
                continue
            x, y = (i % 6) * cell, (i // 6) * cell
            # A hair inside the cell so neighbours never bleed in.
            box = (round(x + 2), round(y + 2), round(x + cell - 2), round(y + cell - 2))
            tile = im.crop(box).resize((SIZE, SIZE), Image.LANCZOS)
            tile.save(OUT / folder / f'{uid}.webp', 'WEBP', quality=84, method=6)
        print(name, len(ids), 'cards')


if __name__ == '__main__':
    main()
