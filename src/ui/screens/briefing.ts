import { BATTLE_CONDITIONS } from '../../content/campaign/conditions';
import { BATTLE_SIDES, type Belligerent } from '../../content/campaign/sides';
import { conditionsEffect, conditionsText, type Conditions } from '../../rt/conditions';
import { AGES } from '../../content/campaign/battles';
import type { ArmyChoice, BuilderStep, CampaignBattle } from '../../content/campaign/types';
import { ERA_UNIT_BY_ID } from '../../content/eraUnits';
import { GENERAL_BY_ID } from '../../content/generals';
import {
  armyPower,
  armyProblems,
  generalPower,
  limitText,
  problemText,
  setSlot,
  startingArmy,
} from '../../meta/army';
import { RARITY_RANK } from '../../meta/cards';
import { rankForXp } from '../../meta/profile';
import { el } from '../hud';
import { RT_TUNING } from '../../content/campaign/rtBalance';
import { ageArt, generalArt, troopArt } from '../art';
import { turnsToClock } from '../clockText';
import { button, shell, type AppApi } from './common';
import { emptyCard, generalByName, generalCard, unitCard } from './ucard';
import { historySection } from './chronicle';
import { applyPreset, deletePreset, MAX_PRESETS, savePreset } from '../../meta/presets';
import { icon } from '../../ui3d/icons3d';
import { ARCHETYPES } from '../../content/units';

/** Roles in the army at a glance, and one tip from the enemy's make-up (skippable). */
function compositionTray(army: ArmyChoice, b: CampaignBattle): HTMLElement {
  const role = (type: string) => ERA_UNIT_BY_ID[type]?.archetype;
  const counts = new Map<string, number>();
  for (const u of army.units) {
    const r = role(u.type);
    if (r) counts.set(r, (counts.get(r) ?? 0) + 1);
  }
  const mine = [...counts]
    .map(([r, n]) => `${n} ${ARCHETYPES[r as keyof typeof ARCHETYPES].name.toLowerCase()}`)
    .join(' · ');
  const enemy = b.enemy.map((e) => role(e.type) ?? '');
  const has = (rs: string[], list: (string | undefined)[]) => list.some((r) => r && rs.includes(r));
  const horse = ['lightCavalry', 'heavyCavalry', 'chariots', 'warElephants'];
  const antiHorse = ['spearmen', 'pikemen'];
  const shooters = ['archers', 'crossbowmen', 'skirmishers', 'arquebusiers', 'lineInfantry'];
  const myRoles = army.units.map((u) => role(u.type));
  let tip = '';
  if (enemy.filter((r) => horse.includes(r)).length >= 2 && !has(antiHorse, myRoles))
    tip = 'They bring a lot of horse: spears or pikes facing them stop a charge.';
  else if (enemy.filter((r) => antiHorse.includes(r)).length >= 2 && !has(shooters, myRoles))
    tip =
      'Their spear and pike blocks are slow: archers or guns wear them down; horse should hit their flanks.';
  else if (enemy.filter((r) => shooters.includes(r)).length >= 2 && !has(horse, myRoles))
    tip = 'Many shooters: fast horse can catch them before they do much harm.';
  const tray = el(
    'div',
    { class: 'ba-tray' },
    el('span', { class: 'mine' }, mine || 'No troops yet'),
  );
  if (tip && !tipsHidden()) {
    const hide = el(
      'button',
      { class: 'ba-tip-hide', type: 'button', 'aria-label': 'Hide tips' },
      'Hide tips',
    );
    hide.onclick = () => {
      try {
        localStorage.setItem('battlequest3d.noTips', '1');
      } catch {
        /* storage may be blocked */
      }
      tray.querySelector('.tip')?.remove();
    };
    tray.append(el('span', { class: 'tip' }, el('b', {}, 'Tip: '), tip, hide));
  }
  return tray;
}

function tipsHidden(): boolean {
  try {
    return localStorage.getItem('battlequest3d.noTips') === '1';
  } catch {
    return false;
  }
}

/**
 * The briefing (BattleQuest 3D, owner 2026-11-28) in two steps:
 * 1. Battle background: who fought, the stars you hold and how to earn each, and a few lines
 *    of story that fade in.
 * 2. Choose your army: the enemy's army facing yours, slots and general, Deploy.
 */

const WEATHER_ICON: Record<Conditions['weather'], string> = {
  clear: '☀',
  overcast: '☁',
  rain: '☔',
  fog: '≋',
};
const TIME_ICON: Record<Conditions['time'], string> = {
  dawn: '🌅',
  morning: '🌤',
  noon: '☀',
  afternoon: '🌤',
  dusk: '🌇',
};

