import type { Conditions } from '../../rt/conditions';
import { AGE3 } from './age3';
import { AGE4 } from './age4';
import { AGE5 } from './age5';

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

  // ---------- Antiquity: optional battles ----------
  // Pagondas attacked late in the day, after the Athenians had begun to fortify.
  delium: { time: 'afternoon', weather: 'clear', windDir: E, wind: 0.3 },
  mantinea418: { time: 'morning', weather: 'clear', windDir: W, wind: 0.2 },
  // The King's army came on behind a great cloud of dust in the afternoon.
  cunaxa: { time: 'afternoon', weather: 'clear', windDir: W, wind: 0.6 },
  coronea: { time: 'morning', weather: 'clear', windDir: E, wind: 0.3 },
  mantinea362: { time: 'afternoon', weather: 'clear', windDir: S, wind: 0.3 },
  // Alexander's night march round the pass ended in an attack at first light.
  persianGate: { time: 'dawn', weather: 'clear', windDir: N, wind: 0.5 },
  jaxartes: { time: 'morning', weather: 'clear', windDir: W, wind: 0.6 },

  // ---------- Classical Empires ----------
  heraclea: { time: 'morning', weather: 'clear', windDir: E, wind: 0.3 },
  bagradas: { time: 'morning', weather: 'clear', windDir: W, wind: 0.4 },
  // A December dawn: sleet, a river crossing and mist (history brief: rain, fog of war).
  trebia: { time: 'dawn', weather: 'rain', windDir: E, wind: 0.6 },
  // The morning mist off the lake hid Hannibal's army (history brief: fog of war).
  lakeTrasimene: { time: 'morning', weather: 'fog', windDir: E, wind: 0.1 },
  // The Volturnus wind blew dust into the Roman ranks.
  cannae: { time: 'morning', weather: 'clear', windDir: W, wind: 0.75 },
  // Hasdrubal tried to slip away by night and was caught at dawn.
  metaurus: { time: 'dawn', weather: 'clear', windDir: E, wind: 0.3 },
  zama: { time: 'morning', weather: 'clear', windDir: E, wind: 0.4 },
  cynoscephalae: { time: 'morning', weather: 'clear', windDir: S, wind: 0.4 },
  // The fight grew out of a skirmish over water late in the afternoon.
  pydna: { time: 'afternoon', weather: 'clear', windDir: W, wind: 0.3 },
  bibracte: { time: 'afternoon', weather: 'clear', windDir: E, wind: 0.3 },
  // A hot day in the open plain; the fighting went on until dusk.
  carrhae: { time: 'afternoon', weather: 'clear', windDir: W, wind: 0.5 },
  alesia: { time: 'afternoon', weather: 'clear', windDir: S, wind: 0.3 },
  pharsalus: { time: 'morning', weather: 'clear', windDir: E, wind: 0.3 },
  munda: { time: 'morning', weather: 'clear', windDir: W, wind: 0.3 },
  // Storms on a forest track (history brief: fog of war; Cassius Dio describes heavy rain).
  teutoburgForest: { time: 'afternoon', weather: 'rain', windDir: W, wind: 0.7 },
  edessa: { time: 'morning', weather: 'clear', windDir: E, wind: 0.4 },
  // Julian's men had marched since dawn when the battle began.
  argentoratum: { time: 'afternoon', weather: 'clear', windDir: E, wind: 0.3 },
  // A hot August afternoon; the Romans fought thirsty after a long march.
  adrianople: { time: 'afternoon', weather: 'clear', windDir: W, wind: 0.5 },

  // ---------- Ages 3–5 (their own modules) ----------
  ...AGE3.conditions,
  ...AGE4.conditions,
  ...AGE5.conditions,
};
