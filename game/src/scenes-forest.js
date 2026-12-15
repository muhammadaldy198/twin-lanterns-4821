// Level 3 scene: a moonlit forest camp with a tent, campfire, owl and a creek. Eight differences.
import {
  INK, makeRng, beginSceneSpace, endSceneSpace, fillSkyGradient, drawStarField, drawMoon,
  drawPineTree, drawSoftGlow, fillAndInk, inkStroke, roundRectPath,
} from './scene-props.js';

export const DIFFERENCES = [
  { id: 'tent-stripe', x: 0.29, y: 0.69, r: 0.105, label: 'Tent stripe is gone' },
  { id: 'log-count', x: 0.72, y: 0.85, r: 0.075, label: 'One log fewer in the pile' },
  { id: 'lantern-blue', x: 0.51, y: 0.6, r: 0.07, label: 'Lantern glows blue' },
  { id: 'owl-sleeping', x: 0.855, y: 0.415, r: 0.06, label: 'Owl closed its eyes' },
  { id: 'mushroom-purple', x: 0.1, y: 0.89, r: 0.06, label: 'Mushroom cap turned purple' },
  { id: 'rabbit-missing', x: 0.9, y: 0.885, r: 0.065, label: 'Rabbit hopped away' },
  { id: 'backpack-pocket', x: 0.43, y: 0.81, r: 0.055, label: 'Backpack pocket changed colour' },
  { id: 'extra-pine', x: 0.68, y: 0.635, r: 0.07, label: 'A new sapling' },
];

export function drawScene(ctx, w, h, variant) {
  const on = (id) => variant.has(id);
  beginSceneSpace(ctx, w, h);
  drawForestSky(ctx);
  drawBackForest(ctx, on);
  drawCampGround(ctx);
  drawOwlTree(ctx, on);
  drawTent(ctx, on);
  drawCampLantern(ctx, on);
  drawCampfire(ctx);
  drawLogPile(ctx, on);
  drawCampProps(ctx, on);
  drawFireflies(ctx);
  endSceneSpace(ctx);
}

function drawForestSky(ctx) {
  fillSkyGradient(ctx, [[0, '#0c1f3a'], [0.45, '#1c4a63'], [0.75, '#3a7a72']], 0, 650);
  drawStarField(ctx, makeRng(37), 120, 420);
  drawMoon(ctx, 190, 140, 62, 0.45, '#0f2440');
  ctx.beginPath();
  ctx.moveTo(0, 520); ctx.lineTo(160, 380); ctx.lineTo(260, 450); ctx.lineTo(420, 320); ctx.lineTo(580, 470);
  ctx.lineTo(720, 360); ctx.lineTo(880, 470); ctx.lineTo(1000, 400); ctx.lineTo(1000, 650); ctx.lineTo(0, 650); ctx.closePath();
  ctx.fillStyle = '#2b5a6a'; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(400, 340); ctx.lineTo(420, 320); ctx.lineTo(445, 343); ctx.lineTo(430, 350); ctx.closePath();
  ctx.moveTo(700, 380); ctx.lineTo(720, 360); ctx.lineTo(742, 380); ctx.closePath();
  ctx.fillStyle = '#e8f2f0'; ctx.fill();
}

function drawBackForest(ctx, on) {
  for (let x = -20; x < 1040; x += 55) drawPineTree(ctx, x, 600 + (x % 3) * 6, 170 + (x % 4) * 18, '#1a4a4a', false);
  for (let x = 10; x < 1040; x += 80) drawPineTree(ctx, x, 650, 150 + (x % 5) * 14, '#205e4e', true);
  if (on('extra-pine')) drawPineTree(ctx, 680, 712, 125, '#4fae5e', true);
}

