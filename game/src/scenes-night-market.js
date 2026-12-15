// Level 1 scene: a lantern-lit night market with three stalls. Five bold differences.
import {
  INK, makeRng, beginSceneSpace, endSceneSpace, fillSkyGradient, drawStarField, drawMoon,
  drawHangingString, drawPaperLantern, drawStripedAwning, drawSignBoard, drawArrowSign,
  drawCrate, drawSittingCat, drawVillager, drawBalloon, drawCobbles, drawWindowPane,
  fillAndInk, inkStroke, drawSoftGlow, roundRectPath,
} from './scene-props.js';

const LANTERN_XS = [70, 215, 357, 500, 643, 785, 930];
const lanternY = (x) => 150 + 70 * (1 - Math.pow((x - 500) / 500, 2));

export const DIFFERENCES = [
  { id: 'teal-lantern', x: 0.357, y: 0.235, r: 0.07, label: 'Lantern turned teal' },
  { id: 'missing-cat', x: 0.12, y: 0.84, r: 0.075, label: 'Cat left the crate' },
  { id: 'flipped-arrow', x: 0.5, y: 0.775, r: 0.08, label: 'Tea sign points the other way' },
  { id: 'extra-balloon', x: 0.943, y: 0.315, r: 0.085, label: 'A fourth balloon' },
  { id: 'dark-tower-window', x: 0.15, y: 0.33, r: 0.06, label: 'Tower window went dark' },
];

export function drawScene(ctx, w, h, variant) {
  const on = (id) => variant.has(id);
  beginSceneSpace(ctx, w, h);
  drawMarketSky(ctx);
  drawRooftopSkyline(ctx, on);
  drawLanternString(ctx, on);
  drawNoodleStall(ctx);
  drawFruitStall(ctx);
  drawToyStall(ctx, on);
  drawMarketGround(ctx);
  drawMarketForeground(ctx, on);
  endSceneSpace(ctx);
}

function drawMarketSky(ctx) {
  fillSkyGradient(ctx, [[0, '#120a36'], [0.35, '#35206a'], [0.52, '#a8427a'], [0.62, '#f08a5a']], 0, 640);
  drawStarField(ctx, makeRng(11), 130, 420);
  drawMoon(ctx, 820, 110, 52);
}

function drawRooftopSkyline(ctx, on) {
  // far layer
  ctx.fillStyle = '#4a2a6e';
  [[0, 470, 140], [130, 440, 120], [250, 500, 160], [420, 455, 130], [560, 480, 150], [720, 430, 130], [860, 470, 140]]
    .forEach(([x, y, wd]) => {
      ctx.beginPath();
      ctx.moveTo(x - 20, y);
      ctx.quadraticCurveTo(x + wd / 2, y - 50, x + wd + 20, y);
      ctx.lineTo(x + wd, 640);
      ctx.lineTo(x, 640);
      ctx.closePath();
      ctx.fill();
    });
  // pagoda tower with the round window
  ctx.beginPath();
  ctx.rect(95, 280, 110, 360);
  fillAndInk(ctx, '#5b3172', 3);
  for (const [y, wd] of [[280, 170], [400, 150]]) {
    ctx.beginPath();
    ctx.moveTo(150 - wd / 2 - 15, y + 10);
    ctx.quadraticCurveTo(150, y - 45, 150 + wd / 2 + 15, y + 10);
    ctx.lineTo(150 + wd / 2 - 10, y + 22);
    ctx.lineTo(150 - wd / 2 + 10, y + 22);
    ctx.closePath();
    fillAndInk(ctx, '#7a2a4a', 3);
  }
  const lit = !on('dark-tower-window');
  if (lit) drawSoftGlow(ctx, 150, 330, 80, '#ffd36b', 0.6);
  ctx.beginPath();
  ctx.arc(150, 330, 28, 0, Math.PI * 2);
  fillAndInk(ctx, lit ? '#ffd36b' : '#241a46', 3);
  ctx.beginPath();
  ctx.moveTo(122, 330); ctx.lineTo(178, 330); ctx.moveTo(150, 302); ctx.lineTo(150, 358);
  inkStroke(ctx, 2.5, '#5a3b2a');
  // little lit windows across the skyline
  [[290, 520], [330, 520], [470, 500], [600, 520], [640, 520], [760, 480], [900, 510]].forEach(([x, y], i) => {
    drawWindowPane(ctx, x, y, 26, 30, i % 3 !== 1);
  });
}

