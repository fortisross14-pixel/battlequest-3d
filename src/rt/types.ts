import type { Formation, Frontage } from './depth';
import type { Conditions } from './conditions';
import type {
  BattleMap,
  BattleResult,
  Cohesion,
  MapEdge,
  Side,
  SkillEffect,
  UnitStatus,
  UnitType,
} from '../core/types';

/** A point in cell coordinates (continuous): x east, y south. Cell (cx, cy) spans [cx, cx+1). */
export interface P2 {
  x: number;
  y: number;
}

export type RtOrder =
  | { kind: 'idle' }
  | { kind: 'move'; to: P2; facing?: number; run: boolean }
  /** Melee units close in and charge; shooters close to range and shoot. */
  | { kind: 'attack'; targetId: string; run: boolean }
  /** Stand and brace. */
  | { kind: 'hold' };

export type Arc = 'front' | 'flank' | 'rear';

export interface RtUnit {
  id: string;
  side: Side;
  type: UnitType;
  x: number;
  y: number;
  /** Facing in radians: 0 = east, π/2 = south (y grows downwards). */
  angle: number;
  strength: number;
  cohesion: Cohesion;
  status: UnitStatus;
  order: RtOrder;
  /** Waypoints still to walk (the last one is the order's goal). */
  path: P2[];
  /** Seconds until the path is recomputed (attack orders chase a moving target). */
  repath: number;
  moving: boolean;
  running: boolean;
  /** Straight-line distance run towards the current charge target. */
  runUp: number;
  /** Enemy ids this unit is in melee with. */
  engaged: string[];
  /** Seconds until the next volley. */
  reload: number;
  /** Seconds standing still (NoMoveAndShoot). */
  still: number;
  ammoUsed: boolean;
  bracing: boolean;
  braceTimer: number;
  /** Damage-taken multiplier from Hold Fast until holdFastUntil. */
  holdFast: number;
  holdFastUntil: number;
  /** Damage taken since the last cohesion test, and the worst arc it came from. */
  dmgWindow: number;
  arcWindow: Arc;
  moraleTimer: number;
  rallyTimer: number;
  fireAtWill: boolean;
  /** Evade units step back from approaching melee troops on their own. */
  skirmish: boolean;
  /** Time until which this unit is evading / breaking off (no new contacts). */
  evadingUntil: number;
  evadeReadyAt: number;
  /** Pair cooldowns: enemy id → time a new charge impact is allowed again. */
  chargeReadyAt: Record<string, number>;
  pursueId: string | null;
  pursueUntil: number;
  /** Speed multiplier and its end (Companion Charge). */
  boost: number;
  boostUntil: number;
  /** Last time it took damage (for the renderer). */
  hitAt: number;
  /** Last time it struck in melee (for the renderer). */
  strikeAt: number;
  startStrength: number;
  /** A move the unit makes on its own (evade, break off, skirmish), ahead of its order. */
  autoPath: P2[];
  autoUntil: number;
  autoFace: number | null;
  /** Time it routed (friends nearby test for a while after). */
  routedAt: number;
  /** Time of its last charge impact (for the renderer). */
  impactAt: number;
  /** 0 fresh – 100 spent (DEPTH.fatigue). */
  fatigue: number;
  formation: Formation;
  frontage: Frontage;
  /** Changing formation until this time: it cannot move and fights at a disadvantage. */
  reformUntil: number;
  /** A reinforcement not yet on the field; it arrives at `arriveAt` at its own position. */
  reserve: boolean;
  arriveAt: number;
  /** Seen by the enemy until this time even if out of sight (it shot or charged). */
  revealedUntil: number;
  /** When the enemy started seeing it (for surprise charges); -1 = unseen. */
  seenSince: number;
}

export interface RtSkill {
  id: string;
  name: string;
  effect: SkillEffect;
  cooldown: number;
  readyAt: number;
}

export interface RtGeneral {
  generalId: string;
  name: string;
  unitId: string;
  commandRadius: number;
  rallyBonus: number;
  skills: RtSkill[];
  lost: boolean;
}

export type RtEffect =
  | { kind: 'holdTheLine'; until: number }
  | { kind: 'flankBoost'; mult: number; until: number };

export interface RtSide {
  name: string;
  edge: MapEdge;
  breakpoint: number;
  general: RtGeneral | null;
  effects: RtEffect[];
}

export type ProjectileKind = 'arrow' | 'javelin' | 'bullet' | 'ball';

export interface PendingHit {
  at: number;
  attackerId: string;
  targetId: string;
  damage: number;
  arc: Arc;
}

export type RtEvent =
  | { type: 'shot'; unitId: string; targetId: string; kind: ProjectileKind; flight: number }
  | { type: 'charge'; unitId: string; targetId: string; arc: Arc; damage: number; taken: number }
  | { type: 'meleeJoined'; a: string; b: string }
  | { type: 'evade'; unitId: string }
  | { type: 'cohesion'; unitId: string; from: Cohesion; to: Cohesion }
  | { type: 'routed'; unitId: string }
  | { type: 'rallied'; unitId: string }
  | { type: 'destroyed'; unitId: string }
  | { type: 'fled'; unitId: string }
  | { type: 'stampede'; unitId: string }
  | { type: 'skill'; side: Side; unitId: string; name: string; targetId?: string }
  | { type: 'generalLost'; side: Side; name: string }
  | { type: 'arrived'; unitId: string }
  | { type: 'surprise'; unitId: string; targetId: string }
  | { type: 'ended'; result: BattleResult };

export interface RtState {
  id: string;
  name: string;
  /** The battle map, with its road layer (`map.roads`). */
  map: BattleMap;
  /** Road centre lines for drawing (cell coordinates). */
  roadLines: P2[][];
  units: RtUnit[];
  sides: Record<Side, RtSide>;
  /** Battle clock in seconds. */
  time: number;
  /** Seconds; at the limit the turnLimitWinner (or nobody) wins. */
  timeLimit: number;
  turnLimitWinner: Side | null;
  pending: PendingHit[];
  /** Time of day and weather (they change ranges, missiles, mud and the enemy's sight). */
  conditions: Conditions;
  result: BattleResult | null;
  rng: number;
  /** Events of the last step(s), drained by the UI. */
  events: RtEvent[];
  /** First rout of the battle, for the results screen. */
  turningPoint: string | null;
  /** Enemy unit ids each side can see right now (line of sight). */
  visible: Record<Side, string[]>;
  nextSight: number;
}

export type RtCommand =
  | { type: 'order'; unitIds: string[]; order: RtOrder; facing?: number }
  | { type: 'formation'; moves: { unitId: string; to: P2; facing: number; run: boolean }[] }
  | { type: 'halt'; unitIds: string[] }
  | { type: 'toggle'; unitIds: string[]; flag: 'fireAtWill' | 'skirmish' | 'run'; value: boolean }
  | { type: 'skill'; side: Side; skillId: string; targetId?: string }
  | { type: 'concede'; side: Side }
  | { type: 'shape'; unitIds: string[]; formation?: Formation; frontage?: Frontage }
  /** Deployment: put a unit at a point (the caller checks the deployment zone). */
  | { type: 'place'; unitId: string; to: P2; facing?: number };

