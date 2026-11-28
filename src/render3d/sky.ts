import * as THREE from 'three';
import type { Conditions, TimeOfDay } from '../rt/conditions';
import type { Biome } from './biome';

/** Lighting for a battle's time of day and weather. */
export interface Lighting {
  /** Unit vector from the ground towards the sun. */
  sunDir: THREE.Vector3;
  sunColor: THREE.Color;
  sunIntensity: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  sky: THREE.Color;
  fogNear: number;
  fogFar: number;
  /** Ground darkening (wet in rain). */
  groundTint: number;
}

const TIME: Record<TimeOfDay, { az: number; el: number; color: number; intensity: number; skyTint: number; tint: number; hemi: number }> = {
  // Azimuth: where the sun is, in map terms (0 = east, π/2 = south). Elevation in degrees.
  dawn: { az: 0.25, el: 11, color: 0xffb27a, intensity: 1.15, skyTint: 0xf0c4a2, tint: 0.5, hemi: 0.8 },
  morning: { az: 0.75, el: 33, color: 0xfff0d8, intensity: 1.5, skyTint: 0xd9e6ee, tint: 0.15, hemi: 1.0 },
  noon: { az: Math.PI / 2, el: 62, color: 0xffffff, intensity: 1.65, skyTint: 0xffffff, tint: 0, hemi: 1.1 },
  afternoon: { az: Math.PI - 0.75, el: 32, color: 0xffe2b8, intensity: 1.5, skyTint: 0xeedcc4, tint: 0.2, hemi: 1.0 },
  dusk: { az: Math.PI - 0.2, el: 9, color: 0xff8a52, intensity: 1.05, skyTint: 0xe39b78, tint: 0.55, hemi: 0.7 },
};

export function lightingFor(biome: Biome, c: Conditions): Lighting {
  const t = TIME[c.time];
  const el = (t.el * Math.PI) / 180;
  const sunDir = new THREE.Vector3(Math.cos(t.az) * Math.cos(el), Math.sin(el), Math.sin(t.az) * Math.cos(el)).normalize();
  const sky = new THREE.Color(biome.sky).lerp(new THREE.Color(t.skyTint), t.tint);
  const sunColor = new THREE.Color(biome.sun).multiply(new THREE.Color(t.color));
  let sunIntensity = t.intensity;
  let hemiIntensity = t.hemi;
  let fogNear = 90;
  let fogFar = 260;
  let groundTint = 1;
  const hemiSky = new THREE.Color(biome.hemiSky).lerp(new THREE.Color(t.skyTint), t.tint * 0.6);
  const hemiGround = new THREE.Color(biome.hemiGround);
  switch (c.weather) {
    case 'overcast':
      sunIntensity *= 0.35;
      hemiIntensity *= 1.25;
      sky.lerp(new THREE.Color(0xb9bfc4), 0.65);
      hemiSky.lerp(new THREE.Color(0xc8ccd0), 0.6);
      fogNear = 70;
      fogFar = 230;
      break;
    case 'rain':
      sunIntensity *= 0.22;
      hemiIntensity *= 1.15;
      sky.lerp(new THREE.Color(0x8b949b), 0.8);
      hemiSky.lerp(new THREE.Color(0xa5adb3), 0.7);
      fogNear = 40;
      fogFar = 165;
      groundTint = 0.82;
      break;
    case 'fog':
      sunIntensity *= 0.4;
      hemiIntensity *= 1.3;
      sky.lerp(new THREE.Color(0xd6d9da), 0.85);
      hemiSky.lerp(new THREE.Color(0xe2e4e4), 0.7);
      fogNear = 10;
      fogFar = 78;
      break;
    case 'clear':
      break;
  }
  return { sunDir, sunColor, sunIntensity, hemiSky, hemiGround, hemiIntensity, sky, fogNear, fogFar, groundTint };
}

/** Falling rain: streaks in a box that follows the camera's target, slanted by the wind. */
export class Rain {
  readonly mesh: THREE.LineSegments;
  private pos: Float32Array;
  private seeds: Float32Array;
  private n: number;

  constructor(
    count: number,
    private wind: { x: number; z: number },
  ) {
    this.n = count;
    this.pos = new Float32Array(count * 6);
    this.seeds = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      this.seeds[i * 3] = Math.random();
      this.seeds[i * 3 + 1] = Math.random();
      this.seeds[i * 3 + 2] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.mesh = new THREE.LineSegments(
      g,
      new THREE.LineBasicMaterial({ color: 0xc4d2dc, transparent: true, opacity: 0.55, depthWrite: false }),
    );
    this.mesh.frustumCulled = false;
  }

  update(center: THREE.Vector3, now: number): void {
    const W = 70;
    const H = 34;
    const fall = 26;
    const len = 0.9;
    const wx = this.wind.x * 6;
    const wz = this.wind.z * 6;
    for (let i = 0; i < this.n; i++) {
      const s0 = this.seeds[i * 3]!;
      const s1 = this.seeds[i * 3 + 1]!;
      const s2 = this.seeds[i * 3 + 2]!;
      const t = (now * (fall / H) * (0.85 + s2 * 0.3) + s2) % 1;
      const y = H * (1 - t);
      // Drops stay in a box around the view; the wind slants them as they fall.
      const x = center.x + (s0 - 0.5) * W + wx * (t - 0.5);
      const z = center.z + (s1 - 0.5) * W + wz * (t - 0.5);
      const k = i * 6;
      this.pos[k] = x;
      this.pos[k + 1] = y;
      this.pos[k + 2] = z;
      this.pos[k + 3] = x - wx * 0.03;
      this.pos[k + 4] = y + len;
      this.pos[k + 5] = z - wz * 0.03;
    }
    (this.mesh.geometry.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
  }
}
