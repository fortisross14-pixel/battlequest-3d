# Age 5: Age of Exploration (1476–1600)

This brief covers the age of pike and shot. In Europe the Swiss pike square met the French gendarme and then the Spanish arquebusier; in the Ottoman, Mughal and Japanese worlds, firearms behind wagons, carts and palisades decided battles of the same generation; in Mexico and Peru, small Spanish expeditions and their many Indigenous allies overthrew empires. The age is wide (Mexico to Japan), so its card ladder is built from generic early-gunpowder roles plus a few named elites where the sources name them.

Conventions follow `TEMPLATE.md`. Strength figures are the most accepted modern estimates; contemporary figures are often much larger and are noted in `uncertainty`. Dates are Gregorian for Japanese battles (the Japanese lunar date is given too where it matters) and Julian for European ones before 1582, as is conventional.

## 1. Age

```yaml
age:
  number: 5
  id: ageOfExploration
  name: Age of Exploration
  subtitle: Pike, shot and the meeting of worlds
  years: "1476–1600"
  region:                         # Mexico (Otumba, 98.8° W) to Japan (138° E); see the note on Cajamarca
    north: 55.0
    south: 10.0
    west: -105.0
    east: 145.0
  emblem: "A caravel under sail above two crossed pikes"
  intro: >
    Swiss pikes broke the Burgundian knights, then met French gendarmes and Spanish arquebusiers
    in the Italian Wars. From Mohács to Panipat and Nagashino, guns behind wagons, carts and
    palisades decided battles, while in the Americas small Spanish expeditions and their
    Indigenous allies brought down empires.
  ladder:
    common: [explorationPikemen, explorationArquebusiers, explorationLightCavalry, explorationMenAtArms, explorationFieldGuns]
    rare: [swissPikemen, landsknechts, gendarmes, sipahis]
    epic: [spanishArquebusiers, samurai]
    legendary: [janissaries]
    enemyOnly: [mexicaWarriors, eagleJaguarWarriors, hindustaniElephants]
    generals:
      common: [explorationCaptain]
      uncommon: [explorationColonel]
      rare: [gastonDeFoix, francisI, takedaShingen]
      epic: [babur, suleimanI, tokugawaIeyasu]
      legendary: [gonzaloCordoba, odaNobunaga]
      enemyOnly: [charlesTheBold, francescoGonzaga, nemours, ramonDeCardona, mexicaCihuacoatl, louisII, ibrahimLodi, takedaKatsuyori, ishidaMitsunari, ranaSanga, franciscoPizarro, imagawaYoshimoto, uesugiKenshin, sebastianI]
  newMechanics:
    - name: Defection
      needed_for: [sekigahara]
      description: >
        Kobayakawa Hideaki's 15,000 men on Mount Matsuo were deployed with the Western army and
        turned on it at about midday. Without a defection rule, the content represents this as a
        player reinforcement arriving from the south edge. A real mechanic would start some
        enemy units as neutral and switch them to the player's side at a set time (or if the
        player is winning).
    - name: Chained guns and wagons
      needed_for: [mohacs, panipat, khanwa]
      description: >
        Ottoman and Mughal guns were chained or roped together between carts with gaps for
        cavalry sorties. Fieldworks squares (`W`) stand in for them; a later rule could make a
        wagon line impassable to cavalry except through its gaps.
    - name: Volley fire by ranks
      needed_for: [nagashino]
      description: >
        The idea that Nobunaga's gunners fired in three rotating ranks is disputed (see
        Nagashino). The game's Reload tag already models the gap between volleys; no new rule is
        needed unless a "volley" action is added for arquebusiers.
  sensitivities: >
    Otumba and Cajamarca belong to the Spanish conquest of the Americas, which brought war,
    enslavement and epidemic disease to Indigenous peoples. The conquest was carried out mostly
    by Indigenous allies (Tlaxcalans above all), not by Spaniards alone; briefings must say so
    and must not present the Mexica or the Inca as savage or the Spaniards as heroes. Cajamarca
    (1532) was an ambush and massacre of a largely unarmed royal retinue, not a field battle: the
    game must not ask the player to carry it out. The content therefore puts the player on the
    Inca side, as the royal escort trying to survive the ambush (see the battle's notes). No
    conquistador is a playable general card. Mughal-Rajput battles (Panipat, Khanwa) are live in
    modern Indian politics; avoid framing them as Hindu against Muslim (Afghans fought on both
    sides at Khanwa). Japanese battles are national legends; distinguish Edo-period storytelling
    from contemporary evidence.
```

Note on the map region: Cajamarca lies at 7.16° S, outside the age region (south 10° N). The region's southern edge needs to move to about −10° for Cajamarca's node; this is reported to the lead rather than changed here.

## 2. Troops

### Common (5)

```yaml
troop:
  id: explorationPikemen
  name: Pike and halberd infantry
  faction: European, Ottoman-era and Japanese armies (generic)
  archetype: pikemen
  rarity: common
  playable: true
  history: >
    After the Swiss victories of the 1470s every major European army raised pike blocks: French
    and Italian infantry, Spanish colunelas, Hungarian and Burgundian foot. In Japan the ashigaru
    carried long spears (nagae-yari) of 5–6 m in dense ranks for the same reason: to stop horses
    and push.
  distinctive: >
    The plain archetype: strong to the front, helpless when flanked. It also stands in for
    ashigaru spearmen in the Japanese battles.
  suggestedModifiers: {}
  suggestedTags: [AntiCavalryStrong, FrontOnly, FlankVulnerable]
  suggestedActions: []
  flavor: "A hedge of points, and men who will not open it."
  iconHint: "Three upright pikes"
```

```yaml
troop:
  id: explorationArquebusiers
  name: Arquebusiers
  faction: Everywhere (generic)
  archetype: arquebusiers
  rarity: common
  playable: true
  history: >
    The matchlock arquebus spread across Europe after about 1480, reached the Ottoman and
    Safavid worlds within a generation, and arrived in Japan with Portuguese traders in 1543,
    where it was copied as the tanegashima. It was slow to load and useless in heavy rain, but
    could pierce armour at short range and needed little training.
  distinctive: >
    Stands in for all shot troops of the age, including ashigaru gunners and the archers and
    crossbowmen who still fought beside them (the ladder has no Age 5 archer card).
  suggestedModifiers: {}
  suggestedTags: [ArmorPiercing, Reload, RainPenalty]
  suggestedActions: []
  flavor: "Slow match, damp powder, and one shot that pierces plate."
  iconHint: "Matchlock with a smoking cord"
```

```yaml
troop:
  id: explorationLightCavalry
  name: Light horse
  faction: Stradiots, jinetes, akıncı, hussars, Mughal and Afghan horse (generic)
  archetype: lightCavalry
  rarity: common
  playable: true
  history: >
    Every army of the age had fast horsemen for scouting, raiding and pursuit: Venice's Balkan
    stradiots, Spanish jinetes riding a la jineta, Hungarian hussars, Ottoman akıncı raiders and
    the horse archers of Central Asia and India. They rarely broke formed infantry but decided
    pursuits and plundered baggage (Fornovo).
  distinctive: "The plain archetype; it also stands in for horse archers."
  suggestedModifiers: { mp: +1 }
  suggestedTags: [Evade, LightTurn]
  suggestedActions: []
  flavor: "First to the baggage, last to the fight."
  iconHint: "Rider with a light lance and a round shield"
```

```yaml
troop:
  id: explorationMenAtArms
  name: Men-at-arms
  faction: European nobles, Rajput and Afghan horse, mounted samurai (generic)
  archetype: heavyCavalry
  rarity: common
  playable: true
  history: >
    Fully armoured lancers on barded horses were still the social and tactical elite of most
    armies. Hungarian, Burgundian, Italian and Portuguese men-at-arms, Rajput and Afghan
    heavy horse in India and mounted samurai in Japan filled the same role: a shock charge that
    infantry without pikes or guns could not stand.
  distinctive: "The plain archetype, the generic heavy cavalry card of the age."
  suggestedModifiers: {}
  suggestedTags: [Charge, Pursue, RoughTerrainBad]
  suggestedActions: []
  flavor: "Plate, lance and a horse worth a village."
  iconHint: "Couched lance and a plumed helm"
```

```yaml
troop:
  id: explorationFieldGuns
  name: Field guns
  faction: Everywhere (generic)
  archetype: fieldArtillery
  rarity: common
  playable: true
  history: >
    Light bronze guns on wheeled carriages, pioneered by the French in 1494 and the
    Burgundians before them, could now keep up with an army. At Ravenna (1512) a two-hour
    cannonade forced an entrenched army out of its lines; at Mohács and Panipat chained guns
    broke cavalry charges.
  distinctive: "The plain archetype: long range, slow, helpless if caught."
  suggestedModifiers: {}
  suggestedTags: [NoMoveAndShoot, HelplessInMelee, Bounce]
  suggestedActions: []
  flavor: "Iron balls that skip through the ranks."
  iconHint: "Cannon on a two-wheeled carriage"
```

### Rare (4)

```yaml
troop:
  id: swissPikemen
  name: Swiss pikemen
  faction: Swiss Confederacy (and as mercenaries for France)
  archetype: pikemen
  rarity: rare
  playable: true
  history: >
    The Confederates destroyed Charles the Bold's armies at Grandson, Morat and Nancy
    (1476–77) with deep pike and halberd columns that attacked at a run and gave no quarter.
    Hired by France, Milan and the Pope, they dominated Italian battlefields until Marignano
    (1515) and Bicocca (1522).
  distinctive: >
    Faster and steadier than other pike: Swiss columns marched quickly and attacked without
    waiting for artillery.
  suggestedModifiers: { morale: +1, mp: +1 }
  suggestedTags: [AntiCavalryStrong, FrontOnly, FlankVulnerable]
  suggestedActions: [fullCharge]
  flavor: "They attack at a run, and they do not take prisoners."
  iconHint: "Pike crossed with a halberd, white cross"
```

```yaml
troop:
  id: landsknechts
  name: Landsknechts
  faction: Holy Roman Empire (mercenaries for many princes)
  archetype: pikemen
  rarity: rare
  playable: true
  history: >
    German mercenary pikemen raised on the Swiss model from the 1480s, famous for slashed
    clothes and the two-handed swordsmen (Doppelsöldner) who fought in the front ranks. They
    fought for the Emperor at Pavia under Georg von Frundsberg and for France as the Black
    Band.
  distinctive: >
    Hits harder in the push than common pike (double-pay men with zweihänder and halberd) but
    wore less armour in the ranks behind.
  suggestedModifiers: { melee: +1, armor: -1 }
  suggestedTags: [AntiCavalryStrong, FrontOnly, FlankVulnerable]
  suggestedActions: [fortify]
  flavor: "Double pay for the men in the front rank."
  iconHint: "Two-handed sword over a slashed sleeve"
```

```yaml
troop:
  id: gendarmes
  name: Gendarmes
  faction: Kingdom of France
  archetype: heavyCavalry
  rarity: rare
  playable: true
  history: >
    The compagnies d'ordonnance created by Charles VII were Europe's first standing heavy
    cavalry, nobles in full plate on barded horses. They won Fornovo, Ravenna and the second
    day of Marignano, and were shot down by arquebusiers at Pavia.
  distinctive: "Heavier armour and a harder charge than common men-at-arms."
  suggestedModifiers: { impact: +1, armor: +1 }
  suggestedTags: [Charge, Pursue, RoughTerrainBad]
  suggestedActions: [fullCharge]
  flavor: "The flower of French chivalry, still in its prime."
  iconHint: "Lance with a fleur-de-lis pennon"
```

