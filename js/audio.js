const Audio = {
  ctx: null,

  init() {
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) { /* no audio */ }
  },

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },

  _beep(freq, duration, type, vol, delay = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const osc  = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.start(t);
    osc.stop(t + duration + 0.01);
  },

  play(name) {
    if (!this.ctx) return;
    switch (name) {
      case 'shoot':
        this._beep(900, 0.07, 'sawtooth', 0.12);
        break;
      case 'enemyHit':
        this._beep(350, 0.05, 'square', 0.18);
        break;
      case 'enemyDeath':
        this._beep(140, 0.14, 'sawtooth', 0.22);
        this._beep(100, 0.18, 'sawtooth', 0.18, 0.05);
        break;
      case 'playerHit':
        this._beep(80, 0.18, 'sawtooth', 0.4);
        break;
      case 'waveClear':
        this._beep(550, 0.1, 'square', 0.22);
        this._beep(660, 0.1, 'square', 0.22, 0.12);
        this._beep(880, 0.18, 'square', 0.22, 0.24);
        break;
      case 'levelComplete':
        [440, 550, 660, 880].forEach((f, i) => this._beep(f, 0.15, 'square', 0.25, i * 0.12));
        break;
      case 'gameOver':
        [440, 330, 220, 110].forEach((f, i) => this._beep(f, 0.2, 'sawtooth', 0.28, i * 0.15));
        break;
    }
  }
};
