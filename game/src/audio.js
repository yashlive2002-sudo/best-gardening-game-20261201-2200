// Every sound is synthesised with the Web Audio API at play time (no sound files): a splash for the
// can, a soft thud for the hoe, a pluck for the harvest, a chime for coins, a lullaby at night.

let context = null;
let muted = false;

function ctx() {
  if (!context) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    context = new AudioContextClass();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, duration, { type = 'sine', gain = 0.12, delay = 0, slide = 0 } = {}) {
  const ac = ctx();
  if (!ac || muted) return;
  const start = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), start + duration);
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(amp).connect(ac.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

function noise(duration, { gain = 0.1, filter = 1200, delay = 0 } = {}) {
  const ac = ctx();
  if (!ac || muted) return;
  const length = Math.floor(ac.sampleRate * duration);
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const lowpass = ac.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = filter;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(lowpass).connect(amp).connect(ac.destination);
  src.start(ac.currentTime + delay);
}

const SOUNDS = {
  water: () => noise(0.35, { gain: 0.16, filter: 2600 }),
  till: () => { noise(0.12, { gain: 0.2, filter: 500 }); tone(90, 0.12, { type: 'triangle', gain: 0.12 }); },
  clear: () => noise(0.2, { gain: 0.14, filter: 900 }),
  plant: () => tone(520, 0.08, { type: 'triangle', gain: 0.08, slide: 200 }),
  compost: () => noise(0.18, { gain: 0.12, filter: 400 }),
  harvest: () => { tone(660, 0.1, { type: 'triangle' }); tone(990, 0.14, { type: 'triangle', delay: 0.06 }); },
  coins: () => { tone(1320, 0.12, { gain: 0.08 }); tone(1760, 0.18, { gain: 0.08, delay: 0.08 }); },
  buy: () => tone(880, 0.08, { gain: 0.07 }),
  refill: () => { noise(0.5, { gain: 0.1, filter: 1800 }); tone(300, 0.4, { gain: 0.04, slide: 400 }); },
  refuse: () => tone(180, 0.14, { type: 'square', gain: 0.04 }),
  night: () => [523, 659, 784, 659, 523].forEach((f, i) => tone(f / 2, 0.5, { gain: 0.06, delay: i * 0.22 })),
  morning: () => [392, 523, 659, 784].forEach((f, i) => tone(f, 0.25, { type: 'triangle', gain: 0.06, delay: i * 0.1 })),
};

export function playFor(events) {
  for (const e of events) SOUNDS[e.type]?.();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
