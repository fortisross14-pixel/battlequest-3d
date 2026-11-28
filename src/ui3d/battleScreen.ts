import { Cohesion, type Side } from '../core/types';
import { badgeSvg } from '../render/pictograms';
import type { RtAi } from '../rt/ai';
import { angleTo, arcOf, canShoot, damageCalc, dist, isFighting, isOnMap, isRouted, isShooter, shootRange, wrap } from '../rt/combat';
import { conditionsText, type Weather } from '../rt/conditions';
import { RT } from '../rt/config';
import { fatigueTier, formationsOf, type Formation, type Frontage } from '../rt/depth';
import {
  applyCommand,
  drainEvents,
  formatClock,
  generalUnitOf,
  lostFraction,
  skillNeedsTarget,
  step,
  unitById,
  updateSight,
  validSkillTarget,
} from '../rt/sim';
import type { RtTutorialStep } from '../rt/tutorials';
import type { P2, RtEvent, RtState, RtUnit } from '../rt/types';
import type { Biome } from '../render3d/biome';
import type { Ghost, OverlayState, View3D } from '../render3d/view3d';
import { generalArt, troopArt } from '../ui/art';
import { openBubble, type Bubble, type Petal } from './bubble';
import { sound } from './sound';
import { el } from '../ui/hud';
import { attackLine, infoCard, RT_TAG_TEXT } from './info';

export interface BattleScreenOpts {
  title: string;
  state: RtState;
  biome: Biome;
  seed: number;
  ai: RtAi;
  /** Deployment cells: the battle starts paused in a deployment phase. */
  deployZone?: { x: number; y: number }[];
  tutorial?: RtTutorialStep[];
  objective?: (s: RtState) => string;
  /** Title card lines: "490 BC · Antiquity" and the tactical problem. */
  subtitle?: string;
  problem?: string;
  /** Stars already earned here (the title card shows them). */
  starsEarned?: number;
  onEnd: (s: RtState, extra: BattleExtras) => void;
  onExit: (s: RtState, extra: BattleExtras) => void;
}

/** What the battle screen saw, for the aftermath screens. */
export interface BattleStats {
  skills: { side: Side; name: string }[];
  /** Flank and rear charges landed, per side. */
  flankCharges: Record<Side, number>;
  charges: Record<Side, number>;
  volleys: Record<Side, number>;
}
export interface BattleExtras {
  stats: BattleStats;
  /** The field at the end of the battle (JPEG data URL). */
  snapshot: string | null;
}

const WEATHER_ICON: Record<Weather, string> = { clear: '☀', overcast: '☁', rain: '☔', fog: '≋' };
const FORMATION_LABEL: Record<Formation, string> = {
  line: '▭ Line',
  column: '▯ Column',
  square: '◻ Square',
  shieldwall: '▬ Shield wall',
};
const COHESION_TEXT = ['Steady', 'Disrupted', 'Fragmented', 'Routed'];
const PLAYER: Side = 'blue';
const LONG_PRESS = 380;
const TAP_SLOP = 9;

interface PointerInfo {
  id: number;
  x: number;
  y: number;
  sx: number;
  sy: number;
  t: number;
  button: number;
  type: string;
}

/**
 * A real-time battle: the game loop, the controls (touch first, mouse and keyboard on
 * laptops) and the HUD. Orders go to the sim only through applyCommand.
 */
export class BattleScreen {
  private root = el('div', { class: 'b3' });
  private badges = el('div', { class: 'b3-badges' });
  private top = el('div', { class: 'b3-top' });
  private clock = el('div', { class: 'b3-clock' });
  private losses = el('div', { class: 'b3-losses' });
  private speedBtns: HTMLButtonElement[] = [];
  private cards = el('div', { class: 'b3-cards' });
  private panel = el('div', { class: 'b3-panel hidden' });
  private chip = el('div', { class: 'b3-chip hidden' });
  private toasts = el('div', { class: 'b3-toasts' });
  private startBtn: HTMLButtonElement | null = null;
  private badgeEls = new Map<string, HTMLElement>();
  private cardEls = new Map<string, HTMLElement>();
  private state: RtState;
  private phase: 'deploy' | 'battle' | 'over';
  private speed = 1;
  private paused = false;
  private selection: string[] = [];
  private inspect: string | null = null;
  private targeting: { skillId: string } | null = null;
  private raf = 0;
  private last = 0;
  private acc = 0;
  private clockTime = 0;
  private pointers = new Map<number, PointerInfo>();
  private mode: 'none' | 'pan' | 'order' | 'pinch' | 'box' = 'none';
  private bubble: Bubble | null = null;
  private balance = el('div', { class: 'b3-balance', title: 'Fighting strength left on the field: yours (blue) against theirs (red)' });
  private lastStrength = new Map<string, { s: number; t: number }>();
  private boxEl = el('div', { class: 'b3-box hidden' });
  private longTimer = 0;
  private ghosts: Ghost[] = [];
  private orderStart: P2 | null = null;
  private pinch: { d: number; a: number; cx: number; cy: number } | null = null;
  private lastTap = { t: 0, id: '' };
  private keys = new Set<string>();
  private tutIndex = 0;
  private tutStart = 0;
  private panelKey = '';
  private moreOpen = false;
  private disposed = false;
  private additive = false;
  /** Enemy whose attack preview is up (touch: tap it again to attack). */
  private pendingAttack: string | null = null;
  /** Enemy under the mouse (laptop: preview on hover). */
  private hoverEnemy: string | null = null;
  private previewEl = el('div', { class: 'b3-attack hidden' });
  private previewKey = '';
  private infoOpen: HTMLElement | null = null;
  private endTimer = 0;
  private stats: BattleStats = {
    skills: [],
    flankCharges: { blue: 0, red: 0 },
    charges: { blue: 0, red: 0 },
    volleys: { blue: 0, red: 0 },
  };
  private shot: string | null = null;
  private extras = (): BattleExtras => ({ stats: this.stats, snapshot: this.shot ?? this.view.snapshot() });

  constructor(
    private view: View3D,
    private opts: BattleScreenOpts,
  ) {
    this.state = opts.state;
    this.phase = opts.deployZone ? 'deploy' : 'battle';
    view.load(this.state, opts.biome, opts.seed);
    view.canvas.classList.remove('hidden');
    view.fit(centroid(this.state.units.filter((u) => u.side === PLAYER)));
    if (opts.deployZone) view.showZone(opts.deployZone);
    this.buildHud();
    document.body.append(this.root);
    this.bindInput();
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
    this.view.sweep();
    this.intro();
    sound.unlock();
    sound.startAmbient(this.state.conditions.weather === 'rain', this.state.conditions.wind);
    if (this.phase === 'battle') sound.horn();
  }

  /**
   * The title card (owner 2026-11-28: no box of text): letterbox bars close in, the name
   * spreads out in gold, the year and the stars already earned follow; then it all lifts away.
   */
  private intro(): void {
    const earned = this.opts.starsEarned ?? 0;
    const card = el(
      'div',
      { class: 'b3-cine' },
      el('i', { class: 'bar top' }),
      el('i', { class: 'bar bottom' }),
      el(
        'div',
        { class: 'b3-cine-text' },
        el('small', { class: 'kicker' }, 'The battle of'),
        el('h1', {}, this.opts.title),
        el('p', { class: 'sub' }, this.opts.subtitle ?? ''),
        el(
          'div',
          { class: 'cine-stars', 'aria-label': `${earned} of 3 stars` },
          ...[0, 1, 2].map((i) => el('span', { class: i < earned ? 'got' : '', style: `--i:${i}` }, '★')),
        ),
      ),
    );
    this.root.append(card);
    requestAnimationFrame(() => card.classList.add('in'));
    const done = () => {
      if (!card.isConnected || card.classList.contains('out')) return;
      card.classList.remove('in');
      card.classList.add('out');
      window.setTimeout(() => {
        card.remove();
        if (this.disposed) return;
        if (this.phase === 'deploy')
          this.say('Deployment: tap a unit, then tap inside the blue zone to place it. Hold and drag to set its facing.');
        else this.showTutorial();
      }, 700);
    };
    card.addEventListener('pointerdown', done);
    window.setTimeout(done, 3200);
  }

