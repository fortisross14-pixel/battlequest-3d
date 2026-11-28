# BattleQuest 3D: UX and presentation spec

This document is the source of truth for how **BattleQuest 3D** looks and plays: real-time battles on a 3D field. It replaces `UX_PRESENTATION.md` for the 3D game wherever the two disagree. That older spec was written for the turn-based 2D game; its End turn button, grid moves and two-tap moves do **not** apply to real-time battles. Rules live in `GAME_DESIGN.md`; decisions are logged in `DECISIONS.md`.

Devices: landscape tablet first, laptop second. Landscape phones should be usable but are not polished (owner, 2026-11-28).

---

## 1. Visual direction

There is one brand, with three treatments:

| Area | Treatment |
|---|---|
| Battle HUD, controls, navigation | **War Room**: charcoal and olive panels, aged bronze edges, ivory text, engraved line icons |
| Campaign, history, cards, ceremonies | **Living Chronicle**: parchment, ink, wax seals, the painted card art |
| Battlefield and soldiers | **Historical Miniatures**: low-poly terrain and soldiers, soft light, disciplined colour |

Blue and red are only for teams, never for rarity or decoration. Status is never shown by colour alone: an icon, word or shape always goes with it.

### Tokens

| Token | Value | Use |
|---|---|---|
| `--wr-charcoal` | `#252B2B` | HUD panel base |
| `--wr-olive` | `#424A42` | HUD panel accent |
| `--wr-bronze` | `#B99A5D` | Panel edges, active states, the objective icon |
| `--wr-ivory` | `#E8DCC0` | HUD text |
| `--wr-crimson` | `#8D3F38` | Critical alerts |
| `--wr-team-blue` / `--wr-team-red` | `#5D8FD6` / `#D96A5C` | Team bars on dark panels |
| `--wr-good` / `--wr-warn` / `--wr-bad` | `#7FB069` / `#E0A83A` / `#E0604F` | Status pips: steady/fresh, shaken/tired, broken/spent |
| Chronicle paper | `#EDE1C3`, accent `#D4BB91`, ink `#493927` | Menus and ceremonies (`theme3d.css`, `flow3d.css`) |
| Radius | 10 px for HUD panels, 12 px for cards, pill shape for chips | |
| Type | Serif (Georgia stack) for names and titles; sans (system UI) for tactical numbers | |
| Motion | 200–400 ms ease-out for HUD changes; ceremonies up to 1.3 s; everything honours reduced motion | |

All tokens live in `src/ui3d/hud3d.css` (HUD) and `flow3d.css` / `theme3d.css` (menus).

### Icons

There is one family of 24×24 line icons in `currentColor`: `src/ui3d/icons3d.ts` (`icon()`, `iconButton()`). Every icon button has an accessible name and a tooltip. No emoji or text glyphs in the battle HUD.

---

## 2. Battle screen layout

```text
┌──────────────────────────────────────────────────────────────────────┐
│ ☰  Battle · year · weather    Strength (estimate) + break meters  Clock ⏸ ▶ ⏩ 🔊 │
├──────────────────────────────────────────────────────────────────────┤
│ [Objective ▾ ★★★]                                         [Minimap]  │
│ [Alerts]                                                  [⌖ 🔍 ▦ ▤] │
│                                                                      │
│                       PLAYABLE BATTLEFIELD                           │
│                                                        [Orders panel]│
│ [General + skills] [All · groups 1–4] [Troop tray ...]   [Start]     │
└──────────────────────────────────────────────────────────────────────┘
```

**Rule.** The camera frames the field in the space the HUD leaves free. `BattleScreen.layout()` measures the top bar and the bottom tray and passes them to `View3D.padding`. `View3D.fit()` then sizes and shifts the shot so that, at the default fit, the whole field sits between them. This is re-measured on resize and before Frame and Overview.

### Top bar

