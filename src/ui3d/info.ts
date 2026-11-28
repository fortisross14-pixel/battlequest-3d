import type { TerrainType, UnitTag } from '../core/types';
import { GENERAL_BY_ID } from '../content/generals';
import { badgeSvg } from '../render/pictograms';
import { canShoot, damageCalc, dist, isShooter, shotProblem, shootRange } from '../rt/combat';
import { RT } from '../rt/config';
import { fatigueTier } from '../rt/depth';
import { baseSpeed } from '../rt/sim';
import { terrainSpeed } from '../rt/terrain';
import type { RtState, RtUnit } from '../rt/types';
import { generalArt, troopArt } from '../ui/art';
import { el } from '../ui/hud';

/** Real-time wording of the unit specials (the turn-based text talks about squares and turns). */
export const RT_TAG_TEXT: Record<UnitTag, string> = {
  Evade: 'Often slips away from charges (faster units more often).',
  LightTurn: 'Light: turns quickly.',
  RoughTerrainOK: 'Full speed through rough ground and woods.',
  RoughTerrainBad: 'Slowed more by rough ground and woods; weaker in rough ground.',
  RoughTerrainVeryBad: 'Cannot enter woods, except along a road.',
  ArmorPiercing: 'Missiles halve the target’s armor.',
  NoMoveAndShoot: 'Must stand still a moment before it can shoot.',
  AntiCavalry: 'Spear wall: strong against cavalry to its front.',
  AntiCavalryStrong: 'Pike wall: very strong against cavalry to its front.',
  FrontOnly: 'Turns slowly: keep it facing the enemy.',
  FlankVulnerable: 'Takes extra damage on the flank and rear.',
  OneShot: 'Throws one volley of pila just before contact.',
  Commander: 'The general: steadies units nearby. If it routs or falls, the battle is lost.',
  Charge: 'Shock: hits 1.2× harder after a long run-up.',
  HitAndRun: 'Wheels away after the impact instead of staying in melee.',
  Pursue: 'Chases routed enemies.',
  ScaresHorses: 'Horses fear them: mounted troops fight them badly.',
  Stampede: 'Tramples its own side when it breaks.',
  Scythed: 'Scythed wheels: ×1.5 impact on foot troops.',
  Reload: 'Slow to reload: fires half as often.',
  RainPenalty: 'Weak in rain.',
  Formations: 'Formations (coming soon).',
  HelplessInMelee: 'Helpless in melee.',
  Bounce: 'Shot bounces into the unit behind (coming soon).',
};

const COHESION = ['Steady', 'Disrupted', 'Fragmented', 'Routed'];
const pct = (v: number) => `${Math.round(v * 100)}%`;
const n1 = (v: number) => String(Math.round(v * 10) / 10);

/** Expected outcome of `att` attacking `def` from where it stands now (the real combat functions). */
export function attackLine(s: RtState, att: RtUnit, def: RtUnit): { text: string; detail: string; good: boolean } {
  if (isShooter(att.type)) {
    const c = damageCalc(s, att, def, 'ranged');
    const per = c.expected * RT.combat.volleyDamage;
    const problem = shotProblem(s, att, def);
    const where = problem === 'Out of range.' ? `moves up to range (${Math.round(dist(att, def))}/${n1(shootRange(s, att))})` : problem === 'Not in front.' ? 'turns to face it' : 'shoots now';
    return { text: `${att.type.name}: ~${n1(per)} per volley, ${where}`, detail: mods(c.mods), good: per >= 1 };
  }
  const hit = damageCalc(s, att, def, 'charge', RT.contact.fullGallopCells);
  const back = damageCalc(s, def, att, 'counter');
  const melee = damageCalc(s, att, def, 'melee');
  const meleeBack = damageCalc(s, def, att, 'melee');
  const k = RT.combat.impactScale;
  const per10 = (c: { expected: number }) => n1(c.expected * RT.combat.meleePerSecond * 10);
  const arc = hit.arc === 'front' ? '' : hit.arc === 'flank' ? ' · flank!' : ' · rear!';
  return {
    text: `${att.type.name}: charge deals ~${n1(hit.expected * k)}, takes ~${n1(back.expected * k)}${arc}`,
    detail: `Then melee ~${per10(melee)} vs ~${per10(meleeBack)} per 10 s. ${mods(hit.mods)}`,
    good: hit.expected * k + melee.expected >= back.expected * k + meleeBack.expected,
  };
}

