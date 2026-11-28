import type { Posture } from '../ai/utility';
import { Cohesion, otherSide, type Side } from '../core/types';
import { angleTo, arcOf, dist, hasTag, isCav, isFighting, isRouted, isShooter, shotProblem, wrap } from './combat';
import { sightCells } from './conditions';
import { DEG, RT } from './config';
import { applyCommand, generalUnitOf, inCommandRadius, skillNeedsTarget } from './sim';
import type { P2, RtOrder, RtState, RtUnit } from './types';

/**
 * Real-time enemy AI: thinks once a second and gives orders through the same commands
 * as the player. Postures come from the battle data (defensive, aggressive, timed attack).
 */
export class RtAi {
  private next = 0.5;
  private lastGeneralMove = -99;

  constructor(
    readonly side: Side,
    private cfg: { posture: Posture; attackTurn?: number },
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
    // In fog the enemy only reacts to what it can see.
    const sight = sightCells(s.conditions);
    const all = s.units.filter((u) => u.side !== this.side && isFighting(u));
    const foes = sight === Infinity ? all : all.filter((f) => s.units.some((m) => m.side === this.side && isFighting(m) && dist(m, f) <= sight));
    if (!foes.length && all.length && this.attacking(s)) {
      // Feel forward through the fog towards the enemy's side of the field.
      const c = centroid(all);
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
    for (const u of mine) {
      if (u === gen) continue;
      if (u.engaged.length || u.autoPath.length) continue;
      if (isShooter(u.type)) this.shooter(s, u, foes, attack);
      else this.melee(s, u, foes, attack, targeted);
    }
    if (gen && isFighting(gen)) {
      this.general(s, gen, mine, foes);
      this.skills(s, gen);
    }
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
      if (d > reach) continue;
      let score = d + (targeted.get(f.id) ?? 0) * 1.2;
      if (isShooter(f.type)) score -= 1.5;
      if (f.engaged.length) score -= 2;
      if (f.cohesion >= Cohesion.Fragmented) score -= 1;
      if (isCav(u.type) && (hasTag(f, 'AntiCavalry') || hasTag(f, 'AntiCavalryStrong')) && arcOf(f, u) === 'front')
        score += 5;
      if (u.order.kind === 'attack' && u.order.targetId === f.id) score -= 1.5;
      if (score < bs) {
        bs = score;
        best = f;
      }
    }
    if (best) {
      if (u.order.kind !== 'attack' || u.order.targetId !== best.id) {
        if (u.order.kind === 'attack') targeted.set(u.order.targetId, (targeted.get(u.order.targetId) ?? 1) - 1);
        order(s, u, { kind: 'attack', targetId: best.id, run: false });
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
