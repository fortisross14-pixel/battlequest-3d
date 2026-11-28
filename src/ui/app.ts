import { BATTLES } from '../content/battles';
import {
  addReinforcements,
  buildScenario,
  defaultPlacement,
  deploymentSquares,
} from '../content/campaign/build';
import { RT } from '../rt/config';
import { applyRtTuning } from '../content/campaign/rtBalance';
import type { ArmyChoice, CampaignBattle } from '../content/campaign/types';
import type { Pos } from '../core/types';
import { newlyUnlocked, type Unlocks } from '../meta/campaign';
import { cloneProfile, newProfile, type Profile } from '../meta/profile';
import { applyOutcome, evaluate } from '../meta/rewards';
import type { SaveStore } from '../meta/saveStore';
import { biomeFor } from '../render3d/biome';
import type { View3D } from '../render3d/view3d';
import { BATTLE_CONDITIONS } from '../content/campaign/conditions';
import { RtAi } from '../rt/ai';
import { rollConditions, type Conditions } from '../rt/conditions';
import { toBattleState } from '../rt/convert';
import { applyCommand, createRtBattle } from '../rt/sim';
import { RT_TUTORIALS } from '../rt/tutorials';
import type { RtState } from '../rt/types';
import { BattleScreen, type BattleExtras, type BattleScreenOpts } from '../ui3d/battleScreen';
import { aftermathScreen } from './screens/aftermath';
import { applyMotionPref, settingsScreen } from './screens/settings';
import { starGoals } from './screens/briefing';
import { showStory } from '../ui3d/story';
import { AGE_BY_ID } from '../content/campaign/ages';

const STORY_KEY = 'battlequest3d.storySeen';
import { rtSummary } from '../ui3d/summary';
import { el } from './hud';
import {
  briefingScreen,
  ageMapScreen,
  timelineScreen,
  menuScreen,
  rosterScreen,
  shopScreen,
  type AppApi,
} from './screens';

const randomSeed = () => Math.floor(Math.random() * 2 ** 31);

/**
 * The whole game: menus and screens in HTML (unchanged from BattleQuest), battles in
 * real time on the shared 3D view.
 */
export class App implements AppApi {
  profile: Profile;
  private screenHost = el('div', { class: 'screens' });
  /** The battle being played, so leaving it stops its loop and AI. */
  private battle: BattleScreen | null = null;
  /**
   * Screen stack (menu → timeline → age map → briefing …). Each entry re-renders its
   * screen, so Back always shows fresh progress.
   */
  private stack: { key: string; render: () => HTMLElement }[] = [];

  constructor(
    private store: SaveStore,
    private view: View3D,
  ) {
    this.profile = store.load() ?? newProfile(randomSeed());
    applyMotionPref();
    document.body.append(this.screenHost);
  }

  save(): void {
    this.store.save(this.profile);
  }

  show(screen: HTMLElement): void {
    this.endBattleUi();
    this.screenHost.replaceChildren(screen);
    this.screenHost.classList.remove('hidden');
    // The host is the element that scrolls (screens.css), so a new screen opens at the top.
    this.screenHost.scrollTop = 0;
    // Entrance: the screen fades up and its cards follow one after another.
    screen.classList.add('enter');
    const cards = screen.querySelectorAll<HTMLElement>(
      '.menu-tile, .age-node, .mini-card, .gen-card, .pack, .slot, .battle-card, .reveal, .facts li, .menu .btn',
    );
    cards.forEach((c, i) => {
      c.classList.add('stagger');
      c.style.setProperty('--i', String(Math.min(i, 18)));
    });
    window.setTimeout(() => screen.classList.remove('enter'), 900);
  }

  /** Pushes a screen (or replaces the top one if it is the same screen) and shows it. */
  private go(key: string, render: () => HTMLElement, first?: HTMLElement): void {
    const top = this.stack.at(-1);
    if (top?.key === key) this.stack[this.stack.length - 1] = { key, render };
    else this.stack.push({ key, render });
    this.show(first ?? render());
  }

  back(): void {
    if (this.stack.length > 1) this.stack.pop();
    const top = this.stack.at(-1);
    if (top) this.show(top.render());
    else this.menu();
  }

  menu(): void {
    this.stack = [{ key: 'menu', render: () => menuScreen(this) }];
    this.show(menuScreen(this));
  }

  campaign(): void {
    this.go('timeline', () => timelineScreen(this));
  }

  ageMap(ageId: number, unlocks?: Unlocks): void {
    const render = () => ageMapScreen(this, ageId);
    this.go(`age-${ageId}`, render, ageMapScreen(this, ageId, unlocks));
  }

  afterBattle(b: CampaignBattle, unlocks: Unlocks): void {
    this.stack = [
      { key: 'menu', render: () => menuScreen(this) },
      { key: 'timeline', render: () => timelineScreen(this) },
    ];
    this.ageMap(b.age, unlocks);
  }

