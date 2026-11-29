import * as THREE from 'three';
import { isOnMap } from '../rt/combat';
import type { P2, RtEvent, RtState, RtUnit } from '../rt/types';
import { Armies } from './armies';
import type { Biome } from './biome';
import { Effects } from './effects';
import { lightingFor, Rain } from './sky';
import { buildTerrain, CELL, cellOverlay, Ground, SKIRT } from './terrain3d';

export interface Ghost {
  x: number;
  y: number;
  facing: number;
}

export interface OverlayState {
  selected: string[];
  /** Units whose orders are drawn (usually the selection). */
  showOrders: string[];
  /** Pending formation (order drag). */
  ghosts: Ghost[];
  ghostSide: 'blue' | 'red';
  /** Command radius of the selected general. */
  radius: { unitId: string; r: number } | null;
  /** Shooting range fans for selected shooters. */
  ranges: { unitId: string; r: number; arcDeg: number }[];
  /** Units to pulse (tutorial). */
  pulse: string[];
  /** Skill targeting: valid targets. */
  targets: string[];
  /** Units not drawn (enemies out of sight). */
  hidden: Set<string>;
}

const SEL_COLOR = { blue: 0xf0c040, red: 0xf0c040 };
const MAX_V = 12000;

/** The 3D battlefield: renderer, RTS camera, terrain, soldiers, effects and ground overlays. */
export class View3D {
  readonly renderer: THREE.WebGLRenderer;
  readonly canvas: HTMLCanvasElement;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(42, 1, 0.5, 600);
  ground: Ground | null = null;
  armies: Armies | null = null;
  private groundMesh: THREE.Mesh | null = null;
  private world = new THREE.Group();
  private effects = new Effects();
  private sun = new THREE.DirectionalLight(0xffffff, 1.6);
  private hemi = new THREE.HemisphereLight(0xffffff, 0x666655, 1.1);
  private rings: THREE.Mesh[] = [];
  private bigRing: THREE.Mesh;
  private lines: THREE.Mesh;
  private linePos = new Float32Array(MAX_V * 3);
  private lineCol = new Float32Array(MAX_V * 4);
  private nv = 0;
  private zone: THREE.Mesh | null = null;
  private rain: Rain | null = null;
  /** Fog weather: fog distances as multiples of the camera distance. */
  private fogScale: { near: number; far: number } | null = null;
  private raycaster = new THREE.Raycaster();
  // Camera rig.
  target = new THREE.Vector3();
  dist = 60;
  yaw = 0;
  private cur = { x: 0, z: 0, dist: 60, yaw: 0 };
  minDist = 9;
  maxDist = 120;
  /** Screen padding the HUD covers (px), for fitting the camera. */
  padding = { top: 56, bottom: 120 };

