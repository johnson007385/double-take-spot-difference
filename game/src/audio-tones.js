// audio-tones.js — all sound is synthesized with WebAudio: no audio files.
// A bright two-note chime for a find (rising with the streak), a low buzz
// for a wrong guess, a soft blip for a hint, and a little fanfare for a win.

let context = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function audioContext() {
  if (!context) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, startOffset, duration, type = 'sine', volume = 0.16) {
  if (muted) return;
  const ctx = audioContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = ctx.currentTime + startOffset;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

/** Find chime; pitch climbs a step with each streak link. */
export function playFound(streak = 1) {
  const base = 660 * Math.pow(2, Math.min(streak - 1, 6) / 12);
  tone(base, 0, 0.16, 'sine', 0.18);
  tone(base * 1.5, 0.09, 0.24, 'sine', 0.18);
}

export function playWrong() {
  tone(196, 0, 0.22, 'sawtooth', 0.07);
  tone(147, 0.05, 0.26, 'sawtooth', 0.07);
}

export function playHint() {
  tone(880, 0, 0.14, 'triangle', 0.12);
  tone(1175, 0.12, 0.2, 'triangle', 0.1);
}

export function playWin() {
  [523, 659, 784, 1047].forEach((freq, i) => tone(freq, i * 0.13, 0.34, 'triangle', 0.17));
  tone(1319, 0.55, 0.5, 'sine', 0.14);
}

export function playLose() {
  [392, 330, 262].forEach((freq, i) => tone(freq, i * 0.18, 0.32, 'triangle', 0.13));
}

export function playClick() {
  tone(740, 0, 0.07, 'triangle', 0.08);
}
