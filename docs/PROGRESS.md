# Progress

Milestone checklist. See section 12 of `GAME_DESIGN.md`.

## M0 — Scaffold ✔
- [x] Vite + TypeScript (strict) + PixiJS + Vitest + ESLint/Prettier, folder layout, npm scripts, CI, Pages deploy workflow

## M1 — Core simulation ✔
- [x] Seeded RNG, rules config, grid, map, movement, ZOC, combat, cohesion, rout, rally, victory, preview, undo
- [x] Unit tests for every rule + reproducible headless battle
- [x] `balance-sim` (`npm run balance -- duel|cost|scenario`), reports in `docs/balance/`

## M2 — Playable board ✔
- [x] Battle-map renderer, touch controls, animations, hot-seat sandbox, `scripts/visual-check.mjs`

## M3 — AI, campaign start and meta loop ✔ (first playable version)
- [x] Utility AI (aggressive / defensive / timed postures, uses general skills), one command at a time
- [x] Generals in battle: command radius by rank, passive traits, 6 skill effects, pennants, general loss
- [x] 19 era units (ages 0–2), 8 playable + 6 enemy generals
- [x] 6 campaign battles: Megiddo (tutorial), Kadesh, Qarqar, Marathon, Thermopylae, Leuctra — 2 v 2 growing to 5 v 5
- [x] Profile, save (localStorage), stars, coins, general XP and ranks, age unlocks
- [x] Shop: Recruit / Veteran / General packs (pity), daily offer
- [x] Screens: menu, campaign, briefing + army builder, deployment, battle vs AI with speed control, results, shop, army (troops, generals)

## Review 1 fixes (docs/reviews/2026-11-06-review-1.md)
- [x] WP1 — Army choice, troop cards and upgrades: profile v2 + migration, upgrade with cards and coins, reward cards, slot-based army builder, general picker, Army screen upgrades
- [x] WP2 — Enemy AI that fights as an army: one best action at a time, move + charge, posture triggers, support, path-aware approach; beats the M3 AI 65% (`balance-sim aivsai`)
- [x] WP4 — Rule bugs and movement feel: evade pull-back, turn-start facing, preview includes melee, ×0.5 flank strike-back, Concede, sidestep, default facing, evade 0.6, end-turn confirm
- [x] WP3 — Unit graphics and icons: role-shaped troop badges (owner-approved) on the board and every screen, wider blocks, softer hills, clear fords, denser rough, terrain legend, phone layout with side button columns, visual-check browser fallback
- [x] WP6 — Battle readability: objective chip, melee banner, combat log drawer, preview labels, end-of-battle summary with the turning point
- [x] WP5 — Balance and campaign difficulty: utility-AI cost tuning (7 of 12 within ±15%, spread −22% to +35%), Charge and HitAndRun tags, enemy levels and breakpoints (4 of 6 battles in band), stronger general traits, Alexander’s Companion Charge and his rank-5 second skill
- [x] WP7 — Code health: screens split per screen, tap state machine and tutorial guide in tested pure code, combat log module, isSpent in core, new tests

## Owner feedback after review 1
- [x] Compact cards with rarity pill, power and details on long-press or hover; "?" cards for locked troops and generals
- [x] Slot picker in the army builder
- [x] Generals as their own unit on the map; losing the general loses the battle; conservative AI generals
- [x] Missile range 3 (shoot over units), range shown on selection
- [x] Turning costs 1 MP; Turn button
- [x] Whole army joins once any unit is in melee (idle Megiddo unit)

## Campaign timeline (docs/prompts/04-campaign-timeline.md)
- [x] Phase A — ages data (10 ages, 2 playable), star-gated unlocks, age unlocks on all wins, newlyUnlocked, profile v3 migration, tests
- [x] Phase B — timeline and age map screens, build-time Natural Earth maps, screen stack, results return to the age map
- [x] Phase C — Age 0 tutorial battles (Megiddo, Kadesh): event-driven tutorial scripts, skip, builder tips, headless script tests
- [x] Phase D — Antiquity: 10 battles (6 new), elephants (ScaresHorses, Stampede) and scythed chariots, 9 new troops, 6 new generals, difficulty bands and star route

## Ages 0–2 from the history briefs (docs/prompts/06-build-ages-0-2.md)
- [x] Phase A — card ladders for Ages 0–2 (power tiers by rarity and age), general ladders, army limits, per-age shop tabs and packs, first-pack guarantees, General Pack price, age-unlock bonus, Legendary road, profile v4 migration, `balance-sim progression`
- [x] Phase B — Age 0 tutorial rework: exact highlights on every step, Megiddo almost unlosable, Kadesh easy but losable, guided army builder, headless and bad-play tests
- [ ] Phase C — Antiquity and Classical Empires: 22 main and 13 optional battles

