import { nextBattle, ageProgress } from '../../meta/campaign';
import { anyUpgradeAvailable } from '../../meta/profile';
import { AGE_BY_ID } from '../../content/campaign/ages';
import { BATTLE_SIDES } from '../../content/campaign/sides';
import { GENERAL_BY_ID } from '../../content/generals';
import packArt from '../../assets/packs/pack-recruit-320.webp';
import { icon, iconButton, type IconName } from '../../ui3d/icons3d';
import { ageArt, generalArt, presentationArt, troopArt } from '../art';
import { el } from '../hud';
import { generalByName } from './ucard';
import type { AppApi } from './common';

/**
 * The main menu (Wave C, "War Room"): a logo lockup, one big Continue panel with the next
 * battle, and the other places as smaller entries. Settings (with Reset) is a gear in the
 * corner, not an ordinary menu item.
 */
function entry(name: string, line: string, ico: IconName, art: string | undefined, go: () => void): HTMLElement {
  const t = el('button', { class: 'mm-entry', type: 'button' });
  if (art) t.append(el('img', { class: 'art', src: art, alt: '' }));
  const i = el('span', { class: 'ico' });
  i.innerHTML = icon(ico, 22);
  t.append(i, el('span', { class: 'txt' }, el('b', {}, name), el('small', {}, line)));
  t.onclick = go;
  return t;
}

export function menuScreen(app: AppApi): HTMLElement {
  const p = app.profile;
  const next = nextBattle(p);
  const totalStars = Object.values(p.battles).reduce((s, b) => s + b.stars, 0);

  // Continue: the next battle, its age and how far through the age you are.
  let cont: HTMLElement;
  if (next) {
    const age = AGE_BY_ID[next.age];
    const prog = ageProgress(p, next.age);
    const sides = BATTLE_SIDES[next.id];
    const foe = next.enemyGeneral && GENERAL_BY_ID[next.enemyGeneral.id];
    const you = generalByName(sides?.you.leader);
    // The age's illustration; the commanders' portraits if it has none.
    const aa = ageArt(next.age);
    const arts = aa ? [aa] : ([you && generalArt(you.id), troopArt(next.testArmy.units[0]?.type ?? ''), foe && generalArt(foe.id)].filter(Boolean) as string[]);
    const go = el('button', { class: 'btn primary big mm-go', type: 'button' }, 'Continue ›');
    go.onclick = () => app.briefing(next);
    cont = el(
      'section',
      { class: 'mm-continue', 'data-age': String(next.age) },
      el('div', { class: 'mm-continue-art', 'aria-hidden': 'true' }, ...arts.map((src) => el('img', { src, alt: '' }))),
      el(
        'div',
        { class: 'mm-continue-text' },
        el('small', { class: 'kicker' }, 'Continue the campaign'),
        el('h2', {}, next.name),
        el('p', { class: 'when' }, `${next.year} · ${age?.name ?? ''}`),
        sides ? el('p', { class: 'vs' }, `${sides.you.nation} against ${sides.foe.nation}`) : '',
        el(
          'div',
          { class: 'mm-prog', 'aria-label': `${prog.won} of ${prog.total} battles won in ${age?.name}` },
          el('div', { class: 'bar' }, el('i', { style: `width:${Math.round((100 * prog.won) / Math.max(1, prog.total))}%` })),
          el('span', {}, `${prog.won}/${prog.total} battles · ${prog.stars}/${prog.maxStars} ★`),
        ),
        go,
      ),
    );
    cont.addEventListener('click', (e) => {
      if (e.target === cont || (e.target as HTMLElement).closest('.mm-continue-art')) app.briefing(next);
    });
  } else {
    cont = el('section', { class: 'mm-continue done' }, el('div', { class: 'mm-continue-text' }, el('small', { class: 'kicker' }, 'The chronicle is complete'), el('h2', {}, 'Every battle won'), el('p', { class: 'when' }, 'Replay battles for more stars, or try new armies.')));
  }

  const army = entry('Army', `${Object.keys(p.units).length} troops · ${Object.keys(p.generals).length} generals`, 'swords', troopArt('spartanHoplites'), () => app.roster('troops'));
  if (anyUpgradeAvailable(p)) army.append(el('span', { class: 'badge', 'aria-label': 'upgrade available' }, 'Upgrade'));
  const entries = el(
    'nav',
    { class: 'mm-entries', 'aria-label': 'Menu' },
    entry('Campaign', `The ages · ${totalStars} ★`, 'map', generalArt('alexander'), () => app.campaign()),
    army,
    entry('Armory', `Packs · ● ${p.coins}`, 'shop', packArt, () => app.shop()),
    entry('Chronicle', 'Battles, commanders, armies', 'book', ageArt(1), () => app.chronicle()),
    entry('Quick battle', 'A skirmish by the river', 'charge', troopArt('companionCavalry'), () => app.sandbox()),
  );

  const corner = el('div', { class: 'mm-corner' });
  const settings = iconButton('gear', 'Settings', 'btn icon mm-icon');
  settings.onclick = () => app.settings();
  corner.append(el('span', { class: 'mm-wallet' }, `★ ${totalStars}`), el('span', { class: 'mm-wallet' }, `● ${p.coins}`), settings);

  const logoArt = presentationArt('logo');
  const logo = el(
    'header',
    { class: 'mm-logo' },
    logoArt
      ? el('img', { class: 'mm-logo-img', src: logoArt, alt: 'BattleQuest 3D' })
      : el('h1', {}, 'BattleQuest', el('span', { class: 'three-d' }, '3D')),
    el('p', {}, el('i', {}), 'Through the Ages', el('i', {})),
  );
  const bg = el('div', { class: 'mm-bg', 'aria-hidden': 'true' });
  const hero = presentationArt('menu-hero');
  if (hero) {
    bg.classList.add('hero');
    bg.append(el('img', { src: hero, alt: '' }));
  } else
    for (const id of ['ramessesII', 'leonidas', 'alexander', 'caesar', 'saladin', 'odaNobunaga']) {
      const u = generalArt(id);
      if (u) bg.append(el('img', { src: u, alt: '' }));
    }
  return el('div', { class: 'screen mm' }, bg, corner, el('div', { class: 'mm-main' }, logo, cont, entries));
}
