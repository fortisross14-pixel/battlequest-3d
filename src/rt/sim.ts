import { RULES } from '../core/config';
import { nextRandom, randomRange } from '../core/rng';
import { createBattleState, type Scenario } from '../core/state';
import { Cohesion, SIDES, otherSide, type Dir, type Side } from '../core/types';
import {
  angleTo,
  damageCalc,
  dist,
  hasTag,
  isCav,
  isFighting,
  isOnMap,
  isRouted,
  isShooter,
  canShoot,
  shotProblem,
  lineOfSight,
  shootRange,
  wrap,
  arcOf,
  type Calc,
} from './combat';
import { DEG, RT } from './config';
import { CLEAR_NOON, groundFactor, reloadFactor, type Conditions } from './conditions';
import { DEPTH, fatigueTier, formationRules, formationsOf, frontageRules, reformSeconds, sightRange } from './depth';
import { generateRoads } from './roads';
import { canEnter, cellOf, elevationAt, findPath, onRoad, speedAt, terrainAt } from './terrain';
import type {
  Arc,
  P2,
  ProjectileKind,
  RtCommand,
  RtEvent,
  RtGeneral,
  RtSide,
  RtState,
  RtUnit,
} from './types';

/**
 * The real-time battle simulation (BattleQuest 3D). Pure and deterministic: a fixed step,
 * the seeded RNG, no DOM and no timers. The UI and the AI change it only through
 * `applyCommand`; `step` advances the clock by RT.dt and appends events to `state.events`.
 */

export const dirToAngle = (d: Dir): number => ((d - 2) * Math.PI) / 4;

// ---------- Creation ----------

export function createRtBattle(
  sc: Scenario,
  opts: { timeLimit?: number; conditions?: Conditions; arrivals?: Record<string, number> } = {},
): RtState {
  // The turn-based setup applies the generals' traits and builds their skill lists.
  const base = createBattleState(sc);
  const units: RtUnit[] = base.units.map((u) => ({
    id: u.id,
    side: u.side,
    type: u.type,
    x: u.x + 0.5,
    y: u.y + 0.5,
    angle: dirToAngle(u.facing),
    strength: u.strength,
    cohesion: u.cohesion,
    status: 'active',
    order: { kind: 'idle' },
    path: [],
    repath: 0,
    moving: false,
    running: false,
    runUp: 0,
    engaged: [],
    reload: 1 + (u.id.length % 3) * 0.4,
    still: 5,
    ammoUsed: false,
    bracing: false,
    braceTimer: 0,
    holdFast: 1,
    holdFastUntil: 0,
    dmgWindow: 0,
    arcWindow: 'front',
    moraleTimer: 0,
    rallyTimer: 0,
    fireAtWill: true,
    skirmish: true,
    evadingUntil: 0,
    evadeReadyAt: 0,
    chargeReadyAt: {},
    pursueId: null,
    pursueUntil: 0,
    boost: 1,
    boostUntil: 0,
    hitAt: -99,
    strikeAt: -99,
    startStrength: u.strength,
    autoPath: [],
    autoUntil: 0,
    autoFace: null,
    routedAt: -99,
    impactAt: -99,
    fatigue: 0,
    formation: 'line',
    frontage: 'normal',
    reformUntil: 0,
    reserve: opts.arrivals?.[u.id] !== undefined,
    arriveAt: opts.arrivals?.[u.id] ?? 0,
    revealedUntil: 0,
    seenSince: -1,
  }));
  const side = (id: Side): RtSide => {
    const s = base.sides[id];
    const g = s.general;
    const general: RtGeneral | null = g
      ? {
          generalId: g.generalId,
          name: g.name,
          unitId: g.unitId,
          commandRadius: g.commandRadius,
          rallyBonus: g.rallyBonus,
          lost: false,
          skills: g.skills.map((k) => ({
            id: k.id,
            name: k.name,
            effect: k.effect,
            cooldown: k.cooldown * RT.skillTurnSeconds,
            readyAt: 0,
          })),
        }
      : null;
    return {
      name: s.name,
      edge: s.edge,
      breakpoint: s.breakpoint,
      general,
      // Permanent flank traits come through as effects with a huge expiry.
      effects: s.effects.map((e) =>
        e.kind === 'flankBoost'
          ? { kind: 'flankBoost' as const, mult: e.mult, until: 1e9 }
          : { kind: 'holdTheLine' as const, until: 1e9 },
      ),
    };
  };
  const roads = generateRoads(base.map);
  const map = { ...base.map, roads: roads.cells };
  const state: RtState = {
    id: sc.id,
    name: sc.name,
    map,
    roadLines: roads.lines,
    units,
    sides: { blue: side('blue'), red: side('red') },
    time: 0,
    timeLimit: opts.timeLimit ?? sc.turnLimit * RT.clockTurnSeconds,
    turnLimitWinner: base.turnLimitWinner,
    pending: [],
    result: null,
    rng: base.rng,
    events: [],
    turningPoint: null,
    conditions: opts.conditions ?? CLEAR_NOON,
    visible: { blue: [], red: [] },
    nextSight: 0,
  };
  updateSight(state);
  return state;
}

// ---------- Queries ----------

export function unitById(s: RtState, id: string): RtUnit | undefined {
  return s.units.find((u) => u.id === id);
}

export function generalUnitOf(s: RtState, side: Side): RtUnit | undefined {
  const g = s.sides[side].general;
  return g && !g.lost ? unitById(s, g.unitId) : undefined;
}

export function inCommandRadius(s: RtState, u: RtUnit): boolean {
  const g = s.sides[u.side].general;
  if (!g || g.lost) return false;
  const gu = unitById(s, g.unitId);
  if (!gu || !isFighting(gu)) return false;
  return dist(gu, u) <= g.commandRadius + 0.5;
}

export function armyCost(s: RtState, side: Side): number {
  return s.units.filter((u) => u.side === side).reduce((t, u) => t + u.type.stats.cost, 0);
}

export function lostCost(s: RtState, side: Side): number {
  return s.units
    .filter((u) => u.side === side && (u.status !== 'active' || isRouted(u)))
    .reduce((t, u) => t + u.type.stats.cost, 0);
}

export function lostFraction(s: RtState, side: Side): number {
  return lostCost(s, side) / Math.max(1, armyCost(s, side));
}

