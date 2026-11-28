import { RULES } from '../core/config';
import { Cohesion, type UnitType } from '../core/types';
import { impactFactor, rangeCap, rangedMods, rangeFactor } from './conditions';
import { DEG, RT } from './config';
import { DEPTH, fatigueTier, formationRules, frontageRules } from './depth';
import { elevationAt, terrainAt } from './terrain';
import type { Arc, P2, RtState, RtUnit } from './types';

/**
 * Real-time damage: the same modifiers as core/combat.ts (GAME_DESIGN 4), measured with
 * continuous facings instead of grid arcs. Previews and the sim both use these functions.
 */

const C = RULES.combat;

export type Role = 'ranged' | 'charge' | 'counter' | 'melee';

export interface Mod {
  label: string;
  value: number;
}

export interface Calc {
  role: Role;
  arc: Arc;
  mods: Mod[];
  expected: number;
}

export function hasTag(u: RtUnit, tag: UnitType['tags'][number]): boolean {
  return u.type.tags.includes(tag);
}

export function isCav(t: UnitType): boolean {
  return t.category === 'cavalry' || t.category === 'chariot';
}

export function isOnMap(u: RtUnit): boolean {
  return u.status === 'active' && !u.reserve;
}

export function isRouted(u: RtUnit): boolean {
  return u.cohesion === Cohesion.Routed;
}

export function isFighting(u: RtUnit): boolean {
  return isOnMap(u) && !isRouted(u);
}

export function dist(a: P2, b: P2): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Wraps an angle to (-π, π]. */
export function wrap(a: number): number {
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a <= -Math.PI) a += 2 * Math.PI;
  return a;
}

export function angleTo(a: P2, b: P2): number {
  return Math.atan2(b.y - a.y, b.x - a.x);
}

/** Where `from` stands relative to `u`'s facing. */
export function arcOf(u: RtUnit, from: P2): Arc {
  // A square has no flanks.
  if (u.formation === 'square') return 'front';
  const d = Math.abs(wrap(angleTo(u, from) - u.angle)) / DEG;
  if (d <= RT.combat.frontArcDeg) return 'front';
  if (d <= RT.combat.flankArcDeg) return 'flank';
  return 'rear';
}

/** Has missile weapons it can use at a distance (pila are a OneShot melee weapon). */
export function canShoot(t: UnitType): boolean {
  return t.stats.ranged > 0 && t.stats.range >= 2 && !t.tags.includes('OneShot');
}

/** Missile troops first: an attack order closes to range and shoots instead of charging. */
export function isShooter(t: UnitType): boolean {
  return canShoot(t) && t.stats.ranged >= Math.max(t.stats.melee, t.stats.impact);
}

export function shootRange(state: RtState, u: RtUnit): number {
  const hill = u.type.category === 'artillery' && elevationAt(state.map, u) > 0;
  const r = (u.type.stats.range + (hill ? C.artilleryHillRangeBonus : 0)) * rangeFactor(state.conditions) + 0.5;
  return Math.min(r, rangeCap(state.conditions));
}

export function flankBoost(state: RtState, side: RtUnit['side']): number {
  return state.sides[side].effects.reduce((m, e) => (e.kind === 'flankBoost' ? m * e.mult : m), 1);
}

function fightTerrain(state: RtState, a: P2, b: P2) {
  const ta = terrainAt(state.map, a);
  const tb = terrainAt(state.map, b);
  return RULES.terrain[tb].roughness > RULES.terrain[ta].roughness ? tb : ta;
}

function effCohesion(state: RtState, u: RtUnit): Cohesion {
  if (RULES.terrain[terrainAt(state.map, u)].countsAsDisrupted && u.cohesion < Cohesion.Disrupted)
    return Cohesion.Disrupted;
  return u.cohesion;
}

function antiCavFront(def: RtUnit, cav: RtUnit): boolean {
  return (
    (hasTag(def, 'AntiCavalry') || hasTag(def, 'AntiCavalryStrong')) &&
    isCav(cav.type) &&
    arcOf(def, cav) === 'front'
  );
}

