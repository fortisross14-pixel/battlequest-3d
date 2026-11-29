import { AGES, AGE_BY_ID } from '../../content/campaign/ages';
import { CAMPAIGN } from '../../content/campaign/battles';
import { BATTLE_HISTORY } from '../../content/campaign/history';
import { BATTLE_SIDES } from '../../content/campaign/sides';
import type { CampaignBattle } from '../../content/campaign/types';
import { ERA_UNITS, type EraUnitDef } from '../../content/eraUnits';
import { GENERALS, GENERAL_BY_ID, type GeneralEntry } from '../../content/generals';
import { ARCHETYPES } from '../../content/units';
import { ageProgress } from '../../meta/campaign';
import { icon } from '../../ui3d/icons3d';
import { ageArt, generalArt, troopArt } from '../art';
import { el } from '../hud';
import { stars } from '../icons';
import { button, RARITY_LABEL, shell, type AppApi } from './common';

/**
 * The Chronicle (Wave D): the history behind the game, unlocked as you play.
 * - Great battles: every battle you have fought, with what really happened.
 * - Great commanders: the generals you have recruited or faced.
 * - Armies of history: the troops you have collected.
 * - The ages: how war changed from one age to the next.
 * - Your campaign: your own records.
 * History (from docs/history) is kept apart from your alternate campaign.
 */
export type ChronicleTab = 'battles' | 'commanders' | 'armies' | 'ages' | 'campaign';

const TABS: [ChronicleTab, string][] = [
  ['battles', 'Great battles'],
  ['commanders', 'Great commanders'],
  ['armies', 'Armies of history'],
  ['ages', 'The ages'],
  ['campaign', 'Your campaign'],
];

/** How war changed in each age (from the age briefs, docs/history). */
const AGE_TEXT: Record<number, string> = {
  0: 'Bronze Age kingdoms fought with chariot archers and spear-armed foot. The chariot was the elite weapon: fast, costly and decisive on open plains, while massed infantry held ground and guarded camps.',
  1: 'Heavy infantry took the lead: Greek hoplites in close phalanx, then the Macedonian pike block with cavalry striking the flanks. Persia answered with archers, horse and huge armies drawn from a vast empire.',
  2: 'Rome’s legions, flexible and drilled, met Carthage’s cavalry and elephants, the Hellenistic phalanx and Parthia’s horse archers. Generalship mattered as never before: Cannae and Zama were won by manoeuvre.',
  3: 'After Rome’s fall in the West, warfare fragmented: shield walls, mailed horsemen, the Arab conquests, steppe horse archers and the first crusading knights. Armies were smaller and loyalty personal.',
  4: 'Armoured knights dominated until disciplined infantry and missiles answered them: Swiss and Scottish spears, English longbows, Genoese crossbows. Mongol armies showed what mobility and coordination could do.',
  5: 'Gunpowder changed the field: pike squares joined arquebusiers, field guns broke cavalry, and Spanish tercios set the standard. Beyond Europe, Ottoman janissaries, Mughal guns and Japanese volley fire did the same.',
};

function sheet(root: HTMLElement, content: (HTMLElement | '')[]): void {
  const back = el('div', { class: 'picker-backdrop uc-picker rs-sheet ch-sheet', role: 'dialog' });
  const close = el('button', { class: 'btn icon uc-close', type: 'button', 'aria-label': 'Close' });
  close.innerHTML = icon('close', 20);
  const box = el('div', { class: 'picker' }, close, ...content);
  const done = () => {
    back.classList.add('out');
    window.setTimeout(() => back.remove(), 180);
  };
  close.onclick = done;
  back.addEventListener('click', (e) => {
    if (e.target === back) done();
  });
  back.append(box);
  root.append(back);
  requestAnimationFrame(() => back.classList.add('in'));
}

const para = (label: string, text: string | undefined) => (text ? el('p', { class: 'ch-p' }, el('b', {}, `${label} `), text) : '');

/** The real history of one battle (only shown once you have fought it). */
export function historySection(b: CampaignBattle, revealOutcome: boolean): HTMLElement | null {
  const h = BATTLE_HISTORY[b.id];
  if (!h) return null;
  return el(
    'div',
    { class: 'ch-history' },
    para('Where:', h.place),
    para('What led to it:', h.background),
    para('Why it mattered:', h.stakes),
    revealOutcome ? para('What happened:', h.outcome) : el('p', { class: 'ch-p sealed' }, el('b', {}, 'What happened: '), 'sealed until you have fought it.'),
    revealOutcome ? para('After:', h.aftermath) : '',
    para('How sure we are:', h.certainty),
    el('p', { class: 'ch-src' }, `Sources: ${h.sources}`),
  );
}

