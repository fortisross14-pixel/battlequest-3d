import type { Posture } from '../ai/utility';
import { Cohesion, otherSide, type Side } from '../core/types';
import { angleTo, arcOf, canShoot, damageCalc, dist, hasTag, isCav, isFighting, isRouted, isShooter, shootRange, shotProblem, wrap } from './combat';
import { formationsOf, type Formation } from './depth';
import { DEG, RT } from './config';
import { applyCommand, canRun, generalUnitOf, inCommandRadius, skillNeedsTarget } from './sim';
import type { P2, RtOrder, RtState, RtUnit } from './types';

/**
 * Real-time enemy AI: thinks once a second and gives orders through the same commands
 * as the player. Postures come from the battle data (defensive, aggressive, timed attack).
 *
 * How it fights (2026-11-29 rewrite, docs/DECISIONS.md):
 * - the general's guard joins nearby fights two against one, and pulls out when hurt;
 * - idle troops (even holding ones) go to help a friend in melee, a wavering one first;
 * - cavalry pick targets by the real combat maths (damage dealt against damage taken);
 * - troops under missile fire go for the shooters instead of standing in the arrows.
 * Each can be switched off (AI_FEATURES) for scripts/balance/rt-duel.ts.
 */
export class RtAi {
  private next = 0.5;
  private lastSeen = new Map<string, P2>();
  private reserveId: string | null = null;
  private reserveCommitted = false;
  /** Cavalry swinging round to a flank: unit id → target id and the time it set off. */
  private flanking = new Map<string, { target: string; since: number }>();
  private lastGeneralMove = -99;
  /** Strength at the last think, to notice missile fire. */
  private lastStrength = new Map<string, number>();

  constructor(
    readonly side: Side,
    private cfg: { posture: Posture; attackTurn?: number; huntGeneral?: boolean },
  ) {}

  private attacking(s: RtState): boolean {
    if (s.turnLimitWinner === otherSide(this.side)) return true;
    if (this.cfg.posture === 'aggressive') return true;
    if (this.cfg.posture === 'timed')
      return s.time >= Math.max(0, (this.cfg.attackTurn ?? 3) - 1) * RT.clockTurnSeconds;
    return false;
  }

  update(s: RtState): void {
    if (s.result || s.time < this.next) return;
    this.next = s.time + RT.ai.thinkSeconds;
    const mine = s.units.filter((u) => u.side === this.side && isFighting(u));
    // The AI only reacts to what its troops can see (line of sight, fog, woods).
    const all = s.units.filter((u) => u.side !== this.side && isFighting(u));
    const seen = new Set(s.visible[this.side]);
    for (const f of all) if (seen.has(f.id)) this.lastSeen.set(f.id, { x: f.x, y: f.y });
    const foes = all.filter((f) => seen.has(f.id));
    if (!foes.length && all.length && this.attacking(s)) {
      // Feel forward towards where the enemy was last seen (or its side of the field).
      const known = [...this.lastSeen.values()];
      const c = known.length ? centroid(known) : { x: this.side === 'red' ? 1 : s.map.width - 1, y: s.map.height / 2 };
      for (const u of s.units) {
        if (u.side !== this.side || !isFighting(u) || u.order.kind !== 'idle') continue;
        const a = angleTo(u, c);
        order(s, u, { kind: 'move', to: { x: u.x + Math.cos(a) * 2, y: u.y + Math.sin(a) * 2 }, run: false });
      }
      return;
    }
    if (!foes.length) return;
    const attack = this.attacking(s);
    const gen = generalUnitOf(s, this.side);
    const targeted = new Map<string, number>();
    for (const u of mine) {
      if (u.order.kind === 'attack') targeted.set(u.order.targetId, (targeted.get(u.order.targetId) ?? 0) + 1);
    }
    const reserve = this.pickReserve(mine, gen, attack);
    for (const u of mine) {
      if (u === gen) continue;
      const hurt = (this.lastStrength.get(u.id) ?? u.strength) - u.strength;
      this.lastStrength.set(u.id, u.strength);
      if (this.regroup(s, u, gen)) continue;
      if (u.engaged.length || u.autoPath.length) continue;
      if (this.shape(s, u, foes)) continue;
      if (u.id === reserve && this.holdReserve(s, u, mine, foes, gen)) continue;
      if (isShooter(u.type)) {
        this.shooter(s, u, foes, attack);
        continue;
      }
      if (AI_FEATURES.fire && hurt > 0.5 && this.answerFire(s, u, foes)) continue;
      this.melee(s, u, foes, attack, targeted);
    }
    if (gen && isFighting(gen)) {
      this.general(s, gen, mine, foes);
      this.skills(s, gen);
    }
  }