/** Expected damage `att` deals to `def` (one turn-based hit) in the given role. */
export function damageCalc(
  state: RtState,
  att: RtUnit,
  def: RtUnit,
  role: Role,
  runUp = 0,
): Calc {
  const s = att.type.stats;
  const mods: Mod[] = [];
  const usesImpact = role === 'charge' || (role === 'counter' && antiCavFront(att, def));
  let atk: number;
  if (role === 'ranged') atk = s.ranged;
  else if (role === 'melee') atk = s.melee;
  else if (role === 'charge') atk = s.impact;
  else if (usesImpact) {
    atk = s.impact;
    mods.push({
      label: 'Braced spears vs cavalry',
      value: hasTag(att, 'AntiCavalryStrong')
        ? C.antiCavalry.defenderBonusStrong
        : C.antiCavalry.defenderBonus,
    });
  } else {
    atk = s.melee;
    mods.push({ label: 'Counter at impact', value: C.defenderMeleeOnImpact });
  }
  if (role === 'charge' && antiCavFront(def, att)) {
    mods.push({
      label: 'Charging spears frontally',
      value: hasTag(def, 'AntiCavalryStrong')
        ? C.antiCavalry.chargerPenaltyStrong
        : C.antiCavalry.chargerPenalty,
    });
  }
  if (role === 'melee' && antiCavFront(att, def))
    mods.push({ label: 'Spears vs cavalry', value: C.antiCavalry.meleeBonus });
  if (role === 'melee' && antiCavFront(def, att))
    mods.push({ label: 'Fighting a spear wall', value: C.antiCavalry.meleeCavalryPenalty });
  if (role !== 'ranged') {
    const terrain = fightTerrain(state, att, def);
    const cav = isCav(att.type);
    if (terrain === 'rough') {
      if (cav && usesImpact) mods.push({ label: 'Rough ground', value: C.terrain.roughCavalryImpact });
      if (!usesImpact && hasTag(att, 'RoughTerrainBad'))
        mods.push({ label: 'Rough ground', value: C.terrain.roughHeavyCavalryMelee });
    } else if (terrain === 'forest') {
      if (cav) mods.push({ label: 'Cavalry in woods', value: C.terrain.forestCavalry });
      else if (!usesImpact && att.type.light && att.type.category === 'infantry')
        mods.push({ label: 'Light infantry in woods', value: C.terrain.forestLightInfantryMelee });
    }
  }
  let def_ = def.type.stats.armor * RULES.terrain[terrainAt(state.map, def)].defenderArmor;
  if (role === 'ranged' && hasTag(att, 'ArmorPiercing')) def_ *= C.armorPiercing;
  const arc = arcOf(def, att);
  if (role !== 'ranged' && arc !== 'front') {
    mods.push({ label: arc === 'flank' ? 'Flank attack' : 'Rear attack', value: arc === 'flank' ? C.flank : C.rear });
    if (hasTag(def, 'FlankVulnerable')) mods.push({ label: 'Flank-vulnerable', value: C.flankVulnerable });
    const boost = flankBoost(state, att.side);
    if (boost !== 1) mods.push({ label: 'General: flank attack', value: boost });
  }
  if ((role === 'counter' || role === 'melee') && arcOf(att, def) !== 'front')
    mods.push({ label: 'Struck in the flank', value: C.flankedStrikeBack });
  if (role === 'charge' && hasTag(att, 'Charge') && runUp >= RT.contact.fullGallopCells && !antiCavFront(def, att))
    mods.push({ label: 'Full gallop', value: C.chargeMomentum });
  if (role !== 'ranged') {
    if (hasTag(def, 'ScaresHorses') && isCav(att.type))
      mods.push({ label: 'Horses fear elephants', value: C.scaresHorses.horseVsElephant });
    if (hasTag(att, 'ScaresHorses') && isCav(def.type))
      mods.push({ label: 'Elephants vs horses', value: C.scaresHorses.elephantVsHorse });
  }
  // Stakes and ditches stop a charge; marsh bogs it down (BattleQuest 3D terrain).
  if (role === 'charge' && terrainAt(state.map, def) === 'fieldworks')
    mods.push({ label: 'Stakes and ditch', value: isCav(att.type) ? 0.4 : 0.6 });
  if (role === 'charge' && (terrainAt(state.map, def) === 'marsh' || terrainAt(state.map, att) === 'marsh'))
    mods.push({ label: 'Marsh', value: 0.6 });
  if ((role === 'melee' || role === 'counter') && hasTag(att, 'HelplessInMelee'))
    mods.push({ label: 'Guns in melee', value: 0.3 });
  if (role === 'charge' && hasTag(att, 'Scythed') && def.type.category === 'infantry')
    mods.push({ label: 'Scythed wheels', value: C.scythed });
  if (elevationAt(state.map, att) > elevationAt(state.map, def)) mods.push({ label: 'Uphill', value: C.uphill });
  if (role === 'ranged') mods.push(...rangedMods(state.conditions, att.type, angleTo(att, def)));
  if (role === 'charge' && impactFactor(state.conditions, att.type) !== 1)
    mods.push({ label: 'Mud', value: impactFactor(state.conditions, att.type) });
  if (role === 'ranged' && RULES.terrain[terrainAt(state.map, def)].cover)
    mods.push({ label: 'Target in cover', value: C.coverVsRanged });
  if (def.bracing) mods.push({ label: 'Target braced', value: C.bracing });
  if (def.holdFast !== 1) mods.push({ label: 'Target holds fast', value: def.holdFast });
  // Fatigue, formation and frontage (Milestone 3).
  const tired = fatigueTier(att.fatigue);
  if (tired.mult !== 1 && role !== 'ranged') mods.push({ label: tired.name, value: tired.mult });
  const af = formationRules(att);
  if (role === 'ranged' && af.ranged !== 1) mods.push({ label: att.formation === 'column' ? 'In column' : 'In square', value: af.ranged });
  if (role !== 'ranged' && af.melee !== 1) mods.push({ label: att.formation === 'column' ? 'In column' : 'In square', value: af.melee });
  const fr = frontageRules(att);
  if (role !== 'ranged' && fr.melee !== 1) mods.push({ label: att.frontage === 'wide' ? 'Wide frontage' : 'Deep files', value: fr.melee });
  if (att.reformUntil > state.time && role !== 'ranged') mods.push({ label: 'Changing formation', value: 0.8 });
  const df = formationRules(def);
  if (role === 'ranged' && df.rangedTaken !== 1) mods.push({ label: 'Target in square', value: df.rangedTaken });
  if (role !== 'ranged' && arc !== 'front') {
    const taken = df.flankTaken * frontageRules(def).flankTaken;
    if (taken !== 1) mods.push({ label: def.formation === 'column' ? 'Column caught' : 'Thin line', value: taken });
  }
  if (role === 'charge' && def.formation === 'shieldwall' && arc === 'front')
    mods.push({ label: 'Shield wall', value: DEPTH.formation.shieldwallVsCharge });
  if (role !== 'ranged' && def.formation === 'square' && isCav(att.type))
    mods.push({ label: 'Cavalry vs square', value: DEPTH.formation.squareVsCavalry });
  const coh = effCohesion(state, att);
  if (coh === Cohesion.Disrupted) mods.push({ label: 'Disrupted', value: C.disrupted });
  if (coh >= Cohesion.Fragmented) mods.push({ label: 'Fragmented', value: C.fragmented });
  const scale = C.strengthScaleMin + (1 - C.strengthScaleMin) * (att.strength / 100);
  if (scale < 1) mods.push({ label: 'Attacker losses', value: scale });
  if (role === 'ranged' && dist(att, def) > shootRange(state, att) / 2)
    mods.push({ label: 'Long range', value: C.longRange });
  const product = mods.reduce((p, m) => p * m.value, 1);
  const expected = atk <= 0 ? 0 : C.base * (atk / (atk + def_)) * product;
  return { role, arc, mods, expected };
}

