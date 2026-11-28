import { GENERAL_BY_ID } from '../../content/generals';
import { isFighting } from '../../rt/combat';
import { generalUnitOf } from '../../rt/sim';
import type { RtState } from '../../rt/types';
import { generalArt } from '../../ui/art';
import { el } from '../../ui/hud';
import { icon } from '../icons3d';

/**
 * The general's medallion (bottom left, Wave A): portrait, the guard's strength, and every
 * skill with a cooldown ring, always on screen, so there is no need to find the general on
 * the field to use a skill. Tap the portrait to select the general (twice: go to them).
 */
export class GeneralMedallion {
  readonly root = el('div', { class: 'b3-gen' });
  private portrait = el('button', { class: 'b3-gen-face', type: 'button' });
  private skills = el('div', { class: 'b3-gen-skills' });
  private btns = new Map<string, HTMLButtonElement>();
  private key = '';

  constructor(
    s: RtState,
    private cb: { select: () => void; skill: (id: string) => void },
  ) {
    const g = s.sides.blue.general;
    if (!g) {
      this.root.classList.add('hidden');
      return;
    }
    const art = generalArt(g.generalId);
    // The sim's name is the pennant (short, capitals); the card has the full name.
    const full = GENERAL_BY_ID[g.generalId]?.name ?? g.name;
    this.portrait.innerHTML = `${art ? `<img src="${art}" alt="">` : icon('flag', 30)}<svg class="ring" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18"/><circle class="hp" cx="20" cy="20" r="18" pathLength="100"/></svg>`;
    this.portrait.setAttribute('aria-label', `${full}: select the general`);
    this.portrait.title = full;
    this.portrait.onclick = () => cb.select();
    const entry = GENERAL_BY_ID[g.generalId];
    for (const k of g.skills) {
      const desc = entry?.skills.find((x) => x.id === k.id)?.description ?? '';
      const b = el('button', { class: 'b3-skill', type: 'button', 'aria-label': `${k.name}. ${desc}` }) as HTMLButtonElement;
      b.title = `${k.name}: ${desc}`;
      b.innerHTML = `<svg class="cd" viewBox="0 0 40 40" aria-hidden="true"><circle class="bg" cx="20" cy="20" r="17"/><circle class="fg" cx="20" cy="20" r="17" pathLength="100"/></svg>${icon('star', 16)}<span class="nm"></span><span class="wait"></span>`;
      b.querySelector('.nm')!.textContent = k.name;
      b.onclick = () => cb.skill(k.id);
      this.btns.set(k.id, b);
      this.skills.append(b);
    }
    const name = el('div', { class: 'b3-gen-name' }, el('b', {}, full), el('small', {}, 'General'));
    this.root.append(this.portrait, el('div', { class: 'b3-gen-side' }, name, this.skills));
  }

  update(s: RtState, battle: boolean, selected: boolean, targeting: string | null): void {
    const g = s.sides.blue.general;
    if (!g) return;
    const gu = generalUnitOf(s, 'blue');
    const alive = !!gu && !g.lost && isFighting(gu);
    const hp = gu ? Math.max(0, gu.strength) : 0;
    const waits = g.skills.map((k) => Math.max(0, Math.ceil(k.readyAt - s.time)));
    const key = [alive, Math.round(hp), waits.join(','), battle, selected, targeting, gu?.engaged.length ?? 0].join('|');
    if (key === this.key) return;
    this.key = key;
    this.root.classList.toggle('fallen', !alive);
    this.root.classList.toggle('sel', selected);
    this.root.classList.toggle('danger', alive && (gu?.engaged.length ?? 0) > 0);
    const ring = this.portrait.querySelector('.hp') as SVGCircleElement | null;
    if (ring) ring.style.strokeDasharray = `${hp} 100`;
    this.root.querySelector('.b3-gen-name small')!.textContent = !alive ? 'Fallen' : gu!.engaged.length ? 'In melee!' : `Guard ${Math.round(hp)}`;
    g.skills.forEach((k, i) => {
      const b = this.btns.get(k.id)!;
      const wait = waits[i]!;
      const fg = b.querySelector('.fg') as SVGCircleElement;
      const frac = k.cooldown > 0 ? 1 - wait / k.cooldown : 1;
      fg.style.strokeDasharray = `${(Math.max(0, Math.min(1, frac)) * 100).toFixed(1)} 100`;
      b.querySelector('.wait')!.textContent = wait > 0 ? `${wait}s` : battle && alive ? 'Ready' : '';
      b.classList.toggle('ready', wait === 0 && alive && battle);
      b.classList.toggle('on', targeting === k.id);
      // Not disabled: a tap explains why it can't be used (the sim's own reason).
      b.setAttribute('aria-disabled', String(!(wait === 0 && alive && battle)));
    });
  }
}
