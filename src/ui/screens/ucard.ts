import { ERA_UNIT_BY_ID, eraUnitType } from '../../content/eraUnits';
import { GENERALS, GENERAL_BY_ID, type GeneralEntry } from '../../content/generals';
import { ARCHETYPES } from '../../content/units';
import type { Side } from '../../core/types';
import { armyPower, generalPower } from '../../meta/army';
import { generalArt, troopArt } from '../art';
import { el } from '../hud';
import { unitIcon } from '../icons';
import { generalDetails, troopDetails, withDetails } from './cards';
import { html, initials, RARITY_LABEL } from './common';

/**
 * Collectible-style cards (BattleQuest 3D menus): every troop and general card has the same
 * size, art on top, the name under it and the power in the corner, so rows and grids never
 * jump. Details open on long-press or hover, as before.
 */

export interface UCardOpts {
  side?: Side;
  /** Extra line under the type (e.g. "2 in your army"). */
  note?: string;
  warn?: string;
  on?: boolean;
  onPick?: () => void;
  /** Smaller version for crowded rows. */
  small?: boolean;
  details?: boolean;
  /** Enemy veterans: the battle's hidden strength boost, folded into the power shown. */
  powerScale?: number;
}

function shell(tag: 'button' | 'div', cls: string, o: UCardOpts): HTMLElement {
  const card = el(tag, {
    class: `ucard ${cls} ${o.side ?? 'blue'} ${o.on ? 'on' : ''} ${o.small ? 'small' : ''} ${o.warn ? 'blocked' : ''}`,
    ...(tag === 'button' ? { type: 'button' } : {}),
  });
  if (o.onPick) {
    card.addEventListener('click', () => {
      if (!o.warn) o.onPick!();
    });
  }
  return card;
}

/** A troop card. */
export function unitCard(id: string, level = 1, o: UCardOpts = {}): HTMLElement {
  const def = ERA_UNIT_BY_ID[id]!;
  const t = eraUnitType(id, level);
  const side = o.side ?? 'blue';
  const card = shell(o.onPick ? 'button' : 'div', def.rarity, o);
  const url = troopArt(id);
  const art = el('div', { class: 'uc-art' });
  if (url) art.append(el('img', { src: url, alt: '', loading: 'lazy', draggable: 'false' }));
  else art.append(html(`<span class="uc-fallback">${unitIcon(t.symbol, side, 64, level)}</span>`));
  art.append(
    html(`<span class="uc-badge">${unitIcon(t.symbol, side, 26, level)}</span>`),
    el('span', { class: 'uc-power', title: 'Power (a rough guide)' }, String(Math.round(armyPower([{ type: id, level }]) * (o.powerScale ?? 1)))),
  );
  if (level > 1) art.append(el('span', { class: 'uc-lv' }, `Lv${level}`));
  card.append(
    art,
    el('b', { class: 'uc-name' }, t.name),
    el('span', { class: 'uc-sub' }, ARCHETYPES[def.archetype].name),
    el('span', { class: 'uc-rarity' }, RARITY_LABEL[def.rarity]),
    ...(o.note ? [el('small', { class: 'uc-note' }, o.note)] : []),
    ...(o.warn ? [el('small', { class: 'uc-warn' }, o.warn)] : []),
  );
  card.setAttribute('aria-label', `${t.name}, ${ARCHETYPES[def.archetype].name}, level ${level}, ${RARITY_LABEL[def.rarity]}`);
  return o.details === false ? card : withDetails(card, troopDetails(def, level));
}

/** A general card: portrait, name, rank and first skill. */
export function generalCard(id: string, rank = 1, o: UCardOpts = {}): HTMLElement {
  const g = GENERAL_BY_ID[id]!;
  const card = shell(o.onPick ? 'button' : 'div', `${g.rarity} general`, o);
  const url = generalArt(id);
  const skill = g.skills.find((s) => rank >= s.unlockRank) ?? g.skills[0];
  const art = el('div', { class: 'uc-art portrait' });
  if (url) art.append(el('img', { src: url, alt: '', loading: 'lazy', draggable: 'false' }));
  else art.append(el('span', { class: 'uc-fallback medallion' }, initials(g.name)));
  art.append(el('span', { class: 'uc-power' }, String(generalPower(g.rarity, rank))));
  card.append(
    art,
    el('b', { class: 'uc-name' }, g.name),
    el('span', { class: 'uc-sub' }, `Rank ${rank}${skill ? ` · ${skill.name}` : ''}`),
    el('span', { class: 'uc-rarity' }, RARITY_LABEL[g.rarity]),
    ...(o.note ? [el('small', { class: 'uc-note' }, o.note)] : []),
    ...(o.warn ? [el('small', { class: 'uc-warn' }, o.warn)] : []),
  );
  card.setAttribute('aria-label', `${g.name}, rank ${rank}`);
  return o.details === false ? card : withDetails(card, generalDetails(g, rank));
}

/** An empty slot the same size as a card. */
export function emptyCard(label: string, onPick?: () => void, small = false): HTMLElement {
  const card = el('button', { class: `ucard empty ${small ? 'small' : ''}`, type: 'button' }, el('span', { class: 'uc-plus' }, '+'), el('b', { class: 'uc-name' }, label));
  if (onPick) card.addEventListener('click', onPick);
  return card;
}

/** A historical commander by name, when the game has a card for them. */
export function generalByName(name: string | undefined): GeneralEntry | undefined {
  if (!name) return undefined;
  const n = name.toLowerCase();
  return GENERALS.find((g) => g.name.toLowerCase() === n);
}
