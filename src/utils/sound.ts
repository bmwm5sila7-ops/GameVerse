// Procedural Web Audio API sound synthesizer (zero external audio files needed)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(val: boolean) {
    this.enabled = val;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    endFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  public click() {
    this.playTone(540, 0.06, 'triangle', 0.06, 760);
  }

  public score() {
    this.playTone(523.25, 0.09, 'sine', 0.09, 783.99);
    setTimeout(() => this.playTone(987.77, 0.12, 'sine', 0.07), 55);
  }

  public bonus() {
    this.playTone(659.25, 0.08, 'triangle', 0.08);
    setTimeout(() => this.playTone(880, 0.08, 'triangle', 0.08), 65);
    setTimeout(() => this.playTone(1174.66, 0.14, 'triangle', 0.09), 130);
  }

  public move() {
    this.playTone(320, 0.045, 'sine', 0.04, 380);
  }

  public win() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 0.16, 'triangle', 0.08), idx * 80);
    });
  }

  public gameOver() {
    this.playTone(320, 0.18, 'sawtooth', 0.06, 140);
    setTimeout(() => this.playTone(180, 0.25, 'sawtooth', 0.05, 85), 140);
  }
}

export const soundFX = new SoundEngine();
