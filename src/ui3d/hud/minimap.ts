import type { TerrainType } from '../../core/types';
import { isOnMap, isRouted } from '../../rt/combat';
import type { P2, RtState, RtUnit } from '../../rt/types';
import { el } from '../../ui/hud';
import { icon } from '../icons3d';

/**
 * Tactical minimap (Wave A): the field as an ink map, your units, the enemies you can see
 * (never the hidden ones), and the camera's footprint. Tap or drag on it to move the camera.
 * It can be folded away.
 */
const TERRAIN: Record<TerrainType, string> = {
  open: '#d8cda5',
  rough: '#b8a575',
  forest: '#6d8752',
  river: '#6f9cbd',
  ford: '#a3c2d4',
  bridge: '#a5835a',
  marsh: '#8ea28a',
  village: '#a07a64',
  fieldworks: '#7e6146',
};

export class Minimap {
  readonly root = el('div', { class: 'b3-mini' });
  private canvas = el('canvas', { class: 'b3-mini-map', 'aria-label': 'Minimap: tap to move the camera' });
  readonly toggle = el('button', { class: 'btn icon b3-mini-toggle', type: 'button', 'aria-label': 'Hide the minimap' });
  private base: HTMLCanvasElement;
  private k: number;
  private last = 0;
  private folded = false;

  constructor(
    private s: RtState,
    private go: (p: P2) => void,
  ) {
    const m = s.map;
    // About 190 px across, whatever the map size.
    this.k = Math.max(6, Math.min(16, Math.floor(190 / Math.max(m.width, m.height * 1.2))));
    const w = m.width * this.k;
    const h = m.height * this.k;
    this.base = document.createElement('canvas');
    this.base.width = w;
    this.base.height = h;
    const g = this.base.getContext('2d')!;
    for (let y = 0; y < m.height; y++)
      for (let x = 0; x < m.width; x++) {
        const c = m.cells[y * m.width + x]!;
        g.fillStyle = TERRAIN[c.terrain];
        g.fillRect(x * this.k, y * this.k, this.k + 0.5, this.k + 0.5);
        if (c.elevation > 0) {
          g.fillStyle = `rgba(80, 55, 25, ${0.13 * c.elevation})`;
          g.fillRect(x * this.k, y * this.k, this.k + 0.5, this.k + 0.5);
        }
      }
    if (m.roads) {
      g.fillStyle = 'rgba(120, 90, 55, 0.55)';
      m.roads.forEach((r, i) => {
        if (!r) return;
        const x = i % m.width;
        const y = Math.floor(i / m.width);
        g.fillRect(x * this.k + this.k * 0.3, y * this.k + this.k * 0.3, this.k * 0.4, this.k * 0.4);
      });
    }
    g.strokeStyle = 'rgba(59, 50, 38, 0.7)';
    g.lineWidth = 1.5;
    g.strokeRect(0.75, 0.75, w - 1.5, h - 1.5);
    const dpr = Math.min(2, devicePixelRatio || 1);
    this.canvas.width = w * dpr;
    this.canvas.height = h * dpr;
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.canvas.getContext('2d')!.scale(dpr, dpr);
    this.toggle.innerHTML = icon('map', 20);
    this.toggle.classList.add('on');
    this.toggle.onclick = () => {
      this.folded = !this.folded;
      this.root.classList.toggle('folded', this.folded);
      this.toggle.classList.toggle('on', !this.folded);
      this.toggle.setAttribute('aria-label', this.folded ? 'Show the minimap' : 'Hide the minimap');
    };
    this.root.append(this.canvas);
    const at = (e: PointerEvent) => {
      const r = this.canvas.getBoundingClientRect();
      this.go({ x: ((e.clientX - r.left) / r.width) * m.width, y: ((e.clientY - r.top) / r.height) * m.height });
    };
    let down = false;
    this.canvas.addEventListener('pointerdown', (e) => {
      down = true;
      this.canvas.setPointerCapture(e.pointerId);
      at(e);
    });
    this.canvas.addEventListener('pointermove', (e) => down && at(e));
    this.canvas.addEventListener('pointerup', () => (down = false));
    this.canvas.addEventListener('pointercancel', () => (down = false));
  }

  /** Redraws about ten times a second. `footprint`: the camera's view on the ground, in cells. */
  update(seen: (u: RtUnit) => boolean, selected: string[], footprint: (P2 | null)[]): void {
    if (this.folded) return;
    const now = performance.now();
    if (now - this.last < 100) return;
    this.last = now;
    const g = this.canvas.getContext('2d')!;
    const k = this.k;
    g.clearRect(0, 0, this.base.width, this.base.height);
    g.drawImage(this.base, 0, 0);
    for (const u of this.s.units) {
      if (!isOnMap(u) || !seen(u)) continue;
      const r = u.type.symbol === 'general' ? k * 0.42 : k * 0.36;
      g.save();
      g.translate(u.x * k, u.y * k);
      g.rotate(u.angle);
      g.fillStyle = isRouted(u) ? 'rgba(240,240,240,0.8)' : u.side === 'blue' ? '#2f5d9e' : '#b23a3a';
      if (u.type.symbol === 'general') {
        g.beginPath();
        g.arc(0, 0, r, 0, Math.PI * 2);
        g.fill();
      } else g.fillRect(-r * 0.7, -r * 1.3, r * 1.4, r * 2.6);
      if (selected.includes(u.id)) {
        g.strokeStyle = '#f0c040';
        g.lineWidth = 2;
        g.strokeRect(-r * 0.7 - 2, -r * 1.3 - 2, r * 1.4 + 4, r * 2.6 + 4);
      }
      g.restore();
    }
    if (footprint.every(Boolean)) {
      g.strokeStyle = 'rgba(255, 250, 235, 0.95)';
      g.lineWidth = 1.5;
      g.beginPath();
      footprint.forEach((p, i) => (i ? g.lineTo(p!.x * k, p!.y * k) : g.moveTo(p!.x * k, p!.y * k)));
      g.closePath();
      g.stroke();
    }
  }
}