/** Short goals for the three stars. */
export function starGoals(b: CampaignBattle): [string, string, string] {
  const win = b.holdOut ? `Hold out ${turnsToClock(b.turnLimit)}` : 'Win the battle';
  const c = b.bonus;
  const third =
    c.kind === 'winByTurn'
      ? `…and win within ${turnsToClock(c.turn)}`
      : c.kind === 'generalAlive'
        ? '…and keep your general alive'
        : c.kind === 'noUnitLost'
          ? '…and lose no unit'
          : '…and bring down their general';
  return [win, 'Lose under 30% of your army', third];
}

function starRow(b: CampaignBattle, earned: number): HTMLElement {
  const goals = starGoals(b);
  return el(
    'div',
    { class: 'bf-stars', 'aria-label': `${earned} of 3 stars earned` },
    ...goals.map((g, i) =>
      el(
        'div',
        { class: `bf-star ${i < earned ? 'got' : ''}`, style: `--i:${i}` },
        el('span', { class: 'bf-star-ico', 'aria-hidden': 'true' }, '★'),
        el('small', {}, g),
      ),
    ),
  );
}

function sideBlock(
  who: 'you' | 'foe',
  s: Belligerent | undefined,
  fallbackLeader?: string,
): HTMLElement {
  const leader = s?.leader ?? fallbackLeader;
  const g = generalByName(leader);
  const art = g ? generalArt(g.id) : undefined;
  return el(
    'div',
    { class: `bf-side ${who}` },
    el(
      'div',
      { class: 'bf-portrait' },
      art
        ? el('img', { src: art, alt: '' })
        : el('span', { class: 'bf-crest' }, who === 'you' ? '⚑' : '⚔'),
    ),
    el(
      'div',
      { class: 'bf-side-text' },
      el('small', {}, who === 'you' ? 'You command' : 'Against'),
      el('b', {}, s?.nation ?? (who === 'you' ? 'Your army' : 'The enemy')),
      leader ? el('span', {}, leader) : '',
    ),
  );
}

function conditionsChip(c: Conditions | undefined): HTMLElement | '' {
  if (!c) return '';
  const effect = conditionsEffect(c);
  return el(
    'span',
    { class: 'bf-cond', title: effect ?? '' },
    `${c.weather === 'clear' ? TIME_ICON[c.time] : WEATHER_ICON[c.weather]} ${conditionsText(c).split(' · ').slice(0, 2).join(' · ')}`,
  );
}

/** Step 1: Battle background. */
function backgroundStep(app: AppApi, b: CampaignBattle, next: () => void): HTMLElement {
  const p = app.profile;
  const sides = BATTLE_SIDES[b.id];
  const earned = p.battles[b.id]?.stars ?? 0;
  const foeGen = b.enemyGeneral && GENERAL_BY_ID[b.enemyGeneral.id];
  const youGen = generalByName(sides?.you.leader);
  // The banner: your commander's side on the left, theirs on the right.
  const leftArt = (youGen && generalArt(youGen.id)) ?? troopArt(b.testArmy.units[0]?.type ?? '');
  const rightArt = (foeGen && generalArt(foeGen.id)) ?? troopArt(b.enemy[0]?.type ?? '');
  const hook = sides?.hook ?? [b.briefing];
  const banner = el(
    'div',
    { class: 'bf-banner' },
    el(
      'div',
      { class: 'bf-banner-art', 'aria-hidden': 'true' },
      leftArt ? el('img', { class: 'l', src: leftArt, alt: '' }) : '',
      rightArt ? el('img', { class: 'r', src: rightArt, alt: '' }) : '',
    ),
    el(
      'div',
      { class: 'bf-title' },
      el('small', {}, `${b.year} · ${AGES.find((a) => a.id === b.age)?.name ?? ''}`),
      el('h2', {}, b.name),
      conditionsChip(BATTLE_CONDITIONS[b.id]),
    ),
  );
  const versus = el(
    'div',
    { class: 'bf-versus' },
    sideBlock('you', sides?.you),
    el('span', { class: 'bf-vs', 'aria-hidden': 'true' }, 'VS'),
    sideBlock('foe', sides?.foe, foeGen ? foeGen.name : undefined),
  );
  const story = el(
    'div',
    { class: 'bf-story' },
    ...hook.map((l, i) => el('p', { style: `--i:${i}` }, l)),
    el(
      'p',
      { class: 'bf-task', style: `--i:${hook.length}` },
      el('b', {}, 'Your task: '),
      b.problem,
    ),
  );
  // History (Wave D): optional, folded; what happened stays sealed until you have fought it.
  const hist = historySection(b, (p.battles[b.id]?.plays ?? 0) > 0);
  const histBox = hist
    ? el(
        'details',
        { class: 'bf-history' },
        el('summary', {}, 'The history behind this battle'),
        hist,
      )
    : '';
  const go = button('Choose your army ›', next, 'btn primary big bf-next');
  return el(
    'section',
    { class: 'bf bf-background' },
    banner,
    el('div', { class: 'bf-row' }, versus, starRow(b, earned)),
    story,
    histBox,
    el('div', { class: 'bf-actions' }, go),
  );
}