function drawCampGround(ctx) {
  const g = ctx.createLinearGradient(0, 640, 0, 1000);
  g.addColorStop(0, '#2f6a4a');
  g.addColorStop(1, '#1c3f33');
  ctx.fillStyle = g;
  ctx.fillRect(0, 640, 1000, 360);
  // creek
  ctx.beginPath();
  ctx.moveTo(1000, 690); ctx.bezierCurveTo(880, 700, 820, 760, 760, 800);
  ctx.bezierCurveTo(700, 840, 650, 930, 600, 1000); ctx.lineTo(720, 1000);
  ctx.bezierCurveTo(760, 920, 820, 860, 880, 820); ctx.bezierCurveTo(930, 790, 970, 760, 1000, 755); ctx.closePath();
  fillAndInk(ctx, '#3d8fb0', 3);
  ctx.strokeStyle = 'rgba(220,245,255,0.55)'; ctx.lineWidth = 3;
  [[930, 735], [840, 790], [760, 860], [700, 940]].forEach(([x, y]) => {
    ctx.beginPath(); ctx.moveTo(x - 20, y); ctx.lineTo(x + 20, y); ctx.stroke();
  });
  // grass tufts
  ctx.strokeStyle = '#5aa86a'; ctx.lineWidth = 3;
  [[60, 760], [250, 950], [520, 960], [580, 700], [380, 900], [950, 960], [30, 980]].forEach(([x, y]) => {
    for (const dx of [-8, 0, 8]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx * 1.5, y - 22); ctx.stroke(); }
  });
}

