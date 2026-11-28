# Age 4: High and Late Middle Ages



```yaml

age:

  number: 4

  name: "High and Late Middle Ages"

  years: "1187–1415"

  region: { north: 59, south: 31, west: -10, east: 40 }   # covers every battle below (Battle on the Ice 58.6 N, Aljubarrota 8.8 W, Kulikovo 38.6 E)

  intro: "Crusader states, royal armies and steppe empires fought with cavalry, missile troops and increasingly deliberate defensive ground."

  sensitivities: "Avoid treating crusading, Islamic and steppe societies as monolithic. National narratives frequently magnify these battles."

  newMechanics: []

```



## Ladder

```yaml
ladder:
  troops:
    - { id: medievalSpearmen, rarity: common, playable: true }
    - { id: medievalArchers, rarity: common, playable: true }
    - { id: medievalCrossbowmen, rarity: common, playable: true }
    - { id: medievalLightCavalry, rarity: common, playable: true }
    - { id: feudalKnights, rarity: rare, playable: true }
    - { id: mamlukCavalry, rarity: rare, playable: true }
    - { id: scottishSchiltron, rarity: rare, playable: true }
    - { id: longbowmen, rarity: rare, playable: true }
    - { id: dismountedMenAtArms, rarity: epic, playable: true }
    - { id: mongolHorseArchers, rarity: epic, playable: true }
    - { id: englishLongbowElite, rarity: legendary, playable: true }
    - { id: teutonicKnights, rarity: rare, playable: false }
    - { id: genoeseCrossbowmen, rarity: rare, playable: false }
  generals:
    - { id: medievalCaptain, rarity: common, playable: true }
    - { id: medievalMarshal, rarity: uncommon, playable: true }
    - { id: saladin, rarity: legendary, playable: true }
    - { id: richardI, rarity: epic, playable: true }
    - { id: subutai, rarity: epic, playable: true }
    - { id: baibars, rarity: rare, playable: true }
    - { id: williamWallace, rarity: rare, playable: true }
    - { id: robertBruce, rarity: rare, playable: true }
    - { id: alexanderNevsky, rarity: rare, playable: true }
    - { id: edwardIII, rarity: epic, playable: true }
    - { id: henryV, rarity: legendary, playable: true }
    - { id: kitbuqa, rarity: rare, playable: false }
    - { id: edwardII, rarity: rare, playable: false }
    - { id: johnII, rarity: rare, playable: false }
    - { id: ulrichVonJungingen, rarity: epic, playable: false }
    - { id: bayezidI, rarity: epic, playable: false }
  # Briefing figures only (no card; the named ladder is capped at 9, GAME_DESIGN 5.1):
  # philipAugustus, blackPrince, jogaila, ivanDonskoy, joaoI, timur. Their blocks are kept below for briefings.
```

## Troops

```yaml
troop:
  id: medievalSpearmen
  name: "Medieval spearmen"
  archetype: spearmen
  rarity: common
  playable: true
  history: "Spear-armed foot, from urban militias to crusader infantry, formed the dense core of most armies of the age. At Arsuf and Bouvines they screened the knights and gave them a place to rally."
  modifiers: { armor: +1 }
  flavor: "A firm hedge of spears."
```

```yaml
troop:
  id: medievalArchers
  name: "Medieval archers"
  archetype: archers
  rarity: common
  playable: true
  history: "Foot archers served in almost every army of the age, from the crusader states to the Ottoman azaps. They rarely decided a battle alone but wore down formations before the clash."
  modifiers: {}
  flavor: "Missiles create time."
```

```yaml
troop:
  id: medievalCrossbowmen
  name: "Medieval crossbowmen"
  archetype: crossbowmen
  rarity: common
  playable: true
  history: "The crossbow spread across Mediterranean and crusader armies in the twelfth century; Richard I relied on crossbowmen to keep Saladin’s horse archers at a distance on the march to Arsuf."
  modifiers: { armor: +1, mp: -1 }
  flavor: "Slow to reload, hard to ignore."
```

```yaml
troop:
  id: medievalLightCavalry
  name: "Medieval light cavalry"
  archetype: lightCavalry
  rarity: common
  playable: true
  history: "Turcopoles, Turkish horse archers, Iberian jinetes and steppe auxiliaries scouted, raided and harassed. Their speed let them choose when to fight."
  modifiers: {}
  flavor: "Probe, raid, return."
```

```yaml
troop:
  id: feudalKnights
  name: "Feudal knights"
  archetype: heavyCavalry
  rarity: rare
  playable: true
  history: "Armoured lancers charging knee to knee were the striking arm of western armies. Their charge could break any line in the open, as at Arsuf, but failed against stakes, pits and mud at Bannockburn and Crécy."
  modifiers: { impact: +1, morale: +1 }
  flavor: "A charge is not a plan."
```

```yaml
troop:
  id: mamlukCavalry
  name: "Mamluk cavalry"
  archetype: heavyCavalry
  rarity: rare
  playable: true
  history: "Slave-soldiers trained from youth in archery, lance and horsemanship (furusiyya), the mamluks were the elite of Ayyubid and then Mamluk armies, and beat the Mongols at Ain Jalut."
  modifiers: { armor: +1, impact: +1 }
  flavor: "Disciplined mounted warfare."
```

```yaml
troop:
  id: scottishSchiltron
  name: "Scottish schiltron"
  archetype: pikemen
  rarity: rare
  playable: true
  history: "Dense blocks of spearmen with long spears, the schiltrons stopped English cavalry at Stirling Bridge and Bannockburn, but were shot to pieces by archers at Falkirk when left unsupported."
  modifiers: { armor: +1, morale: +1 }
  flavor: "A bristling hedge that must not break."
  note: "Archetype pikemen (long spears in a dense block, strong against cavalry), not spearmen."
```

```yaml
troop:
  id: longbowmen
  name: "English longbowmen"
  archetype: archers
  rarity: rare
  playable: true
  history: "English and Welsh archers with the longbow shot further and faster than most foot of the age. They fought lightly armoured, on the flanks of dismounted men-at-arms, from Crécy to Agincourt."
  modifiers: { range: +1, armor: -1 }
  flavor: "Stakes, mud, and volleys."
```

```yaml
troop:
  id: dismountedMenAtArms
  name: "Dismounted men-at-arms"
  archetype: heavySwordsmen
  rarity: epic
  playable: true
  history: "From the 1300s knights often fought on foot with lance, axe or poleaxe. English men-at-arms held the centre at Crécy and Poitiers; French ones, dismounted too, attacked through the mud at Agincourt."
  modifiers: { melee: +1, armor: +1 }
  flavor: "Armour on foot holds the gap."
```

```yaml
troop:
  id: mongolHorseArchers
  name: "Mongol horse archers"
  archetype: lightCavalry
  rarity: epic
  playable: true
  history: "Each Mongol warrior rode with several remounts and a powerful composite bow. Organised in decimal units, they shot, withdrew and enveloped, and destroyed the Hungarian army at Mohi."
  modifiers: { ranged: +1, mp: +1 }
  flavor: "Range, rhythm, and envelopment."
```

```yaml
troop:
  id: englishLongbowElite
  name: "Elite English longbowmen"
  archetype: archers
  rarity: legendary
  playable: true
  history: "The veteran retinue archers of Edward III and Henry V, paid and contracted, fought behind sharpened stakes. At Agincourt their shooting helped turn a narrow, muddy field into a killing ground."
  modifiers: { range: +1, morale: +1 }
  extraTag: ArmorPiercing   # Legendary signature: heavy war arrows
  flavor: "Their ground is part of their weapon."
```

```yaml
troop:
  id: teutonicKnights
  name: "Teutonic knights"
  archetype: heavyCavalry
  rarity: rare
  playable: false
  history: "The brother-knights of the Teutonic Order, with their Livonian branch, led the crusades in the Baltic. They charged the Novgorod line near Lake Peipus in 1242 and fell with their Grand Master at Grunwald in 1410."
  modifiers: { armor: +1, morale: +1 }
  flavor: "Brothers of a military order, white mantles and black crosses."
  sources: ["Novgorod First Chronicle.", "Stephen Turnbull, Tannenberg 1410 (2003)."]
```

```yaml
troop:
  id: genoeseCrossbowmen
  name: "Genoese crossbowmen"
  archetype: crossbowmen
  rarity: rare
  playable: false
  history: "Philip VI hired Genoese crossbowmen for the Crécy campaign. They opened the battle tired from the march and, by the chroniclers’ accounts, without their large shields, which were still with the baggage."
  modifiers: { ranged: +1, armor: -1 }
  flavor: "Hired professionals, without their pavises."
  sources: ["Jean Froissart, Chronicles.", "Andrew Ayton and Philip Preston, The Battle of Crécy, 1346 (2005)."]
```

## Generals

```yaml
general:
  id: medievalCaptain
  name: "Medieval Captain"
  pennant: CAPTAIN
  lived: "unknown; composite card"
  faction: "Any"
  rarity: common
  playable: true
  bio: "A generic commander card for medieval armies where command was collective or a particular historical leader is not central to the scenario."
  trait: "Infantry +5% (up to +15%) morale."
  skills:
    - { name: "Hold Fast", effect: "One unit in the command radius takes 30% less damage until your next turn.", existingEffect: holdFast, unlockRank: 1 }
  sources: ["John France, Western Warfare in the Age of the Crusades (1999).", "Kelly DeVries, Medieval Military Technology (1992)."]
```