export function isArmyBroken(s: RtState, side: Side): boolean {
  if (s.sides[side].general?.lost) return true;
  const total = armyCost(s, side);
  return total > 0 && lostCost(s, side) / total >= s.sides[side].breakpoint;
}

/** The turn of the turn-based rules this moment of the clock counts as (bonus conditions). */
export function clockTurn(s: RtState): number {
  return Math.max(1, Math.ceil(s.time / RT.clockTurnSeconds));
}

export function baseSpeed(u: RtUnit): number {
  return (u.type.stats.mp / RT.movement.mpPerCell / RT.turnSeconds) * RT.movement.speedScale;
}

function turnRate(u: RtUnit): number {
  const r = RT.movement.turnRate;
  if (hasTag(u, 'FrontOnly')) return r.frontOnly * DEG;
  if (hasTag(u, 'LightTurn') || u.type.light) return r.light * DEG;
  return r[u.type.category] * DEG;
}

function holdsTheLine(s: RtState, u: RtUnit): boolean {
  return s.sides[u.side].effects.some((e) => e.kind === 'holdTheLine') && inCommandRadius(s, u);
}

const label = (_s: RtState, u: RtUnit) => `${u.side === 'blue' ? 'Your' : 'Enemy'} ${u.type.name}`;

// ---------- Commands ----------

export type CommandOutcome = { ok: true } | { ok: false; reason: string };

function controllable(s: RtState, id: string): RtUnit | string {
  const u = unitById(s, id);
  if (!u) return 'No such unit.';
  if (!isOnMap(u)) return 'That unit has left the battle.';
  if (isRouted(u)) return 'Routed units are out of control.';
  return u;
}

function setMove(s: RtState, u: RtUnit, to: P2, facing: number | undefined, run: boolean): string | null {
  const path = findPath(s.map, u.type, u, to);
  if (!path.length) return 'That unit cannot get there.';
  u.order = { kind: 'move', to: path[path.length - 1]!, facing, run };
  u.path = path;
  u.bracing = false;
  u.braceTimer = 0;
  u.pursueId = null;
  return null;
}

export function applyCommand(s: RtState, cmd: RtCommand): CommandOutcome {
  if (s.result && cmd.type !== 'place') return { ok: false, reason: 'The battle is over.' };
  switch (cmd.type) {
    case 'order': {
      let last: string | null = null;
      for (const id of cmd.unitIds) {
        const u = controllable(s, id);
        if (typeof u === 'string') {
          last = u;
          continue;
        }
        const o = cmd.order;
        if (o.kind === 'move') {
          last = setMove(s, u, o.to, o.facing ?? cmd.facing, o.run);
        } else if (o.kind === 'attack') {
          const t = unitById(s, o.targetId);
          if (!t || !isOnMap(t) || t.side === u.side) {
            last = 'Not a valid target.';
            continue;
          }
          u.order = { kind: 'attack', targetId: t.id, run: o.run };
          u.path = [];
          u.repath = 0;
          u.bracing = false;
          u.braceTimer = 0;
          u.pursueId = null;
        } else if (o.kind === 'hold') {
          u.order = { kind: 'hold' };
          u.path = [];
          u.pursueId = null;
        } else {
          u.order = { kind: 'idle' };
          u.path = [];
        }
      }
      return last && cmd.unitIds.length === 1 ? { ok: false, reason: last } : { ok: true };
    }
    case 'formation': {
      let fail: string | null = null;
      for (const m of cmd.moves) {
        const u = controllable(s, m.unitId);
        if (typeof u === 'string') continue;
        fail = setMove(s, u, m.to, m.facing, m.run) ?? fail;
      }
      return fail && cmd.moves.length === 1 ? { ok: false, reason: fail } : { ok: true };
    }
    case 'halt':
      for (const id of cmd.unitIds) {
        const u = controllable(s, id);
        if (typeof u === 'string') continue;
        u.order = { kind: 'idle' };
        u.path = [];
        u.pursueId = null;
      }
      return { ok: true };
    case 'toggle':
      for (const id of cmd.unitIds) {
        const u = unitById(s, id);
        if (!u) continue;
        if (cmd.flag === 'fireAtWill') u.fireAtWill = cmd.value;
        else if (cmd.flag === 'skirmish') u.skirmish = cmd.value;
        else if (u.order.kind === 'move' || u.order.kind === 'attack') u.order.run = cmd.value;
      }
      return { ok: true };
    case 'skill':
      return useSkill(s, cmd.side, cmd.skillId, cmd.targetId);
    case 'shape': {
      let fail: string | null = null;
      for (const id of cmd.unitIds) {
        const u = controllable(s, id);
        if (typeof u === 'string') continue;
        if (cmd.formation && cmd.formation !== u.formation) {
          if (!formationsOf(u.type).includes(cmd.formation)) {
            fail = `${u.type.name} cannot form a ${cmd.formation}.`;
            continue;
          }
          if (u.engaged.length) {
            fail = 'Units in melee cannot change formation.';
            continue;
          }
          u.formation = cmd.formation;
          u.reformUntil = s.time + reformSeconds(u.type);
          u.bracing = false;
        }
        if (cmd.frontage) u.frontage = cmd.frontage;
      }
      return fail && cmd.unitIds.length === 1 ? { ok: false, reason: fail } : { ok: true };
    }
    case 'concede':
      endBattle(s, { winner: otherSide(cmd.side), reason: 'conceded', broken: [cmd.side] });
      return { ok: true };
    case 'place': {
      const u = unitById(s, cmd.unitId);
      if (!u) return { ok: false, reason: 'No such unit.' };
      const c = cellOf(cmd.to);
      if (!canEnter(s.map, u.type, c.x, c.y)) return { ok: false, reason: 'Troops cannot stand there.' };
      const blocked = s.units.some((o) => o !== u && isOnMap(o) && dist(o, cmd.to) < RT.contact.spacingCells);
      if (blocked) return { ok: false, reason: 'Too close to another unit.' };
      u.x = cmd.to.x;
      u.y = cmd.to.y;
      if (cmd.facing !== undefined) u.angle = cmd.facing;
      return { ok: true };
    }
  }
}

export function skillNeedsTarget(kind: string): boolean {
  return kind === 'rally' || kind === 'holdFast';
}

