// Ember Clash — audio.js
// One job: tiny synthesized sound effects through WebAudio. No audio files,
// no network, no music loop — just short blips built from oscillators.
// Audio starts only after the first user gesture, as browsers require.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.22;
      this.master.connect(this.ctx.destination);
    } catch (err) {
      this.ctx = null;
    }
  }

  blip(freqStart, freqEnd, duration, type, volume) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), now + duration);
    gain.gain.setValueAtTime(volume || 0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  noise(duration, volume) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const length = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume || 0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    source.connect(gain);
    gain.connect(this.master);
    source.start(now);
  }

  punch() { this.blip(180, 60, 0.09, 'square', 0.6); this.noise(0.06, 0.35); }
  kick() { this.blip(120, 45, 0.14, 'sawtooth', 0.6); this.noise(0.09, 0.3); }
  block() { this.blip(900, 700, 0.06, 'triangle', 0.4); }
  whiff() { this.noise(0.08, 0.12); }
  fireball() { this.blip(320, 900, 0.22, 'sawtooth', 0.35); }
  ko() { this.blip(90, 28, 0.7, 'sawtooth', 0.8); this.noise(0.5, 0.5); }
  bell() { this.blip(1180, 1150, 0.5, 'sine', 0.5); this.blip(1560, 1500, 0.4, 'sine', 0.3); }
  jump() { this.blip(280, 520, 0.12, 'sine', 0.25); }
}