/** Full-screen chooser for one slot: every card the same size; tap one to place it. */
function slotPicker(
  app: AppApi,
  b: CampaignBattle,
  army: ArmyChoice,
  index: number,
  done: () => void,
): HTMLElement {
  const p = app.profile;
  const close = () => {
    sheet.classList.add('out');
    window.setTimeout(() => sheet.remove(), 180);
    done();
  };
  const current = army.units[index];
  const owned = Object.entries(p.units)
    .filter(([id]) => ERA_UNIT_BY_ID[id])
    // This battle's age first, then newer ages, then by rarity (power tiers, GAME_DESIGN 5.1).
    .sort(([a], [c]) => {
      const da = ERA_UNIT_BY_ID[a]!;
      const dc = ERA_UNIT_BY_ID[c]!;
      return (
        Number(dc.age === b.age) - Number(da.age === b.age) ||
        dc.age - da.age ||
        RARITY_RANK[dc.rarity] - RARITY_RANK[da.rarity] ||
        da.name.localeCompare(dc.name)
      );
    });
  const ages = [...new Set(owned.map(([id]) => ERA_UNIT_BY_ID[id]!.age))];
  let ageFilter: number | null = null;
  const grid = el('div', { class: 'uc-grid' });
  const fill = () => {
    grid.replaceChildren(
      ...owned
        .filter(([id]) => ageFilter === null || ERA_UNIT_BY_ID[id]!.age === ageFilter)
        .map(([id, o], i) => {
          const inArmy = army.units.filter((u) => u.type === id).length;
          const blocked = limitText(army, id, index < army.units.length ? index : undefined);
          const card = unitCard(id, o.level, {
            on: current?.type === id,
            note: inArmy ? `${inArmy} in your army` : undefined,
            warn: blocked ?? undefined,
            onPick: () => {
              setSlot(p, b, army, index, id);
              close();
            },
          });
          card.style.setProperty('--i', String(Math.min(i, 14)));
          return card;
        }),
    );
  };
  const chips = el('div', { class: 'uc-filters', role: 'tablist' });
  const chip = (label: string, age: number | null) => {
    const c = button(
      label,
      () => {
        ageFilter = age;
        chips.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === c));
        fill();
      },
      `chip-btn ${age === ageFilter ? 'on' : ''}`,
    );
    return c;
  };
  if (ages.length > 1) {
    chips.append(
      chip('All', null),
      ...ages.map((a) => chip(AGES.find((x) => x.id === a)?.name ?? `Age ${a}`, a)),
    );
  }
  fill();
  const sheet = el(
    'div',
    {
      class: 'picker-backdrop uc-picker',
      role: 'dialog',
      'aria-label': `Choose a troop for slot ${index + 1}`,
    },
    el(
      'div',
      { class: 'picker' },
      el(
        'div',
        { class: 'uc-picker-head' },
        el('h2', {}, `Slot ${index + 1}`),
        el('span', { class: 'hint' }, 'Tap a troop to place it · hold for details'),
        button('✕', close, 'btn icon uc-close'),
      ),
      chips,
      grid,
      current
        ? el(
            'div',
            { class: 'row' },
            button(
              'Empty this slot',
              () => {
                setSlot(p, b, army, index, null);
                close();
              },
              'btn',
            ),
          )
        : '',
    ),
  );
  sheet.addEventListener('click', (e) => {
    if (e.target === sheet) close();
  });
  requestAnimationFrame(() => sheet.classList.add('in'));
  return sheet;
}