export function validSkillTarget(s: RtState, side: Side, kind: string, t: RtUnit): boolean {
  if (t.side !== side || !isOnMap(t) || !inCommandRadius(s, t)) return false;
  if (kind === 'rally') return isRouted(t);
  if (kind === 'holdFast') return isFighting(t);
  return false;
}

function useSkill(s: RtState, side: Side, skillId: string, targetId?: string): CommandOutcome {
  const g = s.sides[side].general;
  const gu = generalUnitOf(s, side);
  if (!g || !gu || !isFighting(gu)) return { ok: false, reason: 'Your general is not on the field.' };
  const sk = g.skills.find((k) => k.id === skillId);
  if (!sk) return { ok: false, reason: 'Unknown skill.' };
  if (s.time < sk.readyAt) return { ok: false, reason: `${sk.name} is ready in ${Math.ceil(sk.readyAt - s.time)} s.` };
  const e = sk.effect;
  let target: RtUnit | undefined;
  if (skillNeedsTarget(e.kind)) {
    target = targetId ? unitById(s, targetId) : undefined;
    if (!target || !validSkillTarget(s, side, e.kind, target))
      return {
        ok: false,
        reason: e.kind === 'rally' ? 'Pick a routed unit inside the command radius.' : 'Pick one of your units inside the command radius.',
      };
  }
  sk.readyAt = s.time + sk.cooldown;
  s.events.push({ type: 'skill', side, unitId: gu.id, name: sk.name, targetId: target?.id });
  const inRadius = s.units.filter((u) => u.side === side && isOnMap(u) && inCommandRadius(s, u));
  switch (e.kind) {
    case 'rally':
      setCohesion(s, target!, Cohesion.Disrupted);
      target!.order = { kind: 'idle' };
      target!.path = [];
      s.events.push({ type: 'rallied', unitId: target!.id });
      break;
    case 'holdFast':
      target!.holdFast = e.damageTaken;
      target!.holdFastUntil = s.time + RT.holdFastSeconds;
      break;
    case 'heal':
      for (const u of inRadius) if (isFighting(u)) u.strength = Math.min(100, u.strength + e.amount);
      break;
    case 'cohesionUp':
      for (const u of inRadius)
        if (isFighting(u) && u.cohesion > Cohesion.Steady) setCohesion(s, u, (u.cohesion - 1) as Cohesion);
      break;
    case 'holdTheLine':
      s.sides[side].effects.push({ kind: 'holdTheLine', until: s.time + e.turns * RT.skillTurnSeconds });
      break;
    case 'flankBoost':
      s.sides[side].effects.push({ kind: 'flankBoost', mult: e.mult, until: s.time + e.turns * RT.skillTurnSeconds });
      break;
    case 'chargeAgain':
      for (const u of s.units) {
        if (u.side !== side || !isFighting(u) || u.engaged.length) continue;
        if (u !== gu && !(isCav(u.type) && dist(u, gu) <= 1.8)) continue;
        u.boost = RT.chargeAgainSpeed;
        u.boostUntil = s.time + RT.skillTurnSeconds * e.mpFraction;
        u.chargeReadyAt = {};
      }
      break;
  }
  return { ok: true };
}

// ---------- Morale ----------

function setCohesion(s: RtState, u: RtUnit, to: Cohesion): void {
  if (u.cohesion === to) return;
  s.events.push({ type: 'cohesion', unitId: u.id, from: u.cohesion, to });
  u.cohesion = to;
}

function friendRoutedNearby(s: RtState, u: RtUnit): boolean {
  return s.units.some(
    (f) =>
      f !== u &&
      f.side === u.side &&
      s.time - f.routedAt < RT.morale.testSeconds &&
      dist(f, u) <= RT.morale.neighbourCells,
  );
}

function cohesionTest(s: RtState, u: RtUnit, damage: number, arc: Arc, adjacentRout: boolean, surprise = 0): void {
  if (!isFighting(u)) return;
  const R = RULES.morale;
  let p = R.baseChance + R.damageFactor * (damage / 100);
  if (arc === 'flank') p += R.flank;
  if (arc === 'rear') p += R.rear;
  if (adjacentRout) p += R.adjacentRout;
  if (u.strength < R.lowStrengthThreshold) p += R.lowStrength;
  p -= R.perMorale * u.type.stats.morale;
  p += fatigueTier(u.fatigue).morale + frontageRules(u).morale + formationRules(u).morale + surprise;
  if (inCommandRadius(s, u)) p -= R.commandRadius;
  p = Math.min(R.maxChance, Math.max(0, p));
  if (nextRandom(s) >= p) return;
  if (u.cohesion >= Cohesion.Disrupted && holdsTheLine(s, u)) return;
  if (u.cohesion + 1 >= Cohesion.Routed) routUnit(s, u);
  else setCohesion(s, u, (u.cohesion + 1) as Cohesion);
}

function checkGeneralLoss(s: RtState, u: RtUnit): void {
  const g = s.sides[u.side].general;
  if (!g || g.lost || g.unitId !== u.id) return;
  g.lost = true;
  s.events.push({ type: 'generalLost', side: u.side, name: g.name });
}

function neighbours(s: RtState, u: RtUnit): void {
  const stampede = hasTag(u, 'Stampede');
  if (stampede) s.events.push({ type: 'stampede', unitId: u.id });
  for (const f of s.units) {
    if (f === u || f.side !== u.side || !isFighting(f) || dist(f, u) > RT.morale.neighbourCells) continue;
    if (!stampede) cohesionTest(s, f, 0, 'front', true);
    else afterDamage(s, f, takeDamage(f, RULES.combat.stampedeDamage, s), 'front');
  }
}

function routUnit(s: RtState, u: RtUnit): void {
  if (!isFighting(u)) return;
  for (const id of u.engaged) {
    const o = unitById(s, id);
    if (o && hasTag(o, 'Pursue') && isFighting(o)) {
      o.pursueId = u.id;
      o.pursueUntil = s.time + RT.morale.pursueSeconds;
    }
  }
  setCohesion(s, u, Cohesion.Routed);
  u.bracing = false;
  u.order = { kind: 'idle' };
  u.path = [];
  u.autoPath = [];
  u.routedAt = s.time;
  u.repath = 0;
  s.events.push({ type: 'routed', unitId: u.id });
  if (!s.turningPoint) s.turningPoint = `${formatClock(s.time)}: ${label(s, u)} routed!`;
  checkGeneralLoss(s, u);
  neighbours(s, u);
}