```yaml
troop:
  id: sipahis
  name: Sipahis
  faction: Ottoman Empire
  archetype: lightCavalry
  rarity: rare
  playable: true
  history: >
    Provincial cavalry holding timar land grants in return for service, the bulk of every
    Ottoman field army. Armed with bow, lance, mace and sword, they fought from the wings and
    drew enemy charges onto the janissaries and guns, as at Mohács.
  distinctive: "Better armed than raiders: they can fight hand to hand as well as shoot."
  suggestedModifiers: { melee: +1, armor: +1 }
  suggestedTags: [Evade, LightTurn]
  suggestedActions: [feignedRetreat]
  flavor: "Land for service, and a bow on every saddle."
  iconHint: "Composite bow and a crescent pennon"
```

### Epic (2)

```yaml
troop:
  id: spanishArquebusiers
  name: Spanish arquebusiers
  faction: Spain (Crown of Castile and Aragon)
  archetype: arquebusiers
  rarity: epic
  playable: true
  history: >
    Gonzalo Fernández de Córdoba's arquebusiers behind a ditch at Cerignola (1503) won the first
    European battle decided by small arms; the Marquis of Pescara's loose swarms of
    arquebusiers in the woods at Pavia (1525) shot down the French gendarmes. They were the core
    from which the tercios of 1534 grew.
  distinctive: "Better shots and steadier under charge than common arquebusiers."
  suggestedModifiers: { ranged: +1, morale: +1 }
  suggestedTags: [ArmorPiercing, Reload, RainPenalty]
  suggestedActions: [volley]
  flavor: "Behind a ditch, a thousand matches glow at once."
  iconHint: "Arquebus crossed with a forked rest, red saltire"
```

```yaml
troop:
  id: samurai
  name: Samurai
  faction: Japanese daimyō houses (Sengoku period)
  archetype: heavySwordsmen
  rarity: epic
  playable: true
  history: >
    The warrior retainers of the Sengoku daimyō, in lamellar armour, with spear, sword and bow,
    often on horseback but very often on foot by the late 16th century. They led the ashigaru,
    fought the decisive close-quarter actions at Kawanakajima and Sekigahara, and died in
    their hundreds charging the palisade at Nagashino.
  distinctive: >
    The heavy-swordsmen archetype with its single missile volley (bows before the clash);
    steadier and better in melee than any common infantry.
  suggestedModifiers: { melee: +1, morale: +1 }
  suggestedTags: [OneShot]
  suggestedActions: [lastStand]
  flavor: "Name, house, and a death worth remembering."
  iconHint: "Kabuto helmet with crescent crest"
```

### Legendary (1)

```yaml
troop:
  id: janissaries
  name: Janissaries
  faction: Ottoman Empire
  archetype: arquebusiers
  rarity: legendary
  playable: true
  history: >
    The sultan's salaried standing infantry, recruited through the devşirme levy of Christian
    boys and trained from youth. They adopted firearms in the 15th century, and behind the
    chained guns and wagons at Chaldiran (1514) and Mohács (1526) their volleys broke cavalry
    charges that would have scattered any other foot.
  distinctive: >
    Signature ability: firm against cavalry (extra tag AntiCavalry). They fought behind wagons,
    chained guns and trenches and did not break when horsemen reached the line.
  suggestedModifiers: { morale: +1, melee: +1 }
  suggestedTags: [ArmorPiercing, Reload, RainPenalty, AntiCavalry]
  suggestedActions: [volley, fortify]
  flavor: "The sultan's own: paid, drilled, and never far from the guns."
  iconHint: "White börk cap with a spoon badge"
```

### Enemy only (3)

```yaml
troop:
  id: mexicaWarriors
  name: Mexica warriors
  faction: Mexica (Aztec) Empire and its tributaries
  archetype: heavySwordsmen
  rarity: common
  playable: false
  history: >
    Mexica armies fought in units raised by city ward (calpolli), with cotton armour
    (ichcahuipilli), shields, the atlatl dart-thrower and the obsidian-edged macuahuitl. Their
    aim was often to capture enemies rather than kill them, which the Spaniards' steel and
    horses exploited.
  distinctive: >
    One volley of atlatl darts, then close combat; light armour against steel weapons and
    faster on foot than European infantry.
  suggestedModifiers: { armor: -1, mp: +1 }
  suggestedTags: [OneShot]
  suggestedActions: []
  flavor: "Dart, shield and obsidian blade."
  iconHint: "Macuahuitl club edged with obsidian"
```

```yaml
troop:
  id: eagleJaguarWarriors
  name: Eagle and jaguar warriors
  faction: Mexica (Aztec) Empire
  archetype: heavySwordsmen
  rarity: rare
  playable: false
  history: >
    The cuauhtli (eagle) and ocelotl (jaguar) orders were warrior societies of men who had taken
    several captives, distinguished by their suits and insignia. They led attacks and guarded
    the commanders and their standards.
  distinctive: "Veterans: steadier and better in melee than the ward levies."
  suggestedModifiers: { melee: +1, morale: +1 }
  suggestedTags: [OneShot]
  suggestedActions: []
  flavor: "Captives taken, ranks earned."
  iconHint: "Eagle helmet in profile"
```

```yaml
troop:
  id: hindustaniElephants
  name: War elephants of Hindustan
  faction: Lodi Sultanate, Rajput kingdoms
  archetype: warElephants
  rarity: rare
  playable: false
  history: >
    The Delhi sultans and Rajput kings still fielded armoured war elephants in the hundreds.
    Babur says Ibrahim Lodi brought about 1,000 to Panipat; Mughal guns and arrows panicked
    them, and they trampled their own side.
  distinctive: "The plain elephant: frightens horses, dangerous to friend and foe when it panics."
  suggestedModifiers: {}
  suggestedTags: [ScaresHorses, Stampede]
  suggestedActions: [trample]
  flavor: "A tower of armour that hates the sound of guns."
  iconHint: "Elephant with a howdah and a forehead plate"
```

## 3. Generals

### Generic (2)

```yaml
general:
  id: explorationCaptain
  name: Captain of foot
  pennant: CAPTAIN
  lived: "not a named historical individual"
  faction: Any
  rarity: common
  playable: true
  bio: >
    A composite card for the captains who led companies and pike blocks across the age's
    armies. It is used where the historical commander is unknown or not essential.
  style: "Keeps the line steady and the companies in their places."
  suggestedTrait: { text: "Infantry +5% (up to +15%) morale", targets: infantry, stat: morale, strength: small }
  suggestedSkills:
    - { name: Rally, historicalBasis: "Captains re-forming broken companies on their colours", effect: "One routed unit in radius rallies to Disrupted.", existingEffect: rally }
  portraitHint: "Morion helmet and a partisan"
  sources: ["Bert S. Hall, Weapons and Warfare in Renaissance Europe (1997).", "Michael Mallett and Christine Shaw, The Italian Wars 1494–1559 (2012)."]
```

```yaml
general:
  id: explorationColonel
  name: Colonel
  pennant: COLONEL
  lived: "not a named historical individual"
  faction: Any
  rarity: uncommon
  playable: true
  bio: >
    A composite card for the colonels (Spanish coronel) who commanded several companies of pike
    and shot as one formation, the step between the medieval retinue and the tercio.
  style: "Combines pike and shot so each covers the other."
  suggestedTrait: { text: "Shooters +5% (up to +15%) ranged", targets: ranged, stat: ranged, strength: small }
  suggestedSkills:
    - { name: Hold Fast, historicalBasis: "Shot sheltering in the pike block when horse came on", effect: "One unit in radius takes 30% less damage until your next turn.", existingEffect: holdFast }
  portraitHint: "Plumed hat over a steel gorget"
  sources: ["Charles Oman, A History of the Art of War in the Sixteenth Century (1937).", "Bert S. Hall, Weapons and Warfare in Renaissance Europe (1997)."]
```

### Named, playable (8)

```yaml
general:
  id: gonzaloCordoba
  name: Gonzalo Fernández de Córdoba
  pennant: GRAN CAPIT
  lived: "1453–1515"
  faction: Spain
  rarity: legendary
  playable: true
  bio: >
    Castilian commander known as El Gran Capitán, who conquered the Kingdom of Naples for
    Ferdinand of Aragon. His victories at Cerignola and the Garigliano (1503) made Spanish
    infantry the most feared in Europe.
  style: >
    Chose defensive ground, dug in, and let arquebus fire and pikes break the enemy charge
    before counter-attacking; patient in campaign, decisive when the enemy erred.
  suggestedTrait: { text: "Shooters +10% (up to +20%) ranged", targets: ranged, stat: ranged, strength: medium }
  suggestedSkills:
    - name: Behind the Ditch
      historicalBasis: "Cerignola: the line held behind ditch and parapet until the French charge spent itself"
      effect: "Units in radius cannot drop below Disrupted for 2 turns."
      existingEffect: holdTheLine
  portraitHint: "Bearded, in black velvet cap and breastplate"
  sources: ["Charles Oman, A History of the Art of War in the Sixteenth Century (1937), book 1.", "Michael Mallett and Christine Shaw, The Italian Wars 1494–1559 (2012).", "Encyclopaedia Britannica, 'Gonzalo Fernández de Córdoba'."]
```

```yaml
general:
  id: odaNobunaga
  name: Oda Nobunaga
  pennant: NOBUNAGA
  lived: "1534–1582"
  faction: Oda clan (Owari)
  rarity: legendary
  playable: true
  bio: >
    Daimyō of Owari who rose from a minor house to master of central Japan, beginning the
    country's unification. He destroyed Imagawa Yoshimoto at Okehazama and, with Tokugawa
    Ieyasu, the Takeda army at Nagashino.
  style: >
    Bold surprise at Okehazama; at Nagashino, careful field engineering and massed
    arquebusiers. He armed ashigaru with guns in larger numbers than his rivals.
  suggestedTrait: { text: "Shooters +10% (up to +20%) ranged", targets: ranged, stat: ranged, strength: medium }
  suggestedSkills:
    - name: Fire by Turns
      historicalBasis: "Nagashino: gunners behind the palisade kept up fire on the Takeda charges (the three-rank system is disputed)"
      effect: "One unit in radius takes 30% less damage until your next turn."
      existingEffect: holdFast
    - name: Storm Attack
      historicalBasis: "Okehazama: the attack through the thunderstorm on Yoshimoto's resting headquarters"
      effect: "Flank and rear attacks deal extra damage for 2 turns."
      existingEffect: flankBoost
  quote: "None well attested for a battlefield; the Shinchō kōki reports his orders but not set phrases."
  portraitHint: "Thin moustache, court cap, from the Chōkōji portrait"
  sources: ["Ōta Gyūichi, The Chronicle of Lord Nobunaga (Shinchō kōki), trans. J. S. A. Elisonas and J. P. Lamers (2011).", "Jeroen Lamers, Japonius Tyrannus: The Japanese Warlord Oda Nobunaga Reconsidered (2000).", "Stephen Turnbull, Nagashino 1575 (2000)."]
```

