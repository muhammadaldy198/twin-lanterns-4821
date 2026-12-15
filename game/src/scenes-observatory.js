// Level 5 scene: a rooftop observatory under a starry sky, an astronomer and her telescope. Eleven differences.
import {
  INK, makeRng, beginSceneSpace, endSceneSpace, fillSkyGradient, drawStarField, drawMoon, drawSoftGlow,
  drawSittingCat, drawVillager, drawWindowPane, drawSparkleStar, drawHangingString, fillAndInk, inkStroke, roundRectPath,
} from './scene-props.js';

const DIPPER = [[560, 215], [620, 200], [680, 225], [730, 255], [745, 315], [815, 330], [820, 270]];

export const DIFFERENCES = [
  { id: 'planet-ring', x: 0.15, y: 0.14, r: 0.08, label: 'Planet lost its ring' },
  { id: 'telescope-angle', x: 0.686, y: 0.58, r: 0.115, label: 'Telescope tilted higher' },
  { id: 'shooting-star', x: 0.4, y: 0.11, r: 0.07, label: 'Extra shooting star' },
  { id: 'dipper-star', x: 0.82, y: 0.27, r: 0.05, label: 'Constellation missing a star' },
  { id: 'dome-slit', x: 0.26, y: 0.38, r: 0.075, label: 'Dome slit glows cyan' },
  { id: 'books-count', x: 0.83, y: 0.68, r: 0.06, label: 'Extra book on the stack' },
  { id: 'scarf-color', x: 0.503, y: 0.7, r: 0.05, label: 'Scarf changed colour' },
  { id: 'chimney-smoke', x: 0.09, y: 0.472, r: 0.085, label: 'Chimney stopped smoking' },
  { id: 'vane-flip', x: 0.935, y: 0.455, r: 0.075, label: 'Weather vane turned' },
  { id: 'cat-moved', x: 0.345, y: 0.915, r: 0.08, label: 'Cat moved over' },
  { id: 'mug-color', x: 0.765, y: 0.725, r: 0.04, label: 'Mug is a darker shade' },
];

export function drawScene(ctx, w, h, variant) {
  const on = (id) => variant.has(id);
  beginSceneSpace(ctx, w, h);
  drawDeepSky(ctx, on);
  drawCitySkyline(ctx);
  drawObservatoryDome(ctx, on);
  drawChimney(ctx, on);
  drawRoofDeck(ctx);
  drawTelescope(ctx, on);
  drawAstronomer(ctx, on);
  drawStarTable(ctx, on);
  drawWeatherVane(ctx, on);
  drawSittingCat(ctx, on('cat-moved') ? 375 : 310, 950, 48, '#2a2a3a', 1);
  endSceneSpace(ctx);
}

function drawDeepSky(ctx, on) {
  fillSkyGradient(ctx, [[0, '#060828'], [0.5, '#1b1e5c'], [1, '#43306e']], 0, 700);
  const rng = makeRng(61);
  for (let i = 0; i < 26; i++) {
    const t = i / 26;
    drawSoftGlow(ctx, 80 + t * 900, 470 - t * 420 + (rng() - 0.5) * 60, 70 + rng() * 40, '#8a7ad8', 0.22);
  }
  drawStarField(ctx, makeRng(67), 220, 600);
  drawMoon(ctx, 905, 95, 42);
  // ringed planet
  ctx.beginPath(); ctx.arc(150, 140, 44, 0, Math.PI * 2); fillAndInk(ctx, '#f2a65a', 3);
  ctx.beginPath(); ctx.ellipse(150, 128, 40, 8, -0.2, 0, Math.PI * 2); ctx.fillStyle = 'rgba(200,90,50,0.45)'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(150, 154, 40, 7, -0.2, 0, Math.PI * 2); ctx.fill();
  if (!on('planet-ring')) {
    ctx.beginPath(); ctx.ellipse(150, 142, 80, 17, -0.2, 0, Math.PI * 2);
    inkStroke(ctx, 9, INK); ctx.beginPath(); ctx.ellipse(150, 142, 80, 17, -0.2, 0, Math.PI * 2); inkStroke(ctx, 5, '#ffe0a8');
    ctx.beginPath(); ctx.arc(150, 140, 44, Math.PI * 1.05, Math.PI * 1.95); ctx.fillStyle = '#f2a65a'; ctx.fill();
  }
  // shooting stars
  const shootingStar = (x, y, len) => {
    const g = ctx.createLinearGradient(x, y, x - len, y - len * 0.45);
    g.addColorStop(0, '#fff6d0'); g.addColorStop(1, 'rgba(255,246,208,0)');
    ctx.strokeStyle = g; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - len, y - len * 0.45); ctx.stroke();
    drawSparkleStar(ctx, x, y, 12, '#fff6d0');
  };
  shootingStar(300, 290, 120);
  if (on('shooting-star')) shootingStar(440, 125, 90);
  // big dipper
  const stars = on('dipper-star') ? DIPPER.slice(0, 6) : DIPPER;
  ctx.strokeStyle = 'rgba(180,200,255,0.65)'; ctx.lineWidth = 2.5; ctx.setLineDash([8, 7]);
  ctx.beginPath(); stars.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
  ctx.setLineDash([]);
  stars.forEach(([x, y]) => drawSparkleStar(ctx, x, y, 16, '#fff3b0'));
}

