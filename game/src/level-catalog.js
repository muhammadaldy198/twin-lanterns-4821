// The six levels in play order: which scene to draw, its differences, time limit and hit tolerance.
import * as nightMarket from './scenes-night-market.js';
import * as harbor from './scenes-harbor.js';
import * as forest from './scenes-forest.js';
import * as bakery from './scenes-bakery.js';
import * as observatory from './scenes-observatory.js';
import * as festival from './scenes-festival.js';

export const LEVELS = [
  { key: 'night-market', name: 'Night Market', tier: 'Bold', seconds: 120, scene: nightMarket, accent: '#f4a23a' },
  { key: 'harbor', name: 'Harbor at Dusk', tier: 'Easy', seconds: 140, scene: harbor, accent: '#ef7a5c' },
  { key: 'forest', name: 'Forest Camp', tier: 'Medium', seconds: 150, scene: forest, accent: '#5aa86a' },
  { key: 'bakery', name: 'Bakery Window', tier: 'Tricky', seconds: 170, scene: bakery, accent: '#f07aa0' },
  { key: 'observatory', name: 'Observatory Roof', tier: 'Hard', seconds: 180, scene: observatory, accent: '#8a7ad8' },
  { key: 'festival', name: 'Festival Finale', tier: 'Subtle', seconds: 190, scene: festival, accent: '#5ae0f0' },
];

export const HINTS_PER_LEVEL = 3;
export const MISS_PENALTY_SECONDS = 10;

/** Extra slack added to each difference's radius so a near miss still counts. */
export const HIT_SLACK = 0.025;

export function levelDifferences(levelIndex) {
  return LEVELS[levelIndex].scene.DIFFERENCES;
}

/** The set of difference ids the right-hand ("changed") picture applies. */
export function changedVariant(levelIndex) {
  return new Set(levelDifferences(levelIndex).map((d) => d.id));
}

export const ORIGINAL_VARIANT = new Set();
