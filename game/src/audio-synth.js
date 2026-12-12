// audio-synth.js — WebAudio-synthesised SFX (no audio files): card whoosh, bell tolls,
// hits, coins and win/lose stingers. Created lazily on first user gesture.
let ctx = null;
export const audio = {
  muted: false,
  ensure() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
    if (ctx?.state === 'suspended') ctx.resume();
    return ctx;
  },
  tone(freq, dur = 0.18, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
    if (this.muted || !this.ensure()) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator(), amp = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  },
  noise(dur = 0.14, gain = 0.08, delay = 0) {
    if (this.muted || !this.ensure()) return;
    const t = ctx.currentTime + delay;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = ctx.createBufferSource(); src.buffer = buffer;
    const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = 900;
    const amp = ctx.createGain(); amp.gain.value = gain;
    src.connect(filter).connect(amp).connect(ctx.destination); src.start(t);
  },
  sfx(name) {
    switch (name) {
      case 'play': this.noise(0.12, 0.06); this.tone(520, 0.1, 'triangle', 0.05, 760); break;
      case 'hit': this.noise(0.16, 0.11); this.tone(150, 0.16, 'square', 0.05, 70); break;
      case 'hurt': this.tone(220, 0.22, 'sawtooth', 0.07, 110); break;
      case 'block': this.tone(340, 0.14, 'triangle', 0.09, 240); this.tone(680, 0.1, 'sine', 0.05); break;
      case 'coin': this.tone(1180, 0.09, 'square', 0.045); this.tone(1560, 0.14, 'square', 0.045, null, 0.07); break;
      case 'select': this.tone(660, 0.07, 'sine', 0.05); break;
      case 'potion': this.tone(420, 0.2, 'sine', 0.08, 840); break;
      case 'turn': this.tone(196, 0.5, 'sine', 0.1); this.tone(294, 0.4, 'sine', 0.05, null, 0.02); break;
      case 'win': [392, 523, 659, 784].forEach((f, i) => this.tone(f, 0.42, 'triangle', 0.09, null, i * 0.13)); break;
      case 'lose': [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.5, 'triangle', 0.09, null, i * 0.17)); break;
    }
  },
};
