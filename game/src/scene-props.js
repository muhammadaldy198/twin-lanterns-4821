// Shared drawing kit for every scene: a seeded random source, ink outlines and the small props
// (lanterns, birds, crates, signs, trees, people...) the illustrations are built from.
// Scenes draw in a 1000 x 1000 unit space; drawScene() scales it to the panel size.

export const INK = '#2a1a3a';
export const SCENE_UNITS = 1000;

/** Deterministic random numbers so both panels draw the same background detail. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Sets up the 1000-unit drawing space and clips to the panel. */
export function beginSceneSpace(ctx, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();
  ctx.scale(w / SCENE_UNITS, h / SCENE_UNITS);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
}

export function endSceneSpace(ctx) {
  ctx.restore();
}

export function inkStroke(ctx, width = 3, color = INK) {
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}

export function fillAndInk(ctx, fill, width = 3) {
  ctx.fillStyle = fill;
  ctx.fill();
  inkStroke(ctx, width);
}

export function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function fillSkyGradient(ctx, stops, top = 0, bottom = SCENE_UNITS) {
  const g = ctx.createLinearGradient(0, top, 0, bottom);
  stops.forEach(([at, color]) => g.addColorStop(at, color));
  ctx.fillStyle = g;
  ctx.fillRect(0, top, SCENE_UNITS, bottom - top);
}

export function drawSoftGlow(ctx, x, y, r, color, alpha = 0.5) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