  /** Melee troops losing men to missiles go for the nearest shooter in reach. */
  private answerFire(s: RtState, u: RtUnit, foes: RtUnit[]): boolean {
    const reach = isCav(u.type) ? 9 : 5.5;
    const shooters = foes.filter((f) => canShoot(f.type) && dist(f, u) <= shootRange(s, f) + 0.5 && dist(f, u) < reach);
    const t = closest(u, shooters);
    if (!t) return false;
    // Not into braced spears with horse.
    if (isCav(u.type) && (hasTag(t, 'AntiCavalry') || hasTag(t, 'AntiCavalryStrong')) && arcOf(t, u) === 'front') return false;
    if (u.order.kind !== 'attack' || u.order.targetId !== t.id) order(s, u, { kind: 'attack', targetId: t.id, run: false });
    return true;
  }

  /** One melee unit stays back with the general until the line needs it. */
  private pickReserve(mine: RtUnit[], gen: RtUnit | undefined, attack: boolean): string | null {
    if (!attack || this.reserveCommitted) return null;
    const melee = mine.filter((u) => u !== gen && !isShooter(u.type) && u.type.category !== 'artillery');
    if (melee.length < 4) return null;
    if (!this.reserveId || !melee.some((u) => u.id === this.reserveId)) {
      // A fast unit if there is one (it can reach any gap), else the last foot unit.
      const cav = melee.filter((u) => isCav(u.type));
      this.reserveId = (cav[cav.length - 1] ?? melee[melee.length - 1])!.id;
    }
    return this.reserveId;
  }

  private holdReserve(s: RtState, u: RtUnit, mine: RtUnit[], foes: RtUnit[], gen: RtUnit | undefined): boolean {
    const struggling = mine.some((m) => m.engaged.length && (m.strength < 60 || m.cohesion >= Cohesion.Disrupted));
    const threatened = foes.some((f) => dist(f, u) < 4);
    if (struggling || threatened || s.time > s.timeLimit * 0.4) {
      this.reserveCommitted = true;
      return false;
    }
    // Wait behind the general.
    const anchor = gen ?? u;
    const c = centroid(foes);
    const a = angleTo(c, anchor);
    const at = {
      x: clamp(anchor.x + Math.cos(a) * 1.2, 0.6, s.map.width - 0.6),
      y: clamp(anchor.y + Math.sin(a) * 1.2, 0.6, s.map.height - 0.6),
    };
    if (dist(u, at) > 1.2 && u.order.kind !== 'move') order(s, u, { kind: 'move', to: at, facing: angleTo(at, c), run: false });
    return true;
  }

  /** Beaten units pull back to the general to rally; tired ones rest when nothing is close. */
  private regroup(s: RtState, u: RtUnit, gen: RtUnit | undefined): boolean {
    const shaken = u.cohesion >= Cohesion.Fragmented || (u.strength < 40 && u.cohesion >= Cohesion.Disrupted);
    if (shaken && gen && dist(u, gen) > 1.5) {
      if (u.order.kind === 'move' && dist(u.order.to, gen) < 2) return true;
      const a = angleTo(gen, u);
      const to = { x: gen.x + Math.cos(a) * 1.2, y: gen.y + Math.sin(a) * 1.2 };
      applyCommand(s, { type: 'order', unitIds: [u.id], order: { kind: 'move', to, run: !u.engaged.length } });
      return true;
    }
    if (u.engaged.length) return false;
    const near = s.units.some((f) => f.side !== u.side && isFighting(f) && dist(f, u) < 3);
    if (u.fatigue > 75 && !near) {
      if (u.order.kind !== 'idle' && u.order.kind !== 'hold') applyCommand(s, { type: 'halt', unitIds: [u.id] });
      return true;
    }
    return false;
  }