/** Step 2: Choose your army, facing the enemy's. */
function armyStep(app: AppApi, b: CampaignBattle, root: HTMLElement): HTMLElement {
  const p = app.profile;
  const fixed = !!b.fixedArmy;
  const power = RT_TUNING[b.id]?.enemyPower ?? 1;
  const foeG = b.enemyGeneral && GENERAL_BY_ID[b.enemyGeneral.id];
  const enemyPower =
    // The same rounding as the cards, so the cards add up to the total.
    b.enemy.reduce(
      (sum, e) => sum + Math.round(armyPower([{ type: e.type, level: e.level }]) * power),
      0,
    ) + (foeG ? generalPower(foeG.rarity, b.enemyGeneral!.rank) : 0);
  // Guided builder steps (GAME_DESIGN 7.4) until the battle is first won: the army starts
  // empty so the player fills the slots and picks the general themselves.
  const guided = b.builderSteps && !p.battles[b.id]?.wins ? b.builderSteps : [];
  const army: ArmyChoice = guided.length ? { units: [] } : startingArmy(p, b);
  let pickedGeneral = false;
  const stepDone = (st: BuilderStep) =>
    st.until === 'slots' ? army.units.length === b.maxUnits : pickedGeneral && !!army.general;

  const foeGen = b.enemyGeneral && GENERAL_BY_ID[b.enemyGeneral.id];
  const enemyCol = el(
    'section',
    { class: 'ba-col foe' },
    el(
      'div',
      { class: 'ba-col-head' },
      el('h3', {}, 'Enemy army'),
      power > 1 ? el('span', { class: 'ba-vets' }, `Veterans ×${power}`) : '',
      el('span', { class: 'ba-power red' }, `⚔ ${enemyPower}`),
    ),
    power > 1
      ? el(
          'p',
          { class: 'ba-vets-note' },
          `Hardened troops: each fights ${power}× harder than a fresh unit of its kind.`,
        )
      : '',
    el(
      'div',
      { class: 'uc-row' },
      ...(foeGen
        ? [generalCard(foeGen.id, b.enemyGeneral!.rank, { side: 'red', small: true })]
        : []),
      ...b.enemy.map((e) =>
        unitCard(e.type, e.level ?? 1, { side: 'red', small: true, powerScale: power }),
      ),
    ),
  );
  const youCol = el('section', { class: 'ba-col you' });
  const meter = el('div', { class: 'ba-meter' });
  const deployBtn = button(
    'Deploy ›',
    () => {
      if (armyProblems(p, b, army).length) return;
      if (!fixed) {
        p.lastArmy[b.id] = structuredClone(army);
        app.save();
      }
      app.deploy(b, army);
    },
    'btn primary big ba-deploy',
  );

  const render = () => {
    const current = guided.find((st) => !stepDone(st));
    const genPower = army.general
      ? generalPower(GENERAL_BY_ID[army.general.id]!.rarity, army.general.rank)
      : 0;
    const mine = armyPower(army.units) + genPower;
    const problems = armyProblems(p, b, army);
    const share = mine / Math.max(1, mine + enemyPower);
    meter.replaceChildren(
      el('span', { class: 'blue' }, `${mine}`),
      el('div', { class: 'bar' }, el('i', { style: `--h:${(share * 100).toFixed(1)}%` })),
      el('span', { class: 'red' }, `${enemyPower}`),
    );
    meter.title = 'Power: a rough guide, not a limit';

    const slots = el('div', { class: 'uc-row slots-row' });
    for (let i = 0; i < b.maxUnits; i++) {
      const u = army.units[i];
      const open = () =>
        root.append(slotPicker(app, b, army, Math.min(i, army.units.length), render));
      const card = u
        ? unitCard(u.type, u.level ?? 1, { small: true, onPick: fixed ? undefined : open })
        : emptyCard('Choose', fixed ? undefined : open, true);
      if (current?.until === 'slots' && !u) card.classList.add('tutorial-target');
      slots.append(card);
    }

    let generals: HTMLElement[];
    if (fixed) {
      generals = [generalCard(army.general!.id, army.general!.rank, { small: true, on: true })];
    } else {
      generals = Object.keys(p.generals)
        .filter((id) => GENERAL_BY_ID[id])
        .map((id) => {
          const owned = p.generals[id]!;
          const rank = rankForXp(owned.xp);
          const card = generalCard(id, rank, {
            small: true,
            on: army.general?.id === id,
            warn: owned.resting ? 'Resting' : undefined,
            onPick: () => {
              army.general = army.general?.id === id ? undefined : { id, rank };
              pickedGeneral = true;
              render();
            },
          });
          if (current?.until === 'general' && !owned.resting) card.classList.add('tutorial-target');
          return card;
        });
    }

    deployBtn.disabled = problems.length > 0 || !!current;
    youCol.replaceChildren(
      el(
        'div',
        { class: 'ba-col-head' },
        el('h3', {}, 'Your army'),
        el('span', { class: 'ba-count' }, `${army.units.length} / ${b.maxUnits}`),
      ),
      guided.length
        ? el(
            'ol',
            { class: 'builder-tips', role: 'note', 'aria-label': 'Tutorial' },
            ...guided.map((st) =>
              el(
                'li',
                { class: stepDone(st) ? 'done' : st === current ? 'now' : '' },
                stepDone(st) ? '✓ ' : '',
                st.text,
              ),
            ),
          )
        : '',
      slots,
      el('h4', {}, 'General', el('small', {}, fixed ? ' · historical army' : ' · tap to choose')),
      el('div', { class: 'uc-row gens-row' }, ...generals),
      problems.length ? el('p', { class: 'warn' }, problems.map(problemText).join(' ')) : '',
      fixed ? '' : compositionTray(army, b),
      fixed ? '' : presetsRow(),
    );
  };
  // Saved armies: load one (only what is legal here), or save this one.
  const presetsRow = (): HTMLElement => {
    const row = el('div', { class: 'ba-presets' }, el('h4', {}, 'Saved armies'));
    for (const pr of p.presets) {
      const chip = button(
        pr.name,
        () => {
          const r = applyPreset(p, b, pr);
          army.units = r.army.units;
          army.general = r.army.general;
          pickedGeneral = true;
          render();
          if (r.dropped.length)
            youCol.append(el('p', { class: 'warn' }, `Left out: ${r.dropped.join('; ')}.`));
        },
        'chip-btn',
      );
      const del = el('button', {
        class: 'ba-preset-del',
        type: 'button',
        'aria-label': `Delete ${pr.name}`,
      });
      del.innerHTML = icon('trash', 14);
      del.onclick = () => {
        deletePreset(p, pr.name);
        app.save();
        render();
      };
      row.append(el('span', { class: 'ba-preset' }, chip, del));
    }
    if (army.units.length) {
      const save = button(
        'Save this army',
        () => {
          const name = window.prompt('Name this army', `Army ${p.presets.length + 1}`)?.trim();
          if (!name) return;
          if (!savePreset(p, name.slice(0, 24), army)) {
            youCol.append(
              el(
                'p',
                { class: 'warn' },
                `You can keep ${MAX_PRESETS} saved armies: delete one first.`,
              ),
            );
            return;
          }
          app.save();
          render();
        },
        'btn small',
      );
      save.prepend(el('span', { class: 'i' }));
      (save.firstElementChild as HTMLElement).innerHTML = icon('save', 14);
      row.append(save);
    }
    return row;
  };
  render();
  return el(
    'section',
    { class: 'bf bf-army' },
    el(
      'div',
      { class: 'ba-face' },
      youCol,
      el('div', { class: 'ba-mid' }, el('span', { class: 'bf-vs' }, 'VS'), meter),
      enemyCol,
    ),
    el('div', { class: 'bf-actions' }, deployBtn),
  );
}

