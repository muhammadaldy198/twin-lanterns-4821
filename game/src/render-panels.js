// Draws the two side-by-side pictures and everything layered on them: found markers, hint pulse,
// miss crosses, the keyboard crosshair, the magnifier lens and the low-time red pulse.
import { LEVELS, ORIGINAL_VARIANT, changedVariant } from './level-catalog.js';
import { makeRng } from './scene-props.js';

const PANEL_GAP = 22;
const PANEL_MARGIN = 12;
const MARK_POP_MS = 520;
const MISS_SHOW_MS = 900;
const LENS_RADIUS = 96;
const LENS_ZOOM = 2.4;

export function computePanelLayout(cssW, cssH) {
  const size = Math.floor(Math.min((cssW - PANEL_MARGIN * 2 - PANEL_GAP) / 2, cssH - PANEL_MARGIN * 2));
  const totalW = size * 2 + PANEL_GAP;
  const x0 = Math.floor((cssW - totalW) / 2);
  const y0 = Math.floor((cssH - size) / 2);
  return { size, panels: { left: { x: x0, y: y0 }, right: { x: x0 + size + PANEL_GAP, y: y0 } } };
}

/** Renders one picture into an offscreen canvas, with the paper grain both panels share. */
export function bakeSceneBitmap(levelIndex, variant, sizePx) {
  const canvas = document.createElement('canvas');
  canvas.width = sizePx;
  canvas.height = sizePx;
  const ctx = canvas.getContext('2d');
  LEVELS[levelIndex].scene.drawScene(ctx, sizePx, sizePx, variant);
  drawPaperGrain(ctx, sizePx);
  return canvas;
}

function drawPaperGrain(ctx, sizePx) {
  const rng = makeRng(97);
  ctx.save();
  for (let i = 0; i < 1400; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(rng() * sizePx, rng() * sizePx, 1 + rng() * 2, 1 + rng() * 2);
  }
  const v = ctx.createRadialGradient(sizePx / 2, sizePx / 2, sizePx * 0.45, sizePx / 2, sizePx / 2, sizePx * 0.75);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(20,8,30,0.28)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, sizePx, sizePx);
  ctx.restore();
}

