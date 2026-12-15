// Level 2 scene: a fishing harbor at dusk with a lighthouse, a sailboat and a busy pier. Seven differences.
import {
  INK, makeRng, beginSceneSpace, endSceneSpace, fillSkyGradient, drawSoftGlow, drawBird,
  drawWindowPane, drawCrate, drawBarrel, drawPennantFlag, fillAndInk, inkStroke, roundRectPath,
  drawStarField,
} from './scene-props.js';

export const DIFFERENCES = [
  { id: 'extra-gull', x: 0.66, y: 0.243, r: 0.065, label: 'One more gull' },
  { id: 'lighthouse-stripe', x: 0.88, y: 0.337, r: 0.07, label: 'Lighthouse lost a red stripe' },
  { id: 'flag-flip', x: 0.47, y: 0.4, r: 0.07, label: 'Mast flag flipped' },
  { id: 'hull-green', x: 0.47, y: 0.69, r: 0.08, label: 'Sailboat hull repainted' },
  { id: 'missing-buoy', x: 0.72, y: 0.69, r: 0.055, label: 'Red buoy gone' },
  { id: 'crab-moved', x: 0.545, y: 0.755, r: 0.06, label: 'Crab scuttled along' },
  { id: 'missing-porthole', x: 0.37, y: 0.917, r: 0.055, label: 'Porthole painted over' },
];

export function drawScene(ctx, w, h, variant) {
  const on = (id) => variant.has(id);
  beginSceneSpace(ctx, w, h);
  drawDuskSky(ctx, on);
  drawSeaAndSun(ctx);
  drawHarborHouses(ctx);
  drawLighthouseCliff(ctx, on);
  drawSailboat(ctx, on);
  drawBuoys(ctx, on);
  drawPier(ctx, on);
  drawFishingBoat(ctx, on);
  endSceneSpace(ctx);
}

function drawPuffCloud(ctx, x, y, s, color) {
  ctx.beginPath();
  ctx.arc(x - s, y, s * 0.7, Math.PI * 0.5, Math.PI * 1.5);
  ctx.arc(x - s * 0.3, y - s * 0.5, s * 0.75, Math.PI, Math.PI * 1.9);
  ctx.arc(x + s * 0.6, y - s * 0.3, s * 0.65, Math.PI * 1.2, Math.PI * 0.1);
  ctx.arc(x + s, y + s * 0.1, s * 0.6, Math.PI * 1.5, Math.PI * 0.5);
  ctx.closePath();
  fillAndInk(ctx, color, 2.5);
}

function drawDuskSky(ctx, on) {
  fillSkyGradient(ctx, [[0, '#24215f'], [0.3, '#6b3f8a'], [0.62, '#ef7a5c'], [0.8, '#ffc46b']], 0, 580);
  drawStarField(ctx, makeRng(23), 50, 160);
  drawPuffCloud(ctx, 160, 150, 60, '#f6a7a0');
  drawPuffCloud(ctx, 640, 110, 50, '#e690a8');
  drawPuffCloud(ctx, 360, 300, 40, '#ffb38a');
  const gulls = [[480, 200, 22], [540, 240, 18], [600, 190, 20]];
  if (on('extra-gull')) gulls.push([660, 250, 26]);
  gulls.forEach(([x, y, s]) => drawBird(ctx, x, y, s, '#2a1a3a'));
}

