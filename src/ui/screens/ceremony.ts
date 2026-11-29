import { AGE_BY_ID } from '../../content/campaign/ages';
import { ladder } from '../../content/eraUnits';
import { GENERALS, generalPackAge } from '../../content/generals';
import { ageProgress, type AgeGrant } from '../../meta/campaign';
import { sound } from '../../ui3d/sound';
import { ageArt, presentationArt } from '../art';
import { el } from '../hud';
import { button, type AppApi } from './common';
import { generalCard, unitCard } from './ucard';

/**
 * The age ceremony (Wave D): when a win completes an age, two skippable scenes play.
 * 1. "Age complete": the chronicle on the traveller's desk, the age's victories, stars,
 *    troops and generals collected.
 * 2. "A new age opens": the archway at dawn, the new age's name and years, and what it
 *    grants (its Common troops, generals and coins), which were already given by the result.
 */
const reduced = () => document.documentElement.classList.contains('reduce-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches;

function countUp(e: HTMLElement, to: number, suffix = '', ms = 900): void {
  if (reduced()) {
    e.textContent = `${to}${suffix}`;
    return;
  }
  const t0 = performance.now();
  const tick = (now: number) => {
    const k = Math.min(1, (now - t0) / ms);
    e.textContent = `${Math.round(to * (1 - (1 - k) ** 3))}${suffix}`;
    if (k < 1 && e.isConnected) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export function ageCeremony(app: AppApi, grant: AgeGrant): HTMLElement {
  const p = app.profile;
  const doneAge = grant.age - 1;
  const done = AGE_BY_ID[doneAge];
  const next = AGE_BY_ID[grant.age];
  const host = el('div', { class: 'screen aftermath ceremony', 'data-age': String(doneAge) });
  const enter = () => app.ageMap(grant.age, { battles: [], ages: [grant.age] });
  const skip = button('Skip', enter, 'btn am-skip');

  const sceneDone = (): HTMLElement => {
    const prog = ageProgress(p, doneAge);
    const troops = ladder(doneAge);
    const ownedTroops = troops.filter((u) => p.units[u.id]).length;
    const gens = GENERALS.filter((g) => g.playable && generalPackAge(g) === doneAge);
    const ownedGens = gens.filter((g) => p.generals[g.id]).length;
    const stat = (label: string, value: number, of: number) => {
      const b = el('b', {}, '0');
      window.setTimeout(() => countUp(b, value), reduced() ? 0 : 900);
      return el('div', { class: 'cer-stat' }, el('span', { class: 'v' }, b, el('small', {}, ` / ${of}`)), el('small', {}, label));
    };
    const art = presentationArt('age-complete') ?? ageArt(doneAge);
    const page = el(
      'div',
      { class: 'am cer cer-done' },
      el('div', { class: 'am-bg art', style: art ? `background-image:url(${art})` : '' }),
      el(
        'div',
        { class: 'cer-card' },
        el('small', { class: 'kicker' }, 'The chronicle grows'),
        el('h1', {}, done?.name ?? 'An age'),
        el('p', { class: 'cer-sub' }, `${done?.years ?? ''} · complete`),
        el(
          'div',
          { class: 'cer-stats' },
          stat('Battles won', prog.won, prog.total),
          stat('Stars', prog.stars, prog.maxStars),
          stat('Troops collected', ownedTroops, troops.length),
          stat('Generals', ownedGens, gens.length),
        ),
        el('div', { class: 'am-actions' }, button('The next chapter ›', () => swap(sceneNext()), 'btn primary big')),
      ),
    );
    requestAnimationFrame(() => page.classList.add('in'));
    window.setTimeout(() => page.querySelector('.am-actions')?.classList.add('on'), reduced() ? 0 : 1600);
    sound.fanfare();
    return page;
  };

  const sceneNext = (): HTMLElement => {
    host.dataset.age = String(grant.age);
    const art = presentationArt('new-age') ?? ageArt(grant.age);
    const cards = [
      ...grant.units.map((id) => unitCard(id, 1, { details: false, note: 'Joins your army' })),
      ...grant.generals.map((id) => generalCard(id, 1, { details: false, note: 'Joins you' })),
    ];
    cards.forEach((c, k) => {
      c.classList.add('cer-gift');
      c.style.setProperty('--i', String(k));
    });
    const page = el(
      'div',
      { class: 'am cer cer-next' },
      el('div', { class: 'am-bg art', style: art ? `background-image:url(${art})` : '' }),
      el(
        'div',
        { class: 'cer-card' },
        el('small', { class: 'kicker' }, 'A new age opens'),
        ...(ageArt(grant.age) ? [el('div', { class: 'cer-band' }, el('img', { src: ageArt(grant.age)!, alt: '' }))] : []),
        el('h1', {}, next?.name ?? `Age ${grant.age}`),
        el('p', { class: 'cer-sub' }, `${next?.years ?? ''}${grant.coins ? ` · +${grant.coins} ● for your first packs` : ''}`),
        cards.length ? el('div', { class: 'uc-row cer-gifts' }, ...cards) : '',
        el('div', { class: 'am-actions' }, button(`Enter ${next?.name ?? 'the new age'} ›`, enter, 'btn primary big')),
      ),
    );
    requestAnimationFrame(() => page.classList.add('in'));
    window.setTimeout(() => page.querySelector('.am-actions')?.classList.add('on'), reduced() ? 0 : 1400);
    sound.horn();
    skip.remove();
    return page;
  };

  const swap = (page: HTMLElement) => {
    sound.whoosh();
    const old = host.querySelector('.am');
    if (old) {
      old.classList.add('leaving');
      window.setTimeout(() => old.remove(), 450);
    }
    host.append(page);
  };
  sound.unlock();
  host.append(sceneDone(), skip);
  return host;
}
