// Scoring rules, star ratings and the saved progress (best stars and score per level) in localStorage.

const STORAGE_KEY = 'twin-lanterns-progress-v1';
export const HINT_COST = 50;

export function scoreForFind(streak) {
  return 100 + Math.min(streak - 1, 8) * 25;
}

/** End-of-level breakdown: finds already banked, plus time and accuracy bonuses. */
export function scoreBreakdown({ findPoints, timeLeft, misses, hintsUsed }) {
  const timeBonus = Math.round(Math.max(0, timeLeft) * 5);
  const accuracyBonus = misses === 0 ? 300 : misses <= 2 ? 120 : 0;
  const hintCost = hintsUsed * HINT_COST;
  return { findPoints, timeBonus, accuracyBonus, hintCost, total: Math.max(0, findPoints + timeBonus + accuracyBonus - hintCost) };
}

/** 3 stars: fast and clean; 2 stars: steady; 1 star: finished. */
export function rateLevelStars({ timeLeft, timeLimit, misses, hintsUsed }) {
  const share = timeLeft / timeLimit;
  if (share >= 0.45 && misses <= 1 && hintsUsed === 0) return 3;
  if (share >= 0.2 && misses <= 4 && hintsUsed <= 1) return 2;
  return 1;
}

export function loadProgress() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return { best: Array.isArray(raw.best) ? raw.best : [], muted: !!raw.muted };
  } catch {
    return { best: [], muted: false };
  }
}

function writeProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // storage may be disabled; progress just won't persist
  }
}

export function saveLevelResult(progress, levelIndex, stars, score) {
  const prev = progress.best[levelIndex] || { stars: 0, score: 0 };
  progress.best[levelIndex] = { stars: Math.max(prev.stars, stars), score: Math.max(prev.score, score) };
  writeProgress(progress);
  return progress.best[levelIndex].score > prev.score;
}

export function saveMutedSetting(progress, muted) {
  progress.muted = muted;
  writeProgress(progress);
}

export function isLevelUnlocked(progress, levelIndex) {
  return levelIndex === 0 || (progress.best[levelIndex - 1]?.stars ?? 0) > 0;
}

export function totalStars(progress) {
  return progress.best.reduce((sum, b) => sum + (b?.stars || 0), 0);
}