```yaml
general:
  id: medievalMarshal
  name: "Medieval Marshal"
  pennant: MARSHAL
  lived: "unknown; composite card"
  faction: "Any"
  rarity: uncommon
  playable: true
  bio: "A generic senior officer card representing the marshals and constables who ordered royal and feudal hosts in battle."
  trait: "Cavalry +5% (up to +15%) impact."
  skills:
    - { name: "Rally", effect: "One routed unit in the command radius rallies to Disrupted.", existingEffect: rally, unlockRank: 1 }
  sources: ["Philippe Contamine, War in the Middle Ages (1984).", "John France, Western Warfare in the Age of the Crusades (1999)."]
```

```yaml
general:
  id: saladin
  name: "Saladin"
  pennant: SALADIN
  lived: "1137/38–1193"
  faction: "Ayyubid Sultanate"
  rarity: legendary
  playable: true
  bio: "Ayyubid sultan who destroyed the crusader field army at Hattin and recaptured Jerusalem. Muslim and Latin narratives differ sharply in detail and emphasis."
  trait: "Light cavalry +10% (up to +20%) ranged, +10% (up to +20%) rally chance."
  skills:
    - { name: "Horns of Hattin", effect: "Your flank and rear attacks deal +30% damage for 2 turns.", existingEffect: flankBoost, unlockRank: 1 }
    - { name: "Waters of Tiberias", effect: "Every unit in the command radius regains 15 strength.", existingEffect: heal, unlockRank: 5 }
  sources: ["Ibn al-Athir, The Complete History.", "Malcolm C. Lyons and D. E. P. Jackson, Saladin (1982)."]
```

```yaml
general:
  id: richardI
  name: "Richard I"
  pennant: RICHARD
  lived: "1157–1199"
  faction: "England"
  rarity: epic
  playable: true
  bio: "King of England and crusade commander who defeated Saladin’s army at Arsuf. He kept his column together under sustained harassment before the countercharge."
  trait: "Infantry +10% (up to +20%) morale."
  skills:
    - { name: "The Countercharge", effect: "Use after charging: Richard's unit and adjacent cavalry not in melee may charge again this turn (half their MP back).", existingEffect: none (chargeAgain, built), unlockRank: 1 }
  sources: ["Itinerarium Peregrinorum et Gesta Regis Ricardi.", "John Gillingham, Richard I (1999)."]
```

```yaml
general:
  id: subutai
  name: "Subutai"
  pennant: SUBUTAI
  lived: "c. 1175–1248"
  faction: "Mongol Empire"
  rarity: epic
  playable: true
  bio: "Mongol general of the western campaign that culminated at Mohi. The sources make attribution of each operational decision difficult."
  trait: "Light cavalry +10% (up to +20%) impact."
  skills:
    - { name: "The Southern Crossing", effect: "Your flank and rear attacks deal +30% damage for 2 turns.", existingEffect: flankBoost, unlockRank: 1 }
  sources: ["The Secret History of the Mongols.", "Peter Jackson, The Mongols and the West, 1221–1410 (2005)."]
```

```yaml
general:
  id: baibars
  name: "Baibars"
  pennant: BAIBARS
  lived: "c. 1223–1277"
  faction: "Mamluk Sultanate"
  rarity: rare
  playable: true
  bio: "Mamluk commander and later sultan associated with the victory at Ain Jalut. His precise role is contested because later Mamluk histories promote his career."
  trait: "Cavalry +10% (up to +20%) impact."
  skills:
    - { name: "Turn and Stand", effect: "Every unit in the command radius goes up one cohesion level.", existingEffect: cohesionUp, unlockRank: 1 }
  sources: ["Ibn Abd al-Zahir, al-Rawd al-zahir.", "Reuven Amitai, Mongols and Mamluks (1995)."]
```

```yaml
general:
  id: williamWallace
  name: "William Wallace"
  pennant: WALLACE
  lived: "c. 1270–1305"
  faction: "Scotland"
  rarity: rare
  playable: true
  bio: "Scottish leader who won at Stirling Bridge with Andrew Moray, whose contribution deserves equal emphasis. Much of his later legend comes from Blind Harry’s fifteenth-century poem."
  trait: "Infantry +10% (up to +20%) morale."
  skills:
    - { name: "Strike the Bridgehead", effect: "Your flank and rear attacks deal +30% damage for 2 turns.", existingEffect: flankBoost, unlockRank: 1 }
  sources: ["Walter of Guisborough, Chronicle.", "Andrew Fisher, William Wallace (2nd ed., 2002)."]
```

```yaml
general:
  id: robertBruce
  name: "Robert I"
  pennant: BRUCE
  lived: "1274–1329"
  faction: "Scotland"
  rarity: rare
  playable: true
  bio: "King of Scots who defeated Edward II at Bannockburn. The battle used ground, discipline and the schiltron."
  trait: "Infantry +10% (up to +20%) armour."
  skills:
    - { name: "Close the Schiltron", effect: "Units in the command radius cannot drop below Disrupted for 2 turns.", existingEffect: holdTheLine, unlockRank: 1 }
  sources: ["John Barbour, The Bruce.", "Michael Penman, Robert the Bruce (2014)."]
```

```yaml
general:
  id: alexanderNevsky
  name: "Alexander Nevsky"
  pennant: NEVSKY
  lived: "1221–1263"
  faction: "Novgorod"
  rarity: rare
  playable: true
  bio: "Prince of Novgorod who defeated a crusading force near Lake Peipus. Later Russian memory greatly enlarged the battle’s scale."
  trait: "Infantry +10% (up to +20%) morale."
  skills:
    - { name: "Hold the Shore", effect: "One unit in the command radius takes 30% less damage until your next turn.", existingEffect: holdFast, unlockRank: 1 }
  sources: ["Novgorod First Chronicle.", "John Lister Illingworth Fennell, The Crisis of Medieval Russia (1983)."]
```

```yaml
general:
  id: edwardIII
  name: "Edward III"
  pennant: EDWARD III
  lived: "1312–1377"
  faction: "England"
  rarity: epic
  playable: true
  bio: "King of England whose army fought from a prepared position at Crécy. Modern scholarship challenges simple claims that longbows alone decided the battle."
  trait: "Archers and crossbowmen +10% (up to +20%) ranged."
  skills:
    - { name: "Hold the Ridge", effect: "Units in the command radius cannot drop below Disrupted for 2 turns.", existingEffect: holdTheLine, unlockRank: 1 }
  sources: ["Jean Froissart, Chronicles.", "Clifford J. Rogers, War Cruel and Sharp (2000)."]
```

```yaml
general:
  id: henryV
  name: "Henry V"
  pennant: HENRY V
  lived: "1386–1422"
  faction: "England"
  rarity: legendary
  playable: true
  bio: "King of England who defeated a larger French army at Agincourt. Mud, the narrow field, French command and English shooting all matter in the explanation."
  trait: "Archers and crossbowmen +10% (up to +20%) ranged; infantry +5% (up to +15%) morale."
  skills:
    - { name: "Advance Banner", effect: "Every unit in the command radius goes up one cohesion level.", existingEffect: cohesionUp, unlockRank: 1 }
    - { name: "Behind the Stakes", effect: "Units in the command radius cannot drop below Disrupted for 2 turns.", existingEffect: holdTheLine, unlockRank: 5 }
  sources: ["Enguerrand de Monstrelet, Chronicles.", "Anne Curry, Agincourt: A New History (2005)."]
```

```yaml
general:
  id: kitbuqa
  name: "Kitbuqa"
  pennant: KITBUQA
  lived: "died 1260"
  faction: "Mongol Ilkhanate"
  rarity: rare
  playable: false
  bio: "Naiman general left by Hülegü to hold Syria. He led the Mongol army at Ain Jalut and was killed after the defeat."
  trait: "Light cavalry +5% (up to +10%) impact."
  skills:
    - { name: "Rally", effect: "One routed unit in the command radius rallies to Disrupted.", existingEffect: rally, unlockRank: 1 }
  sources: ["Rashid al-Din, Jami al-Tawarikh.", "Reuven Amitai-Preiss, Mongols and Mamluks (1995)."]
```

```yaml
general:
  id: edwardII
  name: "Edward II"
  pennant: EDWARD II
  lived: "1284–1327"
  faction: "England"
  rarity: rare
  playable: false
  bio: "King of England who led the great army defeated at Bannockburn. Contemporary chroniclers blamed divided command and poor choice of ground."
  trait: "Cavalry +5% (up to +10%) impact."
  skills:
    - { name: "Rally", effect: "One routed unit in the command radius rallies to Disrupted.", existingEffect: rally, unlockRank: 1 }
  sources: ["Vita Edwardi Secundi.", "Michael Penman, Robert the Bruce (2014)."]
```

```yaml
general:
  id: johnII
  name: "John II of France"
  pennant: JOHN II
  lived: "1319–1364"
  faction: "France"
  rarity: rare
  playable: false
  bio: "King of France who attacked the Black Prince at Poitiers with most of his army on foot. He was captured in the last stand of his own division."
  trait: "Infantry +5% (up to +10%) armour."
  skills:
    - { name: "Hold Fast", effect: "One unit in the command radius takes 30% less damage until your next turn.", existingEffect: holdFast, unlockRank: 1 }
  sources: ["Jean Froissart, Chronicles.", "Jonathan Sumption, The Hundred Years War II: Trial by Fire (1999)."]
```

