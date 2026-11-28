/**
 * Real-time versions of the in-battle tutorials (the turn-based scripts in
 * content/campaign/tutorial.ts talk about squares and End turn). Unit ids are the
 * scenario's: p0… in army order, pg the player's general, e0… the enemy's.
 */
export type RtTrigger = 'select' | 'move' | 'attack' | 'flankCharge' | 'shoot' | 'skill' | 'wait' | 'never';

export interface RtTutorialStep {
  text: string;
  until: RtTrigger;
  /** Units ringed in gold while the step is up ('symbol:archer' = every unit with that symbol). */
  units?: string[];
  /** For 'select': which unit; for 'wait': seconds. */
  unit?: string;
  seconds?: number;
}

export const RT_TUTORIALS: Record<string, RtTutorialStep[]> = {
  megiddo: [
    {
      text: 'You came through the Aruna pass before the Canaanites could form up. Tap your spearmen (gold ring) to select them.',
      until: 'select',
      unit: 'p0',
      units: ['p0'],
    },
    {
      text: 'Tap the ground to march there. Hold a finger down, then drag, to set which way they face.',
      until: 'move',
      units: ['p0'],
    },
    {
      text: 'Tap the gold enemy: a bubble shows what the attack will do. Pick Charge to run in and hit hardest.',
      until: 'attack',
      units: ['p0', 'e0'],
    },
    {
      text: 'Hit its flank: select your northern chariots, then tap the same enemy and pick Charge. Hits in the flank show “FLANK”.',
      until: 'flankCharge',
      units: ['p1', 'e0'],
    },
    {
      text: 'Your southern chariots can strike the other enemy in its open flank.',
      until: 'flankCharge',
      units: ['p2', 'e1'],
    },
    {
      text: 'An army breaks when half of it has routed or died, or its general falls. Pause (⏸) any time to give orders.',
      until: 'never',
    },
  ],
  kadesh: [
    {
      text: 'Hittite chariots are crossing the Orontes. Tap your archers (gold ring). The pale fan shows their range.',
      until: 'select',
      unit: 'symbol:archer',
      units: ['symbol:archer'],
    },
    {
      text: 'Archers shoot at anything in their fan on their own. Tap an enemy and pick Shoot to make them target it.',
      until: 'shoot',
    },
    {
      text: 'Press Hold Fast on your general’s medallion (bottom left), then tap a spearmen block that will meet the chariots.',
      until: 'skill',
      units: ['pg'],
    },
    {
      text: 'Spearmen facing chariots stop them cold; a unit hit in the back takes double. Keep your fronts to the enemy.',
      until: 'wait',
      seconds: 12,
    },
    {
      text: 'Break the Hittite army: units worth half of it must rout or fall.',
      until: 'never',
    },
  ],
};
