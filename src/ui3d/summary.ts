import { Cohesion } from '../core/types';
import type { RtState } from '../rt/types';
import type { BattleSummary } from '../ui/combatLog';

/** Losses and fates for the (unchanged) results screen. */
export function rtSummary(s: RtState): BattleSummary {
  return {
    units: s.units.map((u) => ({
      id: u.id,
      side: u.side,
      name: u.type.name,
      lost: Math.max(0, Math.round(u.startStrength - u.strength)),
      typeId: u.type.id,
      start: Math.round(u.startStrength),
      end: Math.max(0, Math.round(u.strength)),
      fate:
        u.status === 'destroyed'
          ? 'destroyed'
          : u.status === 'fled'
            ? 'fled'
            : u.cohesion === Cohesion.Routed
              ? 'routed'
              : 'fighting',
    })),
    turningPoint: s.turningPoint,
  };
}