export function briefingScreen(app: AppApi, b: CampaignBattle, step: 1 | 2 = 1): HTMLElement {
  const tabs = el('div', { class: 'bf-tabs', role: 'tablist' });
  const body = el('div', { class: 'bf-body' });
  const screen = shell(app, b.name, () => app.back(), tabs, body);
  screen.classList.add('briefing-screen');
  screen.dataset.age = String(b.age);
  if (ageArt(b.age)) screen.style.setProperty('--age-art', `url(${ageArt(b.age)})`);
  const tab = (n: 1 | 2, label: string) => {
    const t = button('', () => show(n), 'bf-tab');
    t.append(el('span', { class: 'n' }, String(n)), el('span', {}, label));
    t.setAttribute('role', 'tab');
    return t;
  };
  const t1 = tab(1, 'Battle background');
  const t2 = tab(2, 'Choose your army');
  tabs.append(t1, el('span', { class: 'bf-tab-line' }), t2);
  const show = (n: 1 | 2) => {
    t1.classList.toggle('on', n === 1);
    t2.classList.toggle('on', n === 2);
    t1.setAttribute('aria-selected', String(n === 1));
    t2.setAttribute('aria-selected', String(n === 2));
    const page = n === 1 ? backgroundStep(app, b, () => show(2)) : armyStep(app, b, screen);
    page.classList.add('bf-enter');
    body.replaceChildren(page);
    body.scrollTop = 0;
  };
  show(step);
  return screen;
}

// Kept for other screens that show the conditions line.
export function conditionsLine(id: string): HTMLElement | null {
  const c = BATTLE_CONDITIONS[id];
  if (!c) return null;
  const effect = conditionsEffect(c);
  return el(
    'p',
    { class: 'conditions' },
    el('b', {}, conditionsText(c)),
    effect ? ` — ${effect}` : '',
  );
}
