import type { TerrainType, UnitType } from '../core/types';

/**
 * Time of day and weather (BattleQuest 3D, Milestone 2). Battles name theirs in
 * content/campaign/conditions.ts; others get a seeded roll. The effects are rules, read by
 * the sim and the combat functions; the renderer reads the same data for its lighting.
 */
export type TimeOfDay = 'dawn' | 'morning' | 'noon' | 'afternoon' | 'dusk';
export type Weather = 'clear' | 'overcast' | 'rain' | 'fog';

export interface Conditions {
  time: TimeOfDay;
  weather: Weather;
  /** Direction the wind blows towards, radians (0 = east, π/2 = south), and its strength 0–1. */
  windDir: number;
  wind: number;
}

export const CONDITION_RULES = {
  rain: {
    /** Guns (RainPenalty): damp powder. */
    gunRanged: 0.5,
    gunReload: 1.5,
    /** Bows and slings: wet strings, slippery hands. */
    ranged: 0.85,
    /** Mud: speed on open and rough ground. */
    mud: 0.85,
    /** Mud: cavalry, chariots and elephants hit softer at impact. */
    mountedImpact: 0.85,
  },
  fog: {
    /** Nobody can shoot further than this (cells). */
    rangeCap: 2.5,
    /** The enemy only reacts to troops this close (cells). */
    sight: 4.5,
  },
  /** Low light at dusk: shorter range. */
  duskRange: 0.85,
  wind: {
    /** Arrows and javelins with a full tailwind / into a full headwind. */
    tail: 1.12,
    head: 0.85,
  },
} as const;

export const CLEAR_NOON: Conditions = { time: 'noon', weather: 'clear', windDir: 0, wind: 0.2 };

/** Seeded conditions for battles that name none (the quick battle). */
export function rollConditions(seed: number): Conditions {
  let t = seed >>> 0;
  const next = () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
  const times: TimeOfDay[] = ['dawn', 'morning', 'morning', 'noon', 'afternoon', 'dusk'];
  const weathers: Weather[] = ['clear', 'clear', 'clear', 'overcast', 'rain', 'fog'];
  return {
    time: times[Math.floor(next() * times.length)]!,
    weather: weathers[Math.floor(next() * weathers.length)]!,
    windDir: next() * Math.PI * 2,
    wind: next(),
  };
}

const isGun = (t: UnitType) => t.tags.includes('RainPenalty');
const mounted = (t: UnitType) => t.category === 'cavalry' || t.category === 'chariot' || t.category === 'elephant';

/** Multiplier on shooting range. */
export function rangeFactor(c: Conditions): number {
  return c.time === 'dusk' ? CONDITION_RULES.duskRange : 1;
}

/** Hard cap on shooting range (fog), in cells. */
export function rangeCap(c: Conditions): number {
  return c.weather === 'fog' ? CONDITION_RULES.fog.rangeCap : Infinity;
}

/** Ranged attack modifiers from the weather (labels shown in the attack preview). */
export function rangedMods(c: Conditions, t: UnitType, shotAngle: number): { label: string; value: number }[] {
  const out: { label: string; value: number }[] = [];
  if (c.weather === 'rain') {
    if (isGun(t)) out.push({ label: 'Rain: damp powder', value: CONDITION_RULES.rain.gunRanged });
    else if (t.category !== 'artillery') out.push({ label: 'Rain', value: CONDITION_RULES.rain.ranged });
  }
  // Wind carries arrows and javelins (not bullets or balls).
  if (!isGun(t) && t.category !== 'artillery' && c.wind > 0.25) {
    const along = Math.cos(shotAngle - c.windDir) * c.wind;
    if (along > 0.3) out.push({ label: 'Tailwind', value: 1 + (CONDITION_RULES.wind.tail - 1) * along });
    else if (along < -0.3) out.push({ label: 'Headwind', value: 1 + (CONDITION_RULES.wind.head - 1) * -along });
  }
  return out;
}

/** Reload time multiplier. */
export function reloadFactor(c: Conditions, t: UnitType): number {
  return c.weather === 'rain' && isGun(t) ? CONDITION_RULES.rain.gunReload : 1;
}

/** Ground speed multiplier (mud). */
export function groundFactor(c: Conditions, terrain: TerrainType, road: boolean): number {
  if (c.weather !== 'rain' || road) return 1;
  return terrain === 'open' || terrain === 'rough' ? CONDITION_RULES.rain.mud : 1;
}

/** Charge impact multiplier (mud slows mounted charges). */
export function impactFactor(c: Conditions, t: UnitType): number {
  return c.weather === 'rain' && mounted(t) ? CONDITION_RULES.rain.mountedImpact : 1;
}

/** How far the enemy AI sees (cells). */
export function sightCells(c: Conditions): number {
  return c.weather === 'fog' ? CONDITION_RULES.fog.sight : Infinity;
}

const TIME_TEXT: Record<TimeOfDay, string> = {
  dawn: 'Dawn',
  morning: 'Morning',
  noon: 'Midday',
  afternoon: 'Afternoon',
  dusk: 'Dusk',
};
const WEATHER_TEXT: Record<Weather, string> = { clear: 'Clear', overcast: 'Overcast', rain: 'Rain', fog: 'Fog' };

/** "Dawn · Rain · Wind from the west", for the briefing and the battle bar. */
export function conditionsText(c: Conditions): string {
  const from = c.windDir + Math.PI;
  const dirs = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];
  const k = ((Math.round(from / (Math.PI / 4)) % 8) + 8) % 8;
  const wind = c.wind < 0.25 ? 'Still air' : `${c.wind > 0.65 ? 'Strong wind' : 'Wind'} from the ${dirs[k]}`;
  return `${TIME_TEXT[c.time]} · ${WEATHER_TEXT[c.weather]} · ${wind}`;
}

/** One-line effect summary for the briefing (the deciding fact first). */
export function conditionsEffect(c: Conditions): string | null {
  if (c.weather === 'rain') return 'Rain: guns misfire, bows weaken, and mud slows feet and charges.';
  if (c.weather === 'fog') return `Fog: nobody shoots beyond ${CONDITION_RULES.fog.rangeCap} squares, and the enemy sees only what is close.`;
  if (c.time === 'dusk') return 'Dusk: poor light shortens every range.';
  if (c.wind > 0.65) return 'Strong wind: arrows fly further with it, and fall short against it.';
  return null;
}
