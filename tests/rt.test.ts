import { describe, expect, it } from 'vitest';
import { BATTLE_BY_ID } from '../src/content/campaign/battles';
import { buildScenario } from '../src/content/campaign/build';
import { RtAi } from '../src/rt/ai';
import { createRtBattle, step } from '../src/rt/sim';

describe('real-time battle', () => {
  it('ends within its time limit, the same way for the same seed', () => {
    const run = () => {
      const b = BATTLE_BY_ID.marathon!;
      const s = createRtBattle(buildScenario(b, b.testArmy, 11));
      const red = new RtAi('red', { posture: b.posture, attackTurn: b.attackTurn });
      const blue = new RtAi('blue', { posture: 'aggressive' });
      while (!s.result) {
        red.update(s);
        blue.update(s);
        step(s);
      }
      return { time: s.time, limit: s.timeLimit, result: s.result };
    };
    const a = run();
    expect(a.time).toBeLessThanOrEqual(a.limit + 0.2);
    expect(run()).toEqual(a);
  });
});
