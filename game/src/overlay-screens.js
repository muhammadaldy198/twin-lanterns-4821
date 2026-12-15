// Modal cards over the play field: pause, level complete (stars + score breakdown) and time-up.
import { starString } from './menu-screen.js';

const overlay = () => document.getElementById('overlay');

function openCard(html, buttons) {
  const root = overlay();
  root.innerHTML = `<div class="overlay-card">${html}<div class="overlay-buttons"></div></div>`;
  const row = root.querySelector('.overlay-buttons');
  buttons.forEach(({ label, onClick, primary }) => {
    const b = document.createElement('button');
    b.className = primary ? 'btn primary' : 'btn';
    b.textContent = label;
    b.addEventListener('click', onClick);
    row.appendChild(b);
  });
  root.hidden = false;
  root.querySelector('.btn.primary')?.focus();
}

export function hideOverlay() {
  overlay().hidden = true;
  overlay().innerHTML = '';
}

export function isOverlayOpen() {
  return !overlay().hidden;
}

export function showPauseCard({ onResume, onMenu }) {
  openCard('<h2>Paused</h2><p class="overlay-sub">The clock is stopped. Pictures are hidden so no peeking.</p>', [
    { label: 'Resume', onClick: onResume, primary: true },
    { label: 'Level map', onClick: onMenu },
  ]);
}

export function showLevelCompleteCard({ levelName, stars, breakdown, newBest, hasNext, onNext, onRetry, onMenu }) {
  const row = (label, value, cls = '') => `<div class="score-row ${cls}"><span>${label}</span><b>${value}</b></div>`;
  const starsHtml = [0, 1, 2].map((i) => `<span class="big-star${i < stars ? ' lit' : ''}" style="animation-delay:${0.15 + i * 0.22}s">★</span>`).join('');
  openCard(
    `<h2>${levelName} cleared!</h2><div class="star-row" aria-label="${stars} of 3 stars">${starsHtml}</div>`
    + `<div class="score-table">${row('Differences found', `+${breakdown.findPoints}`)}${row('Time bonus', `+${breakdown.timeBonus}`)}`
    + `${row('Accuracy bonus', `+${breakdown.accuracyBonus}`)}${row('Hints used', `−${breakdown.hintCost}`)}`
    + `${row('Total', breakdown.total.toLocaleString('en-US'), 'total')}</div>`
    + (newBest ? '<p class="new-best">New best score!</p>' : `<p class="overlay-sub">${starString(stars)}</p>`),
    [
      ...(hasNext ? [{ label: 'Next level ▶', onClick: onNext, primary: true }] : [{ label: 'Back to map', onClick: onMenu, primary: true }]),
      { label: 'Replay', onClick: onRetry },
      ...(hasNext ? [{ label: 'Level map', onClick: onMenu }] : []),
    ],
  );
}

export function showTimeUpCard({ levelName, found, total, onRetry, onMenu }) {
  openCard(
    `<h2 class="danger">Time's up!</h2><p class="overlay-sub">${levelName}: you spotted ${found} of ${total}.</p>`
    + '<p class="overlay-sub">Every wrong click costs 10 seconds, so take a careful look before you tap.</p>',
    [
      { label: 'Try again', onClick: onRetry, primary: true },
      { label: 'Level map', onClick: onMenu },
    ],
  );
}