function drawLanternString(ctx, on) {
  drawHangingString(ctx, 0, 150, 1000, 150, 140);
  const colors = ['#e8413c', '#f4a23a', '#e8413c', '#f4a23a', '#e8413c', '#f4a23a', '#e8413c'];
  LANTERN_XS.forEach((x, i) => {
    const color = i === 2 && on('teal-lantern') ? '#2fb7b0' : colors[i];
    drawPaperLantern(ctx, x, lanternY(x), 32, color);
  });
}

function drawStallFrame(ctx, x, w, wood) {
  ctx.fillStyle = wood;
  for (const px of [x + 8, x + w - 22]) {
    ctx.beginPath();
    ctx.rect(px, 470, 14, 290);
    fillAndInk(ctx, wood, 2.5);
  }
  ctx.beginPath();
  ctx.rect(x, 640, w, 120);
  fillAndInk(ctx, '#8a4f2c', 3);
  ctx.strokeStyle = 'rgba(42,26,58,0.35)';
  ctx.lineWidth = 2;
  for (let yy = 670; yy < 760; yy += 30) {
    ctx.beginPath(); ctx.moveTo(x + 6, yy); ctx.lineTo(x + w - 6, yy); ctx.stroke();
  }
}

function drawNoodleStall(ctx) {
  drawStallFrame(ctx, 30, 300, '#6b3b25');
  drawSignBoard(ctx, 70, 385, 220, 54, 'NOODLES', '#fff1d2', '#c2302c', 34);
  drawStripedAwning(ctx, 20, 440, 320, 60, '#e2403a', '#fff1d2', 8);
  // big pot with steam
  ctx.beginPath();
  ctx.moveTo(80, 560); ctx.lineTo(200, 560); ctx.lineTo(190, 640); ctx.lineTo(90, 640); ctx.closePath();
  fillAndInk(ctx, '#3d4a63', 3);
  ctx.beginPath(); ctx.ellipse(140, 560, 62, 14, 0, 0, Math.PI * 2);
  fillAndInk(ctx, '#f1d6a0', 3);
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 6;
  for (const sx of [115, 140, 165]) {
    ctx.beginPath();
    ctx.moveTo(sx, 545);
    ctx.bezierCurveTo(sx - 15, 525, sx + 15, 510, sx, 490);
    ctx.stroke();
  }
  // bowls
  [[240, 620, '#3fa3d9'], [295, 620, '#f2c94c']].forEach(([x, y, c]) => {
    ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI); ctx.closePath();
    fillAndInk(ctx, c, 3);
    ctx.beginPath(); ctx.moveTo(x - 4, y - 2); ctx.lineTo(x + 18, y - 36); ctx.moveTo(x + 6, y - 2); ctx.lineTo(x + 26, y - 32);
    inkStroke(ctx, 3, '#7a4a22');
  });
}

