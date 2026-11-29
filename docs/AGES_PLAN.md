# BattleQuest 3D: plan to complete the ages

Ages 0–2 are playable (37 battles). Ages 3–9 are listed in `src/content/campaign/ages.ts` with their planned battles. Each age is one wave of the same steps; the rules and the 3D engine grow where an age needs something new.

## The steps for every age

1. **History brief** (`docs/history/age-NN-*.md`, from `TEMPLATE.md`): battles, generals and troops with sources. Ages 3 and 4 already have theirs; Ages 5–9 need one.
2. **Troops and generals** (`add-unit`): the age's card ladder (Commons, Rares, Epics, a Legendary) and 10–15 generals.
3. **Battles** (`add-battle`): 10–12 main battles and 5–7 optional ones on the 16×10 grid, with a briefing, objective and ★★★ condition; conditions (time of day, weather, reinforcements) from the brief; a biome.
4. **Age map**: `src/content/maps/age-N.json/svg` (`scripts/maps/`).
5. **Art**: one 6×6 troop sheet and one generals sheet per age, from the prompt in `docs/art/unit-card-prompt.md`, then `python3 scripts/art/slice-cards.py`.
6. **3D**: new soldier models and any new terrain or rule the age needs (below).
7. **Balance**: `rt-armies.ts` for the new battles, then `rt-campaign.ts` for the whole campaign, and a hand play-test of the outliers.

## Age by age

| Age | Years | Battles (planned) | New in rules / 3D | Waves |
|---|---|---|---|---|
| 3. Early Middle Ages | 451–1176 | Catalaunian Plains, Taginae, Yarmouk, Tours, Lechfeld, Stamford Bridge, Hastings, Manzikert, Dorylaeum, Legnano | Shield walls (a dense formation for heavy foot), mounted archers' feigned flight; models: mailed knights, Norse axemen, horse archers; terrain: **marsh** and **villages** from the brief legend; a **winter** biome | 2 |
| 4. High and Late Middle Ages | 1187–1410 | Hattin, Arsuf, Bouvines, Mohi, Ain Jalut, Stirling Bridge, Bannockburn, Crécy, Poitiers, Agincourt, Grunwald | Longbows (long range, stakes), crossbows (already ArmorPiercing), dismounted knights, **fieldworks** (stakes, ditches); heat and thirst (Hattin) as a condition; models: plate knights, longbowmen | 2 |
| 5. Age of Exploration | 1476–1600 | Morat, Fornovo, Cerignola, Ravenna, Marignano, Pavia, Otumba, Mohács, Panipat, Nagashino, Sekigahara | First gunpowder: arquebusiers (archetype exists; Reload and RainPenalty work), early field artillery (Bounce to make real), pike and shot squares; models: arquebusiers, landsknechts, samurai; biomes: highland (Japan), jungle edge (Otumba) | 2 |
| 6. Pike and Shot | 1605–1683 | Kircholm, Klushino, White Mountain, Breitenfeld, Lützen, Nördlingen, Rocroi, Marston Moor, Naseby, Vienna | Tercios and brigades (mixed pike and shot units), caracole cavalry, battalion guns; winged hussars (Kircholm, Vienna) as a Legendary | 1–2 |
| 7. Linear Warfare | 1704–1781 | Blenheim, Poltava, Fontenoy, Plassey, Rossbach, Leuthen, Quebec, Saratoga, Guilford Courthouse, Cowpens | Line infantry (archetype exists: Formations already gives faster squares), platoon fire, oblique order; forest skirmish battles (Saratoga); models: tricorne line infantry, grenadiers | 1–2 |
| 8. Napoleonic Wars | 1800–1815 | Marengo, Austerlitz, Jena, Eylau, Friedland, Talavera, Wagram, Salamanca, Borodino, Leipzig, Waterloo | Corps-sized battles may need a bigger map (24×14); squares vs cavalry (exists), horse artillery, skirmish screens; snow (Eylau) and fog (Austerlitz) conditions already work | 2 |
| 9. Age of Rifles | 1854–1898 | Alma, Balaclava, Solferino, Bull Run, Antietam, Gettysburg, Königgrätz, Sedan, Little Bighorn, Isandlwana, Omdurman | Rifles (long range, accurate), breech-loaders, entrenchments, cover matters more; open order instead of close order; models: rifle infantry, Gatling and breech-loading guns | 2 |

About 12–14 waves in all, at the pace of this session's milestones.

## Engine work that several ages share

- **More terrain** (Age 3 on): marsh (slow, no charges), villages (cover, buildings in 3D), fieldworks (cover and an obstacle to charges).
- **Bigger maps** (Age 8): the 3D engine already scales; the 16×10 grid and the deployment rules need a wider option.
- **New tags made real**: Bounce (round shot ploughing through ranks), HelplessInMelee for guns, platoon fire.
- **A winter biome** (Eylau, Lechfeld) and a jungle-edge biome (Otumba, Plassey).
- **Per-age soldier models**, from the existing kit of parts (body, helmet, shield, weapon, horse).

## Suggested order

Age 3 next (its brief is ready), then Age 4 (brief ready), then gunpowder from Age 5 on, one age per wave pair, with a balance run at the end of each age.
