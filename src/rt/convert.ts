import { type BattleState, type Dir, type Side } from '../core/types';
import { RT } from './config';
import { clockTurn } from './sim';
import type { RtState } from './types';

/** Nearest of the eight grid facings for an angle (0 = east). */
export function angleToDir(a: number): Dir {
  const k = Math.round(a / (Math.PI / 4)) + 2;
  return ((((k % 8) + 8) % 8) as Dir);
}

/**
 * A turn-based snapshot of a real-time battle, so the unchanged rewards and results code
 * (meta/rewards.ts, the results screen) can score it.
 */
export function toBattleState(s: RtState): BattleState {
  const side = (id: Side) => {
    const r = s.sides[id];
    const g = r.general;
    return {
      name: r.name,
      edge: r.edge,
      breakpoint: r.breakpoint,
      effects: [],
      general: g
        ? {
            generalId: g.generalId,
            name: g.name,
            unitId: g.unitId,
            commandRadius: g.commandRadius,
            rallyBonus: g.rallyBonus,
            skills: [],
            lost: g.lost,
          }
        : null,
    };
  };
  return {
    map: s.map,
    units: s.units.map((u) => ({
      id: u.id,
      side: u.side,
      type: u.type,
      x: Math.max(0, Math.min(s.map.width - 1, Math.floor(u.x))),
      y: Math.max(0, Math.min(s.map.height - 1, Math.floor(u.y))),
      facing: angleToDir(u.angle),
      turnStartFacing: angleToDir(u.angle),
      strength: Math.round(u.strength),
      cohesion: u.cohesion,
      status: u.status,
      mpLeft: 0,
      hasActed: false,
      hasMoved: false,
      bracing: u.bracing,
      ammoUsed: u.ammoUsed,
      lastShotTurn: -99,
      holdFast: 1,
    })),
    sides: { blue: side('blue'), red: side('red') },
    turn: clockTurn(s),
    turnLimit: Math.ceil(s.timeLimit / RT.clockTurnSeconds),
    turnLimitWinner: s.turnLimitWinner,
    firstSide: 'blue',
    activeSide: 'blue',
    engagements: [],
    routedThisTurn: [],
    pendingPursuits: [],
    result: s.result,
    rng: s.rng,
  };
}
