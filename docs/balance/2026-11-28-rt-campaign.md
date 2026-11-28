# BattleQuest 3D campaign balance (2026-11-28)

The first balance pass of the real-time game: Ages 0–2, 37 battles (24 main, 13 optional).

## Method

- `scripts/balance/rt-campaign.ts` plays every battle headless with the real rules, an AI stand-in for the player and 20 fixed seeds, for two armies:
  - **starter**: the battle's `testArmy`, what a player is likely to own by then;
  - **packs**: the same army after some packs (troops +2 levels, general +3 ranks).
- The stand-in plays a decent, not clever, game: it attacks (or holds in hold-out battles), focuses weak and engaged targets, flanks with cavalry, and goes for the enemy general when that is the ★★★ condition. It never pauses. A human with pause should do better than it.
- `scripts/balance/rt-tune.ts` sets each battle's real-time difficulty (`src/content/campaign/rtBalance.ts`) by bisection on fixed seeds: enemy power (×melee, impact, ranged and armor) between 0.55 and 2.2, then the break points if the battle is still too easy at the cap.
- **Targets (starter army, stand-in win rate):** Megiddo and Kadesh untouched (tutorials, meant to be almost impossible to lose); main battles of an age from 80% down to 40% in campaign order; optional battles 55%. ★★★ with the packs army: challenging but doable (about 25–60%).
- Noise: with 20 seeds a rate is ±10 points or so; the tuner used 12 seeds, so some battles sit 15–20 points off their target.

## Rule changes in this pass

- **General captured in the rout:** a general with enemy troops within 2.5 squares when its army breaks is captured (counts as fallen). Without it, "bring down the enemy general" (★★★ in 12 battles) was almost never possible: the battle ends the moment an army breaks, and the AI general stays behind its line.
- The stand-in hunts the enemy general when that is the ★★★ condition (moderately: going all-in lost battles).

## Results (after tuning)

| Battle | Age | Type | Starter: win | ★★ | ★★★ | Packs: win | ★★★ | Avg length |
|---|---|---|---|---|---|---|---|---|
| megiddo | 0 | main | 100% | 95% | 95% | 100% | 100% | 1:17 |
| kadesh | 0 | main | 100% | 100% | 100% | 100% | 100% | 1:14 |
| qarqar | 1 | main | 75% | 60% | 60% | 95% | 40% | 3:10 |
| marathon | 1 | main | 100% | 100% | 100% | 100% | 100% | 1:59 |
| thermopylae | 1 | main | 75% | 5% | 5% | 80% | 25% | 3:49 |
| plataea | 1 | main | 60% | 15% | 0% | 60% | 0% | 4:24 |
| leuctra | 1 | main | 95% | 80% | 80% | 100% | 100% | 3:56 |
| chaeronea | 1 | main | 65% | 65% | 65% | 90% | 85% | 2:25 |
| granicus | 1 | main | 95% | 95% | 50% | 100% | 65% | 4:00 |
| issus | 1 | main | 55% | 50% | 25% | 65% | 50% | 3:16 |
| gaugamela | 1 | main | 50% | 40% | 30% | 80% | 55% | 3:23 |
| hydaspes | 1 | main | 30% | 30% | 30% | 50% | 45% | 3:12 |
| delium | 1 | optional | 30% | 30% | 15% | 10% | 10% | 1:54 |
| mantinea418 | 1 | optional | 65% | 45% | 45% | 70% | 45% | 3:01 |
| cunaxa | 1 | optional | 85% | 75% | 65% | 85% | 75% | 3:34 |
| coronea | 1 | optional | 60% | 45% | 15% | 65% | 45% | 3:43 |
| mantinea362 | 1 | optional | 55% | 55% | 35% | 90% | 25% | 3:10 |
| persianGate | 1 | optional | 70% | 45% | 10% | 70% | 30% | 4:53 |
| jaxartes | 1 | optional | 80% | 65% | 10% | 90% | 10% | 4:56 |
| heraclea | 2 | main | 100% | 100% | 100% | 100% | 100% | 2:45 |
| trebia | 2 | main | 70% | 70% | 35% | 100% | 95% | 3:56 |
| lakeTrasimene | 2 | main | 80% | 55% | 55% | 90% | 60% | 2:58 |
| cannae | 2 | main | 90% | 90% | 30% | 100% | 10% | 3:27 |
| zama | 2 | main | 65% | 35% | 35% | 100% | 35% | 2:51 |
| cynoscephalae | 2 | main | 65% | 55% | 55% | 70% | 60% | 2:53 |
| pydna | 2 | main | 60% | 45% | 35% | 75% | 45% | 4:04 |
| carrhae | 2 | main | 55% | 45% | 20% | 70% | 15% | 4:50 |
| alesia | 2 | main | 45% | 20% | 0% | 50% | 15% | 3:41 |
| pharsalus | 2 | main | 45% | 25% | 25% | 65% | 45% | 4:16 |
| teutoburgForest | 2 | main | 75% | 70% | 70% | 85% | 85% | 1:44 |
| adrianople | 2 | main | 45% | 5% | 0% | 50% | 0% | 3:06 |
| bagradas | 2 | optional | 40% | 10% | 5% | 60% | 0% | 2:49 |
| metaurus | 2 | optional | 30% | 30% | 30% | 45% | 45% | 4:40 |
| bibracte | 2 | optional | 50% | 45% | 5% | 65% | 25% | 3:53 |
| munda | 2 | optional | 55% | 30% | 10% | 65% | 20% | 4:03 |
| edessa | 2 | optional | 85% | 75% | 10% | 60% | 20% | 3:10 |
| argentoratum | 2 | optional | 40% | 30% | 10% | 60% | 15% | 4:24 |

## Outliers (to check by hand)

- **Still easy for the stand-in at the power cap:** Marathon and Heraclea (100%), Leuctra and Granicus (95%). Their maps favour the attacker (a weak or waiting enemy). Raising power further reads as absurd; content changes (an extra enemy unit, a reinforcement) are the better fix if they feel easy in play.
- **★★★ rare even with packs:** Plataea and Adrianople (0%, the enemy general), Bagradas (0%), Delium, Jaxartes and Cannae (10%). The stand-in does not play for these conditions; a human aiming for them should do better.
- **Harder than the curve:** Delium (optional, 30%) and Metaurus (optional, 30%).
- **The tuning is sensitive to AI changes:** making the enemy form squares only against close cavalry moved some battles by 50 points. Re-run `npm run balance:tune` after any AI, rule or unit change.

## Next balance passes

- Play-test the outliers by hand and tune content, not power.
- Re-run both scripts after any rule, unit or AI change (about a minute for the whole campaign on 4 cores).
