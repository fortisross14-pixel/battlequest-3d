import { LocalSaveStore } from './meta/saveStore';
import { View3D } from './render3d/view3d';
import { App } from './ui/app';
import { BATTLE_BY_ID } from './content/campaign/battles';

/**
 * Entry point. Without parameters the game opens on the main menu.
 * URL parameters (for testing):
 * - scenario: open a quick battle directly ("sandbox")
 * - seed: RNG seed for that battle
 */
function start(): void {
  const host = document.getElementById('app');
  if (!host) throw new Error('#app missing');
  const view = new View3D(host);
  view.canvas.classList.add('hidden');
  const app = new App(new LocalSaveStore(), view);
  const params = new URLSearchParams(window.location.search);
  const scenario = params.get('scenario');
  if (scenario) {
    const seed = params.get('seed');
    app.sandbox(scenario, seed !== null ? Number(seed) : undefined);
  } else {
    app.menu();
  }
  if (import.meta.env.DEV) (window as unknown as { __bq: unknown }).__bq = { app, view, battles: BATTLE_BY_ID };
}

start();
