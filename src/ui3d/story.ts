import { generalArt, troopArt } from '../ui/art';
import { el } from '../ui/hud';

/**
 * The opening story (BattleQuest 3D): four pages over the card art. Lines fade in one by one;
 * a tap shows the rest of the page, then turns it. Skip closes it at any point, with a fade.
 */
interface Page {
  art: (string | undefined)[];
  lines: string[];
}

const PAGES: Page[] = [
  {
    art: [generalArt('ramessesII'), troopArt('bronzeAgeChariots'), generalArt('muwatalliII')],
    lines: ['History remembers the victors.', 'But every battle could have ended another way.'],
  },
  {
    art: [troopArt('spartanHoplites'), generalArt('leonidas'), troopArt('persianShieldArchers')],
    lines: [
      'You are the Chronicler, a traveller between the ages.',
      'Where the great armies met, you can stand in a general’s place.',
    ],
  },
  {
    art: [generalArt('alexander'), troopArt('companionCavalry'), generalArt('hannibal')],
    lines: ['Bring any troops and any general, from any age.', 'Spartans at Kadesh. Alexander’s horsemen at Marathon.'],
  },
  {
    art: [troopArt('romanLegionaries'), generalArt('caesar'), troopArt('legioX')],
    lines: [
      'The ground decides as much as the sword: rivers, hills, woods and weather.',
      'Read it, choose your moment, and rewrite the chronicle.',
    ],
  },
];

const LINE_GAP = 1100;

export function showStory(onDone: () => void): void {
  const reduce = (document.documentElement.classList.contains('reduce-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches);
  const root = el('div', { class: 'story' });
  const stage = el('div', { class: 'story-stage' });
  const text = el('div', { class: 'story-text' });
  const dots = el('div', { class: 'story-dots' });
  const next = el('button', { class: 'btn primary big story-next' }, 'Continue') as HTMLButtonElement;
  const skip = el('button', { class: 'btn story-skip' }, 'Skip') as HTMLButtonElement;
  root.append(stage, el('div', { class: 'story-veil' }), text, dots, next, skip);
  document.body.append(root);
  requestAnimationFrame(() => root.classList.add('in'));
  let page = -1;
  let timers: number[] = [];
  let shown = 0;
  let closing = false;

  const close = () => {
    if (closing) return;
    closing = true;
    timers.forEach((t) => window.clearTimeout(t));
    root.classList.remove('in');
    root.classList.add('out');
    window.setTimeout(() => {
      root.remove();
      onDone();
    }, reduce ? 150 : 700);
  };

  const showAll = () => {
    timers.forEach((t) => window.clearTimeout(t));
    timers = [];
    text.querySelectorAll('p').forEach((p) => p.classList.add('on'));
    shown = PAGES[page]!.lines.length;
    next.classList.add('on');
  };

  const turn = () => {
    page++;
    if (page >= PAGES.length) {
      close();
      return;
    }
    const pg = PAGES[page]!;
    // The art crossfades: the new layer fades in over the old one, which is then removed.
    const layer = el('div', { class: 'story-art' });
    for (const url of pg.art) if (url) layer.append(el('img', { src: url, alt: '' }));
    stage.append(layer);
    requestAnimationFrame(() => layer.classList.add('on'));
    window.setTimeout(() => {
      while (stage.children.length > 1) stage.firstElementChild?.remove();
    }, 1400);
    text.replaceChildren(...pg.lines.map((l) => el('p', {}, l)));
    dots.replaceChildren(...PAGES.map((_, i) => el('i', { class: i === page ? 'on' : '' })));
    next.textContent = page === PAGES.length - 1 ? 'Begin' : 'Continue';
    next.classList.remove('on');
    shown = 0;
    timers = pg.lines.map((_, i) =>
      window.setTimeout(() => {
        text.children[i]?.classList.add('on');
        shown = i + 1;
        if (shown === pg.lines.length) next.classList.add('on');
      }, (reduce ? 100 : 450) + i * (reduce ? 150 : LINE_GAP)),
    );
  };

  const advance = () => {
    if (closing) return;
    if (shown < PAGES[page]!.lines.length) showAll();
    else turn();
  };
  next.onclick = (e) => {
    e.stopPropagation();
    advance();
  };
  skip.onclick = (e) => {
    e.stopPropagation();
    close();
  };
  root.addEventListener('click', advance);
  const key = (e: KeyboardEvent) => {
    if (!root.isConnected) return window.removeEventListener('keydown', key);
    if (e.key === 'Escape') close();
    else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      advance();
    }
  };
  window.addEventListener('keydown', key);
  turn();
}
