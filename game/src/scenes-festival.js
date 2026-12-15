// Level 6 scene: the festival finale with fireworks, a ferris wheel, a circus tent and a crowd. Twelve subtle differences.
import {
  INK, makeRng, beginSceneSpace, endSceneSpace, fillSkyGradient, drawStarField, drawSoftGlow, drawSparkleStar,
  drawHangingString, drawBuntingFlags, drawVillager, drawBalloon, drawWindowPane, drawPennantFlag, drawCobbles,
  fillAndInk, inkStroke, roundRectPath,
} from './scene-props.js';

const WHEEL = { x: 230, y: 440, r: 165 };
const cabinAt = (i) => ({ x: WHEEL.x + Math.cos((i * Math.PI) / 4) * WHEEL.r, y: WHEEL.y + Math.sin((i * Math.PI) / 4) * WHEEL.r });

export const DIFFERENCES = [
  { id: 'firework-color', x: 0.52, y: 0.11, r: 0.09, label: 'Middle firework burns orange' },
  { id: 'cabin-shade', x: 0.113, y: 0.345, r: 0.05, label: 'Ferris cabin in a new shade' },
  { id: 'tent-flag-flip', x: 0.825, y: 0.34, r: 0.05, label: 'Tent flag flies the other way' },
  { id: 'clock-time', x: 0.508, y: 0.335, r: 0.05, label: 'Clock shows a later hour' },
  { id: 'bunting-shade', x: 0.72, y: 0.585, r: 0.04, label: 'One pennant is a deeper blue' },
  { id: 'balloon-string', x: 0.262, y: 0.85, r: 0.06, label: 'Balloon lost its string' },
  { id: 'hat-color', x: 0.52, y: 0.865, r: 0.055, label: 'Party hat in orange' },
  { id: 'extra-hat', x: 0.9, y: 0.865, r: 0.055, label: 'New party hat' },
  { id: 'lamp-glow', x: 0.595, y: 0.62, r: 0.075, label: 'Lamp switched off' },
  { id: 'extra-star', x: 0.65, y: 0.26, r: 0.04, label: 'Extra twinkle in the sky' },
  { id: 'tower-window', x: 0.5, y: 0.46, r: 0.065, label: 'Tower window lit' },
  { id: 'popcorn-stripes', x: 0.74, y: 0.88, r: 0.05, label: 'Popcorn box has an extra stripe' },
];

export function drawScene(ctx, w, h, variant) {
  const on = (id) => variant.has(id);
  beginSceneSpace(ctx, w, h);
  drawFireworkSky(ctx, on);
  drawFerrisWheel(ctx, on);
  drawClockTower(ctx, on);
  drawCircusTent(ctx, on);
  drawPlaza(ctx, on);
  drawFestivalBunting(ctx, on);
  drawCrowd(ctx, on);
  endSceneSpace(ctx);
}

function drawFireworkBurst(ctx, x, y, r, color, rays) {
  drawSoftGlow(ctx, x, y, r * 1.4, color, 0.45);
  ctx.strokeStyle = color; ctx.lineWidth = 4;
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3);
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 1.1, y + Math.sin(a) * r * 1.1, 4, 0, Math.PI * 2);
    ctx.fillStyle = color; ctx.fill();
  }
  ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
}

function drawFireworkSky(ctx, on) {
  fillSkyGradient(ctx, [[0, '#14082e'], [0.55, '#3a1a5e'], [1, '#7a3a7a']], 0, 760);
  drawStarField(ctx, makeRng(83), 120, 520);
  drawFireworkBurst(ctx, 190, 140, 80, '#ff6ab0', 16);
  drawFireworkBurst(ctx, 520, 110, 70, on('firework-color') ? '#ff8a3a' : '#ffd34a', 14);
  drawFireworkBurst(ctx, 840, 170, 85, '#5ae0f0', 18);
  drawFireworkBurst(ctx, 390, 250, 40, '#b07aff', 10);
  [[300, 40], [700, 60], [960, 320], [60, 300]].forEach(([x, y]) => drawSparkleStar(ctx, x, y, 11, '#fff3b0'));
  if (on('extra-star')) drawSparkleStar(ctx, 650, 260, 18, '#fff3b0');
}

