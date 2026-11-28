import type { ArmyChoice, CampaignBattle } from '../content/campaign/types';
import { ERA_UNIT_BY_ID } from '../content/eraUnits';
import { GENERAL_BY_ID } from '../content/generals';
import { withinLimits } from './army';
import { rankForXp, type ArmyPreset, type Profile } from './profile';

/** Saved armies (Wave C): at most this many. */
export const MAX_PRESETS = 8;

/** Saves (or replaces, by name) a preset from an army. Returns false when full. */
export function savePreset(p: Profile, name: string, army: ArmyChoice): boolean {
  const preset: ArmyPreset = { name, units: army.units.map((u) => u.type), ...(army.general ? { general: army.general.id } : {}) };
  const i = p.presets.findIndex((x) => x.name === name);
  if (i >= 0) p.presets[i] = preset;
  else if (p.presets.length >= MAX_PRESETS) return false;
  else p.presets.push(preset);
  return true;
}

export function deletePreset(p: Profile, name: string): void {
  p.presets = p.presets.filter((x) => x.name !== name);
}

export interface PresetResult {
  army: ArmyChoice;
  /** Why parts of the preset were left out (shown to the player). */
  dropped: string[];
}

/**
 * Turns a preset into a legal army for this battle: only troops you own, at their current
 * level, within the slot count and the Legendary/Epic limits; the general only if you have
 * them and they are not resting.
 */
export function applyPreset(p: Profile, b: CampaignBattle, preset: ArmyPreset): PresetResult {
  const army: ArmyChoice = { units: [] };
  const dropped: string[] = [];
  for (const type of preset.units) {
    const name = ERA_UNIT_BY_ID[type]?.name ?? type;
    if (army.units.length >= b.maxUnits) {
      dropped.push(`${name}: no free slot here (${b.maxUnits} slots)`);
      continue;
    }
    if (!ERA_UNIT_BY_ID[type] || !p.units[type]) {
      dropped.push(`${name}: not in your collection`);
      continue;
    }
    if (!withinLimits(army, type)) {
      dropped.push(`${name}: over the army limit`);
      continue;
    }
    army.units.push({ type, level: p.units[type]!.level });
  }
  if (preset.general) {
    const g = p.generals[preset.general];
    const name = GENERAL_BY_ID[preset.general]?.name ?? preset.general;
    if (!g) dropped.push(`${name}: not one of your generals`);
    else if (g.resting) dropped.push(`${name}: resting after the last battle`);
    else army.general = { id: preset.general, rank: rankForXp(g.xp) };
  }
  return { army, dropped };
}
