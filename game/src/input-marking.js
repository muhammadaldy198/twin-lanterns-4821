// Turns mouse and keyboard input into marks on the pictures: hit testing, the keyboard crosshair
// and the hold-to-magnify lens (Shift or right mouse button).
import { HIT_SLACK } from './level-catalog.js';

const CURSOR_SPEED = 0.42; // panel widths per second while an arrow key is held
const MOVE_KEYS = {
  ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0],
  ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1],
};

/**
 * Finds the unfound difference under a point. Returns { hit } for a new find, { already } for a
 * point on a difference already marked (no penalty) or { miss } otherwise.
 */
export function findDifferenceAt(differences, found, nx, ny) {
  let best = null;
  let bestDist = Infinity;
  for (const d of differences) {
    const dist = Math.hypot(d.x - nx, d.y - ny);
    if (dist <= d.r + HIT_SLACK && dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  if (!best) return { miss: true };
  if (found.has(best.id)) {
    const unfound = differences.find((d) => !found.has(d.id) && Math.hypot(d.x - nx, d.y - ny) <= d.r + HIT_SLACK);
    return unfound ? { hit: unfound } : { already: best };
  }
  return { hit: best };
}

export function createInputController(canvas, renderer, actions) {
  const cursor = { panel: 'left', nx: 0.5, ny: 0.5, visible: false, mode: 'mouse' };
  const held = new Set();
  let shiftDown = false;
  let rightDown = false;

  const eventPoint = (e) => {
    const rect = canvas.getBoundingClientRect();
    return renderer.locatePanelPoint(e.clientX - rect.left, e.clientY - rect.top);
  };

  canvas.addEventListener('mousemove', (e) => {
    const p = eventPoint(e);
    if (!p) { cursor.visible = false; return; }
    Object.assign(cursor, p, { visible: true, mode: 'mouse' });
  });
  canvas.addEventListener('mouseleave', () => { cursor.visible = false; rightDown = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('mousedown', (e) => {
    const p = eventPoint(e);
    if (e.button === 2) { rightDown = true; if (p) Object.assign(cursor, p, { visible: true }); return; }
    if (e.button !== 0 || !p || !actions.isPlaying()) return;
    Object.assign(cursor, p, { visible: true, mode: 'mouse' });
    actions.onMark(p.panel, p.nx, p.ny);
  });
  window.addEventListener('mouseup', (e) => { if (e.button === 2) rightDown = false; });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Shift') shiftDown = true;
    if (MOVE_KEYS[e.code]) {
      held.add(e.code);
      if (actions.isPlaying()) { cursor.visible = true; cursor.mode = 'keys'; }
      e.preventDefault();
      return;
    }
    if (e.repeat) return;
    switch (e.code) {
      case 'Enter':
      case 'Space':
        e.preventDefault();
        if (actions.isPlaying()) {
          cursor.visible = true;
          actions.onMark(cursor.panel, cursor.nx, cursor.ny);
        } else actions.onConfirm();
        break;
      case 'KeyH': actions.onHint(); break;
      case 'KeyP': case 'Escape': actions.onPause(); break;
      case 'KeyM': actions.onMute(); break;
      case 'Tab':
        e.preventDefault();
        cursor.panel = cursor.panel === 'left' ? 'right' : 'left';
        break;
      default: break;
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.key === 'Shift') shiftDown = false;
    held.delete(e.code);
  });
  window.addEventListener('blur', () => { held.clear(); shiftDown = false; rightDown = false; });

  /** Moves the keyboard crosshair; the crosshair hops to the other picture at the middle seam. */
  function stepKeyboardCursor(dt) {
    if (held.size === 0) return;
    let dx = 0, dy = 0;
    held.forEach((code) => { dx += MOVE_KEYS[code][0]; dy += MOVE_KEYS[code][1]; });
    cursor.nx += dx * CURSOR_SPEED * dt;
    cursor.ny = Math.min(1, Math.max(0, cursor.ny + dy * CURSOR_SPEED * dt));
    if (cursor.nx > 1) {
      if (cursor.panel === 'left') { cursor.panel = 'right'; cursor.nx -= 1; } else cursor.nx = 1;
    } else if (cursor.nx < 0) {
      if (cursor.panel === 'right') { cursor.panel = 'left'; cursor.nx += 1; } else cursor.nx = 0;
    }
  }

  return {
    cursor,
    stepKeyboardCursor,
    isMagnifying: () => (shiftDown || rightDown) && cursor.visible,
    placeCursor(panel, nx, ny, mode = 'mouse') { Object.assign(cursor, { panel, nx, ny, visible: true, mode }); },
    setMagnifierHeld(on) { shiftDown = on; },
  };
}
