import { el } from '../../ui/hud';
import { icon, type IconName } from '../icons3d';

/**
 * Battle alerts (Wave A): one feed with priorities instead of a stream of toasts.
 * - critical (your general threatened, defeat close) stays until it no longer applies;
 * - high (flank or rear attack, rout, reinforcements) and info fade after a few seconds;
 * - the same message within a few seconds adds "×2" instead of a new line;
 * - at most four lines show, lowest priority dropped first.
 */
export type AlertLevel = 'critical' | 'high' | 'good' | 'info';

interface Line {
  key: string;
  level: AlertLevel;
  el: HTMLElement;
  count: number;
  until: number;
  sticky: boolean;
}

const RANK: Record<AlertLevel, number> = { critical: 3, high: 2, good: 1, info: 0 };
const MAX = 4;

export class Alerts {
  readonly root = el('div', { class: 'b3-alerts', role: 'status', 'aria-live': 'polite' });
  private lines: Line[] = [];

  /** Shows (or refreshes) an alert. `key` coalesces repeats; sticky ones stay until cleared. */
  push(text: string, level: AlertLevel = 'info', opts: { key?: string; ico?: IconName; sticky?: boolean; ms?: number } = {}): void {
    const key = opts.key ?? text;
    const now = performance.now();
    const ms = opts.ms ?? (level === 'critical' ? 6000 : level === 'high' ? 4200 : 3000);
    const old = this.lines.find((l) => l.key === key);
    if (old) {
      if (!old.sticky) old.count++;
      old.until = now + ms;
      old.el.querySelector('.t')!.textContent = text;
      const n = old.el.querySelector('.n')!;
      n.textContent = old.count > 1 ? `×${old.count}` : '';
      old.el.classList.remove('bump');
      void old.el.offsetWidth;
      old.el.classList.add('bump');
      return;
    }
    const ico = opts.ico ?? (level === 'critical' ? 'alert' : level === 'high' ? 'alert' : level === 'good' ? 'star' : 'info');
    const line = el('div', { class: `b3-alert ${level}` });
    line.innerHTML = `${icon(ico, 18)}<span class="t"></span><span class="n"></span>`;
    line.querySelector('.t')!.textContent = text;
    this.lines.push({ key, level, el: line, count: 1, until: now + ms, sticky: !!opts.sticky });
    this.lines.sort((a, b) => RANK[b.level] - RANK[a.level]);
    while (this.lines.length > MAX) {
      // Drop the lowest-priority, oldest line.
      const drop = [...this.lines].reverse().find((l) => !l.sticky) ?? this.lines.at(-1)!;
      this.remove(drop, true);
    }
    this.root.replaceChildren(...this.lines.map((l) => l.el));
  }

  /** Clears a sticky alert. */
  clear(key: string): void {
    const l = this.lines.find((x) => x.key === key);
    if (l) this.remove(l, false);
  }

  has(key: string): boolean {
    return this.lines.some((l) => l.key === key);
  }

  /** Called every frame: fades out what has expired. */
  tick(): void {
    const now = performance.now();
    for (const l of [...this.lines]) if (!l.sticky && now > l.until) this.remove(l, false);
  }

  private remove(l: Line, instant: boolean): void {
    this.lines = this.lines.filter((x) => x !== l);
    if (instant) {
      l.el.remove();
      return;
    }
    l.el.classList.add('out');
    window.setTimeout(() => l.el.remove(), 400);
  }
}