- **Menu**: pause, help, retreat.
- **Battle name**, with the year and weather icon below it.
- **Strength on the field (estimate)**: fighting value from live stats × strength × cohesion. Enemies out of sight count at the strength last seen (or full strength if never seen), so the bar never leaks hidden information. It is labelled *estimate*.
- **Breaks at**: the *real* victory rule. For each army, the share lost against its break point (`lostFraction` and the side's `breakpoint`), as a small meter and numbers.
- **Clock** (time left), pause/play, 1×, 2×, sound.

### Objective (top left)

- **Collapsed**: one line with the main goal (`Break them · 12% / 50%` or `Hold out · 3:40`) and three star pips.
- **Expanded** (tap): both armies' break meters, the general's status, and each star with its live state, read from the campaign rules:
  - ★ is the win;
  - ★★ is losses under `REWARDS.lowLosses`;
  - ★★★ is the battle's bonus: a time limit with a countdown, general alive, no unit lost, or the enemy general down.

The text comes from `starGoals()`, the same wording as the briefing. The states are computed by `starStates()` (`src/ui3d/hud/objective.ts`) with the same rule as the result.

### Alerts (under the objective)

`src/ui3d/hud/alerts.ts` keeps one feed with four levels:

| Level | Examples | Behaviour |
|---|---|---|
| critical | Your general in melee or an enemy within 2.5 cells; your army within 10 points of breaking | Stays while it applies; crimson, with a pulsing icon |
| high | A unit of yours attacked in the flank or rear (once per new attack); your unit routs | About 4 s |
| good | Enemy routs, your skill used, reinforcements | About 3 s |
| info | Hints, reasons an order is not available | About 3 s |

The same message again adds "×2" instead of a new line. At most four lines show; the lowest priority goes first.

### Minimap and camera (top right)

- **Minimap** (`hud/minimap.ts`): terrain as an ink map, roads, your units, enemies **you can see**, and the camera's footprint. Tap or drag on it to move the camera. It can be folded away.
- **Camera buttons**:
  - **Frame** (F): fit the field in the free area.
  - **Go to selection** (Z).
  - **Tactical overview** (O): a near top-down camera with every order arrow, every missile range and the command radius. Press again to return the camera to where it was. It uses the same simulation.
  - **Minimap** on/off.

### Bottom: general, selection, tray

- **General medallion**: portrait with a ring for the guard's strength; one button per skill, with a cooldown ring and "Ready" or seconds left. It is always on screen, so there is no need to find the general on the field.
  - A tap on a skill uses it.
  - A skill that needs a target asks for a tap on a unit with a green ring.
  - An unavailable skill explains why, with the simulation's own reason.
  - Tap the portrait to select the general; double tap goes to them. A danger pulse shows when the general is in melee.
- **All** and **groups 1–4**: tap to recall a group, hold to save one (Ctrl+digit on laptop).
- **Troop tray**: one card per troop, with art, team badge, strength bar, a cohesion pip (round) and a fatigue pip (square) that go green, then amber, then red; the current order's icon; a red pulse when hit in the flank or rear; a countdown for reserves; dimmed when routed or lost. Long-press or right-click opens the full unit card.

### Orders panel (bottom right)

The panel opens when units are selected, or when an enemy is inspected. It shows:

- the name, strength, cohesion, fatigue and formation;
- the current order;
- for an attack order, the expected exchange, computed with the real `damageCalc`, plus the top three modifiers.

**Buttons**: Halt (H), Brace (B), Run (R), Fire at will, Skirmish, then formations, Wide and Deep, only where they apply.

- With several units selected, a button shows **on**, **mixed** (half-filled) or **off**.
- An unavailable order stays visible but dimmed; tapping it explains why ("Give a move or attack order first, then Run.").

**Stability rule**: the panel is built once per selection and only its text and button states change as the battle runs, so nothing moves under a finger mid-tap.

### Badges over units

These show the role symbol, a strength bar and number, and a FLANKED / REAR tag.

- **Zoomed out (far)**: compact. Numbers and the melee tag are hidden; flank and rear warnings and the selected unit's number stay.
- **Overview**: slightly larger symbols.

### Terrain inspection

With nothing selected, a tap on the ground shows what that ground does, read from the rules (`hud/terrainInfo.ts`):

- speed for foot, horse and chariots, or the road speeds;
- cover against missiles;
- whether it blocks sight;
- fighting as Disrupted;
- defenders' armour;
- the hill bonus.

Nothing is shown that the rules do not apply.

### Commands (unchanged from the command-bubble decision)

| | Tablet | Laptop |
|---|---|---|
| Select | Tap | Left click; left-drag draws a box |
| Order | With troops selected, tap the ground, an enemy or your own troops: the bubble | Right click: the bubble; right-drag moves with a facing |
| Facing | Hold, then drag | Right-drag |
| Camera | Pan, pinch, two-finger turn | WASD, edge scroll, wheel, Q/E |
| Other | — | Space pause, 1–9 petals or groups, H/B/R, L/C/Shift+Q formations, O/F/Z camera |

Bubble petals use the icon family: Move, Run, March (column), Halt; Shoot, Charge, Attack, Info; Halt, Brace, the formations, Info.

### Information rules (fog of war)

- Hidden enemies never show on the field, the minimap, the balance bar (last-seen values only) or in previews.
- The break meters use the actual rule: losses of a broken army are visible facts (routs and deaths).

---

## 3. Menus and flow

These come from the 2026-11-28 wave and are in place:

- **Campaign maps**: themed campaigns per age; locked battles stay hidden.
- **Briefing in two steps**:
  - Battle background: sides, leaders, story, the three stars with short goals.
  - Choose your army: your army facing the enemy's, uniform cards.
- **Title card** in the battle.
- **Aftermath**: Victory, then Battle stats, then Rewards (a pack opening).

Waves C and D will cover the main menu, settings, age themes, collection, shop, the age ceremony and the history sections (see `docs/reviews/presentation-immersion-audit.md`).
