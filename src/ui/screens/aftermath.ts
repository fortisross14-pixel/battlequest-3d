import { BATTLE_SIDES } from '../../content/campaign/sides';
import { BATTLE_HISTORY } from '../../content/campaign/history';
import { AGES, BATTLE_BY_ID } from '../../content/campaign/battles';
import { RT } from '../../rt/config';
import type { CampaignBattle } from '../../content/campaign/types';
import { ERA_UNIT_BY_ID } from '../../content/eraUnits';
import { GENERAL_BY_ID } from '../../content/generals';
import type { Unlocks } from '../../meta/campaign';
import { anyUpgradeAvailable } from '../../meta/profile';
import type { BattleOutcome, Rewards } from '../../meta/rewards';
import type { BattleExtras } from '../../ui3d/battleScreen';
import { sound } from '../../ui3d/sound';
import recruitPack from '../../assets/packs/pack-recruit-640.webp';
import veteranPack from '../../assets/packs/pack-veteran-640.webp';
import { generalArt, presentationArt, troopArt } from '../art';
import type { BattleSummary, UnitSummary } from '../combatLog';
import { el } from '../hud';
import { button, type AppApi } from './common';
import { starGoals } from './briefing';
import { ageCeremony } from './ceremony';
import { generalCard, unitCard } from './ucard';

/**
 * After a battle (owner 2026-11-28), three steps, each its own screen:
 * 1. Victory (or Defeat): a framed picture of the field as the battle ended, the title, the
 *    stars stamping down and two lines of chronicle.
 * 2. Battle stats: each unit's strength before and after, who broke, charges, skills.
 * 3. Rewards: a pack shakes, bursts, and the rewards turn over one by one.
 */

export interface AftermathInput {
  b: CampaignBattle;
  o: BattleOutcome;
  r: Rewards;
  summary: BattleSummary;
  unlocks: Unlocks;
  extras: BattleExtras;
  reason: string | null;
  seconds: number;
  retry: () => void;
}

