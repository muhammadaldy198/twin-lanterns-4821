// Level 4 scene: an evening bakery storefront with a packed display window. Ten differences.
import {
  INK, makeRng, beginSceneSpace, endSceneSpace, drawStripedAwning, drawSignBoard, drawSittingCat,
  drawFlowerPot, drawSoftGlow, drawHangingString, fillAndInk, inkStroke, roundRectPath, drawSparkleStar,
} from './scene-props.js';

export const DIFFERENCES = [
  { id: 'cherry-missing', x: 0.18, y: 0.3, r: 0.055, label: 'Cherry gone from the cake' },
  { id: 'cupcake-mint', x: 0.4, y: 0.36, r: 0.055, label: 'Mint frosting on a cupcake' },
  { id: 'croissant-count', x: 0.33, y: 0.555, r: 0.06, label: 'One croissant eaten' },
  { id: 'awning-stripe', x: 0.572, y: 0.205, r: 0.075, label: 'Awning stripe out of pattern' },
  { id: 'price-change', x: 0.15, y: 0.907, r: 0.06, label: 'Bun price went up' },
  { id: 'door-number', x: 0.845, y: 0.29, r: 0.055, label: 'Door number swapped' },
  { id: 'flower-color', x: 0.47, y: 0.88, r: 0.06, label: 'Yellow flowers' },
  { id: 'jar-lid', x: 0.6, y: 0.325, r: 0.055, label: 'Cookie jar lid changed' },
  { id: 'cat-tail', x: 0.56, y: 0.72, r: 0.08, label: 'Cat swished its tail' },
  { id: 'loaf-size', x: 0.475, y: 0.53, r: 0.095, label: 'Bigger loaf' },
];

export function drawScene(ctx, w, h, variant) {
  const on = (id) => variant.has(id);
  beginSceneSpace(ctx, w, h);
  drawBrickFacade(ctx);
  drawShopSign(ctx);
  drawBakeryAwning(ctx, on);
  drawDisplayWindow(ctx);
  drawTopShelf(ctx, on);
  drawMiddleShelf(ctx, on);
  drawBottomShelf(ctx, on);
  drawWindowGlassShine(ctx);
  drawShopDoor(ctx, on);
  drawSidewalk(ctx, on);
  endSceneSpace(ctx);
}

function drawBrickFacade(ctx) {
  ctx.fillStyle = '#a8483a';
  ctx.fillRect(0, 0, 1000, 1000);
  const rng = makeRng(53);
  for (let row = 0; row < 34; row++) {
    const y = row * 28;
    for (let x = (row % 2) * -35; x < 1000; x += 70) {
      ctx.fillStyle = rng() > 0.6 ? '#b8553f' : '#9c4034';
      ctx.fillRect(x + 2, y + 2, 66, 24);
    }
  }
  ctx.fillStyle = '#3a2440';
  ctx.fillRect(0, 0, 1000, 22);
  drawHangingString(ctx, 0, 22, 1000, 22, 60, '#3a2440');
  for (let i = 1; i < 14; i++) {
    const t = i / 14;
    const x = t * 1000, y = 22 + 60 * t * (1 - t);
    drawSoftGlow(ctx, x, y + 8, 30, '#ffe08a', 0.6);
    ctx.beginPath(); ctx.arc(x, y + 8, 6, 0, Math.PI * 2);
    ctx.fillStyle = ['#ffe08a', '#ff9a8a', '#9ae0ff'][i % 3]; ctx.fill();
  }
}

function drawShopSign(ctx) {
  drawSignBoard(ctx, 290, 50, 420, 86, 'BAKERY', '#fff1d2', '#7a3a1e', 60);
  drawSparkleStar(ctx, 320, 93, 16, '#e8a83a');
  drawSparkleStar(ctx, 680, 93, 16, '#e8a83a');
  ctx.beginPath(); ctx.moveTo(340, 50); ctx.lineTo(340, 22); ctx.moveTo(660, 50); ctx.lineTo(660, 22); inkStroke(ctx, 3);
}

function drawBakeryAwning(ctx, on) {
  ctx.beginPath(); ctx.rect(30, 150, 940, 12); fillAndInk(ctx, '#5a2e3a', 2.5);
  const sw = 940 / 13;
  for (let i = 0; i < 13; i++) {
    let color = i % 2 === 0 ? '#f07aa0' : '#fff1d2';
    if (i === 7 && on('awning-stripe')) color = '#f07aa0';
    ctx.beginPath();
    ctx.moveTo(30 + i * sw, 162); ctx.lineTo(30 + (i + 1) * sw, 162); ctx.lineTo(30 + (i + 1) * sw, 230);
    ctx.arc(30 + (i + 0.5) * sw, 230, sw / 2, 0, Math.PI); ctx.closePath();
    fillAndInk(ctx, color, 2.5);
  }
}

