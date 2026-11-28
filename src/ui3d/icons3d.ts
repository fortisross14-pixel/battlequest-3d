/**
 * One military icon family for the battle HUD (BattleQuest 3D, Wave A): 24×24 line icons in
 * currentColor, so they follow the theme and stay crisp at any size. Replaces the mix of
 * emoji and text glyphs. Each icon keeps an accessible label where it is used.
 */
const S = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const F = 'fill="currentColor"';

const PATHS = {
  menu: `<path ${S} d="M4 7h16M4 12h16M4 17h16"/>`,
  pause: `<path ${F} d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>`,
  play: `<path ${F} d="M7 5l12 7-12 7z"/>`,
  speed1: `<path ${F} d="M8 5l10 7-10 7z"/>`,
  speed2: `<path ${F} d="M3 5l9 7-9 7zM12 5l9 7-9 7z"/>`,
  sound: `<path ${F} d="M4 9h4l5-4v14l-5-4H4z"/><path ${S} d="M16 9a4 4 0 010 6M18.5 6.5a7.5 7.5 0 010 11"/>`,
  mute: `<path ${F} d="M4 9h4l5-4v14l-5-4H4z"/><path ${S} d="M16 9l5 6M21 9l-5 6"/>`,
  sun: `<circle ${S} cx="12" cy="12" r="4"/><path ${S} d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>`,
  cloud: `<path ${S} d="M7 18h10a4 4 0 000-8 6 6 0 00-11.3 2A3 3 0 007 18z"/>`,
  rain: `<path ${S} d="M7 14h10a4 4 0 000-8 6 6 0 00-11.3 2A3 3 0 007 14zM8 17l-1 3M12 17l-1 3M16 17l-1 3"/>`,
  fog: `<path ${S} d="M3 8h18M5 12h14M3 16h18M7 20h10"/>`,
  dusk: `<path ${S} d="M4 18h16M7 18a5 5 0 0110 0M12 6v3M5.6 10.6l1.8 1.8M18.4 10.6l-1.8 1.8"/>`,
  move: `<path ${S} d="M4 12h14M13 6l6 6-6 6"/>`,
  run: `<path ${S} d="M3 12h9M8 7l5 5-5 5M12 7l5 5-5 5M16 7l5 5-5 5"/>`,
  march: `<rect ${S} x="9" y="3" width="6" height="18" rx="1"/><path ${S} d="M12 6v3M12 11v3M12 16v2"/>`,
  halt: `<rect ${F} x="6" y="6" width="12" height="12" rx="1.5"/>`,
  brace: `<path ${S} d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z"/><path ${S} d="M9 12l2 2 4-4"/>`,
  line: `<rect ${S} x="3" y="9" width="18" height="6" rx="1"/>`,
  column: `<rect ${S} x="9" y="3" width="6" height="18" rx="1"/>`,
  square: `<rect ${S} x="5" y="5" width="14" height="14" rx="1"/><rect ${S} x="9" y="9" width="6" height="6"/>`,
  shieldwall: `<path ${S} d="M3 9h18v6H3z"/><path ${S} d="M7.5 9v6M12 9v6M16.5 9v6"/>`,
  wide: `<rect ${S} x="2" y="10" width="20" height="4" rx="1"/><path ${S} d="M5 7l-3 5 3 5M19 7l3 5-3 5"/>`,
  deep: `<rect ${S} x="7" y="5" width="10" height="14" rx="1"/><path ${S} d="M7 9.5h10M7 14h10"/>`,
  shoot: `<path ${S} d="M5 19C5 10 10 5 19 5"/><path ${S} d="M4 20L20 4M15 4h5v5"/>`,
  charge: `<path ${S} d="M4 20L14 10M14 10l2-6 4 4-6 2zM7 13l4 4"/>`,
  attack: `<path ${S} d="M5 5l14 14M19 5L5 19M5 5h4M5 5v4M19 5h-4M19 5v4"/>`,
  info: `<circle ${S} cx="12" cy="12" r="9"/><path ${S} d="M12 11v6M12 7.5v.5"/>`,
  fire: `<path ${S} d="M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-3 2-4 2-6 1.5 1 2 2 2 3 1-2 1-4 1-7z"/>`,
  skirmish: `<path ${S} d="M5 12a7 7 0 0112-5M19 12a7 7 0 01-12 5"/><path ${S} d="M17 3v4h-4M7 21v-4h4"/>`,
  flag: `<path ${S} d="M6 21V4M6 4h11l-2.5 4L17 12H6"/>`,
  star: `<path ${F} d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"/>`,
  clock: `<circle ${S} cx="12" cy="12" r="9"/><path ${S} d="M12 7v5l3 2"/>`,
  target: `<circle ${S} cx="12" cy="12" r="8"/><circle ${S} cx="12" cy="12" r="3.5"/><path ${S} d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4"/>`,
  recenter: `<path ${S} d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><circle ${F} cx="12" cy="12" r="2.5"/>`,
  zoomSel: `<circle ${S} cx="10.5" cy="10.5" r="6.5"/><path ${S} d="M15.5 15.5L21 21M8 10.5h5M10.5 8v5"/>`,
  overview: `<path ${S} d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path ${S} d="M9 4v14M15 6v14"/>`,
  map: `<rect ${S} x="3" y="3" width="18" height="18" rx="2"/><path ${S} d="M7 15l3-4 3 3 4-6"/>`,
  alert: `<path ${S} d="M12 3l10 18H2z"/><path ${S} d="M12 10v5M12 18v.5"/>`,
  horn: `<path ${S} d="M3 10v4h3l9 5V5L6 10zM18 9a4 4 0 010 6"/>`,
  broken: `<path ${S} d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z"/><path ${S} d="M13 6l-3 5h4l-3 5"/>`,
  eye: `<path ${S} d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle ${S} cx="12" cy="12" r="2.5"/>`,
  skull: `<path ${S} d="M5 11a7 7 0 0114 0v3l-2 1v3H7v-3l-2-1z"/><circle ${F} cx="9.5" cy="11.5" r="1.4"/><circle ${F} cx="14.5" cy="11.5" r="1.4"/>`,
  chevronUp: `<path ${S} d="M6 15l6-6 6 6"/>`,
  chevronDown: `<path ${S} d="M6 9l6 6 6-6"/>`,
  close: `<path ${S} d="M6 6l12 12M18 6L6 18"/>`,
  swords: `<path ${S} d="M4 4l9 9M20 4l-9 9M7 13l-3 3 4 4 3-3M17 13l3 3-4 4-3-3"/>`,
  gear: `<circle ${S} cx="12" cy="12" r="3"/><path ${S} d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>`,
  book: `<path ${S} d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 5v16M8 7h7"/>`,
  shop: `<path ${S} d="M4 8h16l-1.5 12h-13zM8 8V6a4 4 0 018 0v2"/>`,
  search: `<circle ${S} cx="10.5" cy="10.5" r="6.5"/><path ${S} d="M15.5 15.5L21 21"/>`,
  compare: `<path ${S} d="M4 7h12M12 3l4 4-4 4M20 17H8M12 13l-4 4 4 4"/>`,
  save: `<path ${S} d="M5 3h11l3 3v15H5zM8 3v5h7V3M8 21v-7h8v7"/>`,
  trash: `<path ${S} d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>`,
  tired: `<path ${S} d="M12 21a9 9 0 110-18 7 7 0 000 18z"/>`,
} as const;

export type IconName = keyof typeof PATHS;

/** An icon as an SVG string (for innerHTML). */
export function icon(name: IconName, size = 20): string {
  return `<svg class="i3 i3-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${PATHS[name]}</svg>`;
}

/** A button holding an icon (and an optional visible label), with an accessible name. */
export function iconButton(name: IconName, label: string, cls = 'btn', showLabel = false, size = 20): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = cls;
  b.setAttribute('aria-label', label);
  b.title = label;
  b.innerHTML = icon(name, size) + (showLabel ? `<span class="lbl">${label}</span>` : '');
  return b;
}