function battleSheet(app: AppApi, root: HTMLElement, b: CampaignBattle): void {
  const rec = app.profile.battles[b.id];
  const sides = BATTLE_SIDES[b.id];
  sheet(root, [
    ageArt(b.age) ? el('div', { class: 'cer-band ch-band' }, el('img', { src: ageArt(b.age)!, alt: '' })) : '',
    el('small', { class: 'ch-kicker' }, `${b.year} · ${AGE_BY_ID[b.age]?.name ?? ''}`),
    el('h2', {}, b.name),
    sides ? el('p', { class: 'ch-vs' }, `${sides.you.nation}${sides.you.leader ? ` (${sides.you.leader})` : ''} against ${sides.foe.nation}${sides.foe.leader ? ` (${sides.foe.leader})` : ''}`) : '',
    historySection(b, true) ?? el('p', {}, b.briefing),
    el('div', { class: 'ch-yours' }, el('b', {}, 'Your campaign: '), rec?.wins ? `won ${rec.wins} time${rec.wins === 1 ? '' : 's'} · best ${stars(rec.stars)}` : `fought ${rec?.plays ?? 0} time${rec?.plays === 1 ? '' : 's'}, not yet won`),
  ]);
}

function generalSheet(root: HTMLElement, g: GeneralEntry, note: string): void {
  const art = generalArt(g.id);
  sheet(root, [
    el('div', { class: `rs-hero ${g.rarity}` }, art ? el('img', { src: art, alt: '' }) : el('span', {}), el('div', { class: 'rs-hero-text' }, el('small', {}, g.era), el('h2', {}, g.name), el('span', { class: 'rs-lv' }, g.lived), el('span', { class: 'rs-pow' }, note))),
    el('p', { class: 'ch-p' }, g.bio),
  ]);
}

function troopSheet(root: HTMLElement, d: EraUnitDef): void {
  const art = troopArt(d.id);
  sheet(root, [
    el('div', { class: `rs-hero ${d.rarity}` }, art ? el('img', { src: art, alt: '' }) : el('span', {}), el('div', { class: 'rs-hero-text' }, el('small', {}, `${AGE_BY_ID[d.age]?.name ?? ''} · ${ARCHETYPES[d.archetype].name}`), el('h2', {}, d.name), el('span', { class: `rarity-pill ${d.rarity}` }, RARITY_LABEL[d.rarity].toUpperCase()))),
    el('p', { class: 'ch-p' }, d.history),
    el('p', { class: 'rs-flavor' }, d.flavor),
  ]);
}

function tile(art: string | undefined, title: string, sub: string, open: boolean, go: () => void): HTMLElement {
  const t = el('button', { class: `ch-tile ${open ? '' : 'locked'}`, type: 'button', 'aria-label': open ? title : 'Not discovered yet' });
  t.append(
    el('div', { class: 'ch-art' }, open && art ? el('img', { src: art, alt: '', loading: 'lazy' }) : el('span', {}, '?')),
    el('b', {}, open ? title : 'Not discovered yet'),
    el('small', {}, open ? sub : 'Fight on to add it to the chronicle'),
  );
  if (open) t.onclick = go;
  else t.disabled = true;
  return t;
}