  briefing(b: CampaignBattle, step: 1 | 2 = 1): void {
    this.go(`briefing-${b.id}`, () => briefingScreen(this, b, step));
  }

  shop(): void {
    this.go('shop', () => shopScreen(this));
  }

  settings(): void {
    this.go('settings', () => settingsScreen(this));
  }

  roster(tab: 'troops' | 'generals' = 'troops'): void {
    this.go('roster', () => rosterScreen(this, tab));
  }

  reset(): void {
    this.store.clear();
    this.profile = newProfile(randomSeed());
    this.save();
    this.menu();
  }

  private endBattleUi(): void {
    this.battle?.dispose();
    this.battle = null;
  }

  // ---------- Battles (real time, 3D) ----------

  /**
   * Deployment, then the real-time battle against the AI. A battle with a fixed army and set
   * starting squares (the Megiddo tutorial) skips deployment.
   */
  deploy(b: CampaignBattle, army: ArmyChoice): void {
    const seed = randomSeed();
    const placement: Pos[] = defaultPlacement(b, army);
    const scenario = buildScenario(b, army, seed, placement);
    applyRtTuning(b, scenario);
    const arrivalTurns = addReinforcements(b, scenario);
    const arrivals = Object.fromEntries(
      Object.entries(arrivalTurns).map(([id, turn]) => [id, (turn - 1) * RT.clockTurnSeconds]),
    );
    const state = createRtBattle(scenario, {
      conditions: BATTLE_CONDITIONS[b.id] ?? rollConditions(seed),
      arrivals,
    });
    const skipDeploy = !!(b.fixedArmy && b.startAt);
    // A battle pays out once: a retreat, or the end of the battle, whichever comes first.
    let finished = false;
    const finish = (final: RtState, extras: BattleExtras) => {
      if (finished) return;
      finished = true;
      const snapshot = toBattleState(final);
      const outcome = evaluate(b, snapshot);
      const before = cloneProfile(this.profile);
      const rewards = applyOutcome(this.profile, b, outcome, army.general?.id ?? null, {
        seed,
        fielded: army.units.map((u) => u.type),
      });
      this.save();
      const unlocks = newlyUnlocked(before, this.profile);
      this.show(
        aftermathScreen(this, {
          b,
          o: outcome,
          r: rewards,
          summary: rtSummary(final),
          unlocks,
          extras,
          reason: final.result?.reason ?? null,
          seconds: final.time,
          retry: () => this.briefing(b, 2),
        }),
      );
    };
    this.startBattleScreen({
      title: b.name,
      state,
      biome: biomeFor(b),
      seed,
      ai: new RtAi('red', { posture: b.posture, attackTurn: b.attackTurn }),
      deployZone: skipDeploy ? undefined : deploymentSquares(b),
      tutorial: !this.profile.battles[b.id]?.wins ? RT_TUTORIALS[b.id] : undefined,
      subtitle: `${b.year} · ${AGE_BY_ID[b.age]?.name ?? ''}`,
      problem: b.problem,
      starsEarned: this.profile.battles[b.id]?.stars ?? 0,
      rules: { holdOut: !!b.holdOut, bonus: b.bonus, goals: starGoals(b), earned: this.profile.battles[b.id]?.stars ?? 0 },
      onEnd: (s, x) => finish(s, x),
      onExit: (s, x) => {
        // Retreating is a defeat, through the rules like any other command.
        if (!s.result) applyCommand(s, { type: 'concede', side: 'blue' });
        finish(s, x);
      },
    });
  }

  private startBattleScreen(opts: BattleScreenOpts): void {
    this.endBattleUi();
    this.screenHost.replaceChildren();
    this.screenHost.classList.add('hidden');
    this.battle = new BattleScreen(this.view, opts);
  }

  /** The opening story; afterwards the menu. */
  story(): void {
    this.endBattleUi();
    this.screenHost.classList.add('hidden');
    showStory(() => {
      try {
        localStorage.setItem(STORY_KEY, '1');
      } catch {
        /* storage may be blocked */
      }
      this.menu();
    });
  }

  /** First launch: the story before the menu. */
  start(): void {
    let seen: boolean;
    try {
      seen = localStorage.getItem(STORY_KEY) === '1';
    } catch {
      seen = true;
    }
    if (seen) this.menu();
    else this.story();
  }

  /** A quick skirmish on a test map (no rewards): you are blue, the AI is red. */
  sandbox(id = 'sandbox', seed = randomSeed(), override: Partial<Conditions> = {}): void {
    const make = BATTLES[id] ?? BATTLES.sandbox!;
    const scenario = make(seed);
    const state = createRtBattle(scenario, { conditions: { ...rollConditions(seed), ...override } });
    this.startBattleScreen({
      title: scenario.name,
      state,
      biome: biomeFor(null),
      seed,
      ai: new RtAi('red', { posture: 'aggressive' }),
      onEnd: () => this.menu(),
      onExit: () => this.menu(),
    });
  }
}