export function createPanelRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let layout = computePanelLayout(1, 1);
  let dpr = 1;
  let bitmaps = null;
  let bakedFor = '';

  function resizeToStage() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    layout = computePanelLayout(rect.width, rect.height);
    bakedFor = '';
  }

  function ensureBitmaps(levelIndex) {
    const key = `${levelIndex}:${layout.size}:${dpr}`;
    if (key === bakedFor) return;
    const px = Math.round(layout.size * dpr);
    bitmaps = { left: bakeSceneBitmap(levelIndex, ORIGINAL_VARIANT, px), right: bakeSceneBitmap(levelIndex, changedVariant(levelIndex), px) };
    bakedFor = key;
  }

  /** Converts a CSS-pixel point on the canvas into a panel name and 0..1 coordinates, or null. */
  function locatePanelPoint(px, py) {
    for (const name of ['left', 'right']) {
      const p = layout.panels[name];
      if (px >= p.x && px <= p.x + layout.size && py >= p.y && py <= p.y + layout.size) {
        return { panel: name, nx: (px - p.x) / layout.size, ny: (py - p.y) / layout.size };
      }
    }
    return null;
  }

  function toScreen(name, nx, ny) {
    const p = layout.panels[name];
    return { x: p.x + nx * layout.size, y: p.y + ny * layout.size };
  }

  function drawFrame(state, now) {
    const w = canvas.width / dpr, h = canvas.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (state.levelIndex == null) return;
    ensureBitmaps(state.levelIndex);
    const shake = shakeOffset(state, now);
    ctx.save();
    ctx.translate(shake, 0);
    for (const name of ['left', 'right']) drawPanelPicture(name);
    if (state.phase === 'paused') {
      for (const name of ['left', 'right']) drawPausedCover(name, now);
      ctx.restore();
      return;
    }
    for (const name of ['left', 'right']) {
      ctx.save();
      clipToPanel(name);
      drawHintPulse(state, name, now);
      drawFoundMarkers(state, name, now);
      drawMissCrosses(state, name, now);
      ctx.restore();
    }
    drawCursorAndLens(state, now);
    ctx.restore();
    drawTimePressure(state, now);
  }

  function clipToPanel(name) {
    const p = layout.panels[name];
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, layout.size, layout.size, 14);
    ctx.clip();
  }

  function drawPanelPicture(name) {
    const p = layout.panels[name];
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#1a1030';
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, layout.size, layout.size, 14);
    ctx.fill();
    ctx.restore();
    ctx.save();
    clipToPanel(name);
    ctx.drawImage(bitmaps[name], p.x, p.y, layout.size, layout.size);
    ctx.restore();
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, layout.size, layout.size, 14);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#fff1d2';
    ctx.stroke();
  }

  /** Paused: a curtain over each picture so the clock can't be cheated by studying them. */
  function drawPausedCover(name, now) {
    const p = layout.panels[name];
    ctx.save();
    clipToPanel(name);
    ctx.fillStyle = '#24163f';
    ctx.fillRect(p.x, p.y, layout.size, layout.size);
    ctx.strokeStyle = 'rgba(255,241,210,0.08)';
    ctx.lineWidth = 18;
    const drift = (now / 40) % 60;
    for (let x = -layout.size; x < layout.size * 2; x += 60) {
      ctx.beginPath();
      ctx.moveTo(p.x + x + drift, p.y);
      ctx.lineTo(p.x + x + drift - layout.size, p.y + layout.size);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFoundMarkers(state, name, now) {
    for (const d of state.differences) {
      const foundAt = state.found.get(d.id);
      if (foundAt == null) continue;
      const t = Math.min(1, (now - foundAt) / MARK_POP_MS);
      const ease = 1 - Math.pow(1 - t, 3);
      const c = toScreen(name, d.x, d.y);
      const r = Math.max(26, d.r * layout.size * 0.95);
      const ringR = r * (1.7 - 0.7 * ease);
      if (t < 1) {
        ctx.beginPath();
        ctx.arc(c.x, c.y, r * (1 + t * 1.2), 0, Math.PI * 2);
        ctx.lineWidth = 6 * (1 - t);
        ctx.strokeStyle = `rgba(255,236,140,${1 - t})`;
        ctx.stroke();
        drawSparkBurst(c.x, c.y, r, t, d.id);
      }
      ctx.globalAlpha = 0.35 + 0.65 * ease;
      const glow = ctx.createRadialGradient(c.x, c.y, ringR * 0.55, c.x, c.y, ringR);
      glow.addColorStop(0, 'rgba(255,216,74,0)');
      glow.addColorStop(1, 'rgba(255,216,74,0.32)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(c.x, c.y, ringR, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(c.x, c.y, ringR, 0, Math.PI * 2);
      ctx.lineWidth = 11;
      ctx.strokeStyle = 'rgba(25,10,40,0.85)';
      ctx.stroke();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#ffd84a';
      ctx.stroke();
      drawCheckBadge(c.x + ringR * 0.72, c.y - ringR * 0.72, 15 * (0.6 + 0.4 * ease));
      ctx.globalAlpha = 1;
    }
  }

  function drawCheckBadge(x, y, s) {
    ctx.beginPath();
    ctx.arc(x, y, s, 0, Math.PI * 2);
    ctx.fillStyle = '#2fbf5a';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#13261a';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - s * 0.48, y + s * 0.02);
    ctx.lineTo(x - s * 0.1, y + s * 0.42);
    ctx.lineTo(x + s * 0.52, y - s * 0.38);
    ctx.lineWidth = s * 0.3;
    ctx.strokeStyle = '#fff';
    ctx.stroke();
  }

  function drawSparkBurst(x, y, r, t, seedText) {
    const rng = makeRng(seedText.length * 131 + seedText.charCodeAt(0));
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + rng() * 0.4;
      const dist = r * (0.8 + t * (1.4 + rng()));
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * dist, y + Math.sin(a) * dist, 4 * (1 - t) + 1, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 ? `rgba(255,216,74,${1 - t})` : `rgba(255,255,255,${1 - t})`;
      ctx.fill();
    }
  }

  function drawHintPulse(state, name, now) {
    if (!state.hint) return;
    const d = state.differences.find((x) => x.id === state.hint.id);
    if (!d || state.found.has(d.id)) return;
    const c = toScreen(name, d.x, d.y);
    const pulse = (Math.sin((now - state.hint.at) / 180) + 1) / 2;
    const r = d.r * layout.size * (1.9 + pulse * 0.5);
    const g = ctx.createRadialGradient(c.x, c.y, r * 0.3, c.x, c.y, r);
    g.addColorStop(0, 'rgba(120,220,255,0)');
    g.addColorStop(1, `rgba(120,220,255,${0.18 + pulse * 0.2})`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.setLineDash([14, 10]);
    ctx.lineDashOffset = -now / 30;
    ctx.lineWidth = 5;
    ctx.strokeStyle = `rgba(140,230,255,${0.7 + pulse * 0.3})`;
    ctx.stroke();
    ctx.restore();
  }

  function drawMissCrosses(state, name, now) {
    for (const m of state.misses) {
      const age = now - m.at;
      if (age > MISS_SHOW_MS) continue;
      const k = age / MISS_SHOW_MS;
      const wobble = Math.sin(age / 25) * 7 * (1 - k);
      const c = toScreen(name, m.nx, m.ny);
      const s = 20;
      ctx.globalAlpha = 1 - k * k;
      ctx.save();
      ctx.translate(c.x + wobble, c.y);
      ctx.beginPath();
      ctx.moveTo(-s, -s); ctx.lineTo(s, s); ctx.moveTo(s, -s); ctx.lineTo(-s, s);
      ctx.lineWidth = 13; ctx.strokeStyle = 'rgba(30,0,10,0.8)'; ctx.stroke();
      ctx.lineWidth = 8; ctx.strokeStyle = '#ff3b4a'; ctx.stroke();
      if (name === m.panel) {
        ctx.font = '900 22px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 5; ctx.strokeStyle = '#2a0010';
        ctx.strokeText('-10s', 0, -s - 14 - k * 20);
        ctx.fillStyle = '#ffb0b8';
        ctx.fillText('-10s', 0, -s - 14 - k * 20);
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    }
  }

  function drawCursorAndLens(state, now) {
    const cur = state.cursor;
    if (!cur || !cur.visible) return;
    const other = cur.panel === 'left' ? 'right' : 'left';
    if (state.magnifier) {
      drawLens(state.levelIndex, cur.panel, cur.nx, cur.ny, true);
      drawLens(state.levelIndex, other, cur.nx, cur.ny, false);
      return;
    }
    drawCrosshair(toScreen(cur.panel, cur.nx, cur.ny), 1, cur.mode === 'keys', now);
    drawCrosshair(toScreen(other, cur.nx, cur.ny), 0.45, false, now);
  }

  function drawCrosshair(c, alpha, strong, now) {
    const r = strong ? 24 + Math.sin(now / 160) * 3 : 18;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      ctx.moveTo(c.x + dx * (r - 8), c.y + dy * (r - 8));
      ctx.lineTo(c.x + dx * (r + 10), c.y + dy * (r + 10));
    }
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(20,8,30,0.75)'; ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = strong ? '#ffd84a' : '#ffffff'; ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function drawLens(levelIndex, name, nx, ny, primary) {
    const c = toScreen(name, nx, ny);
    const img = bitmaps[name];
    const srcR = (LENS_RADIUS / LENS_ZOOM / layout.size) * img.width;
    ctx.save();
    ctx.beginPath();
    ctx.arc(c.x, c.y, LENS_RADIUS, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#1a1030';
    ctx.fill();
    ctx.drawImage(img, nx * img.width - srcR, ny * img.height - srcR, srcR * 2, srcR * 2, c.x - LENS_RADIUS, c.y - LENS_RADIUS, LENS_RADIUS * 2, LENS_RADIUS * 2);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(c.x, c.y, LENS_RADIUS, 0, Math.PI * 2);
    ctx.lineWidth = 10; ctx.strokeStyle = '#2a1a3a'; ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = primary ? '#ffd84a' : '#fff1d2'; ctx.stroke();
    if (primary) {
      ctx.beginPath();
      ctx.moveTo(c.x + LENS_RADIUS * 0.72, c.y + LENS_RADIUS * 0.72);
      ctx.lineTo(c.x + LENS_RADIUS * 1.12, c.y + LENS_RADIUS * 1.12);
      ctx.lineWidth = 16; ctx.strokeStyle = '#2a1a3a'; ctx.stroke();
      ctx.lineWidth = 10; ctx.strokeStyle = '#b8793f'; ctx.stroke();
    }
  }

  function shakeOffset(state, now) {
    const age = now - (state.shakeAt || -1e9);
    if (age > 360) return 0;
    return Math.sin(age / 22) * 9 * (1 - age / 360);
  }

  function drawTimePressure(state, now) {
    if (state.phase !== 'playing' || state.timeLeft > 30) return;
    const w = canvas.width / dpr, h = canvas.height / dpr;
    const pulse = (Math.sin(now / 140) + 1) / 2;
    const urgency = 1 - state.timeLeft / 30;
    const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.7);
    g.addColorStop(0, 'rgba(255,0,40,0)');
    g.addColorStop(1, `rgba(255,20,60,${0.12 + 0.25 * pulse * (0.4 + urgency)})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  return { resizeToStage, locatePanelPoint, drawFrame, get layout() { return layout; } };
}
