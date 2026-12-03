/**
 * Optionales Meeresrauschen – rein synthetisch (WebAudio), keine Audiodatei.
 * Braunes Rauschen durch einen Tiefpass, dessen Frequenz und Pegel von einem
 * langsamen LFO moduliert werden = anrollende Wellen. Startet nur auf Klick.
 * Der Audio-Zustand überlebt Seitenwechsel (Modul-Singleton).
 */
import type { Mount } from '../core/app';

let audio: { ctx: AudioContext; master: GainNode } | null = null;
let playing = false;

function build() {
  const ctx = new AudioContext();
  const len = ctx.sampleRate * 4;
  const buffer = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5;
    }
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 600;
  const swell = ctx.createGain();
  swell.gain.value = 0.5;

  // Wellen-LFO (~ alle 7 s eine Welle)
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.14;
  const lfoToFreq = ctx.createGain();
  lfoToFreq.gain.value = 420;
  const lfoToGain = ctx.createGain();
  lfoToGain.gain.value = 0.35;
  lfo.connect(lfoToFreq).connect(filter.frequency);
  lfo.connect(lfoToGain).connect(swell.gain);

  const master = ctx.createGain();
  master.gain.value = 0;
  src.connect(filter).connect(swell).connect(master).connect(ctx.destination);
  src.start();
  lfo.start();
  return { ctx, master };
}

function setPlaying(on: boolean) {
  if (on && !audio) audio = build();
  if (!audio) return;
  const { ctx, master } = audio;
  if (on) void ctx.resume();
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(on ? 0.22 : 0, ctx.currentTime, 0.8);
  playing = on;
}

const mountSurf: Mount = (el) => {
  const sync = () => {
    el.setAttribute('aria-pressed', String(playing));
    el.dataset.playing = String(playing);
  };
  const toggle = () => {
    setPlaying(!playing);
    sync();
  };
  sync();
  el.addEventListener('click', toggle);
  return () => el.removeEventListener('click', toggle);
};

export default mountSurf;
