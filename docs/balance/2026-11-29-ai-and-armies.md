# Enemy AI rewrite and real armies (2026-11-29)

The owner asked to make the enemy AI better so the hidden enemy boost (×0.55–×2.2 on melee, impact, ranged and armour, per battle) could go. It is gone: each battle's difficulty now comes from the AI and from the troops it actually fields, which show on the army screen's cards.

## How it was measured

- The player's side is always played by a frozen copy of the old AI (`scripts/balance/legacyAi.ts`): a fixed stand-in for a person, so a better enemy shows as a lower player win rate.
- `scripts/balance/rt-duel.ts` (`npm run balance:duel`): new AI against the old one, 8 seeds.
- `scripts/balance/rt-armies.ts` (`npm run balance:armies`): sizes each battle's army, 12 seeds, against the same targets as before (`rt-tune-targets.ts`: main battles of an age 80% → 40% for the starter army, optional battles 55%).

## What made the AI better

Each behaviour was tried on its own and kept only if it helped in the campaign battles.

| Behaviour | Kept | Effect (player win rate, no boosts) |
|---|---|---|
| The general's guard joins nearby fights two against one and pulls out when hurt | yes | 65% → 45% (the big one) |
| Idle troops, even holding ones, go to help a friend in melee, a wavering one first | yes | 67% → 65% |
| Cavalry choose targets by the real combat maths (damage dealt against damage taken) | yes | about −1 point |
| Troops under missile fire go for the shooter | yes | about −1 point |
| The line forms up and charges together | no | it waited and got charged |
| Missile troops back away from melee | no | lost more volleys than it saved |
| Cavalry pull back and charge again | no | neutral to worse |
| Foot troops go for flanks; archers pick the target they hurt most | no | neutral to worse |

## Results