function drawDisplayWindow(ctx) {
  roundRectPath(ctx, 45, 275, 670, 500, 10); fillAndInk(ctx, '#6b3b25', 4);
  const g = ctx.createLinearGradient(0, 290, 0, 760);
  g.addColorStop(0, '#ffe7b8'); g.addColorStop(1, '#f6c27a');
  ctx.fillStyle = g;
  ctx.fillRect(62, 292, 636, 466);
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(62, 292, 636, 466);
  drawSoftGlow(ctx, 380, 450, 340, '#fff6d8', 0.45);
  // pendant lamp
  ctx.beginPath(); ctx.moveTo(380, 292); ctx.lineTo(380, 316); inkStroke(ctx, 2);
  ctx.beginPath(); ctx.moveTo(355, 330); ctx.quadraticCurveTo(380, 300, 405, 330); ctx.closePath(); fillAndInk(ctx, '#2f8a7a', 2.5);
  for (const y of [422, 582, 742]) {
    ctx.beginPath(); ctx.rect(62, y, 636, 14); fillAndInk(ctx, '#8a5530', 2.5);
  }
}

function drawTopShelf(ctx, on) {
  // layered cake on a stand
  ctx.beginPath(); ctx.moveTo(150, 422); ctx.lineTo(210, 422); ctx.lineTo(195, 405); ctx.lineTo(165, 405); ctx.closePath(); fillAndInk(ctx, '#d8d8e8', 2.5);
  ctx.beginPath(); ctx.rect(110, 400, 140, 10); fillAndInk(ctx, '#d8d8e8', 2.5);
  roundRectPath(ctx, 120, 345, 120, 55, 8); fillAndInk(ctx, '#f7c9d8', 3);
  roundRectPath(ctx, 135, 315, 90, 32, 8); fillAndInk(ctx, '#fff1d2', 3);
  ctx.beginPath(); ctx.moveTo(122, 365);
  for (let x = 122; x <= 238; x += 14.5) ctx.quadraticCurveTo(x + 7, 382, x + 14.5, 365);
  inkStroke(ctx, 4, '#fff');
  if (!on('cherry-missing')) {
    ctx.beginPath(); ctx.moveTo(180, 300); ctx.quadraticCurveTo(190, 282, 200, 280); inkStroke(ctx, 2.5, '#3a6a2a');
    ctx.beginPath(); ctx.arc(180, 302, 13, 0, Math.PI * 2); fillAndInk(ctx, '#d9203a', 2.5);
  }
  // cupcakes
  [[330, '#f07aa0'], [400, '#f07aa0'], [470, '#b07ad8']].forEach(([x, frosting], i) => {
    const color = i === 1 && on('cupcake-mint') ? '#7ad8b0' : frosting;
    ctx.beginPath(); ctx.moveTo(x - 26, 380); ctx.lineTo(x + 26, 380); ctx.lineTo(x + 19, 422); ctx.lineTo(x - 19, 422); ctx.closePath();
    fillAndInk(ctx, '#e8a83a', 2.5);
    ctx.beginPath(); ctx.arc(x - 14, 378, 15, Math.PI, 0); ctx.arc(x + 14, 378, 15, Math.PI, 0);
    ctx.arc(x, 360, 17, Math.PI, 0); ctx.closePath(); fillAndInk(ctx, color, 2.5);
    ctx.beginPath(); ctx.arc(x, 340, 6, 0, Math.PI * 2); fillAndInk(ctx, '#d9203a', 2);
  });
  // cookie jar
  roundRectPath(ctx, 560, 335, 80, 87, 16);
  ctx.fillStyle = 'rgba(220,240,255,0.6)'; ctx.fill(); inkStroke(ctx, 3);
  [[580, 380], [612, 372], [596, 404], [624, 402]].forEach(([x, y]) => {
    ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); fillAndInk(ctx, '#c98a4b', 2);
    ctx.fillStyle = '#4a2a1a'; ctx.beginPath(); ctx.arc(x - 4, y - 3, 2.5, 0, Math.PI * 2); ctx.arc(x + 4, y + 3, 2.5, 0, Math.PI * 2); ctx.fill();
  });
  roundRectPath(ctx, 553, 318, 94, 20, 6); fillAndInk(ctx, on('jar-lid') ? '#3a7ad8' : '#d9393a', 2.5);
  ctx.beginPath(); ctx.arc(600, 314, 8, 0, Math.PI * 2); fillAndInk(ctx, on('jar-lid') ? '#3a7ad8' : '#d9393a', 2);
}