export function chronicleScreen(app: AppApi, tab: ChronicleTab = 'battles'): HTMLElement {
  const p = app.profile;
  const tabs = el('div', { class: 'tabs', role: 'tablist' }, ...TABS.map(([id, label]) => button(label, () => app.chronicle(id), `tab ${id === tab ? 'on' : ''}`)));
  const body = el('div', { class: 'ch-grid' });
  const intro = el('p', { class: 'ch-intro' });
  const screen = shell(app, 'Chronicle', () => app.back(), tabs, intro, body);
  screen.classList.add('chronicle-screen');

  const fought = (b: CampaignBattle) => (p.battles[b.id]?.plays ?? 0) > 0;
  if (tab === 'battles') {
    const open = CAMPAIGN.filter((b) => b.age <= p.unlockedAge);
    intro.textContent = `${open.filter(fought).length} of ${CAMPAIGN.length} battles in your chronicle. Each one you fight adds what really happened.`;
    for (const age of AGES.filter((a) => a.id <= p.unlockedAge)) {
      const list = open.filter((b) => b.age === age.id);
      if (!list.length) continue;
      body.append(el('h3', { class: 'ch-age' }, age.name, el('small', {}, ` ${age.years}`)));
      for (const b of list) {
        const sides = BATTLE_SIDES[b.id];
        body.append(tile(ageArt(b.age), b.name, `${b.year}${sides ? ` · ${sides.you.nation} v ${sides.foe.nation}` : ''}`, fought(b), () => battleSheet(app, screen, b)));
      }
    }
  } else if (tab === 'commanders') {
    // Recruited, or faced in a battle you have fought.
    const faced = new Map<string, string>();
    for (const b of CAMPAIGN) if (fought(b) && b.enemyGeneral) faced.set(b.enemyGeneral.id, b.name);
    const gens = GENERALS.filter((g) => p.generals[g.id] || faced.has(g.id) || (g.playable && g.age <= p.unlockedAge));
    intro.textContent = 'The commanders you have recruited or faced. Their lives, from the historical record.';
    for (const g of gens) {
      const known = !!p.generals[g.id] || faced.has(g.id);
      const note = p.generals[g.id] ? 'In your service' : faced.has(g.id) ? `Faced at ${faced.get(g.id)}` : '';
      body.append(tile(generalArt(g.id), g.name, `${g.era}`, known, () => generalSheet(screen, GENERAL_BY_ID[g.id]!, note)));
    }
  } else if (tab === 'armies') {
    const troops = ERA_UNITS.filter((u) => !u.enemyOnly && u.age <= p.unlockedAge);
    intro.textContent = 'The troops in your collection, and the real soldiers behind them.';
    for (const d of troops) body.append(tile(troopArt(d.id), d.name, `${AGE_BY_ID[d.age]?.name ?? ''} · ${ARCHETYPES[d.archetype].name}`, !!p.units[d.id], () => troopSheet(screen, d)));
  } else if (tab === 'ages') {
    intro.textContent = 'How war changed, age by age.';
    body.classList.add('ages');
    for (const a of AGES.filter((x) => AGE_TEXT[x.id])) {
      const open = a.id <= p.unlockedAge;
      const prog = ageProgress(p, a.id);
      body.append(
        el(
          'article',
          { class: `ch-agecard ${open ? '' : 'locked'}`, 'data-age': String(a.id) },
          ageArt(a.id) ? el('img', { src: ageArt(a.id)!, alt: '' }) : el('span', {}),
          el('div', {}, el('small', {}, a.years), el('h3', {}, a.name), el('p', {}, open ? AGE_TEXT[a.id]! : 'Reach this age to read its chapter.'), open ? el('small', { class: 'prog' }, `Your campaign: ${prog.won}/${prog.total} battles · ${prog.stars}/${prog.maxStars} ★`) : ''),
        ),
      );
    }
  } else {
    const recs = Object.entries(p.battles);
    const won = recs.filter(([, r]) => r.wins > 0).length;
    const plays = recs.reduce((t, [, r]) => t + r.plays, 0);
    const st = recs.reduce((t, [, r]) => t + r.stars, 0);
    const three = recs.filter(([, r]) => r.stars === 3).length;
    intro.textContent = 'Your alternate history: the battles as you fought them.';
    body.classList.add('ages');
    const stat = (v: string | number, l: string) => el('div', { class: 'cer-stat ch-stat' }, el('span', { class: 'v' }, el('b', {}, String(v))), el('small', {}, l));
    body.append(
      el('div', { class: 'cer-stats ch-stats' }, stat(won, 'Battles won'), stat(plays, 'Battles fought'), stat(st, 'Stars'), stat(three, 'Flawless (★★★)'), stat(Object.keys(p.units).length, 'Troop types'), stat(Object.keys(p.generals).length, 'Generals')),
    );
    for (const a of AGES.filter((x) => x.id <= p.unlockedAge)) {
      const prog = ageProgress(p, a.id);
      body.append(
        el('div', { class: 'ch-ageprog', 'data-age': String(a.id) }, el('b', {}, a.name), el('div', { class: 'bar' }, el('i', { style: `width:${Math.round((100 * prog.won) / Math.max(1, prog.total))}%` })), el('small', {}, `${prog.won}/${prog.total} · ${prog.stars}/${prog.maxStars} ★`)),
      );
    }
  }
  return screen;
}
