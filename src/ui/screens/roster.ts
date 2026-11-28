import { AGE_BY_ID } from '../../content/campaign/ages';
import { ERA_UNITS, ERA_UNIT_BY_ID, eraUnitType, type EraUnitDef } from '../../content/eraUnits';
import { GENERALS, GENERAL_BY_ID, generalPackAge, type GeneralEntry } from '../../content/generals';
import { ARCHETYPES } from '../../content/units';
import { commandRadiusForRank, scaled } from '../../core/generals';
import type { UnitStats } from '../../core/types';
import { armyPower, generalPower } from '../../meta/army';
import { RARITY_RANK } from '../../meta/cards';
import { canUpgrade, ECONOMY, rankForXp, upgradeCost, upgradeUnit, xpForRank, type Profile } from '../../meta/profile';
import { RT } from '../../rt/config';
import { icon } from '../../ui3d/icons3d';
import { generalArt, troopArt } from '../art';
import { el, TAG_TEXT } from '../hud';
import { button, RARITY_LABEL, shell, type AppApi } from './common';
import { generalCard, unitCard } from './ucard';

/**
 * The Army (collection, Wave C): search, filters (age, role, rarity, upgrade ready, show
 * locked) and sorting, all remembered; uniform cards; a tap opens the troop's sheet with its
 * live stats, the next level's gains and the upgrade; Compare puts two troops side by side.
 */

const fmt = (v: number) => String(+v.toFixed(1));
const KEY = 'battlequest3d.rosterFilters';

type Sort = 'age' | 'power' | 'rarity' | 'level' | 'upgrade' | 'name';
interface Filters {
  q: string;
  age: number | null;
  role: string;
  rarity: string;
  ready: boolean;
  locked: boolean;
  sort: Sort;
}

const DEFAULTS: Filters = { q: '', age: null, role: '', rarity: '', ready: false, locked: true, sort: 'upgrade' };
let filters: Filters = load();
/** The troop picked first for a comparison, while choosing the second. */
let comparing: string | null = null;

function load(): Filters {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return { ...DEFAULTS };
  }
}
function store(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(filters));
  } catch {
    /* storage may be blocked */
  }
}

const STATS: [keyof UnitStats, string][] = [
  ['melee', 'Melee'],
  ['impact', 'Impact'],
  ['ranged', 'Ranged'],
  ['armor', 'Armor'],
  ['morale', 'Morale'],
  ['mp', 'Speed'],
];

function troopsFor(p: Profile): EraUnitDef[] {
  const f = filters;
  const q = f.q.trim().toLowerCase();
  const list = ERA_UNITS.filter((u) => !u.enemyOnly && (u.age <= p.unlockedAge || p.units[u.id]))
    .filter((u) => f.locked || p.units[u.id])
    .filter((u) => f.age === null || u.age === f.age)
    .filter((u) => !f.role || u.archetype === f.role)
    .filter((u) => !f.rarity || u.rarity === f.rarity)
    .filter((u) => !f.ready || canUpgrade(p, u.id).ok)
    .filter((u) => !q || u.name.toLowerCase().includes(q) || ARCHETYPES[u.archetype].name.toLowerCase().includes(q));
  const lv = (u: EraUnitDef) => p.units[u.id]?.level ?? 0;
  const by: Record<Sort, (a: EraUnitDef, b: EraUnitDef) => number> = {
    age: (a, b) => a.age - b.age,
    power: (a, b) => armyPower([{ type: b.id, level: lv(b) || 1 }]) - armyPower([{ type: a.id, level: lv(a) || 1 }]),
    rarity: (a, b) => RARITY_RANK[b.rarity] - RARITY_RANK[a.rarity],
    level: (a, b) => lv(b) - lv(a),
    upgrade: (a, b) => Number(canUpgrade(p, b.id).ok) - Number(canUpgrade(p, a.id).ok),
    name: (a, b) => a.name.localeCompare(b.name),
  };
  // Owned before locked, then the chosen order, then age and name.
  return list.sort((a, b) => Number(!!p.units[b.id]) - Number(!!p.units[a.id]) || by[f.sort](a, b) || a.age - b.age || a.name.localeCompare(b.name));
}