```yaml
general:
  id: ulrichVonJungingen
  name: "Ulrich von Jungingen"
  pennant: JUNGINGEN
  lived: "1360–1410"
  faction: "Teutonic Order"
  rarity: epic
  playable: false
  bio: "Grand Master of the Teutonic Order from 1407. He led the Order’s army at Grunwald and was killed in the final charge."
  trait: "Cavalry +10% (up to +20%) morale."
  skills:
    - { name: "Rally", effect: "One routed unit in the command radius rallies to Disrupted.", existingEffect: rally, unlockRank: 1 }
  sources: ["Jan Długosz, Annals of Poland.", "Stephen Turnbull, Tannenberg 1410 (2003)."]
```

```yaml
general:
  id: bayezidI
  name: "Bayezid I"
  pennant: BAYEZID
  lived: "c. 1360–1403"
  faction: "Ottoman Empire"
  rarity: epic
  playable: false
  bio: "Ottoman sultan, called Yıldırım (the Thunderbolt), who destroyed the Nicopolis crusade. Timur defeated and captured him at Ankara."
  trait: "Cavalry +10% (up to +20%) impact."
  skills:
    - { name: "Rally", effect: "One routed unit in the command radius rallies to Disrupted.", existingEffect: rally, unlockRank: 1 }
  sources: ["Laonikos Chalkokondyles, Histories.", "Caroline Finkel, Osman's Dream (2005)."]
```

### Briefing figures (no card)

```yaml
general:
  id: philipAugustus
  name: "Philip II Augustus"
  lived: "1165–1223"
  faction: "France"
  rarity: epic
  card: none   # briefing figure; named ladder capped at 9
  bio: "King of France whose coalition victory at Bouvines transformed Capetian prestige. He did not personally command every phase of the fighting."
  sources: ["William the Breton, Philippidos.", "John W. Baldwin, The Government of Philip Augustus (1986)."]
```

```yaml
general:
  id: blackPrince
  name: "Edward of Woodstock"
  lived: "1330–1376"
  faction: "England"
  rarity: epic
  card: none   # briefing figure; named ladder capped at 9
  bio: "Edward of Woodstock commanded the English army at Poitiers and captured King John II of France. Accounts diverge over the final French attack."
  sources: ["Jean Froissart, Chronicles.", "David Green, The Black Prince (2007)."]
```

```yaml
general:
  id: jogaila
  name: "Władysław II Jagiełło"
  lived: "c. 1352–1434"
  faction: "Poland-Lithuania"
  rarity: epic
  card: none   # briefing figure; named ladder capped at 9
  bio: "King of Poland and grand duke of Lithuania whose coalition defeated the Teutonic Order at Grunwald. Command decisions are debated in Polish, Lithuanian and Teutonic traditions."
  sources: ["Jan Dlugosz, Annals of Poland.", "Sven Ekdahl, The Battle of Grunwald (2010)."]
```

```yaml
general:
  id: ivanDonskoy
  name: "Dmitry Donskoy"
  lived: "1350–1389"
  faction: "Moscow"
  rarity: rare
  card: none   # briefing figure; named ladder capped at 9
  bio: "Moscow prince credited with victory over Mamai at Kulikovo. The later literary tradition contains much elaboration."
  sources: ["The Tale of the Battle with Mamai.", "Janet Martin, Medieval Russia 980–1584 (2007)."]
```

```yaml
general:
  id: joaoI
  name: "João I"
  lived: "1357–1433"
  faction: "Portugal"
  rarity: rare
  card: none   # briefing figure; named ladder capped at 9
  bio: "King of Portugal whose army defeated Castile at Aljubarrota with allied English support. Exact battlefield obstacles remain debated."
  sources: ["Fernão Lopes, Chronicle of King João I.", "A. R. Disney, A History of Portugal and the Portuguese Empire (2009)."]
```

```yaml
general:
  id: timur
  name: "Timur"
  lived: "1336–1405"
  faction: "Timurid Empire"
  rarity: legendary
  card: none   # briefing figure; named ladder capped at 9
  bio: "Central Asian conqueror whose army defeated Bayezid at Ankara. Accounts are shaped by courtly and hostile traditions."
  sources: ["Sharaf al-Din Ali Yazdi, Zafarnama.", "Beatrice Forbes Manz, The Rise and Rule of Tamerlane (1989)."]
```

## Battles



```yaml
battle:
  id: hattin
  name: "Hattin"
  date: "4 July 1187"
  orderInAge: 1
  node: main
  branchesFrom: null
  reward: null
  challengeType: attrition
  location: { modernPlace: "Horns of Hattin, Israel", lat: 32.79, lon: 35.47, uncertainty: "Exact deployments and strengths are contested; this board is a historical abstraction rather than a literal reconstruction." }
  player:
    faction: "Ayyubid Sultanate"
    commander: saladin
    generalRank: 2
    strength: "disputed; represented as an abstract field force"
    composition: { infantry: "55%", cavalry: "25%", ranged: "20%" }
    units: [{ card: medievalLightCavalry, level: 1, role: "centre" }, { card: medievalArchers, level: 1, role: "left wing" }, { card: mamlukCavalry, level: 1, role: "right wing" }]
  enemy:
    faction: "Kingdom of Jerusalem"
    commander: medievalCaptain
    generalRank: 3
    strength: "disputed; represented as 3–8 coherent blocks"
    units: [{ card: feudalKnights, level: 1 }, { card: medievalSpearmen, level: 1, count: 2 }, { card: medievalCrossbowmen, level: 1 }]
  whatHappened: "Saladin shadowed the thirsty crusader march, surrounded the army near Hattin and destroyed its field force. The surviving sources do not establish every deployment detail or reliable total. This scenario therefore isolates the decisive local phase rather than compressing the entire historical army. The player takes the historical victor except where the summary explicitly frames an underdog defence."
  decisiveFactor: "Harass the march and deny the enemy a safe route to water."
  problem: "Wear down a thirsty army that cannot reach water, then close in."
  terrain: "The map abstracts the decisive ground into a small tactical board and does not claim exact formation positions."
  mapSketch: |
    rr......rr....rr
    rAAA....r...HHrr
    .AAA.r.....rHHH.
    .AAA.......EHH..
    .AAA.....r..E...
    .AAA.......E....
    .AAA.r.....HEH..
    rrAA.......HrrH.
    rrrA........rrrr
    rrrr........rrrr
  # legend: . open  r rough  F forest  H hill (open high ground)  ~ river/sea  f ford  B bridge  M marsh  V village  W fieldworks  A player  E enemy
  conditions: { weather: clear, fogOfWar: false, reinforcements: [], special: ["heat and thirst: crusader blocks start at 85% strength"] }
  objective: { type: breakArmy, detail: "Harass the march and deny the enemy a safe route to water." }
  bonusStar: "Win by turn 9."
  difficulty: 1
  briefing: "You are Saladin, and the crusader army has marched all day without water. It has camped by the twin Horns of Hattin with your army between it and the lake. Shoot and wear it down from a distance before your heavy horse closes in."
  didYouKnow: "Ancient and medieval battle figures are frequently uncertain or propagandistic."
  sources: ["Ibn al-Athir, The Complete History.", "Malcolm C. Lyons and D. E. P. Jackson, Saladin (1982)."]
```

```yaml
battle:
  id: arsuf
  name: "Arsuf"
  date: "7 September 1191"
  orderInAge: 2
  node: main
  branchesFrom: null
  reward: null
  challengeType: cavalryAndPursuit
  location: { modernPlace: "Arsuf, Israel", lat: 32.21, lon: 34.84, uncertainty: "Exact deployments and strengths are contested; this board is a historical abstraction rather than a literal reconstruction." }
  player:
    faction: "England and crusader coalition"
    commander: richardI
    generalRank: 2
    strength: "disputed; represented as an abstract field force"
    composition: { infantry: "55%", cavalry: "25%", ranged: "20%" }
    units: [{ card: feudalKnights, level: 1, role: "centre" }, { card: medievalSpearmen, level: 1, role: "left wing" }, { card: medievalCrossbowmen, level: 1, role: "right wing" }]
  enemy:
    faction: "Ayyubid Sultanate"
    commander: saladin
    generalRank: 4
    strength: "disputed; represented as 3–8 coherent blocks"
    units: [{ card: medievalLightCavalry, level: 2, count: 2 }, { card: medievalArchers, level: 2 }, { card: mamlukCavalry, level: 1 }]
  whatHappened: "Richard's column absorbed prolonged missile attacks, then launched a controlled countercharge that forced Saladin's army away. The surviving sources do not establish every deployment detail or reliable total. This scenario therefore isolates the decisive local phase rather than compressing the entire historical army. The player takes the historical victor except where the summary explicitly frames an underdog defence."
  decisiveFactor: "Do not charge early; release the cavalry only when the enemy is committed."
  problem: "Absorb the harassment, then release one well-timed charge."
  terrain: "The map abstracts the decisive ground into a small tactical board and does not claim exact formation positions."
  mapSketch: |
    ~.............FF
    ~AAA...........F
    ~AAA.......E....
    ~AAAr...........
    ~AAA........E...
    ~AAA.......E....
    ~AAA....r.......
    ~AAA.......E...F
    ~AAA..........FF
    ~............FFF
  # legend: . open  r rough  F forest  H hill (open high ground)  ~ river/sea  f ford  B bridge  M marsh  V village  W fieldworks  A player  E enemy
  conditions: { weather: clear, fogOfWar: false, reinforcements: [], special: [] }
  objective: { type: breakArmy, detail: "Do not charge early; release the cavalry only when the enemy is committed." }
  bonusStar: "Keep the column whole: lose no unit."
  difficulty: 1
  briefing: "Richard’s army is marching down the coast with the sea on one flank and Saladin’s horse archers on the other. The crossbowmen keep them at a distance while the knights are told to wait. Hold your column together and charge only when the enemy horse has come close."
  didYouKnow: "Ancient and medieval battle figures are frequently uncertain or propagandistic."
  sources: ["Itinerarium Peregrinorum et Gesta Regis Ricardi.", "John Gillingham, Richard I (1999)."]
```

