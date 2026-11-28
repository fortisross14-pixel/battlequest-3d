import { describe, expect, it } from 'vitest';
import { BATTLE_BY_ID } from '../../src/content/campaign/battles';
import { applyPreset, savePreset } from '../../src/meta/presets';
import { migrateProfile, newProfile } from '../../src/meta/profile';

describe('army presets', () => {
  it('saves an army and loads back only what is legal now', () => {
    const p = newProfile(1);
    const b = BATTLE_BY_ID.kadesh!;
    savePreset(p, 'Spears', {
      units: [{ type: 'bronzeAgeSpearmen' }, { type: 'bronzeAgeChariots' }, { type: 'spartanHoplites' }, { type: 'bronzeAgeSpearmen' }, { type: 'bronzeAgeSpearmen' }],
      general: { id: 'bronzeAgeCaptain', rank: 1 },
    });
    const r = applyPreset(p, b, p.presets[0]!);
    // Spartans aren't owned, so they are left out; the four others fill Kadesh's four slots.
    expect(r.army.units.map((u) => u.type)).toEqual(['bronzeAgeSpearmen', 'bronzeAgeChariots', 'bronzeAgeSpearmen', 'bronzeAgeSpearmen']);
    expect(r.army.general?.id).toBe('bronzeAgeCaptain');
    expect(r.dropped).toHaveLength(1);
    p.generals.bronzeAgeCaptain!.resting = true;
    expect(applyPreset(p, b, p.presets[0]!).army.general).toBeUndefined();
    // Saves from before presets load with an empty list.
    const old = JSON.parse(JSON.stringify(newProfile(2)));
    delete old.presets;
    expect(migrateProfile(old)?.presets).toEqual([]);
  });
});
