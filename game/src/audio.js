// Synthesised sound effects (WebAudio, no files): splash, plink for a nibble, bell for the take,
// reel clicks, line snap, and a little fanfare on landing. Silent until the first user gesture.
let ac = null;

function ctx() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ac = new AC();
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}

function tone(freq, dur, type = 'sine', gain = 0.15, slide = 0) {
  const a = ctx(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, a.currentTime);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  o.connect(g).connect(a.destination);
  o.start(); o.stop(a.currentTime + dur);
}

function noise(dur, gain = 0.2, lowpass = 1200) {
  const a = ctx(); if (!a) return;
  const buf = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  src.buffer = buf; f.type = 'lowpass'; f.frequency.value = lowpass; g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination);
  src.start();
}

export const sfx = {
  cast: () => noise(0.25, 0.08, 3000),
  splash: () => { noise(0.4, 0.25, 900); tone(320, 0.2, 'sine', 0.05, -200); },
  nibble: () => tone(880, 0.08, 'triangle', 0.08),
  take: () => { tone(660, 0.12, 'square', 0.08); setTimeout(() => tone(990, 0.18, 'square', 0.08), 90); },
  hook: () => tone(200, 0.15, 'sawtooth', 0.1, 120),
  reel: () => tone(1400, 0.02, 'square', 0.03),
  snap: () => { noise(0.15, 0.3, 5000); tone(1200, 0.25, 'sawtooth', 0.08, -1000); },
  spook: () => tone(400, 0.3, 'sine', 0.08, -250),
  land: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.1), i * 90)),
  coin: () => tone(1320, 0.1, 'square', 0.05),
};