```yaml
battle:
  id: lasNavasTolosa
  name: "Las Navas de Tolosa"
  date: "16 July 1212"
  orderInAge: 3
  node: optional
  branchesFrom: arsuf
  reward: "troop: feudalKnights"
  challengeType: lineAndFlank
  location: { modernPlace: "near Santa Elena, Spain", lat: 38.34, lon: -3.54, uncertainty: "Exact deployments and strengths are contested; this board is a historical abstraction rather than a literal reconstruction." }
  player:
    faction: "Christian coalition"
    commander: medievalCaptain
    generalRank: 3
    strength: "disputed; represented as an abstract field force"
    composition: { infantry: "55%", cavalry: "25%", ranged: "20%" }
    units: [{ card: medievalSpearmen, level: 1, role: "centre" }, { card: medievalArchers, level: 1, role: "left wing" }, { card: medievalLightCavalry, level: 1, role: "right wing" }]
  enemy:
    faction: "Almohad Caliphate"
    commander: medievalCaptain
    generalRank: 4
    strength: "disputed; represented as 3–8 coherent blocks"
    units: [{ card: medievalLightCavalry, level: 2, count: 2 }, { card: medievalArchers, level: 2 }, { card: medievalSpearmen, level: 3, count: 2 }]
  whatHappened: "A coalition crossed the Sierra Morena and broke an Almohad position; the precise tactical sequence and numbers are disputed. The surviving sources do not establish every deployment detail or reliable total. This scenario therefore isolates the decisive local phase rather than compressing the entire historical army. The player takes the historical victor except where the summary explicitly frames an underdog defence."
  decisiveFactor: "Open a route through the centre before the enemy reserve can stabilise it."
  problem: "Break the Almohad line and reach the caliph’s palisade."
  terrain: "The map abstracts the decisive ground into a small tactical board and does not claim exact formation positions."
  mapSketch: |
    .....rrrrrrrrrrr
    .AAArrr...HHrrrr
    .AAA......EHHHHH
    .AAA......rHHHHH
    .AAA......HEWWWH
    .AAA......HEWEWH
    .AAA......HHWWWH
    .AAA......EHHHHH
    .AAArrr...HHrrrr
    .....rrrrrrrrrrr
  # legend: . open  r rough  F forest  H hill (open high ground)  ~ river/sea  f ford  B bridge  M marsh  V village  W fieldworks  A player  E enemy
  conditions: { weather: clear, fogOfWar: false, reinforcements: [], special: [] }
  objective: { type: breakArmy, detail: "Open a route through the centre before the enemy reserve can stabilise it." }
  bonusStar: "Break the caliph’s guard."
  difficulty: 2
  briefing: "The Christian kings have crossed the Sierra Morena by a shepherd’s pass and found the Almohad army on the hills beyond. The caliph al-Nasir sits in a palisaded camp ringed by his guard. Pin the light horse on the wings, push up the centre and break into the palisade."
  didYouKnow: "Ancient and medieval battle figures are frequently uncertain or propagandistic."
  sources: ["Rodrigo Jiménez de Rada, De rebus Hispaniae.", "Joseph F. O'Callaghan, Reconquest and Crusade in Medieval Spain (2003)."]
```

```yaml
battle:
  id: bouvines
  name: "Bouvines"
  date: "27 July 1214"
  orderInAge: 4
  node: main
  branchesFrom: null
  reward: null
  challengeType: lineAndFlank
  location: { modernPlace: "Bouvines, France", lat: 50.57, lon: 3.19, uncertainty: "Exact deployments and strengths are contested; this board is a historical abstraction rather than a literal reconstruction." }
  player:
    faction: "France"
    commander: philipAugustus
    generalRank: 3
    strength: "disputed; represented as an abstract field force"
    composition: { infantry: "55%", cavalry: "25%", ranged: "20%" }
    units: [{ card: feudalKnights, level: 1, role: "centre" }, { card: medievalSpearmen, level: 1, role: "left wing" }, { card: medievalCrossbowmen, level: 1, role: "right wing" }]
  enemy:
    faction: "Imperial-English coalition"
    commander: medievalCaptain
    generalRank: 4
    strength: "disputed; represented as 3–8 coherent blocks"
    units: [{ card: feudalKnights, level: 2, count: 3 }, { card: medievalSpearmen, level: 2, count: 2 }]
  whatHappened: "Philip's coalition fought the emperor Otto IV and allies in a confused battle whose capture of key nobles decided the political result. The surviving sources do not establish every deployment detail or reliable total. This scenario therefore isolates the decisive local phase rather than compressing the entire historical army. The player takes the historical victor except where the summary explicitly frames an underdog defence."
  decisiveFactor: "Keep the centre alive and isolate the enemy cavalry leaders."
  problem: "Hold the centre while your wings break the coalition’s knights."
  terrain: "The map abstracts the decisive ground into a small tactical board and does not claim exact formation positions."
  mapSketch: |
    MMM.........MMMM
    MM...........MMM
    .AAAA.....E.....
    .AAAA...........
    .AAAA..r...E....
    .AAAA.......E...
    .AAAA......E....
    .AAAA.....E.....
    MM............MM
    MMM..........MMM
  # legend: . open  r rough  F forest  H hill (open high ground)  ~ river/sea  f ford  B bridge  M marsh  V village  W fieldworks  A player  E enemy
  conditions: { weather: clear, fogOfWar: false, reinforcements: [], special: [] }
  objective: { type: breakArmy, detail: "Keep the centre alive and isolate the enemy cavalry leaders." }
  bonusStar: "Break the emperor’s guard."
  difficulty: 2
  briefing: "Philip II has turned to face the emperor Otto IV and his allies on a summer Sunday. Flanders on one wing and Boulogne on the other must be beaten while the French centre holds. Keep your centre steady, win a wing, and strike the emperor’s banner."
  didYouKnow: "Ancient and medieval battle figures are frequently uncertain or propagandistic."
  sources: ["William the Breton, Philippidos.", "John W. Baldwin, The Government of Philip Augustus (1986).", "Georges Duby, The Legend of Bouvines (1990)."]
```

```yaml
battle:
  id: mohi
  name: "Mohi"
  date: "11 April 1241"
  orderInAge: 5
  node: main
  branchesFrom: null
  reward: null
  challengeType: passBridgeOrFord
  location: { modernPlace: "Sajó River, Hungary", lat: 47.95, lon: 20.93, uncertainty: "Exact deployments and strengths are contested; this board is a historical abstraction rather than a literal reconstruction." }
  player:
    faction: "Mongol Empire"
    commander: subutai
    generalRank: 4
    strength: "disputed; represented as an abstract field force"
    composition: { infantry: "55%", cavalry: "25%", ranged: "20%" }
    units: [{ card: mongolHorseArchers, level: 2, role: "centre" }, { card: mongolHorseArchers, level: 2, role: "left wing" }, { card: medievalLightCavalry, level: 2, role: "right wing" }]
  enemy:
    faction: "Kingdom of Hungary"
    commander: medievalCaptain
    generalRank: 5
    strength: "disputed; represented as 3–8 coherent blocks"
    units: [{ card: medievalCrossbowmen, level: 2 }, { card: feudalKnights, level: 2, count: 2 }, { card: medievalSpearmen, level: 2 }, { card: medievalLightCavalry, level: 2 }]
  whatHappened: "Mongol forces forced the Sajó crossings and trapped much of the Hungarian army in its camp; details of command are debated. The surviving sources do not establish every deployment detail or reliable total. This scenario therefore isolates the decisive local phase rather than compressing the entire historical army. The player takes the historical victor except where the summary explicitly frames an underdog defence."
  decisiveFactor: "Open the bridge and ford, then prevent the camp from becoming a refuge."
  problem: "Force the bridge while a second column crosses at the ford."
  terrain: "The map abstracts the decisive ground into a small tactical board and does not claim exact formation positions."
  mapSketch: |
    .......~....FF..
    .AAAA..~........
    .AAAA..~...E....
    .AAAA..B.E......
    .AAAA..~....WWW.
    .AAAA..~....WEW.
    .AAAA..~....WWW.
    .AAAA..~...E....
    .AAAA..f..E.....
    .......~........
  # legend: . open  r rough  F forest  H hill (open high ground)  ~ river/sea  f ford  B bridge  M marsh  V village  W fieldworks  A player  E enemy
  conditions: { weather: clear, fogOfWar: false, reinforcements: [], special: [] }
  objective: { type: holdPoint, detail: "Open the bridge and ford, then prevent the camp from becoming a refuge." }
  bonusStar: "Win by turn 11."
  difficulty: 3
  briefing: "Béla IV’s army is camped behind the Sajó, its wagons chained into a laager, with crossbowmen holding the only bridge. Subutai has found a ford downstream. Pin the bridge, send fast horsemen over the ford, and close the ring around the camp."
  didYouKnow: "Ancient and medieval battle figures are frequently uncertain or propagandistic."
  sources: ["Thomas of Split, Historia Salonitana, ch. 36–37.", "Peter Jackson, The Mongols and the West, 1221–1410 (2005)."]
```