function destroyUnit(s: RtState, u: RtUnit, caught: boolean): void {
  if (!isOnMap(u)) return;
  const wasFighting = isFighting(u);
  u.status = 'destroyed';
  if (!caught) u.strength = 0;
  s.events.push({ type: 'destroyed', unitId: u.id });
  checkGeneralLoss(s, u);
  if (wasFighting) {
    u.routedAt = s.time;
    neighbours(s, u);
  }
}

function takeDamage(u: RtUnit, amount: number, s: RtState): number {
  const dealt = Math.min(u.strength, amount);
  u.strength -= dealt;
  if (dealt > 0) u.hitAt = s.time;
  return dealt;
}

/** Destruction at 0, rout at 25 or less, otherwise a cohesion test for this hit. */
function afterDamage(s: RtState, u: RtUnit, damage: number, arc: Arc, surprise = 0): void {
  if (!isOnMap(u) || damage <= 0) return;
  if (u.strength <= 0.5) destroyUnit(s, u, false);
  else if (isRouted(u)) return;
  else if (u.strength <= RULES.morale.autoRoutStrength) routUnit(s, u);
  else cohesionTest(s, u, damage, arc, friendRoutedNearby(s, u), surprise);
}

// ---------- Step ----------

export function formatClock(t: number): string {
  const m = Math.floor(t / 60);
  const sec = Math.floor(t % 60);
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

function endBattle(
  s: RtState,
  r: { winner: Side | null; reason: NonNullable<RtState['result']>['reason']; broken: Side[] },
): void {
  if (s.result) return;
  s.result = { ...r, turn: clockTurn(s) };
  s.events.push({ type: 'ended', result: s.result });
}

function checkVictory(s: RtState): void {
  if (s.result) return;
  const broken = SIDES.filter((side) => isArmyBroken(s, side));
  // A general with enemy troops close by when the army breaks is captured in the rout.
  for (const side of broken) {
    const g = s.sides[side].general;
    const gu = generalUnitOf(s, side);
    if (!g || g.lost || !gu || !isOnMap(gu)) continue;
    const caught = s.units.some((e) => e.side !== side && isFighting(e) && dist(e, gu) <= RT.contact.captureCells);
    if (caught) {
      g.lost = true;
      s.events.push({ type: 'generalLost', side, name: g.name });
    }
  }
  if (broken.length) {
    endBattle(s, {
      winner: broken.length === 1 ? otherSide(broken[0]!) : null,
      reason: broken.some((b) => s.sides[b].general?.lost) ? 'generalFell' : 'armyBroken',
      broken,
    });
    return;
  }
  if (s.time >= s.timeLimit) {
    const w = s.turnLimitWinner;
    endBattle(s, { winner: w, reason: w ? 'heldOut' : 'turnLimit', broken: [] });
  }
}

function projectileOf(u: RtUnit): ProjectileKind {
  const sym = u.type.symbol;
  if (sym === 'artillery') return 'ball';
  if (sym === 'gun') return 'bullet';
  if (sym === 'skirmisher' || hasTag(u, 'OneShot')) return 'javelin';
  return 'arrow';
}

function rotateToward(u: RtUnit, target: number, rate: number, dt: number): boolean {
  const d = wrap(target - u.angle);
  const m = rate * dt;
  if (Math.abs(d) <= m) {
    u.angle = target;
    return true;
  }
  u.angle = wrap(u.angle + Math.sign(d) * m);
  return false;
}

function speedOf(s: RtState, u: RtUnit, run: boolean): number {
  if (!canRun(u)) run = false;
  let v = baseSpeed(u) * speedAt(s.map, u.type, u) * groundFactor(s.conditions, terrainAt(s.map, u), onRoad(s.map, Math.floor(u.x), Math.floor(u.y)));
  if (v <= 0) v = baseSpeed(u) * 0.3;
  if (run) v *= RT.movement.runMultiplier;
  if (isRouted(u)) v *= RT.movement.routMultiplier;
  else if (u.cohesion >= Cohesion.Fragmented) v *= RT.movement.fragmentedMultiplier;
  if (u.boostUntil > s.time) v *= u.boost;
  v *= formationRules(u).speed * fatigueTier(u.fatigue).mult;
  if (u.formation === 'column' && onRoad(s.map, Math.floor(u.x), Math.floor(u.y))) v *= 1.1;
  return v;
}

/** Moves towards a point; returns true on arrival. */
function walk(s: RtState, u: RtUnit, wp: P2, run: boolean, opts: { backwards?: boolean } = {}): boolean {
  const dt = RT.dt;
  const d = dist(u, wp);
  if (d < RT.movement.arriveCells) return true;
  const want = angleTo(u, wp);
  let v = speedOf(s, u, run);
  if (opts.backwards) {
    v *= RT.movement.backwardsMultiplier;
  } else {
    rotateToward(u, want, turnRate(u), dt);
    const off = Math.abs(wrap(want - u.angle));
    if (off > RT.movement.walkWhileTurningDeg * DEG) v *= 0.15;
    else v *= 0.55 + 0.45 * Math.cos(off);
  }
  // Climbing is slower.
  const ahead = { x: u.x + Math.cos(want) * 0.3, y: u.y + Math.sin(want) * 0.3 };
  if (elevationAt(s.map, ahead) > elevationAt(s.map, u)) v *= RT.movement.uphillMultiplier;
  const stepLen = Math.min(d, v * dt);
  const nx = u.x + Math.cos(want) * stepLen;
  const ny = u.y + Math.sin(want) * stepLen;
  if (tryPlace(s, u, nx, ny)) {
    u.moving = true;
    u.running = run;
    return false;
  }
  if (tryPlace(s, u, nx, u.y) || tryPlace(s, u, u.x, ny)) {
    u.moving = true;
    u.running = run;
  } else {
    u.repath = 0;
  }
  return false;
}

function tryPlace(s: RtState, u: RtUnit, x: number, y: number): boolean {
  const fx = Math.floor(x);
  const fy = Math.floor(y);
  const routing = isRouted(u);
  if (!routing && (x < 0.2 || y < 0.2 || x > s.map.width - 0.2 || y > s.map.height - 0.2)) return false;
  if (fx >= 0 && fy >= 0 && fx < s.map.width && fy < s.map.height) {
    if (!canEnter(s.map, u.type, fx, fy)) return false;
    const from = cellOf(u);
    if (from.x !== fx || from.y !== fy) {
      const dx = Math.sign(fx - from.x);
      const dy = Math.sign(fy - from.y);
      // Bridges only along their axis; diagonals don't cut river corners.
      const bridgeFrom = terrainAt(s.map, u) === 'bridge';
      const bridgeTo = terrainAt(s.map, { x, y }) === 'bridge';
      if (bridgeFrom || bridgeTo) {
        const bridge = bridgeFrom ? from : { x: fx, y: fy };
        const ns = !canEnter(s.map, u.type, bridge.x, bridge.y - 1) && !canEnter(s.map, u.type, bridge.x, bridge.y + 1);
        if (ns ? dy !== 0 : dx !== 0) return false;
      }
      if (dx && dy && !canEnter(s.map, u.type, from.x + dx, from.y) && !canEnter(s.map, u.type, from.x, from.y + dy))
        return false;
    }
  }
  u.x = x;
  u.y = y;
  return true;
}

function edgeTarget(s: RtState, u: RtUnit): P2 {
  switch (s.sides[u.side].edge) {
    case 'west':
      return { x: -1, y: u.y };
    case 'east':
      return { x: s.map.width + 1, y: u.y };
    case 'north':
      return { x: u.x, y: -1 };
    case 'south':
      return { x: u.x, y: s.map.height + 1 };
  }
}

function offMap(s: RtState, u: RtUnit): boolean {
  return u.x < 0.05 || u.y < 0.05 || u.x > s.map.width - 0.05 || u.y > s.map.height - 0.05;
}

function nearestEnemy(s: RtState, u: RtUnit, filter: (e: RtUnit) => boolean = isFighting): RtUnit | undefined {
  let best: RtUnit | undefined;
  let bd = Infinity;
  for (const e of s.units) {
    if (e.side === u.side || !filter(e)) continue;
    const d = dist(u, e);
    if (d < bd) {
      bd = d;
      best = e;
    }
  }
  return best;
}

function moveUnit(s: RtState, u: RtUnit): void {
  const dt = RT.dt;
  u.moving = false;
  u.running = false;
  if (isRouted(u)) {
    u.repath -= dt;
    if (u.repath <= 0 || !u.path.length) {
      const goal = edgeTarget(s, u);
      const inner = {
        x: Math.min(s.map.width - 0.5, Math.max(0.5, goal.x)),
        y: Math.min(s.map.height - 0.5, Math.max(0.5, goal.y)),
      };
      u.path = [...findPath(s.map, u.type, u, inner), goal];
      u.repath = 2;
    }
    const wp = u.path[0]!;
    if (walk(s, u, wp, true)) u.path.shift();
    if (offMap(s, u)) {
      u.status = 'fled';
      s.events.push({ type: 'fled', unitId: u.id });
      checkGeneralLoss(s, u);
    }
    return;
  }
  // Moves the unit makes on its own come first.
  if (u.autoPath.length && u.autoUntil > s.time) {
    if (walk(s, u, u.autoPath[0]!, true)) u.autoPath.shift();
    return;
  }
  if (u.autoPath.length) u.autoPath = [];
  if (u.autoFace !== null) {
    if (rotateToward(u, u.autoFace, turnRate(u), dt)) u.autoFace = null;
    return;
  }
  // Changing formation: the ranks stand still while they re-form.
  if (u.reformUntil > s.time) return;
  const engagedFoes = u.engaged.map((id) => unitById(s, id)!).filter(Boolean);
  if (engagedFoes.length && u.order.kind !== 'move') {
    // Locked in melee: turn slowly towards a foe if none is in front.
    if (!engagedFoes.some((f) => arcOf(u, f) === 'front')) {
      rotateToward(u, angleTo(u, engagedFoes[0]!), RT.combat.engagedTurnRate * DEG, dt);
    }
    return;
  }
  // Pursuit of a routed opponent (Pursue tag).
  if (u.pursueId && u.pursueUntil > s.time) {
    const t = unitById(s, u.pursueId);
    if (t && isOnMap(t) && isRouted(t)) {
      walk(s, u, t, true);
      return;
    }
    u.pursueId = null;
  }
  const o = u.order;
  if (o.kind === 'move') {
    const wp = u.path[0];
    if (!wp) {
      if (o.facing === undefined || rotateToward(u, o.facing, turnRate(u), dt)) u.order = { kind: 'idle' };
      return;
    }
    const remaining = dist(u, o.to);
    const backwards =
      u.path.length === 1 &&
      remaining < RT.movement.backwardsMaxCells &&
      Math.abs(wrap(angleTo(u, wp) - u.angle)) > 110 * DEG;
    if (walk(s, u, wp, o.run, { backwards })) u.path.shift();
    return;
  }
  if (o.kind === 'attack') {
    const t = unitById(s, o.targetId);
    if (!t || !isOnMap(t)) {
      u.order = { kind: 'idle' };
      return;
    }
    if (isShooter(u.type)) {
      const d = dist(u, t);
      const inRange = d <= shootRangeOf(s, u) - 0.2;
      if (inRange) {
        u.path = [];
        rotateToward(u, angleTo(u, t), turnRate(u), dt);
        return;
      }
    }
    u.repath -= dt;
    if (u.repath <= 0 || !u.path.length) {
      u.path = findPath(s.map, u.type, u, t);
      u.repath = 0.8;
    }
    const wp = u.path[0];
    if (!wp) return;
    const d = dist(u, t);
    const run = (o.run || d < 3.5) && canRun(u);
    const before = { x: u.x, y: u.y };
    if (walk(s, u, wp, run)) u.path.shift();
    // Run-up: straight running towards the target counts; turning resets it.
    const facingTarget = Math.abs(wrap(angleTo(u, t) - u.angle)) < 35 * DEG;
    if (run && facingTarget) u.runUp += dist(before, u);
    else u.runUp = 0;
    return;
  }
  if (o.kind === 'hold') {
    u.braceTimer += dt;
    if (u.braceTimer >= 1) u.bracing = true;
  }
}

function shootRangeOf(s: RtState, u: RtUnit): number {
  return shootRange(s, u);
}

/** Skirmishers step back from melee troops closing in on them. */
function skirmishCheck(s: RtState, u: RtUnit): void {
  if (!u.skirmish || !hasTag(u, 'Evade') || !isFighting(u) || u.engaged.length) return;
  if (u.autoPath.length || u.order.kind === 'move') return;
  const threat = nearestEnemy(
    s,
    u,
    (e) => isFighting(e) && !isShooter(e.type) && e.type.category !== 'artillery',
  );
  if (!threat || dist(threat, u) > 2.1) return;
  if (baseSpeed(threat) > baseSpeed(u) * 1.15) return; // can't outrun cavalry
  const away = angleTo(threat, u);
  const to = { x: u.x + Math.cos(away) * 2.2, y: u.y + Math.sin(away) * 2.2 };
  const path = findPath(s.map, u.type, u, to);
  if (!path.length) return;
  u.autoPath = path;
  u.autoUntil = s.time + 4;
  u.autoFace = angleTo(to, threat);
}

function engageRouted(s: RtState): void {
  // Fighting units touching a router cut it down; a charge into a router catches it.
  for (const r of s.units) {
    if (!isOnMap(r) || !isRouted(r)) continue;
    for (const e of s.units) {
      if (e.side === r.side || !isFighting(e)) continue;
      if (dist(e, r) > RT.contact.meleeCells) continue;
      if (e.running && e.runUp >= RT.contact.chargeRunUpCells && e.order.kind === 'attack' && e.order.targetId === r.id) {
        destroyUnit(s, r, true);
        e.runUp = 0;
        break;
      }
      const c = damageCalc(s, e, r, 'melee');
      const dmg = c.expected * RT.combat.vsRouted * RT.combat.meleePerSecond * RT.dt;
      afterDamage(s, r, takeDamage(r, dmg, s), 'rear');
      e.strikeAt = s.time;
      if (!isOnMap(r)) break;
    }
  }
}

function canEvade(s: RtState, t: RtUnit): boolean {
  return hasTag(t, 'Evade') && isFighting(t) && t.cohesion < Cohesion.Fragmented && !t.engaged.length && t.evadeReadyAt <= s.time;
}

function evadeChance(charger: RtUnit, evader: RtUnit): number {
  const m = RULES.movement;
  const p = m.evadeBase + m.evadePerMp * (evader.type.stats.mp - charger.type.stats.mp);
  return Math.min(m.evadeMax, Math.max(m.evadeMin, p));
}

function isCharging(s: RtState, u: RtUnit, t: RtUnit): boolean {
  return (
    isFighting(u) &&
    u.running &&
    u.runUp >= RT.contact.chargeRunUpCells &&
    u.cohesion < Cohesion.Fragmented &&
    (u.chargeReadyAt[t.id] ?? 0) <= s.time &&
    Math.abs(wrap(angleTo(u, t) - u.angle)) < 50 * DEG
  );
}

function resolveImpact(s: RtState, u: RtUnit, t: RtUnit): boolean {
  // Evade: skirmishers often slip away from a charge.
  if (canEvade(s, t)) {
    t.evadeReadyAt = s.time + RT.contact.evadeCooldown;
    if (nextRandom(s) < evadeChance(u, t)) {
      const away = angleTo(u, t);
      const to = { x: t.x + Math.cos(away) * RT.contact.evadeCells, y: t.y + Math.sin(away) * RT.contact.evadeCells };
      const path = findPath(s.map, t.type, t, to);
      if (path.length) {
        t.autoPath = path;
        t.autoUntil = s.time + 3;
        t.autoFace = angleTo(to, u);
        t.evadingUntil = s.time + 1.5;
        s.events.push({ type: 'evade', unitId: t.id });
        return false;
      }
    }
  }
  // A charge out of hiding (the enemy saw it coming for under 3 s) shakes the target.
  const surprised = t.side !== u.side && (u.seenSince < 0 || s.time - u.seenSince < DEPTH.sight.surpriseSeconds);
  u.revealedUntil = s.time + DEPTH.sight.revealed;
  if (surprised) s.events.push({ type: 'surprise', unitId: u.id, targetId: t.id });
  const hit = damageCalc(s, u, t, 'charge', u.runUp);
  const back = damageCalc(s, t, u, 'counter');
  const dmgT = takeDamage(t, roll(s, hit) * RT.combat.impactScale, s);
  const dmgU = takeDamage(u, roll(s, back) * RT.combat.impactScale, s);
  u.impactAt = s.time;
  t.impactAt = s.time;
  s.events.push({ type: 'charge', unitId: u.id, targetId: t.id, arc: hit.arc, damage: dmgT, taken: dmgU });
  const dir = u.angle;
  u.runUp = 0;
  u.chargeReadyAt[t.id] = s.time + RT.contact.rechargeSeconds;
  afterDamage(s, t, dmgT, hit.arc, surprised ? DEPTH.sight.surpriseMorale : 0);
  afterDamage(s, u, dmgU, back.arc);
  if (!isFighting(u) || !isFighting(t)) return false;
  const clear = dmgT >= RULES.combat.pushBackMinDamage && dmgT >= RULES.combat.pushBackRatio * dmgU;
  if (clear) {
    const d = RT.contact.pushBackCells;
    tryPlace(s, t, t.x + Math.cos(dir) * d, t.y + Math.sin(dir) * d);
  } else if (hasTag(u, 'HitAndRun')) {
    // Chariots wheel away after the impact instead of staying in the melee.
    const back = dir + Math.PI;
    const to = { x: u.x + Math.cos(back) * RT.contact.hitAndRunBackCells, y: u.y + Math.sin(back) * RT.contact.hitAndRunBackCells };
    const path = findPath(s.map, u.type, u, to);
    if (path.length) {
      u.autoPath = path;
      u.autoUntil = s.time + 3;
      u.autoFace = dir;
      u.evadingUntil = s.time + 1.2;
      return false;
    }
  }
  return true;
}

function roll(s: RtState, c: Calc): number {
  return c.expected <= 0 ? 0 : c.expected * randomRange(s, RULES.combat.randomMin, RULES.combat.randomMax);
}

function contacts(s: RtState): void {
  const live = s.units.filter(isFighting);
  // Drop engagements that came apart.
  for (const u of live) {
    u.engaged = u.engaged.filter((id) => {
      const o = unitById(s, id);
      return !!o && isFighting(o) && dist(o, u) <= RT.contact.meleeCells + 0.15;
    });
  }
  for (let i = 0; i < live.length; i++) {
    for (let j = i + 1; j < live.length; j++) {
      const a = live[i]!;
      const b = live[j]!;
      if (a.side === b.side) continue;
      if (!isFighting(a) || !isFighting(b)) continue;
      const d = dist(a, b);
      if (d > RT.contact.meleeCells) continue;
      if (a.engaged.includes(b.id)) continue;
      if (a.evadingUntil > s.time || b.evadingUntil > s.time) continue;
      // A new contact: a charge, or simply two units bumping into melee.
      const aCh = isCharging(s, a, b);
      const bCh = isCharging(s, b, a);
      let stays = true;
      if (aCh || bCh) {
        const [ch, df] = aCh && (!bCh || a.runUp >= b.runUp) ? [a, b] : [b, a];
        stays = resolveImpact(s, ch, df);
      }
      if (stays && isFighting(a) && isFighting(b) && dist(a, b) <= RT.contact.meleeCells + 0.15) {
        a.engaged.push(b.id);
        b.engaged.push(a.id);
        a.bracing = a.order.kind === 'hold' && a.bracing;
        s.events.push({ type: 'meleeJoined', a: a.id, b: b.id });
      }
    }
  }
}

function separate(s: RtState): void {
  const live = s.units.filter(isOnMap);
  for (let i = 0; i < live.length; i++) {
    for (let j = i + 1; j < live.length; j++) {
      const a = live[i]!;
      const b = live[j]!;
      const enemies = a.side !== b.side;
      if (enemies && (isRouted(a) || isRouted(b))) continue;
      const min = enemies ? RT.contact.minEnemyCells : RT.contact.spacingCells;
      const d = dist(a, b);
      if (d >= min || d < 1e-6) {
        if (d < 1e-6) b.x += 0.01;
        continue;
      }
      const push = (min - d) * (enemies ? 0.5 : 0.25);
      const nx = (b.x - a.x) / d;
      const ny = (b.y - a.y) / d;
      // Units standing their ground are harder to shove.
      const wa = a.moving ? 1 : 0.4;
      const wb = b.moving ? 1 : 0.4;
      const ta = wa / (wa + wb);
      tryPlace(s, a, a.x - nx * push * 2 * ta, a.y - ny * push * 2 * ta);
      tryPlace(s, b, b.x + nx * push * 2 * (1 - ta), b.y + ny * push * 2 * (1 - ta));
    }
  }
}

function meleeDamage(s: RtState): void {
  const hits = new Map<RtUnit, { dmg: number; arc: Arc }>();
  const RANK: Record<Arc, number> = { front: 0, flank: 1, rear: 2 };
  for (const u of s.units) {
    if (!isFighting(u) || !u.engaged.length) continue;
    // Withdrawing units don't strike back.
    if (u.order.kind === 'move' && u.moving) continue;
    const foes = u.engaged.map((id) => unitById(s, id)!).filter((f) => f && isFighting(f));
    const t = foes.find((f) => arcOf(u, f) === 'front') ?? foes[0];
    if (!t) continue;
    const c = damageCalc(s, u, t, 'melee');
    const dmg = roll(s, c) * RT.combat.meleePerSecond * RT.dt;
    const prev = hits.get(t) ?? { dmg: 0, arc: 'front' as Arc };
    hits.set(t, { dmg: prev.dmg + dmg, arc: RANK[c.arc] > RANK[prev.arc] ? c.arc : prev.arc });
    u.strikeAt = s.time;
  }
  for (const [t, h] of hits) {
    const dealt = takeDamage(t, h.dmg, s);
    t.dmgWindow += dealt;
    if (RANK[h.arc] > RANK[t.arcWindow]) t.arcWindow = h.arc;
    if (t.strength <= 0.5) destroyUnit(s, t, false);
    else if (t.strength <= RULES.morale.autoRoutStrength && isFighting(t)) routUnit(s, t);
  }
}

function moraleTimers(s: RtState): void {
  for (const u of s.units) {
    if (!isOnMap(u)) continue;
    if (u.dmgWindow > 0) {
      u.moraleTimer += RT.dt;
      if (u.moraleTimer >= RT.morale.testSeconds) {
        const dmg = u.dmgWindow;
        const arc = u.arcWindow;
        u.dmgWindow = 0;
        u.moraleTimer = 0;
        u.arcWindow = 'front';
        if (isFighting(u)) cohesionTest(s, u, dmg, arc, friendRoutedNearby(s, u));
      }
    }
    if (u.holdFastUntil && u.holdFastUntil <= s.time) {
      u.holdFast = 1;
      u.holdFastUntil = 0;
    }
    // Rally: routed and fragmented units near their general may recover a level.
    if (u.cohesion >= Cohesion.Fragmented) {
      u.rallyTimer += RT.dt;
      if (u.rallyTimer >= RT.morale.rallySeconds) {
        u.rallyTimer = 0;
        const near = nearestEnemy(s, u);
        const clear = !near || dist(near, u) > RT.morale.rallyClearCells;
        if (clear && inCommandRadius(s, u)) {
          const g = s.sides[u.side].general!;
          if (nextRandom(s) < RULES.morale.rallyChance + g.rallyBonus) {
            const wasRouted = isRouted(u);
            setCohesion(s, u, (u.cohesion - 1) as Cohesion);
            if (wasRouted) {
              u.order = { kind: 'idle' };
              u.path = [];
              s.events.push({ type: 'rallied', unitId: u.id });
            }
          }
        }
      }
    } else u.rallyTimer = 0;
  }
}

function shooting(s: RtState): void {
  for (const u of s.units) {
    if (!isFighting(u)) continue;
    u.still = u.moving ? 0 : u.still + RT.dt;
    u.reload -= RT.dt;
    // Pila: one volley thrown at an enemy about to hit (or be hit by) this unit.
    if (hasTag(u, 'OneShot') && !u.ammoUsed && u.type.stats.ranged > 0 && !u.engaged.length) {
      const e = nearestEnemy(s, u);
      if (e && dist(e, u) <= RT.combat.pilaCells && arcOf(u, e) === 'front') {
        u.ammoUsed = true;
        fire(s, u, e, 1);
      }
      continue;
    }
    if (!canShoot(u.type) || u.reload > 0 || u.engaged.length) continue;
    if (hasTag(u, 'NoMoveAndShoot') && u.still < RT.combat.settleSeconds) continue;
    if (u.moving && !u.type.light) continue;
    let target: RtUnit | undefined;
    // Shooters fire at their target; chargers on their way in hold their missiles.
    if (u.order.kind === 'attack') {
      const t = unitById(s, u.order.targetId);
      if (t && !shotProblem(s, u, t)) target = t;
      if (!isShooter(u.type)) continue;
    }
    if (!target && u.fireAtWill) {
      let best = Infinity;
      for (const e of s.units) {
        if (e.side === u.side || !isOnMap(e) || shotProblem(s, u, e)) continue;
        const score = dist(u, e) + (e.engaged.length ? 3 : 0) + (isRouted(e) ? 4 : 0);
        if (score < best) {
          best = score;
          target = e;
        }
      }
    }
    if (!target) continue;
    fire(s, u, target, RT.combat.volleyDamage);
    u.reload =
      RT.combat.volleySeconds * (hasTag(u, 'Reload') ? 2 : 1) * reloadFactor(s.conditions, u.type) * randomRange(s, 0.9, 1.1);
  }
}

function fire(s: RtState, u: RtUnit, t: RtUnit, scale: number): void {
  u.revealedUntil = s.time + DEPTH.sight.revealed;
  const kind = projectileOf(u);
  const flight = dist(u, t) / RT.combat.projectileSpeed[kind];
  const c = damageCalc(s, u, t, 'ranged');
  s.pending.push({ at: s.time + flight, attackerId: u.id, targetId: t.id, damage: roll(s, c) * scale, arc: c.arc });
  s.events.push({ type: 'shot', unitId: u.id, targetId: t.id, kind, flight });
}

function landHits(s: RtState): void {
  if (!s.pending.length) return;
  const due = s.pending.filter((h) => h.at <= s.time);
  if (!due.length) return;
  s.pending = s.pending.filter((h) => h.at > s.time);
  for (const h of due) {
    const t = unitById(s, h.targetId);
    if (!t || !isOnMap(t)) continue;
    afterDamage(s, t, takeDamage(t, h.damage, s), h.arc);
    // Bounce: round shot ploughs on into the unit behind the target.
    const a = unitById(s, h.attackerId);
    if (!a || !hasTag(a, 'Bounce')) continue;
    const dir = angleTo(a, t);
    const behind = s.units.find((o) => {
      if (o === t || o.side !== t.side || !isOnMap(o)) return false;
      const dx = o.x - t.x;
      const dy = o.y - t.y;
      const along = dx * Math.cos(dir) + dy * Math.sin(dir);
      const across = Math.abs(-dx * Math.sin(dir) + dy * Math.cos(dir));
      return along > 0.3 && along < RT.combat.bounceCells && across < 0.6;
    });
    if (behind) afterDamage(s, behind, takeDamage(behind, h.damage * RT.combat.bounceDamage, s), 'front');
  }
}

/** Advances the battle by one fixed step (RT.dt seconds). */
export function step(s: RtState): void {
  if (s.result) return;
  s.time += RT.dt;
  arrivals(s);
  if (s.time >= s.nextSight) {
    updateSight(s);
    s.nextSight = s.time + DEPTH.sight.every;
  }
  for (const side of SIDES) s.sides[side].effects = s.sides[side].effects.filter((e) => e.until > s.time);
  landHits(s);
  for (const u of s.units) if (isOnMap(u)) skirmishCheck(s, u);
  for (const u of s.units) if (isOnMap(u)) moveUnit(s, u);
  separate(s);
  contacts(s);
  engageRouted(s);
  meleeDamage(s);
  shooting(s);
  moraleTimers(s);
  fatigueStep(s);
  checkVictory(s);
}

// ---------- Milestone 3: fatigue, sight, reinforcements ----------

export function canRun(u: RtUnit): boolean {
  return u.fatigue < DEPTH.fatigue.noRun && u.formation !== 'square';
}

function fatigueStep(s: RtState): void {
  const F = DEPTH.fatigue;
  for (const u of s.units) {
    if (!isOnMap(u)) continue;
    let d = 0;
    if (u.engaged.length) d += F.melee;
    if (u.moving) d += u.running ? F.running : F.walking;
    if (!u.moving && !u.engaged.length) d -= s.conditions.weather === 'rain' ? F.rainRest : F.rest;
    u.fatigue = Math.min(100, Math.max(0, u.fatigue + d * RT.dt));
  }
}

/** Who sees whom: range by conditions, woods hide, hills and woods block the view. */
export function updateSight(s: RtState): void {
  const range = sightRange(s.conditions);
  for (const side of SIDES) {
    const eyes = s.units.filter((u) => u.side === side && isFighting(u));
    const seen: string[] = [];
    for (const e of s.units) {
      if (e.side === side || !isOnMap(e)) continue;
      let ok = e.revealedUntil > s.time || e.engaged.length > 0;
      const inWoods = terrainAt(s.map, e) === 'forest';
      for (const m of eyes) {
        if (ok) break;
        const d = dist(m, e);
        if (d > range) continue;
        if (inWoods && d > DEPTH.sight.woods) continue;
        if (d < 1.5 || lineOfSight(s, m, e)) ok = true;
      }
      if (ok) seen.push(e.id);
      // When the enemy first saw this unit (surprise charges).
      if (ok && e.seenSince < 0) e.seenSince = s.time;
      if (!ok) e.seenSince = -1;
    }
    s.visible[side] = seen;
  }
}

function arrivals(s: RtState): void {
  for (const u of s.units) {
    if (!u.reserve || u.status !== 'active' || s.time < u.arriveAt) continue;
    // Step onto the field next to the entry point, clear of other troops.
    let p = { x: u.x, y: u.y };
    for (let r = 0; r < 4; r++) {
      const free = s.units.every((o) => o === u || !isOnMap(o) || dist(o, p) >= RT.contact.spacingCells);
      if (free) break;
      p = { x: u.x + (r % 2 ? 1 : -1) * (r + 1) * 0.6, y: u.y };
    }
    u.x = p.x;
    u.y = p.y;
    u.reserve = false;
    s.events.push({ type: 'arrived', unitId: u.id });
  }
}

export function drainEvents(s: RtState): RtEvent[] {
  const e = s.events;
  s.events = [];
  return e;
}
