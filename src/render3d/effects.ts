import * as THREE from 'three';
import type { ProjectileKind } from '../rt/types';

/** Projectiles, smoke and dust: pooled instanced meshes, purely visual. */

interface Shot {
  from: THREE.Vector3;
  to: THREE.Vector3;
  start: number;
  flight: number;
  arc: number;
  kind: ProjectileKind;
}

interface Puff {
  at: THREE.Vector3;
  start: number;
  life: number;
  size: number;
  rise: number;
  pool: 'smoke' | 'dust';
}

const MAX_SHOTS = 600;
const MAX_PUFFS = 300;
const tmpM = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();
const tmpV = new THREE.Vector3();
const tmpD = new THREE.Vector3();
const tmpS = new THREE.Vector3();
const X = new THREE.Vector3(1, 0, 0);

export class Effects {
  readonly group = new THREE.Group();
  private shots: Shot[] = [];
  private puffs: Puff[] = [];
  private arrows: THREE.InstancedMesh;
  private balls: THREE.InstancedMesh;
  private smoke: THREE.InstancedMesh;
  private dust: THREE.InstancedMesh;
  private wind = { x: 0, z: 0 };

  /** Smoke and dust drift with the wind (world units per second at full strength). */
  setWind(x: number, z: number): void {
    this.wind = { x: x * 2.2, z: z * 2.2 };
  }

  constructor() {
    const arrowGeo = new THREE.BoxGeometry(0.5, 0.025, 0.025);
    this.arrows = new THREE.InstancedMesh(arrowGeo, new THREE.MeshBasicMaterial({ color: 0x3a2c1e }), MAX_SHOTS);
    this.balls = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(0.09, 0),
      new THREE.MeshBasicMaterial({ color: 0x2a2826 }),
      MAX_SHOTS,
    );
    this.smoke = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(0.5, 0),
      new THREE.MeshLambertMaterial({ color: 0xe9e6df, transparent: true, opacity: 0.55, flatShading: true, depthWrite: false }),
      MAX_PUFFS,
    );
    this.dust = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(0.5, 0),
      new THREE.MeshLambertMaterial({ color: 0xbfa77e, transparent: true, opacity: 0.5, flatShading: true, depthWrite: false }),
      MAX_PUFFS,
    );
    for (const m of [this.arrows, this.balls, this.smoke, this.dust]) {
      m.count = 0;
      m.frustumCulled = false;
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.group.add(m);
    }
  }

  shoot(from: THREE.Vector3, to: THREE.Vector3, kind: ProjectileKind, now: number, flight: number, delay = 0): void {
    if (this.shots.length >= MAX_SHOTS) return;
    const d = from.distanceTo(to);
    const arc = kind === 'arrow' ? d * 0.28 : kind === 'javelin' ? d * 0.22 : kind === 'ball' ? d * 0.06 : 0.02;
    this.shots.push({ from: from.clone(), to: to.clone(), start: now + delay, flight: Math.max(0.15, flight), arc, kind });
  }

  puff(at: THREE.Vector3, now: number, pool: 'smoke' | 'dust', size = 1, life = 1.6): void {
    if (this.puffs.length >= MAX_PUFFS) this.puffs.shift();
    this.puffs.push({ at: at.clone(), start: now, life, size, rise: pool === 'smoke' ? 0.9 : 0.4, pool });
  }

  update(now: number): void {
    let na = 0;
    let nb = 0;
    this.shots = this.shots.filter((s) => now < s.start + s.flight);
    for (const s of this.shots) {
      const t = (now - s.start) / s.flight;
      if (t < 0) continue;
      const p = tmpV.lerpVectors(s.from, s.to, t);
      p.y += Math.sin(t * Math.PI) * s.arc;
      if (s.kind === 'ball' || s.kind === 'bullet') {
        tmpS.setScalar(s.kind === 'bullet' ? 0.35 : 1);
        tmpM.compose(p, tmpQ.identity(), tmpS);
        this.balls.setMatrixAt(nb++, tmpM);
        continue;
      }
      // Arrows point along their flight.
      tmpD.subVectors(s.to, s.from);
      tmpD.y += Math.cos(t * Math.PI) * Math.PI * s.arc;
      tmpD.normalize();
      tmpQ.setFromUnitVectors(X, tmpD);
      tmpS.set(s.kind === 'javelin' ? 1.8 : 1, 1, 1);
      tmpM.compose(p, tmpQ, tmpS);
      this.arrows.setMatrixAt(na++, tmpM);
    }
    this.arrows.count = na;
    this.balls.count = nb;
    let ns = 0;
    let nd = 0;
    this.puffs = this.puffs.filter((p) => now < p.start + p.life);
    for (const p of this.puffs) {
      const t = (now - p.start) / p.life;
      if (t < 0) continue;
      const s = p.size * (0.4 + t * 1.4) * (1 - t * 0.3);
      tmpV.copy(p.at);
      tmpV.y += t * p.rise;
      tmpV.x += this.wind.x * (now - p.start);
      tmpV.z += this.wind.z * (now - p.start);
      tmpS.setScalar(Math.max(0.01, s * (1 - t * t)));
      tmpM.compose(tmpV, tmpQ.setFromAxisAngle(X, t * 2), tmpS);
      if (p.pool === 'smoke') this.smoke.setMatrixAt(ns++, tmpM);
      else this.dust.setMatrixAt(nd++, tmpM);
    }
    this.smoke.count = ns;
    this.dust.count = nd;
    for (const m of [this.arrows, this.balls, this.smoke, this.dust]) m.instanceMatrix.needsUpdate = true;
  }
}