function drawSeaAndSun(ctx) {
  drawSoftGlow(ctx, 300, 570, 260, '#ffd27a', 0.7);
  ctx.beginPath();
  ctx.arc(300, 575, 95, Math.PI, 0);
  ctx.fillStyle = '#ffe08a';
  ctx.fill();
  const g = ctx.createLinearGradient(0, 575, 0, 1000);
  g.addColorStop(0, '#5a3e8c');
  g.addColorStop(0.5, '#2f3f86');
  g.addColorStop(1, '#1b2560');
  ctx.fillStyle = g;
  ctx.fillRect(0, 575, 1000, 425);
  // sun reflection streaks
  ctx.fillStyle = 'rgba(255,214,130,0.75)';
  for (let i = 0; i < 7; i++) {
    const wdt = 170 - i * 20;
    roundRectPath(ctx, 300 - wdt / 2 + (i % 2) * 12, 592 + i * 22, wdt, 7, 3);
    ctx.fill();
  }
  // wave ticks
  ctx.strokeStyle = 'rgba(190,200,255,0.45)';
  ctx.lineWidth = 3;
  for (let row = 0; row < 12; row++) {
    const y = 610 + row * 34;
    for (let x = (row % 2) * 45; x < 1000; x += 90) {
      ctx.beginPath();
      ctx.arc(x, y, 14, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
  }
}

function drawHarborHouses(ctx) {
  const houses = [[0, 380, 95, '#2fa3a0', '#a33a3a'], [90, 420, 90, '#f2c94c', '#5a3d8a'], [175, 450, 85, '#ef8aa6', '#2f5f8a']];
  houses.forEach(([x, y, wd, wall, roof]) => {
    ctx.beginPath(); ctx.rect(x, y, wd, 640 - y);
    fillAndInk(ctx, wall, 3);
    ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.lineTo(x + wd / 2, y - 60); ctx.lineTo(x + wd + 10, y); ctx.closePath();
    fillAndInk(ctx, roof, 3);
    drawWindowPane(ctx, x + 18, y + 30, 24, 30, true);
    drawWindowPane(ctx, x + wd - 42, y + 30, 24, 30, false);
    ctx.beginPath(); ctx.rect(x + wd / 2 - 13, 640 - 55, 26, 55);
    fillAndInk(ctx, '#6b3b25', 2.5);
  });
  ctx.beginPath(); ctx.rect(0, 636, 270, 14);
  fillAndInk(ctx, '#7a5a4a', 2.5);
}

function drawLighthouseCliff(ctx, on) {
  ctx.beginPath();
  ctx.moveTo(760, 640); ctx.lineTo(790, 520); ctx.lineTo(850, 470); ctx.lineTo(1000, 450); ctx.lineTo(1000, 700);
  ctx.quadraticCurveTo(880, 700, 760, 640);
  fillAndInk(ctx, '#5b4a6e', 3);
  ctx.beginPath(); ctx.moveTo(800, 520); ctx.lineTo(1000, 480); ctx.lineTo(1000, 500); ctx.lineTo(820, 535); ctx.closePath();
  ctx.fillStyle = '#4c8a5a'; ctx.fill();
  // beams
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath(); ctx.moveTo(880, 215); ctx.lineTo(560, 150); ctx.lineTo(560, 260); ctx.closePath(); ctx.fill();
  ctx.restore();
  // tower body: tapered, with four red bands
  const top = 230, base = 480;
  const halfW = (y) => 30 + ((y - top) / (base - top)) * 18;
  ctx.beginPath();
  ctx.moveTo(880 - halfW(top), top); ctx.lineTo(880 + halfW(top), top);
  ctx.lineTo(880 + halfW(base), base); ctx.lineTo(880 - halfW(base), base); ctx.closePath();
  ctx.fillStyle = '#fbf3e4'; ctx.fill();
  const bands = [[250, 285], [320, 355], [390, 425], [450, 480]];
  bands.forEach(([y1, y2], i) => {
    if (i === 1 && on('lighthouse-stripe')) return;
    ctx.beginPath();
    ctx.moveTo(880 - halfW(y1), y1); ctx.lineTo(880 + halfW(y1), y1);
    ctx.lineTo(880 + halfW(y2), y2); ctx.lineTo(880 - halfW(y2), y2); ctx.closePath();
    ctx.fillStyle = '#d9393a'; ctx.fill();
  });
  ctx.beginPath();
  ctx.moveTo(880 - halfW(top), top); ctx.lineTo(880 + halfW(top), top);
  ctx.lineTo(880 + halfW(base), base); ctx.lineTo(880 - halfW(base), base); ctx.closePath();
  inkStroke(ctx, 3);
  // lamp room
  drawSoftGlow(ctx, 880, 205, 90, '#fff3b0', 0.8);
  ctx.beginPath(); ctx.rect(855, 185, 50, 45);
  fillAndInk(ctx, '#ffe27a', 3);
  ctx.beginPath(); ctx.moveTo(845, 185); ctx.lineTo(880, 150); ctx.lineTo(915, 185); ctx.closePath();
  fillAndInk(ctx, '#d9393a', 3);
  ctx.beginPath(); ctx.rect(840, 228, 80, 8);
  fillAndInk(ctx, '#3a3355', 2);
}

function drawSailboat(ctx, on) {
  // hull
  ctx.beginPath();
  ctx.moveTo(375, 670); ctx.lineTo(575, 670); ctx.quadraticCurveTo(560, 720, 520, 728);
  ctx.lineTo(420, 728); ctx.quadraticCurveTo(385, 715, 375, 670); ctx.closePath();
  fillAndInk(ctx, on('hull-green') ? '#2fa86a' : '#2f6fd6', 3);
  ctx.beginPath(); ctx.moveTo(380, 684); ctx.lineTo(570, 684);
  inkStroke(ctx, 4, '#fbf3e4');
  // mast + sails
  ctx.beginPath(); ctx.moveTo(470, 670); ctx.lineTo(470, 400); inkStroke(ctx, 5);
  ctx.beginPath(); ctx.moveTo(476, 420); ctx.lineTo(476, 650); ctx.lineTo(570, 650); ctx.closePath();
  fillAndInk(ctx, '#fbf3e4', 3);
  ctx.beginPath(); ctx.moveTo(464, 450); ctx.lineTo(464, 650); ctx.lineTo(390, 650); ctx.closePath();
  fillAndInk(ctx, '#f3d9a8', 3);
  ctx.beginPath(); ctx.moveTo(500, 560); ctx.lineTo(545, 560); ctx.moveTo(500, 600); ctx.lineTo(555, 600);
  inkStroke(ctx, 2, 'rgba(42,26,58,0.4)');
  const dir = on('flag-flip') ? -1 : 1;
  ctx.beginPath(); ctx.moveTo(470, 400); ctx.lineTo(470 + dir * 48, 386); ctx.lineTo(470 + dir * 38, 400); ctx.lineTo(470 + dir * 48, 414); ctx.lineTo(470, 404); ctx.closePath();
  fillAndInk(ctx, '#f2c94c', 2.5);
}

function drawBuoy(ctx, x, y, color) {
  ctx.beginPath(); ctx.moveTo(x - 18, y); ctx.quadraticCurveTo(x, y - 50, x + 18, y); ctx.closePath();
  fillAndInk(ctx, color, 2.5);
  ctx.beginPath(); ctx.rect(x - 14, y - 22, 28, 7);
  ctx.fillStyle = '#fbf3e4'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(x, y + 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(190,200,255,0.6)'; ctx.lineWidth = 3; ctx.stroke();
}

function drawBuoys(ctx, on) {
  drawBuoy(ctx, 640, 640, '#f2c94c');
  if (!on('missing-buoy')) drawBuoy(ctx, 720, 700, '#d9393a');
  drawBuoy(ctx, 820, 760, '#d9393a');
}

function drawCrab(ctx, x, y) {
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      ctx.beginPath(); ctx.moveTo(x + s * 10, y + 2 + k * 3); ctx.lineTo(x + s * 24, y + 10 + k * 3); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(x + s * 22, y - 12, 7, 0, Math.PI * 2);
    fillAndInk(ctx, '#ef5a3a', 2);
  }
  ctx.beginPath(); ctx.ellipse(x, y, 17, 11, 0, 0, Math.PI * 2);
  fillAndInk(ctx, '#ef5a3a', 2.5);
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(x - 5, y - 10, 3, 0, Math.PI * 2); ctx.arc(x + 5, y - 10, 3, 0, Math.PI * 2); ctx.fill();
}

function drawPier(ctx, on) {
  for (let x = 20; x < 640; x += 75) {
    ctx.beginPath(); ctx.rect(x, 780, 16, 110);
    fillAndInk(ctx, '#5b3a24', 2.5);
  }
  ctx.beginPath(); ctx.rect(0, 762, 650, 26);
  fillAndInk(ctx, '#a0683c', 3);
  ctx.strokeStyle = 'rgba(42,26,58,0.4)'; ctx.lineWidth = 2;
  for (let x = 40; x < 650; x += 40) { ctx.beginPath(); ctx.moveTo(x, 764); ctx.lineTo(x, 786); ctx.stroke(); }
  // cargo along the pier
  drawBarrel(ctx, 20, 690, 52, 72);
  drawBarrel(ctx, 76, 700, 48, 62, '#b06a36');
  drawCrate(ctx, 130, 705, 60, 57);
  drawCrate(ctx, 145, 650, 46, 55, '#c98a4b');
  // coiled rope
  ctx.strokeStyle = '#d8b27a'; ctx.lineWidth = 5;
  for (const r of [8, 15, 22]) { ctx.beginPath(); ctx.ellipse(250, 752, r * 1.4, r * 0.55, 0, 0, Math.PI * 2); ctx.stroke(); }
  // fish basket
  ctx.beginPath(); ctx.moveTo(300, 720); ctx.lineTo(380, 720); ctx.lineTo(370, 762); ctx.lineTo(310, 762); ctx.closePath();
  fillAndInk(ctx, '#c9a15a', 3);
  [[318, 716, '#9fb7d9'], [340, 712, '#c0d3ea'], [362, 716, '#9fb7d9']].forEach(([x, y, c]) => {
    ctx.beginPath(); ctx.ellipse(x, y, 14, 7, -0.3, 0, Math.PI * 2); fillAndInk(ctx, c, 2);
  });
  // life ring on a post
  ctx.beginPath(); ctx.rect(612, 690, 16, 74); fillAndInk(ctx, '#5b3a24', 2.5);
  ctx.beginPath(); ctx.arc(620, 718, 24, 0, Math.PI * 2); ctx.arc(620, 718, 12, 0, Math.PI * 2, true);
  fillAndInk(ctx, '#fbf3e4', 2.5);
  ctx.strokeStyle = '#d9393a'; ctx.lineWidth = 12;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(620, 718, 18, i * Math.PI / 2, i * Math.PI / 2 + 0.6); ctx.stroke(); }
  drawPennantFlag(ctx, 425, 762, 60, 18, '#2fa3a0', 1);
  drawCrab(ctx, on('crab-moved') ? 575 : 520, 750);
}

function drawFishingBoat(ctx, on) {
  ctx.beginPath();
  ctx.moveTo(150, 870); ctx.lineTo(470, 870); ctx.quadraticCurveTo(450, 940, 400, 950);
  ctx.lineTo(200, 950); ctx.quadraticCurveTo(160, 930, 150, 870); ctx.closePath();
  fillAndInk(ctx, '#d9393a', 3);
  ctx.beginPath(); ctx.moveTo(155, 890); ctx.lineTo(462, 890); inkStroke(ctx, 5, '#fbf3e4');
  // portholes along the hull
  [250, 310, 370].forEach((x) => {
    if (x === 370 && on('missing-porthole')) return;
    ctx.beginPath(); ctx.arc(x, 918, 13, 0, Math.PI * 2);
    fillAndInk(ctx, '#ffe08a', 3);
  });
  // cabin
  ctx.beginPath(); ctx.rect(210, 800, 120, 70); fillAndInk(ctx, '#fbf3e4', 3);
  ctx.beginPath(); ctx.moveTo(200, 800); ctx.lineTo(340, 800); ctx.lineTo(330, 782); ctx.lineTo(210, 782); ctx.closePath();
  fillAndInk(ctx, '#2f6fd6', 3);
  drawWindowPane(ctx, 228, 815, 34, 28, true);
  drawWindowPane(ctx, 280, 815, 34, 28, true);
  ctx.beginPath(); ctx.moveTo(420, 870); ctx.lineTo(420, 760); ctx.lineTo(500, 800); inkStroke(ctx, 4);
  ctx.beginPath(); ctx.moveTo(500, 800); ctx.lineTo(500, 850); inkStroke(ctx, 1.5);
  ctx.beginPath(); ctx.ellipse(1000 - 60, 930, 50, 14, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(190,200,255,0.2)'; ctx.fill();
}