function drawFruitStall(ctx) {
  drawStallFrame(ctx, 355, 290, '#6b3b25');
  drawSignBoard(ctx, 420, 385, 160, 54, 'FRUIT', '#fff1d2', '#2e8b4a', 36);
  drawStripedAwning(ctx, 345, 440, 310, 60, '#3faa5c', '#fff1d2', 8);
  const pile = (cx, baseY, color, r) => {
    for (let row = 0; row < 3; row++) {
      const n = 3 - row;
      for (let i = 0; i < n; i++) {
        const x = cx + (i - (n - 1) / 2) * r * 2;
        const y = baseY - row * r * 1.7;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
        fillAndInk(ctx, color, 2.5);
        ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.25, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill();
      }
    }
  };
  pile(410, 618, '#f39a2b', 20);
  pile(500, 618, '#d9342b', 20);
  pile(590, 618, '#f5d34a', 20);
  // watermelon slices on the counter front
  [[400, 700], [470, 700], [540, 700], [610, 700]].forEach(([x, y]) => {
    ctx.beginPath(); ctx.arc(x, y, 26, Math.PI, 0); ctx.closePath();
    fillAndInk(ctx, '#3c9a4c', 2.5);
    ctx.beginPath(); ctx.arc(x, y, 20, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = '#ef5a6a'; ctx.fill();
    ctx.fillStyle = INK;
    for (const dx of [-10, 0, 10]) { ctx.beginPath(); ctx.arc(x + dx, y - 9, 2.2, 0, Math.PI * 2); ctx.fill(); }
  });
}

function drawToyStall(ctx, on) {
  drawStallFrame(ctx, 670, 290, '#6b3b25');
  drawSignBoard(ctx, 740, 385, 150, 54, 'TOYS', '#fff1d2', '#2a64c4', 36);
  drawStripedAwning(ctx, 660, 440, 310, 60, '#2f6fd6', '#ffd447', 8);
  // hanging masks
  [[720, '#ffffff', '#e2403a'], [800, '#ffd447', '#2f6fd6'], [880, '#f7a6c0', '#6a3fb0']].forEach(([x, face, mark]) => {
    ctx.beginPath(); ctx.moveTo(x, 500); ctx.lineTo(x, 530); inkStroke(ctx, 2);
    ctx.beginPath(); ctx.ellipse(x, 565, 30, 36, 0, 0, Math.PI * 2);
    fillAndInk(ctx, face, 3);
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.ellipse(x - 11, 558, 6, 8, 0, 0, Math.PI * 2); ctx.ellipse(x + 11, 558, 6, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, 578, 10, 0.2, Math.PI - 0.2); inkStroke(ctx, 3);
    ctx.beginPath(); ctx.arc(x - 20, 575, 5, 0, Math.PI * 2); ctx.arc(x + 20, 575, 5, 0, Math.PI * 2);
    ctx.fillStyle = mark; ctx.fill();
  });
  // spinning pinwheels on the counter
  [[720, 625], [880, 625]].forEach(([x, y], k) => {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 20); inkStroke(ctx, 3);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + k * 0.4;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * 22, y + Math.sin(a) * 22);
      ctx.lineTo(x + Math.cos(a + 0.8) * 16, y + Math.sin(a + 0.8) * 16);
      ctx.closePath();
      fillAndInk(ctx, ['#e2403a', '#ffd447', '#2f6fd6', '#3faa5c'][i], 2);
    }
  });
  // balloons tied to the right post
  ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
  const balloons = [[905, 330, '#e2403a'], [955, 360, '#ffd447'], [915, 410, '#3faa5c']];
  if (on('extra-balloon')) balloons.push([945, 290, '#b45ad6']);
  balloons.forEach(([x, y, c]) => {
    ctx.beginPath(); ctx.moveTo(x, y + 30); ctx.quadraticCurveTo(x - 10, y + 80, 945, 470); inkStroke(ctx, 1.8);
    drawBalloon(ctx, x, y, 26, c, false);
  });
}

function drawMarketGround(ctx) {
  ctx.fillStyle = '#5d3f5e';
  ctx.fillRect(0, 760, 1000, 40);
  drawCobbles(ctx, makeRng(29), 790, 1000, '#6e5470', '#7d6280');
}

function drawMarketForeground(ctx, on) {
  // crates with the cat
  drawCrate(ctx, 50, 870, 140, 110);
  drawCrate(ctx, 190, 900, 90, 80, '#c98a4b');
  if (!on('missing-cat')) drawSittingCat(ctx, 120, 872, 55, '#f0a24c', 1);
  // tea signpost
  ctx.beginPath(); ctx.rect(493, 740, 14, 240);
  fillAndInk(ctx, '#6b3b25', 2.5);
  drawArrowSign(ctx, 420, 750, 160, 56, on('flipped-arrow') ? -1 : 1, '#c2302c', 'TEA');
  drawPaperLantern(ctx, 500, 830, 22, '#f4a23a');
  // villagers strolling
  drawVillager(ctx, 330, 990, 80, '#3b7bd1', '#f0c24c');
  drawVillager(ctx, 660, 995, 90, '#c2302c', null);
  drawVillager(ctx, 735, 1000, 70, '#3faa5c', '#e2403a');
  drawVillager(ctx, 880, 990, 85, '#7a4ab8', null);
  // a paper fan on the ground
  ctx.beginPath(); ctx.moveTo(400, 960);
  ctx.arc(400, 960, 40, Math.PI * 1.15, Math.PI * 1.85); ctx.closePath();
  fillAndInk(ctx, '#f7a6c0', 2.5);
  roundRectPath(ctx, 960, 860, 30, 120, 8);
  fillAndInk(ctx, '#4a2a6e', 2.5);
}
