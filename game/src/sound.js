// sound.js — tiny WebAudio blips, no audio files. M toggles mute.
let ctx = null, muted = false;
export function toggleMute() { muted = !muted; return muted; }
function tone(freq, dur = 0.12, type = 'sine', gain = 0.06, slide = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
  } catch { /* sound is optional */ }
}
export const sfx = {
  play: () => tone(520, 0.1, 'triangle', 0.05, 240),
  hit:  () => tone(160, 0.18, 'sawtooth', 0.07, -90),
  shield: () => tone(340, 0.14, 'sine', 0.05, 160),
  heal: () => { tone(660, 0.14, 'sine', 0.05); setTimeout(() => tone(880, 0.16, 'sine', 0.05), 90); },
  combo: () => { tone(784, 0.1, 'triangle', 0.06); setTimeout(() => tone(1175, 0.18, 'triangle', 0.06), 80); },
  win:  () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'triangle', 0.07), i * 140)),
  loss: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'sine', 0.07), i * 160)),
};
