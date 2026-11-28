import recruitArt from '../../assets/packs/pack-recruit-320.webp';
import veteranArt from '../../assets/packs/pack-veteran-320.webp';
import generalPackArt from '../../assets/packs/pack-general-320.webp';
import { AGE_BY_ID } from '../../content/campaign/ages';
import { eraUnitType, ladder } from '../../content/eraUnits';
import { ECONOMY } from '../../meta/profile';
import {
  buyDaily,
  buyPack,
  dailyOffer,
  firstPackPending,
  generalPool,
  packPrice,
  shopAges,
  SHOP,
  type PackCard,
  type PackKind,
} from '../../meta/shop';
import { el } from '../hud';
import { troopArt } from '../art';
import { unitIcon } from '../icons';
import { button, html, RARITY_LABEL, shell, type AppApi } from './common';
import { cardView } from './troopCard';
import { generalOdds, packOdds } from '../../meta/shop';
import { sound } from '../../ui3d/sound';
import { generalCard, unitCard } from './ucard';

const pct = (x: number) => (x >= 0.1 ? `${Math.round(x * 100)}%` : `${(x * 100).toFixed(1).replace(/\.0$/, '')}%`);

/**
 * The pack opening (Wave C): the pack shakes and bursts, the cards turn over one by one.
 * Skip shows them all at once. The cards were granted before it starts, so skipping or
 * leaving changes nothing.
 */
