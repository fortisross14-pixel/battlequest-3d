import * as THREE from 'three';
import { Cohesion, type Side } from '../core/types';
import type { RtState, RtUnit } from '../rt/types';
import { figureGeometry, figurePlan, type FigureKind, type FigurePlan } from './models';
import { CELL, type Ground } from './terrain3d';
import { vatMesh, vatModel, type VatModel } from './vat';

/** Figures are drawn a little larger than life so formations read from far away. */
export const FIG_SCALE = 1.35;

interface Fig {
  kind: FigureKind;
  key: string;
  index: number;
  extra: boolean;
  /** -1 = never shown (a unit that started below full strength). */
  slot: number;
  alive: boolean;
  deadAt: number;
  x: number;
  z: number;
  heading: number;
  phase: number;
  /** Walking this frame (baked models pick their clip from it). */
  moving?: boolean;
  jx: number;
  jz: number;
  seed: number;
}

interface UnitFigs {
  unitId: string;
  side: Side;
  plan: FigurePlan;
  figs: Fig[];
  /** Interpolation: anchor positions before and after the last sim step. */
  px: number;
  py: number;
  pa: number;
}

const tmpM = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();
const tmpQ2 = new THREE.Quaternion();
const tmpV = new THREE.Vector3();
const tmpS = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const FWD_AXIS = new THREE.Vector3(0, 0, 1);
const SIDE_AXIS = new THREE.Vector3(1, 0, 0);
const WHITE = new THREE.Color(1, 1, 1);
const CORPSE = new THREE.Color(0.55, 0.52, 0.5);

function rand(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** Wraps an angle difference to (-π, π]. */
function wrap(a: number): number {
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a <= -Math.PI) a += 2 * Math.PI;
  return a;
}

/** The soldiers on the field: one instanced mesh per figure kind and side. */
export class Armies {
  readonly group = new THREE.Group();
  private meshes = new Map<string, THREE.InstancedMesh>();
  private units = new Map<string, UnitFigs>();
  private rnd = rand(12345);
  /** When each unit last loosed a volley (its archers play the shoot clip for a while). */
  private shotAt = new Map<string, number>();

  noteShot(unitId: string, time: number): void {
    this.shotAt.set(unitId, time);
  }

  /** Meshes drawn from baked models, by mesh key. */
  private vats = new Map<string, VatModel>();

  constructor(
    state: RtState,
    private ground: Ground,
  ) {
    const counts = new Map<string, number>();
    const add = (kind: FigureKind, side: Side, n: number) => counts.set(`${kind}-${side}`, (counts.get(`${kind}-${side}`) ?? 0) + n);
    for (const u of state.units) {
      const p = figurePlan(u.type);
      add(p.kind, u.side, p.count);
      for (const e of p.extras ?? []) add(meshKind(e), u.side, e.count);
    }
    const next = new Map<string, number>();
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    for (const [key, n] of counts) {
      const [kind, side] = key.split('-') as [FigureKind, Side];
      const vat = kind.startsWith('vat_') ? vatModel(kind.slice(4)) : undefined;
      const m = vat ? vatMesh(vat, side, n) : new THREE.InstancedMesh(figureGeometry(kind, side), mat, n);
      if (vat) this.vats.set(key, vat);
      m.castShadow = true;
      m.frustumCulled = false;
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      for (let i = 0; i < n; i++) m.setColorAt(i, WHITE);
      this.meshes.set(key, m);
      this.group.add(m);
      next.set(key, 0);
    }
    for (const u of state.units) {
      const plan = figurePlan(u.type);
      const figs: Fig[] = [];
      const mk = (kind: FigureKind, extra: boolean, slot: number, mesh: FigureKind = kind) => {
        const key = `${mesh}-${u.side}`;
        const index = next.get(key)!;
        next.set(key, index + 1);
        figs.push({
          kind,
          key,
          index,
          extra,
          slot,
          alive: slot >= 0,
          deadAt: -1,
          x: u.x * CELL,
          z: u.y * CELL,
          heading: u.angle,
          phase: this.rnd() * 6,
          jx: (this.rnd() - 0.5) * 2,
          jz: (this.rnd() - 0.5) * 2,
          seed: this.rnd(),
        });
      };
      const start = aliveCount(plan, u.strength);
      const emblemOf = () => (plan.vatEmblems ? plan.vatEmblems[Math.floor(this.rnd() * plan.vatEmblems.length)]! : Math.floor(this.rnd() * 4));
      for (let i = 0; i < plan.count; i++) mk(plan.kind, false, i < start ? i : -1);
      if (this.vats.has(`${plan.kind}-${u.side}`)) {
        const m = this.meshes.get(`${plan.kind}-${u.side}`)!;
        const em = m.geometry.getAttribute('aEmblem') as THREE.InstancedBufferAttribute;
        for (const f of figs) if (f.kind === plan.kind) em.setX(f.index, emblemOf());
        em.needsUpdate = true;
      }
      for (const e of plan.extras ?? []) {
        const mesh = meshKind(e);
        for (let i = 0; i < e.count; i++) mk(e.kind, true, i, mesh);
        const m = this.vats.has(`${mesh}-${u.side}`) ? this.meshes.get(`${mesh}-${u.side}`)! : null;
        if (m) {
          const em = m.geometry.getAttribute('aEmblem') as THREE.InstancedBufferAttribute;
          for (const f of figs) if (f.extra && f.key === `${mesh}-${u.side}`) em.setX(f.index, Math.floor(this.rnd() * 4));
          em.needsUpdate = true;
        }
      }
      const uf: UnitFigs = { unitId: u.id, side: u.side, plan, figs, px: u.x, py: u.y, pa: u.angle };
      this.units.set(u.id, uf);
      // Start in formation.
      for (const f of figs) {
        const t = this.slotTarget(uf, u, f, u.x, u.y, u.angle, 0);
        f.x = t.x;
        f.z = t.z;
      }
    }
  }