```yaml
battle:
  id: battleIce
  name: "Battle on the Ice"
  date: "5 April 1242"
  orderInAge: 6
  node: optional
  branchesFrom: mohi
  reward: "general: alexanderNevsky"
  challengeType: desperateDefence
  location: { modernPlace: "Lake Peipus, Estonia", lat: 58.55, lon: 27.55, uncertainty: "Exact deployments and strengths are contested; this board is a historical abstraction rather than a literal reconstruction." }
  player:
    faction: "Novgorod"
    commander: alexanderNevsky
    generalRank: 4
    strength: "disputed; represented as an abstract field force"
    composition: { infantry: "55%", cavalry: "25%", ranged: "20%" }
    units: [{ card: medievalSpearmen, level: 2, role: "centre" }, { card: medievalArchers, level: 2, role: "left wing" }, { card: medievalLightCavalry, level: 2, role: "right wing" }]
  enemy:
    faction: "Livonian Order"
    commander: medievalCaptain
    generalRank: 4
    strength: "disputed; represented as 3–8 coherent blocks"
    units: [{ card: medievalSpearmen, level: 2, count: 2 }, { card: teutonicKnights, level: 2, count: 2 }, { card: medievalCrossbowmen, level: 2 }]
  whatHappened: "Novgorod defeated a crusading force near Lake Peipus; later accounts overstate both the scale and the ice's tactical role. The surviving sources do not establish every deployment detail or reliable total. This scenario therefore isolates the decisive local phase rather than compressing the entire historical army. The player takes the historical victor except where the summary explicitly frames an underdog defence."
  decisiveFactor: "Hold the narrow approach and counterattack the overextended spearhead."
  problem: "Hold the shore against the knights’ wedge, then close on its flanks."
  terrain: "The map abstracts the decisive ground into a small tactical board and does not claim exact formation positions."
  mapSketch: |
    FFFr............
    FFrA............
    FrrA............
    rrMA.......E....
    rrMA......E.....
    rrMA......E.E...
    rrMA.......E....
    FrrA............
    FFrA............
    FFFr............
  # legend: . open  r rough  F forest  H hill (open high ground)  ~ river/sea  f ford  B bridge  M marsh  V village  W fieldworks  A player  E enemy
  conditions: { weather: clear, fogOfWar: false, reinforcements: [], special: [] }
  objective: { type: holdOut, detail: "Hold the narrow approach and counterattack the overextended spearhead." }
  bonusStar: "Hold the shore without losing a unit."
  difficulty: 3
  briefing: "Alexander Nevsky has drawn up the Novgorod army on the shore of Lake Peipus. The knights of the Livonian Order come across the ice in a wedge, with Estonian foot behind them. Hold the reedy shore, let the wedge stall, then fall on its flanks."
  didYouKnow: "Ancient and medieval battle figures are frequently uncertain or propagandistic."
  sources: ["Novgorod First Chronicle.", "John Lister Illingworth Fennell, The Crisis of Medieval Russia (1983)."]
```

```yaml
battle:
  id: ainJalut
  name: "Ain Jalut"
  date: "3 September 1260"
  orderInAge: 7
  node: main
  branchesFrom: null
  reward: null
  challengeType: ambushAndVision
  location: { modernPlace: "Jezreel Valley, Israel", lat: 32.61, lon: 35.33, uncertainty: "Exact deployments and strengths are contested; this board is a historical abstraction rather than a literal reconstruction." }
  player:
    faction: "Mamluk Sultanate"
    commander: baibars
    generalRank: 4
    strength: "disputed; represented as an abstract field force"
    composition: { infantry: "55%", cavalry: "25%", ranged: "20%" }
    units: [{ card: mamlukCavalry, level: 2, role: "centre" }, { card: medievalArchers, level: 2, role: "left wing" }, { card: medievalSpearmen, level: 2, role: "right wing" }]
  enemy:
    faction: "Mongol Empire"
    commander: kitbuqa
    generalRank: 5
    strength: "disputed; represented as 3–8 coherent blocks"
    units: [{ card: medievalLightCavalry, level: 2, count: 3 }, { card: mongolHorseArchers, level: 1, count: 2 }]
  whatHappened: "Mamluk forces drew a Mongol vanguard toward a concealed reserve and won a rare Mongol field defeat. The surviving sources do not establish every deployment detail or reliable total. This scenario therefore isolates the decisive local phase rather than compressing the entire historical army. The player takes the historical victor except where the summary explicitly frames an underdog defence."
  decisiveFactor: "Feign a withdrawal only after the reserve is positioned to close the trap."
  problem: "Lure the Mongol horse onto troops hidden in the hills."
  terrain: "The map abstracts the decisive ground into a small tactical board and does not claim exact formation positions."
  mapSketch: |
    FFFA............
    FFAA........E...
    AAAA............
    AAAA...r...E....
    AAAA............
    AAAA....M...E...
    AAAA............
    FFAA.......E....
    FFFA..rrH....E..
    FFFFHHrrrH......
  # legend: . open  r rough  F forest  H hill (open high ground)  ~ river/sea  f ford  B bridge  M marsh  V village  W fieldworks  A player  E enemy
  conditions: { weather: clear, fogOfWar: true, reinforcements: [], special: [] }
  objective: { type: breakArmy, detail: "Feign a withdrawal only after the reserve is positioned to close the trap." }
  bonusStar: "Bring down Kitbuqa."
  difficulty: 3
  briefing: "Kitbuqa’s Mongols have ridden into the Jezreel valley after a Mamluk vanguard that seemed to flee. The Mamluk main force waits in the wooded slopes by the spring of Goliath. Hide your horse in the woods, let the Mongols come close, then strike their flanks."
  didYouKnow: "Ancient and medieval battle figures are frequently uncertain or propagandistic."
  sources: ["Ibn Abd al-Zahir, al-Rawd al-zahir.", "Reuven Amitai-Preiss, Mongols and Mamluks (1995)."]
```

```yaml
battle:
  id: stirlingBridge
  name: "Stirling Bridge"
  date: "11 September 1297"
  orderInAge: 8
  node: main
  branchesFrom: null
  reward: null
  challengeType: passBridgeOrFord
  location: { modernPlace: "Stirling, Scotland", lat: 56.12, lon: -3.94, uncertainty: "Exact deployments and strengths are contested; this board is a historical abstraction rather than a literal reconstruction." }
  player:
    faction: "Scotland"
    commander: williamWallace
    generalRank: 4
    strength: "disputed; represented as an abstract field force"
    composition: { infantry: "55%", cavalry: "25%", ranged: "20%" }
    units: [{ card: scottishSchiltron, level: 2, role: "centre" }, { card: medievalArchers, level: 2, role: "left wing" }, { card: medievalSpearmen, level: 2, role: "right wing" }]
  enemy:
    faction: "England"
    commander: medievalCaptain
    generalRank: 4
    strength: "disputed; represented as 3–8 coherent blocks"
    units: [{ card: feudalKnights, level: 2 }, { card: medievalSpearmen, level: 2, count: 2 }, { card: medievalArchers, level: 2 }, { card: feudalKnights, level: 3 }]
  whatHappened: "Wallace and Moray struck the English after part of their force crossed a narrow bridge, defeating it in detail. The surviving sources do not establish every deployment detail or reliable total. This scenario therefore isolates the decisive local phase rather than compressing the entire historical army. The player takes the historical victor except where the summary explicitly frames an underdog defence."
  decisiveFactor: "Let only part of the army cross before the counterattack begins."
  problem: "Destroy the vanguard on your bank before the rest can cross."
  terrain: "The map abstracts the decisive ground into a small tactical board and does not claim exact formation positions."
  mapSketch: |
    HH....M.~.......
    HAAA.MM.~.......
    HAAA....~.......
    HAAA...E~.E.....
    .AAA....B.......
    .AAA...E~.E.....
    .AAA....~..E....
    .AAA.MM.~.......
    .AAA..M.~.......
    ........~.......
  # legend: . open  r rough  F forest  H hill (open high ground)  ~ river/sea  f ford  B bridge  M marsh  V village  W fieldworks  A player  E enemy
  conditions: { weather: clear, fogOfWar: false, reinforcements: [], special: ["two English blocks start already across the bridge"] }
  objective: { type: holdPoint, detail: "Let only part of the army cross before the counterattack begins." }
  bonusStar: "Win by turn 8, before the rest can cross."
  difficulty: 3
  briefing: "Wallace and Moray watch from the Abbey Craig as the English army files across the narrow bridge over the Forth. Part of it is already on your bank, hemmed in by the river’s loops. Strike the troops that have crossed before the rest of the army can follow them over the bridge."
  didYouKnow: "Ancient and medieval battle figures are frequently uncertain or propagandistic."
  sources: ["Walter of Guisborough, Chronicle.", "Andrew Fisher, William Wallace (2nd ed., 2002)."]
```