/** Twinkling dots; draws the same field for the same rng state. */
export function drawStarField(ctx, rng, count, yMax, color = '#fff6d8') {
  for (let i = 0; i < count; i++) {
    const x = rng() * SCENE_UNITS;
    const y = rng() * yMax;
    const r = 0.8 + rng() * 2.2;
    ctx.globalAlpha = 0.45 + rng() * 0.55;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawSparkleStar(ctx, x, y, s, color = '#fff3b0') {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? s : s * 0.32;
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function drawMoon(ctx, x, y, r, crescentCut = 0, sky = '#1b1240') {
  drawSoftGlow(ctx, x, y, r * 3, '#fff4c2', 0.35);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  fillAndInk(ctx, '#fff1b8', 3);
  ctx.fillStyle = 'rgba(214,190,120,0.55)';
  [[-0.3, -0.2, 0.18], [0.25, 0.15, 0.13], [-0.05, 0.4, 0.1]].forEach(([dx, dy, rr]) => {
    ctx.beginPath();
    ctx.arc(x + dx * r, y + dy * r, rr * r, 0, Math.PI * 2);
    ctx.fill();
  });
  if (crescentCut > 0) {
    ctx.beginPath();
    ctx.arc(x + r * crescentCut, y - r * 0.15, r * 0.95, 0, Math.PI * 2);
    ctx.fillStyle = sky;
    ctx.fill();
  }
}

/** Sagging string from (x1,y1) to (x2,y2); returns a function giving the point at t in 0..1. */
export function drawHangingString(ctx, x1, y1, x2, y2, sag, color = INK) {
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2 + sag;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = color;
  ctx.stroke();
  return (t) => ({
    x: (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2,
    y: (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2,
  });
}

/** Triangle flags along a string; colorOf(i) picks each flag's colour, null skips it. */
export function drawBuntingFlags(ctx, along, count, size, colorOf) {
  for (let i = 0; i < count; i++) {
    const color = colorOf(i);
    if (!color) continue;
    const p = along((i + 0.5) / count);
    ctx.beginPath();
    ctx.moveTo(p.x - size * 0.55, p.y);
    ctx.lineTo(p.x + size * 0.55, p.y);
    ctx.lineTo(p.x, p.y + size * 1.15);
    ctx.closePath();
    fillAndInk(ctx, color, 2);
  }
}

export function drawPaperLantern(ctx, x, y, s, color, glow = true) {
  if (glow) drawSoftGlow(ctx, x, y + s * 0.9, s * 2.6, color, 0.45);
  ctx.beginPath();
  ctx.moveTo(x, y - s * 0.4);
  ctx.lineTo(x, y);
  inkStroke(ctx, 2);
  ctx.beginPath();
  ctx.ellipse(x, y + s * 0.9, s * 0.78, s * 0.85, 0, 0, Math.PI * 2);
  fillAndInk(ctx, color, 3);
  ctx.strokeStyle = 'rgba(42,26,58,0.45)';
  ctx.lineWidth = 1.8;
  for (const k of [-0.4, 0, 0.4]) {
    ctx.beginPath();
    ctx.ellipse(x, y + s * 0.9, Math.abs(k) * s * 0.78 + 0.5, s * 0.85, 0, -Math.PI / 2, Math.PI / 2, k < 0);
    ctx.stroke();
  }
  ctx.fillStyle = '#3b2a1a';
  ctx.fillRect(x - s * 0.35, y + s * 0.02, s * 0.7, s * 0.14);
  ctx.fillRect(x - s * 0.35, y + s * 1.66, s * 0.7, s * 0.14);
  ctx.beginPath();
  ctx.moveTo(x, y + s * 1.8);
  ctx.lineTo(x, y + s * 2.2);
  ctx.strokeStyle = '#e8b04a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x - s * 0.3, y + s * 0.6, s * 0.12, s * 0.3, 0.2, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fill();
}

export function drawBird(ctx, x, y, s, color = INK) {
  ctx.beginPath();
  ctx.moveTo(x - s, y - s * 0.3);
  ctx.quadraticCurveTo(x - s * 0.45, y - s * 0.75, x, y);
  ctx.quadraticCurveTo(x + s * 0.45, y - s * 0.75, x + s, y - s * 0.3);
  ctx.lineWidth = Math.max(2, s * 0.22);
  ctx.strokeStyle = color;
  ctx.stroke();
}

export function drawWindowPane(ctx, x, y, w, h, lit, frame = '#5a3b2a', litColor = '#ffd97a') {
  if (lit) drawSoftGlow(ctx, x + w / 2, y + h / 2, Math.max(w, h) * 1.1, litColor, 0.35);
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  fillAndInk(ctx, lit ? litColor : '#2c2f55', 3);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  inkStroke(ctx, 2.5, frame);
}

export function drawCrate(ctx, x, y, w, h, color = '#b8793f') {
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  fillAndInk(ctx, color, 3);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y + h);
  ctx.moveTo(x + w, y);
  ctx.lineTo(x, y + h);
  inkStroke(ctx, 2, 'rgba(42,26,58,0.55)');
  ctx.beginPath();
  ctx.rect(x + 4, y + 4, w - 8, h - 8);
  inkStroke(ctx, 1.5, 'rgba(42,26,58,0.35)');
}

export function drawBarrel(ctx, x, y, w, h, color = '#9a5a2e') {
  ctx.beginPath();
  ctx.moveTo(x + w * 0.1, y);
  ctx.quadraticCurveTo(x - w * 0.05, y + h / 2, x + w * 0.1, y + h);
  ctx.lineTo(x + w * 0.9, y + h);
  ctx.quadraticCurveTo(x + w * 1.05, y + h / 2, x + w * 0.9, y);
  ctx.closePath();
  fillAndInk(ctx, color, 3);
  ctx.strokeStyle = '#3b2b2b';
  ctx.lineWidth = 3;
  for (const k of [0.22, 0.78]) {
    ctx.beginPath();
    ctx.moveTo(x + w * 0.04, y + h * k);
    ctx.lineTo(x + w * 0.96, y + h * k);
    ctx.stroke();
  }
}

/** Shop awning with alternating stripes and a scalloped hem. */
export function drawStripedAwning(ctx, x, y, w, h, colorA, colorB, stripes) {
  const sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * sw, y);
    ctx.lineTo(x + (i + 1) * sw, y);
    ctx.lineTo(x + (i + 1) * sw, y + h);
    ctx.arc(x + (i + 0.5) * sw, y + h, sw / 2, 0, Math.PI);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.fill();
    inkStroke(ctx, 2.5);
  }
}

export function drawSignBoard(ctx, x, y, w, h, text, bg, fg, fontSize = h * 0.55) {
  roundRectPath(ctx, x, y, w, h, Math.min(10, h / 3));
  fillAndInk(ctx, bg, 3);
  ctx.fillStyle = fg;
  ctx.font = `900 ${fontSize}px "Trebuchet MS", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2 + 1);
}

/** Arrow-shaped signpost board; dir = 1 points right, -1 points left. */
export function drawArrowSign(ctx, x, y, w, h, dir, color, text) {
  const tip = h * 0.6;
  ctx.beginPath();
  if (dir > 0) {
    ctx.moveTo(x, y);
    ctx.lineTo(x + w - tip, y);
    ctx.lineTo(x + w, y + h / 2);
    ctx.lineTo(x + w - tip, y + h);
    ctx.lineTo(x, y + h);
  } else {
    ctx.moveTo(x + w, y);
    ctx.lineTo(x + tip, y);
    ctx.lineTo(x, y + h / 2);
    ctx.lineTo(x + tip, y + h);
    ctx.lineTo(x + w, y + h);
  }
  ctx.closePath();
  fillAndInk(ctx, color, 3);
  ctx.fillStyle = '#fff7e0';
  ctx.font = `900 ${h * 0.5}px "Trebuchet MS", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2 + (dir > 0 ? -tip * 0.3 : tip * 0.3), y + h / 2 + 1);
}

export function drawPineTree(ctx, x, y, h, color = '#1f5a4a', ink = true) {
  const w = h * 0.55;
  ctx.fillStyle = '#5b3a24';
  ctx.fillRect(x - h * 0.04, y - h * 0.12, h * 0.08, h * 0.12);
  for (let i = 0; i < 3; i++) {
    const top = y - h + i * h * 0.25;
    const bw = w * (0.55 + i * 0.22);
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x + bw / 2, top + h * 0.45);
    ctx.lineTo(x - bw / 2, top + h * 0.45);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (ink) inkStroke(ctx, 2.5);
  }
}