  /** Call before each sim step so the next frames can interpolate. */
  snapshot(state: RtState): void {
    for (const u of state.units) {
      const uf = this.units.get(u.id);
      if (!uf) continue;
      uf.px = u.x;
      uf.py = u.y;
      uf.pa = u.angle;
    }
  }

  /** Interpolated anchor of a unit (cell coordinates). */
  anchor(u: RtUnit, alpha: number): { x: number; y: number; a: number } {
    const uf = this.units.get(u.id);
    if (!uf) return { x: u.x, y: u.y, a: u.angle };
    return {
      x: uf.px + (u.x - uf.px) * alpha,
      y: uf.py + (u.y - uf.py) * alpha,
      a: uf.pa + wrap(u.angle - uf.pa) * alpha,
    };
  }

  private slotTarget(uf: UnitFigs, u: RtUnit, f: Fig, ax: number, ay: number, a: number, t: number) {
    const p = uf.plan;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    let lat = 0;
    let fwd = 0;
    let face: number | null = null;
    if (f.extra) {
      if (f.kind === 'general') fwd = 0.3;
      else if (f.kind === 'banner') {
        fwd = -0.1;
        lat = 0.55;
      } else if (f.kind === 'pennon') {
        // A legendary unit's standard rides in the middle of its front rank.
        fwd = 0.15;
        lat = 0;
      } else if (f.kind === 'crew') {
        const gun = f.slot % 2;
        const k = Math.floor(f.slot / 2);
        lat = (gun - 0.5) * p.spacing + (k - 1) * 0.4;
        fwd = -0.55 - (k % 2) * 0.2;
      }
    } else {
      const alive = uf.figs.filter((g) => !g.extra && g.alive).length;
      if (u.formation === 'square' && alive >= 4) {
        // A hollow square, every man facing out.
        const per = Math.ceil(alive / 4);
        const half = Math.max(0.45, (per * p.spacing) / 2);
        const side = Math.floor(f.slot / per);
        const k = f.slot % per;
        const along = (k - (per - 1) / 2) * p.spacing;
        const out = [
          [half, along],
          [along, half],
          [-half, along],
          [along, -half],
        ][side % 4]!;
        fwd = out[0]!;
        lat = out[1]!;
        face = a + [0, Math.PI / 2, Math.PI, -Math.PI / 2][side % 4]!;
      } else {
        let files = p.files;
        let spacing = p.spacing;
        if (u.formation === 'column') files = Math.max(2, Math.round(p.files / 3));
        else if (u.formation === 'shieldwall') {
          files = Math.round(p.files * 1.25);
          spacing *= 0.82;
        }
        else if (u.frontage === 'wide') files = Math.round(p.files * 1.4);
        else if (u.frontage === 'deep') files = Math.max(2, Math.round(p.files * 0.65));
        const ranks = Math.max(1, Math.ceil(alive / files));
        const r = Math.floor(f.slot / files);
        const inRank = r === ranks - 1 ? alive - r * files : files;
        const file = f.slot % files;
        lat = (file - (inRank - 1) / 2) * spacing;
        fwd = ((ranks - 1) / 2 - r) * p.rankSpacing * (u.formation === 'column' ? 0.85 : u.formation === 'shieldwall' ? 0.8 : 1);
      }
    }
    let loose = p.loose;
    if (u.cohesion === Cohesion.Routed) loose = 0.9;
    else if (u.cohesion >= Cohesion.Fragmented) loose += 0.18;
    else if (u.cohesion === Cohesion.Disrupted) loose += 0.06;
    lat += f.jx * loose;
    fwd += f.jz * loose;
    // Melee: the front ranks surge and sway.
    if (u.engaged.length && !f.extra) {
      const r = Math.floor(f.slot / p.files);
      if (r <= 1) fwd += Math.sin(t * 5 + f.seed * 20) * 0.09 + 0.12;
    }
    const wx = ax * CELL + cos * fwd - sin * lat;
    const wz = ay * CELL + sin * fwd + cos * lat;
    return { x: wx, z: wz, face };
  }

