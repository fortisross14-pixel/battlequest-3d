import { RT } from '../rt/config';

/**
 * BattleQuest 3D: battle data counts in turns of the turn-based game; the real-time clock
 * gives each turn RT.clockTurnSeconds. These helpers say it in minutes.
 */
export function turnsToClock(turns: number): string {
  const s = Math.round(turns * RT.clockTurnSeconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** "Win by turn 8." → "Win within 4:00."; "by the end of turn 6" → "within 3:00". */
export function inClockTime(text: string): string {
  return text
    .replace(/by the end of turn (\d+)/gi, (_m, n: string) => `within ${turnsToClock(Number(n))}`)
    .replace(/by turn (\d+)/gi, (_m, n: string) => `within ${turnsToClock(Number(n))}`)
    .replace(/within (\d+) turns/gi, (_m, n: string) => `within ${turnsToClock(Number(n))}`)
    .replace(/(?:on|from) turn (\d+)/gi, (_m, n: string) => `at ${turnsToClock(Number(n) - 1)}`);
}
