/**
 * Card art (BattleQuest 3D): the owner's illustrations, cut from the grid sheets in
 * art-sheets/ by scripts/art/slice-cards.py. A troop or general without art falls back to
 * its badge or initials.
 */
const TROOPS = import.meta.glob('../assets/cards/troops/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const GENERALS = import.meta.glob('../assets/cards/generals/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

const byId = (m: Record<string, string>) =>
  Object.fromEntries(Object.entries(m).map(([k, v]) => [k.split('/').pop()!.replace('.webp', ''), v]));

const TROOP_ART = byId(TROOPS);
const GENERAL_ART = byId(GENERALS);

export function troopArt(id: string): string | undefined {
  return TROOP_ART[id];
}

export function generalArt(id: string): string | undefined {
  return GENERAL_ART[id];
}

/** A few portraits for decorative use (menu hero, story screens). */
export function portraitSet(ids: string[]): string[] {
  return ids.map((id) => GENERAL_ART[id]).filter((u): u is string => !!u);
}

export function troopSet(ids: string[]): string[] {
  return ids.map((id) => TROOP_ART[id]).filter((u): u is string => !!u);
}

// ---------- Presentation art (owner, Wave D) ----------
const PRESENTATION = byId(import.meta.glob('../assets/presentation/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>);

/** The age's illustration (ages 0–5), if there is one. */
export function ageArt(age: number): string | undefined {
  return PRESENTATION[`age-${age}`];
}

export type CeremonyArt = 'victory' | 'defeat' | 'age-complete' | 'new-age' | 'menu-hero' | 'logo';
export function presentationArt(name: CeremonyArt): string | undefined {
  return PRESENTATION[name];
}