```yaml
general:
  id: babur
  name: Babur
  pennant: BABUR
  lived: "1483–1530"
  faction: Mughal (Timurid)
  rarity: epic
  playable: true
  bio: >
    Timurid prince from Fergana who lost Samarkand, took Kabul and founded the Mughal empire by
    defeating Ibrahim Lodi at Panipat (1526) and Rana Sanga at Khanwa (1527). His memoir, the
    Baburnama, is the main source for both battles.
  style: >
    A small army behind a line of carts and guns "in the Ottoman manner", with flanking
    cavalry (tulughma) wheeling round the enemy wings and shooting into them.
  suggestedTrait: { text: "Flank and rear attacks +15% (up to +25%)", targets: all, stat: flank, strength: medium }
  suggestedSkills:
    - name: Tulughma
      historicalBasis: "Panipat and Khanwa: the flanking parties that wheeled round the enemy wings"
      effect: "Flank and rear attacks deal extra damage for 2 turns."
      existingEffect: flankBoost
  quote: "\"By the grace and mercy of God, this difficult affair was made easy to us, and this mighty army, in the space of half a day, was laid in the dust.\" (Baburnama on Panipat, Beveridge translation; wording varies by translation)"
  portraitHint: "Turban and short beard, Mughal miniature style"
  sources: ["Babur, The Baburnama, trans. W. M. Thackston (1996).", "Jos Gommans, Mughal Warfare (2002).", "Stephen F. Dale, The Garden of the Eight Paradises (2004)."]
```

```yaml
general:
  id: suleimanI
  name: Suleiman the Magnificent
  pennant: SULEIMAN
  lived: "1494–1566"
  faction: Ottoman Empire
  rarity: epic
  playable: true
  bio: >
    Ottoman sultan from 1520, conqueror of Belgrade, Rhodes and most of Hungary, who besieged
    Vienna in 1529. At Mohács (1526) his army destroyed the Hungarian royal army in under two
    hours.
  style: >
    Large, well-supplied armies; janissaries and chained guns at the centre, sipahis on the
    wings to absorb and envelop. Field command was largely in the hands of his grand vizier
    Ibrahim Pasha.
  suggestedTrait: { text: "Infantry +10% (up to +20%) morale", targets: infantry, stat: morale, strength: medium }
  suggestedSkills:
    - name: The Sultan's Guns
      historicalBasis: "Mohács: the Hungarian charge broke against the janissaries and chained guns before the sultan's position"
      effect: "Units in radius cannot drop below Disrupted for 2 turns."
      existingEffect: holdTheLine
  portraitHint: "Tall white turban, as in the Titian-school portraits"
  sources: ["Géza Perjés, The Fall of the Medieval Kingdom of Hungary: Mohács 1526 – Buda 1541 (1989).", "Gábor Ágoston, Guns for the Sultan (2005).", "Encyclopaedia Britannica, 'Suleyman the Magnificent'."]
```

```yaml
general:
  id: tokugawaIeyasu
  name: Tokugawa Ieyasu
  pennant: IEYASU
  lived: "1543–1616"
  faction: Tokugawa clan
  rarity: epic
  playable: true
  bio: >
    Nobunaga's ally at Nagashino and, after Hideyoshi's death, leader of the Eastern army that
    won Sekigahara (1600). He founded the Tokugawa shogunate, which ruled Japan until 1868.
  style: >
    Patient and political: much of Sekigahara was won before it was fought, by letters
    promising rewards to Western commanders who would defect or stand aside.
  suggestedTrait: { text: "Army +5% (up to +15%) morale", targets: all, stat: morale, strength: small }
  suggestedSkills:
    - name: The Signal Volley
      historicalBasis: "Sekigahara: Ieyasu had his guns fire on Kobayakawa's hill to force the waiting defector to act"
      effect: "Every non-routed unit in radius goes up one cohesion level."
      existingEffect: cohesionUp
  portraitHint: "Heavy-set, in court robes, from the Kunōzan portraits"
  sources: ["Conrad Totman, Tokugawa Ieyasu: Shogun (1983).", "Anthony J. Bryant, Sekigahara 1600 (1995).", "Encyclopaedia Britannica, 'Tokugawa Ieyasu'."]
```

```yaml
general:
  id: gastonDeFoix
  name: Gaston de Foix
  pennant: GASTON
  lived: "1489–1512"
  faction: Kingdom of France
  rarity: rare
  playable: true
  bio: >
    Duke of Nemours and nephew of Louis XII, who in a few months of 1512 relieved Bologna,
    stormed Brescia and won Ravenna, where he was killed at 22 charging retreating Spanish
    infantry.
  style: "Speed and aggression: forced marches, then a pitched battle on his terms."
  suggestedTrait: { text: "Cavalry +10% (up to +20%) impact", targets: cavalry, stat: impact, strength: medium }
  suggestedSkills:
    - name: Ride Again
      historicalBasis: "Ravenna: the gendarmes broke the Spanish horse and turned on the infantry"
      effect: "The general's unit and adjacent cavalry not in melee get their action back and some MP."
      existingEffect: chargeAgain
  portraitHint: "Young, beardless, in a feathered cap (from his tomb effigy by Bambaia)"
  sources: ["F. L. Taylor, The Art of War in Italy 1494–1529 (1921).", "Michael Mallett and Christine Shaw, The Italian Wars 1494–1559 (2012).", "Francesco Guicciardini, The History of Italy, trans. S. Alexander (1969), book 10."]
```

```yaml
general:
  id: francisI
  name: Francis I
  pennant: FRANCIS
  lived: "1494–1547"
  faction: Kingdom of France
  rarity: rare
  playable: true
  bio: >
    King of France from 1515, who won Marignano in his first year and was captured at Pavia ten
    years later. He fought in person at the head of his gendarmes in both battles.
  style: "Personal courage and the heavy cavalry charge; at Pavia the charge masked his own guns."
  suggestedTrait: { text: "Cavalry +10% (up to +20%) morale", targets: cavalry, stat: morale, strength: medium }
  suggestedSkills:
    - name: The King's Charge
      historicalBasis: "Marignano: repeated gendarme charges held the Swiss through the night"
      effect: "The general's unit and adjacent cavalry not in melee get their action back and some MP."
      existingEffect: chargeAgain
  quote: "\"Tout est perdu fors l'honneur\" (\"All is lost save honour\"): a later condensation of his letter to his mother after Pavia, not his exact words."
  portraitHint: "Long nose and beard, from Jean Clouet's portrait"
  sources: ["R. J. Knecht, Renaissance Warrior and Patron: The Reign of Francis I (1994).", "Angus Konstam, Pavia 1525 (1996).", "Encyclopaedia Britannica, 'Francis I (king of France)'."]
```

```yaml
general:
  id: takedaShingen
  name: Takeda Shingen
  pennant: SHINGEN
  lived: "1521–1573"
  faction: Takeda clan (Kai)
  rarity: rare
  playable: true
  bio: >
    Daimyō of Kai, one of the most feared commanders of the Sengoku period, who fought Uesugi
    Kenshin five times at Kawanakajima. He died in 1573 on campaign against Nobunaga and
    Ieyasu.
  style: >
    Strong cavalry and close coordination of detachments; at the fourth Kawanakajima his
    pincer plan (the "woodpecker") went wrong, and his main body had to hold until the
    detachment returned.
  suggestedTrait: { text: "Cavalry +5% (up to +15%) armour", targets: cavalry, stat: armor, strength: small }
  suggestedSkills:
    - name: Immovable as the Mountain
      historicalBasis: "His Sun Tzu banner (fūrinkazan) and the stand of the main body at Hachimanbara in 1561"
      effect: "One unit in radius takes 30% less damage until your next turn."
      existingEffect: holdFast
  portraitHint: "Heavy beard and a white-haired helmet crest, after the Kōyasan portrait"
  sources: ["Stephen Turnbull, Kawanakajima 1553–64 (2003).", "Stephen Turnbull, The Samurai: A Military History (1977).", "Encyclopaedia Britannica, 'Takeda Shingen'."]
```

### Enemy-only commanders (14)

These are short entries: enemy generals need a trait and one skill. All `playable: false`.

```yaml
general:
  id: charlesTheBold
  name: Charles the Bold
  pennant: CHARLES
  lived: "1433–1477"
  faction: Duchy of Burgundy
  rarity: epic
  playable: false
  bio: "Duke of Burgundy whose armies were destroyed by the Swiss at Grandson, Morat and Nancy, where he was killed in 1477. He had built a modern standing army with artillery and ordinances."
  style: "Elaborate written orders and fieldworks; at Morat he misjudged when the Swiss would attack."
  suggestedTrait: { text: "Shooters +5% (up to +15%) ranged", targets: ranged, stat: ranged, strength: small }
  suggestedSkills: [{ name: Rally, historicalBasis: "His attempts to re-form his army at Grandson", effect: "One routed unit rallies.", existingEffect: rally }]
  sources: ["Richard Vaughan, Charles the Bold (1973).", "Hans Delbrück, History of the Art of War, vol. 4 (trans. 1985)."]
```

```yaml
general:
  id: francescoGonzaga
  name: Francesco Gonzaga
  pennant: GONZAGA
  lived: "1466–1519"
  faction: Holy League (Venice), Marquis of Mantua
  rarity: rare
  playable: false
  bio: "Marquis of Mantua and captain-general of Venice, who commanded the League army at Fornovo. Venice celebrated the battle as a victory, though the French escaped."
  style: "A complex multi-column plan that the flooded Taro and plundering stradiots disrupted."
  suggestedTrait: { text: "Cavalry +5% (up to +15%) impact", targets: cavalry, stat: impact, strength: small }
  suggestedSkills: [{ name: Rally, historicalBasis: "Re-forming the Italian men-at-arms after the first clash", effect: "One routed unit rallies.", existingEffect: rally }]
  sources: ["Michael Mallett and Christine Shaw, The Italian Wars 1494–1559 (2012).", "Philippe de Commynes, Memoirs, book 8 (trans. M. C. E. Jones, 1972)."]
```

```yaml
general:
  id: nemours
  name: Louis d'Armagnac, Duke of Nemours
  pennant: NEMOURS
  lived: "1472–1503"
  faction: Kingdom of France
  rarity: rare
  playable: false
  bio: "French viceroy of Naples, killed by arquebus fire leading the gendarmes against the Spanish ditch at Cerignola. He attacked late in the day against the advice of some captains."
  style: "The direct heavy-cavalry attack that had won French battles for a generation."
  suggestedTrait: { text: "Cavalry +5% (up to +15%) impact", targets: cavalry, stat: impact, strength: small }
  suggestedSkills: [{ name: Rally, historicalBasis: "Generic", effect: "One routed unit rallies.", existingEffect: rally }]
  sources: ["Charles Oman, A History of the Art of War in the Sixteenth Century (1937).", "F. L. Taylor, The Art of War in Italy 1494–1529 (1921)."]
```

