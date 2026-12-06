// audio.js — WebAudio synth only: an espresso hiss, a chime on discovery,
// a short jukebox melody of sine notes. Never breaks the game when audio is
// unavailable (no AudioContext, no user gesture yet): every call is guarded
// and fails silent.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.melodyTimer = null;
  }

  ensure() {
    if (this.ctx) return this.ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    } catch {
      this.ctx = null;
    }
    return this.ctx;
  }

  unlock() {
    const ctx = this.ensure();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, startIn, dur, type = 'sine', gain = 0.12) {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    try {
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      const t0 = ctx.currentTime + startIn;
      amp.gain.setValueAtTime(0, t0);
      amp.gain.linearRampToValueAtTime(gain, t0 + 0.02);
      amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(amp);
      amp.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch {
      // Audio must never break the game.
    }
  }

  chime() {
    this.tone(880, 0, 0.35);
    this.tone(1318, 0.08, 0.4);
  }

  hiss() {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    try {
      const len = ctx.sampleRate * 0.9;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / len) * 0.25;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 4000;
      src.connect(filter);
      filter.connect(ctx.destination);
      src.start();
    } catch {
      // Audio must never break the game.
    }
  }

  purr() {
    this.tone(98, 0, 0.5, 'triangle', 0.08);
    this.tone(98, 0.3, 0.5, 'triangle', 0.08);
  }

  // Her song: a short waltz of sine notes, looped softly while it plays.
  playMelody() {
    const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46];
    notes.forEach((freq, i) => {
      this.tone(freq, i * 0.42, 0.5, 'sine', 0.1);
    });
  }
}