function drawOwlTree(ctx, on) {
  ctx.beginPath();
  ctx.moveTo(880, 1000); ctx.lineTo(900, 300); ctx.lineTo(940, 300); ctx.lineTo(960, 1000); ctx.closePath();
  fillAndInk(ctx, '#5b3a24', 3);
  ctx.beginPath(); ctx.moveTo(905, 470); ctx.lineTo(790, 470); ctx.lineTo(790, 482); ctx.lineTo(905, 488); ctx.closePath();
  fillAndInk(ctx, '#5b3a24', 2.5);
  ctx.beginPath(); ctx.arc(920, 250, 110, 0, Math.PI * 2);
  fillAndInk(ctx, '#2e6e4e', 3);
  ctx.beginPath(); ctx.arc(860, 320, 70, 0, Math.PI * 2);
  fillAndInk(ctx, '#2a6448', 3);
  // owl
  const ox = 855, oy = 430;
  ctx.beginPath(); ctx.ellipse(ox, oy, 30, 40, 0, 0, Math.PI * 2);
  fillAndInk(ctx, '#a6784a', 3);
  ctx.beginPath(); ctx.ellipse(ox, oy + 12, 18, 22, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e8d2a6'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(ox - 26, oy - 28); ctx.lineTo(ox - 20, oy - 48); ctx.lineTo(ox - 8, oy - 34);
  ctx.moveTo(ox + 26, oy - 28); ctx.lineTo(ox + 20, oy - 48); ctx.lineTo(ox + 8, oy - 34);
  fillAndInk(ctx, '#a6784a', 2.5);
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.arc(ox + s * 12, oy - 14, 11, 0, Math.PI * 2);
    fillAndInk(ctx, '#fff4c2', 2);
    if (on('owl-sleeping')) {
      ctx.beginPath(); ctx.arc(ox + s * 12, oy - 18, 8, 0.15, Math.PI - 0.15); inkStroke(ctx, 5);
    } else {
      ctx.beginPath(); ctx.arc(ox + s * 12, oy - 14, 5, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill();
    }
  }
  ctx.beginPath(); ctx.moveTo(ox - 5, oy - 5); ctx.lineTo(ox + 5, oy - 5); ctx.lineTo(ox, oy + 4); ctx.closePath();
  fillAndInk(ctx, '#f2b84a', 1.5);
}

function drawTent(ctx, on) {
  ctx.beginPath();
  ctx.moveTo(130, 800); ctx.lineTo(290, 560); ctx.lineTo(450, 800); ctx.closePath();
  fillAndInk(ctx, '#e8743a', 3.5);
  if (!on('tent-stripe')) {
    ctx.beginPath();
    ctx.moveTo(210, 680); ctx.lineTo(370, 680); ctx.lineTo(385, 702); ctx.lineTo(195, 702); ctx.closePath();
    fillAndInk(ctx, '#f6d04a', 2.5);
  }
  ctx.beginPath();
  ctx.moveTo(290, 600); ctx.lineTo(345, 800); ctx.lineTo(235, 800); ctx.closePath();
  fillAndInk(ctx, '#7a2e22', 3);
  ctx.beginPath(); ctx.moveTo(290, 600); ctx.quadraticCurveTo(300, 720, 345, 800); ctx.lineTo(320, 800);
  ctx.quadraticCurveTo(290, 720, 290, 600); ctx.closePath();
  fillAndInk(ctx, '#c45a2a', 2);
  ctx.beginPath(); ctx.moveTo(130, 800); ctx.lineTo(100, 815); ctx.moveTo(450, 800); ctx.lineTo(480, 815);
  ctx.moveTo(290, 560); ctx.lineTo(290, 535); inkStroke(ctx, 3);
}

function drawCampLantern(ctx, on) {
  ctx.beginPath(); ctx.moveTo(470, 830); ctx.lineTo(470, 545); ctx.lineTo(510, 545); inkStroke(ctx, 5, '#5b3a24');
  const glass = on('lantern-blue') ? '#7ad0ff' : '#ffd36b';
  drawSoftGlow(ctx, 510, 600, 90, glass, 0.55);
  ctx.beginPath(); ctx.moveTo(510, 545); ctx.lineTo(510, 565); inkStroke(ctx, 2);
  roundRectPath(ctx, 492, 565, 36, 50, 8);
  fillAndInk(ctx, glass, 3);
  ctx.beginPath(); ctx.rect(488, 560, 44, 8); fillAndInk(ctx, '#3a3355', 2);
  ctx.beginPath(); ctx.rect(488, 612, 44, 8); fillAndInk(ctx, '#3a3355', 2);
}

function drawCampfire(ctx) {
  drawSoftGlow(ctx, 590, 820, 200, '#ffb347', 0.55);
  ctx.fillStyle = '#7a7a8a';
  [[540, 850], [565, 862], [600, 866], [635, 860], [655, 846]].forEach(([x, y]) => {
    ctx.beginPath(); ctx.ellipse(x, y, 18, 11, 0, 0, Math.PI * 2); fillAndInk(ctx, '#8a8a9a', 2);
  });
  ctx.beginPath(); ctx.moveTo(545, 850); ctx.lineTo(640, 810); inkStroke(ctx, 14, '#6b3b25');
  ctx.beginPath(); ctx.moveTo(545, 812); ctx.lineTo(640, 850); inkStroke(ctx, 14, '#7a4a2a');
  const flame = (s, color) => {
    ctx.beginPath();
    ctx.moveTo(595 - 40 * s, 835);
    ctx.bezierCurveTo(595 - 50 * s, 790, 580, 760 - 30 * s, 595, 730 - 40 * s);
    ctx.bezierCurveTo(612, 770 - 30 * s, 595 + 55 * s, 790, 595 + 40 * s, 835);
    ctx.closePath();
    ctx.fillStyle = color; ctx.fill();
  };
  flame(1, '#e8432a'); flame(0.7, '#f7932f'); flame(0.4, '#ffe27a');
}

function drawLogPile(ctx, on) {
  const logs = [[680, 890], [760, 890], [720, 848]];
  if (on('log-count')) logs.pop();
  logs.forEach(([x, y]) => {
    roundRectPath(ctx, x - 38, y - 20, 76, 40, 18);
    fillAndInk(ctx, '#8a5530', 3);
    ctx.beginPath(); ctx.ellipse(x + 30, y, 12, 18, 0, 0, Math.PI * 2);
    fillAndInk(ctx, '#e0b07a', 2.5);
    ctx.beginPath(); ctx.ellipse(x + 30, y, 5, 8, 0, 0, Math.PI * 2); inkStroke(ctx, 1.5, '#8a5530');
  });
}

function drawMushroom(ctx, x, y, s, cap) {
  ctx.beginPath(); ctx.rect(x - s * 0.22, y - s * 0.6, s * 0.44, s * 0.6); fillAndInk(ctx, '#f4ead2', 2.5);
  ctx.beginPath(); ctx.arc(x, y - s * 0.55, s * 0.6, Math.PI, 0); ctx.closePath(); fillAndInk(ctx, cap, 2.5);
  ctx.fillStyle = '#fff';
  [[-0.3, -0.75], [0.1, -0.95], [0.32, -0.7]].forEach(([dx, dy]) => {
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, s * 0.09, 0, Math.PI * 2); ctx.fill();
  });
}