function drawCroissant(ctx, x, y) {
  ctx.beginPath();
  ctx.moveTo(x - 42, y);
  ctx.quadraticCurveTo(x - 30, y - 42, x, y - 44);
  ctx.quadraticCurveTo(x + 30, y - 42, x + 42, y);
  ctx.quadraticCurveTo(x, y - 18, x - 42, y);
  fillAndInk(ctx, '#e8a33a', 3);
  ctx.strokeStyle = 'rgba(122,58,30,0.6)'; ctx.lineWidth = 2.5;
  for (const dx of [-18, 0, 18]) { ctx.beginPath(); ctx.moveTo(x + dx - 4, y - 38); ctx.quadraticCurveTo(x + dx, y - 25, x + dx + 4, y - 14); ctx.stroke(); }
}

function drawMiddleShelf(ctx, on) {
  const xs = on('croissant-count') ? [150, 240] : [150, 240, 330];
  xs.forEach((x) => drawCroissant(ctx, x, 580));
  // loaf
  const k = on('loaf-size') ? 1.3 : 1;
  ctx.beginPath(); ctx.ellipse(475, 582 - 30 * k, 62 * k, 32 * k, 0, Math.PI, 0); ctx.lineTo(475 + 62 * k, 582); ctx.lineTo(475 - 62 * k, 582); ctx.closePath();
  fillAndInk(ctx, '#c47a3a', 3);
  ctx.strokeStyle = '#f2d29a'; ctx.lineWidth = 4;
  for (const dx of [-28, 0, 28]) { ctx.beginPath(); ctx.moveTo(475 + (dx - 10) * k, 560 - 18 * k); ctx.lineTo(475 + (dx + 10) * k, 560 - 2 * k); ctx.stroke(); }
  // lattice pie
  ctx.beginPath(); ctx.ellipse(615, 560, 58, 20, 0, 0, Math.PI * 2); fillAndInk(ctx, '#e0a24a', 3);
  ctx.beginPath(); ctx.rect(557, 560, 116, 22); fillAndInk(ctx, '#c98a3a', 2.5);
  ctx.strokeStyle = '#8a3a4a'; ctx.lineWidth = 4;
  for (const dx of [-30, -10, 10, 30]) { ctx.beginPath(); ctx.moveTo(615 + dx - 8, 546); ctx.lineTo(615 + dx + 8, 574); ctx.stroke(); }
  // price tags
  [[150, '1.20'], [475, '4.00'], [615, '6.50']].forEach(([x, t]) => {
    ctx.beginPath(); ctx.rect(x - 22, 598, 44, 22); fillAndInk(ctx, '#fff', 2);
    ctx.fillStyle = INK; ctx.font = '800 16px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(t, x, 610);
  });
}

function drawBottomShelf(ctx, on) {
  [[120, '#f07aa0'], [200, '#7a4a2a'], [280, '#f6d04a']].forEach(([x, glaze]) => {
    ctx.beginPath(); ctx.arc(x, 712, 32, 0, Math.PI * 2); ctx.arc(x, 712, 11, 0, Math.PI * 2, true); fillAndInk(ctx, '#e8b06a', 2.5);
    ctx.beginPath(); ctx.arc(x, 708, 28, 0, Math.PI * 2); ctx.arc(x, 708, 13, 0, Math.PI * 2, true); fillAndInk(ctx, glaze, 2);
    ctx.fillStyle = '#fff';
    for (let a = 0; a < 6; a++) ctx.fillRect(x + Math.cos(a) * 20, 708 + Math.sin(a) * 20, 5, 2.5);
  });
  // macaron tower
  ['#9ae0c8', '#f7c9d8', '#f6e08a', '#c8b0f0'].forEach((c, i) => {
    const y = 728 - i * 24;
    roundRectPath(ctx, 380, y - 10, 60, 20, 10); fillAndInk(ctx, c, 2.5);
    ctx.fillStyle = '#fff6e8'; ctx.fillRect(384, y - 2, 52, 4);
  });
  drawSittingCat(ctx, 560, 742, 52, '#6a6a7a', on('cat-tail') ? -1 : 1);
  ctx.beginPath(); ctx.ellipse(660, 735, 22, 8, 0, 0, Math.PI * 2); fillAndInk(ctx, '#fff', 2);
}