  /** Squares against cavalry, columns for long marches, lines to fight. */
  private shape(s: RtState, u: RtUnit, foes: RtUnit[]): boolean {
    const can = formationsOf(u.type);
    if (u.reformUntil > s.time) return true;
    const cav = foes.filter((f) => isCav(f.type) && dist(f, u) < 3);
    const foot = foes.filter((f) => !isCav(f.type) && dist(f, u) < 3.5);
    const nearest = closest(u, foes);
    const far = !nearest || dist(nearest, u) > 7;
    let want: Formation = 'line';
    if (can.includes('square') && cav.length && !foot.length && !hasTag(u, 'AntiCavalry') && !hasTag(u, 'AntiCavalryStrong'))
      want = 'square';
    else if (can.includes('column') && far && u.order.kind !== 'hold') want = 'column';
    // Holding troops lock shields against infantry coming at them.
    else if (can.includes('shieldwall') && u.order.kind !== 'attack' && foes.some((f) => !isCav(f.type) && dist(f, u) < 4.5))
      want = 'shieldwall';
    if (want === u.formation) return false;
    applyCommand(s, { type: 'shape', unitIds: [u.id], formation: want });
    return want === 'square';
  }

  /**
   * Cavalry going for an enemy that is already fighting swings round to its flank first,
   * so the charge lands in the side instead of the face.
   */
  private flank(s: RtState, u: RtUnit, t: RtUnit): boolean {
    if (!isCav(u.type) || !t.engaged.length || arcOf(t, u) !== 'front') {
      this.flanking.delete(u.id);
      return false;
    }
    const f = this.flanking.get(u.id);
    if (f && f.target === t.id && s.time - f.since > 8) return false;
    if (!f || f.target !== t.id) this.flanking.set(u.id, { target: t.id, since: s.time });
    const side = Math.sign(Math.sin(angleTo(t, u) - t.angle)) || 1;
    const a = t.angle + side * (Math.PI / 2);
    const to = { x: clamp(t.x + Math.cos(a) * 2.2, 0.5, s.map.width - 0.5), y: clamp(t.y + Math.sin(a) * 2.2, 0.5, s.map.height - 0.5) };
    if (dist(u, to) < 0.8) return false;
    order(s, u, { kind: 'move', to, facing: angleTo(to, t), run: canRun(u) && u.fatigue < 60 });
    return true;
  }

  private shooter(s: RtState, u: RtUnit, foes: RtUnit[], attack: boolean): void {
    const inShot = foes.filter((f) => !shotProblem(s, u, f) || (shotProblem(s, u, f) === 'Not in front.' && dist(u, f) <= u.type.stats.range + 0.5));
    const nearest = closest(u, foes)!;
    if (inShot.length) {
      const t = closest(u, inShot)!;
      if (u.order.kind !== 'attack' || u.order.targetId !== t.id) order(s, u, { kind: 'attack', targetId: t.id, run: false });
      return;
    }
    if (attack && u.type.category !== 'artillery') {
      if (u.order.kind !== 'attack') order(s, u, { kind: 'attack', targetId: nearest.id, run: false });
      return;
    }
    if (dist(u, nearest) <= u.type.stats.range + 2 && u.type.category !== 'artillery') {
      order(s, u, { kind: 'attack', targetId: nearest.id, run: false });
      return;
    }
    face(s, u, nearest);
  }

