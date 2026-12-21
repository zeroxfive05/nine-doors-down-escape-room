// Tiny WebAudio synth: lock clicks, wrong-answer surge, win/lose stingers.
// No audio files, no network. Created lazily on first user gesture.
let ctx = null, muted = false;
function setMuted(m) { muted = m; return muted; }
function isMuted() { return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, t0, dur, type = 'sine', gain = 0.12, slide = 0) {
  const a = ac(); if (!a || muted) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
function noise(t0, dur, gain = 0.08, freq = 800) {
  const a = ac(); if (!a || muted) return;
  const len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination); src.start(a.currentTime + t0);
}
const sfx = {
  click()  { tone(660, 0, 0.06, 'triangle', 0.06); },
  lock()   { noise(0, 0.09, 0.14, 2400); tone(196, 0.02, 0.22, 'square', 0.07); tone(392, 0.09, 0.3, 'triangle', 0.12); tone(587, 0.16, 0.34, 'triangle', 0.1); },
  rewind() { tone(880, 0, 0.28, 'sine', 0.07, -520); },
  wrong()  { tone(160, 0, 0.32, 'sawtooth', 0.1, -70); noise(0, 0.4, 0.1, 420); },
  pickup() { tone(523, 0, 0.1, 'triangle', 0.1); tone(784, 0.08, 0.16, 'triangle', 0.1); },
  door()   { noise(0, 0.7, 0.12, 240); tone(98, 0, 0.7, 'triangle', 0.14, 40); tone(147, 0.25, 0.5, 'triangle', 0.1); },
  upgrade(){ [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.22, 'triangle', 0.11)); },
  win()    { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.5, 'triangle', 0.13)); noise(0.5, 0.8, 0.05, 3200); },
  lose()   { [330, 262, 196, 131].forEach((f, i) => tone(f, i * 0.22, 0.55, 'sine', 0.13)); noise(0, 1.1, 0.09, 300); },
  alarm()  { tone(988, 0, 0.14, 'square', 0.05); tone(988, 0.2, 0.14, 'square', 0.05); },
};
