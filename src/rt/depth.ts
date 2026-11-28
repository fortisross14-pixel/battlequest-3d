import type { Side, UnitType } from '../core/types';
import type { Conditions } from './conditions';
import type { RtUnit } from './types';

/**
 * Milestone 3 rules: fatigue, formations and frontage, sight. Numbers live in DEPTH; the sim,
 * the combat functions, the AI and the UI all read them from here.
 */

export type Formation = 'line' | 'column' | 'square' | 'shieldwall';
export type Frontage = 'wide' | 'normal' | 'deep';

export const DEPTH = {
  fatigue: {
    /** Gained per second. */
    running: 1.5,
    walking: 0.2,
    melee: 0.8,
    /** Lost per second standing still out of melee (rain: ×0.7). */
    rest: 1.0,
    rainRest: 0.7,
    /** [threshold, name, combat and speed multiplier, extra cohesion-test chance]. */
    tiers: [
      [0, 'Fresh', 1, 0],
      [35, 'Winded', 0.95, 0],
      [65, 'Tired', 0.85, 0.05],
      [85, 'Exhausted', 0.7, 0.1],
    ] as [number, string, number, number][],
    /** At or above this, a unit cannot run. */
    noRun: 85,
  },
  formation: {
    /** Seconds to change formation (Formations-tag troops are drilled: faster). */
    reform: 4,
    reformDrilled: 1.5,
    line: { speed: 1, melee: 1, ranged: 1, flankTaken: 1, rangedTaken: 1, morale: 0 },
    column: { speed: 1.2, melee: 0.75, ranged: 0.4, flankTaken: 1.25, rangedTaken: 1, morale: 0 },
    square: { speed: 0.35, melee: 0.9, ranged: 0.6, flankTaken: 1, rangedTaken: 1.3, morale: 0 },
    /** Locked shields (Age 3 on): slow, steady, hard to shoot or charge from the front. */
    shieldwall: { speed: 0.5, melee: 0.95, ranged: 0.6, flankTaken: 1.2, rangedTaken: 0.6, morale: -0.08 },
    /** A charge into the front of a shield wall. */
    shieldwallVsCharge: 0.75,
    /** Cavalry charging or fighting a square. */
    squareVsCavalry: 0.5,
  },
  frontage: {
    wide: { melee: 1.1, flankTaken: 1.2, morale: 0 },
    normal: { melee: 1, flankTaken: 1, morale: 0 },
    /** Deep files: steadier (cohesion tests less likely) but fewer men fighting. */
    deep: { melee: 0.92, flankTaken: 1, morale: -0.06 },
  },
  sight: {
    /** Cells a unit sees on a clear day. */
    base: 9,
    dawn: 7,
    dusk: 6,
    rain: 6.5,
    fog: 4.5,
    /** Troops standing in woods are seen only this close (unless they just shot or charged). */
    woods: 2.5,
    /** Seconds a unit stays seen after it shoots or charges. */
    revealed: 6,
    /** Seconds between sight updates. */
    every: 0.5,
    /** A charge by a unit the enemy saw for less than this is a surprise. */
    surpriseSeconds: 3,
    /** Extra cohesion-test chance for a unit hit by a surprise charge. */
    surpriseMorale: 0.2,
  },
} as const;

export function fatigueTier(f: number): { name: string; mult: number; morale: number } {
  let t = DEPTH.fatigue.tiers[0]!;
  for (const tier of DEPTH.fatigue.tiers) if (f >= tier[0]) t = tier;
  return { name: t[1], mult: t[2], morale: t[3] };
}

/** Formations a unit type can take. */
export function formationsOf(t: UnitType): Formation[] {
  // Shield walls: heavy foot that fights hand to hand (not missile troops or guns).
  if (t.category === 'infantry' && !t.light && t.stats.melee >= t.stats.ranged)
    return ['line', 'column', 'square', 'shieldwall'];
  if (t.category === 'infantry' && !t.light) return ['line', 'column', 'square'];
  if (t.category === 'infantry' || t.category === 'cavalry') return ['line', 'column'];
  return ['line'];
}

export function reformSeconds(t: UnitType): number {
  return t.tags.includes('Formations') ? DEPTH.formation.reformDrilled : DEPTH.formation.reform;
}

export function formationRules(u: RtUnit) {
  return DEPTH.formation[u.formation];
}

export function frontageRules(u: RtUnit) {
  return DEPTH.frontage[u.formation === 'line' ? u.frontage : 'normal'];
}

/** How far a side's troops see under these conditions (cells). */
export function sightRange(c: Conditions): number {
  const S = DEPTH.sight;
  let r: number = S.base;
  if (c.time === 'dawn') r = Math.min(r, S.dawn);
  if (c.time === 'dusk') r = Math.min(r, S.dusk);
  if (c.weather === 'rain') r = Math.min(r, S.rain);
  if (c.weather === 'fog') r = Math.min(r, S.fog);
  return r;
}

export const FATIGUE_SIDE_NOTE: Record<Side, string> = { blue: 'your', red: 'enemy' };