```yaml
general:
  id: ramonDeCardona
  name: Ramón de Cardona
  pennant: CARDONA
  lived: "c. 1467–1522"
  faction: Spain, Holy League
  rarity: rare
  playable: false
  bio: "Viceroy of Naples who commanded the Spanish-Papal army at Ravenna and left the field with the cavalry. He won at La Motta (1513) the next year."
  style: "Entrenched behind a ditch with Pedro Navarro's engineering; let the enemy come on."
  suggestedTrait: { text: "Infantry +5% (up to +15%) armour", targets: infantry, stat: armor, strength: small }
  suggestedSkills: [{ name: Hold Fast, historicalBasis: "The Spanish infantry lying flat under the French cannonade", effect: "One unit takes 30% less damage.", existingEffect: holdFast }]
  sources: ["F. L. Taylor, The Art of War in Italy 1494–1529 (1921).", "Michael Mallett and Christine Shaw, The Italian Wars 1494–1559 (2012)."]
```

```yaml
general:
  id: mexicaCihuacoatl
  name: Mexica cihuacoatl
  pennant: CIHUACOATL
  lived: "d. 1520"
  faction: Mexica (Aztec) Empire
  rarity: rare
  playable: false
  bio: "The commander at Otumba, who carried the army's standard on his back; later sources name him as the cihuacoatl (second office of the state) Matlatzincatzin. His death and the loss of the standard broke the army."
  style: "A massed attack to surround and destroy the retreating Spaniards and Tlaxcalans."
  suggestedTrait: { text: "Infantry +5% (up to +15%) morale", targets: infantry, stat: morale, strength: small }
  suggestedSkills: [{ name: Rally, historicalBasis: "The standard as rallying point", effect: "One routed unit rallies.", existingEffect: rally }]
  uncertainty: "The name and office come from later accounts; Cortés and Díaz describe him only as the captain-general with the standard."
  sources: ["Ross Hassig, Mexico and the Spanish Conquest (2nd ed. 2006).", "Bernal Díaz del Castillo, The Conquest of New Spain, trans. J. M. Cohen (1963)."]
```

```yaml
general:
  id: louisII
  name: Louis II of Hungary
  pennant: LOUIS
  lived: "1506–1526"
  faction: Kingdom of Hungary and Bohemia
  rarity: rare
  playable: false
  bio: "King of Hungary and Bohemia at twenty, who drowned in the flooded Csele stream fleeing Mohács. Field command lay with Archbishop Pál Tomori."
  style: "Tomori's plan: attack the Ottoman army as it came down from the escarpment, before it could deploy."
  suggestedTrait: { text: "Cavalry +5% (up to +15%) impact", targets: cavalry, stat: impact, strength: small }
  suggestedSkills: [{ name: Rally, historicalBasis: "Generic", effect: "One routed unit rallies.", existingEffect: rally }]
  sources: ["Géza Perjés, The Fall of the Medieval Kingdom of Hungary (1989).", "Pál Engel, The Realm of St Stephen: A History of Medieval Hungary (2001)."]
```

```yaml
general:
  id: ibrahimLodi
  name: Ibrahim Lodi
  pennant: IBRAHIM
  lived: "d. 1526"
  faction: Lodi Sultanate of Delhi
  rarity: rare
  playable: false
  bio: "Last Lodi sultan of Delhi, killed at Panipat. His quarrels with his Afghan nobles had led some of them to invite Babur in."
  style: "A massed frontal attack with cavalry and elephants."
  suggestedTrait: { text: "Cavalry +5% (up to +15%) morale", targets: cavalry, stat: morale, strength: small }
  suggestedSkills: [{ name: Rally, historicalBasis: "Generic", effect: "One routed unit rallies.", existingEffect: rally }]
  sources: ["Babur, The Baburnama, trans. W. M. Thackston (1996).", "Satish Chandra, Medieval India: From Sultanat to the Mughals, part 2 (2005)."]
```

```yaml
general:
  id: takedaKatsuyori
  name: Takeda Katsuyori
  pennant: KATSUYORI
  lived: "1546–1582"
  faction: Takeda clan
  rarity: rare
  playable: false
  bio: "Shingen's son and heir, who besieged Nagashino castle and attacked the Oda-Tokugawa palisade in 1575, losing many of his senior commanders. The Takeda house was destroyed in 1582."
  style: "Repeated attacks on a prepared position, against the advice of his father's veterans (in the Kōyō gunkan's account)."
  suggestedTrait: { text: "Cavalry +5% (up to +15%) impact", targets: cavalry, stat: impact, strength: small }
  suggestedSkills: [{ name: Rally, historicalBasis: "Generic", effect: "One routed unit rallies.", existingEffect: rally }]
  sources: ["Stephen Turnbull, Nagashino 1575 (2000).", "Ōta Gyūichi, The Chronicle of Lord Nobunaga, trans. Elisonas and Lamers (2011)."]
```

```yaml
general:
  id: ishidaMitsunari
  name: Ishida Mitsunari
  pennant: MITSUNARI
  lived: "1559/60–1600"
  faction: Western army (Toyotomi loyalists)
  rarity: rare
  playable: false
  bio: "Toyotomi administrator who organised the Western coalition against Ieyasu. Captured after Sekigahara and executed in Kyoto."
  style: "A strong position on the hills around the valley, undone by allies who would not fight or changed sides."
  suggestedTrait: { text: "Infantry +5% (up to +15%) armour", targets: infantry, stat: armor, strength: small }
  suggestedSkills: [{ name: Hold Fast, historicalBasis: "The defence of Sasaoyama", effect: "One unit takes 30% less damage.", existingEffect: holdFast }]
  sources: ["Anthony J. Bryant, Sekigahara 1600 (1995).", "Conrad Totman, Tokugawa Ieyasu: Shogun (1983)."]
```

```yaml
general:
  id: ranaSanga
  name: Rana Sanga
  pennant: SANGA
  lived: "1482–1528"
  faction: Mewar and the Rajput confederacy
  rarity: epic
  playable: false
  bio: "Rana of Mewar (Sangram Singh), leader of a coalition of Rajput rulers and Afghan allies against Babur at Khanwa. Wounded and carried from the field, he died the next year."
  style: "Massed cavalry attacks on both Mughal wings."
  suggestedTrait: { text: "Cavalry +10% (up to +20%) morale", targets: cavalry, stat: morale, strength: medium }
  suggestedSkills: [{ name: Rally, historicalBasis: "Generic", effect: "One routed unit rallies.", existingEffect: rally }]
  sources: ["Babur, The Baburnama, trans. W. M. Thackston (1996).", "Satish Chandra, Medieval India, part 2 (2005)."]
```

```yaml
general:
  id: franciscoPizarro
  name: Francisco Pizarro
  pennant: PIZARRO
  lived: "c. 1478–1541"
  faction: Spanish expedition to Peru
  rarity: rare
  playable: false
  bio: "Leader of the Spanish expedition that captured the Inca ruler Atahualpa at Cajamarca and later took Cusco. He was killed by rival Spaniards in Lima in 1541."
  style: "Ambush and seizure of the ruler, exploiting the Inca civil war."
  suggestedTrait: { text: "Cavalry +5% (up to +15%) impact", targets: cavalry, stat: impact, strength: small }
  suggestedSkills: [{ name: Rally, historicalBasis: "Generic", effect: "One routed unit rallies.", existingEffect: rally }]
  sources: ["John Hemming, The Conquest of the Incas (1970).", "Encyclopaedia Britannica, 'Francisco Pizarro'."]
```

```yaml
general:
  id: imagawaYoshimoto
  name: Imagawa Yoshimoto
  pennant: YOSHIMOTO
  lived: "1519–1560"
  faction: Imagawa clan (Suruga, Tōtōmi, Mikawa)
  rarity: rare
  playable: false
  bio: "One of the most powerful daimyō of eastern Japan, killed when Nobunaga's small force fell on his headquarters at Okehazama during a storm."
  style: "A large, slow advance through Owari, with the headquarters resting after early victories."
  suggestedTrait: { text: "Infantry +5% (up to +15%) morale", targets: infantry, stat: morale, strength: small }
  suggestedSkills: [{ name: Rally, historicalBasis: "Generic", effect: "One routed unit rallies.", existingEffect: rally }]
  sources: ["Ōta Gyūichi, The Chronicle of Lord Nobunaga, trans. Elisonas and Lamers (2011).", "Stephen Turnbull, The Samurai: A Military History (1977)."]
```

```yaml
general:
  id: uesugiKenshin
  name: Uesugi Kenshin
  pennant: KENSHIN
  lived: "1530–1578"
  faction: Uesugi clan (Echigo)
  rarity: epic
  playable: false
  bio: "Daimyō of Echigo and Shingen's great rival, who fought him five times at Kawanakajima. In 1561 he slipped off Saijōsan by night and fell on the Takeda main body in the morning fog."
  style: "Night march and surprise; the kuruma-gakari (rotating wheel) attack attributed to him is an Edo-period description."
  suggestedTrait: { text: "Army +5% (up to +15%) impact", targets: all, stat: impact, strength: small }
  suggestedSkills: [{ name: Bishamonten's Banner, historicalBasis: "The bi (毘) banner of his patron deity", effect: "Every non-routed unit in radius goes up one cohesion level.", existingEffect: cohesionUp }]
  sources: ["Stephen Turnbull, Kawanakajima 1553–64 (2003).", "Encyclopaedia Britannica, 'Uesugi Kenshin'."]
```

```yaml
general:
  id: sebastianI
  name: Sebastian of Portugal
  pennant: SEBASTIAN
  lived: "1554–1578"
  faction: Kingdom of Portugal
  rarity: rare
  playable: false
  bio: "King of Portugal who invaded Morocco in support of the deposed sultan al-Mutawakkil and died at Alcácer Quibir. His death without an heir led to the union of Portugal with Spain in 1580."
  style: "A crusading expedition, poorly supplied, that marched inland in summer heat."
  suggestedTrait: { text: "Cavalry +5% (up to +15%) impact", targets: cavalry, stat: impact, strength: small }
  suggestedSkills: [{ name: Rally, historicalBasis: "Generic", effect: "One routed unit rallies.", existingEffect: rally }]
  sources: ["E. W. Bovill, The Battle of Alcazar (1952).", "Weston F. Cook, The Hundred Years War for Morocco (1994)."]
```

## 4. Battles

Map legend for every sketch: `. open  , rough  F forest  ~ river  = ford  B bridge  M marsh  V village  W fieldworks  A player  E enemy` (hills in the elevation rows of the content).

### Main path (11)