/** Woods block sight unless the shooter is higher; ground higher than both ends blocks. */
export function lineOfSight(state: RtState, a: P2, b: P2): boolean {
  const ea = elevationAt(state.map, a);
  const eb = elevationAt(state.map, b);
  const d = dist(a, b);
  const n = Math.ceil(d / 0.33);
  const ca = { x: Math.floor(a.x), y: Math.floor(a.y) };
  const cb = { x: Math.floor(b.x), y: Math.floor(b.y) };
  for (let i = 1; i < n; i++) {
    const p = { x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n };
    const c = { x: Math.floor(p.x), y: Math.floor(p.y) };
    if ((c.x === ca.x && c.y === ca.y) || (c.x === cb.x && c.y === cb.y)) continue;
    const e = elevationAt(state.map, p);
    if (e > Math.max(ea, eb)) return false;
    if (RULES.terrain[terrainAt(state.map, p)].blocksLos && !(ea > e)) return false;
  }
  return true;
}

/** Why `u` can't shoot `t` right now, or null if it can. */
export function shotProblem(state: RtState, u: RtUnit, t: RtUnit): string | null {
  if (!canShoot(u.type)) return 'No missile weapons.';
  if (!isOnMap(t) || t.side === u.side) return 'Not a target.';
  if (u.engaged.length) return 'In melee.';
  if (!state.visible[u.side].includes(t.id)) return 'Not seen.';
  if (dist(u, t) > shootRange(state, u)) return 'Out of range.';
  if (Math.abs(wrap(angleTo(u, t) - u.angle)) > RT.combat.shootArcDeg * DEG) return 'Not in front.';
  if (!lineOfSight(state, u, t)) return 'No line of sight.';
  return null;
}