  /** The end: the result and why, while the camera slowly circles the field. */
  private ending(winner: Side | null, reason: string): void {
    const won = winner === PLAYER;
    const title = won ? 'Victory' : winner ? 'Defeat' : 'Draw';
    const why: Record<string, [string, string]> = {
      armyBroken: ['The enemy army has broken.', 'Your army has broken.'],
      generalFell: ['The enemy general has fallen.', 'Your general has fallen.'],
      heldOut: ['You held the field.', 'They held the field.'],
      turnLimit: ['Night falls on an undecided field.', 'Night falls on an undecided field.'],
      conceded: ['The enemy left the field.', 'You left the field.'],
    };
    const line = (why[reason] ?? ['', ''])[won ? 0 : 1];
    const card = el('div', { class: `b3-ending ${won ? 'won' : winner ? 'lost' : 'draw'}` }, el('h1', {}, title), el('p', {}, line));
    this.root.append(card);
    requestAnimationFrame(() => card.classList.add('in'));
    this.say(null);
    if (won) sound.fanfare();
    else sound.lament();
    sound.stopAmbient();
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    window.clearTimeout(this.endTimer);
    sound.stopAmbient();
    this.unbind();
    this.root.remove();
    this.view.showZone(null);
    this.view.clear();
    this.view.canvas.classList.add('hidden');
  }

  // ---------- HUD ----------