  private melee(s: RtState, u: RtUnit, foes: RtUnit[], attack: boolean, targeted: Map<string, number>): void {
    const reach = attack ? Infinity : 3.6;
    let best: RtUnit | undefined;
    let bs = Infinity;
    for (const f of foes) {
      const d = dist(u, f);
      // Support: an enemy already fighting one of ours is fair game further out, even when
      // holding, and more so if our unit there is wavering.
      const friends = AI_FEATURES.support
        ? f.engaged.map((id) => s.units.find((x) => x.id === id)!).filter((x) => x && x.side === this.side)
        : [];
      const support = friends.length > 0 && d <= AI.supportCells;
      if (d > reach && !support) continue;
      let score = d + (targeted.get(f.id) ?? 0) * AI.spreadWeight;
      if (support) {
        score -= AI.supportBonus;
        if (friends.some((m) => m.cohesion >= Cohesion.Disrupted || m.strength < 55)) score -= AI.reliefBonus;
      }
      // The real combat maths: how much we would deal against how much we would take.
      const dealt = damageCalc(s, u, f, isCav(u.type) ? 'charge' : 'melee', 2).expected;
      const taken = damageCalc(s, f, u, isCav(u.type) ? 'counter' : 'melee').expected;
      if (AI_FEATURES.trade && isCav(u.type)) score -= AI.tradeWeight * Math.log((dealt + 0.05) / (taken + 0.05));
      if (isShooter(f.type)) score -= 1.5;
      if (f.engaged.length) score -= AI.joinBonus;
      if (f.cohesion >= Cohesion.Fragmented) score -= 1;
      if (isCav(u.type) && (hasTag(f, 'AntiCavalry') || hasTag(f, 'AntiCavalryStrong')) && arcOf(f, u) === 'front')
        score += 5;
      if (u.order.kind === 'attack' && u.order.targetId === f.id) score -= 1.5;
      // Going for the enemy general (a ★★★ condition): fast troops ride for it.
      if (this.cfg.huntGeneral && s.sides[f.side].general?.unitId === f.id) score -= isCav(u.type) ? 4 : 1.5;
      if (score < bs) {
        bs = score;
        best = f;
      }
    }
    if (best) {
      if (this.flank(s, u, best)) return;
      if (u.order.kind !== 'attack' || u.order.targetId !== best.id) {
        if (u.order.kind === 'attack') targeted.set(u.order.targetId, (targeted.get(u.order.targetId) ?? 1) - 1);
        order(s, u, { kind: 'attack', targetId: best.id, run: false });
        // Tired troops walk in rather than run.
        if (u.fatigue >= 60) applyCommand(s, { type: 'toggle', unitIds: [u.id], flag: 'run', value: false });
        targeted.set(best.id, (targeted.get(best.id) ?? 0) + 1);
      }
      return;
    }
    // Waiting: face the threat and brace spears.
    const nearest = closest(u, foes)!;
    if (u.order.kind === 'attack') order(s, u, { kind: 'idle' });
    if (!face(s, u, nearest) && u.order.kind === 'idle' && (hasTag(u, 'AntiCavalry') || hasTag(u, 'AntiCavalryStrong')))
      order(s, u, { kind: 'hold' });
  }

  private general(s: RtState, g: RtUnit, mine: RtUnit[], foes: RtUnit[]): void {
    if (AI_FEATURES.commitGeneral && this.commitGeneral(s, g, foes)) return;
    if (g.engaged.length) return;
    const army = mine.filter((u) => u !== g);
    const threat = closest(g, foes)!;
    let goal: P2;
    if (army.length) {
      const c = centroid(army);
      const e = centroid(foes);
      const a = angleTo(e, c);
      goal = { x: c.x + Math.cos(a) * 1.8, y: c.y + Math.sin(a) * 1.8 };
    } else {
      const a = angleTo(threat, g);
      goal = { x: g.x + Math.cos(a) * 2, y: g.y + Math.sin(a) * 2 };
    }
    if (dist(threat, g) < 2.4) {
      const a = angleTo(threat, g);
      goal = { x: g.x + Math.cos(a) * 2.5, y: g.y + Math.sin(a) * 2.5 };
    }
    goal.x = Math.min(s.map.width - 0.6, Math.max(0.6, goal.x));
    goal.y = Math.min(s.map.height - 0.6, Math.max(0.6, goal.y));
    if (dist(g, goal) > 1.2 && s.time - this.lastGeneralMove > 3) {
      this.lastGeneralMove = s.time;
      applyCommand(s, {
        type: 'order',
        unitIds: [g.id],
        order: { kind: 'move', to: goal, facing: angleTo(goal, threat), run: dist(threat, g) < 2.4 },
      });
    }
  }

  /**
   * The general's guard is one of the best units on the field: it joins a fight close by,
   * two against one, and pulls out again when it is hurt (losing the general breaks the army).
   */
  private commitGeneral(s: RtState, g: RtUnit, foes: RtUnit[]): boolean {
    const hurt = g.strength < AI.generalOutStrength || g.cohesion >= Cohesion.Disrupted;
    if (g.engaged.length) {
      if (!hurt) return true;
      const threat = closest(g, foes)!;
      const a = angleTo(threat, g);
      const to = { x: clamp(g.x + Math.cos(a) * 2.5, 0.6, s.map.width - 0.6), y: clamp(g.y + Math.sin(a) * 2.5, 0.6, s.map.height - 0.6) };
      if (g.order.kind !== 'move') order(s, g, { kind: 'move', to, facing: angleTo(to, threat), run: true });
      return true;
    }
    if (hurt || g.strength < AI.generalInStrength) return false;
    // A fresh enemy closing on the general: don't ride into it.
    if (foes.some((f) => !f.engaged.length && !isShooter(f.type) && dist(f, g) < 2.5)) return false;
    let best: RtUnit | undefined;
    let bs = Infinity;
    for (const f of foes) {
      const d = dist(g, f);
      if (d > AI.generalReach || !f.engaged.some((id) => s.units.find((x) => x.id === id)?.side === this.side)) continue;
      if (isCav(g.type) && (hasTag(f, 'AntiCavalry') || hasTag(f, 'AntiCavalryStrong')) && arcOf(f, g) === 'front') continue;
      const score = d - (f.cohesion >= Cohesion.Disrupted ? 2 : 0) - (100 - f.strength) / 25;
      if (score < bs) {
        bs = score;
        best = f;
      }
    }
    if (!best) return false;
    if (g.order.kind !== 'attack' || g.order.targetId !== best.id) order(s, g, { kind: 'attack', targetId: best.id, run: false });
    return true;
  }

