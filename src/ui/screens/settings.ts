import { sound } from '../../ui3d/sound';
import { el } from '../hud';
import { button, shell, type AppApi } from './common';

/**
 * Settings: sound, motion, and Reset progress (one button, then a confirmation; it is not on
 * the main menu).
 */
const MOTION_KEY = 'battlequest3d.reduceMotion';

export function reduceMotionPref(): boolean {
  try {
    return localStorage.getItem(MOTION_KEY) === '1';
  } catch {
    return false;
  }
}

/** Applies the saved motion preference to the page (call once at start). */
export function applyMotionPref(): void {
  document.documentElement.classList.toggle('reduce-motion', reduceMotionPref());
}

function toggle(label: string, line: string, on: boolean, set: (v: boolean) => void): HTMLElement {
  const b = el('button', { class: `st-toggle ${on ? 'on' : ''}`, type: 'button', role: 'switch', 'aria-checked': String(on) }, el('span', { class: 'knob' }));
  b.onclick = () => {
    const v = b.getAttribute('aria-checked') !== 'true';
    b.setAttribute('aria-checked', String(v));
    b.classList.toggle('on', v);
    set(v);
  };
  return el('div', { class: 'st-row' }, el('div', {}, el('b', {}, label), el('small', {}, line)), b);
}

export function settingsScreen(app: AppApi): HTMLElement {
  // Reset progress: one button, then a clear confirmation (owner 2026-11-29).
  const danger = el('section', { class: 'st-card danger' });
  const ask = el('div', { class: 'st-confirm hidden' });
  const resetBtn = button('Reset progress…', () => {
    ask.classList.remove('hidden');
    resetBtn.classList.add('hidden');
  }, 'btn danger');
  ask.append(
    el('p', {}, el('b', {}, 'Delete everything and start again?'), ' Every battle, star, troop, general and coin on this device goes. This cannot be undone.'),
    button('Cancel', () => {
      ask.classList.add('hidden');
      resetBtn.classList.remove('hidden');
    }, 'btn'),
    button('Yes, delete my progress', () => app.reset(), 'btn danger'),
  );
  danger.append(
    el('h2', {}, 'Reset progress'),
    el('div', { class: 'st-row' }, el('div', {}, el('b', {}, 'Start the campaign from the beginning'), el('small', {}, 'Your progress on this device is deleted.')), resetBtn),
    ask,
  );
  const body = el(
    'div',
    { class: 'st' },
    el(
      'section',
      { class: 'st-card' },
      el('h2', {}, 'Sound and motion'),
      toggle('Sound', 'Battle sounds, fanfares and the pack opening.', !sound.muted, (v) => {
        sound.unlock();
        sound.setMuted(!v);
      }),
      toggle('Reduce motion', 'Shorter, calmer animations on every screen.', reduceMotionPref(), (v) => {
        try {
          localStorage.setItem(MOTION_KEY, v ? '1' : '0');
        } catch {
          /* storage may be blocked */
        }
        applyMotionPref();
      }),
    ),
    danger,
  );
  return shell(app, 'Settings', () => app.back(), body);
}
