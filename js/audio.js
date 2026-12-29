export class CarillonAudio {
  constructor() {
    this.ctx = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  playBell(frequency = 523.25) {
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Carillon bell partials (fundamental, minor third-ish, fifth, octave)
    const partials = [
      { ratio: 1.0, gain: 0.22, decay: 1.8 },
      { ratio: 2.0, gain: 0.12, decay: 1.2 },
      { ratio: 2.4, gain: 0.08, decay: 0.9 },
      { ratio: 3.0, gain: 0.06, decay: 0.7 },
    ];

    for (const p of partials) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(frequency * p.ratio, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(p.gain, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + p.decay + 0.05);
    }
  }
}