function drawFerrisWheel(ctx, on) {
  const { x, y, r } = WHEEL;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 110, 760); ctx.moveTo(x, y); ctx.lineTo(x + 110, 760); inkStroke(ctx, 9, '#5a4a7a');
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); inkStroke(ctx, 8, '#f6d04a');
  ctx.beginPath(); ctx.arc(x, y, r * 0.75, 0, Math.PI * 2); inkStroke(ctx, 3, '#f6d04a');
  for (let i = 0; i < 8; i++) {
    const p = cabinAt(i);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(p.x, p.y); inkStroke(ctx, 3, '#f6d04a');
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, 5, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 ? '#fff6d0' : '#ff9ac8'; ctx.fill();
  }
  const colors = ['#e84a5a', '#3a9ad8', '#f2c94c', '#3aa86a', '#e84a5a', '#e84a5a', '#f2c94c', '#3a9ad8'];
  for (let i = 0; i < 8; i++) {
    const p = cabinAt(i);
    const c = i === 5 && on('cabin-shade') ? '#b83a7a' : colors[i];
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y + 6); inkStroke(ctx, 2.5);
    roundRectPath(ctx, p.x - 22, p.y + 6, 44, 34, 9); fillAndInk(ctx, c, 2.5);
    ctx.fillStyle = 'rgba(255,246,208,0.85)'; ctx.fillRect(p.x - 14, p.y + 12, 28, 11);
  }
  ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 2); fillAndInk(ctx, '#e84a5a', 3);
}

function drawClockTower(ctx, on) {
  ctx.beginPath(); ctx.rect(445, 270, 110, 490); fillAndInk(ctx, '#c9a0b8', 3.5);
  ctx.beginPath(); ctx.moveTo(430, 275); ctx.lineTo(500, 190); ctx.lineTo(570, 275); ctx.closePath(); fillAndInk(ctx, '#5a3a8a', 3.5);
  ctx.beginPath(); ctx.moveTo(500, 190); ctx.lineTo(500, 160); inkStroke(ctx, 3);
  ctx.beginPath(); ctx.arc(500, 330, 40, 0, Math.PI * 2); fillAndInk(ctx, '#fff6d8', 3.5);
  ctx.fillStyle = INK;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(500 + Math.cos(a) * 31, 330 + Math.sin(a) * 31, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  const hour = on('clock-time') ? 5 : 3;
  const ha = (hour / 12) * Math.PI * 2 - Math.PI / 2;
  ctx.beginPath(); ctx.moveTo(500, 330); ctx.lineTo(500 + Math.cos(ha) * 24, 330 + Math.sin(ha) * 24); inkStroke(ctx, 6);
  ctx.beginPath(); ctx.moveTo(500, 330); ctx.lineTo(500, 300); inkStroke(ctx, 3.5);
  const lit = on('tower-window');
  if (lit) drawSoftGlow(ctx, 500, 460, 60, '#ffd97a', 0.5);
  roundRectPath(ctx, 478, 425, 44, 70, 20); fillAndInk(ctx, lit ? '#ffd97a' : '#3a2a5e', 3);
  drawWindowPane(ctx, 468, 600, 28, 36, true);
  drawWindowPane(ctx, 504, 600, 28, 36, true);
}

function drawCircusTent(ctx, on) {
  const stripes = 8;
  for (let i = 0; i < stripes; i++) {
    const x1 = 650 + (i * 320) / stripes, x2 = 650 + ((i + 1) * 320) / stripes;
    ctx.beginPath(); ctx.rect(x1, 530, x2 - x1, 230);
    ctx.fillStyle = i % 2 ? '#fff1d2' : '#d9393a'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(825, 380); ctx.lineTo(x1, 530); ctx.lineTo(x2, 530); ctx.closePath();
    ctx.fillStyle = i % 2 ? '#d9393a' : '#fff1d2'; ctx.fill();
  }
  ctx.beginPath(); ctx.moveTo(825, 380); ctx.lineTo(650, 530); ctx.lineTo(650, 760); ctx.lineTo(970, 760); ctx.lineTo(970, 530); ctx.closePath(); inkStroke(ctx, 3.5);
  ctx.beginPath(); ctx.moveTo(650, 530); ctx.lineTo(970, 530); inkStroke(ctx, 3);
  ctx.beginPath(); ctx.moveTo(810, 760); ctx.lineTo(810, 640); ctx.quadraticCurveTo(810, 610, 840, 610); ctx.quadraticCurveTo(870, 610, 870, 640); ctx.lineTo(870, 760); ctx.closePath();
  fillAndInk(ctx, '#3a1a4a', 3);
  drawPennantFlag(ctx, 825, 380, 52, 16, '#5ae0f0', on('tent-flag-flip') ? -1 : 1);
  for (let i = 0; i < 9; i++) {
    const x = 660 + i * 38;
    ctx.beginPath(); ctx.arc(x, 535, 5, 0, Math.PI * 2); ctx.fillStyle = '#fff6d0'; ctx.fill();
  }
}

function drawLampPost(ctx, x, top, lit) {
  ctx.beginPath(); ctx.moveTo(x, 765); ctx.lineTo(x, top + 30); inkStroke(ctx, 7, '#2a2440');
  if (lit) drawSoftGlow(ctx, x, top + 10, 80, '#ffe08a', 0.7);
  ctx.beginPath(); ctx.arc(x, top + 10, 18, 0, Math.PI * 2); fillAndInk(ctx, lit ? '#fff1b0' : '#5a5470', 3);
  ctx.beginPath(); ctx.moveTo(x - 20, top - 6); ctx.lineTo(x + 20, top - 6); ctx.lineTo(x, top - 22); ctx.closePath(); fillAndInk(ctx, '#2a2440', 2.5);
}

function drawPlaza(ctx, on) {
  drawCobbles(ctx, makeRng(89), 760, 1000, '#5a4060', '#684c6e');
  drawLampPost(ctx, 600, 610, !on('lamp-glow'));
  // popcorn cart
  roundRectPath(ctx, 640, 900, 200, 60, 10); fillAndInk(ctx, '#d9393a', 3);
  ctx.beginPath(); ctx.arc(670, 965, 18, 0, Math.PI * 2); ctx.arc(810, 965, 18, 0, Math.PI * 2); fillAndInk(ctx, '#3a3355', 3);
  const n = on('popcorn-stripes') ? 4 : 3;
  ctx.beginPath(); ctx.moveTo(715, 900); ctx.lineTo(765, 900); ctx.lineTo(772, 840); ctx.lineTo(708, 840); ctx.closePath(); fillAndInk(ctx, '#fff1d2', 2.5);
  ctx.fillStyle = '#d9393a';
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const xTop = 708 + t * 64, xBot = 715 + t * 50;
    ctx.beginPath(); ctx.moveTo(xTop - 5, 842); ctx.lineTo(xTop + 5, 842); ctx.lineTo(xBot + 4, 898); ctx.lineTo(xBot - 4, 898); ctx.closePath(); ctx.fill();
  }
  [[720, 835], [740, 828], [758, 836], [730, 822], [750, 818]].forEach(([x, y]) => {
    ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); fillAndInk(ctx, '#fff8e0', 1.5);
  });
}

