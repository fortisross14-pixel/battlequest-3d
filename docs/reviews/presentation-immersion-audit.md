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

## Wave B: battlefields and soldiers (done)

Owner's follow-up first: the orders panel shows one **Formation** button, which opens the shapes (line, column, square, shield wall, wide, deep) and closes again once you pick one.

### Battlefield identity

New files: `src/render3d/profiles.ts` (visual profiles) and `src/render3d/surroundings.ts` (far land, horizon, sea, regional buildings, camps, fields, reeds, cliffs). Changed: `biome.ts` (profiles merged into the biome; new cedar tree), `terrain3d.ts` (regional village houses, mud and furrows for Agincourt's rough ground), and `view3d.ts` (mist; fit by measuring the field on screen; a slightly lower top camera angle).

- **Three layers**:
  1. **Playable cells**: their rules are unchanged; only colours and the look of village and rough cells change.
  2. **Scenery band**: the region's buildings and landmark, a camp, farmland (wheat, ploughed, vines, paddies), reeds in the water, cliffs.
  3. **Far land to the horizon**: mountains, ridges, dunes, hills or a forest wall, and open water on coastal edges. Fog blends it in.
- **Regional defaults for all 87 battles**, by biome, age and place:
  - buildings: mudbrick, Greek, Roman, medieval, Japanese or Mesoamerican;
  - horizon: by biome.
- **Pilot profiles**:

| Battle | Profile |
|---|---|
| Thermopylae | Sea to the south, cliffs and mountains to the north |
| Kadesh | A mudbrick walled town beyond the river, the Egyptian camp to the west, wheat, reeds |
| Teutoburg | A dark, wet palette, a forest horizon, mist |
| Agincourt | Autumn woods, a muddy ploughed field with puddles, a church town, a camp |
| Hattin | Golden ground, ridges, the Sea of Galilee far to the east |
| Sekigahara | Cedars, Japanese houses and a pagoda, paddies, mountains, mist |

- **Nothing implies a false rule**:
  - Decoration sits outside the field.
  - Village houses only stand in village cells.
  - Reeds only grow in water.
  - Agincourt's mud is drawn on cells that are already rough ground.
- **Limit**: at the default framing the camera sees mostly the field. The horizon and landmarks show when you zoom in or turn the camera. The palettes, the regional houses, the sea, the mud and the camps show at the default framing.

Evidence: `presentation/wave-b-pilots-before-after.jpg` (same camera and conditions), `wave-b-thermopylae.jpg`, `wave-b-agincourt-close.jpg`.

### Era soldiers

`src/render3d/models.ts` keeps one figure per role as the fallback, and adds **32 historical figures, covering 44 troops,** built from shared parts (bodies, 20 helmets and hats, 9 shields, weapons, horse cloth and barding). The figures are mapped by troop id; the gameplay types are unchanged, and team colours stay on tunics, shields or horse cloth. Examples:

- Egyptian spearmen (wig, tall shield);
- hoplites (Corinthian helmet, aspis) and Spartans (crest, cloak);
- the Macedonian and Hellenistic phalanx (sarissas, a deeper block);
- Persian wicker *spara* walls; scythed chariots;
- legionaries (galea, curved scutum); cataphracts;
- Norman and feudal knights (caparison, great helm, heater shield, lance);
- crossbowmen (kettle hat) against longbowmen; Genoese with pavises;
- Mamluks and sipahis (turban helmets); steppe horse archers (fur hats);
- Swiss pikes and landsknechts; arquebusiers (morion); janissaries (börk);
- samurai (kabuto, sashimono); Mexica and eagle–jaguar warriors (feathers, chimalli);
- gendarmes (plate, barding).

**Legendary troops** have their own look and carry a swallow-tailed pennon in the front rank: the Companions (gold Boeotian helmets), Legio X (gold trim), the Crusader knights (a cross on white), the Elite longbowmen (white livery) and the Janissaries.

Evidence: `presentation/wave-b-soldiers.jpg` (blue and red of each, side by side).

### Performance (one check, as agreed)

The numbers are three.js `renderer.info` for one frame at the default fit, 1180×820. They were measured on SwiftShader (software rendering), so they compare scene cost only, not frame rate.

| Battle | Draw calls before → after | Triangles before → after |
|---|---|---|
| Thermopylae | 24 → 28 | 67k → 80k |
| Kadesh | 22 → 29 | 53k → 69k |
| Teutoburg | 27 → 31 | 143k → 214k |
| Agincourt | 27 → 39 | 115k → 136k |
| Hattin | 24 → 30 | 68k → 80k |
| Sekigahara | 29 → 33 | 107k → 149k |

The extra draw calls come from about two to six more instanced meshes per battle (houses, tents, fields, the horizon, variant figures). The triangles grow mostly with the detail on the variant figures; Teutoburg's Roman blocks are the largest case.

**Tested vs inspected**: typecheck, lint and build pass, and 1,034 tests pass. Scripted screenshots of the six pilots (before and after) and a soldier lineup, with no console errors. Not measured: frame rate on real tablets.

## Wave C: menus, collection, Armory, debrief (done)

- **Main menu** (`screens/menu.ts`):
  - a War Room background and a logo lockup;
  - one large **Continue** panel: the next battle, year and age, who fought, and age progress;
  - four smaller entries: Campaign, Army (with an upgrade badge), Armory, Quick battle;
  - story and **Settings** as corner icons.
- **Settings** (`screens/settings.ts`): sound, **reduce motion** (applies to every screen), replay the story, and **Reset progress**, which only works after typing RESET. Reset is gone from the main menu.
- **Age themes** (`menus3d.css`):
  - each age sets its own accents with `data-age`: bronze and sandstone; terracotta and olive; crimson and bronze; iron green; burgundy and steel; navy and brass;
  - they appear on the age map, the briefing, the aftermath, the timeline cards and the Continue panel;
  - every age shares the same layout.
- **Army collection** (`screens/roster.ts`):
  - search; filters for age, role, rarity, upgrade ready and show locked; sorting (upgrade ready, power, rarity, level, age, name); filters are remembered;
  - uniform cards with an "Upgrade ready" mark;
  - a sheet per troop with its live stats and next-level gains (from `eraUnitType`), its abilities and the upgrade;
  - **Compare** puts two troops side by side and marks the better value;
  - the Generals tab gets the same search and filters and a sheet with skills in seconds.
- **Army builder**:
  - a composition line (roles in your army);
  - one tip from the enemy's make-up, which can be turned off;
  - **saved armies**: up to 8, kept in the save (`Profile.presets`; older saves load with none). Loading one keeps only what is legal now and says what was left out (`meta/presets.ts`);
  - Deploy stays visible at the bottom.
- **Armory** (`screens/shop.ts`):
  - every pack shows its **real odds**, computed from the same weights and pool the draw uses (`meta/shop.ts` `packOdds`, `generalOdds`);
  - unaffordable packs say how many coins are missing;
  - buying plays the **pack opening** (shake, burst, cards turning over) with **Skip**. The cards are granted and saved before the animation, so skipping or leaving changes nothing;
  - prices, odds and guarantees are unchanged.
- **Debrief**: each star says why it was earned or missed ("Lost 34%, needed under 30%", "Won at 5:10, needed by 4:30"), from the result's own rules. The rewards add a card for the battles the result opened.
- **Art request**: `docs/art/PRESENTATION_ART_REQUEST.md`, with three images (menu hero, six ages, four ceremonies) plus an optional logo, and exact prompts, sizes, grid order, safe areas, file names and uses.

Not done in Wave C:
- the historical outcome on the debrief (Wave D, with the history sections);
- a dedicated menu illustration (it comes with the art; until then the portrait montage stays, now dimmed).

**Tested**:
- typecheck, lint and build pass; 1,035 tests pass, including the one agreed new test (`tests/meta/presets.test.ts`: save, legal load, old saves);
- a scripted click-through with screenshots, with no console errors: menu, settings, army filters, troop sheet, compare, saved armies, Armory, pack opening and skip, the themed age map, victory with star reasons.

## Wave D: art, ceremonies, history, Chronicle (done)

- **The owner's art**: sliced into `src/assets/presentation/`; the source sheets are in `art-sheets/`.
  - The main menu uses the hero painting and the logo; the Continue panel uses the age painting.
  - The timeline cards and the headers of the age map and briefing carry each age's painting.
  - Victory and Defeat are painted behind the frame; the picture of the field stays inside it.
- **Age ceremony** (`screens/ceremony.ts`): when a win completes an age, two scenes play after the rewards, and both can be skipped:
  1. Age complete: battles won, stars, troops, generals.
  2. A new age opens: the new age's name and years, plus the troops, generals and coins it grants. These were already granted by the result; the scene only shows them.
- **History**:
  - `content/campaign/history.ts` gives 87 entries: where, what led to it, why it mattered, what happened, what followed, how sure we are, and sources. For Ages 1–4 the briefs are thin, so most of these entries rest on well-established general history. The helper's notes on thin briefs and two corrected source citations (Legnano, Carrhae) are in the Wave D commit.
  - The briefing has an optional History section; the outcome stays sealed until you have fought the battle.
  - The debrief shows "In history" apart from your own result.
- **Chronicle** (`screens/chronicle.ts`, on the main menu): Great battles, Great commanders (recruited or faced), Armies of history, The ages, Your campaign. Entries open as you play.
- **The opening story is removed**: the game opens on the menu.
- **Reset progress** in Settings is one button and then a confirmation.

**Tested**:
- typecheck, lint and build pass; 1,035 tests pass;
- a scripted click-through with no console errors: menu, settings reset prompt, briefing history, Chronicle (battle sheet, ages), a winning battle through to Victory, stats with "In history", rewards, the age ceremony and the new age's map;
- one frame strip of the ceremony (`presentation/wave-d-ceremony-strip.jpg`).

## Next

- **Wave C**: the rest of the menus, then `docs/art/PRESENTATION_ART_REQUEST.md`:
  - main menu, Settings (with Reset), age themes;
  - collection search, filters, compare and presets;
  - shop odds and skip;
  - star reasons in the aftermath.
- **Wave D**: the age-completion ceremony, the History sections in the briefing and after the battle, the Chronicle.
