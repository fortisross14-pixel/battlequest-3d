import { nextBattle } from '../../meta/campaign';
import { anyUpgradeAvailable } from '../../meta/profile';
import { AGES } from '../../content/campaign/ages';
import packArt from '../../assets/packs/pack-recruit-320.webp';
import { generalArt, portraitSet, troopArt } from '../art';

const PACK_ART = packArt;

/** A big menu tile: art, a name and one line. */
function tile(name: string, line: string, art: string | undefined, go: () => void): HTMLElement {
  const t = el('button', { class: 'menu-tile', type: 'button' });
  if (art) t.append(el('img', { src: art, alt: '' }));
  t.append(el('span', { class: 'tile-text' }, el('b', {}, name), el('small', {}, line)));
  t.onclick = go;
  return t;
}
import { el } from '../hud';
import { button, coins, type AppApi } from './common';

export function menuScreen(app: AppApi): HTMLElement {
  const p = app.profile;
  const next = nextBattle(p);
  const totalStars = Object.values(p.battles).reduce((s, b) => s + b.stars, 0);
  const playable = AGES.filter((a) => a.status === 'playable').length;
  const armyTile = tile(
    'Army',
    `${Object.keys(p.units).length} troops · ${Object.keys(p.generals).length} generals`,
    troopArt('spartanHoplites'),
    () => app.roster('troops'),
  );
  if (anyUpgradeAvailable(p)) {
    armyTile.append(el('span', { class: 'badge', 'aria-label': 'upgrade available' }, 'Upgrade'));
  }
  const main = el(
    'div',
    { class: 'menu' },
    el('h1', { class: 'logo' }, 'BattleQuest', el('span', { class: 'three-d' }, '3D')),
    el('p', { class: 'tagline' }, 'Through the Ages'),
    next
      ? button(
          `Continue: ${next.name} (${next.year}) ›`,
          () => app.briefing(next),
          'btn primary big',
        )
      : el('p', {}, 'Every battle won — replay them for more stars.'),
    el(
      'div',
      { class: 'menu-grid tiles' },
      tile('Campaign', `${playable} ages · ${totalStars} ★`, generalArt('alexander'), () => app.campaign()),
      armyTile,
      tile('Shop', `● ${p.coins} coins`, PACK_ART, () => app.shop()),
      tile('Quick battle', 'A skirmish by the river', troopArt('companionCavalry'), () => app.sandbox()),
    ),
    el(
      'div',
      { class: 'menu-links' },
      button('The story', () => app.story(), 'btn link'),
    ),
    el(
      'p',
      { class: 'menu-stats' },
      coins(p),
      ` · ${totalStars} ★ · ${Object.keys(p.units).length} troop types · ${Object.keys(p.generals).length} generals`,
    ),
    button(
      'Reset progress',
      () => {
        if (window.confirm('Delete all progress and start again?')) app.reset();
      },
      'btn small',
    ),
  );
  const hero = el('div', { class: 'menu-hero', 'aria-hidden': 'true' });
  for (const url of portraitSet(['ramessesII', 'leonidas', 'alexander', 'hannibal', 'caesar']))
    hero.append(el('img', { src: url, alt: '' }));
  return el('div', { class: 'screen menu-screen' }, hero, main);
}