function mods(m: { label: string; value: number }[]): string {
  return m
    .filter((x) => Math.abs(x.value - 1) > 0.01)
    .slice(0, 3)
    .map((x) => `${x.label} ×${n1(x.value)}`)
    .join(' · ');
}

const TERRAIN_SHOWN: [TerrainType | 'road', string][] = [
  ['road', 'Road'],
  ['open', 'Open'],
  ['rough', 'Rough'],
  ['forest', 'Woods'],
  ['ford', 'Ford'],
];

/** The unit card: headline numbers first, specials folded under More. */
export function infoCard(s: RtState, u: RtUnit, onClose: () => void): HTMLElement {
  const back = el('div', { class: 'b3-modal' });
  const card = el('div', { class: 'b3-dialog b3-unitcard' });
  const st = u.type.stats;
  const g0 = s.sides[u.side].general;
  const artUrl = troopArt(u.type.id) ?? (g0 && g0.unitId === u.id ? generalArt(g0.generalId) : undefined);
  if (artUrl) card.append(el('div', { class: 'b3-banner' }, el('img', { src: artUrl, alt: '' })));
  const head = el('div', { class: 'b3-ph' });
  head.innerHTML = `${badgeSvg(u.type.symbol, u.side, 44, u.type.level ?? 1)}<div><b>${u.type.name}</b><span>${u.side === 'blue' ? 'Your troops' : 'Enemy'} · ${Math.round(u.strength)} men · ${COHESION[u.cohesion]} · ${fatigueTier(u.fatigue).name} · ${u.formation}</span></div>`;
  const grid = el('div', { class: 'b3-stats' });
  const cells: [string, string][] = [
    ['Melee', n1(st.melee)],
    ['Impact', n1(st.impact)],
    ['Armor', n1(st.armor)],
    ['Morale', n1(st.morale)],
    ['Speed', `${n1(baseSpeed(u) * 10)}`],
  ];
  if (canShoot(u.type)) cells.splice(3, 0, ['Ranged', `${n1(st.ranged)} · ${st.range}`]);
  for (const [k, v] of cells) grid.append(el('div', {}, el('small', {}, k), el('b', {}, v)));
  const speeds = el('div', { class: 'b3-speeds-row' });
  for (const [t, label] of TERRAIN_SHOWN) {
    const v = t === 'road' ? terrainSpeed(u.type, 'open', true) : terrainSpeed(u.type, t);
    speeds.append(el('span', { class: v === 0 ? 'no' : v > 1 ? 'fast' : '' }, `${label} ${v === 0 ? '✕' : pct(v)}`));
  }
  card.append(head, grid, speeds);
  // A general's skills.
  const g = s.sides[u.side].general;
  if (g && g.unitId === u.id) {
    const def = GENERAL_BY_ID[g.generalId];
    const list = el('div', { class: 'b3-info' });
    list.append(el('div', {}, el('b', {}, `${def?.name ?? g.name}: `), def?.traitText ?? ''));
    for (const k of g.skills) {
      const d = def?.skills.find((x) => x.id === k.id);
      list.append(el('div', {}, `★ ${k.name}: ${d?.description ?? ''} (every ${Math.round(k.cooldown)} s)`));
    }
    card.append(list);
  }
  const tags = u.type.tags;
  const more = el('div', { class: 'b3-info' });
  for (const t of tags.slice(0, 2)) more.append(el('div', {}, `• ${RT_TAG_TEXT[t]}`));
  card.append(more);
  if (tags.length > 2) {
    const rest = el('div', { class: 'b3-info hidden' });
    for (const t of tags.slice(2)) rest.append(el('div', {}, `• ${RT_TAG_TEXT[t]}`));
    const btn = el('button', { class: 'b3-more' }, 'More') as HTMLButtonElement;
    btn.onclick = () => {
      rest.classList.toggle('hidden');
      btn.textContent = rest.classList.contains('hidden') ? 'More' : 'Less';
    };
    card.append(rest, btn);
  }
  const close = el('button', { class: 'btn primary' }, 'Close') as HTMLButtonElement;
  close.onclick = onClose;
  back.onclick = (e) => {
    if (e.target === back) onClose();
  };
  card.append(close);
  back.append(card);
  return back;
}