  /** `hidden`: units the player cannot see (enemy out of sight) or not yet arrived. */
  update(state: RtState, alpha: number, time: number, dt: number, hidden: Set<string> = new Set()): void {
    for (const u of state.units) {
      const uf = this.units.get(u.id);
      if (!uf) continue;
      this.updateUnit(state, u, uf, alpha, time, dt, hidden.has(u.id) || u.reserve);
    }
    for (const m of this.meshes.values()) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  private kill(uf: UnitFigs, f: Fig, time: number): void {
    f.alive = false;
    f.deadAt = time + this.rnd() * 0.25;
    this.meshes.get(f.key)!.setColorAt(f.index, CORPSE);
    void uf;
  }

  private updateUnit(state: RtState, u: RtUnit, uf: UnitFigs, alpha: number, time: number, dt: number, unseen: boolean): void {
    const { x: ax, y: ay, a } = this.anchor(u, alpha);
    const plan = uf.plan;
    const main = uf.figs.filter((f) => !f.extra);
    // Casualties: drop figures until the count matches the unit's strength.
    const want = u.status === 'destroyed' ? 0 : aliveCount(plan, u.strength);
    let alive = main.filter((f) => f.alive);
    while (alive.length > want) {
      const k = Math.floor(Math.pow(this.rnd(), u.engaged.length ? 1.8 : 1) * alive.length);
      this.kill(uf, alive[k]!, time);
      alive = main.filter((f) => f.alive);
    }
    if (u.status === 'destroyed') for (const f of uf.figs) if (f.extra && f.alive) this.kill(uf, f, time);
    alive.sort((p, q) => p.slot - q.slot).forEach((f, i) => (f.slot = i));
    const hidden = u.status === 'fled' || unseen;
    const routed = u.cohesion === Cohesion.Routed;
    const speedW = (u.moving ? 2.2 : 1.4) * CELL * 0.35;
    const mounted = plan.mounted ?? (plan.kind === 'cavalry' || plan.kind === 'lightCavalry' || plan.kind === 'chariot' || plan.kind === 'elephant');
    for (const f of uf.figs) {
      const mesh = this.meshes.get(f.key)!;
      if (f.slot < 0 || hidden) {
        // Out of sight: keep the ranks in place so they don't run in when seen again.
        if (unseen && f.alive && f.slot >= 0) {
          const t = this.slotTarget(uf, u, f, ax, ay, a, time);
          f.x = t.x;
          f.z = t.z;
          f.heading = t.face ?? a;
        }
        mesh.setMatrixAt(f.index, tmpM.makeScale(0, 0, 0));
        continue;
      }
      if (f.alive) {
        const t = this.slotTarget(uf, u, f, ax, ay, a, time);
        const dx = t.x - f.x;
        const dz = t.z - f.z;
        const d = Math.hypot(dx, dz);
        const max = (speedW + d * 2.5) * dt;
        let moved = 0;
        if (d > 1e-4) {
          const k = Math.min(1, max / d);
          f.x += dx * k;
          f.z += dz * k;
          moved = d * k;
        }
        const v = moved / Math.max(dt, 1e-3);
        f.moving = v > 0.25;
        const want = v > 0.25 && d > 0.08 ? Math.atan2(dz, dx) : routed ? f.heading : (t.face ?? a);
        f.heading += wrap(want - f.heading) * Math.min(1, dt * 7);
        f.phase += v * dt * (mounted ? 6 : 9) + dt * 0.5;
      }
      const vat = this.vats.get(f.key);
      if (vat) {
        // Baked clips: thrust in the front ranks of a melee, walk on the move, else idle.
        const fr = mesh.geometry.getAttribute('aFrame') as THREE.InstancedBufferAttribute;
        const front = u.engaged.length > 0 && Math.floor(f.slot / plan.files) <= 1;
        const shooting = !!vat.clips.shoot && !u.engaged.length && !f.moving && time - (this.shotAt.get(u.id) ?? -99) < 3;
        const c = !f.alive ? vat.clips.idle! : front ? vat.clips.melee! : shooting ? vat.clips.shoot! : f.moving ? vat.clips.walk! : vat.clips.idle!;
        const t = !f.alive ? 0 : c === vat.clips.walk ? f.phase / (Math.PI * 2) : c === vat.clips.melee ? time * 1.3 + f.seed : c === vat.clips.shoot ? time * 0.7 + f.seed : time * 0.4 + f.seed;
        fr.setX(f.index, c.start + (Math.floor((t - Math.floor(t)) * c.frames) % c.frames));
        fr.needsUpdate = true;
      }
      const cx = f.x / CELL;
      const cz = f.z / CELL;
      let y = this.ground.standY(cx, cz);
      tmpQ.setFromAxisAngle(UP, -f.heading);
      let s = FIG_SCALE;
      if (f.alive && !vat) {
        const bob = Math.abs(Math.sin(f.phase)) * (mounted ? 0.08 : 0.05);
        y += bob;
        if (u.engaged.length && !f.extra && Math.floor(f.slot / plan.files) <= 1) {
          tmpQ2.setFromAxisAngle(FWD_AXIS, -Math.max(0, Math.sin(time * 7 + f.seed * 30)) * 0.35);
          tmpQ.multiply(tmpQ2);
        }
      } else if (!f.alive) {
        // Falls over, then lies in the grass.
        const k = Math.min(1, Math.max(0, (time - f.deadAt) / 0.5));
        const fall = k * k * (Math.PI / 2) * 0.95;
        tmpQ2.setFromAxisAngle(mounted ? SIDE_AXIS : FWD_AXIS, mounted ? fall : fall);
        tmpQ.multiply(tmpQ2);
        y -= k * 0.05;
        if (f.kind === 'banner' || f.kind === 'pennon') s = 0;
      }
      tmpV.set(f.x, y, f.z);
      tmpS.set(s, s, s);
      tmpM.compose(tmpV, tmpQ, tmpS);
      mesh.setMatrixAt(f.index, tmpM);
    }
  }

  /** World position of a random living figure of a unit (projectile origins and targets). */
  figurePos(unitId: string, out: THREE.Vector3): THREE.Vector3 | null {
    const uf = this.units.get(unitId);
    if (!uf) return null;
    const alive = uf.figs.filter((f) => f.alive && f.slot >= 0);
    const f = alive[Math.floor(this.rnd() * alive.length)];
    if (!f) return null;
    return out.set(f.x, this.ground.standY(f.x / CELL, f.z / CELL) + 0.5, f.z);
  }

  dispose(): void {
    for (const m of this.meshes.values()) m.dispose();
  }
}

/** The mesh an extra figure is drawn with: its baked model when it has one. */
function meshKind(e: { kind: FigureKind; model?: string }): FigureKind {
  return (e.model ? `vat_${e.model}` : e.kind) as FigureKind;
}

export function aliveCount(plan: FigurePlan, strength: number): number {
  if (strength <= 0.5) return 0;
  return Math.max(1, Math.min(plan.count, Math.round((plan.count * strength) / 100)));
}
