import { sound } from '../../ui3d/sound';
import { el } from '../hud';
import { button, shell, type AppApi } from './common';

/**
 * Settings (Wave C): sound, motion, the opening story, and Reset progress, which asks you
 * to type RESET first (it is not on the main menu any more).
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
  const danger = el('section', { class: 'st-card danger' });
  const input = el('input', { type: 'text', placeholder: 'Type RESET', 'aria-label': 'Type RESET to confirm', autocomplete: 'off' }) as HTMLInputElement;
  const reset = button('Delete all progress', () => {
    if (input.value.trim().toUpperCase() !== 'RESET') return;
    app.reset();
  }, 'btn danger');
  reset.disabled = true;
  input.oninput = () => (reset.disabled = input.value.trim().toUpperCase() !== 'RESET');
  danger.append(
    el('h2', {}, 'Reset progress'),
    el('p', {}, 'Deletes every battle, star, troop, general and coin on this device. This cannot be undone.'),
    el('div', { class: 'st-confirm' }, input, reset),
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
    el(
      'section',
      { class: 'st-card' },
      el('h2', {}, 'The chronicle'),
      el('div', { class: 'st-row' }, el('div', {}, el('b', {}, 'The story'), el('small', {}, 'Watch the opening story again.')), button('Play', () => app.story(), 'btn')),
    ),
    danger,
  );
  return shell(app, 'Settings', () => app.back(), body);
}
