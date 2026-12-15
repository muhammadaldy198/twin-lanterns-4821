// The title screen: a map of the six scene cards with live thumbnails, best stars and locks.
import { LEVELS, ORIGINAL_VARIANT } from './level-catalog.js';
import { isLevelUnlocked, totalStars } from './level-progress.js';

const THUMB_PX = 300;
const thumbCache = new Map();

function sceneThumbnail(levelIndex) {
  if (!thumbCache.has(levelIndex)) {
    const c = document.createElement('canvas');
    c.width = THUMB_PX;
    c.height = THUMB_PX;
    LEVELS[levelIndex].scene.drawScene(c.getContext('2d'), THUMB_PX, THUMB_PX, ORIGINAL_VARIANT);
    thumbCache.set(levelIndex, c);
  }
  return thumbCache.get(levelIndex);
}

export function starString(stars) {
  return '★'.repeat(stars) + '☆'.repeat(3 - stars);
}

export function renderLevelMap(progress, onPickLevel) {
  const grid = document.getElementById('level-grid');
  const cards = LEVELS.map((level, i) => {
    const unlocked = isLevelUnlocked(progress, i);
    const best = progress.best[i];
    const card = document.createElement('button');
    card.className = `level-card${unlocked ? '' : ' locked'}`;
    card.style.setProperty('--accent', level.accent);
    card.disabled = !unlocked;
    const thumb = document.createElement('canvas');
    thumb.width = THUMB_PX;
    thumb.height = THUMB_PX;
    thumb.className = 'level-thumb';
    thumb.getContext('2d').drawImage(sceneThumbnail(i), 0, 0);
    const info = document.createElement('div');
    info.className = 'level-info';
    info.innerHTML = `<span class="level-num">${i + 1}</span><span class="level-name">${level.name}</span>`
      + `<span class="level-meta">${level.scene.DIFFERENCES.length} differences · ${level.tier}</span>`
      + `<span class="level-stars">${unlocked ? starString(best?.stars || 0) : 'LOCKED'}</span>`;
    card.append(thumb, info);
    if (unlocked) card.addEventListener('click', () => onPickLevel(i));
    return card;
  });
  grid.replaceChildren(...cards);
  document.getElementById('menu-total-stars').textContent = `${totalStars(progress)} / ${LEVELS.length * 3} ★`;
}

export function showScreen(name) {
  document.body.dataset.screen = name;
}
