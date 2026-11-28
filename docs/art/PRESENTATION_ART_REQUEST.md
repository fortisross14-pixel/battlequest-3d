# Presentation art request (end of Wave C)

This is the art for the menus and ceremonies, needed before Wave D. It comes as three images. The game crops them by position, so **keep the grid layouts exactly**.

| # | Image | Size | Purpose | File name |
|---|---|---|---|---|
| 1 | Main menu hero | 2400 × 1350 (16:9), one image | Production illustration | `art-sheets/menu-hero.webp` |
| 2 | Six age illustrations | 3840 × 3240: a 2 × 3 grid of 1920 × 1080 cells, no gutters | Production illustrations | `art-sheets/ages-sheet.webp` |
| 3 | Ceremonies | 3840 × 2160: a 2 × 2 grid of 1920 × 1080 cells, no gutters | Production illustrations | `art-sheets/ceremonies-sheet.webp` |

Optional: a logo lockup on a transparent background (PNG or SVG, about 1600 × 500). Until it comes, the game keeps the logo set in type.

## Rules for every image

- **Style**: the same painterly ink-and-wash as the card art, so the ages and ceremonies sit with the cards:
  - confident ink outlines;
  - a muted palette of ochre, umber, faded blue, faded red, bronze and steel grey;
  - soft watercolour, subtle paper grain;
  - warm, cinematic light.
  - The images are wider and more atmospheric than the cards: landscapes, not plain parchment backgrounds.
- **No text** of any kind: no letters, numbers, logos, watermarks, frames or borders. The game adds the titles itself.
- **Safe areas**: the game lays text and buttons over parts of each image, so keep those parts calm. Each prompt says which.
- **No real-world branding**, and nothing copied from existing games or films.
- **Historically honest dress, arms and buildings** for each period. People are figures in a scene; no famous faces needed.
- **Licensing**: you generate or commission the art. Tell me the tool or artist, so I record where each image came from in `src/assets/README.md`.

---

## 1. Main menu hero (one image, 2400 × 1350)

**Where it's used**: behind the main menu, in place of today's portrait montage. The logo sits top centre, the Continue panel in the middle, four menu entries along the bottom. Keep the **top 20%** and the **centre band** soft and darkish (sky, haze, distant land). Put the interest at the **left and right thirds**.

> A wide cinematic painting, ink-and-wash on warm parchment tones, of a time traveller's view across the ages of war: from left to right the scene flows through eras, Bronze Age chariots by a river under a dusty sky, a Greek hoplite phalanx on a hillside, Roman legions and eagle standards, medieval knights and banners before a castle, and Renaissance pikemen and early cannon smoke on the far right. One continuous landscape that changes era as it goes, joined by a winding road and river, seen from a high hill at golden hour. Small figures, many units, a sense of scale and history. Calm hazy sky across the top fifth and a quiet, low-contrast band through the middle for text. Painterly, muted ochre, umber, faded blue, faded red, bronze, steel grey; soft watercolour, paper grain. No text, no letters, no logos, no frames, no borders.

## 2. Age illustrations (2 × 3 grid, cells of 1920 × 1080)

**Where they're used**: the campaign timeline cards, the age map header, the age-complete ceremony and the main menu's Continue panel, each with its own accents (see `docs/UX_PRESENTATION_3D.md`).

- The game crops each cell to a wide band (about 16:5) or a near-square card, so keep the **main subject in the centre third**.
- Keep a calm area **along the bottom quarter** for a title.

Cells in this order, read left to right, then top to bottom:

1. **Dawn of War (1500–1250 BC)**: Egyptian and Hittite chariots racing along a river valley of reeds and palms; a mudbrick fortress town on a mound; dust and sunset; bronze and sandstone tones.
2. **Antiquity (860–320 BC)**: a Greek phalanx of bronze hoplites advancing between olive groves and a coastal pass, with a marble temple on a far hill; terracotta and olive green tones.
3. **Classical Empires (280 BC–AD 378)**: Roman legions in close order under eagle standards, war elephants in the distance and an aqueduct across a valley; ivory, imperial crimson and bronze.
4. **Early Middle Ages (451–1176)**: a shield wall of spearmen on a misty green hillside, Norman horsemen below, a stone church and a timber hall; iron grey and dark green, with manuscript-like flourishes in the clouds.
5. **High and Late Middle Ages (1187–1415)**: knights in heraldic surcoats charging across a muddy autumn field, longbowmen behind stakes and a castle on a ridge; heraldic colours, steel and burgundy.
6. **Age of Exploration (1476–1600)**: Swiss pike squares and arquebusiers in smoke on an Italian plain, a galleon in a far harbour, and samurai banners in a misty valley on one edge; engraved brass, navy and leather.

> Start every cell with: "A wide cinematic painting, ink-and-wash with soft watercolour on warm parchment tones, muted palette, subtle paper grain, a calm low-contrast band along the bottom quarter. No text, no letters, no frames, no borders." Then add the cell's description above.

## 3. Ceremonies (2 × 2 grid, cells of 1920 × 1080)

**Where they're used**: the after-battle screens and the age-complete moment (Wave D). The game frames them and lays its own title plate across the **top fifth** and a parchment text box across the **bottom quarter**, so keep both calm.

1. **Victory**: a battlefield at dusk after the fight, a victorious army raising standards and banners on a ridge, the defeated retreating into the haze; warm gold light, triumphant but not gory.
2. **Defeat**: the same kind of field in cold grey rain, a broken army falling back past abandoned standards, smoke, a lone commander looking back; melancholy, blue-grey, no gore.
3. **Age complete**: a time traveller's desk at night: an open campaign chronicle, a map, a quill and small figures of soldiers from one age, lit by a lamp, with a glowing doorway or swirl of light hinting at the next age; magical but restrained.
4. **New age opens**: a dawn horizon seen through a great stone archway, the silhouettes of a new era's troops marching out of the light; hopeful, golden.

> Start every cell with: "A wide cinematic painting, ink-and-wash with soft watercolour, muted palette with warm light, subtle paper grain, calm areas across the top fifth and the bottom quarter. No text, no letters, no frames, no borders." Then add the cell's description above.

---

## What I do when they arrive

- **Slice and compress**: a script cuts the sheets by position into WebP files (`src/assets/presentation/age-0…5.webp`, `victory.webp`, `defeat.webp`, `age-complete.webp`, `new-age.webp`, `menu-hero.webp`) and compresses them. Crops at about 1600 px wide come to roughly 150–300 KB each.
- **Wire them in**:
  - the menu background;
  - the age art on the timeline and age map headers, and behind the Continue panel;
  - the Victory and Defeat frames, which keep the picture of the battlefield as an inset.
  - The age-complete and new-age screens are Wave D.
- **Fallbacks stay**: anything not yet delivered keeps today's portrait montage or the battlefield picture, so nothing breaks while art is missing.