function drawRabbit(ctx, x, y) {
  ctx.beginPath(); ctx.ellipse(x, y, 30, 22, 0, 0, Math.PI * 2); fillAndInk(ctx, '#e8e2d8', 2.5);
  ctx.beginPath(); ctx.arc(x - 26, y - 16, 15, 0, Math.PI * 2); fillAndInk(ctx, '#e8e2d8', 2.5);
  for (const dx of [-32, -22]) {
    ctx.beginPath(); ctx.ellipse(x + dx, y - 44, 5, 16, -0.1, 0, Math.PI * 2); fillAndInk(ctx, '#e8e2d8', 2);
  }
  ctx.beginPath(); ctx.arc(x + 30, y - 4, 7, 0, Math.PI * 2); fillAndInk(ctx, '#fff', 2);
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x - 31, y - 18, 2.5, 0, Math.PI * 2); ctx.fill();
}

function drawCampProps(ctx, on) {
  // backpack
  roundRectPath(ctx, 395, 760, 70, 85, 18); fillAndInk(ctx, '#3a6ac4', 3);
  roundRectPath(ctx, 410, 800, 40, 32, 8); fillAndInk(ctx, on('backpack-pocket') ? '#e8432a' : '#f6d04a', 2.5);
  ctx.beginPath(); ctx.moveTo(410, 770); ctx.quadraticCurveTo(430, 740, 450, 770); inkStroke(ctx, 4);
  // kettle on a flat rock
  ctx.beginPath(); ctx.ellipse(520, 935, 40, 12, 0, 0, Math.PI * 2); fillAndInk(ctx, '#8a8a9a', 2.5);
  ctx.beginPath(); ctx.moveTo(495, 925); ctx.lineTo(545, 925); ctx.lineTo(538, 880); ctx.lineTo(502, 880); ctx.closePath();
  fillAndInk(ctx, '#4a5a7a', 3);
  ctx.beginPath(); ctx.moveTo(545, 900); ctx.lineTo(565, 885); inkStroke(ctx, 4);
  ctx.beginPath(); ctx.arc(520, 875, 14, Math.PI, 0); inkStroke(ctx, 3);
  // mushrooms
  drawMushroom(ctx, 100, 925, 50, on('mushroom-purple') ? '#8a4ac4' : '#d9393a');
  drawMushroom(ctx, 150, 940, 30, '#d9393a');
  drawMushroom(ctx, 60, 950, 24, '#e0a24a');
  if (!on('rabbit-missing')) drawRabbit(ctx, 905, 895);
  // fishing rod and bucket by the creek
  ctx.beginPath(); ctx.moveTo(640, 990); ctx.quadraticCurveTo(700, 820, 800, 720); inkStroke(ctx, 4, '#6b3b25');
  ctx.beginPath(); ctx.moveTo(800, 720); ctx.lineTo(805, 800); inkStroke(ctx, 1.2, '#dfe8ff');
  ctx.beginPath(); ctx.moveTo(250, 870); ctx.lineTo(310, 870); ctx.lineTo(300, 930); ctx.lineTo(260, 930); ctx.closePath();
  fillAndInk(ctx, '#9aa6b8', 3);
}

function drawFireflies(ctx) {
  const rng = makeRng(41);
  for (let i = 0; i < 22; i++) {
    const x = 40 + rng() * 920;
    const y = 470 + rng() * 260;
    drawSoftGlow(ctx, x, y, 14, '#eaff7a', 0.7);
    ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fillStyle = '#f6ffb0'; ctx.fill();
  }
}
