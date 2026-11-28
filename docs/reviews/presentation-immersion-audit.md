# Presentation and immersion audit (BattleQuest 3D)

This record follows the owner's audit prompt: `BattleQuest_3D_Presentation_Immersion_Agent_Prompt.md`, received 2026-11-28. For each finding it says what was verified, what was done, and what remains.

**Owner's decisions, 2026-11-28:**
- Work in four waves: A (battle HUD), B (battlefields and soldiers), C (menus and collection, ending with the art request), D (ceremonies and history).
- Out of scope during the prototype phase: the large test suite and performance programme, phone polish, and the Historical Challenges mode.
- Art: one request at the end of Wave C. The art comes back before Wave D.

## Baseline (2026-11-28, before Wave A)

- **Build and tests**: `npm run typecheck`, `lint` and `build` pass; `npm test` passes 1,034 tests.
- **Screenshots**:
  - Taken at 1180×820 (tablet) with Playwright and SwiftShader WebGL. The before files are in `presentation/wave-a-before-*.jpg`.
  - SwiftShader is software rendering, so no frame-rate figures were taken. Per the prototype rules, performance is measured once, in Wave B.
- **Already done before the audit landed** (wave of 2026-11-28):
  - themed campaign maps with hidden locked battles;
  - the two-step briefing;
  - uniform cards and the slot picker;
  - the title card;
  - the aftermath (Victory, then Battle stats, then Rewards).

## Verified findings and what was done

| Finding (audit §11) | Verified? | Done |
|---|---|---|
| The legacy turn-based UX spec | Yes: `UX_PRESENTATION.md` describes End turn and grid moves | Wave A: new `docs/UX_PRESENTATION_3D.md`, which takes precedence for 3D |
| General abilities tied to the selected-unit panel | Yes: skills showed only with the general selected | Wave A: general medallion with cooldown rings, always on screen |
| Mixed command glyphs and emoji | Yes (☀ ⚔ ➶ ⛨ ▭ ■ » 🔊 …) | Wave A: one SVG icon family (`src/ui3d/icons3d.ts`), used in the HUD and bubble petals |
| Panel rebuilt as the state changes | Yes: it was rebuilt whenever strength, cohesion or a cooldown changed | Wave A: built once per selection; only states update |
| Fixed overlay positions and a simple fit | Yes: `View3D.padding` existed but `fit()` ignored it | Wave A: the HUD is measured and `fit()` frames the field in the free area |
| Balance bar could reveal hidden enemies | Yes: it summed every enemy unit, seen or not | Wave A: unseen enemies count at the strength last seen; labelled *estimate* |
| The balance bar ignored enemy tuning | Yes: it was cost-based, but tuned enemies are stronger in stats, not cost | Wave A: fighting value from live stats |
| No live star progress in battle | Yes | Wave A: objective panel with the live ★/★★/★★★ states from the campaign rules |
| Toast spam | Yes: every event was a toast, three at a time | Wave A: an alert feed with priorities that merges repeats; sticky critical alerts |
| No minimap or overview | Yes | Wave A: minimap (sight-aware, tap to move) and a reversible tactical overview |
| No terrain inspection | Yes | Wave A: tap the ground to see its effects, read from `RULES` / `RT` |
| Badges crowd when zoomed out | Partly | Wave A: compact badges when far |
| The visual test script clicks End turn | Yes: `scripts/visual-check.mjs` | Left as is: the owner said no new test suite in this phase |
| Generic role-based 3D figures | Yes: `models.ts` uses one plan per symbol; archers and crossbowmen share one | Wave B |
| Shared procedural scenery | Yes: five biomes, no per-battle profile | Wave B |
| Roster without search or filters | Yes | Wave C |
| Reset progress on the main menu | Yes (`menu.ts`) | Wave C (to move into Settings) |
| Short historical briefing | Partly: the 2026-11-28 briefing added sides and hooks | Wave D (an optional History section, the real outcome after the battle) |
| Text-oriented debrief | Already replaced by the aftermath | Wave C: still to add star reasons, the next unlock and the historical outcome |

## Wave A: battle HUD (done)

Files:
- new: `src/ui3d/icons3d.ts`, `src/ui3d/hud/{alerts,objective,general,minimap,terrainInfo}.ts`, `src/ui3d/hud3d.css`;
- changed: `battleScreen.ts`, `bubble.ts`, `render3d/view3d.ts` (HUD-aware `fit`, `setOverview`, `footprint`), `ui/app.ts` (passes the campaign rules to the battle screen), `rt/tutorials.ts` (Kadesh text for the medallion), `index.html`.

How each acceptance point was checked, with screenshots at 1180×820, 1024×768 and 1440×900:

| Acceptance point (audit §4) | How it was checked |
|---|---|
| Objective, danger, general skills and selected orders visible at a glance | Screenshots `wave-a-after-*.jpg` |
| Common commands in one or two interactions | The bubble is unchanged; the orders panel and the medallion are one tap each |
| No HUD overlap at the default fit | Pavia, Marathon and Kadesh deployments checked: every unit falls inside the free area. The objective panel, when expanded, can cover the top-left corner; it starts collapsed |
| No hidden enemy shown | Minimap and badges use the sight rule; the balance bar uses last-seen values only |
| No rule or save changes | The simulation is untouched apart from a tutorial text; `npm test` passes 1,034 tests |

**Not done in Wave A, by choice:**
- No unit-card grouping by role: the tray keeps army order, which matches the group keys 1–9.
- No overlap solver for the badges: only the compact mode when far.
- No touch-only full-battle playtest; the controls themselves are unchanged from the previous wave.

**Tested vs inspected:**
- *Tested*: typecheck, lint, build and unit tests; scripted click-throughs with screenshots (deploy, battle, objective expanded, overview, terrain tap) at three sizes, with no console errors.
- *Inspected only*: feel on real tablets, and the frame rate.

## Next

- **Wave B**: battlefield identity and era soldiers.
  - Pilot profiles for Thermopylae, Kadesh, Teutoburg, Agincourt, Hattin and Sekigahara, with a horizon layer.
  - Modular soldier parts: hoplite, legionary, phalanx pike, knight, crossbow vs bow, samurai.
  - One performance comparison.
- **Wave C**: the rest of the menus, then `docs/art/PRESENTATION_ART_REQUEST.md`:
  - main menu, Settings (with Reset), age themes;
  - collection search, filters, compare and presets;
  - shop odds and skip;
  - star reasons in the aftermath.
- **Wave D**: the age-completion ceremony, the History sections in the briefing and after the battle, the Chronicle.
