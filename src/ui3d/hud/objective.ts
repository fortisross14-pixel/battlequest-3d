import type { BonusCondition } from '../../content/campaign/types';
import { REWARDS } from '../../meta/rewards';
import { RT } from '../../rt/config';
import { formatClock, lostFraction } from '../../rt/sim';
import type { RtState } from '../../rt/types';
import { el } from '../../ui/hud';
import { icon } from '../icons3d';

/** What the objective panel needs from the campaign battle (none in a skirmish). */
export interface BattleRules {
  holdOut: boolean;
  bonus: BonusCondition;
  /** Short goals for ★, ★★, ★★★ (the briefing's wording). */
  goals: [string, string, string];
  /** Stars already earned here. */
  earned: number;
}

export type GoalState = 'ok' | 'met' | 'failed' | 'pending';

/**
 * Live state of the three stars, from the same rules the result uses (meta/rewards.ts):
 * ★ win; ★★ losses under REWARDS.lowLosses; ★★★ also the battle's bonus.
 */
export function starStates(s: RtState, r: BattleRules): [GoalState, GoalState, GoalState] {
  const lost = lostFraction(s, 'blue');
  const two: GoalState = lost < REWARDS.lowLosses ? 'ok' : 'failed';
  const b = r.bonus;
  let three: GoalState;
  switch (b.kind) {
    case 'winByTurn':
      three = s.time <= b.turn * RT.clockTurnSeconds ? 'pending' : 'failed';
      break;
    case 'generalAlive':
      three = s.sides.blue.general && !s.sides.blue.general.lost ? 'ok' : 'failed';
      break;
    case 'noUnitLost':
      three = s.units.some((u) => u.side === 'blue' && (u.status !== 'active' || u.cohesion === 3)) ? 'failed' : 'ok';
      break;
    case 'enemyGeneralLost':
      three = s.sides.red.general?.lost ? 'met' : 'pending';
      break;
  }
  if (two === 'failed') three = 'failed';
  return ['pending', two, three];
}

/** The bonus deadline, if the bonus is a time limit (seconds of battle). */
function deadline(r: BattleRules): number | null {
  return r.bonus.kind === 'winByTurn' ? r.bonus.turn * RT.clockTurnSeconds : null;
}

/**
 * The live objective (top left): one line with the main goal and three star pips; tap to
 * open the full list with how each star stands.
 */
export class ObjectivePanel {
  readonly root = el('div', { class: 'b3-obj' });
  private head = el('button', { class: 'b3-obj-head', type: 'button', 'aria-expanded': 'false' });
  private body = el('div', { class: 'b3-obj-body' });
  private open = false;
  private key = '';

  constructor(private rules: BattleRules | undefined) {
    this.root.append(this.head, this.body);
    this.head.onclick = () => {
      this.open = !this.open;
      this.head.setAttribute('aria-expanded', String(this.open));
      this.root.classList.toggle('open', this.open);
      this.key = '';
    };
  }

  update(s: RtState, deploy: boolean): void {
    const r = this.rules;
    const lr = lostFraction(s, 'red');
    const lb = lostFraction(s, 'blue');
    const bpR = s.sides.red.breakpoint;
    const bpB = s.sides.blue.breakpoint;
    const left = Math.max(0, s.timeLimit - s.time);
    const st = r ? starStates(s, r) : null;
    const dl = r ? deadline(r) : null;
    const key = [deploy, this.open, Math.round(lr * 100), Math.round(lb * 100), st?.join(','), r?.holdOut ? Math.ceil(left) : '', dl !== null ? Math.ceil(dl - s.time) : '', s.sides.blue.general?.lost, s.sides.red.general?.lost].join('|');
    if (key === this.key) return;
    this.key = key;
    const main = r?.holdOut ? `Hold out · ${formatClock(left)}` : `Break them · ${Math.round(lr * 100)}% / ${Math.round(bpR * 100)}%`;
    const pip = (i: number) => {
      const g = st?.[i] ?? 'pending';
      const got = (r?.earned ?? 0) > i;
      return `<span class="pip ${g}${got ? ' got' : ''}" aria-hidden="true">${icon('star', 14)}</span>`;
    };
    this.head.innerHTML = `${icon('target', 18)}<span class="main"></span>${r ? `<span class="pips">${pip(0)}${pip(1)}${pip(2)}</span>` : ''}${icon(this.open ? 'chevronUp' : 'chevronDown', 16)}`;
    this.head.querySelector('.main')!.textContent = main;
    this.head.setAttribute('aria-label', `Objective: ${main}. Tap for details.`);
    if (!this.open) {
      this.body.replaceChildren();
      return;
    }
    const bar = (frac: number, of: number, cls: string) => {
      const b = el('div', { class: `b3-obj-bar ${cls}` }, el('i', { style: `width:${Math.min(100, (frac / Math.max(0.01, of)) * 100).toFixed(1)}%` }));
      return b;
    };
    const rows: HTMLElement[] = [];
    rows.push(
      el('div', { class: 'row' }, el('span', {}, r?.holdOut ? 'Hold until the clock runs out' : 'Enemy army breaks at'), el('b', {}, r?.holdOut ? formatClock(left) : `${Math.round(lr * 100)}% / ${Math.round(bpR * 100)}%`)),
      ...(r?.holdOut ? [] : [bar(lr, bpR, 'red')]),
      el('div', { class: 'row' }, el('span', {}, 'Your army breaks at'), el('b', {}, `${Math.round(lb * 100)}% / ${Math.round(bpB * 100)}%`)),
      bar(lb, bpB, 'blue'),
      el('div', { class: 'row' }, el('span', {}, 'Your general'), el('b', { class: s.sides.blue.general?.lost ? 'bad' : '' }, !s.sides.blue.general ? 'None' : s.sides.blue.general.lost ? 'Fallen: defeat' : 'Must survive')),
    );
    if (r && st) {
      const label: Record<GoalState, string> = { ok: 'on track', met: 'done', failed: 'missed', pending: '' };
      r.goals.forEach((g, i) => {
        let note = label[st[i]!];
        if (i === 2 && dl !== null && st[2] === 'pending') note = `${formatClock(Math.max(0, dl - s.time))} left`;
        if (i === 1) note = `${Math.round(lb * 100)}% lost · ${label[st[1]]}`;
        if (i === 0) note = deploy ? '' : 'in progress';
        rows.push(el('div', { class: `row star ${st[i]}` }, el('span', { class: 'ico' }, ''), el('span', {}, cap(g.replace(/^…and /, ''))), el('small', {}, note)));
        (rows.at(-1)!.querySelector('.ico') as HTMLElement).innerHTML = icon('star', 14).repeat(i + 1);
      });
    }
    this.body.replaceChildren(...rows);
  }
}

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