  private buildHud(): void {
    const menuBtn = el('button', { class: 'btn icon b3-menu', 'aria-label': 'Battle menu' }, '≡');
    menuBtn.onclick = () => this.openMenu();
    const title = el('div', { class: 'b3-title' }, this.opts.title);
    const c = this.state.conditions;
    const weather = el('div', { class: 'b3-weather', title: conditionsText(c) }, `${WEATHER_ICON[c.weather]} ${conditionsText(c).split(' · ').slice(0, 2).join(' · ')}`);
    const speeds = el('div', { class: 'b3-speeds' });
    const mk = (label: string, aria: string, on: () => void) => {
      const b = el('button', { class: 'btn b3-speed', 'aria-label': aria }, label) as HTMLButtonElement;
      b.onclick = on;
      this.speedBtns.push(b);
      speeds.append(b);
    };
    mk('❚❚', 'Pause', () => this.setPaused(!this.paused));
    mk('1×', 'Normal speed', () => this.setSpeed(1));
    mk('2×', 'Fast', () => this.setSpeed(2));
    const mute = el('button', { class: 'btn b3-speed', 'aria-label': 'Sound' }, sound.muted ? '🔇' : '🔊') as HTMLButtonElement;
    mute.onclick = () => {
      sound.unlock();
      sound.setMuted(!sound.muted);
      mute.textContent = sound.muted ? '🔇' : '🔊';
    };
    speeds.append(mute);
    this.balance.innerHTML = '<span class="lbl">Balance</span><div class="bar"><i class="blue"></i><i class="red"></i><em></em></div>';
    this.top.append(menuBtn, title, weather, this.balance, this.clock, this.losses, speeds);
    const bottom = el('div', { class: 'b3-bottom' });
    const all = el('button', { class: 'btn b3-all' }, 'All') as HTMLButtonElement;
    const groupsBox = el('div', { class: 'b3-groups' });
    all.onclick = () => this.select(this.ownUnits().filter(isFighting).map((u) => u.id));
    for (let n = 1; n <= 4; n++) {
      const g = el('button', { class: 'btn b3-group', title: `Group ${n}: tap to select, hold to save (Ctrl+${n})` }, String(n)) as HTMLButtonElement;
      let t = 0;
      let saved = false;
      g.addEventListener('pointerdown', () => {
        saved = false;
        t = window.setTimeout(() => {
          saved = true;
          this.saveGroup(n);
        }, 500);
      });
      for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) g.addEventListener(ev, () => window.clearTimeout(t));
      g.onclick = () => {
        if (!saved) this.recallGroup(n);
      };
      this.groupBtns.push(g);
      groupsBox.append(g);
    }
    bottom.append(all, groupsBox, this.cards);
    if (this.phase === 'deploy') {
      this.startBtn = el('button', { class: 'btn primary b3-start' }, 'Start battle') as HTMLButtonElement;
      this.startBtn.onclick = () => this.startBattle();
      bottom.append(this.startBtn);
    }
    this.root.append(this.badges, this.boxEl, this.previewEl, this.top, this.toasts, this.chip, this.panel, bottom);
    for (const u of this.state.units) {
      const b = el('div', { class: `b3-badge ${u.side}` });
      b.innerHTML = `${badgeSvg(u.type.symbol, u.side, 32, u.type.level ?? 1)}<div class="hp"><i></i><b></b></div><span class="tag"></span>`;
      this.badges.append(b);
      this.badgeEls.set(u.id, b);
    }
    for (const u of this.ownUnits()) {
      const c = el('button', { class: 'b3-card' });
      const art = troopArt(u.type.id) ?? (u.type.symbol === 'general' ? generalArt(this.state.sides[u.side].general?.generalId ?? '') : undefined);
      c.innerHTML = art
        ? `<img class="art" src="${art}" alt=""><span class="corner">${badgeSvg(u.type.symbol, u.side, 20, u.type.level ?? 1)}</span><div class="hp"><i></i></div><span class="st"></span>`
        : `${badgeSvg(u.type.symbol, u.side, 34, u.type.level ?? 1)}<div class="hp"><i></i></div><span class="st"></span>`;
      c.onclick = (e) => {
        if (c.dataset.long === '1') {
          c.dataset.long = '';
          return;
        }
        this.cardTap(u.id, (e as MouseEvent).shiftKey);
      };
      c.oncontextmenu = (e) => {
        e.preventDefault();
        this.openInfo(u.id);
      };
      let t = 0;
      c.addEventListener('pointerdown', () => {
        t = window.setTimeout(() => {
          c.dataset.long = '1';
          this.openInfo(u.id);
        }, 500);
      });
      for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) c.addEventListener(ev, () => window.clearTimeout(t));
      this.cards.append(c);
      this.cardEls.set(u.id, c);
    }
    this.updateSpeedBtns();
  }

  private ownUnits(): RtUnit[] {
    return this.state.units.filter((u) => u.side === PLAYER);
  }

  private say(text: string | null): void {
    this.chip.classList.toggle('hidden', !text);
    this.chip.textContent = text ?? '';
  }

  private toast(text: string, kind: 'good' | 'bad' | 'info' = 'info'): void {
    const t = el('div', { class: `b3-toast ${kind}` }, text);
    this.toasts.append(t);
    while (this.toasts.children.length > 3) this.toasts.firstElementChild?.remove();
    window.setTimeout(() => t.classList.add('out'), 2600);
    window.setTimeout(() => t.remove(), 3200);
  }

  private setPaused(p: boolean): void {
    this.paused = p;
    this.updateSpeedBtns();
  }

  private setSpeed(s: number): void {
    this.speed = s;
    this.paused = false;
    this.updateSpeedBtns();
  }

  private updateSpeedBtns(): void {
    const [p, one, two] = this.speedBtns;
    p?.classList.toggle('on', this.paused || this.phase === 'deploy');
    if (p) p.textContent = this.paused ? '▶' : '❚❚';
    one?.classList.toggle('on', !this.paused && this.speed === 1);
    two?.classList.toggle('on', !this.paused && this.speed === 2);
    this.root.classList.toggle('paused', this.paused && this.phase === 'battle');
  }

  private openMenu(): void {
    const wasPaused = this.paused;
    this.setPaused(true);
    const back = el('div', { class: 'b3-modal' });
    const box = el('div', { class: 'b3-dialog' });
    const resume = el('button', { class: 'btn primary big' }, 'Resume') as HTMLButtonElement;
    const retreat = el('button', { class: 'btn big' }, this.phase === 'deploy' ? 'Leave' : 'Retreat (defeat)') as HTMLButtonElement;
    const help = el(
      'p',
      { class: 'b3-help' },
      'Tap a unit, then the ground to move or an enemy to attack. Hold and drag to set facing. Two fingers: zoom and turn. Laptop: right-click orders, WASD pans, Q/E turns, Space pauses.',
    );
    resume.onclick = () => {
      back.remove();
      this.setPaused(wasPaused);
    };
    retreat.onclick = () => {
      back.remove();
      this.exit();
    };
    box.append(el('h2', {}, this.opts.title), help, resume, retreat);
    back.append(box);
    this.root.append(back);
  }

  private exit(): void {
    this.phase = 'over';
    this.opts.onExit(this.state, this.extras());
  }

  private startBattle(): void {
    if (this.phase !== 'deploy') return;
    this.phase = 'battle';
    this.view.showZone(null);
    this.startBtn?.remove();
    this.startBtn = null;
    this.paused = false;
    this.updateSpeedBtns();
    this.say(null);
    this.toast('The battle begins!', 'info');
    sound.horn();
    this.showTutorial();
  }

  // ---------- Selection and orders ----------

  private select(ids: string[]): void {
    this.pendingAttack = null;
    this.selection = ids.filter((id) => {
      const u = unitById(this.state, id);
      return !!u && u.side === PLAYER && isOnMap(u) && !isRouted(u);
    });
    this.inspect = null;
    this.targeting = null;
    if (this.selection.length) this.tutorialEvent('select', this.selection);
  }

  private cardTap(id: string, additive: boolean): void {
    const now = performance.now();
    const u = unitById(this.state, id)!;
    if (this.lastTap.id === id && now - this.lastTap.t < 350) {
      this.view.focus(u.x, u.y, Math.min(this.view.dist, 34));
    }
    this.lastTap = { t: now, id };
    if (additive || this.additive) {
      this.select(this.selection.includes(id) ? this.selection.filter((s) => s !== id) : [...this.selection, id]);
    } else this.select([id]);
  }

  /** The unit under a screen point (badge or troops), if any. */
  private pick(px: number, py: number): RtUnit | null {
    let best: RtUnit | null = null;
    let bd = 34;
    for (const u of this.state.units) {
      if (!isOnMap(u) || !this.seen(u)) continue;
      for (const lift of [3.2, 0.6]) {
        const p = this.view.project(u.x, u.y, lift);
        if (!p.visible) continue;
        const d = Math.hypot(p.x - px, p.y - py);
        if (d < bd) {
          bd = d;
          best = u;
        }
      }
    }
    if (best) return best;
    const g = this.view.screenToCell(px, py);
    if (!g) return null;
    let bg = 0.55;
    for (const u of this.state.units) {
      if (!isOnMap(u) || !this.seen(u)) continue;
      const d = dist(u, g);
      if (d < bg) {
        bg = d;
        best = u;
      }
    }
    return best;
  }

  private inZone(p: P2): boolean {
    const z = this.opts.deployZone;
    return !!z && z.some((c) => c.x === Math.floor(p.x) && c.y === Math.floor(p.y));
  }

  private selectedUnits(): RtUnit[] {
    return this.selection.map((id) => unitById(this.state, id)!).filter((u) => u && isFighting(u));
  }

  /** Where each selected unit goes for a group move to `to`, facing `facing`. */
  private formation(to: P2, facing: number | null): Ghost[] {
    const us = this.selectedUnits();
    if (!us.length) return [];
    const c = centroid(us);
    const f0 = meanAngle(us.map((u) => u.angle));
    const travel = dist(c, to) > 0.4 ? angleTo(c, to) : f0;
    const f = facing ?? travel;
    const rot = us.length > 1 ? wrap(f - f0) : 0;
    const cs = Math.cos(rot);
    const sn = Math.sin(rot);
    return us.map((u) => {
      const dx = u.x - c.x;
      const dy = u.y - c.y;
      return {
        x: clampX(this.state, to.x + dx * cs - dy * sn),
        y: clampY(this.state, to.y + dx * sn + dy * cs),
        facing: us.length > 1 ? wrap(u.angle + rot) : f,
      };
    });
  }

  private issueMove(to: P2, facing: number | null, run: boolean): void {
    const us = this.selectedUnits();
    const gh = this.formation(to, facing);
    if (this.phase === 'deploy') {
      us.forEach((u, i) => {
        const g = gh[i]!;
        const p = { x: g.x, y: g.y };
        if (!this.inZone(p)) {
          this.toast('Place your troops inside the blue zone.', 'bad');
          return;
        }
        const r = applyCommand(this.state, { type: 'place', unitId: u.id, to: p, facing: g.facing });
        if (!r.ok) this.toast(r.reason, 'bad');
      });
      this.view.armies?.snapshot(this.state);
      return;
    }
    const res = applyCommand(this.state, {
      type: 'formation',
      moves: us.map((u, i) => ({ unitId: u.id, to: { x: gh[i]!.x, y: gh[i]!.y }, facing: gh[i]!.facing, run })),
    });
    if (!res.ok) this.toast(res.reason, 'bad');
    else this.tutorialEvent('move', []);
  }

  private issueAttack(t: RtUnit, run: boolean): void {
    const ids = this.selectedUnits().map((u) => u.id);
    const res = applyCommand(this.state, { type: 'order', unitIds: ids, order: { kind: 'attack', targetId: t.id, run } });
    if (!res.ok) this.toast(res.reason, 'bad');
    else this.tutorialEvent('attack', [t.id]);
  }

  /**
   * Left click / tap selects. Right click (laptop), or a tap with troops selected (tablet),
   * opens the command bubble for that spot: the ground, an enemy, or your own troops.
   */
  private tap(px: number, py: number, button: number, shift: boolean, type = 'mouse'): void {
    const u = this.pick(px, py);
    const now = performance.now();
    const double = !!u && this.lastTap.id === u.id && now - this.lastTap.t < 350;
    this.lastTap = { t: now, id: u?.id ?? '' };
    if (this.targeting && u) {
      const g = this.state.sides[PLAYER].general;
      const sk = g?.skills.find((k) => k.id === this.targeting!.skillId);
      if (sk) {
        const r = applyCommand(this.state, { type: 'skill', side: PLAYER, skillId: sk.id, targetId: u.id });
        if (!r.ok) this.toast(r.reason, 'bad');
        this.targeting = null;
        return;
      }
    }
    const mouse = type === 'mouse';
    const command = this.selection.length > 0 && (mouse ? button === 2 : !(u && u.side === PLAYER));
    if (command) {
      if (u && u.side !== PLAYER) this.enemyBubble(px, py, u);
      else if (u && u.side === PLAYER) this.ownBubble(px, py, u);
      else {
        const g = this.view.screenToCell(px, py);
        if (g) this.groundBubble(px, py, g);
      }
      return;
    }
    if (u && u.side === PLAYER) {
      if (isRouted(u)) {
        this.inspect = u.id;
        this.selection = [];
        return;
      }
      if (double) this.view.focus(u.x, u.y, Math.min(this.view.dist, 34));
      if (shift || this.additive)
        this.select(this.selection.includes(u.id) ? this.selection.filter((s) => s !== u.id) : [...this.selection, u.id]);
      else if (this.selection.length === 1 && this.selection[0] === u.id && !double) this.select([]);
      else this.select([u.id]);
      return;
    }
    if (u) {
      this.inspect = this.inspect === u.id ? null : u.id;
      return;
    }
    // Left click on open ground: clear the selection (laptop); on touch it keeps it.
    if (mouse && button === 0) this.select([]);
    this.inspect = null;
  }

  // ---------- The command bubble ----------

  private closeBubble(): void {
    this.bubble?.close();
    this.bubble = null;
  }

  private groundBubble(px: number, py: number, g: P2): void {
    if (this.phase === 'deploy') {
      this.issueMove(g, null, false);
      return;
    }
    const us = this.selectedUnits();
    const petals: Petal[] = [
      { icon: '➜', label: 'Move', tone: 'move', run: () => this.issueMove(g, null, false) },
      { icon: '»', label: 'Run', tone: 'move', hint: 'tires', run: () => this.issueMove(g, null, true) },
    ];
    const forms = (['line', 'column', 'shieldwall', 'square'] as Formation[]).filter((f) => us.some((x) => formationsOf(x.type).includes(f)));
    if (forms.includes('column'))
      petals.push({
        icon: '▯',
        label: 'March',
        hint: 'in column',
        tone: 'move',
        run: () => {
          applyCommand(this.state, { type: 'shape', unitIds: this.selection, formation: 'column' });
          this.issueMove(g, null, false);
        },
      });
    petals.push({ icon: '■', label: 'Halt', run: () => this.halt() });
    this.bubble = openBubble(this.root, px, py, petals);
  }

  private enemyBubble(px: number, py: number, t: RtUnit): void {
    if (this.phase !== 'battle') return;
    const us = this.selectedUnits();
    const shooters = us.filter((u) => isShooter(u.type));
    const fighters = us.filter((u) => !isShooter(u.type));
    const petals: Petal[] = [];
    if (shooters.length)
      petals.push({
        icon: '➶',
        label: 'Shoot',
        hint: shooters.length < us.length ? 'archers' : 'walk into range',
        tone: 'attack',
        run: () => this.issueAttack(t, false),
      });
    if (fighters.length || !shooters.length) {
      petals.push({ icon: '⚔', label: 'Charge', hint: 'run in', tone: 'attack', run: () => this.issueAttack(t, true) });
      petals.push({ icon: '⚒', label: 'Attack', hint: 'walk in', tone: 'attack', run: () => this.issueAttack(t, false) });
    }
    petals.push({ icon: 'ⓘ', label: 'Info', run: () => this.openInfo(t.id) });
    const card = el('div', { class: 'b3-attack' });
    const lines = us.slice(0, 3).map((u) => attackLine(this.state, u, t));
    card.append(
      el('b', {}, t.type.name),
      ...lines.map((l) => el('div', { class: l.good ? 'good' : 'bad' }, l.text)),
      ...(lines[0] ? [el('small', {}, lines[0].detail)] : []),
    );
    this.bubble = openBubble(this.root, px, py, petals, card);
  }

  private ownBubble(px: number, py: number, u: RtUnit): void {
    const us = this.selectedUnits();
    const forms = (['line', 'column', 'shieldwall', 'square'] as Formation[]).filter((f) => us.some((x) => formationsOf(x.type).includes(f)));
    const petals: Petal[] = [
      { icon: '■', label: 'Halt', run: () => this.halt() },
      { icon: '⛨', label: 'Brace', run: () => this.hold() },
      ...forms.map((f) => ({
        icon: FORMATION_LABEL[f].split(' ')[0]!,
        label: FORMATION_LABEL[f].split(' ').slice(1).join(' '),
        run: () => {
          const r = applyCommand(this.state, { type: 'shape', unitIds: this.selection, formation: f });
          if (!r.ok) this.toast(r.reason, 'bad');
        },
      })),
      { icon: 'ⓘ', label: 'Info', run: () => this.openInfo(u.id) },
    ];
    this.bubble = openBubble(this.root, px, py, petals.slice(0, 7));
  }

  // ---------- Who hits whom ----------

  /** The worst side this unit is being hit from in melee (null if none or only the front). */
  private worstArc(u: RtUnit): 'flank' | 'rear' | null {
    if (!isFighting(u) || !u.engaged.length) return null;
    let worst: 'flank' | 'rear' | null = null;
    for (const id of u.engaged) {
      const f = unitById(this.state, id);
      if (!f) continue;
      const a = arcOf(u, f);
      if (a === 'rear') return 'rear';
      if (a === 'flank') worst = 'flank';
    }
    return worst;
  }

  /** A word that rises from a unit and fades (charges, flank hits, losses). */
  private floatText(u: RtUnit, text: string, kind: string, alpha = 1): void {
    if (!this.seen(u)) return;
    const a = this.view.armies?.anchor(u, alpha) ?? { x: u.x, y: u.y };
    const p = this.view.project(a.x, a.y, 4.2);
    if (!p.visible) return;
    const f = el('div', { class: `b3-float ${kind}` }, text);
    f.style.left = `${p.x.toFixed(0)}px`;
    f.style.top = `${p.y.toFixed(0)}px`;
    this.badges.append(f);
    window.setTimeout(() => f.remove(), 1500);
  }

  /** Every second, a unit that lost men shows how many. */
  private lossFloats(alpha: number): void {
    const now = this.state.time;
    for (const u of this.state.units) {
      if (u.status !== 'active' || u.reserve) continue;
      const last = this.lastStrength.get(u.id);
      if (!last) {
        this.lastStrength.set(u.id, { s: u.strength, t: now });
        continue;
      }
      if (now - last.t < 1) continue;
      const lost = Math.round(last.s - u.strength);
      if (lost >= 3) this.floatText(u, `−${lost}`, u.side === PLAYER ? 'loss mine' : 'loss theirs', alpha);
      this.lastStrength.set(u.id, { s: u.strength, t: now });
    }
  }

  // ---------- Box select ----------

  private drawBox(p: PointerInfo): void {
    const x = Math.min(p.sx, p.x);
    const y = Math.min(p.sy, p.y);
    const b = this.boxEl;
    b.classList.remove('hidden');
    b.style.left = `${x}px`;
    b.style.top = `${y}px`;
    b.style.width = `${Math.abs(p.x - p.sx)}px`;
    b.style.height = `${Math.abs(p.y - p.sy)}px`;
  }

  private boxSelect(p: PointerInfo, add: boolean): void {
    this.boxEl.classList.add('hidden');
    const x0 = Math.min(p.sx, p.x);
    const x1 = Math.max(p.sx, p.x);
    const y0 = Math.min(p.sy, p.y);
    const y1 = Math.max(p.sy, p.y);
    const inside = this.ownUnits()
      .filter((u) => isFighting(u))
      .filter((u) => {
        const q = this.view.project(u.x, u.y, 0.6);
        return q.visible && q.x >= x0 && q.x <= x1 && q.y >= y0 && q.y <= y1;
      })
      .map((u) => u.id);
    if (add) this.select([...new Set([...this.selection, ...inside])]);
    else this.select(inside);
  }

  // ---------- Input ----------

  private handlers: [EventTarget, string, EventListener][] = [];

  private on<K extends keyof WindowEventMap>(t: EventTarget, type: K, fn: (e: WindowEventMap[K]) => void, opt?: AddEventListenerOptions): void {
    t.addEventListener(type, fn as EventListener, opt);
    this.handlers.push([t, type, fn as EventListener]);
  }

  private unbind(): void {
    for (const [t, type, fn] of this.handlers) t.removeEventListener(type, fn);
    this.handlers = [];
  }

  private bindInput(): void {
    const c = this.view.canvas;
    this.on(c, 'contextmenu', (e) => e.preventDefault());
    this.on(document.documentElement, 'pointerleave', () => (this.mouseAt = null));
    this.on(c, 'pointerdown', (e) => this.down(e));
    this.on(window, 'pointermove', (e) => this.move(e));
    this.on(window, 'pointerup', (e) => this.up(e));
    this.on(window, 'pointercancel', (e) => this.cancel(e));
    this.on(c, 'wheel', (e) => {
      e.preventDefault();
      this.view.zoomAt(Math.exp(e.deltaY * 0.0015), e.clientX, e.clientY);
    }, { passive: false });
    this.on(window, 'keydown', (e) => this.key(e, true));
    this.on(window, 'keyup', (e) => this.key(e, false));
  }

  private down(e: PointerEvent): void {
    sound.unlock();
    this.view.canvas.setPointerCapture?.(e.pointerId);
    const p: PointerInfo = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      sx: e.clientX,
      sy: e.clientY,
      t: performance.now(),
      button: e.button,
      type: e.pointerType,
    };
    this.closeBubble();
    this.pointers.set(e.pointerId, p);
    if (this.pointers.size === 2) {
      window.clearTimeout(this.longTimer);
      this.ghosts = [];
      this.mode = 'pinch';
      this.pinch = this.pinchInfo();
      return;
    }
    if (this.pointers.size > 2) return;
    this.mode = 'none';
    if (e.pointerType === 'mouse' && e.button === 1) {
      this.mode = 'pan';
      return;
    }
    // Touch: hold still, then drag: an order with a facing (mouse: right-drag).
    window.clearTimeout(this.longTimer);
    if (e.pointerType === 'mouse') return;
    if (this.selection.length) {
      this.longTimer = window.setTimeout(() => {
        if (this.mode === 'none' && this.pointers.has(p.id)) this.beginOrder(p);
      }, LONG_PRESS);
    } else if (e.button === 0) {
      // Nothing selected: holding a unit opens its card; holding the ground starts a box.
      this.longTimer = window.setTimeout(() => {
        if (this.mode !== 'none' || !this.pointers.has(p.id)) return;
        const u = this.pick(p.sx, p.sy);
        if (u) {
          this.mode = 'pinch'; // swallow the release
          this.openInfo(u.id);
        } else {
          this.mode = 'box';
          this.drawBox(p);
          navigator.vibrate?.(8);
        }
      }, LONG_PRESS + 120);
    }
  }

  private beginOrder(p: PointerInfo): void {
    const g = this.view.screenToCell(p.sx, p.sy);
    if (!g || !this.selection.length) return;
    this.mode = 'order';
    this.orderStart = g;
    this.ghosts = this.formation(g, null);
    navigator.vibrate?.(8);
  }

  private pinchInfo() {
    const [a, b] = [...this.pointers.values()];
    return {
      d: Math.hypot(a!.x - b!.x, a!.y - b!.y),
      a: Math.atan2(b!.y - a!.y, b!.x - a!.x),
      cx: (a!.x + b!.x) / 2,
      cy: (a!.y + b!.y) / 2,
    };
  }

  private move(e: PointerEvent): void {
    const p = this.pointers.get(e.pointerId);
    if (e.pointerType === 'mouse') this.mouseAt = { x: e.clientX, y: e.clientY, t: performance.now() };
    if (e.pointerType === 'mouse' && !p && e.target === this.view.canvas) {
      const u = this.selection.length ? this.pick(e.clientX, e.clientY) : null;
      this.hoverEnemy = u && u.side !== PLAYER ? u.id : null;
    }
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    if (this.mode === 'pinch' && this.pointers.size >= 2 && this.pinch) {
      const n = this.pinchInfo();
      this.view.zoomAt(this.pinch.d / Math.max(1, n.d), n.cx, n.cy);
      this.view.rotate(-wrap(n.a - this.pinch.a));
      this.view.pan(n.cx - this.pinch.cx, n.cy - this.pinch.cy);
      this.pinch = n;
      return;
    }
    const moved = Math.hypot(p.x - p.sx, p.y - p.sy);
    if (this.mode === 'none' && moved > TAP_SLOP) {
      window.clearTimeout(this.longTimer);
      if (p.button === 2 && this.selection.length) this.beginOrder(p);
      // Laptop: left-drag draws a selection box (Alt + drag or the middle button pans).
      else if (p.type === 'mouse' && p.button === 0 && !e.altKey) this.mode = 'box';
      else this.mode = 'pan';
    }
    if (this.mode === 'box') {
      this.drawBox(p);
      return;
    }
    if (this.mode === 'pan') {
      if (p.button === 2 || (e.pointerType === 'mouse' && e.altKey)) this.view.rotate(dx * 0.006);
      else this.view.pan(dx, dy);
    } else if (this.mode === 'order' && this.orderStart) {
      const g = this.view.screenToCell(p.x, p.y);
      if (g && dist(g, this.orderStart) > 0.35) this.ghosts = this.formation(this.orderStart, angleTo(this.orderStart, g));
      else this.ghosts = this.formation(this.orderStart, null);
    }
  }

  private up(e: PointerEvent): void {
    const p = this.pointers.get(e.pointerId);
    if (!p) return;
    this.pointers.delete(e.pointerId);
    window.clearTimeout(this.longTimer);
    if (this.mode === 'pinch') {
      if (this.pointers.size === 0) this.mode = 'none';
      return;
    }
    if (this.mode === 'box') {
      this.boxSelect(p, e.shiftKey || e.ctrlKey || e.metaKey);
    } else if (this.mode === 'order' && this.orderStart) {
      const g = this.view.screenToCell(p.x, p.y);
      const facing = g && dist(g, this.orderStart) > 0.35 ? angleTo(this.orderStart, g) : null;
      this.issueMove(this.orderStart, facing, false);
      if (facing !== null) this.tutorialEvent('move', []);
    } else if (this.mode === 'none') {
      this.tap(p.x, p.y, p.button, e.shiftKey || e.ctrlKey || e.metaKey, p.type);
    }
    this.mode = 'none';
    this.ghosts = [];
    this.orderStart = null;
  }

  private cancel(e: PointerEvent): void {
    this.pointers.delete(e.pointerId);
    window.clearTimeout(this.longTimer);
    if (this.pointers.size === 0) {
      this.mode = 'none';
      this.ghosts = [];
    }
  }

  private key(e: KeyboardEvent, down: boolean): void {
    const k = e.key.toLowerCase();
    if (down) this.keys.add(k);
    else this.keys.delete(k);
    if (!down) return;
    if (this.bubble?.open && /^[1-9]$/.test(k)) {
      if (this.bubble.pick(Number(k))) this.bubble = null;
      return;
    }
    if (k === 'escape' && this.bubble?.open) {
      this.closeBubble();
      return;
    }
    if (k === ' ') {
      e.preventDefault();
      if (this.phase === 'battle') this.setPaused(!this.paused);
    } else if (k === 'escape') {
      this.select([]);
      this.inspect = null;
    } else if (k === 'h') this.halt();
    else if (k === 'b') this.hold();
    else if (k === 'r') this.toggleRun();
    else if (k === 'a' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      this.select(this.ownUnits().filter(isFighting).map((u) => u.id));
    } else if (/^[1-9]$/.test(k)) {
      const n = Number(k);
      // Ctrl/Cmd + digit saves a control group; the digit recalls it (or picks that card).
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        this.saveGroup(n);
      } else if (this.groups.get(n)?.length) this.recallGroup(n);
      else {
        const u = this.ownUnits()[n - 1];
        if (u) this.cardTap(u.id, e.shiftKey);
      }
    } else if (k === 'l' || k === 'c' || k === 'q') {
      // (q also turns the camera: only used here with Shift)
      if (k === 'q' && !e.shiftKey) return;
      const f: Formation = k === 'l' ? 'line' : k === 'c' ? 'column' : 'square';
      applyCommand(this.state, { type: 'shape', unitIds: this.selection, formation: f });
    }
  }

  private mouseAt: { x: number; y: number; t: number } | null = null;

  private keyPan(dt: number): void {
    const s = this.view.dist * 0.9 * dt;
    let r = 0;
    let f = 0;
    // Laptop: the mouse at the screen's edge scrolls the view (as in strategy games).
    const m = this.mouseAt;
    if (m && !this.pointers.size && performance.now() - m.t < 4000 && document.hasFocus()) {
      const E = 10;
      if (m.x <= E) r -= s;
      if (m.x >= innerWidth - E) r += s;
      if (m.y <= E) f += s;
      if (m.y >= innerHeight - E) f -= s;
    }
    if (this.keys.has('a') || this.keys.has('arrowleft')) r -= s;
    if (this.keys.has('d') || this.keys.has('arrowright')) r += s;
    if (this.keys.has('w') || this.keys.has('arrowup')) f += s;
    if (this.keys.has('s') || this.keys.has('arrowdown')) f -= s;
    if (r || f) this.view.nudge(r, f);
    if (this.keys.has('q')) this.view.rotate(-1.6 * dt);
    if (this.keys.has('e')) this.view.rotate(1.6 * dt);
    if (this.keys.has('=') || this.keys.has('+')) this.view.zoomAt(1 - dt);
    if (this.keys.has('-')) this.view.zoomAt(1 + dt);
  }

  // ---------- Actions ----------

  private halt(): void {
    applyCommand(this.state, { type: 'halt', unitIds: this.selection });
  }

  private hold(): void {
    applyCommand(this.state, { type: 'order', unitIds: this.selection, order: { kind: 'hold' } });
  }

  private toggleRun(): void {
    const us = this.selectedUnits();
    const on = !us.every((u) => (u.order.kind === 'move' || u.order.kind === 'attack') && u.order.run);
    applyCommand(this.state, { type: 'toggle', unitIds: this.selection, flag: 'run', value: on });
  }

  private useSkill(skillId: string): void {
    const g = this.state.sides[PLAYER].general;
    const sk = g?.skills.find((k) => k.id === skillId);
    if (!sk) return;
    if (skillNeedsTarget(sk.effect.kind)) {
      const valid = this.state.units.filter((u) => validSkillTarget(this.state, PLAYER, sk.effect.kind, u));
      if (!valid.length) {
        this.toast(sk.effect.kind === 'rally' ? 'No routed unit inside the command radius.' : 'No unit of yours inside the command radius.', 'bad');
        return;
      }
      if (valid.length === 1) {
        const r = applyCommand(this.state, { type: 'skill', side: PLAYER, skillId, targetId: valid[0]!.id });
        if (!r.ok) this.toast(r.reason, 'bad');
        return;
      }
      this.targeting = { skillId };
      this.say(`${sk.name}: tap a unit with a green ring.`);
      return;
    }
    const r = applyCommand(this.state, { type: 'skill', side: PLAYER, skillId });
    if (!r.ok) this.toast(r.reason, 'bad');
  }

  private renderPanel(): void {
    const s = this.state;
    const sel = this.selectedUnits();
    const inspect = this.inspect ? unitById(s, this.inspect) : undefined;
    const u = sel[0] ?? (inspect && isOnMap(inspect) ? inspect : undefined);
    if (!u) {
      if (this.panelKey !== '') {
        this.panel.classList.add('hidden');
        this.panelKey = '';
      }
      return;
    }
    const gen = s.sides[u.side].general;
    const isGen = !!gen && gen.unitId === u.id && !gen.lost;
    const skills = isGen && u.side === PLAYER ? gen!.skills.map((k) => `${k.id}:${Math.max(0, Math.ceil(k.readyAt - s.time))}`).join(',') : '';
    const order = u.order.kind + ('run' in u.order && u.order.run ? 'r' : '');
    const target = u.order.kind === 'attack' ? u.order.targetId : '';
    const key = [fatigueTier(u.fatigue).name, u.formation, u.frontage, u.reformUntil > s.time, this.phase, sel.map((x) => x.id).join('+'), u.id, Math.round(u.strength), u.cohesion, order, target, u.fireAtWill, u.skirmish, skills, this.moreOpen, this.targeting?.skillId ?? '', u.engaged.length > 0].join('|');
    if (key === this.panelKey) return;
    this.panelKey = key;
    this.panel.classList.remove('hidden');
    this.panel.replaceChildren();
    const mine = u.side === PLAYER;
    const head = el('div', { class: 'b3-ph' });
    const name = sel.length > 1 ? `${sel.length} units selected` : u.type.name;
    head.innerHTML = `${badgeSvg(u.type.symbol, u.side, 30, u.type.level ?? 1)}<div><b>${name}</b><span>${Math.round(u.strength)} men · ${COHESION_TEXT[u.cohesion]} · ${fatigueTier(u.fatigue).name}${u.formation !== 'line' ? ` · ${u.formation}` : ''}${u.engaged.length ? ' · in melee' : ''}</span></div>`;
    this.panel.append(head);
    // The deciding numbers first: what an attack order is expected to do.
    if (mine && u.order.kind === 'attack') {
      const t = unitById(s, u.order.targetId);
      if (t && isOnMap(t)) {
        const shoot = isShooter(u.type);
        const hit = damageCalc(s, u, t, shoot ? 'ranged' : 'charge', 3);
        const back = shoot ? null : damageCalc(s, t, u, 'counter');
        const line = shoot
          ? `Volleys at ${t.type.name}: ~${Math.round(hit.expected * RT.combat.volleyDamage)} each`
          : `Charge ${t.type.name}: deals ~${Math.round(hit.expected)}, takes ~${Math.round(back!.expected)}`;
        const mods = hit.mods.filter((m) => m.value !== 1).slice(0, 3).map((m) => `${m.label} ×${m.value.toFixed(2).replace(/\.?0+$/, '')}`).join(' · ');
        this.panel.append(el('div', { class: 'b3-preview' }, line), ...(mods ? [el('div', { class: 'b3-mods' }, mods)] : []));
      }
    }
    if (mine) {
      const row = el('div', { class: 'b3-actions' });
      const act = (label: string, fn: () => void, on = false, title = '') => {
        const b = el('button', { class: `btn small${on ? ' on' : ''}`, title }, label) as HTMLButtonElement;
        b.onclick = fn;
        row.append(b);
      };
      if (this.phase === 'battle') {
        act('■ Halt', () => this.halt(), false, 'H');
        act('⛨ Brace', () => this.hold(), u.order.kind === 'hold', 'B');
        const run = sel.every((x) => (x.order.kind === 'move' || x.order.kind === 'attack') && x.order.run);
        act('» Run', () => this.toggleRun(), run, 'R');
        if (sel.some((x) => canShoot(x.type)))
          act('➶ Fire at will', () => applyCommand(s, { type: 'toggle', unitIds: this.selection, flag: 'fireAtWill', value: !u.fireAtWill }), u.fireAtWill);
        if (sel.some((x) => x.type.tags.includes('Evade')))
          act('↶ Skirmish', () => applyCommand(s, { type: 'toggle', unitIds: this.selection, flag: 'skirmish', value: !u.skirmish }), u.skirmish);
      }
      if (row.children.length) this.panel.append(row);
      // Formation and frontage (all selected units that can take it).
      const forms = (['line', 'column', 'square', 'shieldwall'] as Formation[]).filter((f) => sel.some((x) => formationsOf(x.type).includes(f)));
      if (forms.length > 1) {
        const fr = el('div', { class: 'b3-actions shape' });
        const shape = (label: string, f: Formation | undefined, w: Frontage | undefined, on: boolean) => {
          const b = el('button', { class: `btn small${on ? ' on' : ''}` }, label) as HTMLButtonElement;
          b.onclick = () => {
            const r = applyCommand(s, { type: 'shape', unitIds: this.selection, formation: f, frontage: w });
            if (!r.ok) this.toast(r.reason, 'bad');
          };
          fr.append(b);
        };
        for (const f of forms) shape(FORMATION_LABEL[f], f, undefined, u.formation === f);
        if (u.formation === 'line') {
          shape('Wide', undefined, u.frontage === 'wide' ? 'normal' : 'wide', u.frontage === 'wide');
          shape('Deep', undefined, u.frontage === 'deep' ? 'normal' : 'deep', u.frontage === 'deep');
        }
        this.panel.append(fr);
        if (u.reformUntil > s.time) this.panel.append(el('div', { class: 'b3-mods' }, 'Changing formation…'));
      }
      if (isGen && sel.length === 1 && this.phase === 'battle') {
        const sk = el('div', { class: 'b3-actions skills' });
        for (const k of gen!.skills) {
          const wait = Math.max(0, Math.ceil(k.readyAt - s.time));
          const b = el('button', { class: `btn small gold${this.targeting?.skillId === k.id ? ' on' : ''}` }, wait ? `★ ${k.name} (${wait}s)` : `★ ${k.name}`) as HTMLButtonElement;
          b.disabled = wait > 0;
          b.onclick = () => this.useSkill(k.id);
          sk.append(b);
        }
        this.panel.append(sk);
      }
    }
    const more = el('button', { class: 'b3-more' }, this.moreOpen ? 'Less' : 'More') as HTMLButtonElement;
    more.onclick = () => {
      this.moreOpen = !this.moreOpen;
      this.panelKey = '';
    };
    this.panel.append(more);
    if (this.moreOpen) {
      const st = u.type.stats;
      const info = el('div', { class: 'b3-info' });
      info.innerHTML =
        `<div>Melee ${fmt(st.melee)} · Impact ${fmt(st.impact)} · Armor ${fmt(st.armor)} · Morale ${fmt(st.morale)}${st.ranged ? ` · Ranged ${fmt(st.ranged)} (${st.range})` : ''}</div>` +
        u.type.tags.map((t) => `<div>• ${RT_TAG_TEXT[t]}</div>`).join('');
      this.panel.append(info);
    }
  }

  // ---------- Sight and control groups ----------

  private groups = new Map<number, string[]>();
  private groupBtns: HTMLButtonElement[] = [];

  /** The player sees own units, and enemies in sight. */
  private seen(u: RtUnit): boolean {
    if (u.reserve) return false;
    return u.side === PLAYER || this.state.visible[PLAYER].includes(u.id) || !!this.state.result;
  }

  private hiddenSet(): Set<string> {
    return new Set(this.state.units.filter((u) => !this.seen(u)).map((u) => u.id));
  }

  private saveGroup(n: number): void {
    this.groups.set(n, [...this.selection]);
    this.groupBtns[n - 1]?.classList.toggle('set', this.selection.length > 0);
    this.toast(this.selection.length ? `Group ${n} saved (${this.selection.length} units).` : `Group ${n} cleared.`);
  }

  private recallGroup(n: number): void {
    const ids = this.groups.get(n);
    if (ids?.length) this.select(ids);
  }

  // ---------- Unit card and attack preview ----------

  private openInfo(id: string): void {
    const u = unitById(this.state, id);
    if (!u || this.infoOpen) return;
    const wasPaused = this.paused;
    this.setPaused(true);
    this.infoOpen = infoCard(this.state, u, () => {
      this.infoOpen?.remove();
      this.infoOpen = null;
      this.setPaused(wasPaused);
    });
    this.root.append(this.infoOpen);
  }

  /** The preview card next to the enemy being targeted: the deciding numbers first. */
  private updatePreview(alpha: number): void {
    const id = this.phase === 'battle' && !this.bubble?.open ? (this.pendingAttack ?? this.hoverEnemy) : null;
    const t = id ? unitById(this.state, id) : undefined;
    const us = this.selectedUnits();
    if (!t || !isOnMap(t) || !us.length) {
      if (this.previewKey) {
        this.previewEl.classList.add('hidden');
        this.previewKey = '';
      }
      if (this.pendingAttack && (!t || !isOnMap(t))) this.pendingAttack = null;
      return;
    }
    const lines = us.slice(0, 3).map((u) => attackLine(this.state, u, t));
    const touch = this.pendingAttack === t.id;
    const key = `${t.id}|${lines.map((l) => l.text).join('|')}|${touch}`;
    if (key !== this.previewKey) {
      this.previewKey = key;
      this.previewEl.replaceChildren(
        el('b', {}, `Attack ${t.type.name}`),
        ...lines.map((l) => el('div', { class: l.good ? 'good' : 'bad' }, l.text)),
        el('small', {}, lines[0]!.detail),
        ...(us.length > 3 ? [el('small', {}, `+${us.length - 3} more units`)] : []),
        el('em', {}, touch ? 'Tap the enemy again to attack (double tap: run).' : 'Right-click to attack.'),
      );
      this.previewEl.classList.remove('hidden');
    }
    const a = this.view.armies?.anchor(t, alpha) ?? { x: t.x, y: t.y };
    const p = this.view.project(a.x, a.y, 3.4);
    const w = this.previewEl.offsetWidth || 280;
    const x = Math.min(innerWidth - w - 8, Math.max(8, p.x - w / 2));
    const y = Math.max(64, p.y - (this.previewEl.offsetHeight || 110) - 30);
    this.previewEl.style.transform = `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px)`;
  }

  // ---------- Tutorial ----------

  /** In a tutorial the enemy waits until the player has learnt to attack (or 45 s pass). */
  private aiAwake(): boolean {
    const t = this.opts.tutorial;
    if (!t) return true;
    const firstAttack = t.findIndex((st) => st.until === 'attack' || st.until === 'shoot');
    return firstAttack < 0 || this.tutIndex > firstAttack || this.state.time > 45;
  }

  private tutorialStep(): RtTutorialStep | undefined {
    return this.opts.tutorial?.[this.tutIndex];
  }

  private showTutorial(): void {
    const st = this.tutorialStep();
    if (!st) return;
    this.tutStart = this.state.time;
    this.say(st.text);
  }

  private matchesUnit(spec: string, id: string): boolean {
    if (spec.startsWith('symbol:')) return unitById(this.state, id)?.type.symbol === spec.slice(7) && unitById(this.state, id)?.side === PLAYER;
    return spec === id;
  }

  /** Advances past the first step (from the current one on) that this event completes. */
  private tutorialEvent(kind: RtTutorialStep['until'], ids: string[]): void {
    const steps = this.opts.tutorial;
    if (!steps || this.phase !== 'battle') return;
    for (let i = this.tutIndex; i < steps.length; i++) {
      const st = steps[i]!;
      if (st.until === 'never') return;
      if (st.until !== kind) continue;
      if (kind === 'select' && st.unit && !ids.some((id) => this.matchesUnit(st.unit!, id))) {
        if (i === this.tutIndex) return;
        continue;
      }
      // A later step only counts if the current one isn't a select (selecting is cheap).
      if (i > this.tutIndex && kind === 'select') return;
      this.tutIndex = i + 1;
      this.showTutorial();
      return;
    }
  }

  private tutorialUnits(): string[] {
    const st = this.tutorialStep();
    if (!st?.units) return [];
    return this.state.units.filter((u) => st.units!.some((sp) => this.matchesUnit(sp, u.id))).map((u) => u.id);
  }

  // ---------- Events ----------

  private name(id: string): string {
    const u = unitById(this.state, id);
    if (!u) return '';
    return `${u.side === PLAYER ? 'Your' : 'Enemy'} ${u.type.name}`;
  }

  private onEvents(events: RtEvent[]): void {
    for (const e of events) {
      switch (e.type) {
        case 'meleeJoined':
          sound.clash();
          break;
        case 'routed':
          sound.rout();
          this.toast(`${this.name(e.unitId)} routed!`, unitById(this.state, e.unitId)?.side === PLAYER ? 'bad' : 'good');
          this.selection = this.selection.filter((id) => id !== e.unitId);
          break;
        case 'destroyed':
          this.toast(`${this.name(e.unitId)} destroyed.`, unitById(this.state, e.unitId)?.side === PLAYER ? 'bad' : 'good');
          this.selection = this.selection.filter((id) => id !== e.unitId);
          break;
        case 'rallied':
          this.toast(`${this.name(e.unitId)} rallied.`, unitById(this.state, e.unitId)?.side === PLAYER ? 'good' : 'info');
          break;
        case 'skill':
          this.stats.skills.push({ side: e.side, name: e.name });
          this.toast(`${e.side === PLAYER ? 'Your' : 'Enemy'} general: ${e.name}!`, e.side === PLAYER ? 'good' : 'info');
          if (e.side === PLAYER) {
            this.tutorialEvent('skill', []);
            this.targeting = null;
            if (this.tutorialStep()?.until !== 'skill') this.say(this.tutorialStep()?.text ?? null);
          }
          break;
        case 'generalLost':
          this.toast(`${e.side === PLAYER ? 'Your' : 'The enemy'} general ${e.name} has fallen!`, e.side === PLAYER ? 'bad' : 'good');
          break;
        case 'arrived': {
          const u = unitById(this.state, e.unitId);
          if (u) this.toast(`${u.side === PLAYER ? 'Reinforcements' : 'Enemy reinforcements'}: ${u.type.name} reach the field!`, u.side === PLAYER ? 'good' : 'bad');
          break;
        }
        case 'surprise': {
          const u = unitById(this.state, e.unitId);
          if (u) this.toast(u.side === PLAYER ? 'Surprise charge!' : `Ambush! ${u.type.name} charge out of hiding.`, u.side === PLAYER ? 'good' : 'bad');
          break;
        }
        case 'evade':
          this.toast(`${this.name(e.unitId)} evaded the charge.`);
          break;
        case 'stampede':
          this.toast(`${this.name(e.unitId)} stampede!`, 'info');
          break;
        case 'charge': {
          sound.clash();
          {
            const side = unitById(this.state, e.unitId)?.side;
            if (side) {
              this.stats.charges[side]++;
              if (e.arc !== 'front') this.stats.flankCharges[side]++;
            }
          }
          {
            const t = unitById(this.state, e.targetId);
            if (t && e.arc !== 'front') this.floatText(t, e.arc === 'rear' ? 'REAR CHARGE!' : 'FLANK CHARGE!', `arc ${e.arc}`);
            else if (t) this.floatText(t, 'CHARGE', 'arc front');
          }
          const u = unitById(this.state, e.unitId);
          if (u?.side === PLAYER && (e.arc === 'flank' || e.arc === 'rear')) {
            this.toast(`${e.arc === 'flank' ? 'Flank' : 'Rear'} charge!`, 'good');
            this.tutorialEvent('flankCharge', []);
          }
          break;
        }
        case 'shot': {
          const side = unitById(this.state, e.unitId)?.side;
          if (side) this.stats.volleys[side]++;
        }
          if (e.kind === 'bullet') sound.gun();
          else if (e.kind === 'ball') sound.cannon();
          else sound.volley();
          if (unitById(this.state, e.unitId)?.side === PLAYER) {
            const u = unitById(this.state, e.unitId)!;
            if (u.order.kind === 'attack') this.tutorialEvent('shoot', []);
          }
          break;
        case 'ended':
          this.phase = 'over';
          this.endTimer = window.setTimeout(() => {
            // The picture is taken before the result card: the card is HTML, off the canvas.
            this.shot = this.view.snapshot();
            this.opts.onEnd(this.state, this.extras());
          }, 3600);
          this.ending(e.result.winner, e.result.reason);
          break;
      }
    }
  }

  // ---------- Frame ----------

  private frame = (now: number): void => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.frame);
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    this.keyPan(dt);
    if (this.phase === 'over') this.view.rotate(dt * 0.12);
    const s = this.state;
    const running = this.phase === 'battle' && !this.paused;
    if (running) {
      this.acc += dt * this.speed;
      let n = 0;
      while (this.acc >= RT.dt && n < 8) {
        this.acc -= RT.dt;
        n++;
        this.view.armies?.snapshot(s);
        if (this.aiAwake()) this.opts.ai.update(s);
        step(s);
        const ev = drainEvents(s);
        this.view.onEvents(ev, s, this.clockTime + n * RT.dt);
        this.onEvents(ev);
        if (s.result) break;
      }
      this.clockTime += dt * this.speed;
      const st = this.tutorialStep();
      if (st?.until === 'wait' && s.time - this.tutStart >= (st.seconds ?? 8)) {
        this.tutIndex++;
        this.showTutorial();
      }
    } else if (this.phase === 'deploy') {
      this.view.armies?.snapshot(s);
      updateSight(s);
    }
    const alpha = running ? Math.min(1, this.acc / RT.dt) : 1;
    // Selection loses units that broke.
    if (this.selection.some((id) => !isFighting(unitById(s, id)!))) this.selection = this.selection.filter((id) => isFighting(unitById(s, id)!));
    const sel = this.selectedUnits();
    const gu = generalUnitOf(s, PLAYER);
    const ov: OverlayState = {
      selected: this.selection,
      showOrders: this.selection,
      ghosts: this.ghosts,
      ghostSide: PLAYER,
      radius: gu && (this.selection.includes(gu.id) || this.targeting) ? { unitId: gu.id, r: s.sides[PLAYER].general!.commandRadius } : null,
      ranges: sel.filter((u) => canShoot(u.type)).map((u) => ({ unitId: u.id, r: shootRange(s, u), arcDeg: RT.combat.shootArcDeg })),
      pulse: this.tutorialUnits(),
      hidden: this.hiddenSet(),
      targets: this.targeting
        ? s.units.filter((u) => {
            const k = s.sides[PLAYER].general?.skills.find((x) => x.id === this.targeting!.skillId);
            return !!k && validSkillTarget(s, PLAYER, k.effect.kind, u);
          }).map((u) => u.id)
        : [],
    };
    this.view.render(s, alpha, this.clockTime, dt, ov);
    this.updateHud(alpha);
  };

  private updateHud(alpha: number): void {
    const s = this.state;
    const left = Math.max(0, s.timeLimit - s.time);
    this.clock.textContent = this.phase === 'deploy' ? 'Deploy' : `${formatClock(left)} left`;
    this.clock.classList.toggle('low', left < 30 && this.phase === 'battle');
    const pct = (x: number) => `${Math.round(x * 100)}%`;
    const lb = lostFraction(s, 'blue');
    const lr = lostFraction(s, 'red');
    const lk = `${pct(lb)}|${pct(lr)}`;
    if (this.losses.dataset.k !== lk) {
      this.losses.dataset.k = lk;
      this.losses.innerHTML =
        `<span class="blue">You <b>${pct(lb)}</b><small>/${pct(s.sides.blue.breakpoint)}</small></span>` +
        `<span class="red">Enemy <b>${pct(lr)}</b><small>/${pct(s.sides.red.breakpoint)}</small></span>`;
    }
    // Who is winning: fighting strength still in the field on each side.
    const power = (side: Side) =>
      s.units
        .filter((u) => u.side === side && isOnMap(u) && !isRouted(u))
        .reduce((t, u) => t + u.type.stats.cost * (u.strength / 100) * [1, 0.85, 0.6, 0][u.cohesion]!, 0);
    const pb = power('blue');
    const pr = power('red');
    const share = pb + pr > 0 ? pb / (pb + pr) : 0.5;
    const blueBar = this.balance.querySelector('.blue') as HTMLElement;
    const w = `${(share * 100).toFixed(1)}%`;
    if (blueBar.style.width !== w) {
      blueBar.style.width = w;
      (this.balance.querySelector('.red') as HTMLElement).style.width = `${(100 - share * 100).toFixed(1)}%`;
      const em = this.balance.querySelector('em') as HTMLElement;
      em.textContent = share > 0.58 ? 'Winning' : share < 0.42 ? 'Losing' : 'Even';
      this.balance.dataset.v = share > 0.58 ? 'up' : share < 0.42 ? 'down' : 'even';
    }
    this.lossFloats(alpha);
    const ws = s.units;
    for (const u of ws) {
      const b = this.badgeEls.get(u.id)!;
      if (!isOnMap(u) || !this.seen(u)) {
        b.style.display = 'none';
      } else {
        const a = this.view.armies?.anchor(u, alpha) ?? { x: u.x, y: u.y };
        const lift = u.type.category === 'elephant' ? 4.2 : u.type.category === 'cavalry' || u.type.category === 'chariot' || u.type.symbol === 'general' ? 3.6 : 3;
        const p = this.view.project(a.x, a.y, lift);
        if (!p.visible) b.style.display = 'none';
        else {
          b.style.display = '';
          b.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
        }
        const hp = b.querySelector('i') as HTMLElement;
        hp.style.width = `${Math.max(0, u.strength)}%`;
        const num = b.querySelector('.hp b') as HTMLElement;
        const n = String(Math.round(u.strength));
        if (num.textContent !== n) num.textContent = n;
        // Hit in the flank or from behind: say so on the badge.
        const arc = this.worstArc(u);
        const tag = b.querySelector('.tag') as HTMLElement;
        const tt = arc === 'rear' ? 'REAR' : arc === 'flank' ? 'FLANKED' : u.engaged.length ? '⚔' : '';
        if (tag.textContent !== tt) tag.textContent = tt;
        b.dataset.arc = arc ?? '';
        b.dataset.c = String(u.cohesion);
        b.classList.toggle('sel', this.selection.includes(u.id));
        b.classList.toggle('hit', s.time - u.hitAt < 0.25);
      }
      const c = this.cardEls.get(u.id);
      if (c) {
        (c.querySelector('i') as HTMLElement).style.width = `${Math.max(0, u.strength)}%`;
        c.classList.toggle('sel', this.selection.includes(u.id));
        c.classList.toggle('gone', !isFighting(u));
        const st = u.reserve
          ? formatClock(Math.max(0, u.arriveAt - s.time))
          : fatigueTier(u.fatigue).mult < 0.9 && isFighting(u) && !u.engaged.length
            ? 'tired'
            : !isOnMap(u) ? (u.status === 'fled' ? 'fled' : 'lost') : isRouted(u) ? 'routed' : u.engaged.length ? '⚔' : u.cohesion > Cohesion.Steady ? COHESION_TEXT[u.cohesion]!.slice(0, 4) + '.' : '';
        const span = c.querySelector('.st') as HTMLElement;
        if (span.textContent !== st) span.textContent = st;
        c.dataset.c = String(u.cohesion);
      }
    }
    this.renderPanel();
    this.updatePreview(alpha);
  }
}

function centroid(us: P2[]): P2 {
  if (!us.length) return { x: 0, y: 0 };
  return { x: us.reduce((t, u) => t + u.x, 0) / us.length, y: us.reduce((t, u) => t + u.y, 0) / us.length };
}

function meanAngle(as: number[]): number {
  const x = as.reduce((t, a) => t + Math.cos(a), 0);
  const y = as.reduce((t, a) => t + Math.sin(a), 0);
  return Math.atan2(y, x);
}

function clampX(s: RtState, x: number): number {
  return Math.min(s.map.width - 0.3, Math.max(0.3, x));
}

function clampY(s: RtState, y: number): number {
  return Math.min(s.map.height - 0.3, Math.max(0.3, y));
}

function fmt(n: number): string {
  return String(Math.round(n * 10) / 10);
}
