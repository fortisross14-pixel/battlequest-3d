import { LocalSaveStore } from './meta/saveStore';
import { View3D } from './render3d/view3d';
import { App } from './ui/app';
import { preloadVat } from './render3d/vat';
import type { Conditions } from './rt/conditions';
import { BATTLE_BY_ID } from './content/campaign/battles';

/**
 * Entry point. Without parameters the game opens on the main menu.
 * URL parameters (for testing):
 * - scenario: open a quick battle directly ("sandbox")
 * - seed: RNG seed for that battle
 * - weather, time: force the conditions (clear|overcast|rain|fog, dawn|morning|noon|afternoon|dusk)
 */
async function start(): Promise<void> {
  // Baked soldier models (Blender): battles use them once loaded, code-built figures before.
  await preloadVat();
  const host = document.getElementById('app');
  if (!host) throw new Error('#app missing');
  const view = new View3D(host);
  view.canvas.classList.add('hidden');
  const app = new App(new LocalSaveStore(), view);
  const params = new URLSearchParams(window.location.search);
  const scenario = params.get('scenario');
  if (scenario) {
    const seed = params.get('seed');
    const override: Partial<Conditions> = {};
    const w = params.get('weather');
    const t = params.get('time');
    if (w) override.weather = w as Conditions['weather'];
    if (t) override.time = t as Conditions['time'];
    app.sandbox(scenario, seed !== null ? Number(seed) : undefined, override);
  } else {
    app.start();
  }
  if (import.meta.env.DEV) (window as unknown as { __bq: unknown }).__bq = { app, view, battles: BATTLE_BY_ID };
}

void start();
