// Headless smoke test: loads the game, checks for console errors, verifies every planted difference
// is visible and sits inside its hit circle, then plays a real click on a difference and a wrong spot.
// Run: NODE_PATH=<dir with playwright> node tools/smoke-test.mjs
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { serveGameDir } from './static-server.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const gameDir = fileURLToPath(new URL('../game/', import.meta.url));

const failures = [];
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures.push(msg); };

const { server, url } = await serveGameDir(gameDir);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(url);
await page.waitForSelector('.level-card');

// 1. difference audit: each difference alone vs the original picture
const audit = await page.evaluate(async () => {
  const { LEVELS } = await import('./src/level-catalog.js');
  const N = 400;
  const render = (scene, ids) => {
    const c = document.createElement('canvas'); c.width = N; c.height = N;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    scene.drawScene(ctx, N, N, new Set(ids));
    return ctx.getImageData(0, 0, N, N).data;
  };
  const out = [];
  LEVELS.forEach((level, li) => {
    const base = render(level.scene, []);
    for (const d of level.scene.DIFFERENCES) {
      const img = render(level.scene, [d.id]);
      let changed = 0, inside = 0, sx = 0, sy = 0;
      for (let i = 0; i < base.length; i += 4) {
        const delta = Math.abs(base[i] - img[i]) + Math.abs(base[i + 1] - img[i + 1]) + Math.abs(base[i + 2] - img[i + 2]);
        if (delta < 30) continue;
        const p = i / 4, x = (p % N) / N, y = Math.floor(p / N) / N;
        changed++; sx += x; sy += y;
        if (Math.hypot(x - d.x, y - d.y) <= d.r) inside++;
      }
      out.push({ level: li + 1, id: d.id, changed, insideShare: changed ? inside / changed : 0, cx: changed ? sx / changed : 0, cy: changed ? sy / changed : 0, x: d.x, y: d.y });
    }
  });
  return out;
});
for (const a of audit) {
  const near = Math.hypot(a.cx - a.x, a.cy - a.y) < 0.04;
  check(a.changed >= 45 && a.insideShare >= 0.72 && near,
    `L${a.level} ${a.id}: ${a.changed}px changed, ${(a.insideShare * 100).toFixed(0)}% inside circle, centroid (${a.cx.toFixed(3)}, ${a.cy.toFixed(3)}) vs (${a.x}, ${a.y})`);
}

// 2. real play: start level 1 from the menu, click a difference with the mouse, then a wrong spot
await page.click('.level-card');
await page.waitForTimeout(300);
const geo = await page.evaluate(async () => {
  const { computePanelLayout } = await import('./src/render-panels.js');
  const { LEVELS } = await import('./src/level-catalog.js');
  const r = document.getElementById('play-canvas').getBoundingClientRect();
  return { rect: { x: r.left, y: r.top }, layout: computePanelLayout(r.width, r.height), diffs: LEVELS[0].scene.DIFFERENCES };
});
const toPage = (panel, nx, ny) => ({
  x: geo.rect.x + geo.layout.panels[panel].x + nx * geo.layout.size,
  y: geo.rect.y + geo.layout.panels[panel].y + ny * geo.layout.size,
});
const counter = () => page.textContent('#hud-left-count');
check((await counter()) === '5', `level 1 starts with 5 left (got ${await counter()})`);
const d0 = toPage('left', geo.diffs[0].x, geo.diffs[0].y);
await page.mouse.click(d0.x, d0.y);
await page.waitForTimeout(150);
check((await counter()) === '4', `mouse click on a difference: counter 5 -> ${await counter()}`);
const before = await page.evaluate(() => window.__game.state.timeLeft);
const wrong = toPage('right', 0.62, 0.95);
await page.mouse.click(wrong.x, wrong.y);
await page.waitForTimeout(100);
const after = await page.evaluate(() => window.__game.state);
check(before - after.timeLeft >= 9.5, `wrong click costs 10 s (${before.toFixed(1)} -> ${after.timeLeft.toFixed(1)})`);
check(after.left === 4 && after.streak === 0, `wrong click keeps counter at 4 and resets streak (${after.left}, ×${after.streak})`);
// keyboard: move crosshair onto difference 1 and press Enter
await page.evaluate((d) => window.__game.setCursor('right', d.x, d.y, 'keys'), geo.diffs[1]);
await page.keyboard.press('Enter');
await page.waitForTimeout(100);
check((await counter()) === '3', `Enter at the crosshair marks a difference (counter ${await counter()})`);
await page.keyboard.press('h');
check((await page.evaluate(() => window.__game.state.hintsLeft)) === 2, 'H spends a hint');
await page.keyboard.press('h');
check((await page.evaluate(() => window.__game.state.hintsLeft)) === 2, 'second H while a hint is live is not charged');
await page.keyboard.press('p');
check((await page.evaluate(() => window.__game.state.phase)) === 'paused', 'P pauses');
await page.keyboard.press('p');
for (const i of [2, 3, 4]) await page.evaluate((k) => window.__game.markDifference(k), i);
await page.waitForTimeout(1300);
check(await page.isVisible('.overlay-card .star-row'), 'finding all five opens the level-complete card with stars');

check(errors.length === 0, `no console errors${errors.length ? ': ' + errors.join(' | ') : ''}`);
await browser.close();
server.close();
console.log(failures.length ? `\n${failures.length} FAILED` : '\nALL PASSED');
process.exitCode = failures.length ? 1 : 0;