  constructor(private host: HTMLElement) {
    const touch = matchMedia('(pointer: coarse)').matches;
    this.renderer = new THREE.WebGLRenderer({ antialias: !touch || devicePixelRatio < 2, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.5 : 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.canvas = this.renderer.domElement;
    this.canvas.className = 'view3d';
    host.append(this.canvas);
    this.scene.add(this.world, this.effects.group, this.hemi, this.sun, this.sun.target);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0008;
    this.sun.shadow.normalBias = 0.04;
    const ringGeo = new THREE.RingGeometry(1.75, 2.15, 40);
    ringGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 40; i++) {
      const m = new THREE.Mesh(
        ringGeo,
        new THREE.MeshBasicMaterial({ color: 0xf0c040, transparent: true, opacity: 0.85, depthTest: false }),
      );
      m.renderOrder = 5;
      m.visible = false;
      this.rings.push(m);
      this.scene.add(m);
    }
    const big = new THREE.RingGeometry(0.97, 1, 72);
    big.rotateX(-Math.PI / 2);
    this.bigRing = new THREE.Mesh(
      big,
      new THREE.MeshBasicMaterial({ color: 0xf0c040, transparent: true, opacity: 0.6, depthTest: false }),
    );
    this.bigRing.renderOrder = 4;
    this.bigRing.visible = false;
    this.scene.add(this.bigRing);
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.BufferAttribute(this.linePos, 3).setUsage(THREE.DynamicDrawUsage));
    lg.setAttribute('color', new THREE.BufferAttribute(this.lineCol, 4).setUsage(THREE.DynamicDrawUsage));
    this.lines = new THREE.Mesh(
      lg,
      new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide }),
    );
    this.lines.renderOrder = 6;
    this.lines.frustumCulled = false;
    this.scene.add(this.lines);
    this.resize();
    new ResizeObserver(() => this.resize()).observe(host);
  }

  resize(): void {
    const w = this.host.clientWidth || innerWidth;
    const h = this.host.clientHeight || innerHeight;
    this.renderer.setSize(w, h, false);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  load(state: RtState, biome: Biome, seed: number): void {
    this.clear();
    const g = new Ground(state.map, state.roadLines);
    this.ground = g;
    const { group, ground } = buildTerrain(g, biome, seed);
    this.groundMesh = ground;
    this.world.add(group);
    this.armies = new Armies(state, g);
    this.world.add(this.armies.group);
    const L = lightingFor(biome, state.conditions);
    this.scene.background = L.sky;
    // Mist (Wave B profiles): valleys and woods close the view in.
    const mist = biome.profile?.mist ?? 1;
    this.scene.fog = new THREE.Fog(L.sky, L.fogNear * mist, L.fogFar * mist);
    this.hemi.color.copy(L.hemiSky);
    this.hemi.groundColor.copy(L.hemiGround);
    this.hemi.intensity = L.hemiIntensity;
    this.sun.color.copy(L.sunColor);
    this.sun.intensity = L.sunIntensity;
    ((ground.material as THREE.MeshLambertMaterial).color).setScalar(L.groundTint);
    const cx = (g.w * CELL) / 2;
    const cz = (g.h * CELL) / 2;
    this.sun.position.set(cx + L.sunDir.x * 90, L.sunDir.y * 90, cz + L.sunDir.z * 90);
    this.sun.target.position.set(cx, 0, cz);
    // Weather in the air.
    const c = state.conditions;
    const wind = { x: Math.cos(c.windDir) * c.wind, z: Math.sin(c.windDir) * c.wind };
    this.effects.setWind(wind.x, wind.z);
    this.fogScale = c.weather === 'fog' ? { near: 0.55, far: 1.5 } : null;
    if (c.weather === 'rain') {
      this.rain = new Rain(matchMedia('(pointer: coarse)').matches ? 1400 : 2600, wind);
      this.scene.add(this.rain.mesh);
    }
    const sc = this.sun.shadow.camera;
    const half = (Math.max(g.w, g.h) * CELL) / 2 + 12;
    sc.left = -half;
    sc.right = half;
    sc.top = half;
    sc.bottom = -half;
    sc.near = 1;
    sc.far = 220;
    sc.updateProjectionMatrix();
    this.maxDist = Math.max(70, g.w * CELL * 1.25);
  }

  clear(): void {
    for (const c of [...this.world.children]) {
      this.world.remove(c);
      c.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
      });
    }
    this.armies?.dispose();
    this.armies = null;
    if (this.rain) {
      this.scene.remove(this.rain.mesh);
      this.rain.mesh.geometry.dispose();
      this.rain = null;
    }
    this.ground = null;
    this.groundMesh = null;
    this.showZone(null);
  }

  showZone(cells: { x: number; y: number }[] | null): void {
    if (this.zone) {
      this.scene.remove(this.zone);
      this.zone.geometry.dispose();
      this.zone = null;
    }
    if (cells && this.ground) {
      this.zone = cellOverlay(this.ground, cells, 0x2f5d9e, 0.22);
      this.scene.add(this.zone);
    }
  }

  // ---------- Camera ----------

  private pitchFor(d: number): number {
    // Tactical overview: nearly straight down, eased in and out with the camera.
    if (this.overviewK > 0.001) {
      const t = (d - this.minDist) / (this.maxDist - this.minDist);
      const normal = 0.42 + Math.max(0, Math.min(1, t)) * 0.44;
      return normal + (1.42 - normal) * this.overviewK;
    }
    const t = (d - this.minDist) / (this.maxDist - this.minDist);
    return 0.42 + Math.max(0, Math.min(1, t)) * 0.44;
  }

  /** Tactical overview (Wave A): 0 = normal camera, 1 = top-down. */
  private overviewK = 0;
  private overviewOn = false;
  private beforeOverview: { x: number; z: number; dist: number; yaw: number } | null = null;

  get overview(): boolean {
    return this.overviewOn;
  }

  /** Switches the high top-down view on or off; off puts the camera back where it was. */
  setOverview(on: boolean): void {
    if (on === this.overviewOn || !this.ground) return;
    this.overviewOn = on;
    if (on) {
      this.beforeOverview = { x: this.target.x, z: this.target.z, dist: this.dist, yaw: this.yaw };
      this.yaw = this.cur.yaw;
      this.fit(undefined, false);
    } else if (this.beforeOverview) {
      const b = this.beforeOverview;
      this.target.x = b.x;
      this.target.z = b.z;
      this.dist = b.dist;
      this.yaw = b.yaw;
      this.beforeOverview = null;
    }
  }

  /** The four ground points (cells) at the corners of the free view, for the minimap. */
  footprint(): ({ x: number; y: number } | null)[] {
    const r = this.canvas.getBoundingClientRect();
    const top = r.top + this.padding.top + 8;
    const bot = r.bottom - this.padding.bottom;
    return [
      this.screenToCell(r.left, top),
      this.screenToCell(r.right, top),
      this.screenToCell(r.right, bot),
      this.screenToCell(r.left, bot),
    ];
  }

  private placeCamera(): void {
    const p = this.pitchFor(this.cur.dist);
    const h = Math.cos(p) * this.cur.dist;
    const ty = this.ground ? this.ground.standY(this.cur.x / CELL, this.cur.z / CELL) * 0.6 : 0;
    this.camera.position.set(this.cur.x + Math.sin(this.cur.yaw) * h, ty + Math.sin(p) * this.cur.dist, this.cur.z + Math.cos(this.cur.yaw) * h);
    this.camera.lookAt(this.cur.x, ty, this.cur.z);
  }

  private clampTarget(): void {
    if (!this.ground) return;
    const m = 2 * CELL;
    this.target.x = Math.min(this.ground.w * CELL + m, Math.max(-m, this.target.x));
    this.target.z = Math.min(this.ground.h * CELL + m, Math.max(-m, this.target.z));
    this.dist = Math.min(this.maxDist * (this.overviewOn ? 1.25 : 1), Math.max(this.minDist, this.dist));
  }

  private worldPerPixel(): number {
    return (2 * this.cur.dist * Math.tan((this.camera.fov * Math.PI) / 360)) / (this.canvas.clientHeight || 800);
  }

  pan(dx: number, dy: number): void {
    const k = this.worldPerPixel() * 1.15;
    const c = Math.cos(this.yaw);
    const s = Math.sin(this.yaw);
    this.target.x += (-dx * c - dy * s) * k;
    this.target.z += (dx * s - dy * c) * k;
    this.clampTarget();
    // Panning follows the finger without lag.
    this.cur.x = this.target.x;
    this.cur.z = this.target.z;
  }

  /** Keyboard pan in screen directions, in world units. */
  nudge(right: number, fwd: number): void {
    const c = Math.cos(this.yaw);
    const s = Math.sin(this.yaw);
    this.target.x += right * c - fwd * s;
    this.target.z += -right * s - fwd * c;
    this.clampTarget();
  }

  zoomAt(factor: number, px?: number, py?: number): void {
    const before = px !== undefined && py !== undefined ? this.groundPoint(px, py) : null;
    this.dist *= factor;
    this.clampTarget();
    if (before) {
      const k = 1 - Math.min(this.dist / this.cur.dist, 1.6);
      this.target.x += (before.x - this.target.x) * k * 0.9;
      this.target.z += (before.z - this.target.z) * k * 0.9;
      this.clampTarget();
    }
  }

  rotate(d: number): void {
    this.yaw += d;
  }

  focus(cx: number, cy: number, dist?: number): void {
    this.target.set(cx * CELL, 0, cy * CELL);
    if (dist !== undefined) this.dist = dist;
    this.clampTarget();
  }

  /**
   * Frames the whole battlefield, leaning towards `towards` (the player's army), inside the
   * part of the screen the HUD leaves free (`padding`, measured by the battle screen).
   */
  fit(towards?: P2, snap = true): void {
    if (!this.ground) return;
    const g = this.ground;
    const aspect = this.camera.aspect;
    const W = this.canvas.clientWidth || 1200;
    const H = this.canvas.clientHeight || 800;
    const freeTop = this.padding.top;
    const freeH = Math.max(H * 0.45, H - this.padding.top - this.padding.bottom);
    const span = Math.max(g.w * CELL * 0.95, (g.h * CELL * 1.25) * aspect);
    const maxD = this.maxDist * (this.overviewOn ? 1.25 : 1);
    this.dist = Math.min(maxD, (span / aspect / 2 / Math.tan((this.camera.fov * Math.PI) / 360)) * 1.05);
    this.yaw = Math.round(this.yaw / (Math.PI * 2)) * Math.PI * 2;
    const cx = g.w / 2 + (towards ? (towards.x - g.w / 2) * 0.15 : 0);
    this.target.set(cx * CELL, 0, (g.h / 2) * CELL);
    // Measure the field on screen and adjust: it should fill the free area (between the top
    // bar and the bottom tray) and sit in its middle.
    const save = { ...this.cur };
    const corners: [number, number][] = [
      [0, 0],
      [g.w, 0],
      [0, g.h],
      [g.w, g.h],
    ];
    for (let k = 0; k < 6; k++) {
      this.cur = { x: this.target.x, z: this.target.z, dist: this.dist, yaw: this.yaw };
      const pitch = this.overviewOn ? 1.42 : this.pitchFor(this.dist);
      this.overviewK = this.overviewOn ? 1 : this.overviewK;
      this.placeCamera();
      this.camera.updateMatrixWorld();
      const ps = corners.map(([x, y]) => {
        const v = new THREE.Vector3(x * CELL, g.standY(x, y), y * CELL).project(this.camera);
        return { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H };
      });
      const minX = Math.min(...ps.map((p) => p.x));
      const maxX = Math.max(...ps.map((p) => p.x));
      const minY = Math.min(...ps.map((p) => p.y));
      const maxY = Math.max(...ps.map((p) => p.y));
      const s = Math.max((maxX - minX) / (W * 0.96), (maxY - minY) / (freeH * 0.94));
      const wpp = (2 * this.dist * Math.tan((this.camera.fov * Math.PI) / 360)) / H;
      const off = (minY + maxY) / 2 - (freeTop + freeH / 2);
      this.target.z += (off * wpp) / Math.max(0.35, Math.sin(pitch));
      this.dist = Math.min(maxD, Math.max(this.minDist, this.dist * (0.55 + 0.45 * s)));
    }
    this.clampTarget();
    if (snap) this.cur = { x: this.target.x, z: this.target.z, dist: this.dist, yaw: this.yaw };
    else this.cur = save;
    this.placeCamera();
  }

  private sweepUntil = 0;

  /** Opening shot: the camera starts high and turned, and settles slowly on the field. */
  sweep(): void {
    this.cur.dist = Math.min(this.maxDist * 1.6, this.dist * 1.8);
    this.cur.yaw = this.yaw - 0.7;
    this.cur.z += 10;
    this.sweepUntil = performance.now() + 3200;
  }

  private stepCamera(dt: number): void {
    const slow = performance.now() < this.sweepUntil;
    const k = 1 - Math.exp(-dt * (slow ? 1.4 : 10));
    this.cur.x += (this.target.x - this.cur.x) * k;
    this.cur.z += (this.target.z - this.cur.z) * k;
    this.cur.dist += (this.dist - this.cur.dist) * k;
    this.cur.yaw += (this.yaw - this.cur.yaw) * k;
    this.overviewK += ((this.overviewOn ? 1 : 0) - this.overviewK) * (1 - Math.exp(-dt * 6));
    this.placeCamera();
  }

  // ---------- Picking ----------

  groundPoint(px: number, py: number): THREE.Vector3 | null {
    if (!this.groundMesh) return null;
    const r = this.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((px - r.left) / r.width) * 2 - 1, -((py - r.top) / r.height) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.camera);
    const hit = this.raycaster.intersectObject(this.groundMesh, false)[0];
    return hit ? hit.point : null;
  }

  /** Cell coordinates under a screen point (continuous), or null off the ground. */
  screenToCell(px: number, py: number): P2 | null {
    const p = this.groundPoint(px, py);
    return p ? { x: p.x / CELL, y: p.z / CELL } : null;
  }

  /** Screen position of a point in cell coordinates, `lift` world units above the ground. */
  project(cx: number, cy: number, lift = 0): { x: number; y: number; visible: boolean } {
    const y = (this.ground?.standY(cx, cy) ?? 0) + lift;
    const v = new THREE.Vector3(cx * CELL, y, cy * CELL).project(this.camera);
    const r = this.canvas.getBoundingClientRect();
    return {
      x: r.left + ((v.x + 1) / 2) * r.width,
      y: r.top + ((1 - v.y) / 2) * r.height,
      visible: v.z < 1 && v.z > -1,
    };
  }

  // ---------- Frame ----------

  /** Spawns projectiles and puffs for the sim's events. */
  onEvents(events: RtEvent[], state: RtState, now: number): void {
    if (!this.armies) return;
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    for (const e of events) {
      if (e.type === 'shot') {
        this.armies.noteShot(e.unitId, now);
        const n = e.kind === 'ball' ? 1 : e.kind === 'bullet' ? 8 : e.kind === 'javelin' ? 8 : 12;
        for (let i = 0; i < n; i++) {
          if (!this.armies.figurePos(e.unitId, a) || !this.armies.figurePos(e.targetId, b)) break;
          b.x += (Math.random() - 0.5) * 1.2;
          b.z += (Math.random() - 0.5) * 1.2;
          b.y -= 0.4;
          this.effects.shoot(a, b, e.kind, now, e.flight, Math.random() * 0.35);
          if ((e.kind === 'bullet' && i % 2 === 0) || e.kind === 'ball') {
            a.y += 0.2;
            this.effects.puff(a, now, 'smoke', e.kind === 'ball' ? 1.6 : 0.7, e.kind === 'ball' ? 2.5 : 1.8);
          }
        }
      } else if (e.type === 'charge') {
        const t = state.units.find((u) => u.id === e.targetId);
        if (t && this.ground) {
          for (let i = 0; i < 6; i++) {
            a.set((t.x + (Math.random() - 0.5) * 0.8) * CELL, this.ground.standY(t.x, t.y) + 0.2, (t.y + (Math.random() - 0.5) * 0.8) * CELL);
            this.effects.puff(a, now, 'dust', 0.9, 1.4);
          }
        }
      }
    }
  }

  private dustTimer = 0;

  render(state: RtState, alpha: number, now: number, dt: number, ov: OverlayState): void {
    this.stepCamera(dt);
    if (this.armies && this.ground) {
      this.armies.update(state, alpha, now, dt, ov.hidden);
      this.dustTimer += dt;
      if (this.dustTimer > 0.18) {
        this.dustTimer = 0;
        // Running horses kick up dust.
        for (const u of state.units) {
          if (!isOnMap(u) || !u.running || !(u.type.category === 'cavalry' || u.type.category === 'chariot')) continue;
          const p = this.armies.anchor(u, alpha);
          const v = new THREE.Vector3(
            (p.x - Math.cos(p.a) * 0.4) * CELL,
            this.ground.standY(p.x, p.y) + 0.1,
            (p.y - Math.sin(p.a) * 0.4) * CELL,
          );
          v.x += (Math.random() - 0.5) * 2;
          v.z += (Math.random() - 0.5) * 2;
          this.effects.puff(v, now, 'dust', 0.8, 1.2);
        }
      }
      this.overlays(state, alpha, now, ov);
    }
    this.effects.update(now);
    this.rain?.update(new THREE.Vector3(this.cur.x, 0, this.cur.z), now);
    if (this.fogScale && this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.near = this.cur.dist * this.fogScale.near;
      this.scene.fog.far = this.cur.dist * this.fogScale.far;
    }
    this.renderer.render(this.scene, this.camera);
  }

  /** A picture of the field as it is now (the victory banner), or null if the canvas can't. */
  snapshot(): string | null {
    try {
      this.renderer.render(this.scene, this.camera);
      return this.canvas.toDataURL('image/jpeg', 0.82);
    } catch {
      return null;
    }
  }

  // ---------- Overlays ----------

  private overlays(state: RtState, alpha: number, now: number, ov: OverlayState): void {
    const g = this.ground!;
    const arm = this.armies!;
    let ri = 0;
    const ring = (u: RtUnit, color: number, scale: number, opacity: number) => {
      const m = this.rings[ri++];
      if (!m) return;
      const p = arm.anchor(u, alpha);
      m.visible = true;
      m.position.set(p.x * CELL, g.standY(p.x, p.y) + 0.12, p.y * CELL);
      m.scale.setScalar(scale);
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.color.set(color);
      mat.opacity = opacity;
    };
    const live = (id: string) => state.units.find((u) => u.id === id && isOnMap(u));
    for (const id of ov.selected) {
      const u = live(id);
      if (u) ring(u, SEL_COLOR[u.side], 1, 0.9);
    }
    const pulse = 0.5 + 0.5 * Math.sin(now * 5);
    for (const id of ov.pulse) {
      const u = live(id);
      if (u) ring(u, 0xffd24a, 1.15 + pulse * 0.15, 0.5 + pulse * 0.4);
    }
    for (const id of ov.targets) {
      const u = live(id);
      if (u) ring(u, 0x7fd36b, 1.1, 0.6 + pulse * 0.3);
    }
    for (let i = ri; i < this.rings.length; i++) this.rings[i]!.visible = false;

    if (ov.radius) {
      const u = live(ov.radius.unitId);
      if (u) {
        const p = arm.anchor(u, alpha);
        this.bigRing.visible = true;
        this.bigRing.position.set(p.x * CELL, g.standY(p.x, p.y) + 0.15, p.y * CELL);
        this.bigRing.scale.setScalar((ov.radius.r + 0.5) * CELL);
      } else this.bigRing.visible = false;
    } else this.bigRing.visible = false;

    // Order arrows, range fans and the formation preview share one dynamic mesh.
    this.nv = 0;
    for (const r of ov.ranges) {
      const u = live(r.unitId);
      if (u) this.fan(u, alpha, r.r, r.arcDeg);
    }
    for (const id of ov.showOrders) {
      const u = live(id);
      if (!u) continue;
      const p = arm.anchor(u, alpha);
      const o = u.order;
      if (o.kind === 'move' && (u.path.length || o.facing !== undefined)) {
        const pts = [{ x: p.x, y: p.y }, ...u.path];
        this.ribbon(pts, u.side === 'blue' ? [0.18, 0.36, 0.62, 0.55] : [0.7, 0.23, 0.23, 0.55], 0.32);
        const end = pts[pts.length - 1]!;
        if (o.facing !== undefined) this.marker(end.x, end.y, o.facing, [0.94, 0.75, 0.25, 0.8]);
      } else if (o.kind === 'attack') {
        const t = live(o.targetId);
        if (t) {
          const q = arm.anchor(t, alpha);
          this.ribbon([{ x: p.x, y: p.y }, { x: q.x, y: q.y }], [0.85, 0.2, 0.15, 0.6], 0.36, true);
        }
      }
    }
    for (const gh of ov.ghosts) {
      this.marker(gh.x, gh.y, gh.facing, [0.94, 0.75, 0.25, 0.9]);
      this.box(gh.x, gh.y, gh.facing, ov.ghostSide === 'blue' ? [0.18, 0.36, 0.62, 0.35] : [0.7, 0.23, 0.23, 0.35]);
    }
    const geo = this.lines.geometry;
    geo.setDrawRange(0, this.nv);
    (geo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
    (geo.getAttribute('color') as THREE.BufferAttribute).needsUpdate = true;
  }

  private vtx(x: number, y: number, lift: number, c: number[]): void {
    if (this.nv >= MAX_V) return;
    const g = this.ground!;
    const i = this.nv++;
    this.linePos[i * 3] = x * CELL;
    this.linePos[i * 3 + 1] = g.standY(x, y) + lift;
    this.linePos[i * 3 + 2] = y * CELL;
    this.lineCol.set(c, i * 4);
  }

  private quad(a: P2, b: P2, c: P2, d: P2, col: number[], lift = 0.2): void {
    this.vtx(a.x, a.y, lift, col);
    this.vtx(b.x, b.y, lift, col);
    this.vtx(c.x, c.y, lift, col);
    this.vtx(c.x, c.y, lift, col);
    this.vtx(b.x, b.y, lift, col);
    this.vtx(d.x, d.y, lift, col);
  }

  /** A translucent arrow along a path, in cell coordinates. */
  private ribbon(pts: P2[], col: number[], width: number, head = true): void {
    const w = width / CELL;
    const dense: P2[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i]!;
      const b = pts[i + 1]!;
      const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 0.3));
      for (let k = 0; k < n; k++) dense.push({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n });
    }
    dense.push(pts[pts.length - 1]!);
    if (dense.length < 2) return;
    // Stop short of the end to leave room for the head.
    const last = dense[dense.length - 1]!;
    const prev = dense[dense.length - 2]!;
    const ang = Math.atan2(last.y - prev.y, last.x - prev.x);
    const headLen = 0.45;
    const tip = last;
    const baseP = { x: last.x - Math.cos(ang) * headLen, y: last.y - Math.sin(ang) * headLen };
    dense[dense.length - 1] = baseP;
    for (let i = 0; i < dense.length - 1; i++) {
      const a = dense[i]!;
      const b = dense[i + 1]!;
      const t = Math.atan2(b.y - a.y, b.x - a.x);
      const nx = -Math.sin(t) * w;
      const ny = Math.cos(t) * w;
      this.quad({ x: a.x + nx, y: a.y + ny }, { x: a.x - nx, y: a.y - ny }, { x: b.x + nx, y: b.y + ny }, { x: b.x - nx, y: b.y - ny }, col);
    }
    if (head) {
      const hw = w * 3;
      const nx = -Math.sin(ang) * hw;
      const ny = Math.cos(ang) * hw;
      this.vtx(baseP.x + nx, baseP.y + ny, 0.2, col);
      this.vtx(baseP.x - nx, baseP.y - ny, 0.2, col);
      this.vtx(tip.x, tip.y, 0.2, col);
    }
  }

  /** A facing tick at a destination. */
  private marker(x: number, y: number, facing: number, col: number[]): void {
    const c = Math.cos(facing);
    const s = Math.sin(facing);
    const L = 0.55;
    const W = 0.14;
    this.vtx(x - s * W, y + c * W, 0.22, col);
    this.vtx(x + s * W, y - c * W, 0.22, col);
    this.vtx(x + c * L, y + s * L, 0.22, col);
  }

  /** The footprint of a unit at a destination. */
  private box(x: number, y: number, facing: number, col: number[]): void {
    const c = Math.cos(facing);
    const s = Math.sin(facing);
    const hw = 0.44;
    const hd = 0.22;
    const pt = (f: number, l: number) => ({ x: x + c * f - s * l, y: y + s * f + c * l });
    this.quad(pt(hd, -hw), pt(hd, hw), pt(-hd, -hw), pt(-hd, hw), col, 0.18);
  }

  private fan(u: RtUnit, alpha: number, r: number, arcDeg: number): void {
    const p = this.armies!.anchor(u, alpha);
    const col = [0.95, 0.85, 0.5, 0.16];
    const n = 16;
    const a0 = p.a - (arcDeg * Math.PI) / 180;
    const a1 = p.a + (arcDeg * Math.PI) / 180;
    for (let i = 0; i < n; i++) {
      const t0 = a0 + ((a1 - a0) * i) / n;
      const t1 = a0 + ((a1 - a0) * (i + 1)) / n;
      this.vtx(p.x, p.y, 0.16, col);
      this.vtx(p.x + Math.cos(t0) * r, p.y + Math.sin(t0) * r, 0.16, col);
      this.vtx(p.x + Math.cos(t1) * r, p.y + Math.sin(t1) * r, 0.16, col);
    }
  }

  get skirt(): number {
    return SKIRT;
  }
}