- **Equal armies on open ground** (each battle's enemy army on both sides, sides swapped): the new AI won 382 and the old one 314 of 696 (55% / 45%).
- **Campaign battles with no boost**, average player win rate: 66% against the old AI, 43% against the new one.

<details><summary>Per battle (no boosts): player wins against the old and the new AI</summary>

| Battle | vs old AI | vs new AI |
|---|---|---|
| megiddo | 100% | 100% |
| kadesh | 100% | 100% |
| qarqar | 100% | 0% |
| marathon | 100% | 100% |
| thermopylae | 100% | 100% |
| plataea | 100% | 100% |
| leuctra | 100% | 100% |
| chaeronea | 88% | 0% |
| granicus | 100% | 100% |
| issus | 100% | 63% |
| gaugamela | 100% | 88% |
| hydaspes | 100% | 100% |
| delium | 100% | 100% |
| mantinea418 | 100% | 100% |
| cunaxa | 100% | 88% |
| coronea | 100% | 0% |
| mantinea362 | 100% | 100% |
| persianGate | 88% | 88% |
| jaxartes | 100% | 100% |
| heraclea | 100% | 100% |
| trebia | 0% | 0% |
| lakeTrasimene | 100% | 0% |
| cannae | 88% | 38% |
| zama | 100% | 25% |
| cynoscephalae | 100% | 63% |
| pydna | 0% | 0% |
| carrhae | 88% | 0% |
| alesia | 100% | 88% |
| pharsalus | 100% | 75% |
| teutoburgForest | 100% | 13% |
| adrianople | 13% | 13% |
| bagradas | 75% | 0% |
| metaurus | 88% | 50% |
| bibracte | 100% | 50% |
| munda | 75% | 0% |
| edessa | 0% | 0% |
| argentoratum | 100% | 25% |
| catalaunianPlains | 100% | 100% |
| taginae | 100% | 100% |
| yarmouk | 0% | 0% |
| tours | 0% | 0% |
| lechfeld | 100% | 13% |
| stamfordBridge | 88% | 25% |
| hastings | 0% | 0% |
| manzikert | 0% | 0% |
| dorylaeum | 63% | 100% |
| legnano | 100% | 100% |
| dara | 88% | 13% |
| alQadisiyyah | 100% | 13% |
| talas | 100% | 0% |
| roncevauxPass | 100% | 88% |
| clontarf | 100% | 25% |
| ascalon | 100% | 100% |
| hattin | 25% | 0% |
| arsuf | 63% | 0% |
| bouvines | 0% | 0% |
| mohi | 0% | 0% |
| ainJalut | 100% | 100% |
| stirlingBridge | 13% | 0% |
| bannockburn | 100% | 50% |
| crecy | 0% | 0% |
| poitiers | 0% | 0% |
| grunwald | 25% | 0% |
| agincourt | 0% | 0% |
| lasNavasTolosa | 0% | 0% |
| battleIce | 0% | 0% |
| kulikovo | 100% | 100% |
| aljubarrota | 0% | 0% |
| nicopolis | 0% | 0% |
| ankara | 100% | 100% |
| morat | 50% | 0% |
| fornovo | 88% | 50% |
| cerignola | 0% | 0% |
| ravenna | 0% | 0% |
| marignano | 100% | 75% |
| otumba | 0% | 0% |
| pavia | 0% | 0% |
| mohacs | 13% | 0% |
| panipat | 0% | 0% |
| nagashino | 25% | 38% |
| sekigahara | 100% | 88% |
| khanwa | 88% | 13% |
| cajamarca | 100% | 100% |
| ceresole | 25% | 0% |
| okehazama | 100% | 100% |
| kawanakajima | 100% | 100% |
| alcacerQuibir | 100% | 88% |

</details>

## Real armies

With the boost gone, each battle got extra copies of its own enemy troops, or left its last units at home, and every enemy unit can be raised a few levels (+5% each, shown as Lv on the cards). The tutorials (Megiddo, Kadesh) keep the armies the design gives them. Break points (`rtBalance.ts`) stay: they are battle rules, not strength boosts.

| Battle | Target | As written | Units | Levels | Result |
|---|---|---|---|---|---|
| qarqar | 80% | 0% | -1 | +3 | 83% |
| marathon | 76% | 100% | +1 | +0 | 75% |
| thermopylae | 71% | 100% | +0 | +0 | 100% |
| plataea | 67% | 100% | +0 | +0 | 100% |
| leuctra | 62% | 100% | +0 | +0 | 100% |
| chaeronea | 58% | 0% | -1 | +1 | 100% |
| granicus | 53% | 100% | +1 | +2 | 50% |
| issus | 49% | 67% | +0 | +0 | 67% |
| gaugamela | 44% | 92% | +1 | +1 | 25% |
| hydaspes | 40% | 100% | +1 | +1 | 25% |
| delium | 55% | 100% | +0 | +1 | 92% |
| mantinea418 | 55% | 100% | +0 | +0 | 100% |
| cunaxa | 55% | 92% | +2 | +2 | 67% |
| coronea | 55% | 0% | -1 | +1 | 100% |
| mantinea362 | 55% | 100% | +0 | +0 | 100% |
| persianGate | 55% | 83% | +0 | +0 | 83% |
| jaxartes | 55% | 100% | +1 | +2 | 50% |
| heraclea | 80% | 100% | +0 | +0 | 100% |
| trebia | 76% | 0% | -2 | +3 | 100% |
| lakeTrasimene | 73% | 0% | -1 | +1 | 100% |
| cannae | 69% | 33% | -1 | +1 | 100% |
| zama | 65% | 25% | +0 | +1 | 33% |
| cynoscephalae | 62% | 58% | +0 | +0 | 58% |
| pydna | 58% | 0% | -1 | +1 | 100% |
| carrhae | 55% | 0% | -1 | +1 | 100% |
| alesia | 51% | 83% | +0 | +0 | 83% |
| pharsalus | 47% | 75% | +0 | +2 | 67% |
| teutoburgForest | 44% | 8% | -1 | +1 | 17% |
| adrianople | 40% | 8% | +0 | +3 | 25% |
| bagradas | 55% | 8% | -1 | +1 | 67% |
| metaurus | 55% | 42% | +0 | +0 | 42% |
| bibracte | 55% | 58% | +0 | +0 | 58% |
| munda | 55% | 0% | -2 | +0 | 83% |
| edessa | 55% | 0% | -2 | +0 | 17% |
| argentoratum | 55% | 33% | -1 | +2 | 67% |
| catalaunianPlains | 80% | 100% | +1 | +2 | 75% |
| taginae | 76% | 100% | +0 | +0 | 100% |
| yarmouk | 71% | 0% | -3 | +3 | 100% |
| tours | 67% | 17% | -1 | +1 | 75% |
| lechfeld | 62% | 17% | -1 | +1 | 100% |
| stamfordBridge | 58% | 25% | +0 | +0 | 25% |
| hastings | 53% | 0% | -3 | +2 | 67% |
| manzikert | 49% | 0% | -3 | +0 | 25% |
| dorylaeum | 44% | 83% | +0 | +3 | 50% |
| legnano | 40% | 92% | +1 | +1 | 33% |
| dara | 55% | 8% | -2 | +3 | 67% |
| alQadisiyyah | 55% | 8% | -1 | +1 | 50% |
| talas | 55% | 0% | -1 | +0 | 50% |
| roncevauxPass | 55% | 92% | +0 | +3 | 83% |
| clontarf | 55% | 25% | +0 | +0 | 25% |
| ascalon | 55% | 100% | +0 | +0 | 100% |
| hattin | 80% | 0% | -2 | +3 | 100% |
| arsuf | 76% | 17% | -1 | +1 | 75% |
| bouvines | 72% | 0% | -3 | +3 | 100% |
| mohi | 68% | 0% | -3 | +3 | 100% |
| ainJalut | 64% | 100% | +3 | +0 | 50% |
| stirlingBridge | 60% | 0% | -1 | +1 | 67% |
| bannockburn | 56% | 58% | +0 | +0 | 58% |
| crecy | 52% | 0% | -2 | +2 | 67% |
| poitiers | 48% | 0% | -2 | +2 | 33% |
| grunwald | 44% | 0% | -1 | +0 | 17% |
| agincourt | 40% | 0% | -1 | +2 | 67% |
| lasNavasTolosa | 55% | 0% | -2 | +2 | 83% |
| battleIce | 55% | 0% | -1 | +0 | 42% |
| kulikovo | 55% | 100% | +2 | +2 | 58% |
| aljubarrota | 55% | 0% | -2 | +0 | 50% |
| nicopolis | 55% | 0% | -3 | +3 | 100% |
| ankara | 55% | 100% | +0 | +0 | 100% |
| morat | 80% | 0% | -1 | +0 | 83% |
| fornovo | 76% | 50% | -2 | +2 | 100% |
| cerignola | 72% | 0% | -2 | +2 | 100% |
| ravenna | 68% | 0% | -3 | +3 | 92% |
| marignano | 64% | 75% | +0 | +0 | 75% |
| otumba | 60% | 0% | -2 | +2 | 75% |
| pavia | 56% | 0% | -2 | +3 | 58% |
| mohacs | 52% | 0% | -2 | +0 | 67% |
| panipat | 48% | 0% | -3 | +3 | 33% |
| nagashino | 44% | 50% | +0 | +0 | 50% |
| sekigahara | 40% | 83% | +0 | +3 | 58% |
| khanwa | 55% | 17% | -2 | +2 | 50% |
| cajamarca | 55% | 100% | +1 | +2 | 17% |
| ceresole | 55% | 0% | -2 | +0 | 33% |
| okehazama | 55% | 100% | +1 | +2 | 58% |
| kawanakajima | 55% | 100% | +1 | +2 | 83% |
| alcacerQuibir | 55% | 67% | +0 | +3 | 58% |

## Limits

- One unit or one level often flips a battle from "always won" to "always lost" for the stand-in, so 20 battles end up more than 30 points from their target. A person plays with more variety than the stand-in; play-testing will tell which really feel off.
- The stand-in is the old AI, not a person: the numbers say the new enemy is clearly better than the old one, not exactly how it feels to play against.