export function drawPennantFlag(ctx, x, y, poleH, s, color, dir = 1) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - poleH);
  inkStroke(ctx, 3);
  ctx.beginPath();
  ctx.moveTo(x, y - poleH);
  ctx.lineTo(x + dir * s * 1.6, y - poleH + s * 0.45);
  ctx.lineTo(x, y - poleH + s * 0.9);
  ctx.closePath();
  fillAndInk(ctx, color, 2.5);
}

export function drawSittingCat(ctx, x, y, s, color = '#ef9a4a', tailDir = 1) {
  ctx.beginPath();
  ctx.moveTo(x + tailDir * s * 0.45, y - s * 0.1);
  ctx.quadraticCurveTo(x + tailDir * s * 1.1, y - s * 0.1, x + tailDir * s * 0.9, y - s * 0.7);
  ctx.lineWidth = s * 0.16;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x, y - s * 0.45, s * 0.48, s * 0.5, 0, 0, Math.PI * 2);
  fillAndInk(ctx, color, 2.5);
  ctx.beginPath();
  ctx.arc(x, y - s * 1.08, s * 0.34, 0, Math.PI * 2);
  fillAndInk(ctx, color, 2.5);
  ctx.beginPath();
  ctx.moveTo(x - s * 0.3, y - s * 1.22);
  ctx.lineTo(x - s * 0.22, y - s * 1.55);
  ctx.lineTo(x - s * 0.05, y - s * 1.36);
  ctx.moveTo(x + s * 0.3, y - s * 1.22);
  ctx.lineTo(x + s * 0.22, y - s * 1.55);
  ctx.lineTo(x + s * 0.05, y - s * 1.36);
  fillAndInk(ctx, color, 2.5);
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(x - s * 0.12, y - s * 1.1, s * 0.05, 0, Math.PI * 2);
  ctx.arc(x + s * 0.12, y - s * 1.1, s * 0.05, 0, Math.PI * 2);
  ctx.fill();
}

