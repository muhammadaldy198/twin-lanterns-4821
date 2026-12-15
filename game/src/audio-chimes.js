// All sound is synthesized with WebAudio: find chimes that climb with the streak, a miss buzz,
// a hint shimmer, a level fanfare, a low-time tick and a soft ambient pad. No audio files.

const PENTATONIC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);

export function createAudio() {
  let ac = null;
  let master = null;
  let muted = false;
  let pad = null;

  function ensureContext() {
    if (!ac) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      ac = new Ctor();
      master = ac.createGain();
      master.gain.value = muted ? 0 : 0.7;
      master.connect(ac.destination);
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }

  function tone(freq, start, dur, { type = 'sine', gain = 0.25, attack = 0.005, glideTo = null } = {}) {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(gain, start + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g).connect(master);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  }

  function playFoundChime(streak) {
    if (!ensureContext()) return;
    const t = ac.currentTime;
    const base = 72 + Math.min(streak - 1, 6) * 2;
    [0, 2, 4].forEach((step, i) => {
      const note = base + PENTATONIC[step + Math.min(streak, 5)] - PENTATONIC[Math.min(streak, 5)];
      tone(midiToHz(note), t + i * 0.07, 0.6, { type: 'triangle', gain: 0.22 });
      tone(midiToHz(note + 12), t + i * 0.07, 0.35, { type: 'sine', gain: 0.08 });
    });
  }

  function playMissBuzz() {
    if (!ensureContext()) return;
    const t = ac.currentTime;
    tone(180, t, 0.28, { type: 'square', gain: 0.09, glideTo: 90 });
    tone(120, t + 0.05, 0.3, { type: 'sawtooth', gain: 0.06, glideTo: 70 });
  }

  function playHintShimmer() {
    if (!ensureContext()) return;
    const t = ac.currentTime;
    [84, 88, 91, 96, 91, 96].forEach((m, i) => tone(midiToHz(m), t + i * 0.05, 0.4, { gain: 0.07 }));
  }

  function playClick() {
    if (!ensureContext()) return;
    tone(900, ac.currentTime, 0.06, { type: 'square', gain: 0.04, glideTo: 500 });
  }

  function playLowTimeTick() {
    if (!ensureContext()) return;
    tone(1400, ac.currentTime, 0.05, { type: 'square', gain: 0.035 });
  }

  function playLevelFanfare() {
    if (!ensureContext()) return;
    const t = ac.currentTime;
    [72, 76, 79, 84, 79, 84, 88].forEach((m, i) => tone(midiToHz(m), t + i * 0.11, i === 6 ? 1.1 : 0.3, { type: 'triangle', gain: 0.2 }));
    tone(midiToHz(48), t, 1.6, { type: 'sine', gain: 0.15 });
  }

  function playTimeUp() {
    if (!ensureContext()) return;
    const t = ac.currentTime;
    [67, 63, 60, 55].forEach((m, i) => tone(midiToHz(m), t + i * 0.18, 0.5, { type: 'triangle', gain: 0.16 }));
  }

  /** A quiet two-chord drone under play; the root shifts per level. */
  function startAmbientPad(levelIndex) {
    if (!ensureContext()) return;
    stopAmbientPad();
    const root = [50, 48, 45, 53, 47, 52][levelIndex % 6];
    const g = ac.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.05, ac.currentTime + 2);
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    g.connect(filter).connect(master);
    const oscs = [0, 7, 12, 16].map((iv, i) => {
      const o = ac.createOscillator();
      o.type = i % 2 ? 'triangle' : 'sine';
      o.frequency.value = midiToHz(root + iv);
      o.detune.value = (i - 1.5) * 6;
      o.connect(g);
      o.start();
      return o;
    });
    pad = { g, oscs };
  }

  function stopAmbientPad() {
    if (!pad || !ac) return;
    const { g, oscs } = pad;
    g.gain.cancelScheduledValues(ac.currentTime);
    g.gain.setValueAtTime(g.gain.value, ac.currentTime);
    g.gain.linearRampToValueAtTime(0, ac.currentTime + 0.6);
    oscs.forEach((o) => o.stop(ac.currentTime + 0.7));
    pad = null;
  }

  function setMuted(on) {
    muted = on;
    if (master) master.gain.setTargetAtTime(on ? 0 : 0.7, ac.currentTime, 0.05);
  }

  return {
    unlock: ensureContext, playFoundChime, playMissBuzz, playHintShimmer, playClick, playLowTimeTick,
    playLevelFanfare, playTimeUp, startAmbientPad, stopAmbientPad, setMuted, isMuted: () => muted,
  };
}