## Next
- [ ] Human playtest of Megiddo (slightly easy) and Leuctra (slightly hard), and of cost outliers (elephants, heavy swordsmen, light cavalry, skirmishers, line infantry)
- [ ] Hannibal’s Ambush (pre-battle redeploy) and other unique general skills
- [ ] Human playtest of the twelve battles; retune with `balance-sim scenario` (stand-in results are close to all-or-nothing)
- [ ] Re-run `balance-sim cost` and retune unit costs; war elephants are +51% per point after ScaresHorses
- [ ] More generals' unique skills (Darius, Porus and Philip reuse existing effects)
- [ ] Age map: the Greek battles crowd together on phones; consider an inset or a zoomed Greece view
- [ ] Reinforcements, fog of war, weather; marsh, village, fieldworks, road terrain

## Bugs reported by the owner
- [ ] **A freed unit still counts as "in melee".** An archer whose enemy was pushed away (no longer adjacent) still shows "in melee" and can't shoot. Cause: `pruneEngagements` in `src/core/engine.ts` only runs at turn phases. Fix: prune right after any command or event that moves or removes a unit (push-back, pursuit, rout, evade, breakthrough, destruction), then refresh the status line and the bubble. Add one regression test. See GAME_DESIGN §4.6 "Leaving a melee".
- [ ] **No message when a battle ends because a general fell.** The battle just ends. Show the battle-ending banner with the reason, state the reason on the results screen, and mark both generals with a gold ring and a "lose this = lose the battle" note. See UX_PRESENTATION §3 "Battle-ending moment" and the Results notes in §4.
- [ ] **Break rule by unit count** (GAME_DESIGN §4.8, owner decision): an army breaks when its general falls, or when at most 1 troop (2 for armies of 7+) is still fighting. Replace the cost-share breakpoint and `enemyBreakpoint`/`playerBreakpoint` with an optional `breakAt`. Make stars count troops lost, update the HUD meters, add one test, then re-run `balance-sim scenario` and `progression` for every built battle.
- [ ] **Two-step results screen** (UX_PRESENTATION §4 Results): step 1 is the result (reason, stars with their conditions, armies with Standing/Routed/Fled/Destroyed, turning point); step 2 is the rewards (coins, XP, cards, unlocks), with animation. Replace "held" and the confusing "Losses: 0% of your army".

## BattleQuest 3D (real time) — first playable
- [x] Real-time sim (`src/rt`): movement from MP with pathfinding, melee, charges, shooting, morale, rally, generals' skills, victory and time limit
- [x] 3D battlefield (`src/render3d`): low-poly terrain with biomes, rivers, fords, bridges, woods, rocks and hills
- [x] Low-poly unit blocks that lose figures with strength, badges and health bars, projectiles, dust and smoke
- [x] Battle HUD and controls (`src/ui3d`): unit cards, orders, general skills, pause and 2×, tablet gestures and laptop keys
- [x] Deployment phase, results through the existing rewards screen, real-time tutorials for Megiddo and Kadesh

### Known issues
- Pacing slowed for 3–5 minute battles (AI vs AI: 2–3 minutes). Win rates and difficulty per battle are not measured yet: that is the balance phase.
- The turn-based Pixi battle code (`src/render`, `src/ui/controller.ts`, `src/ui/hud.ts`, `src/ai`) is no longer used in play but is kept, with its tests, for its data and helpers.
- "Hot-seat battle" on the menu now opens a quick battle against the AI on the river sandbox map.
- Enemy armies (2026-11-29, no hidden boost): sized against an AI stand-in in whole units and levels, so 20 of 85 battles sit more than 30 points from their win-rate target (see docs/balance/2026-11-29-ai-and-armies.md). Play-test before tuning by hand.

## BattleQuest 3D roadmap (owner, 2026-11-28)

### Milestone 1: Ground and orders ✔
- [x] Rivers only crossable at bridges and fords; water stays inside river squares, fords drawn as shallow sandbars with stones
- [x] Roads from the main bridges and fords to the map edges (generated from the map)
- [x] Speed by unit type and ground: chariots ×1.5 on roads and slow in rough ground, cavalry ×1.25 on roads and slow in woods, light foot at full speed in rough ground and woods; chariots enter woods only along a road
- [x] Attack preview before ordering: tap an enemy once for the card, again to attack (laptop: hover to preview, right-click attacks)
- [x] Unit info card: right-click or long-press a unit card (long-press a unit on the field with nothing selected)

### Milestone 2: Light and weather ✔
- [x] Time of day per battle (dawn, morning, midday, afternoon, dusk): sun angle and colour, long shadows at dawn and dusk, tinted sky
- [x] Weather: clear, overcast, rain (falling rain, wet ground), fog (haze that thickens with distance); wind drifts smoke and slants the rain
- [x] Effects: rain halves guns (RainPenalty) and slows their reload, weakens bows (×0.85), muddies open and rough ground (×0.85 speed) and mounted charges (×0.85); fog caps every range at 2.5 squares and limits what the enemy AI sees to 4.5 squares; dusk shortens ranges (×0.85); wind helps or hinders arrows and javelins (up to ×1.12 / ×0.85)
- [x] Conditions on the briefing (with the deciding effect) and in the battle bar; weather and wind modifiers in the attack preview

