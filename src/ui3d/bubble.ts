import { el } from '../ui/hud';

/**
 * The command bubble (BattleQuest 3D): petals around the point you tapped or right-clicked,
 * one per order that makes sense there, with an optional card above (the attack preview).
 * Number keys pick a petal; Esc, a tap outside or the centre button closes it.
 */
export interface Petal {
  /** An SVG icon (icons3d) or a short glyph. */
  icon: string;
  label: string;
  /** Shown under the label (e.g. "~12 dmg"). */
  hint?: string;
  tone?: 'attack' | 'move' | 'neutral';
  disabled?: boolean;
  run: () => void;
}

export interface Bubble {
  /** False once it has closed. */
  readonly open: boolean;
  close: () => void;
  /** Picks a petal by its number (1-based); false if there is none. */
  pick: (n: number) => boolean;
}

export function openBubble(host: HTMLElement, x: number, y: number, petals: Petal[], card?: HTMLElement): Bubble {
  const root = el('div', { class: 'b3-bubble' });
  const ring = el('div', { class: 'b3-bubble-ring' });
  let open = true;
  const close = () => {
    open = false;
    root.classList.add('out');
    window.setTimeout(() => root.remove(), 160);
  };
  // Keep the whole ring on screen.
  const R = petals.length > 4 ? 78 : 70;
  const pad = R + 40;
  const cx = Math.min(innerWidth - pad, Math.max(pad, x));
  const cy = Math.min(innerHeight - pad - 70, Math.max(pad + 60, y));
  root.style.left = `${cx}px`;
  root.style.top = `${cy}px`;
  // Petals fan out from the top, clockwise.
  const n = petals.length;
  const span = n <= 2 ? Math.PI * 0.6 : n <= 4 ? Math.PI * 1.2 : Math.PI * 1.7;
  petals.forEach((p, i) => {
    const a = -Math.PI / 2 - span / 2 + (n === 1 ? span / 2 : (span * i) / (n - 1));
    const b = el(
      'button',
      { class: `b3-petal ${p.tone ?? 'neutral'}`, style: `--x:${(Math.cos(a) * R).toFixed(1)}px;--y:${(Math.sin(a) * R).toFixed(1)}px;--i:${i}` },
      icoEl(p.icon),
      el('span', { class: 'lbl' }, p.label),
      ...(p.hint ? [el('span', { class: 'hint' }, p.hint)] : []),
      el('span', { class: 'key' }, String(i + 1)),
    ) as HTMLButtonElement;
    b.disabled = !!p.disabled;
    b.onclick = (e) => {
      e.stopPropagation();
      close();
      p.run();
    };
    ring.append(b);
  });
  const x0 = el('button', { class: 'b3-bubble-x', 'aria-label': 'Close' }) as HTMLButtonElement;
  x0.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M6 6l12 12M18 6L6 18"/></svg>';
  x0.onclick = (e) => {
    e.stopPropagation();
    close();
  };
  ring.append(x0);
  root.append(ring);
  if (card) {
    card.classList.add('b3-bubble-card');
    // Above the petals if there is room, else below them.
    if (cy < 330) card.classList.add('below');
    root.append(card);
  }
  host.append(root);
  requestAnimationFrame(() => root.classList.add('in'));
  // Ignore the click a touch fires right after the tap that opened the bubble.
  window.setTimeout(() => root.classList.add('armed'), 320);
  return {
    get open() {
      return open;
    },
    close,
    pick: (k: number) => {
      const p = petals[k - 1];
      if (!p || p.disabled) return false;
      close();
      p.run();
      return true;
    },
  };
}

function icoEl(ico: string): HTMLElement {
  const e = el('span', { class: 'ico' });
  if (ico.startsWith('<')) e.innerHTML = ico;
  else e.textContent = ico;
  return e;
}