function openPack(app: AppApi, cards: PackCard[], kind: PackKind): void {
  const reduce = document.documentElement.classList.contains('reduce-motion') || (document.documentElement.classList.contains('reduce-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches);
  const art = kind === 'general' ? generalPackArt : kind === 'veteran' ? veteranArt : recruitArt;
  const rich = cards.some((c) => c.rarity === 'epic' || c.rarity === 'legendary');
  const pack = el('div', { class: `am-pack ${rich ? 'rich' : ''}` }, el('img', { src: art, alt: '' }), el('span', { class: 'am-pack-glow', 'aria-hidden': 'true' }));
  const row = el('div', { class: 'am-rewards' });
  const done = button('Done', () => close(), 'btn primary big');
  const army = button('Show in Army', () => {
    close();
    app.roster(cards[0]!.kind === 'general' ? 'generals' : 'troops');
  }, 'btn');
  const skip = button('Skip', () => showAll(), 'btn am-skip');
  const actions = el('div', { class: 'am-actions' }, army, done);
  const root = el('div', { class: 'screen aftermath shop-open' }, el('div', { class: 'am am-loot won in' }, el('div', { class: 'am-rays', 'aria-hidden': 'true' }), el('h2', {}, 'Opening the pack'), el('div', { class: 'am-stage' }, pack, row), actions), skip);
  document.body.append(root);
  const timers: number[] = [];
  const later = (ms: number, f: () => void) => timers.push(window.setTimeout(f, reduce ? Math.min(ms, 40) : ms));
  const slots = cards.map((c, k) => {
    const face = c.kind === 'unit' ? unitCard(c.id, app.profile.units[c.id]?.level ?? 1, { details: false, note: c.isNew ? 'New troop!' : c.coins ? `Max level: +${c.coins} ●` : `+${c.spare} spare card${c.spare === 1 ? '' : 's'}` }) : generalCard(c.id, 1, { details: false, note: c.isNew ? 'New general!' : `Medal +${c.medalXp} XP` });
    return el('div', { class: `am-flip ${c.rarity}`, style: `--i:${k}` }, el('div', { class: 'back' }), el('div', { class: 'face' }, face));
  });
  let shown = false;
  const showAll = () => {
    if (shown) return;
    shown = true;
    timers.forEach((t) => window.clearTimeout(t));
    pack.remove();
    if (!row.children.length) row.append(...slots);
    slots.forEach((s) => s.classList.add('up'));
    actions.classList.add('on');
    skip.remove();
  };
  const close = () => {
    timers.forEach((t) => window.clearTimeout(t));
    root.remove();
  };
  pack.classList.add('shake');
  sound.unlock();
  sound.whoosh();
  later(900, () => {
    pack.classList.add('burst');
    root.querySelector('.am-loot')!.classList.add('flash');
    sound.burstOpen();
    later(380, () => {
      pack.remove();
      row.append(...slots);
      slots.forEach((s, k) =>
        later(120 + k * 380, () => {
          s.classList.add('up');
          const r = cards[k]!.rarity;
          sound.chime(r === 'legendary' ? 1.5 : r === 'epic' ? 1.26 : 1);
          if (k === slots.length - 1) {
            shown = true;
            skip.remove();
            actions.classList.add('on');
          }
        }),
      );
    });
  });
}

/** The age tab last chosen in the shop (session only). */
let lastAge: number | null = null;

/**
 * The shop (GAME_DESIGN 8): one tab per open age, each selling packs drawn only from that
 * age's ladder, so the player always knows what they are chasing.
 */
export function shopScreen(
  app: AppApi,
  revealed: PackCard[] | null = null,
  ageArg?: number,
): HTMLElement {
  const p = app.profile;
  const ages = shopAges(p);
  if (!ages.length) {
    return shell(
      app,
      'Shop',
      () => app.back(),
      el(
        'div',
        { class: 'shop-locked' },
        el(
          'div',
          { class: 'locked-packs' },
          ...[recruitArt, veteranArt, generalPackArt].map((src) => el('img', { src, alt: '' })),
        ),
        el('h2', {}, 'The shop opens with Antiquity'),
        el('p', {}, 'Win both Dawn of War battles to reach it.'),
      ),
    );
  }
  const age = ageArg ?? (lastAge !== null && ages.includes(lastAge) ? lastAge : ages.at(-1)!);
  lastAge = age;
  const ageName = AGE_BY_ID[age]?.name ?? `Age ${age}`;
  // The player's local day, so the offer changes at their midnight, not UTC's.
  const now = new Date();
  const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const offer = dailyOffer(p, day);
  const pack = (kind: PackKind, title: string, desc: string) => {
    const price = packPrice(kind, age);
    const buy = button(
      `Buy · ● ${price}`,
      () => {
        const cards = buyPack(p, kind, age);
        if (!cards) return;
        // The cards are already yours (saved now); the opening only shows them.
        app.save();
        app.show(shopScreen(app, null, age));
        openPack(app, cards, kind);
      },
      'btn primary',
    );
    buy.disabled = p.coins < price;
    const art = kind === 'general' ? generalPackArt : kind === 'veteran' ? veteranArt : recruitArt;
    // The real odds, from the same weights the draw uses.
    const odds = kind === 'general' ? generalOdds(age) : packOdds(age);
    const oddsEl = el(
      'div',
      { class: 'pack-odds', 'aria-label': 'Odds per card' },
      el('small', {}, kind === 'general' ? 'Odds' : 'Odds per card'),
      ...odds.map((o) => el('span', { class: `odd ${o.rarity}` }, `${RARITY_LABEL[o.rarity]} ${pct(o.chance)}`)),
    );
    const card = el('div', { class: `pack ${kind} ${p.coins < price ? 'short' : ''}` }, el('img', { class: 'pack-art', src: art, alt: '' }), el('h3', {}, title), el('p', {}, desc), oddsEl, buy);
    if (p.coins < price) card.append(el('small', { class: 'pack-short' }, `${price - p.coins} more coins needed`));
    return card;
  };
  const tabs = el(
    'div',
    { class: 'tabs', role: 'tablist' },
    ...ages.map((a) =>
      button(
        AGE_BY_ID[a]?.name ?? `Age ${a}`,
        () => app.show(shopScreen(app, null, a)),
        `tab ${a === age ? 'on' : ''}`,
      ),
    ),
  );
  const pityLeft = SHOP.generalPity - p.generalPity;
  const troops = ladder(age).length;
  const generals = generalPool(age).length;
  const recruitText = firstPackPending(p, 'recruit', age)
    ? `${SHOP.recruitCards} ${ageName} troop cards. Your first one here holds a Rare or better.`
    : `${SHOP.recruitCards} ${ageName} troop cards, mostly Common, with a chance of Rare or better.`;
  const generalText = firstPackPending(p, 'general', age)
    ? `1 of ${generals} named ${ageName} generals: Rare or better. A duplicate becomes a ${ECONOMY.medalXp} XP medal.`
    : `1 of ${generals} named ${ageName} generals. A duplicate becomes a ${ECONOMY.medalXp} XP medal. Epic or better within ${pityLeft} pack${pityLeft === 1 ? '' : 's'}.`;
  const daily = offer
    ? (() => {
        const ot = eraUnitType(offer.unit.id);
        const dailyBtn = button(
          offer.bought ? 'Bought today' : `Buy · ● ${offer.price}`,
          () => {
            const c = buyDaily(p, day);
            if (!c) return;
            app.save();
            app.show(shopScreen(app, null, age));
            openPack(app, [c], 'recruit');
          },
          'btn primary',
        );
        dailyBtn.disabled = offer.bought || p.coins < offer.price;
        return el(
          'div',
          { class: 'pack daily' },
          el('h3', {}, 'Daily offer'),
          html(
            `<p class="offer">${troopArt(offer.unit.id) ? `<img class="offer-art" src="${troopArt(offer.unit.id)}" alt="">` : unitIcon(ot.symbol, 'blue', 40)} <span><b>${offer.copies} × ${ot.name}</b><br><small>${RARITY_LABEL[offer.unit.rarity]} · no randomness</small></span></p>`,
          ),
          dailyBtn,
        );
      })()
    : el('span', {});
  const packs = el(
    'div',
    { class: 'packs' },
    pack('recruit', 'Recruit Pack', recruitText),
    pack(
      'veteran',
      'Veteran Pack',
      `${SHOP.veteranCards} ${ageName} troop cards, at least one Rare or better.`,
    ),
    pack('general', 'General Pack', generalText),
    daily,
  );
  const note = el(
    'p',
    { class: 'shop-note' },
    `${ageName} has ${troops} troop cards. Its Legendary troop also comes free once you hold ${Math.round(ECONOMY.legendaryRoad * 100)}% of its main-battle stars.`,
  );
  const reveal = revealed
    ? el(
        'section',
        { class: 'reveal-box' },
        el('h2', {}, 'You got'),
        el('div', { class: 'reveal-row' }, ...revealed.map(cardView)),
        button('Show in Army', () =>
          app.roster(revealed[0]!.kind === 'general' ? 'generals' : 'troops'),
        ),
      )
    : el('span', {});
  return shell(app, 'Shop', () => app.back(), tabs, reveal, packs, note);
}
