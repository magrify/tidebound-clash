// Synthesized sound effects and a small music loop with WebAudio. No audio files.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.musicTimer = 0;
    this.step = 0;
    this.enabled = false;
  }
  unlock() {
    if (this.ctx) { this.enabled = true; return; }
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.enabled = true;
    } catch { this.enabled = false; }
  }
  tone(freq, dur, type, gain, slide) {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + dur);
    amp.gain.setValueAtTime(gain || 0.08, t);
    amp.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t); osc.stop(t + dur);
  }
  playHit(heavy) { this.tone(heavy ? 140 : 220, 0.12, 'square', 0.14, 60); }
  playBlock() { this.tone(320, 0.07, 'triangle', 0.09, 240); }
  playSwing() { this.tone(520, 0.06, 'sawtooth', 0.04, 180); }
  playSpecial() { this.tone(180, 0.28, 'sawtooth', 0.1, 720); }
  playJump() { this.tone(300, 0.12, 'sine', 0.06, 560); }
  playKo() { this.tone(420, 0.6, 'square', 0.13, 40); }
  playBell() { this.tone(880, 0.3, 'sine', 0.1, 860); this.tone(1320, 0.22, 'sine', 0.05, 1300); }
  updateMusic(playing) {
    if (!this.enabled || !this.ctx || !playing) return;
    this.musicTimer -= 1;
    if (this.musicTimer > 0) return;
    this.musicTimer = 15;
    const bass = [55, 55, 82.4, 65.4, 55, 55, 98, 73.4];
    const lead = [220, 0, 261.6, 329.6, 0, 293.7, 261.6, 0];
    const i = this.step % 8;
    if (bass[i]) this.tone(bass[i], 0.22, 'triangle', 0.055);
    if (lead[i]) this.tone(lead[i], 0.16, 'square', 0.022);
    this.step += 1;
  }
}