function lockedTile(def: EraUnitDef): HTMLElement {
  return el(
    'div',
    { class: 'ucard locked-card', 'aria-label': `${def.name}: not found yet` },
    el('div', { class: 'uc-art' }, el('span', { class: 'uc-fallback' }, '?')),
    el('b', { class: 'uc-name' }, 'Not found yet'),
    el('span', { class: 'uc-sub' }, `${AGE_BY_ID[def.age]?.name ?? ''}`),
    el('span', { class: 'uc-rarity' }, RARITY_LABEL[def.rarity]),
  );
}

// ---------- Sheets ----------

function sheet(root: HTMLElement, content: HTMLElement[], cls = ''): HTMLElement {
  const back = el('div', { class: `picker-backdrop uc-picker rs-sheet ${cls}`, role: 'dialog' });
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
  return back;
}

function statTable(cols: { title: string; stats: UnitStats }[], next?: UnitStats): HTMLElement {
  const t = el('table', { class: 'rs-stats' });
  t.append(el('tr', {}, el('th', {}, ''), ...cols.map((c) => el('th', {}, c.title)), ...(next ? [el('th', {}, 'Next level')] : [])));
  for (const [k, label] of STATS) {
    const vals = cols.map((c) => c.stats[k]);
    const best = Math.max(...vals);
    const row = el('tr', {}, el('td', {}, label), ...vals.map((v) => el('td', { class: cols.length > 1 && v === best && vals.some((x) => x !== v) ? 'best' : '' }, k === 'ranged' && v === 0 ? '—' : fmt(v))));
    if (next) row.append(el('td', { class: next[k] !== cols[0]!.stats[k] ? 'up' : '' }, next[k] !== cols[0]!.stats[k] ? `${fmt(next[k])} ▲` : fmt(next[k])));
    t.append(row);
  }
  const range = el('tr', {}, el('td', {}, 'Range'), ...cols.map((c) => el('td', {}, c.stats.range ? String(c.stats.range) : '—')));
  if (next) range.append(el('td', {}, next.range ? String(next.range) : '—'));
  t.append(range);
  return t;
}

