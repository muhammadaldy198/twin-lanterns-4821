// Boot and game state machine: menu -> playing <-> paused -> complete | timeup.
// Owns the round state (found differences, timer, streak, score, hints) and the frame loop.
import { LEVELS, HINTS_PER_LEVEL, MISS_PENALTY_SECONDS, levelDifferences } from './level-catalog.js';
import { createPanelRenderer } from './render-panels.js';
import { createInputController, findDifferenceAt } from './input-marking.js';
import { createHud } from './hud-counter.js';
import { createAudio } from './audio-chimes.js';
import {
  HINT_COST, scoreForFind, scoreBreakdown, rateLevelStars, loadProgress, saveLevelResult, saveMutedSetting,
} from './level-progress.js';
import { renderLevelMap, showScreen } from './menu-screen.js';
import { showPauseCard, showLevelCompleteCard, showTimeUpCard, hideOverlay, isOverlayOpen } from './overlay-screens.js';

const progress = loadProgress();
const audio = createAudio();
audio.setMuted(progress.muted);

const state = {
  phase: 'menu', levelIndex: null, levelName: '', tier: '', differences: [], found: new Map(), misses: [],
  hint: null, hintsLeft: HINTS_PER_LEVEL, hintsUsed: 0, missCount: 0, streak: 0, bestStreak: 0,
  score: 0, findPoints: 0, timeLeft: 0, timeLimit: 1, shakeAt: 0, cursor: null, magnifier: false,
  muted: progress.muted,
};

const canvas = document.getElementById('play-canvas');
const renderer = createPanelRenderer(canvas);
const hud = createHud({ onHint: useHint, onPause: togglePause, onMute: toggleMute });
const input = createInputController(canvas, renderer, {
  isPlaying: () => state.phase === 'playing',
  onMark: markAt,
  onHint: useHint,
  onPause: togglePause,
  onMute: toggleMute,
  onConfirm: () => document.querySelector('#overlay:not([hidden]) .btn.primary')?.click(),
});
state.cursor = input.cursor;

function startLevel(levelIndex) {
  const level = LEVELS[levelIndex];
  Object.assign(state, {
    phase: 'playing', levelIndex, levelName: level.name, tier: level.tier, differences: levelDifferences(levelIndex),
    found: new Map(), misses: [], hint: null, hintsLeft: HINTS_PER_LEVEL, hintsUsed: 0, missCount: 0,
    streak: 0, bestStreak: 0, score: 0, findPoints: 0, timeLeft: level.seconds, timeLimit: level.seconds, shakeAt: 0,
  });
  document.body.style.setProperty('--level-accent', level.accent);
  hideOverlay();
  showScreen('play');
  hud.resetHudCache();
  renderer.resizeToStage();
  input.placeCursor('left', 0.5, 0.5, 'keys');
  input.cursor.visible = false;
  audio.startAmbientPad(levelIndex);
  hud.renderHud(state);
}

/** A click or Enter on either picture at panel coordinates (0..1). */
function markAt(panel, nx, ny) {
  if (state.phase !== 'playing') return;
  const result = findDifferenceAt(state.differences, state.found, nx, ny);
  if (result.hit) registerFind(result.hit, panel);
  else if (result.miss) registerMiss(panel, nx, ny);
}

function registerFind(diff, panel) {
  const now = performance.now();
  state.found.set(diff.id, now);
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  const points = scoreForFind(state.streak);
  state.findPoints += points;
  state.score += points;
  if (state.hint?.id === diff.id) state.hint = null;
  audio.playFoundChime(state.streak);
  const p = renderer.layout.panels[panel];
  const size = renderer.layout.size;
  hud.popScore(state.streak >= 2 ? `+${points}  streak ×${state.streak}` : `+${points}`, p.x + diff.x * size, p.y + diff.y * size - diff.r * size, 'good');
  if (state.found.size === state.differences.length) setTimeout(finishLevel, 900);
}

function registerMiss(panel, nx, ny) {
  const now = performance.now();
  state.misses.push({ panel, nx, ny, at: now });
  state.misses = state.misses.filter((m) => now - m.at < 1000);
  state.missCount += 1;
  state.streak = 0;
  state.timeLeft = Math.max(0, state.timeLeft - MISS_PENALTY_SECONDS);
  state.shakeAt = now;
  audio.playMissBuzz();
}