  private skills(s: RtState, g: RtUnit): void {
    const gen = s.sides[this.side].general;
    if (!gen) return;
    const near = s.units.filter((u) => u.side === this.side && isFighting(u) && inCommandRadius(s, u));
    const routed = s.units.filter((u) => u.side === this.side && u.status === 'active' && isRouted(u) && inCommandRadius(s, u));
    for (const k of gen.skills) {
      if (s.time < k.readyAt) continue;
      const e = k.effect;
      let use = false;
      let targetId: string | undefined;
      switch (e.kind) {
        case 'rally':
          if (routed[0]) {
            use = true;
            targetId = routed[0].id;
          }
          break;
        case 'holdFast': {
          const t = near.filter((u) => u.engaged.length).sort((a, b) => a.strength - b.strength)[0];
          if (t) {
            use = true;
            targetId = t.id;
          }
          break;
        }
        case 'heal':
          use = near.reduce((t, u) => t + (100 - u.strength), 0) >= 40;
          break;
        case 'cohesionUp':
          use = near.filter((u) => u.cohesion > Cohesion.Steady).length >= 2 || near.some((u) => u.cohesion >= Cohesion.Fragmented);
          break;
        case 'holdTheLine':
        case 'flankBoost':
          use = near.filter((u) => u.engaged.length).length >= 2;
          break;
        case 'chargeAgain':
          use = s.units.some((u) => u.side !== this.side && isFighting(u) && dist(u, g) < 5);
          break;
      }
      if (use && (!skillNeedsTarget(e.kind) || targetId)) {
        applyCommand(s, { type: 'skill', side: this.side, skillId: k.id, targetId });
        return;
      }
    }
  }
}

/** Each new behaviour can be switched off (for the duel script's comparisons). */
export const AI_FEATURES = { commitGeneral: true, support: true, fire: true, trade: true };

/** Behaviour numbers for the AI (kept here: they are how it plays, not rules). */
export const AI = {
  /** Weight of the damage trade against distance when choosing a target. */
  tradeWeight: 1.6,
  /** Extra cost of a target per friend already attacking it (spreads the line). */
  spreadWeight: 1.2,
  /** Bonus for joining a fight already going on. */
  joinBonus: 2,
  /** Support reaches enemies fighting a friend this far away (cells), even when holding. */
  supportCells: 8,
  supportBonus: 2,
  /** Extra pull towards a friend who is wavering. */
  reliefBonus: 3,
  /** The general joins a fight this close (cells) while his guard is this strong (%). */
  generalReach: 7,
  generalInStrength: 55,
  /** …and pulls out below this. */
  generalOutStrength: 35,
};

function order(s: RtState, u: RtUnit, o: RtOrder): void {
  applyCommand(s, { type: 'order', unitIds: [u.id], order: o });
}

/** Turns in place to face `t`; returns true if it had to turn. */
function face(s: RtState, u: RtUnit, t: RtUnit): boolean {
  const want = angleTo(u, t);
  // Close threats come too fast to wheel for: a flank attack stays a flank attack.
  if (Math.abs(wrap(want - u.angle)) < 35 * DEG || u.order.kind === 'move' || dist(u, t) < 2.2) return false;
  applyCommand(s, { type: 'order', unitIds: [u.id], order: { kind: 'move', to: { x: u.x, y: u.y }, facing: want, run: false } });
  return true;
}

function closest(u: P2, list: RtUnit[]): RtUnit | undefined {
  let best: RtUnit | undefined;
  let bd = Infinity;
  for (const f of list) {
    const d = dist(u, f);
    if (d < bd) {
      bd = d;
      best = f;
    }
  }
  return best;
}

function centroid(list: P2[]): P2 {
  const x = list.reduce((t, p) => t + p.x, 0) / list.length;
  const y = list.reduce((t, p) => t + p.y, 0) / list.length;
  return { x, y };
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}