```yaml
battle:
  id: bannockburn
  name: "Bannockburn"
  date: "23–24 June 1314"
  orderInAge: 9
  node: main
  branchesFrom: null
  reward: null
  challengeType: hillsAndDefence
  location: { modernPlace: "near Stirling, Scotland", lat: 56.1, lon: -3.96, uncertainty: "Exact deployments and strengths are contested; this board is a historical abstraction rather than a literal reconstruction." }
  player:
    faction: "Scotland"
    commander: robertBruce
    generalRank: 5
    strength: "disputed; represented as an abstract field force"
    composition: { infantry: "55%", cavalry: "25%", ranged: "20%" }
    units: [{ card: scottishSchiltron, level: 2, role: "centre" }, { card: medievalArchers, level: 2, role: "left wing" }, { card: medievalSpearmen, level: 2, role: "right wing" }]
  enemy:
    faction: "England"
    commander: edwardII
    generalRank: 3
    strength: "disputed; represented as 3–8 coherent blocks"
    units: [{ card: medievalArchers, level: 2 }, { card: feudalKnights, level: 3, count: 3 }, { card: medievalSpearmen, level: 2 }]
  whatHappened: "Bruce used restricted approaches and schiltrons to defeat Edward II's larger invading army. The surviving sources do not establish every deployment detail or reliable total. This scenario therefore isolates the decisive local phase rather than compressing the entire historical army. The player takes the historical victor except where the summary explicitly frames an underdog defence."
  decisiveFactor: "Keep the schiltrons cohesive and make the enemy cavalry fight in bad ground."
  problem: "Let the knights break on the pits and spears, then push them into the carse."
  terrain: "The map abstracts the decisive ground into a small tactical board and does not claim exact formation positions."
  mapSketch: |
    FFFF............
    FFFAA...........
    FFAAA.......E...
    HAAAAW....E.....
    HAAAAW......MME.
    HAAAAW....EMMM..
    HAAAAW......MM..
    HAAAAW.....E....
    rrrAA...........
    ~~~f~~~~~~~~~~~~
  # legend: . open  r rough  F forest  H hill (open high ground)  ~ river/sea  f ford  B bridge  M marsh  V village  W fieldworks  A player  E enemy
  conditions: { weather: clear, fogOfWar: false, reinforcements: [], special: [] }
  objective: { type: breakArmy, detail: "Keep the schiltrons cohesive and make the enemy cavalry fight in bad ground." }
  bonusStar: "Win by turn 10."
  difficulty: 4
  briefing: "Edward II’s great army has come up the road to relieve Stirling Castle. Bruce has dug pits across the approaches and formed his spearmen at the edge of the New Park. Let the English knights founder on the pits and the schiltrons, then drive them back onto the wet carse."
  didYouKnow: "Ancient and medieval battle figures are frequently uncertain or propagandistic."
  sources: ["John Barbour, The Bruce.", "Michael Penman, Robert the Bruce (2014)."]
```

```yaml
battle:
  id: crecy
  name: "Crécy"
  date: "26 August 1346"
  orderInAge: 10
  node: main
  branchesFrom: null
  reward: null
  challengeType: hillsAndDefence
  location: { modernPlace: "Crécy-en-Ponthieu, France", lat: 50.25, lon: 1.89, uncertainty: "Exact deployments and strengths are contested; this board is a historical abstraction rather than a literal reconstruction." }
  player:
    faction: "England"
    commander: edwardIII
    generalRank: 5
    strength: "disputed; represented as an abstract field force"
    composition: { infantry: "55%", cavalry: "25%", ranged: "20%" }
    units: [{ card: englishLongbowElite, level: 2, role: "centre" }, { card: longbowmen, level: 2, role: "left wing" }, { card: dismountedMenAtArms, level: 2, role: "right wing" }]
  enemy:
    faction: "France"
    commander: medievalMarshal
    generalRank: 5
    strength: "disputed; represented as 3–8 coherent blocks"
    units: [{ card: genoeseCrossbowmen, level: 3, count: 2 }, { card: feudalKnights, level: 3, count: 3 }, { card: feudalKnights, level: 4 }]
  whatHappened: "The English fought from a prepared position; repeated French attacks failed in mud and disorder under arrows and counterattacks. The surviving sources do not establish every deployment detail or reliable total. This scenario therefore isolates the decisive local phase rather than compressing the entire historical army. The player takes the historical victor except where the summary explicitly frames an underdog defence."
  decisiveFactor: "Keep the high ground, protect the archers and let the enemy attack uphill."
  problem: "Hold the slope while the French attack in waves."
  terrain: "The map abstracts the decisive ground into a small tactical board and does not claim exact formation positions."
  mapSketch: |
    FFFFH...........
    FFFAA...........
    FAAAA.......E...
    HAAAW.....E.....
    HAAAW........E..
    HAAAW.......E...
    HAAAW.....E.....
    HAAAA.......E...
    VAAAA...........
    VHHHH...........
  # legend: . open  r rough  F forest  H hill (open high ground)  ~ river/sea  f ford  B bridge  M marsh  V village  W fieldworks  A player  E enemy
  conditions: { weather: rain, fogOfWar: false, reinforcements: [], special: ["a rain shower just before the attack; French attack late in the day"] }
  objective: { type: breakArmy, detail: "Keep the high ground, protect the archers and let the enemy attack uphill." }
  bonusStar: "Lose no unit (none routed or destroyed)."
  difficulty: 4
  briefing: "Edward III has drawn up his army on the slope above the Vallée des Clercs, men-at-arms on foot and archers on the wings. A rain shower has just passed, and the French are arriving late in the day, the Genoese crossbowmen first. Keep your line on the high ground and let each wave come to you."
  didYouKnow: "Ancient and medieval battle figures are frequently uncertain or propagandistic."
  sources: ["Jean Froissart, Chronicles.", "Clifford J. Rogers, War Cruel and Sharp (2000).", "Andrew Ayton and Philip Preston, The Battle of Crécy, 1346 (2005)."]
```

```yaml
battle:
  id: poitiers
  name: "Poitiers"
  date: "19 September 1356"
  orderInAge: 11
  node: main
  branchesFrom: null
  reward: null
  challengeType: hillsAndDefence
  location: { modernPlace: "near Nouaillé-Maupertuis, France", lat: 46.48, lon: 0.47, uncertainty: "Exact deployments and strengths are contested; this board is a historical abstraction rather than a literal reconstruction." }
  player:
    faction: "England"
    commander: blackPrince
    generalRank: 5
    strength: "disputed; represented as an abstract field force"
    composition: { infantry: "55%", cavalry: "25%", ranged: "20%" }
    units: [{ card: englishLongbowElite, level: 2, role: "centre" }, { card: longbowmen, level: 2, role: "left wing" }, { card: dismountedMenAtArms, level: 2, role: "right wing" }]
  enemy:
    faction: "France"
    commander: johnII
    generalRank: 5
    strength: "disputed; represented as 3–8 coherent blocks"
    units: [{ card: feudalKnights, level: 3, count: 2 }, { card: medievalCrossbowmen, level: 3 }, { card: dismountedMenAtArms, level: 3, count: 2 }, { card: dismountedMenAtArms, level: 4 }]
  whatHappened: "The Black Prince's smaller army held a strong position, beat back French assaults and captured King John II. The surviving sources do not establish every deployment detail or reliable total. This scenario therefore isolates the decisive local phase rather than compressing the entire historical army. The player takes the historical victor except where the summary explicitly frames an underdog defence."
  decisiveFactor: "Make each French assault cross the same narrow killing ground."
  problem: "Hold the hedge against three French divisions, then take the king."
  terrain: "The map abstracts the decisive ground into a small tactical board and does not claim exact formation positions."
  mapSketch: |
    FFFFH.......FFFF
    FFFAA........FFF
    HArAA.....E.....
    HAAAW.....rE....
    HAAAW.......E...
    HAAAAr........E.
    HAAAW.....E.E...
    HAAAW...........
    .MMMMMM.........
    ~~~~~~~~~~f~~~~~
  # legend: . open  r rough  F forest  H hill (open high ground)  ~ river/sea  f ford  B bridge  M marsh  V village  W fieldworks  A player  E enemy
  conditions: { weather: clear, fogOfWar: false, reinforcements: [], special: [] }
  objective: { type: breakArmy, detail: "Make each French assault cross the same narrow killing ground." }
  bonusStar: "Capture King John II."
  difficulty: 4
  briefing: "The Black Prince’s small army is trapped near Poitiers, behind a hedge and vineyards with the Miosson marshes at its back. The French come on in divisions, most of them on foot, King John II with the last. Hold the hedge, then counterattack and capture the king."
  didYouKnow: "Ancient and medieval battle figures are frequently uncertain or propagandistic."
  sources: ["Jean Froissart, Chronicles.", "David Green, The Black Prince (2007)."]
```