function troopSheet(app: AppApi, root: HTMLElement, def: EraUnitDef, refresh: () => void): void {
  const p = app.profile;
  const owned = p.units[def.id];
  const level = owned?.level ?? 1;
  const t = eraUnitType(def.id, level);
  const cost = owned ? upgradeCost(def.id, level) : null;
  const nextStats = cost ? eraUnitType(def.id, level + 1).stats : undefined;
  const parts: HTMLElement[] = [];
  const art = troopArt(def.id);
  parts.push(
    el(
      'div',
      { class: `rs-hero ${def.rarity}` },
      art ? el('img', { src: art, alt: '' }) : el('span', {}),
      el(
        'div',
        { class: 'rs-hero-text' },
        el('small', {}, `${AGE_BY_ID[def.age]?.name ?? ''} · ${ARCHETYPES[def.archetype].name}`),
        el('h2', {}, def.name),
        el('span', { class: `rarity-pill ${def.rarity}` }, RARITY_LABEL[def.rarity].toUpperCase()),
        el('span', { class: 'rs-lv' }, owned ? `Level ${level}` : 'Not found yet'),
        el('span', { class: 'rs-pow' }, `Power ${armyPower([{ type: def.id, level }])}`),
      ),
    ),
    el('p', { class: 'rs-flavor' }, def.flavor),
    statTable([{ title: `Lv${level}`, stats: t.stats }], nextStats),
    t.tags.length ? el('ul', { class: 'tags rs-tags' }, ...t.tags.map((tag) => el('li', {}, TAG_TEXT[tag]))) : el('span', {}),
  );
  const actions = el('div', { class: 'row rs-actions' });
  if (owned && cost) {
    const check = canUpgrade(p, def.id);
    const pct = Math.min(100, Math.round((100 * owned.cards) / cost.cards));
    parts.push(
      el('div', { class: 'rs-up' }, el('span', {}, `Cards ${owned.cards}/${cost.cards}`), el('div', { class: `bar ${owned.cards >= cost.cards ? 'full' : ''}` }, el('i', { style: `width:${pct}%` })), el('span', {}, `● ${cost.coins}`)),
    );
    const label = check.ok
      ? `Upgrade to Lv${level + 1} · ● ${cost.coins}`
      : check.reason === 'cards'
        ? `Need ${check.missing} more card${check.missing === 1 ? '' : 's'}`
        : check.reason === 'coins'
          ? `Need ${check.missing} more coins`
          : 'Max level';
    const up = button(label, () => {
      if (!upgradeUnit(p, def.id)) return;
      app.save();
      s.remove();
      refresh();
      troopSheet(app, root, def, refresh);
    }, `btn ${check.ok ? 'primary' : ''}`);
    up.disabled = !check.ok;
    actions.append(up);
  } else if (owned) {
    parts.push(el('p', { class: 'hint' }, `Max level. Extra cards turn into ${ECONOMY.maxLevelCardCoins} coins each.`));
  } else parts.push(el('p', { class: 'hint' }, 'Find it in Armory packs or battle rewards.'));
  const cmp = button('Compare…', () => {
    comparing = def.id;
    s.remove();
    refresh();
  }, 'btn');
  cmp.prepend(el('span', { class: 'i' }));
  (cmp.firstElementChild as HTMLElement).innerHTML = icon('compare', 16);
  actions.append(cmp);
  parts.push(actions);
  const s = sheet(root, parts);
}

function compareSheet(app: AppApi, root: HTMLElement, a: string, b: string): void {
  const p = app.profile;
  const col = (id: string) => {
    const d = ERA_UNIT_BY_ID[id]!;
    const lv = p.units[id]?.level ?? 1;
    return { def: d, lv, stats: eraUnitType(id, lv).stats };
  };
  const ca = col(a);
  const cb = col(b);
  const head = (c: ReturnType<typeof col>) =>
    el('div', { class: 'rs-cmp-head' }, troopArt(c.def.id) ? el('img', { src: troopArt(c.def.id)!, alt: '' }) : el('span', {}), el('b', {}, c.def.name), el('small', {}, `${ARCHETYPES[c.def.archetype].name} · Lv${c.lv} · Power ${armyPower([{ type: c.def.id, level: c.lv }])}`));
  const tagsOf = (c: ReturnType<typeof col>) => eraUnitType(c.def.id, c.lv).tags;
  const ta = tagsOf(ca);
  const tb = tagsOf(cb);
  sheet(
    root,
    [
      el('h2', {}, 'Compare'),
      el('div', { class: 'rs-cmp' }, head(ca), el('span', { class: 'bf-vs' }, 'VS'), head(cb)),
      statTable([
        { title: ca.def.name, stats: ca.stats },
        { title: cb.def.name, stats: cb.stats },
      ]),
      el(
        'div',
        { class: 'rs-cmp-tags' },
        el('ul', { class: 'tags' }, ...ta.filter((x) => !tb.includes(x)).map((x) => el('li', {}, TAG_TEXT[x]))),
        el('ul', { class: 'tags' }, ...tb.filter((x) => !ta.includes(x)).map((x) => el('li', {}, TAG_TEXT[x]))),
      ),
      el('p', { class: 'hint' }, 'Live stats at your current levels; abilities only one of them has are listed under each.'),
    ],
    'wide',
  );
}