```yaml
battle:
  id: morat
  name: Morat (Murten)
  date: "22 June 1476"
  orderInAge: 1
  node: main
  branchesFrom: null
  reward: null
  challengeType: ambushAndVision
  location:
    modernPlace: "Murten, canton of Fribourg, Switzerland"
    lat: 46.93
    lon: 7.12
    uncertainty: "The line of the Grünhag (the Burgundian hedge and palisade) is reconstructed, not surveyed."
  history:
    playerSide: { faction: Swiss Confederacy and allies (René of Lorraine), commander: "Hans von Hallwyl, Hans Waldmann and others (collective)", strength: "~25,000" }
    enemySide: { faction: Duchy of Burgundy, commander: charlesTheBold, strength: "~20,000 (only part manned the Grünhag)" }
  enemyArmy:
    general: { id: charlesTheBold, rank: 4 }
    units:
      - { card: explorationFieldGuns, level: 1 }
      - { card: explorationArquebusiers, level: 1 }     # handgunners and English archers
      - { card: explorationPikemen, level: 1 }
      - { card: explorationMenAtArms, level: 1, count: 2 }
  whatHappened: >
    Charles the Bold was besieging Morat and built a fortified hedge, the Grünhag, with guns to
    block the Swiss relief. He stood his army to arms in heavy rain on 21–22 June, then sent
    most of it back to camp. Around midday the Swiss came out of the woods, stormed the lightly
    held hedge despite gunfire, and their main column turned the Burgundian position. The
    Burgundian army, caught piecemeal and pinned against the lake, was destroyed with very heavy
    losses; Charles escaped.
  decisiveFactor: "The Swiss attacked when the Burgundian army had stood down and could not form."
  problem: "Storm the hedge before the Burgundian army returns from its camp."
  terrain: "Wooded heights in the west; the Grünhag across open ground; the lake and the town in the east."
  mapSketch: |
    FFFF............
    FFF.....W.......
    FFA.....W....V..
    FAA.....W....E..
    FAA.....WE..E...
    FFA.....W..E....
    FFF.....W.....~~
    FFFF..........~~
    FFF.........~~~~
    FF.........~~~~~
  conditions: { weather: overcast, fogOfWar: false, reinforcements: [], special: ["it had rained all morning; the attack came around midday", "enemy units start below strength (caught out of formation)"] }
  objective: { type: breakArmy, detail: "" }
  bonusStarIdea: "Win quickly, before the Burgundians can form a line"
  difficulty: 1
  briefing: >
    Charles the Bold has walled off the road to Morat with a hedge and guns, but after a morning
    standing in the rain most of his army has gone back to camp. Come out of the woods now.
    Storm the hedge while it is thinly held, then roll up the camps along the lake.
  didYouKnow: "Swiss chroniclers said the lake was red with Burgundian dead; the ossuary of the fallen stood beside the road until 1798."
  sources: ["Richard Vaughan, Charles the Bold (1973), ch. 11.", "Hans Delbrück, History of the Art of War, vol. 4 (trans. 1985).", "Encyclopaedia Britannica, 'Battle of Morat'."]
```

```yaml
battle:
  id: fornovo
  name: Fornovo
  date: "6 July 1495"
  orderInAge: 2
  node: main
  branchesFrom: null
  reward: null
  challengeType: riverCrossing
  location:
    modernPlace: "Fornovo di Taro, Emilia-Romagna, Italy"
    lat: 44.69
    lon: 10.10
    uncertainty: "Who won is still argued: the League held the field and the French baggage, the French escaped to Asti. Losses were far heavier on the League side."
  history:
    playerSide: { faction: Kingdom of France, commander: "Charles VIII", strength: "~10,000–11,000" }
    enemySide: { faction: Holy League (Venice, Milan), commander: francescoGonzaga, strength: "~20,000–25,000" }
  enemyArmy:
    general: { id: francescoGonzaga, rank: 4 }
    units:
      - { card: explorationMenAtArms, level: 1, count: 2 }
      - { card: explorationLightCavalry, level: 1, count: 2 }    # stradiots
      - { card: explorationPikemen, level: 1 }
  whatHappened: >
    Charles VIII, returning from Naples, had to march past the League army camped across the
    Taro. After a night of storms the river was in flood. Gonzaga's plan sent several columns
    across at once, but the fords slowed them, many reserves never crossed, and the stradiots
    left the fight to plunder the French baggage. The French gendarmes beat the Italian men-at-
    arms in a short, savage mêlée, and the French army continued its march.
  decisiveFactor: "The swollen river broke up the League attack into pieces the French could beat one at a time."
  problem: "Hold your bank and beat each enemy column as it comes out of the fords."
  terrain: "The Taro in flood across the middle of the field, with a few fords; open ground on both banks."
  conditions: { weather: overcast, fogOfWar: false, reinforcements: [], special: ["river swollen: only the fords are crossable"] }
  objective: { type: breakArmy, detail: "" }
  bonusStarIdea: "Win by turn 10, while the League is still crossing"
  difficulty: 1
  briefing: >
    The King of France must march home past a League army twice his size, waiting across the
    Taro. A night of storms has swollen the river, and the enemy can only come at you through the
    fords. Stand back from the bank and charge each column as it climbs out of the water.
  sources: ["Michael Mallett and Christine Shaw, The Italian Wars 1494–1559 (2012), ch. 2.", "Philippe de Commynes, Memoirs, book 8 (trans. M. C. E. Jones, 1972).", "F. L. Taylor, The Art of War in Italy 1494–1529 (1921)."]
```

```yaml
battle:
  id: cerignola
  name: Cerignola
  date: "28 April 1503"
  orderInAge: 3
  node: main
  branchesFrom: null
  reward: null
  challengeType: hillsAndDefence
  location:
    modernPlace: "Cerignola, Apulia, Italy"
    lat: 41.27
    lon: 15.90
    uncertainty: "Numbers vary; the Spanish ditch and parapet across the vineyard slope are well attested."
  history:
    playerSide: { faction: Spain, commander: gonzaloCordoba, strength: "~6,000–8,000 (incl. ~2,000 landsknechts)" }
    enemySide: { faction: Kingdom of France, commander: nemours, strength: "~9,000–10,000 (gendarmes, Swiss, Gascons)" }
  enemyArmy:
    general: { id: nemours, rank: 4 }
    units:
      - { card: gendarmes, level: 2, count: 2 }
      - { card: swissPikemen, level: 2, count: 2 }   # Swiss mercenaries in French service
      - { card: explorationArquebusiers, level: 1 }  # Gascon crossbowmen
  whatHappened: >
    Gonzalo reached the low ridge of Cerignola first and had his men deepen a ditch and raise a
    parapet in front of the vineyards, with arquebusiers along it and the landsknecht pike
    behind. Nemours attacked late in the day. The gendarmes could not cross the ditch under fire
    and Nemours was shot dead; the Swiss pike were stopped at the parapet. A Spanish powder
    wagon exploded, but the line held, and the counter-attack routed the French.
  decisiveFactor: "A field obstacle and arquebus fire stopped both gendarmes and pike."
  problem: "Hold the ditch with shot and pike until the French charge breaks, then counter-attack."
  terrain: "A gentle vineyard slope with a ditch and parapet along its foot; open plain below."
  conditions: { weather: clear, fogOfWar: false, reinforcements: [], special: ["late afternoon"] }
  objective: { type: breakArmy, detail: "" }
  bonusStarIdea: "Bring down Nemours, as the Spanish arquebusiers did"
  difficulty: 2
  briefing: >
    You hold the vineyard slope of Cerignola behind a fresh ditch and parapet. The Duke of
    Nemours is bringing up his gendarmes and Swiss pikes as the sun goes down. Line the ditch
    with your shot, keep your pikes close behind it, and let the French come to you.
  didYouKnow: "Cerignola is often called the first battle in Europe won by small arms."
  sources: ["Charles Oman, A History of the Art of War in the Sixteenth Century (1937), book 1.", "F. L. Taylor, The Art of War in Italy 1494–1529 (1921).", "Michael Mallett and Christine Shaw, The Italian Wars 1494–1559 (2012)."]
```

```yaml
battle:
  id: ravenna
  name: Ravenna
  date: "11 April 1512 (Easter Sunday)"
  orderInAge: 4
  node: main
  branchesFrom: null
  reward: null
  challengeType: attrition
  location:
    modernPlace: "south of Ravenna, Emilia-Romagna, Italy"
    lat: 44.38
    lon: 12.22
    uncertainty: "Losses are given as 10,000+ in total by contemporaries; modern estimates vary widely."
  history:
    playerSide: { faction: France and Ferrara, commander: gastonDeFoix, strength: "~23,000 (with Alfonso d'Este's guns)" }
    enemySide: { faction: Spain and the Papacy (Holy League), commander: ramonDeCardona, strength: "~16,000" }
  enemyArmy:
    general: { id: ramonDeCardona, rank: 5 }
    units:
      - { card: explorationArquebusiers, level: 2, count: 2 }
      - { card: explorationPikemen, level: 2 }
      - { card: explorationFieldGuns, level: 2 }
      - { card: explorationMenAtArms, level: 2 }
      - { card: explorationLightCavalry, level: 1 }
  whatHappened: >
    The League army lay in an entrenched line along the Ronco, designed by Pedro Navarro. Both
    sides opened the heaviest artillery duel yet seen in Europe; Alfonso d'Este moved guns round
    the French flank to enfilade the Spanish line. The Spanish cavalry, unable to bear the fire,
    charged out and was beaten by the gendarmes. The Spanish infantry held off the landsknechts
    in a long struggle and then marched away in order; Gaston de Foix was killed charging them.
  decisiveFactor: "Artillery forced the defenders out of their works and into the French cavalry."
  problem: "Bombard the entrenched line until its cavalry is forced out, and keep your general alive."
  terrain: "Flat ground; a ditch-and-bank line in the east; the Ronco river along the south."
  conditions: { weather: clear, fogOfWar: false, reinforcements: [], special: ["enemy holds fieldworks and comes out later"] }
  objective: { type: breakArmy, detail: "" }
  bonusStarIdea: "Win without losing your general: Gaston de Foix fell in the pursuit"
  difficulty: 2
  briefing: >
    The Spanish and Papal army waits behind Pedro Navarro's ditch on the Ronco. An assault on the
    works would be murder, so bring your guns forward and make them suffer. When their horse can
    bear it no longer and charges out, meet it with your own, and keep your general out of the
    final pursuit.
  sources: ["F. L. Taylor, The Art of War in Italy 1494–1529 (1921).", "Michael Mallett and Christine Shaw, The Italian Wars 1494–1559 (2012), ch. 5.", "Francesco Guicciardini, The History of Italy, book 10 (trans. S. Alexander, 1969)."]
```

```yaml
battle:
  id: marignano
  name: Marignano
  date: "13–14 September 1515"
  orderInAge: 5
  node: main
  branchesFrom: null
  reward: null
  challengeType: holdUntilReinforcements
  location:
    modernPlace: "Melegnano (Zivido), Lombardy, Italy"
    lat: 45.36
    lon: 9.32
    uncertainty: "The scenario is the second morning; the Venetian arrival time (mid-morning) and its weight in the Swiss withdrawal are debated."
  history:
    playerSide: { faction: Kingdom of France (with Venice), commander: francisI, strength: "~30,000 French; ~12,000 Venetians under Bartolomeo d'Alviano arriving" }
    enemySide: { faction: Swiss Confederates (for Milan), commander: "Swiss captains (collective)", strength: "~20,000–22,000" }
  enemyArmy:
    general: { id: explorationColonel, rank: 6 }
    units:
      - { card: swissPikemen, level: 3, count: 4 }
      - { card: explorationArquebusiers, level: 2 }
  whatHappened: >
    The Swiss marched out of Milan and attacked the French camp in the late afternoon of 13
    September. The fighting went on by moonlight until near midnight, the gendarmes charging
    again and again into the pike columns while the French guns fired from behind ditches.
    At dawn the Swiss renewed the attack; the French line bent, but the guns and the landsknechts
    held, and mid-morning Alviano's Venetian vanguard arrived on the Swiss flank. The Swiss
    withdrew in good order with very heavy losses.
  decisiveFactor: "Artillery and repeated cavalry charges wore down the pike until the Venetians arrived."
  problem: "Hold the camp against the Swiss columns until the Venetian army arrives from the south."
  terrain: "Flat Lombard fields cut by irrigation ditches; the French guns behind a ditch; the hamlet of Zivido."
  conditions: { weather: clear, fogOfWar: false, reinforcements: [{ side: player, turn: 5, troops: "Venetian men-at-arms and infantry from the south edge" }], special: ["second day, at dawn"] }
  objective: { type: breakArmy, detail: "" }
  bonusStarIdea: "Win by turn 10"
  difficulty: 3
  briefing: >
    The Swiss fought you until midnight and are coming again at dawn. Your guns sit behind the
    ditch, and Alviano's Venetians are marching to you from Lodi. Keep the pike columns off
    your guns with cavalry charges into their flanks, and hold until the Venetians come in
    from the south.
  didYouKnow: "Francis I was knighted on the field by the Chevalier Bayard after the battle."
  sources: ["R. J. Knecht, Renaissance Warrior and Patron: The Reign of Francis I (1994).", "Charles Oman, A History of the Art of War in the Sixteenth Century (1937).", "Michael Mallett and Christine Shaw, The Italian Wars 1494–1559 (2012)."]
```