```yaml
battle:
  id: kulikovo
  name: "Kulikovo"
  date: "8 September 1380"
  orderInAge: 12
  node: optional
  branchesFrom: bannockburn
  reward: "troop: mongolHorseArchers"
  challengeType: holdUntilReinforcements
  location: { modernPlace: "Kulikovo Field, Russia", lat: 53.66, lon: 38.64, uncertainty: "Exact deployments and strengths are contested; this board is a historical abstraction rather than a literal reconstruction." }
  player:
    faction: "Moscow coalition"
    commander: ivanDonskoy
    generalRank: 6
    strength: "disputed; represented as an abstract field force"
    composition: { infantry: "55%", cavalry: "25%", ranged: "20%" }
    units: [{ card: medievalSpearmen, level: 3, role: "centre" }, { card: medievalArchers, level: 3, role: "left wing" }, { card: medievalLightCavalry, level: 3, role: "right wing" }]
  enemy:
    faction: "Mamai's coalition"
    commander: medievalCaptain
    generalRank: 5
    strength: "disputed; represented as 3–8 coherent blocks"
    units: [{ card: mongolHorseArchers, level: 3, count: 2 }, { card: medievalLightCavalry, level: 4, count: 2 }, { card: medievalLightCavalry, level: 3, count: 2 }]
  whatHappened: "Moscow's army endured a heavy central assault before a concealed reserve attacked the flank. The surviving sources do not establish every deployment detail or reliable total. This scenario therefore isolates the decisive local phase rather than compressing the entire historical army. The player takes the historical victor except where the summary explicitly frames an underdog defence."
  decisiveFactor: "Hold the centre until the hidden reserve can strike."
  problem: "Hold the Horde’s assault until the hidden reserve strikes its flank."
  terrain: "The map abstracts the decisive ground into a small tactical board and does not claim exact formation positions."
  mapSketch: |
    FFFFFF.rrrr.....
    FFFF...rr.......
    FFAA.......E....
    .AAA........E...
    .AAA......E.....
    .AAA......E..E..
    .AAA............
    .AAA.......E..rr
    rrrr.........rrr
    ~~~~~~~~~~~~~~~~
  # legend: . open  r rough  F forest  H hill (open high ground)  ~ river/sea  f ford  B bridge  M marsh  V village  W fieldworks  A player  E enemy
  conditions: { weather: fog, fogOfWar: false, reinforcements: [{ side: player, turn: 5, troops: "feudalKnights L3 and medievalLightCavalry L3 from the oak wood (north edge)" }], special: ["morning fog (Russian tales)"] }
  objective: { type: holdOut, detail: "Hold the centre until the hidden reserve can strike." }
  bonusStar: "Win by turn 11."
  difficulty: 5
  briefing: "Dmitry of Moscow has crossed the Don to meet Mamai’s army on the Kulikovo field, and the morning fog is lifting. A reserve regiment waits hidden in the oak wood to the north. Hold your line against the Horde until the reserve rides out, then turn on their flank."
  didYouKnow: "Ancient and medieval battle figures are frequently uncertain or propagandistic."
  sources: ["The Tale of the Battle with Mamai.", "Janet Martin, Medieval Russia 980–1584 (2007)."]
```

```yaml
battle:
  id: aljubarrota
  name: "Aljubarrota"
  date: "14 August 1385"
  orderInAge: 13
  node: optional
  branchesFrom: poitiers
  reward: "troop: longbowmen"
  challengeType: hillsAndDefence
  location: { modernPlace: "Aljubarrota, Portugal", lat: 39.63, lon: -8.83, uncertainty: "Exact deployments and strengths are contested; this board is a historical abstraction rather than a literal reconstruction." }
  player:
    faction: "Portugal"
    commander: joaoI
    generalRank: 6
    strength: "disputed; represented as an abstract field force"
    composition: { infantry: "55%", cavalry: "25%", ranged: "20%" }
    units: [{ card: medievalSpearmen, level: 3, role: "centre" }, { card: medievalArchers, level: 3, role: "left wing" }, { card: medievalLightCavalry, level: 3, role: "right wing" }]
  enemy:
    faction: "Castile"
    commander: medievalCaptain
    generalRank: 5
    strength: "disputed; represented as 3–8 coherent blocks"
    units: [{ card: feudalKnights, level: 3, count: 2 }, { card: dismountedMenAtArms, level: 3, count: 2 }, { card: medievalCrossbowmen, level: 3 }, { card: medievalLightCavalry, level: 3 }]
  whatHappened: "Portuguese and English allies defeated a larger Castilian army from prepared positions; the extent of fieldworks is debated. The surviving sources do not establish every deployment detail or reliable total. This scenario therefore isolates the decisive local phase rather than compressing the entire historical army. The player takes the historical victor except where the summary explicitly frames an underdog defence."
  decisiveFactor: "Hold the prepared front and counterattack only after the assault loses order."
  problem: "Hold a narrow plateau behind pits against a larger army."
  terrain: "The map abstracts the decisive ground into a small tactical board and does not claim exact formation positions."
  mapSketch: |
    rrrrrrrr........
    rrrrrrr.........
    HAAAAHHr....E...
    HAAAWHH.........
    HAAAWHH....E.E..
    HAAAWHH....E....
    HAAAWHH......E..
    HAAAAHHr....E...
    rrrrrrr.........
    rrrrrrrr........
  # legend: . open  r rough  F forest  H hill (open high ground)  ~ river/sea  f ford  B bridge  M marsh  V village  W fieldworks  A player  E enemy
  conditions: { weather: clear, fogOfWar: false, reinforcements: [], special: [] }
  objective: { type: breakArmy, detail: "Hold the prepared front and counterattack only after the assault loses order." }
  bonusStar: "Lose no unit (none routed or destroyed)."
  difficulty: 5
  briefing: "João I and Nuno Álvares Pereira have turned the Portuguese army round to face Castile on a narrow plateau between two streams. Pits and ditches cover the front, and a small English contingent stands with them. Make the Castilian and French attack come through the pits and the narrow front, then counterattack."
  didYouKnow: "Ancient and medieval battle figures are frequently uncertain or propagandistic."
  sources: ["Fernão Lopes, Chronicle of King João I.", "A. R. Disney, A History of Portugal and the Portuguese Empire (2009)."]
```

```yaml
battle:
  id: nicopolis
  name: "Nicopolis"
  date: "25 September 1396"
  orderInAge: 14
  node: optional
  branchesFrom: grunwald
  reward: "troop: dismountedMenAtArms"
  challengeType: cavalryAndPursuit
  location: { modernPlace: "Nikopol, Bulgaria", lat: 43.7, lon: 24.89, uncertainty: "Exact deployments and strengths are contested; this board is a historical abstraction rather than a literal reconstruction." }
  player:
    faction: "Ottoman Empire"
    commander: bayezidI
    generalRank: 6
    strength: "disputed; represented as an abstract field force"
    composition: { infantry: "55%", cavalry: "25%", ranged: "20%" }
    units: [{ card: medievalLightCavalry, level: 3, role: "centre" }, { card: mamlukCavalry, level: 3, role: "left wing" }, { card: medievalArchers, level: 3, role: "right wing" }]
  enemy:
    faction: "Crusader coalition"
    commander: medievalCaptain
    generalRank: 5
    strength: "disputed; represented as 3–8 coherent blocks"
    units: [{ card: medievalCrossbowmen, level: 3 }, { card: feudalKnights, level: 4, count: 4 }, { card: medievalSpearmen, level: 3 }]
  whatHappened: "An impetuous crusader vanguard outran its support and was defeated by Ottoman layers and a reserve. The surviving sources do not establish every deployment detail or reliable total. This scenario therefore isolates the decisive local phase rather than compressing the entire historical army. The player takes the historical victor except where the summary explicitly frames an underdog defence."
  decisiveFactor: "Absorb the first charge, then commit the reserve to the isolated vanguard."
  problem: "Break the knights’ charge on the stakes, then ride down the survivors."
  terrain: "The map abstracts the decisive ground into a small tactical board and does not claim exact formation positions."
  mapSketch: |
    ~~~~~~~~~~~~~~~~
    HAAAA...........
    HAAAA.rr....E...
    HAAAW.....E.....
    HAAAW......E....
    HAAAW.....E.....
    HAAAW.....E..E..
    HAAAA.rr........
    HAAAA...........
    HHHHH...........
  # legend: . open  r rough  F forest  H hill (open high ground)  ~ river/sea  f ford  B bridge  M marsh  V village  W fieldworks  A player  E enemy
  conditions: { weather: clear, fogOfWar: false, reinforcements: [], special: [] }
  objective: { type: breakArmy, detail: "Absorb the first charge, then commit the reserve to the isolated vanguard." }
  bonusStar: "Capture John of Nevers."
  difficulty: 5
  briefing: "Bayezid’s army waits on the slope above the Danube, foot behind a line of stakes and the horse beyond the crest. The French knights of the crusade insist on charging first, ahead of their Hungarian allies. Let the charge break on the stakes and the slope, then send your horse against the tired knights."
  didYouKnow: "Ancient and medieval battle figures are frequently uncertain or propagandistic."
  sources: ["Laonikos Chalkokondyles, Histories.", "Aziz S. Atiya, The Crusade of Nicopolis (1934).", "Caroline Finkel, Osman's Dream (2005)."]
```