function generalSheet(root: HTMLElement, p: Profile, g: GeneralEntry): void {
  const owned = p.generals[g.id];
  const rank = owned ? rankForXp(owned.xp) : 1;
  const next = rank < ECONOMY.maxRank ? xpForRank(rank + 1) : null;
  const prev = xpForRank(rank);
  const art = generalArt(g.id);
  sheet(root, [
    el(
      'div',
      { class: `rs-hero ${g.rarity}` },
      art ? el('img', { src: art, alt: '' }) : el('span', {}),
      el('div', { class: 'rs-hero-text' }, el('small', {}, `${g.era} · ${g.lived}`), el('h2', {}, g.name), el('span', { class: `rarity-pill ${g.rarity}` }, RARITY_LABEL[g.rarity].toUpperCase()), el('span', { class: 'rs-lv' }, owned ? `Rank ${rank}` : 'Not found yet'), el('span', { class: 'rs-pow' }, `Power ${generalPower(g.rarity, rank)} · command radius ${commandRadiusForRank(rank)}`)),
    ),
    owned && next ? el('div', { class: 'rs-up' }, el('span', {}, `${owned.xp} XP`), el('div', { class: 'bar' }, el('i', { style: `width:${Math.round((100 * (owned.xp - prev)) / (next - prev))}%` })), el('span', {}, `${next} for rank ${rank + 1}`)) : el('span', {}),
    el('p', {}, el('b', {}, 'Trait: '), g.traitText),
    ...g.skills.map((s) => el('p', { class: rank < s.unlockRank ? 'locked-skill' : '' }, el('b', {}, `${s.name}: `), `${s.description} Every ${Math.round(scaled(s.cooldown, rank) * RT.skillTurnSeconds)} s.`, rank < s.unlockRank ? ` Unlocks at rank ${s.unlockRank}.` : '')),
    el('p', { class: 'rs-flavor' }, g.bio),
  ]);
}

// ---------- The screen ----------