function useHint() {
  if (state.phase !== 'playing' || state.hintsLeft <= 0) return;
  if (state.hint && !state.found.has(state.hint.id)) return; // one live hint at a time, no double charge
  const unfound = state.differences.filter((d) => !state.found.has(d.id));
  if (unfound.length === 0) return;
  const pick = unfound[(state.hintsUsed * 7 + state.found.size * 3) % unfound.length];
  state.hint = { id: pick.id, at: performance.now() };
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - HINT_COST);
  audio.playHintShimmer();
  const p = renderer.layout.panels.right;
  hud.popScore(`hint −${HINT_COST}`, p.x + pick.x * renderer.layout.size, p.y + pick.y * renderer.layout.size, 'hint');
}

function togglePause() {
  if (state.phase === 'playing') {
    state.phase = 'paused';
    audio.playClick();
    showPauseCard({ onResume: togglePause, onMenu: goToMenu });
  } else if (state.phase === 'paused') {
    state.phase = 'playing';
    audio.playClick();
    hideOverlay();
  }
}

function toggleMute() {
  state.muted = !state.muted;
  audio.setMuted(state.muted);
  saveMutedSetting(progress, state.muted);
  hud.renderHud(state);
}

function finishLevel() {
  if (state.phase !== 'playing') return;
  state.phase = 'complete';
  audio.stopAmbientPad();
  audio.playLevelFanfare();
  const breakdown = scoreBreakdown({ findPoints: state.findPoints, timeLeft: state.timeLeft, misses: state.missCount, hintsUsed: state.hintsUsed });
  const stars = rateLevelStars({ timeLeft: state.timeLeft, timeLimit: state.timeLimit, misses: state.missCount, hintsUsed: state.hintsUsed });
  state.score = breakdown.total;
  const newBest = saveLevelResult(progress, state.levelIndex, stars, breakdown.total);
  const hasNext = state.levelIndex < LEVELS.length - 1;
  showLevelCompleteCard({
    levelName: state.levelName, stars, breakdown, newBest, hasNext,
    onNext: () => startLevel(state.levelIndex + 1), onRetry: () => startLevel(state.levelIndex), onMenu: goToMenu,
  });
}

function timeUp() {
  state.phase = 'timeup';
  audio.stopAmbientPad();
  audio.playTimeUp();
  showTimeUpCard({
    levelName: state.levelName, found: state.found.size, total: state.differences.length,
    onRetry: () => startLevel(state.levelIndex), onMenu: goToMenu,
  });
}

function goToMenu() {
  state.phase = 'menu';
  audio.stopAmbientPad();
  hideOverlay();
  renderLevelMap(progress, (i) => { audio.unlock(); audio.playClick(); startLevel(i); });
  showScreen('menu');
}

let lastFrame = performance.now();
let lastTickSecond = -1;
function frameLoop(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.phase === 'playing') {
    input.stepKeyboardCursor(dt);
    state.timeLeft -= dt;
    const sec = Math.ceil(state.timeLeft);
    if (sec <= 10 && sec !== lastTickSecond && sec > 0) { lastTickSecond = sec; audio.playLowTimeTick(); }
    if (state.timeLeft <= 0) { state.timeLeft = 0; timeUp(); }
  }
  state.magnifier = state.phase === 'playing' && input.isMagnifying();
  if (state.phase !== 'menu') {
    renderer.drawFrame(state, now);
    hud.renderHud(state);
  }
  requestAnimationFrame(frameLoop);
}

window.addEventListener('resize', () => { if (state.phase !== 'menu') renderer.resizeToStage(); });
document.getElementById('menu-play').addEventListener('click', () => { audio.unlock(); startLevel(firstUnplayedLevel()); });
document.getElementById('hud-menu').addEventListener('click', () => { if (state.phase === 'playing') togglePause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && state.phase === 'playing') togglePause(); });

function firstUnplayedLevel() {
  const i = LEVELS.findIndex((_, k) => !(progress.best[k]?.stars > 0));
  return i === -1 ? 0 : i;
}

// State-setup hooks for automated screenshots and smoke tests. They drive the same functions as real input.
window.__game = {
  startLevel,
  markDifference(index, panel = 'right') {
    const d = state.differences[index];
    markAt(panel, d.x, d.y);
  },
  clickAt: markAt,
  useHint,
  goToMenu,
  setCursor: (panel, nx, ny, mode = 'mouse') => input.placeCursor(panel, nx, ny, mode),
  setMagnifier: (on) => input.setMagnifierHeld(on),
  setClock: (seconds) => { state.timeLeft = Math.min(state.timeLimit, Math.max(0, seconds)); },
  get state() { return { phase: state.phase, left: state.differences.length - state.found.size, score: state.score, timeLeft: state.timeLeft, streak: state.streak, hintsLeft: state.hintsLeft }; },
  isOverlayOpen,
};

goToMenu();
requestAnimationFrame(frameLoop);