```yaml
battle:
  id: otumba
  name: Otumba
  date: "7 July 1520 (some accounts give 8 or 10 July)"
  orderInAge: 6
  node: main
  branchesFrom: null
  reward: null
  challengeType: strikeTheCommander
  location:
    modernPlace: "plain of Otumba (Otompan), State of Mexico, Mexico"
    lat: 19.70
    lon: -98.75
    uncertainty: "Mexica numbers are given in the hundreds of thousands by the Spanish; modern historians reject such figures. The Mexica commander's name comes from later sources."
  history:
    playerSide: { faction: "Spanish expedition and Tlaxcalan allies", commander: "Hernán Cortés", strength: "a few hundred Spaniards (about 20 horses) and perhaps 1,000–2,000 Tlaxcalans, all worn out after the Noche Triste" }
    enemySide: { faction: Mexica Empire and allies, commander: mexicaCihuacoatl, strength: "many thousands (unknown)" }
  enemyArmy:
    general: { id: mexicaCihuacoatl, rank: 5 }
    units:
      - { card: mexicaWarriors, level: 2, count: 5 }
      - { card: eagleJaguarWarriors, level: 2 }
  whatHappened: >
    After the Noche Triste, when the Spaniards and their allies were driven out of Tenochtitlan
    with heavy losses, the survivors retreated round the lakes towards Tlaxcala. On the plain of
    Otumba a large Mexica army surrounded them. After hours of fighting Cortés saw the
    commander, carrying the army's standard, and charged him with a few horsemen; Juan de
    Salamanca killed him and took the standard, and the Mexica army withdrew. The survivors
    reached Tlaxcala, whose alliance made the later siege of Tenochtitlan possible.
  decisiveFactor: "The Mexica army's command and its standard were destroyed by a cavalry charge."
  problem: "Survive the encirclement long enough to reach and destroy the commander with the standard."
  terrain: "An open, dry upland plain; a few patches of rough ground."
  conditions: { weather: clear, fogOfWar: false, reinforcements: [], special: ["enemy surrounds the player's army"] }
  objective: { type: killGeneral, detail: "the army breaks when its commander falls" }
  bonusStarIdea: "Bring down the commander with the standard"
  difficulty: 3
  briefing: >
    You are what is left of the army that fled Tenochtitlan, Spaniards and Tlaxcalans together,
    exhausted and short of powder. A Mexica army has closed round you on the open plain of
    Otumba. Keep your foot together and send your horsemen through the press at the
    commander and his standard.
  notes: >
    Sensitivity: the briefing presents the Tlaxcalans as full partners, not auxiliaries, and does
    not cast the Mexica as villains. The ladder has no generic Mesoamerican card, so the Mexica
    army uses two enemy-only cards.
  sources: ["Ross Hassig, Mexico and the Spanish Conquest (2nd ed. 2006).", "Hernán Cortés, Letters from Mexico, trans. A. Pagden (1986), second letter.", "Bernal Díaz del Castillo, The Conquest of New Spain, trans. J. M. Cohen (1963)."]
```

```yaml
battle:
  id: pavia
  name: Pavia
  date: "24 February 1525"
  orderInAge: 7
  node: main
  branchesFrom: null
  reward: null
  challengeType: ambushAndVision
  location:
    modernPlace: "the park of Mirabello, north of Pavia, Lombardy, Italy"
    lat: 45.21
    lon: 9.16
    uncertainty: "The sequence in the fog and the woods is confused in every account; the gendarmes masking the French guns is widely reported but its weight is debated."
  history:
    playerSide: { faction: Holy Roman Empire and Spain, commander: "Charles de Lannoy and the Marquis of Pescara", strength: "~23,000" }
    enemySide: { faction: Kingdom of France, commander: francisI, strength: "~26,000 (part besieging Pavia)" }
  enemyArmy:
    general: { id: francisI, rank: 6 }
    units:
      - { card: gendarmes, level: 3, count: 2 }
      - { card: swissPikemen, level: 2 }
      - { card: landsknechts, level: 3 }     # the Black Band in French service
      - { card: explorationFieldGuns, level: 2 }
  whatHappened: >
    In the night the Imperial army broke through the wall of the walled hunting park of
    Mirabello, where the French were camped, and the battle began at dawn in mist among the
    woods. Francis I charged at the head of his gendarmes and routed the Imperial horse, but in
    doing so rode in front of his own guns. Pescara's arquebusiers, scattered among the trees,
    shot the gendarmes down; Frundsberg's landsknechts destroyed the Black Band, and the Swiss
    left the field. Francis was unhorsed and captured.
  decisiveFactor: "Arquebusiers in cover destroyed the French heavy cavalry once it had outrun its support."
  problem: "Draw the gendarmes into the woods, then shoot them down from cover."
  terrain: "A walled park with copses and open glades; the Vernavola stream crossing it north to south."
  conditions: { weather: fog, fogOfWar: true, reinforcements: [], special: ["dawn"] }
  objective: { type: killGeneral, detail: "capture Francis I" }
  bonusStarIdea: "Capture Francis I"
  difficulty: 4
  briefing: >
    Your army is inside the park of Mirabello at first light, with mist between the trees. The
    King of France will charge with his gendarmes, and he is brave enough to outrun his own
    guns. Put your shot in the copses where horse cannot reach them, let the charge come, and
    take the king.
  sources: ["Angus Konstam, Pavia 1525 (1996).", "Charles Oman, A History of the Art of War in the Sixteenth Century (1937).", "R. J. Knecht, Renaissance Warrior and Patron (1994)."]
```

```yaml
battle:
  id: mohacs
  name: Mohács
  date: "29 August 1526"
  orderInAge: 8
  node: main
  branchesFrom: null
  reward: null
  challengeType: cavalryAndPursuit
  location:
    modernPlace: "south of Mohács, Baranya, Hungary (memorial park at Sátorhely)"
    lat: 45.94
    lon: 18.65
    uncertainty: "Ottoman strength is put at 50,000–60,000 effectives (sources claim far more); the exact battlefield was located by excavation of mass graves."
  history:
    playerSide: { faction: Ottoman Empire, commander: suleimanI, strength: "~50,000–60,000" }
    enemySide: { faction: Kingdom of Hungary, commander: louisII, strength: "~25,000–30,000" }
  enemyArmy:
    general: { id: louisII, rank: 3 }
    units:
      - { card: explorationMenAtArms, level: 3, count: 2 }
      - { card: landsknechts, level: 2 }       # German and Bohemian mercenary foot
      - { card: explorationPikemen, level: 2 }
      - { card: explorationFieldGuns, level: 2 }
      - { card: explorationLightCavalry, level: 3 }   # hussars
  whatHappened: >
    The Hungarian army waited on the plain below the escarpment down which the Ottoman army had
    to come. Late in the afternoon, Tomori's heavy cavalry charged the Rumelian troops as they
    deployed and drove them back, then pressed on towards the sultan. The charge ran into the
    janissaries and the guns chained in front of them and was shot to pieces, while the
    Anatolian sipahis and other troops closed on the flanks. In about two hours the Hungarian
    army was destroyed; Louis II drowned in the flooded Csele stream as he fled.
  decisiveFactor: "Chained guns and janissaries broke the charge, and the sipahis enveloped the survivors."
  problem: "Let the Hungarian knights spend their charge on your guns, then send your horse round their flanks."
  terrain: "A plain below a low escarpment; marshes towards the Danube; the Csele stream in the south."
  conditions: { weather: clear, fogOfWar: false, reinforcements: [], special: ["late afternoon; rain followed the battle"] }
  objective: { type: breakArmy, detail: "" }
  bonusStarIdea: "Break the king's own guard"
  difficulty: 3
  briefing: >
    You are coming down from the heights to the plain of Mohács, and the Hungarian knights mean
    to catch you before you are formed. Put your guns and janissaries behind a line of chained
    carts and let the charge break on them. Then send your sipahis round both wings.
  notes: "Played from the Ottoman side (the historical victor), with the Hungarian disaster told plainly."
  sources: ["Géza Perjés, The Fall of the Medieval Kingdom of Hungary: Mohács 1526 – Buda 1541 (1989).", "Gábor Ágoston, Guns for the Sultan (2005).", "Pál Engel, The Realm of St Stephen (2001)."]
```

```yaml
battle:
  id: panipat
  name: First Panipat
  date: "21 April 1526"
  orderInAge: 9
  node: main
  branchesFrom: null
  reward: null
  challengeType: lineAndFlank
  location:
    modernPlace: "Panipat, Haryana, India"
    lat: 29.39
    lon: 76.97
    uncertainty: "Babur gives his own force as 12,000 and Ibrahim's as 100,000 with 1,000 elephants; modern historians accept the imbalance but not the figures."
  history:
    playerSide: { faction: Babur's Timurid army, commander: babur, strength: "~12,000–15,000, with some guns" }
    enemySide: { faction: Lodi Sultanate of Delhi, commander: ibrahimLodi, strength: "much larger; perhaps 30,000–40,000 effectives and many elephants" }
  enemyArmy:
    general: { id: ibrahimLodi, rank: 4 }
    units:
      - { card: hindustaniElephants, level: 3, count: 2 }
      - { card: explorationMenAtArms, level: 3, count: 2 }
      - { card: explorationLightCavalry, level: 3, count: 2 }
  whatHappened: >
    Babur anchored his right on the town of Panipat and his left on ditches and felled trees,
    and joined about 700 carts with rawhide ropes across his front, with gaps for cavalry and
    guns under Ustad Ali Quli and Mustafa. After a week of waiting Ibrahim attacked. His
    army bunched against the cart line under gunfire and arrows, while Babur's flanking
    parties (tulughma) swept round both wings and shot into the crowded mass. By midday the
    Lodi army was destroyed and Ibrahim lay dead on the field.
  decisiveFactor: "The cart line held the front while the flanking cavalry enveloped a crowded enemy."
  problem: "Hold the front with carts and guns while your horse wheels round both flanks."
  terrain: "Open, dry plain; the town on the north flank; ditches and trees on the south flank."
  conditions: { weather: clear, fogOfWar: false, reinforcements: [], special: [] }
  objective: { type: breakArmy, detail: "" }
  bonusStarIdea: "Bring down Ibrahim Lodi"
  difficulty: 4
  briefing: >
    The Sultan of Delhi has brought an army many times your size, with war elephants. Your carts
    are roped together across the plain, the town covers your right and ditches your left. Let
    the elephants and horse crowd against the carts under your guns, then send your cavalry
    round both wings.
  sources: ["Babur, The Baburnama, trans. W. M. Thackston (1996).", "Jos Gommans, Mughal Warfare (2002).", "Encyclopaedia Britannica, 'First Battle of Panipat'."]
```