export function rosterScreen(app: AppApi, tab: 'troops' | 'generals'): HTMLElement {
  const p = app.profile;
  const tabs = el(
    'div',
    { class: 'tabs', role: 'tablist' },
    button('Troops', () => app.roster('troops'), `tab ${tab === 'troops' ? 'on' : ''}`),
    button('Generals', () => app.roster('generals'), `tab ${tab === 'generals' ? 'on' : ''}`),
  );
  const bar = el('div', { class: 'rs-bar' });
  const grid = el('div', { class: 'uc-grid' });
  const banner = el('div', { class: 'rs-banner hidden' });
  const count = el('span', { class: 'rs-count' });
  const screen = shell(app, 'Army', () => app.back(), tabs, bar, banner, grid);

  const fill = () => {
    if (tab === 'generals') {
      const q = filters.q.trim().toLowerCase();
      const gens = GENERALS.filter((g) => g.playable && (generalPackAge(g) <= p.unlockedAge || p.generals[g.id]))
        .filter((g) => filters.locked || p.generals[g.id])
        .filter((g) => filters.age === null || generalPackAge(g) === filters.age)
        .filter((g) => !filters.rarity || g.rarity === filters.rarity)
        .filter((g) => !q || g.name.toLowerCase().includes(q) || g.era.toLowerCase().includes(q))
        .sort((a, b) => Number(!!p.generals[b.id]) - Number(!!p.generals[a.id]) || RARITY_RANK[b.rarity] - RARITY_RANK[a.rarity] || a.name.localeCompare(b.name));
      count.textContent = `${gens.length} generals`;
      grid.replaceChildren(
        ...gens.map((g, i) => {
          const owned = p.generals[g.id];
          const c = generalCard(g.id, owned ? rankForXp(owned.xp) : 1, { details: false, onPick: () => generalSheet(screen, p, GENERAL_BY_ID[g.id]!), warn: owned?.resting ? 'Resting' : undefined });
          if (!owned) c.classList.add('not-owned');
          c.style.setProperty('--i', String(Math.min(i, 14)));
          return c;
        }),
      );
      return;
    }
    const list = troopsFor(p);
    count.textContent = `${list.length} troops`;
    banner.classList.toggle('hidden', !comparing);
    if (comparing) {
      banner.replaceChildren(
        el('span', {}, `Comparing ${ERA_UNIT_BY_ID[comparing]?.name}: tap a second troop.`),
        button('Cancel', () => {
          comparing = null;
          fill();
        }, 'btn small'),
      );
    }
    grid.replaceChildren(
      ...list.map((def, i) => {
        const owned = p.units[def.id];
        const pick = () => {
          if (comparing && comparing !== def.id) {
            const a = comparing;
            comparing = null;
            fill();
            compareSheet(app, screen, a, def.id);
          } else troopSheet(app, screen, def, fill);
        };
        let c: HTMLElement;
        if (!owned) {
          c = lockedTile(def);
          c.setAttribute('role', 'button');
          c.addEventListener('click', pick);
        } else {
          const ready = canUpgrade(p, def.id).ok;
          c = unitCard(def.id, owned.level, { details: false, onPick: pick, note: ready ? 'Upgrade ready' : undefined });
          if (ready) c.classList.add('ready');
        }
        c.style.setProperty('--i', String(Math.min(i, 14)));
        return c;
      }),
    );
  };

  // The toolbar: search, chips and sort. Every change is remembered.
  const search = el('label', { class: 'rs-search' });
  search.innerHTML = icon('search', 18);
  const input = el('input', { type: 'search', placeholder: tab === 'troops' ? 'Search troops or roles' : 'Search generals', value: filters.q, 'aria-label': 'Search' }) as HTMLInputElement;
  input.oninput = () => {
    filters.q = input.value;
    store();
    fill();
  };
  search.append(input);
  const chips = (label: string, opts: [string, string][], cur: () => string, set: (v: string) => void) => {
    const sel = el('select', { 'aria-label': label, class: 'rs-select' }) as HTMLSelectElement;
    for (const [v, t] of opts) sel.append(el('option', { value: v }, t));
    sel.value = cur();
    sel.onchange = () => {
      set(sel.value);
      store();
      fill();
    };
    return sel;
  };
  const ages = [...new Set(ERA_UNITS.filter((u) => u.age <= p.unlockedAge).map((u) => u.age))];
  const ageSel = chips('Age', [['', 'All ages'], ...ages.map((a) => [String(a), AGE_BY_ID[a]?.name ?? `Age ${a}`] as [string, string])], () => (filters.age === null ? '' : String(filters.age)), (v) => (filters.age = v === '' ? null : Number(v)));
  const roles = [...new Set(ERA_UNITS.map((u) => u.archetype))];
  const roleSel = chips('Role', [['', 'All roles'], ...roles.map((r) => [r, ARCHETYPES[r].name] as [string, string])], () => filters.role, (v) => (filters.role = v));
  const rarSel = chips('Rarity', [['', 'Any rarity'], ...(['common', 'uncommon', 'rare', 'epic', 'legendary'] as const).map((r) => [r, RARITY_LABEL[r]] as [string, string])], () => filters.rarity, (v) => (filters.rarity = v));
  const sortSel = chips('Sort', [['upgrade', 'Upgrade ready first'], ['power', 'Power'], ['rarity', 'Rarity'], ['level', 'Level'], ['age', 'Age'], ['name', 'Name']], () => filters.sort, (v) => (filters.sort = v as Sort));
  const flag = (label: string, get: () => boolean, set: (v: boolean) => void) => {
    const b = button(label, () => {
      set(!get());
      b.classList.toggle('on', get());
      store();
      fill();
    }, `chip-btn ${get() ? 'on' : ''}`);
    return b;
  };
  const reset = button('Clear', () => {
    filters = { ...DEFAULTS, sort: filters.sort };
    store();
    app.roster(tab);
  }, 'btn small');
  bar.append(search, ageSel);
  if (tab === 'troops') bar.append(roleSel);
  bar.append(rarSel);
  if (tab === 'troops') bar.append(flag('Upgrade ready', () => filters.ready, (v) => (filters.ready = v)));
  bar.append(flag('Show locked', () => filters.locked, (v) => (filters.locked = v)));
  if (tab === 'troops') bar.append(sortSel);
  bar.append(reset, count);
  fill();
  return screen;
}