/** A simple rounded villager; hatColor null for none. */
export function drawVillager(ctx, x, y, s, bodyColor, hatColor = null, skin = '#f2c39b') {
  ctx.beginPath();
  ctx.moveTo(x - s * 0.45, y);
  ctx.quadraticCurveTo(x - s * 0.5, y - s * 0.9, x, y - s * 0.95);
  ctx.quadraticCurveTo(x + s * 0.5, y - s * 0.9, x + s * 0.45, y);
  ctx.closePath();
  fillAndInk(ctx, bodyColor, 2.5);
  ctx.beginPath();
  ctx.arc(x, y - s * 1.18, s * 0.28, 0, Math.PI * 2);
  fillAndInk(ctx, skin, 2.5);
  if (hatColor) {
    ctx.beginPath();
    ctx.moveTo(x - s * 0.42, y - s * 1.28);
    ctx.lineTo(x + s * 0.42, y - s * 1.28);
    ctx.lineTo(x, y - s * 1.7);
    ctx.closePath();
    fillAndInk(ctx, hatColor, 2.5);
  }
}

export function drawBalloon(ctx, x, y, s, color, withString = true) {
  if (withString) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 1.1);
    ctx.bezierCurveTo(x - s * 0.4, y + s * 1.8, x + s * 0.4, y + s * 2.3, x, y + s * 3);
    inkStroke(ctx, 1.8);
  }
  ctx.beginPath();
  ctx.ellipse(x, y, s * 0.8, s, 0, 0, Math.PI * 2);
  fillAndInk(ctx, color, 2.5);
  ctx.beginPath();
  ctx.moveTo(x - s * 0.15, y + s * 1.12);
  ctx.lineTo(x + s * 0.15, y + s * 1.12);
  ctx.lineTo(x, y + s * 0.96);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x - s * 0.3, y - s * 0.35, s * 0.15, s * 0.28, 0.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fill();
}

export function drawFlowerPot(ctx, x, y, s, potColor, flowerColor) {
  ctx.strokeStyle = '#2f7a3e';
  ctx.lineWidth = 3;
  [[-0.35, -1.1], [0, -1.35], [0.35, -1.05]].forEach(([dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(x, y - s * 0.5);
    ctx.lineTo(x + dx * s, y + dy * s);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + dx * s, y + dy * s, s * 0.2, 0, Math.PI * 2);
    fillAndInk(ctx, flowerColor, 2);
    ctx.beginPath();
    ctx.arc(x + dx * s, y + dy * s, s * 0.07, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe36b';
    ctx.fill();
  });
  ctx.beginPath();
  ctx.moveTo(x - s * 0.45, y - s * 0.55);
  ctx.lineTo(x + s * 0.45, y - s * 0.55);
  ctx.lineTo(x + s * 0.33, y);
  ctx.lineTo(x - s * 0.33, y);
  ctx.closePath();
  fillAndInk(ctx, potColor, 2.5);
}

/** Wobbly hand-cut cobblestones / bricks; rng keeps it identical in both panels. */
export function drawCobbles(ctx, rng, top, bottom, base, light) {
  ctx.fillStyle = base;
  ctx.fillRect(0, top, SCENE_UNITS, bottom - top);
  for (let row = 0; top + row * 34 < bottom; row++) {
    const y = top + row * 34 + 6;
    for (let x = (row % 2) * -30; x < SCENE_UNITS; x += 60 + rng() * 10) {
      roundRectPath(ctx, x + 3, y, 52, 26, 10);
      ctx.fillStyle = rng() > 0.5 ? light : base;
      ctx.fill();
      inkStroke(ctx, 1.5, 'rgba(42,26,58,0.35)');
    }
  }
}