```yaml
battle:
  id: nagashino
  name: Nagashino
  date: "28 June 1575 (Tenshō 3, 5th month, 21st day)"
  orderInAge: 10
  node: main
  branchesFrom: null
  reward: null
  challengeType: hillsAndDefence
  location:
    modernPlace: "Shitaragahara, Shinshiro, Aichi, Japan"
    lat: 34.92
    lon: 137.56
    uncertainty: "The number of guns (the Shinchō kōki says about 1,000 picked gunners; later sources 3,000) and the three-rank volley system are disputed (Fujimoto Masayuki and others)."
  history:
    playerSide: { faction: Oda and Tokugawa, commander: odaNobunaga, strength: "~38,000" }
    enemySide: { faction: Takeda, commander: takedaKatsuyori, strength: "~12,000–15,000" }
  enemyArmy:
    general: { id: takedaKatsuyori, rank: 5 }
    units:
      - { card: explorationMenAtArms, level: 4, count: 3 }   # Takeda horse
      - { card: samurai, level: 3, count: 2 }
      - { card: explorationPikemen, level: 3 }               # ashigaru spearmen
  whatHappened: >
    Takeda Katsuyori was besieging Nagashino castle when Nobunaga and Ieyasu marched to relieve
    it. They built a long palisade on the low ground of Shitaragahara behind the Rengo stream,
    with gaps for counter-attacks, and lined it with arquebusiers. The Takeda attacked in waves
    across the stream from early morning; the guns and the palisade broke one attack after
    another, and many Takeda senior commanders were killed. By early afternoon the Takeda army
    was in flight.
  decisiveFactor: "Massed gunfire from behind a palisade, which the attackers could not get through."
  problem: "Let the Takeda charge across the stream into the guns behind your palisade."
  terrain: "Low hills on the Oda side; a palisade with gaps; the Rengo stream with fords; rice paddies (rough) beyond."
  conditions: { weather: overcast, fogOfWar: false, reinforcements: [], special: ["rainy season: it had rained in the days before; the day of the battle the guns could fire"] }
  objective: { type: breakArmy, detail: "" }
  bonusStarIdea: "Lose no unit: let the palisade do the work"
  difficulty: 4
  briefing: >
    The Takeda horse are the most feared in Japan, and they are about to charge you. You have
    built a palisade behind the Rengo stream and filled it with arquebusiers. Keep your guns
    behind the stakes, keep your spears close, and do not go out to meet the charge.
  didYouKnow: "Kurosawa's film Kagemusha (1980) ends with a reconstruction of Nagashino."
  sources: ["Ōta Gyūichi, The Chronicle of Lord Nobunaga (Shinchō kōki), trans. Elisonas and Lamers (2011).", "Stephen Turnbull, Nagashino 1575 (2000).", "Jeroen Lamers, Japonius Tyrannus (2000)."]
```

```yaml
battle:
  id: sekigahara
  name: Sekigahara
  date: "21 October 1600 (Keichō 5, 9th month, 15th day)"
  orderInAge: 11
  node: main
  branchesFrom: null
  reward: null
  challengeType: holdUntilReinforcements
  location:
    modernPlace: "Sekigahara, Gifu, Japan"
    lat: 35.37
    lon: 136.46
    uncertainty: "Strengths are given as ~75,000–89,000 (East) and ~80,000–120,000 (West), but much of the West never fought. The 'signal volley' at Kobayakawa is told in Edo sources and doubted by some historians (Shiramine Jun)."
  history:
    playerSide: { faction: Eastern army, commander: tokugawaIeyasu, strength: "~75,000–89,000" }
    enemySide: { faction: Western army, commander: ishidaMitsunari, strength: "~80,000 deployed, of whom fewer than half fought" }
  enemyArmy:
    general: { id: ishidaMitsunari, rank: 6 }
    units:
      - { card: samurai, level: 4, count: 2 }
      - { card: explorationArquebusiers, level: 4 }
      - { card: explorationPikemen, level: 4 }
      - { card: explorationMenAtArms, level: 3 }
      - { card: explorationFieldGuns, level: 3 }
  whatHappened: >
    The Western army held the hills around the narrow valley of Sekigahara after a night of rain.
    The battle opened in thick morning fog, when Ii Naomasa's men struck Ukita Hideie's line, and
    for hours the fighting was even. Kobayakawa Hideaki, with about 15,000 men on Mount Matsuo,
    waited; around midday he attacked the Western army's flank instead of the Eastern. Other
    Western units followed him, Ōtani Yoshitsugu's force was destroyed and the Western army
    collapsed. Ishida fled and was captured days later.
  decisiveFactor: "A planned defection on the enemy flank, which Ieyasu had arranged in advance."
  problem: "Hold the valley in the fog until the waiting army on Mount Matsuo comes down on your side."
  terrain: "A narrow valley; wooded hills on three sides; Mount Matsuo in the south; Sasaoyama hill in the north-east."
  conditions: { weather: fog, fogOfWar: true, reinforcements: [{ side: player, turn: 4, troops: "Kobayakawa's defection: spearmen and gunners from the south edge" }], special: ["morning fog after night rain", "defection (as a reinforcement, see newMechanics)"] }
  objective: { type: breakArmy, detail: "" }
  bonusStarIdea: "Win by turn 10"
  difficulty: 5
  briefing: >
    The Western army holds the hills around the valley, and the fog is so thick you can hardly
    see their banners. On Mount Matsuo to the south, Kobayakawa Hideaki has promised to change
    sides, but he is waiting to see who is winning. Hold your ground in the valley and wait for
    him to come down on their flank.
  sources: ["Anthony J. Bryant, Sekigahara 1600 (1995).", "Conrad Totman, Tokugawa Ieyasu: Shogun (1983).", "Stephen Turnbull, The Samurai: A Military History (1977)."]
```

### Optional (6)

```yaml
battle:
  id: khanwa
  name: Khanwa
  date: "16 March 1527 (some sources 17 March)"
  orderInAge: 9.5
  node: optional
  branchesFrom: panipat
  reward: "general: babur"
  challengeType: attrition
  location:
    modernPlace: "Khanwa, near Fatehpur Sikri, Rajasthan, India"
    lat: 27.03
    lon: 77.53
    uncertainty: "Numbers on both sides are unreliable; Babur's account is the main source."
  history:
    playerSide: { faction: Mughal, commander: babur, strength: "perhaps 20,000+" }
    enemySide: { faction: Rajput confederacy and Afghan allies, commander: ranaSanga, strength: "much larger (unknown)" }
  enemyArmy:
    general: { id: ranaSanga, rank: 6 }
    units:
      - { card: explorationMenAtArms, level: 4, count: 3 }
      - { card: hindustaniElephants, level: 3 }
      - { card: explorationLightCavalry, level: 3, count: 2 }
  whatHappened: >
    Babur's army was shaken by an early defeat of its vanguard and by talk of Rajput valour;
    Babur renounced wine before his officers and swore them to fight. He repeated the
    Panipat formation of carts, guns and ditches. Rana Sanga's coalition attacked both Mughal
    wings for hours; the tulughma parties and a final general advance broke it, and the
    wounded Rana was carried from the field.
  decisiveFactor: "The fortified line endured repeated attacks until the enemy was worn out, then counter-attacked."
  problem: "Endure the Rajput cavalry attacks on your wings, then advance from the cart line."
  terrain: "A dry plain with low ridges; Babur's carts and ditches in front of his line."
  conditions: { weather: clear, fogOfWar: false, reinforcements: [], special: [] }
  objective: { type: breakArmy, detail: "" }
  bonusStarIdea: "Lose no unit"
  difficulty: 4
  briefing: >
    Rana Sanga has gathered the Rajput kings and their Afghan allies, and your own men are
    frightened. You have dug in behind carts and ditches as at Panipat. Hold the line while
    their horse wear themselves out against it, then lead your army out.
  notes: "Sensitivity: avoid casting the battle as a religious war; Afghan Muslim rulers fought on Sanga's side."
  sources: ["Babur, The Baburnama, trans. W. M. Thackston (1996).", "Satish Chandra, Medieval India, part 2 (2005).", "Jos Gommans, Mughal Warfare (2002)."]
```

```yaml
battle:
  id: cajamarca
  name: Cajamarca
  date: "16 November 1532"
  orderInAge: 6.5
  node: optional
  branchesFrom: otumba
  reward: null
  challengeType: desperateDefence
  location:
    modernPlace: "Cajamarca, Peru (the main square)"
    lat: -7.16
    lon: -78.51
    uncertainty: "Inca deaths are estimated at 2,000 to 7,000 or more; the retinue was largely unarmed. Outside the age map's region (see the note under the age block)."
  history:
    playerSide: { faction: "Inca: Atahualpa's escort (the scenario reverses the usual rule; see notes)", commander: "Atahualpa", strength: "several thousand, largely unarmed" }
    enemySide: { faction: Spanish expedition, commander: franciscoPizarro, strength: "168 Spaniards (62 horse), a few light guns" }
  enemyArmy:
    general: { id: franciscoPizarro, rank: 4 }
    units:
      - { card: explorationMenAtArms, level: 2, count: 2 }
      - { card: explorationArquebusiers, level: 2 }
      - { card: explorationFieldGuns, level: 1 }
      - { card: explorationPikemen, level: 2 }
  whatHappened: >
    Atahualpa, fresh from winning the Inca civil war, came into the walled square of Cajamarca
    on a litter with a large and mostly unarmed retinue to meet the Spaniards, who had hidden
    their horse and foot in the buildings around it. After the friar Vicente de Valverde's
    demand that he submit, Pizarro gave the signal: guns fired into the crowd, the horsemen
    charged out, and thousands were killed in the square and the fields beyond. Atahualpa was
    captured, held for a vast ransom and executed in 1533.
  decisiveFactor: "Surprise and the seizure of the ruler, in a state already divided by civil war."
  problem: "Keep the escort together and survive the ambush until the army outside the town can come."
  terrain: "A walled square ringed by long buildings, with narrow exits; fields beyond."
  conditions: { weather: clear, fogOfWar: false, reinforcements: [], special: ["late afternoon", "ambush"] }
  objective: { type: holdOut, detail: "survive to the turn limit" }
  bonusStarIdea: "Keep your general alive: Atahualpa was taken"
  difficulty: 3
  briefing: >
    The Inca ruler has entered the square of Cajamarca with his escort to meet the strangers,
    and their horsemen and guns are hidden in the buildings all around. The ambush is about
    to be sprung. Keep your escort together in the open square, protect your general, and hold
    out until the army camped outside the town can reach you.
  notes: >
    Sensitivity (ROSTER): this was a massacre, not a battle. The game never asks the player to
    carry it out: the player commands the Inca escort, imagined as ready to defend itself, and
    the briefing and loading text state what actually happened. Pizarro is an enemy-only card.
  sources: ["John Hemming, The Conquest of the Incas (1970), ch. 1–2.", "Francisco de Xerez, True Account of the Conquest of Peru (1534), trans. in C. R. Markham, Reports on the Discovery of Peru (Hakluyt Society, 1872).", "Encyclopaedia Britannica, 'Atahualpa'."]
```