function drawCitySkyline(ctx) {
  const rng = makeRng(71);
  const towers = [[430, 600, 70], [500, 640, 60], [570, 590, 80], [660, 630, 60], [730, 610, 75], [810, 650, 70], [880, 600, 60], [940, 640, 70]];
  towers.forEach(([x, y, wd]) => {
    ctx.beginPath(); ctx.rect(x, y, wd, 800 - y); fillAndInk(ctx, '#2a2550', 2);
    for (let yy = y + 15; yy < 790; yy += 30) {
      for (let xx = x + 10; xx < x + wd - 15; xx += 22) {
        ctx.fillStyle = rng() > 0.55 ? '#ffd97a' : '#3a3468';
        ctx.fillRect(xx, yy, 10, 14);
      }
    }
  });
}

function drawObservatoryDome(ctx, on) {
  ctx.beginPath(); ctx.rect(130, 450, 260, 350); fillAndInk(ctx, '#d8d2e8', 3.5);
  ctx.strokeStyle = 'rgba(42,26,58,0.25)'; ctx.lineWidth = 2;
  for (let y = 480; y < 800; y += 30) { ctx.beginPath(); ctx.moveTo(132, y); ctx.lineTo(388, y); ctx.stroke(); }
  drawWindowPane(ctx, 175, 560, 50, 60, true);
  drawWindowPane(ctx, 295, 560, 50, 60, false);
  roundRectPath(ctx, 225, 680, 70, 120, 30); fillAndInk(ctx, '#5a3b6a', 3);
  ctx.beginPath(); ctx.arc(260, 450, 150, Math.PI, 0); ctx.closePath(); fillAndInk(ctx, '#9aa8c8', 4);
  ctx.strokeStyle = 'rgba(42,26,58,0.3)'; ctx.lineWidth = 2.5;
  for (const a of [0.25, 0.45, 0.75]) { ctx.beginPath(); ctx.ellipse(260, 450, 150 * a, 150, 0, Math.PI, 0); ctx.stroke(); }
  const slit = on('dome-slit') ? '#5ae0f0' : '#ffd36b';
  drawSoftGlow(ctx, 260, 380, 90, slit, 0.55);
  ctx.beginPath(); ctx.moveTo(240, 450); ctx.lineTo(240, 312); ctx.quadraticCurveTo(260, 298, 280, 312); ctx.lineTo(280, 450); ctx.closePath();
  fillAndInk(ctx, slit, 3);
  ctx.beginPath(); ctx.rect(115, 444, 290, 14); fillAndInk(ctx, '#6a6a8a', 3);
}

function drawChimney(ctx, on) {
  ctx.beginPath(); ctx.rect(55, 560, 70, 240); fillAndInk(ctx, '#a8483a', 3);
  ctx.beginPath(); ctx.rect(45, 548, 90, 20); fillAndInk(ctx, '#7a3a2e', 3);
  if (!on('chimney-smoke')) {
    [[95, 520, 22], [80, 485, 27], [100, 445, 32]].forEach(([x, y, r]) => {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(210,205,230,0.75)'; ctx.fill(); inkStroke(ctx, 2, 'rgba(42,26,58,0.4)');
    });
  }
}

function drawRoofDeck(ctx) {
  ctx.beginPath(); ctx.rect(0, 800, 1000, 200); fillAndInk(ctx, '#4a3a5e', 3);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 3;
  for (let x = -200; x < 1000; x += 60) { ctx.beginPath(); ctx.moveTo(x, 1000); ctx.lineTo(x + 200, 800); ctx.stroke(); }
  ctx.beginPath(); ctx.rect(0, 790, 1000, 18); fillAndInk(ctx, '#6a5a7e', 3);
  const along = drawHangingString(ctx, 400, 795, 1000, 795, 40, '#2a1a3a');
  for (let i = 1; i < 12; i++) {
    const p = along(i / 12);
    drawSoftGlow(ctx, p.x, p.y + 6, 22, '#ffe08a', 0.7);
    ctx.beginPath(); ctx.arc(p.x, p.y + 6, 5, 0, Math.PI * 2); ctx.fillStyle = ['#ffe08a', '#ff9ac8', '#9ae0ff'][i % 3]; ctx.fill();
  }
}

