// The heads-up display: the big "N LEFT" counter, found pips, timer bar, score, streak flame,
// hint / pause / mute buttons, the found-differences strip and floating score pops.

const $ = (id) => document.getElementById(id);

export function createHud(handlers) {
  const el = {
    root: $('hud'), level: $('hud-level'), tier: $('hud-tier'), count: $('hud-left-count'), word: $('hud-left-word'),
    pips: $('hud-pips'), timerFill: $('hud-timer-fill'), timerText: $('hud-timer-text'), timerBar: $('hud-timer'),
    score: $('hud-score'), streak: $('hud-streak'), streakCount: $('hud-streak-count'),
    hint: $('hud-hint'), hintCount: $('hud-hint-count'), pause: $('hud-pause'), mute: $('hud-mute'),
    strip: $('found-strip'), pops: $('pop-layer'),
  };
  el.hint.addEventListener('click', handlers.onHint);
  el.pause.addEventListener('click', handlers.onPause);
  el.mute.addEventListener('click', handlers.onMute);
  let lastLeft = -1;
  let lastStripKey = '';
  let lastPipKey = '';

  function renderHud(state) {
    const total = state.differences.length;
    const left = total - state.found.size;
    el.level.textContent = `${state.levelIndex + 1}. ${state.levelName}`;
    el.tier.textContent = `${state.tier} · ${total} differences`;
    el.count.textContent = left === 0 ? '✓' : String(left);
    el.word.textContent = left === 0 ? 'ALL FOUND' : 'LEFT';
    el.count.parentElement.classList.toggle('done', left === 0);
    if (left !== lastLeft) {
      if (lastLeft !== -1 && left < lastLeft) bumpElement(el.count.parentElement);
      lastLeft = left;
    }
    const pipKey = `${total}:${state.found.size}`;
    if (pipKey !== lastPipKey) {
      el.pips.replaceChildren(...state.differences.map((d) => {
        const pip = document.createElement('span');
        pip.className = state.found.has(d.id) ? 'pip found' : 'pip';
        return pip;
      }));
      lastPipKey = pipKey;
    }
    const frac = Math.max(0, state.timeLeft / state.timeLimit);
    el.timerFill.style.width = `${(frac * 100).toFixed(2)}%`;
    el.timerText.textContent = formatClock(state.timeLeft);
    el.timerBar.classList.toggle('urgent', state.timeLeft <= 30);
    el.score.textContent = state.score.toLocaleString('en-US');
    el.streakCount.textContent = `×${state.streak}`;
    el.streak.classList.toggle('hot', state.streak >= 2);
    el.hintCount.textContent = String(state.hintsLeft);
    el.hint.disabled = state.hintsLeft <= 0;
    el.mute.textContent = state.muted ? 'SOUND OFF' : 'SOUND ON';
    el.mute.classList.toggle('off', state.muted);
    renderFoundStrip(state);
  }

  function renderFoundStrip(state) {
    const key = [...state.found.keys()].join('|') + state.differences.length;
    if (key === lastStripKey) return;
    lastStripKey = key;
    const chips = state.differences
      .filter((d) => state.found.has(d.id))
      .sort((a, b) => state.found.get(a.id) - state.found.get(b.id))
      .map((d) => chip(`✓ ${d.label}`, 'chip found'));
    const unfound = state.differences.length - state.found.size;
    for (let i = 0; i < unfound; i++) chip('?', 'chip unknown', chips);
    el.strip.replaceChildren(...chips);
  }

  function chip(text, cls, into) {
    const c = document.createElement('span');
    c.className = cls;
    c.textContent = text;
    if (into) into.push(c);
    return c;
  }

  /** Floating "+150" text rising from a screen point (CSS pixels relative to the stage). */
  function popScore(text, x, y, kind = 'good') {
    const p = document.createElement('div');
    p.className = `score-pop ${kind}`;
    p.textContent = text;
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    el.pops.appendChild(p);
    setTimeout(() => p.remove(), 1100);
  }

  function resetHudCache() { lastLeft = -1; lastStripKey = ''; lastPipKey = ''; }

  return { renderHud, popScore, resetHudCache, root: el.root };
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function bumpElement(node) {
  node.classList.remove('bump');
  void node.offsetWidth;
  node.classList.add('bump');
}