### Milestone 3: Depth ✔
- [x] Fatigue: running (+1.5/s), walking (+0.2/s) and melee (+0.8/s) tire units; standing still out of melee recovers (−1/s, −0.7 in rain). Winded ×0.95, Tired ×0.85 (+5% cohesion-test chance), Exhausted ×0.7 (+10%, cannot run), on fighting and speed
- [x] Formations: line (wide: +10% melee but +20% taken on the flanks; deep: −8% melee but steadier), column (×1.2 speed, more on roads; ×0.75 melee, ×0.4 missiles, +25% taken on the flanks), square for heavy and drilled foot (no flanks, cavalry ×0.5 against it, ×0.35 speed, +30% missile damage taken). Changing formation takes 4 s (1.5 s for Formations-tag troops)
- [x] Control groups: buttons 1–4 (tap to select, hold to save; laptop Ctrl+1–4 to save, 1–4 to recall); L / C / Shift+Q for line, column, square
- [x] Line of sight: each side sees 9 squares (dawn 7, rain 6.5, dusk 6, fog 4.5); woods hide troops beyond 2.5 squares; hills and woods block the view; shooting or charging reveals a unit for 6 s. Unseen enemies are not drawn and cannot be targeted; a charge from out of sight is a surprise (+20% cohesion-test chance)
- [x] Reinforcements as battle data (`reinforcements`); Kadesh gets its Bronze Age spearmen from the south on turn 4 (1:30), per the history brief; their card counts down
- [x] Smarter enemy: reacts only to what it sees and searches where it last saw you, keeps a reserve until the line struggles, pulls broken units back to the general to rally, rests tired units, swings cavalry round to the flank of engaged enemies, marches in column and forms squares against cavalry

### Milestone 4: Art, look and sound ✔
- [x] Card art: the owner's three 6×6 sheets (`art-sheets/`) cut into 27 troop and 43 general cards by `scripts/art/slice-cards.py` (`src/assets/cards/`); shown on army, roster, pack and reward cards, briefing slots, the shop offer, the battle unit cards and the info card banner (badge in the corner)
- [x] Opening story: four pages over the art, lines fading in, tap to continue, Skip, fade out on close; on first launch and from "The story" on the menu
- [x] Battle title card (name, year, age, conditions, problem) with a slow camera sweep in; Victory / Defeat / Draw with the reason and a slow orbit before the results
- [x] Look: parchment-and-ink theme (`ui3d/theme3d.css`): ink header band with gold trim, rarity frames, raised buttons, menu hero of portraits, darker battle bar and card strip
- [x] Sound (Web Audio, no files): horn, volleys, guns, cannon, clashes, routs, wind and rain, fanfare and lament; mute button in the battle bar
- [x] BattleQuest 3D keeps its own save (`battlequest3d.profile.v1`), apart from BattleQuest's on the same site

## Balance, briefings, Age 2 (2026-11-28) ✔
- [x] Age 2: Classical Empires (12 battles + 6 optional) and 7 optional Antiquity battles, with conditions and biomes
- [x] Briefings and results in clock time ("win within 4:00")
- [x] Balance pass: `scripts/balance/rt-campaign.ts`, `scripts/balance/rt-tune.ts`, per-battle tuning, general capture rule; report `docs/balance/2026-11-28-rt-campaign.md`
- [x] Plan for Ages 3–9: `docs/AGES_PLAN.md`

## Ages 3–5, menus and battle clarity (2026-11-28)
- [x] Age 5 history brief; Age 4 brief reviewed
- [x] Ages 3, 4, 5 playable: 50 battles, 39 troops, 61 generals; age maps; marsh, villages, fieldworks; shield wall; bounce
- [x] Art prompt for Ages 3–5 (`docs/art/ages-3-5-prompt.md`), slicer ready
- [x] Art for Ages 3–5 (owner's three sheets, 100 cards) and the balance pass for Ages 3–5 (`docs/balance/2026-11-28-rt-ages-3-5.md`)
- [x] Command bubble, box select, bigger health bars, balance bar, flank and rear call-outs
- [x] Menu revamp: headers, entrance motion, tiles, timeline cards, even card grids, shop pack art


## Menus and flow polish (2026-11-28) ✔
- [x] Campaign maps per age (themed campaigns, hidden locked battles, unlock animation)
- [x] Uniform troop and general cards; new slot picker
- [x] Briefing in two steps (Battle background, Choose your army)
- [x] Cinematic battle title card
- [x] Victory → Battle stats → Rewards (pack opening)
- [x] Dawn of War ★★★ made a challenge

## Presentation audit (owner, 2026-11-28)
- [x] Wave A: battle HUD, minimap and overview, icons, 3D UX spec (`docs/reviews/presentation-immersion-audit.md`)
- [x] Wave B: battlefield identity (pilot battles, horizon) and era soldiers
- [x] Wave C: main menu, settings, age themes, collection, shop, debrief details; then the art request
- [x] Wave D: owner's art wired in, age ceremony, history sections, Chronicle; story removed