function drawTelescope(ctx, on) {
  ctx.beginPath(); ctx.moveTo(640, 650); ctx.lineTo(590, 800); ctx.moveTo(640, 650); ctx.lineTo(690, 800); ctx.moveTo(640, 650); ctx.lineTo(640, 805);
  inkStroke(ctx, 7, '#3a3355');
  ctx.save();
  ctx.translate(640, 640);
  ctx.rotate(on('telescope-angle') ? -1.05 : -0.62);
  roundRectPath(ctx, -50, -24, 190, 48, 10); fillAndInk(ctx, '#d9a03a', 3.5);
  ctx.beginPath(); ctx.rect(110, -32, 40, 64); fillAndInk(ctx, '#b07a2a', 3);
  ctx.beginPath(); ctx.rect(-80, -12, 32, 24); fillAndInk(ctx, '#3a3355', 2.5);
  ctx.beginPath(); ctx.rect(10, -24, 14, 48); ctx.fillStyle = '#3a3355'; ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.arc(640, 640, 14, 0, Math.PI * 2); fillAndInk(ctx, '#3a3355', 2.5);
}

function drawAstronomer(ctx, on) {
  drawVillager(ctx, 500, 800, 110, '#3a5ab8', null, '#c99a7a');
  ctx.beginPath(); ctx.arc(500, 670, 33, Math.PI * 1.05, Math.PI * 1.95); fillAndInk(ctx, '#2a1a3a', 2);
  const scarf = on('scarf-color') ? '#3aa86a' : '#d9393a';
  roundRectPath(ctx, 470, 688, 60, 16, 7); fillAndInk(ctx, scarf, 2.5);
  ctx.beginPath(); ctx.rect(508, 698, 15, 40); fillAndInk(ctx, scarf, 2.5);
  // star chart scroll in hand
  ctx.beginPath(); ctx.rect(440, 735, 60, 40); fillAndInk(ctx, '#f4ead2', 2.5);
  ctx.fillStyle = '#3a5ab8';
  [[452, 748], [470, 760], [488, 745]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill(); });
}

function drawStarTable(ctx, on) {
  ctx.beginPath(); ctx.moveTo(735, 750); ctx.lineTo(725, 830); ctx.moveTo(905, 750); ctx.lineTo(915, 830); inkStroke(ctx, 7, '#6b3b25');
  ctx.beginPath(); ctx.rect(715, 742, 210, 16); fillAndInk(ctx, '#8a5530', 3);
  const books = [['#d9393a', 110], ['#3a7ad8', 96], ['#f2c94c', 104]];
  if (on('books-count')) books.push(['#3aa86a', 92]);
  books.forEach(([c, wd], i) => {
    ctx.beginPath(); ctx.rect(830 - wd / 2, 724 - i * 18, wd, 18); fillAndInk(ctx, c, 2.5);
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(830 - wd / 2 + 8, 731 - i * 18, wd - 30, 3);
  });
  const mug = on('mug-color') ? '#2a6a9a' : '#5aaee8';
  ctx.beginPath(); ctx.rect(748, 708, 34, 34); fillAndInk(ctx, mug, 2.5);
  ctx.beginPath(); ctx.arc(784, 724, 10, -Math.PI / 2, Math.PI / 2); inkStroke(ctx, 4);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(760, 700); ctx.quadraticCurveTo(752, 688, 762, 676); ctx.stroke();
}

function drawWeatherVane(ctx, on) {
  ctx.beginPath(); ctx.moveTo(935, 800); ctx.lineTo(935, 440); inkStroke(ctx, 5, '#3a3355');
  const d = on('vane-flip') ? -1 : 1;
  ctx.beginPath();
  ctx.moveTo(935 - d * 50, 455); ctx.lineTo(935 + d * 40, 455);
  inkStroke(ctx, 5, '#3a3355');
  ctx.beginPath(); ctx.moveTo(935 + d * 55, 455); ctx.lineTo(935 + d * 35, 442); ctx.lineTo(935 + d * 35, 468); ctx.closePath(); fillAndInk(ctx, '#f2c94c', 2.5);
  ctx.beginPath(); ctx.moveTo(935 - d * 50, 455); ctx.lineTo(935 - d * 62, 440); ctx.lineTo(935 - d * 38, 455); ctx.lineTo(935 - d * 62, 470); ctx.closePath(); fillAndInk(ctx, '#f2c94c', 2.5);
  ctx.beginPath(); ctx.arc(935, 438, 7, 0, Math.PI * 2); fillAndInk(ctx, '#f2c94c', 2);
  ctx.fillStyle = '#fff'; ctx.font = '900 20px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('N', 935, 500);
}
