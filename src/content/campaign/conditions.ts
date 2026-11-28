import type { Conditions } from '../../rt/conditions';

/**
 * Time of day and weather per battle (BattleQuest 3D). Weather from the history briefs
 * (docs/history: every battle "clear" except Hydaspes, fought after a monsoon storm); time of
 * day from the accounts summarised there. Wind direction is where it blows towards
 * (0 = east, π/2 = south); the player deploys west and the enemy east.
 */
const E = 0;
const S = Math.PI / 2;
const W = Math.PI;
const N = -Math.PI / 2;

export const BATTLE_CONDITIONS: Record<string, Conditions> = {
  // Thutmose came out of the Aruna pass and attacked at first light.
  megiddo: { time: 'dawn', weather: 'clear', windDir: E, wind: 0.2 },
  // The Hittite chariots struck the Egyptian column on the march.
  kadesh: { time: 'noon', weather: 'clear', windDir: S, wind: 0.3 },
  qarqar: { time: 'noon', weather: 'clear', windDir: W, wind: 0.4 },
  // The Athenians advanced at dawn, before the Persian cavalry was ready.
  marathon: { time: 'dawn', weather: 'clear', windDir: E, wind: 0.3 },
  thermopylae: { time: 'morning', weather: 'clear', windDir: N, wind: 0.5 },
  // The Greek withdrawal in the night became a battle at dawn.
  plataea: { time: 'dawn', weather: 'clear', windDir: E, wind: 0.2 },
  leuctra: { time: 'morning', weather: 'clear', windDir: W, wind: 0.3 },
  chaeronea: { time: 'morning', weather: 'clear', windDir: E, wind: 0.2 },
  // Alexander attacked across the river late in the day rather than wait for dawn.
  granicus: { time: 'dusk', weather: 'clear', windDir: E, wind: 0.3 },
  issus: { time: 'afternoon', weather: 'clear', windDir: S, wind: 0.4 },
  // A dusty plain; Darius' army had stood to arms all night.
  gaugamela: { time: 'morning', weather: 'clear', windDir: W, wind: 0.7 },
  // Alexander crossed in a night storm; the fight began at dawn on wet ground.
  hydaspes: { time: 'dawn', weather: 'rain', windDir: E, wind: 0.5 },
};