```yaml
battle:
  id: ankara
  name: "Ankara"
  date: "28 July 1402"
  orderInAge: 15
  node: optional
  branchesFrom: grunwald
  reward: "troop: mongolHorseArchers"
  challengeType: lineAndFlank
  location: { modernPlace: "Çubuk plain, Turkey", lat: 40.15, lon: 33.09, uncertainty: "Exact deployments and strengths are contested; this board is a historical abstraction rather than a literal reconstruction." }
  player:
    faction: "Timurid Empire"
    commander: timur
    generalRank: 6
    strength: "disputed; represented as an abstract field force"
    composition: { infantry: "55%", cavalry: "25%", ranged: "20%" }
    units: [{ card: mongolHorseArchers, level: 3, role: "centre" }, { card: mongolHorseArchers, level: 3, role: "left wing" }, { card: mamlukCavalry, level: 3, role: "right wing" }]
  enemy:
    faction: "Ottoman Empire"
    commander: bayezidI
    generalRank: 6
    strength: "disputed; represented as 3–8 coherent blocks"
    units: [{ card: medievalLightCavalry, level: 4, count: 2 }, { card: feudalKnights, level: 4 }, { card: medievalSpearmen, level: 4, count: 2 }, { card: medievalArchers, level: 5 }, { card: medievalArchers, level: 4 }]
  whatHappened: "Timur used a larger, more mobile army to envelop Bayezid's force; Bayezid was captured after defeat. The surviving sources do not establish every deployment detail or reliable total. This scenario therefore isolates the decisive local phase rather than compressing the entire historical army. The player takes the historical victor except where the summary explicitly frames an underdog defence."
  decisiveFactor: "Fix the centre, turn both wings and control the water sources."
  problem: "Hold the centre, turn both Ottoman wings and capture the sultan."
  terrain: "The map abstracts the decisive ground into a small tactical board and does not claim exact formation positions."
  mapSketch: |
    .rr.............
    ..~AAA.....E....
    ..~AAA..........
    ..fAAA.....E....
    ..~AAA....r.E...
    ..~AAA.......E..
    ..fAAA......E...
    ..~AAA.......E..
    ..~AAA.....E....
    .rr.............
  # legend: . open  r rough  F forest  H hill (open high ground)  ~ river/sea  f ford  B bridge  M marsh  V village  W fieldworks  A player  E enemy
  conditions: { weather: clear, fogOfWar: false, reinforcements: [], special: ["Ottoman blocks start at 85% strength: thirst after the march"] }
  objective: { type: breakArmy, detail: "Fix the centre, turn both wings and control the water sources." }
  bonusStar: "Capture Bayezid."
  difficulty: 5
  briefing: "Timur has camped on the Çubuk stream that Bayezid’s army needed, and the Ottomans have marched back to fight thirsty in the July heat. Bayezid holds the centre with his foot guard; Serbian knights and Tatar horse stand on the wings. Fix his centre, turn both wings and capture the sultan."
  didYouKnow: "Ancient and medieval battle figures are frequently uncertain or propagandistic."
  sources: ["Sharaf al-Din Ali Yazdi, Zafarnama.", "Beatrice Forbes Manz, The Rise and Rule of Tamerlane (1989)."]
```

```yaml
battle:
  id: grunwald
  name: "Grunwald"
  date: "15 July 1410"
  orderInAge: 16
  node: main
  branchesFrom: null
  reward: null
  challengeType: lineAndFlank
  location: { modernPlace: "Grunwald, Poland", lat: 53.48, lon: 20.09, uncertainty: "Exact deployments and strengths are contested; this board is a historical abstraction rather than a literal reconstruction." }
  player:
    faction: "Poland-Lithuania"
    commander: jogaila
    generalRank: 6
    strength: "disputed; represented as an abstract field force"
    composition: { infantry: "55%", cavalry: "25%", ranged: "20%" }
    units: [{ card: feudalKnights, level: 3, role: "centre" }, { card: medievalSpearmen, level: 3, role: "left wing" }, { card: medievalLightCavalry, level: 3, role: "right wing" }]
  enemy:
    faction: "Teutonic Order"
    commander: ulrichVonJungingen
    generalRank: 6
    strength: "disputed; represented as 3–8 coherent blocks"
    units: [{ card: teutonicKnights, level: 3, count: 2 }, { card: feudalKnights, level: 3 }, { card: medievalCrossbowmen, level: 3 }, { card: medievalSpearmen, level: 3 }, { card: teutonicKnights, level: 4 }]
  whatHappened: "The Polish-Lithuanian coalition defeated the Teutonic Order in a long battle of changing wings and reserves. The surviving sources do not establish every deployment detail or reliable total. This scenario therefore isolates the decisive local phase rather than compressing the entire historical army. The player takes the historical victor except where the summary explicitly frames an underdog defence."
  decisiveFactor: "Keep the coalition centre intact while recovering the threatened wing."
  problem: "Survive the Order’s charge on a wing, then envelop its centre."
  terrain: "The map abstracts the decisive ground into a small tactical board and does not claim exact formation positions."
  mapSketch: |
    FFFF.......HVVHH
    FFAAA......HHHHH
    FAAAA...r..EHHHH
    .AAAA......HEHHH
    .AAAA......EHHHH
    .AAAA......EHEHH
    .AAAA......HHHHH
    FAAAA...r..EHHHH
    FFAAA......HVHHH
    FFFF.......HVVHH
  # legend: . open  r rough  F forest  H hill (open high ground)  ~ river/sea  f ford  B bridge  M marsh  V village  W fieldworks  A player  E enemy
  conditions: { weather: clear, fogOfWar: false, reinforcements: [], special: [] }
  objective: { type: breakArmy, detail: "Keep the coalition centre intact while recovering the threatened wing." }
  bonusStar: "Bring down Grand Master Ulrich von Jungingen."
  difficulty: 5
  briefing: "The Polish–Lithuanian army comes out of the woods to face the Teutonic Order, drawn up on the rise between Grunwald and Stębark. The Order’s knights will charge one of your wings hard. Absorb the blow, keep your line, then turn on the Grand Master’s banner."
  didYouKnow: "Ancient and medieval battle figures are frequently uncertain or propagandistic."
  sources: ["Jan Długosz, Annals of Poland.", "Sven Ekdahl, Die Schlacht bei Tannenberg 1410 (1982).", "Stephen Turnbull, Tannenberg 1410 (2003)."]
```

```yaml
battle:
  id: agincourt
  name: "Agincourt"
  date: "25 October 1415"
  orderInAge: 17
  node: main
  branchesFrom: null
  reward: null
  challengeType: desperateDefence
  location: { modernPlace: "Azincourt, France", lat: 50.46, lon: 2.14, uncertainty: "Exact deployments and strengths are contested; this board is a historical abstraction rather than a literal reconstruction." }
  player:
    faction: "England"
    commander: henryV
    generalRank: 6
    strength: "disputed; represented as an abstract field force"
    composition: { infantry: "55%", cavalry: "25%", ranged: "20%" }
    units: [{ card: englishLongbowElite, level: 3, role: "centre" }, { card: longbowmen, level: 3, role: "left wing" }, { card: dismountedMenAtArms, level: 3, role: "right wing" }]
  enemy:
    faction: "France"
    commander: medievalMarshal
    generalRank: 7
    strength: "disputed; represented as 3–8 coherent blocks"
    units: [{ card: feudalKnights, level: 4, count: 2 }, { card: dismountedMenAtArms, level: 4, count: 3 }, { card: dismountedMenAtArms, level: 5 }, { card: medievalCrossbowmen, level: 3 }]
  whatHappened: "English troops defended a narrow muddy approach; French attacks became compressed and exhausted before the English countered. The surviving sources do not establish every deployment detail or reliable total. This scenario therefore isolates the decisive local phase rather than compressing the entire historical army. The player takes the historical victor except where the summary explicitly frames an underdog defence."
  decisiveFactor: "Use the narrow muddy front to prevent the larger enemy from deploying."
  problem: "Hold a narrow, muddy front against an army several times larger."
  terrain: "The map abstracts the decisive ground into a small tactical board and does not claim exact formation positions."
  mapSketch: |
    FFFFFFFFFF......
    .FFFFFFFF....E..
    AAAFFFF.........
    AAAWrrrrrrr.E.E.
    AAAArrrrrrr..E..
    AAAArrrrrrr.E...
    AAAWrrrrrrr...E.
    AAAFFFF.........
    .FFFFFFFF....E..
    FFFFFFFFFF......
  # legend: . open  r rough  F forest  H hill (open high ground)  ~ river/sea  f ford  B bridge  M marsh  V village  W fieldworks  A player  E enemy
  conditions: { weather: rain, fogOfWar: false, reinforcements: [], special: ["ground waterlogged by the night's rain (Curry): modelled as rain"] }
  objective: { type: holdOut, detail: "Use the narrow muddy front to prevent the larger enemy from deploying." }
  bonusStar: "Lose no unit (none routed or destroyed)."
  difficulty: 5
  briefing: "Henry V’s sick and hungry army stands between the woods of Agincourt and Tramecourt, the French host before it. It rained all night, and the ploughed field between the armies is deep mud. Plant your stakes, keep the front narrow, and let the French tire in the mud before you strike."
  didYouKnow: "Ancient and medieval battle figures are frequently uncertain or propagandistic."
  sources: ["Enguerrand de Monstrelet, Chronicles.", "Anne Curry, Agincourt: A New History (2005)."]
```



## Notes



- **Swaps:** None from the approved list. All 11 main and 6 optional battles of ROSTER.md are present, in date order (Grunwald 1410 before Agincourt 1415).

- **Review (build agent, 2026-11-28):** region corrected to cover every battle; Battle on the Ice now branches from Mohi (its nearest earlier main battle); enemy armies rebuilt from the ladder per battle (knights, Genoese and Teutonic elites where they fought) instead of one generic spearmen/archers/light-cavalry set; map sketches replaced by the built maps; Crécy and Agincourt weather set to rain (wet ground), Kulikovo to fog; non-ASCII and truncated pennants fixed; generals trimmed to 2 generic + 9 named playable (GAME_DESIGN 5.1) plus 5 enemy-only commanders (Kitbuqa, Edward II, John II, Ulrich von Jungingen, Bayezid I); six victors kept as briefing figures; Stirling Bridge, Wallace, Mohi and Subutai sources corrected (Barbour does not narrate Stirling Bridge); schiltron archetype set to pikemen; longbow bonus moved from ranged to range; two enemy-only elites added (Teutonic knights, Genoese crossbowmen).

- **Uncertain facts:** Exact strengths, casualties, battlefield micro-topography and several command details remain disputed.

- **Questions for the owner:** Should optional-node rewards be guaranteed on first completion, or enter the normal card pool after unlock?