function drawWindowGlassShine(ctx) {
  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(90, 760); ctx.lineTo(180, 292); ctx.lineTo(220, 292); ctx.lineTo(130, 760); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(620, 500); ctx.lineTo(670, 292); ctx.lineTo(690, 292); ctx.lineTo(640, 500); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#7a3a1e';
  ctx.font = 'italic 800 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('fresh every morning', 380, 772 - 20 + 50);
}

function drawShopDoor(ctx, on) {
  roundRectPath(ctx, 750, 260, 190, 60, 10); fillAndInk(ctx, '#3a2440', 3);
  ctx.fillStyle = '#ffe08a';
  ctx.font = '900 40px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(on('door-number') ? '21' : '12', 845, 292);
  ctx.beginPath(); ctx.rect(755, 330, 180, 545); fillAndInk(ctx, '#2f7a6a', 4);
  roundRectPath(ctx, 780, 355, 130, 200, 60); fillAndInk(ctx, '#ffe7b8', 3);
  ctx.beginPath(); ctx.moveTo(845, 355); ctx.lineTo(845, 555); inkStroke(ctx, 3);
  ctx.beginPath(); ctx.rect(780, 600, 130, 110); inkStroke(ctx, 3);
  ctx.beginPath(); ctx.rect(780, 735, 130, 110); inkStroke(ctx, 3);
  ctx.beginPath(); ctx.arc(905, 650, 9, 0, Math.PI * 2); fillAndInk(ctx, '#f2c94c', 2.5);
  // hanging OPEN sign and bell
  ctx.beginPath(); ctx.moveTo(810, 375); ctx.lineTo(845, 360); ctx.lineTo(880, 375); inkStroke(ctx, 2);
  roundRectPath(ctx, 800, 375, 90, 36, 6); fillAndInk(ctx, '#d9393a', 2.5);
  ctx.fillStyle = '#fff'; ctx.font = '900 22px system-ui, sans-serif'; ctx.fillText('OPEN', 845, 394);
  ctx.beginPath(); ctx.arc(745, 345, 14, Math.PI, 0); ctx.lineTo(759, 352); ctx.lineTo(731, 352); ctx.closePath(); fillAndInk(ctx, '#f2c94c', 2.5);
  drawSoftGlow(ctx, 975, 420, 70, '#ffd36b', 0.6);
  roundRectPath(ctx, 958, 390, 34, 54, 10); fillAndInk(ctx, '#ffe08a', 3);
}

function drawSidewalk(ctx, on) {
  ctx.beginPath(); ctx.rect(0, 875, 1000, 125); fillAndInk(ctx, '#6a6478', 3);
  ctx.strokeStyle = 'rgba(42,26,58,0.35)'; ctx.lineWidth = 2;
  for (let x = 0; x < 1000; x += 125) { ctx.beginPath(); ctx.moveTo(x, 875); ctx.lineTo(x - 40, 1000); ctx.stroke(); }
  // chalkboard A-frame
  ctx.beginPath(); ctx.moveTo(85, 990); ctx.lineTo(110, 815); ctx.moveTo(215, 990); ctx.lineTo(190, 815); inkStroke(ctx, 8, '#6b3b25');
  ctx.beginPath(); ctx.rect(92, 820, 116, 140); fillAndInk(ctx, '#2a3a34', 4);
  ctx.fillStyle = '#f4f0e0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '800 22px "Comic Sans MS", "Trebuchet MS", sans-serif';
  ctx.fillText('TODAY', 150, 845);
  ctx.font = '700 18px "Comic Sans MS", "Trebuchet MS", sans-serif';
  ctx.fillText('sweet buns', 150, 875);
  ctx.font = '900 38px "Comic Sans MS", "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffe08a';
  ctx.fillText(on('price-change') ? '3.80' : '3.50', 150, 912);
  ctx.strokeStyle = '#f07aa0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(110, 940); ctx.lineTo(190, 940); ctx.stroke();
  drawFlowerPot(ctx, 380, 930, 50, '#c47a4a', '#d9393a');
  drawFlowerPot(ctx, 470, 930, 50, '#c47a4a', on('flower-color') ? '#f6d04a' : '#f07aa0');
  drawFlowerPot(ctx, 560, 930, 44, '#3a7ad8', '#ffffff');
  // bread basket by the door
  ctx.beginPath(); ctx.ellipse(680, 925, 55, 22, 0, 0, Math.PI); ctx.closePath(); fillAndInk(ctx, '#c9a15a', 3);
  [[660, 905], [695, 900]].forEach(([x, y]) => { ctx.beginPath(); ctx.ellipse(x, y, 24, 14, -0.4, 0, Math.PI * 2); fillAndInk(ctx, '#d48a3a', 2.5); });
}
