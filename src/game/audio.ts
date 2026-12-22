// 100% offline synthesized sound engine via Web Audio API.
// Zero network requests or large MP3 assets — ideal for low-storage Android 9 devices.

class MimiAudio {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private musicEnabled = false;
  private musicTimer: number | null = null;
  private musicStep = 0;

  // Gentle music-box lullaby notes (pentatonic C major)
  private readonly melody = [
    523.25, 659.25, 783.99, 659.25,
    587.33, 698.46, 880.0, 698.46,
    523.25, 659.25, 783.99, 1046.5,
    880.0, 783.99, 659.25, 587.33,
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
  }

  public setSettings(sfxEnabled: boolean, musicEnabled: boolean) {
    this.sfxEnabled = sfxEnabled;
    const prevMusic = this.musicEnabled;
    this.musicEnabled = musicEnabled;
    if (musicEnabled && !prevMusic) {
      this.startMusic();
    } else if (!musicEnabled && prevMusic) {
      this.stopMusic();
    }
  }

  public startMusic() {
    if (!this.musicEnabled || this.musicTimer !== null) return;
    this.ensureContext();
    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== 'running') return;
      const freq = this.melody[this.musicStep % this.melody.length];
      this.musicStep += 1;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.025, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.65);

      // Soft bass pulse every 4 beats
      if (this.musicStep % 4 === 1) {
        const bass = ctx.createOscillator();
        const bGain = ctx.createGain();
        bass.type = 'triangle';
        bass.frequency.setValueAtTime(freq * 0.25, now);
        bGain.gain.setValueAtTime(0.0001, now);
        bGain.gain.exponentialRampToValueAtTime(0.018, now + 0.05);
        bGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
        bass.connect(bGain);
        bGain.connect(ctx.destination);
        bass.start(now);
        bass.stop(now + 0.95);
      }
    }, 680);
  }

  public stopMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private tone(
    freq: number,
    endFreq: number,
    duration: number,
    volume = 0.08,
    type: OscillatorType = 'sine',
    delay = 0
  ) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.025, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  public playClick() {
    this.tone(620, 760, 0.06, 0.05, 'triangle');
  }

  public playMeow() {
    this.tone(540, 880, 0.16, 0.085, 'triangle', 0);
    this.tone(880, 620, 0.22, 0.075, 'sine', 0.14);
  }

  public playPurr() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(92, now);
    lfo.frequency.setValueAtTime(24, now);
    lfoGain.gain.setValueAtTime(0.035, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.12);
    gain.gain.linearRampToValueAtTime(0.001, now + 0.58);
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.62);
    lfo.stop(now + 0.62);
  }

  public playEat() {
    this.tone(360, 220, 0.07, 0.07, 'square', 0);
    this.tone(420, 260, 0.07, 0.07, 'square', 0.11);
    this.tone(480, 300, 0.08, 0.06, 'triangle', 0.22);
    this.tone(660, 880, 0.14, 0.05, 'sine', 0.34);
  }

  public playDrink() {
    this.tone(420, 620, 0.09, 0.06, 'sine', 0);
    this.tone(480, 700, 0.09, 0.06, 'sine', 0.11);
    this.tone(540, 780, 0.11, 0.06, 'sine', 0.22);
  }

  public playBath() {
    this.tone(520, 960, 0.09, 0.05, 'sine', 0);
    this.tone(640, 1180, 0.09, 0.05, 'sine', 0.08);
    this.tone(760, 1340, 0.1, 0.05, 'sine', 0.16);
    this.tone(680, 1220, 0.11, 0.05, 'sine', 0.26);
  }

  public playJump() {
    this.tone(340, 720, 0.16, 0.07, 'triangle', 0);
  }

  public playCoin() {
    this.tone(880, 880, 0.08, 0.06, 'sine', 0);
    this.tone(1320, 1320, 0.16, 0.065, 'sine', 0.07);
  }

  public playMatch() {
    this.tone(523.25, 523.25, 0.09, 0.065, 'triangle', 0);
    this.tone(659.25, 659.25, 0.09, 0.065, 'triangle', 0.07);
    this.tone(783.99, 783.99, 0.15, 0.07, 'sine', 0.14);
  }

  public playMiss() {
    this.tone(240, 160, 0.18, 0.07, 'sawtooth', 0);
  }

  public playReward() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.tone(n, n, 0.14, 0.07, 'triangle', i * 0.075));
  }

  public playLevelUp() {
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
    notes.forEach((n, i) => this.tone(n, n, 0.16, 0.075, 'sine', i * 0.07));
  }

  public playCare() {
    this.tone(440, 554.37, 0.16, 0.06, 'sine', 0);
    this.tone(554.37, 659.25, 0.18, 0.06, 'sine', 0.12);
    this.tone(659.25, 880, 0.25, 0.07, 'sine', 0.24);
  }

  public playSleep() {
    this.tone(523.25, 440, 0.22, 0.05, 'sine', 0);
    this.tone(440, 349.23, 0.28, 0.05, 'sine', 0.18);
  }
}

export const soundEngine = new MimiAudio();
