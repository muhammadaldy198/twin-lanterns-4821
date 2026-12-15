// Takes the four entry screenshots from the real game in headless Chromium (1280x800, JPEG).
// State is set up through window.__game, which calls the same marking/hint code as mouse and keys.
// Run: NODE_PATH=<dir with playwright> node take-screenshots.mjs
import { createRequire } from 'node:module';
import { statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { serveGameDir } from './tools/static-server.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = fileURLToPath(new URL('.', import.meta.url));
const MAX_BYTES = 240 * 1024;

const { server, url } = await serveGameDir(`${here}game`);
const browser = await chromium.launch();

async function openGame(progress) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.addInitScript((p) => { if (p) localStorage.setItem('twin-lanterns-progress-v1', JSON.stringify(p)); }, progress);
  await page.goto(url);
  await page.waitForSelector('.level-card');
  return page;
}

async function shoot(page, name) {
  let quality = 82;
  const path = `${here}screenshots/${name}`;
  for (;;) {
    await page.screenshot({ path, type: 'jpeg', quality });
    const bytes = statSync(path).size;
    if (bytes <= MAX_BYTES || quality <= 60) { console.log(`${name}: ${bytes} bytes, quality ${quality}`); break; }
    quality -= 4;
  }
  await page.close();
}

const pause = (page, ms) => page.waitForTimeout(ms);
const unlockedThrough = (n) => ({ best: Array.from({ length: n }, (_, i) => ({ stars: [3, 2, 3, 2, 1][i] ?? 1, score: 1500 + i * 210 })), muted: false });

// 1. cover: Bakery Window mid-hunt, 4 found with a ×4 streak, 6 left, a live hint, clock under 30 s
{
  const page = await openGame(unlockedThrough(3));
  await page.evaluate(() => window.__game.startLevel(3));
  await pause(page, 400);
  for (const i of [0, 2, 7]) {
    await page.evaluate((k) => window.__game.markDifference(k, k % 2 ? 'left' : 'right'), i);
    await pause(page, 650);
  }
  await page.evaluate(() => window.__game.setCursor('left', 0.66, 0.52));
  await page.evaluate(() => window.__game.markDifference(4, 'right'));
  await page.evaluate(() => window.__game.useHint());
  await page.evaluate(() => window.__game.setClock(27.4));
  await pause(page, 300);
  await shoot(page, '1-cover.jpg');
}

// 2. Night Market early on: 1 found, 4 left, twin magnifier held over the tea sign
{
  const page = await openGame(null);
  await page.evaluate(() => window.__game.startLevel(0));
  await pause(page, 400);
  await page.evaluate(() => window.__game.markDifference(0, 'left'));
  await pause(page, 900);
  await page.evaluate(() => { window.__game.setCursor('right', 0.44, 0.78); window.__game.setMagnifier(true); });
  await pause(page, 200);
  await shoot(page, '2-night-market.jpg');
}

// 3. the level map with saved stars on the first three scenes
{
  const page = await openGame(unlockedThrough(3));
  await pause(page, 500);
  await shoot(page, '3-menu.jpg');
}

// 4. Harbor at Dusk cleared: stars and the score breakdown over the fully marked pictures
{
  const page = await openGame(unlockedThrough(1));
  await page.evaluate(() => window.__game.startLevel(1));
  await pause(page, 400);
  for (let i = 0; i < 7; i++) {
    await page.evaluate((k) => window.__game.markDifference(k, k % 2 ? 'left' : 'right'), i);
    await pause(page, 120);
  }
  await page.waitForSelector('.overlay-card .star-row');
  await pause(page, 1400);
  await shoot(page, '4-complete.jpg');
}

await browser.close();
server.close();