function drawFestivalBunting(ctx, on) {
  const along = drawHangingString(ctx, 0, 545, 1000, 545, 90);
  const palette = ['#e84a5a', '#f2c94c', '#3a9ad8', '#3aa86a', '#b07aff'];
  drawBuntingFlags(ctx, along, 16, 30, (i) => (i === 11 && on('bunting-shade') ? '#1f5a9a' : palette[i % 5]));
}

function drawCrowd(ctx, on) {
  // balloon kid
  const hand = [262, 905];
  const balloons = [[225, 790, '#ff6ab0'], [265, 765, '#5ae0f0'], [300, 800, '#f2c94c']];
  balloons.forEach(([x, y, c], i) => {
    if (!(i === 1 && on('balloon-string'))) {
      ctx.beginPath(); ctx.moveTo(x, y + 30); ctx.quadraticCurveTo(x, y + 80, hand[0], hand[1]); inkStroke(ctx, 1.8);
    }
    drawBalloon(ctx, x, y, 26, c, false);
  });
  const people = [
    [80, 1000, 95, '#3a7ad8', '#e84a5a'], [175, 1010, 90, '#f2c94c', null], [262, 1000, 65, '#e84a5a', null],
    [360, 1010, 100, '#3aa86a', '#5ae0f0'], [440, 1000, 85, '#b07aff', null], [520, 1005, 95, '#e8743a', 'hat'],
    [610, 1010, 90, '#3a9ad8', null], [900, 1005, 95, '#d9393a', 'extra'], [970, 1010, 80, '#3aa86a', '#f2c94c'],
  ];
  people.forEach(([x, y, s, body, hat]) => {
    let hatColor = hat;
    if (hat === 'hat') hatColor = on('hat-color') ? '#ff8a3a' : '#f2c94c';
    if (hat === 'extra') hatColor = on('extra-hat') ? '#ff6ab0' : null;
    drawVillager(ctx, x, y, s, body, hatColor);
  });
}