const reduced = () => (document.documentElement.classList.contains('reduce-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches);
const later = (root: HTMLElement, ms: number, f: () => void) =>
  window.setTimeout(() => {
    if (root.isConnected) f();
  }, reduced() ? Math.min(ms, 60) : ms);
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

const TIPS = [
  'Keep your spears facing the horse; a spear wall hit from the front holds.',
  'Hit a line in the flank or rear: flank hits do half again, rear hits double.',
  'Hold a fresh unit back. A tired line breaks when a reserve hits it.',
  'Let archers shoot first, then charge what they have shaken.',
  'Keep your general close behind the line: units near the general fight better.',
];

function chronicle(i: AftermathInput): [string, string] {
  const sides = BATTLE_SIDES[i.b.id];
  const foe = sides?.foe.nation ?? 'The enemy';
  const won = i.o.won;
  const why: Record<string, [string, string]> = {
    armyBroken: [`${foe} break and run.`, 'Your army breaks and runs.'],
    generalFell: [`${sides?.foe.leader ?? 'Their general'} has fallen; ${foe} lose heart.`, 'Your general has fallen.'],
    heldOut: ['You held the field until nightfall.', `${foe} held the field.`],
    turnLimit: ['Night falls on an undecided field.', 'Night falls on an undecided field.'],
    conceded: [`${foe} leave the field.`, 'You withdraw from the field.'],
  };
  const first = (why[i.reason ?? ''] ?? [`${foe} are beaten.`, `${foe} hold the field.`])[won ? 0 : 1];
  const second = won
    ? i.o.stars === 3
      ? 'A flawless victory. The chronicle will remember this day.'
      : i.o.stars === 2
        ? 'A clean victory, bought at a fair price.'
        : 'Victory, though dearly bought.'
    : `Tip: ${TIPS[[...i.b.id].reduce((t, c) => t + c.charCodeAt(0), 0) % TIPS.length]}`;
  return [first, second];
}

/**
 * Why each star was earned or missed, from the outcome and the battle's own rules (the
 * same ones the result used): what happened, against what was needed.
 */
function starReasons(i: AftermathInput): [string, string, string] {
  const o = i.o;
  const b = i.b;
  const lost = Math.round(o.lostFraction * 100);
  const one = o.won ? 'Won' : i.reason === 'conceded' ? 'You withdrew' : i.reason === 'generalFell' ? 'Your general fell' : i.reason === 'turnLimit' ? 'Undecided at nightfall' : 'Your army broke';
  const two = !o.won ? 'Needs a win' : lost < 30 ? `Lost ${lost}%` : `Lost ${lost}%, needed under 30%`;
  const c = b.bonus;
  let three: string;
  if (!o.won) three = 'Needs a win';
  else if (c.kind === 'winByTurn') {
    const limit = c.turn * RT.clockTurnSeconds;
    three = o.bonusMet ? `Won at ${clock(i.seconds)}` : `Won at ${clock(i.seconds)}, needed by ${clock(limit)}`;
  } else if (c.kind === 'generalAlive') three = o.bonusMet ? 'Your general lived' : 'Your general fell';
  else if (c.kind === 'noUnitLost') three = o.bonusMet ? 'No unit lost' : 'A unit routed or fell';
  else three = o.bonusMet ? 'Their general fell' : 'Their general got away';
  if (o.won && lost >= 30 && o.bonusMet) three += ' (also needs ★★)';
  return [one, two, three];
}

// ---------- 1. Victory ----------

function heroStep(app: AppApi, i: AftermathInput, next: () => void): HTMLElement {
  const won = i.o.won;
  const [l1, l2] = chronicle(i);
  const pic = i.extras.snapshot;
  const goals = starGoals(i.b);
  const starsEl = el(
    'div',
    { class: 'am-stars', 'aria-label': `${i.o.stars} of 3 stars` },
    ...[0, 1, 2].map((k) =>
      el('div', { class: 'am-star', title: goals[k]! }, el('span', { class: 'ico' }, '★'), el('small', {}, goals[k]!), el('em', { class: 'why' }, starReasons(i)[k]!)),
    ),
  );
  const actions = el(
    'div',
    { class: 'am-actions' },
    ...(won ? [] : [button('Retry', i.retry, 'btn')]),
    button('Battle stats ›', next, 'btn primary big'),
  );
  const root = el(
    'div',
    { class: `am am-hero ${won ? 'won' : 'lost'}` },
    // The owner's Victory or Defeat painting behind the frame; the field itself in the frame.
    (() => {
      const art = presentationArt(won ? 'victory' : 'defeat');
      const bgUrl = art ?? pic;
      return el('div', { class: `am-bg ${art ? 'art' : ''}`, style: bgUrl ? `background-image:url(${bgUrl})` : '' });
    })(),
    el(
      'div',
      { class: 'am-frame' },
      el('div', { class: 'am-plate' }, el('h1', {}, won ? 'Victory!' : 'Defeat')),
      el(
        'div',
        { class: 'am-picture' },
        pic ? el('img', { src: pic, alt: `The field of ${i.b.name}` }) : el('div', { class: 'am-nopic' }),
        el('span', { class: 'am-caption' }, `${i.b.name} · ${i.b.year}`),
      ),
      el('div', { class: 'am-scroll' }, el('p', { class: 'l1' }, l1), el('p', { class: 'l2' }, l2)),
      starsEl,
      actions,
    ),
  );
  requestAnimationFrame(() => root.classList.add('in'));
  if (won) sound.fanfare();
  else sound.lament();
  // The stars stamp down one after another.
  const got = i.o.stars;
  starsEl.querySelectorAll('.am-star').forEach((s, k) => {
    later(root, 1100 + k * 420, () => {
      if (k < got) {
        s.classList.add('got');
        sound.stamp();
      } else s.classList.add('miss');
    });
  });
  later(root, 1300 + 3 * 420, () => actions.classList.add('on'));
  return root;
}

// ---------- 2. Battle stats ----------

const FATE: Record<UnitSummary['fate'], string> = {
  fighting: 'Held',
  routed: 'Routed',
  destroyed: 'Destroyed',
  fled: 'Fled',
};

function unitRow(u: UnitSummary, k: number, general?: string): HTMLElement {
  const def = u.typeId ? ERA_UNIT_BY_ID[u.typeId] : undefined;
  const art = def ? troopArt(def.id) : general ? generalArt(general) : undefined;
  const start = u.start ?? u.lost;
  const end = u.end ?? 0;
  const pct = start > 0 ? (end / start) * 100 : 0;
  const bar = el('i', { class: 'now', style: `--to:${pct.toFixed(1)}%` });
  return el(
    'li',
    { class: `am-unit ${u.fate}`, style: `--i:${k}` },
    el('span', { class: 'thumb' }, art ? el('img', { src: art, alt: '' }) : el('span', {}, '⚑')),
    el(
      'div',
      { class: 'am-unit-main' },
      el('b', {}, def?.name ?? u.name),
      el('div', { class: 'am-bar' }, bar),
      el('small', {}, `${start} → ${end}`, u.lost ? el('em', {}, ` −${u.lost}`) : ''),
    ),
    el('span', { class: `fate ${u.fate}` }, FATE[u.fate]),
  );
}

function statsStep(i: AftermathInput, next: () => void): HTMLElement {
  const s = i.summary;
  const side = (who: 'blue' | 'red') => s.units.filter((u) => u.side === who);
  const lostPct = (who: 'blue' | 'red') => {
    const us = side(who);
    const st = us.reduce((t, u) => t + (u.start ?? 0), 0);
    return st ? Math.round((us.reduce((t, u) => t + u.lost, 0) / st) * 100) : 0;
  };
  const sides = BATTLE_SIDES[i.b.id];
  const st = i.extras.stats;
  const skillCount = new Map<string, number>();
  for (const k of st.skills.filter((x) => x.side === 'blue')) skillCount.set(k.name, (skillCount.get(k.name) ?? 0) + 1);
  const tiles: [string, string, string][] = [
    ['⏱', clock(i.seconds), 'Battle length'],
    ['⚔', String(st.charges.blue), 'Charges'],
    ['↪', String(st.flankCharges.blue), 'Flank & rear charges'],
    ['➶', String(st.volleys.blue), 'Volleys'],
  ];
  const col = (who: 'blue' | 'red', title: string) =>
    el(
      'section',
      { class: `am-col ${who}` },
      el('header', {}, el('h3', {}, title), el('span', { class: 'loss' }, `−${lostPct(who)}%`)),
      el('ul', {}, ...side(who).map((u, k) => unitRow(u, k, who === 'blue' ? (i.r.generalId ?? undefined) : i.b.enemyGeneral?.id))),
    );
  const root = el(
    'div',
    { class: `am am-stats ${i.o.won ? 'won' : 'lost'}` },
    el(
      'div',
      { class: 'am-sheet' },
      el('header', { class: 'am-sheet-head' }, el('small', {}, `${i.b.name} · ${i.o.won ? 'Victory' : 'Defeat'}`), el('h2', {}, 'Battle stats')),
      el(
        'div',
        { class: 'am-tiles' },
        ...tiles.map(([ico, v, l], k) => el('div', { class: 'am-tile', style: `--i:${k}` }, el('span', { class: 'ico' }, ico), el('b', {}, v), el('small', {}, l))),
      ),
      skillCount.size
        ? el(
            'p',
            { class: 'am-skills' },
            el('b', {}, 'Skills used: '),
            [...skillCount].map(([n, c]) => (c > 1 ? `${n} ×${c}` : n)).join(' · '),
          )
        : '',
      s.turningPoint ? el('p', { class: 'am-turning' }, el('b', {}, 'Turning point: '), s.turningPoint) : '',
      BATTLE_HISTORY[i.b.id]
        ? el('div', { class: 'am-history' }, el('b', {}, 'In history: '), BATTLE_HISTORY[i.b.id]!.outcome, el('small', {}, ` ${BATTLE_HISTORY[i.b.id]!.aftermath}`))
        : '',
      el(
        'div',
        { class: 'am-cols' },
        col('blue', sides?.you.nation ?? 'Your army'),
        col('red', sides?.foe.nation ?? 'Enemy'),
      ),
      el('div', { class: 'am-actions on' }, button('Get rewards ›', next, 'btn primary big')),
    ),
  );
  requestAnimationFrame(() => root.classList.add('in'));
  // Bars fall from full strength to what is left.
  later(root, 450, () => root.classList.add('bars'));
  return root;
}

// ---------- 3. Rewards ----------

interface Reward {
  el: HTMLElement;
  rarity?: string;
  onShow?: () => void;
}

function rewardCards(app: AppApi, i: AftermathInput): Reward[] {
  const r = i.r;
  const out: Reward[] = [];
  const tile = (cls: string, ico: HTMLElement | string, big: string, small: string) =>
    el('div', { class: `am-reward ${cls}` }, el('div', { class: 'ico' }, ico), el('b', {}, big), el('small', {}, small));
  // Coins count up when they turn over.
  const coinNum = el('b', {}, '+0');
  const coins = el('div', { class: 'am-reward coins' }, el('div', { class: 'ico coin' }, '●'), coinNum, el('small', {}, r.firstWin ? 'First victory' : i.o.won ? 'Replay' : 'For the effort'));
  out.push({
    el: coins,
    onShow: () => {
      const t0 = performance.now();
      const tick = (now: number) => {
        const k = Math.min(1, (now - t0) / 700);
        coinNum.textContent = `+${Math.round(r.coins * (1 - (1 - k) ** 3))}`;
        if (k < 1 && coins.isConnected) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    },
  });
  if (r.newStars > 0) out.push({ el: tile('stars', '★'.repeat(r.newStars), `+${r.newStars}`, `New star${r.newStars > 1 ? 's' : ''}`) });
  const g = r.generalId ? GENERAL_BY_ID[r.generalId] : undefined;
  if (g) {
    const art = generalArt(g.id);
    const promoted = r.rankAfter > r.rankBefore;
    out.push({
      el: tile(
        `xp ${promoted ? 'promoted' : ''}`,
        art ? el('img', { src: art, alt: '' }) : '⚑',
        `+${r.xp} XP`,
        promoted ? `${g.name}: rank ${r.rankAfter}!` : g.name,
      ),
      rarity: promoted ? 'epic' : undefined,
    });
  }
  for (const id of r.unlocks.units) {
    const def = ERA_UNIT_BY_ID[id];
    if (def) out.push({ el: unitCard(id, 1, { note: 'New troop!', details: false }), rarity: def.rarity });
  }
  for (const id of r.unlocks.generals) {
    const gg = GENERAL_BY_ID[id];
    if (gg) out.push({ el: generalCard(id, 1, { note: 'Joins you!', details: false }), rarity: gg.rarity });
  }
  for (const c of r.cards) {
    const note = c.isNew ? 'New troop!' : c.coins ? `Max level: +${c.coins} ●` : `+${c.spare} spare card${c.spare === 1 ? '' : 's'}`;
    const lv = app.profile.units[c.id]?.level ?? 1;
    out.push({ el: unitCard(c.id, lv, { note: `${c.count > 1 ? `×${c.count} · ` : ''}${note}`, details: false }), rarity: c.rarity });
  }
  if (r.legendary && ERA_UNIT_BY_ID[r.legendary]) {
    out.push({ el: unitCard(r.legendary, 1, { note: 'Legendary troop!', details: false }), rarity: 'legendary' });
  }
  if (r.ageGrant) {
    const age = AGES.find((a) => a.id === r.ageGrant!.age);
    out.push({
      el: tile('age', '⌛', age?.name ?? 'New age', `New age! +${r.ageGrant.coins} ● and ${r.ageGrant.units.length} troops`),
      rarity: 'legendary',
    });
  }
  if (g && i.o.generalLost) out.push({ el: tile('rest', '✚', 'Resting', `${g.name} sits out the next battle`) });
  // What this result opened on the campaign: the next battles.
  const opened = i.unlocks.battles.map((id) => BATTLE_BY_ID[id]?.name).filter(Boolean) as string[];
  if (opened.length) out.push({ el: tile('next', '⚔', opened.length === 1 ? opened[0]! : `${opened.length} battles`, opened.length === 1 ? 'Battle opened' : `Opened: ${opened.join(', ')}`) });
  return out;
}

function rewardsStep(app: AppApi, i: AftermathInput): HTMLElement {
  const list = rewardCards(app, i);
  const rich = list.some((x) => x.rarity === 'epic' || x.rarity === 'legendary') || i.r.firstWin;
  const pack = el(
    'button',
    { class: `am-pack ${rich ? 'rich' : ''}`, type: 'button', 'aria-label': 'Open the spoils' },
    el('img', { src: rich ? veteranPack : recruitPack, alt: '' }),
    el('span', { class: 'am-pack-glow', 'aria-hidden': 'true' }),
  );
  const hint = el('p', { class: 'am-hint' }, 'Tap to open the spoils');
  const row = el('div', { class: 'am-rewards' });
  const upgrade = anyUpgradeAvailable(app.profile);
  const continueLabel = i.unlocks.battles.length || i.unlocks.ages.length ? 'Continue: new battles open ›' : 'Continue ›';
  const actions = el(
    'div',
    { class: 'am-actions' },
    button('Retry', i.retry, 'btn'),
    ...(upgrade ? [button('Upgrade troops', () => app.roster('troops'), 'btn')] : []),
    // A win that completed an age plays the age ceremony first.
    button(i.r.ageGrant ? 'Continue: an age is complete ›' : continueLabel, () => (i.r.ageGrant ? app.show(ageCeremony(app, i.r.ageGrant)) : app.afterBattle(i.b, i.unlocks)), 'btn primary big'),
  );
  const root = el(
    'div',
    { class: `am am-loot ${i.o.won ? 'won' : 'lost'}` },
    el('div', { class: 'am-rays', 'aria-hidden': 'true' }),
    el('h2', {}, i.o.won ? 'Spoils of victory' : 'What you salvaged'),
    el('div', { class: 'am-stage' }, pack, row),
    hint,
    actions,
  );
  let opened = false;
  const open = () => {
    if (opened) return;
    opened = true;
    hint.classList.add('gone');
    pack.classList.add('shake');
    sound.whoosh();
    later(root, 900, () => {
      pack.classList.add('burst');
      root.classList.add('flash');
      sound.burstOpen();
      later(root, 380, () => {
        pack.remove();
        list.forEach((x, k) => {
          const slot = el('div', { class: `am-flip ${x.rarity ?? ''}`, style: `--i:${k}` }, el('div', { class: 'back' }), el('div', { class: 'face' }, x.el));
          row.append(slot);
          later(root, 120 + k * 380, () => {
            slot.classList.add('up');
            sound.chime(x.rarity === 'legendary' ? 1.5 : x.rarity === 'epic' ? 1.26 : 1);
            x.onShow?.();
          });
        });
        later(root, 400 + list.length * 380, () => actions.classList.add('on'));
      });
    });
  };
  pack.onclick = open;
  requestAnimationFrame(() => root.classList.add('in'));
  later(root, 1600, open);
  return root;
}

/** The aftermath screen: one host that swaps the three steps. */
export function aftermathScreen(app: AppApi, i: AftermathInput): HTMLElement {
  const host = el('div', { class: 'screen aftermath', 'data-age': String(i.b.age) });
  const go = (n: 1 | 2 | 3) => {
    sound.whoosh();
    const page = n === 1 ? heroStep(app, i, () => go(2)) : n === 2 ? statsStep(i, () => go(3)) : rewardsStep(app, i);
    const old = host.firstElementChild as HTMLElement | null;
    if (old) {
      old.classList.add('leaving');
      window.setTimeout(() => old.remove(), 380);
    }
    host.append(page);
  };
  sound.unlock();
  go(1);
  return host;
}
