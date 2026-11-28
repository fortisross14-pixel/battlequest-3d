# Unit card art: prompt

One illustration per troop card (25 so far: Ages 0–2). The game adds the frame, rarity colour, name, level and stats, so **the image has no text, no frame and no border**.

## Format

- 1024 × 1024 PNG, square. The game crops it to the card's top area (about 4:3), so keep the subject in the central 80%.
- One subject per image: the unit itself, a small group (2–4 figures) or one mounted figure / chariot / elephant, three-quarter view, facing right (where the enemy is on the battle map).
- Plain warm parchment background (#efe6cf), with a soft paper texture and no scenery beyond a hint of ground under the feet.
- Exported later as WebP at 512 and 256 px.

## Master prompt (paste first, then add one subject line)

> A troop card illustration for a historical strategy game. Painterly ink-and-wash style on warm ivory parchment, like a hand-coloured plate from an old military history atlas: confident black ink outlines, limited muted palette (ochre, umber, faded blue, faded red, bronze, steel grey), soft watercolour shading, subtle paper grain. Three-quarter view, figures facing right, full figures, grounded with a small ink-wash shadow. Historically accurate arms and armour for the period. Calm, heroic, readable silhouette at small size. Plain parchment background, no landscape, no text, no letters, no frame, no border, no watermark, no logo. Square composition, subject centred with generous margin.

## Subjects (one line each, after the master prompt)

### Age 0: Dawn of War (c. 1500–1200 BC)
1. **Bronze Age spearmen** (common): three Egyptian New Kingdom spearmen, linen kilts, large round-topped wooden shields, bronze-tipped spears, bare heads or simple padded caps.
2. **Bronze Age archers** (common): two Egyptian archers drawing composite bows, quivers on the back, linen kilts.
3. **Bronze Age chariots** (common): one light two-horse Egyptian chariot with a driver and an archer, spoked six-spoke wheels, horses mid-gallop.

### Age 1: Antiquity (c. 860–320 BC)
4. **Antiquity spearmen** (common): three generic Near Eastern spearmen, bronze helmets, wicker shields, thrusting spears.
5. **Antiquity archers** (common): two archers in tunics with simple bows and arrows.
6. **Antiquity skirmishers** (common): two light javelin men mid-throw, small round shields, no armour.
7. **Antiquity light cavalry** (common): one rider on a small horse with javelins, no saddle, tunic and cloak.
8. **Hoplite phalanx** (rare): three Greek hoplites shield to shield, bronze Corinthian helmets, round aspis shields, long spears levelled.
9. **Persian shield archers** (rare): Achaemenid archers behind a tall wicker shield wall (spara), one shooting, one holding the shield.
10. **Spartan hoplites** (rare): three Spartan hoplites, red cloaks, lambda on the bronze shields, crested helmets, disciplined stance.
11. **Macedonian phalanx** (rare): Macedonian phalangites with very long sarissa pikes levelled forward in a hedge, small shields, linothorax armour.
12. **Companion cavalry** (legendary): Alexander's Companion cavalry, one heavy rider in a Boeotian helmet and muscled cuirass, xyston lance, rearing horse, a hint of gold leaf.
13. **Theban Sacred Band** (epic): two elite Theban hoplites side by side, club symbol of Heracles on the shields, grim and resolute.
14. **Indian war elephants** (epic): one armoured Indian war elephant with a mahout and two spearmen in a howdah, tusks with metal tips.

### Age 2: Classical Empires (c. 300 BC–AD 200)
15. **Classical spearmen** (common): three spearmen of the Hellenistic period, oval thureos shields, spears.
16. **Classical archers** (common): two archers, Cretan style, small shields on the back.
17. **Classical skirmishers** (common): two slingers or javelin men, light tunics, mid-throw.
18. **Classical light cavalry** (common): one Numidian-style rider, no bridle, small round shield, javelins.
19. **Roman legionaries** (rare): three Roman legionaries, lorica segmentata or mail, curved scutum shields, one about to throw a pilum, gladius at the hip.
20. **Carthaginian cavalry** (rare): one Carthaginian or Iberian horseman, round shield, spear, cloak flying.
21. **Parthian horse archers** (rare): one Parthian horse archer turning in the saddle to shoot backwards (the Parthian shot).
22. **Roman auxiliaries** (rare): two Roman auxiliary archers, conical helmets, mail shirts, composite bows.
23. **Cataphracts** (epic): one fully armoured cataphract, rider and horse both in scale armour, long kontos lance.
24. **Classical war elephants** (epic): one African forest elephant with a small tower and crew, Carthaginian style.
25. **Legio X Equestris** (legendary): Caesar's Tenth Legion, two veteran legionaries with an aquila standard bearer, red shields with bull emblem, a hint of gold leaf.

## Rarity treatment

Paint all rarities the same way. The game adds the colour frame (common bronze, rare silver, epic purple, legendary gold). Legendary subjects may have a touch of gold leaf in the art itself.

## Generals (later)

The same master prompt, with "A portrait bust of …, three-quarter view, facing right" as the subject line, one per general in `src/content/generals.ts`.