```yaml
battle:
  id: ceresole
  name: Ceresole
  date: "14 April 1544 (some sources 11 April)"
  orderInAge: 7.5
  node: optional
  branchesFrom: pavia
  reward: "card: swissPikemen"
  challengeType: lineAndFlank
  location:
    modernPlace: "Ceresole d'Alba, Piedmont, Italy"
    lat: 44.80
    lon: 7.83
    uncertainty: "The date is given as 11 or 14 April; numbers ~12,000–13,000 French and ~12,500–18,000 Imperial."
  history:
    playerSide: { faction: Kingdom of France, commander: "François de Bourbon, Count of Enghien", strength: "~11,000–13,000" }
    enemySide: { faction: Holy Roman Empire and Spain, commander: "Alfonso d'Avalos, Marquis del Vasto", strength: "~12,500–18,000" }
  enemyArmy:
    general: { id: explorationColonel, rank: 6 }
    units:
      - { card: landsknechts, level: 3, count: 2 }
      - { card: spanishArquebusiers, level: 3 }
      - { card: explorationPikemen, level: 3 }
      - { card: explorationMenAtArms, level: 3 }
      - { card: explorationArquebusiers, level: 2 }
  whatHappened: >
    The armies faced each other across a hollow between two low ridges. After a long skirmish
    of arquebusiers, the pike blocks advanced; on the French centre, Gascon and Swiss pikes
    with a front rank of pistoleers and arquebusiers met the Imperial landsknechts at close range
    and destroyed them. On the French left the Italian infantry was beaten, but Enghien's
    gendarmes charged repeatedly and the Imperial centre collapsed.
  decisiveFactor: "The French centre's pike-and-shot crushed the landsknechts while the wings held."
  problem: "Win the pike fight in the centre while your cavalry keeps the wings."
  terrain: "Two low ridges with a hollow between; vineyards and farms."
  conditions: { weather: clear, fogOfWar: false, reinforcements: [], special: [] }
  objective: { type: breakArmy, detail: "" }
  bonusStarIdea: "Win by turn 10"
  difficulty: 3
  briefing: >
    The Imperial army has come over the ridge opposite, and only a shallow hollow lies between
    you. Your shot have skirmished all morning; now the pikes are moving. Meet their
    landsknechts head on with your best foot, and send your gendarmes at the flanks.
  didYouKnow: "Blaise de Monluc, who led French arquebusiers that day, left a vivid account in his Commentaires."
  sources: ["Charles Oman, A History of the Art of War in the Sixteenth Century (1937).", "Blaise de Monluc, The Habsburg-Valois Wars and the French Wars of Religion, ed. Ian Roy (1971).", "Bert S. Hall, Weapons and Warfare in Renaissance Europe (1997)."]
```

```yaml
battle:
  id: okehazama
  name: Okehazama
  date: "12 June 1560 (Eiroku 3, 5th month, 19th day)"
  orderInAge: 9.6
  node: optional
  branchesFrom: nagashino
  reward: "general: odaNobunaga"
  challengeType: strikeTheCommander
  location:
    modernPlace: "Toyoake / Midori-ku, Nagoya, Aichi, Japan"
    lat: 35.05
    lon: 136.98
    uncertainty: "Two sites claim the battlefield; whether the attack was a flank march or a frontal approach hidden by the storm is debated."
  history:
    playerSide: { faction: Oda, commander: odaNobunaga, strength: "~2,000–3,000" }
    enemySide: { faction: Imagawa, commander: imagawaYoshimoto, strength: "~25,000 in all; a few thousand at the headquarters" }
  enemyArmy:
    general: { id: imagawaYoshimoto, rank: 4 }
    units:
      - { card: samurai, level: 2 }
      - { card: explorationPikemen, level: 2, count: 2 }
      - { card: explorationArquebusiers, level: 2 }
      - { card: explorationMenAtArms, level: 2 }
  whatHappened: >
    Imagawa Yoshimoto invaded Owari with a large army and, after taking the Oda border forts,
    rested his headquarters in a narrow valley. Nobunaga gathered a small force and approached
    under cover of a sudden violent thunderstorm. When it cleared, the Oda attacked the
    headquarters, which had no time to form; Yoshimoto was killed. The victory made Nobunaga's
    name.
  decisiveFactor: "A storm hid the approach, and the attack fell on an unprepared headquarters."
  problem: "Use the storm to close on the enemy headquarters and kill Yoshimoto before his army forms."
  terrain: "A narrow wooded valley between low hills."
  conditions: { weather: rain, fogOfWar: true, reinforcements: [], special: ["thunderstorm (guns hampered)", "enemy caught resting"] }
  objective: { type: killGeneral, detail: "" }
  bonusStarIdea: "Bring down Imagawa Yoshimoto"
  difficulty: 3
  briefing: >
    Imagawa Yoshimoto's army is many times larger than yours, but his headquarters is resting in
    a narrow valley, celebrating. A storm has broken over the hills and their powder is wet.
    Come down through the trees and strike the headquarters before it can form.
  sources: ["Ōta Gyūichi, The Chronicle of Lord Nobunaga, trans. Elisonas and Lamers (2011), book 'before the first year'.", "Stephen Turnbull, The Samurai: A Military History (1977).", "Encyclopaedia Britannica, 'Battle of Okehazama'."]
```

```yaml
battle:
  id: kawanakajima
  name: Fourth Kawanakajima
  date: "18 October 1561 (Eiroku 4, 9th month, 10th day)"
  orderInAge: 9.7
  node: optional
  branchesFrom: nagashino
  reward: "general: takedaShingen"
  challengeType: holdUntilReinforcements
  location:
    modernPlace: "Hachimanbara, Nagano, Japan"
    lat: 36.60
    lon: 138.18
    uncertainty: "Most details (the woodpecker plan, Kenshin's personal attack on Shingen) come from the Edo-period Kōyō gunkan; the result is disputed (both sides claimed it)."
  history:
    playerSide: { faction: Takeda, commander: takedaShingen, strength: "~20,000 in all; ~8,000 in the main body" }
    enemySide: { faction: Uesugi, commander: uesugiKenshin, strength: "~13,000" }
  enemyArmy:
    general: { id: uesugiKenshin, rank: 6 }
    units:
      - { card: samurai, level: 3 }
      - { card: explorationMenAtArms, level: 3, count: 2 }
      - { card: explorationPikemen, level: 3 }
      - { card: explorationArquebusiers, level: 3 }
  whatHappened: >
    Shingen sent a large detachment by night to attack Kenshin's camp on Saijōsan and drive him
    down onto the Takeda main body at Hachimanbara. Kenshin guessed the plan, came down in the
    night and at dawn, as the fog lifted, struck the waiting main body. The Takeda lost several
    senior men, including Shingen's brother Nobushige, but held until the detachment returned
    and fell on the Uesugi rear; Kenshin withdrew across the river.
  decisiveFactor: "The main body held long enough for the detachment to return."
  problem: "Hold the plain in the fog until your detachment returns from the mountain."
  terrain: "A flat plain between the Sai and Chikuma rivers."
  conditions: { weather: fog, fogOfWar: true, reinforcements: [{ side: player, turn: 5, troops: "the Saijōsan detachment from the south edge" }], special: ["dawn"] }
  objective: { type: breakArmy, detail: "" }
  bonusStarIdea: "Keep your general alive"
  difficulty: 4
  briefing: >
    Your plan has failed: the Uesugi army slipped off the mountain in the night, and it is coming
    at you out of the fog. Your other half is still marching back from the empty camp. Hold
    your ground and protect your general until the detachment comes in from the south.
  sources: ["Stephen Turnbull, Kawanakajima 1553–64 (2003).", "Stephen Turnbull, The Samurai: A Military History (1977).", "Encyclopaedia Britannica, 'Battles of Kawanakajima'."]
```

```yaml
battle:
  id: alcacerQuibir
  name: Alcácer Quibir
  date: "4 August 1578"
  orderInAge: 10.5
  node: optional
  branchesFrom: mohacs
  reward: null
  challengeType: cavalryAndPursuit
  location:
    modernPlace: "near Ksar el-Kebir, Morocco (Wadi al-Makhazin)"
    lat: 35.00
    lon: -5.90
    uncertainty: "Portuguese numbers ~17,000–23,000; Saadian ~40,000–60,000 (many cavalry). Also called the Battle of the Three Kings."
  history:
    playerSide: { faction: Saadian Morocco, commander: "Abd al-Malik (died during the battle), then Ahmad al-Mansur", strength: "~40,000–60,000" }
    enemySide: { faction: Kingdom of Portugal and al-Mutawakkil, commander: sebastianI, strength: "~17,000–23,000 (incl. German, Italian and Spanish mercenaries)" }
  enemyArmy:
    general: { id: sebastianI, rank: 3 }
    units:
      - { card: explorationPikemen, level: 3 }
      - { card: landsknechts, level: 3 }
      - { card: explorationArquebusiers, level: 3 }
      - { card: explorationMenAtArms, level: 3 }
      - { card: explorationFieldGuns, level: 2 }
      - { card: explorationLightCavalry, level: 2 }
  whatHappened: >
    Sebastian marched inland in summer heat and met the Saadian army between the Loukkos and
    the Wadi al-Makhazin. The Portuguese formed a great square and at first pushed back the
    Moroccan centre. The far more numerous Moroccan cavalry then enveloped the square on both
    flanks and the rear, and it broke. Sebastian, al-Mutawakkil and the Saadian sultan Abd
    al-Malik (who died of illness during the battle) all died that day; Ahmad al-Mansur
    succeeded.
  decisiveFactor: "Cavalry envelopment of a slow infantry square trapped between rivers."
  problem: "Hold the Portuguese push in the centre and envelop their square with your horse."
  terrain: "Open, dry ground between two rivers; the Makhazin crossing in the south-east."
  conditions: { weather: clear, fogOfWar: false, reinforcements: [], special: ["summer heat"] }
  objective: { type: breakArmy, detail: "" }
  bonusStarIdea: "Bring down King Sebastian"
  difficulty: 4
  briefing: >
    The young King of Portugal has marched deep into Morocco with his knights and mercenaries,
    and they are formed in a great square between two rivers. Their foot are strong, but they are
    slow and tired from the heat. Let your centre give ground and close round their flanks with
    your horse.
  sources: ["E. W. Bovill, The Battle of Alcazar (1952).", "Weston F. Cook, The Hundred Years War for Morocco (1994).", "Encyclopaedia Britannica, 'Battle of Alcazarquivir'."]
```

## Sources (general works used throughout)

- Charles Oman, *A History of the Art of War in the Sixteenth Century* (1937).
- F. L. Taylor, *The Art of War in Italy 1494–1529* (1921).
- Michael Mallett and Christine Shaw, *The Italian Wars 1494–1559* (2012).
- Bert S. Hall, *Weapons and Warfare in Renaissance Europe* (1997).
- Gábor Ágoston, *Guns for the Sultan* (2005).
- Jos Gommans, *Mughal Warfare* (2002).
- Ross Hassig, *Mexico and the Spanish Conquest* (2nd ed. 2006).
- Stephen Turnbull, *The Samurai: A Military History* (1977) and the Osprey campaign volumes cited above.
- Encyclopaedia Britannica online entries as cited.
