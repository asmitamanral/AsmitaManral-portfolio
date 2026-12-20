export class GardenAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private enabled = false;
  private activeNodes: AudioNode[] = [];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      this.ctx = new AudioCtor();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);
      this.startAmbientBed();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private startAmbientBed(): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;

    // Gentle filtered breeze noise
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.025 * white) / 1.025;
      data[i] = last * 1.4;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 460;
    filter.Q.value = 0.7;

    this.ambientGain = ctx.createGain();
    this.ambientGain.gain.value = 0.06;

    noise.connect(filter);
    filter.connect(this.ambientGain);
    this.ambientGain.connect(this.masterGain);
    noise.start();
    this.activeNodes.push(noise, filter, this.ambientGain);
  }

  setEnabled(on: boolean): void {
    this.enabled = on;
    const ctx = on ? this.ensureContext() : this.ctx;
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(on ? 0.28 : 0.0001, now, 0.22);
    if (on) {
      this.playSparkle([523.25, 659.25, 783.99], 0.14);
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  private playTone(
    freq: number,
    duration: number,
    volume: number,
    type: OscillatorType = 'sine',
    delay = 0,
  ): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + duration + 0.04);
  }

  private playSparkle(notes: number[], volume = 0.18, step = 0.075): void {
    notes.forEach((f, i) => {
      this.playTone(f, 0.72, volume * (1 - i * 0.1), 'triangle', i * step);
      this.playTone(f * 2, 0.45, volume * 0.26, 'sine', i * step + 0.015);
    });
  }

  playCollect(combo = 1): void {
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    const base = scale[Math.min(scale.length - 1, Math.max(0, combo - 1))];
    this.playTone(base, 0.48, 0.2, 'triangle', 0);
    this.playTone(base * 1.5, 0.36, 0.1, 'sine', 0.035);
  }

  playCrystal(): void {
    this.playSparkle([659.25, 783.99, 987.77, 1318.5], 0.22, 0.06);
  }

  playPortal(): void {
    this.playSparkle([392, 493.88, 587.33, 783.99, 987.77], 0.18, 0.085);
  }

  playDash(): void {
    this.playTone(340, 0.18, 0.12, 'sine', 0);
    this.playTone(540, 0.24, 0.1, 'triangle', 0.04);
  }

  playHit(): void {
    this.playTone(196, 0.26, 0.22, 'sawtooth', 0);
    this.playTone(146.83, 0.32, 0.18, 'triangle', 0.04);
  }

  playVictory(): void {
    this.playSparkle([523.25, 659.25, 783.99, 1046.5, 1174.66, 1318.5], 0.22, 0.095);
  }

  playReward(): void {
    this.playSparkle([587.33, 783.99, 987.77, 1174.66], 0.24, 0.085);
  }

  playCustomize(): void {
    this.playTone(698.46, 0.24, 0.12, 'triangle', 0);
    this.playTone(1046.5, 0.22, 0.06, 'sine', 0.03);
  }

  dispose(): void {
    for (const node of this.activeNodes) {
      if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
        try {
          (node as AudioBufferSourceNode).stop();
        } catch {
          // already stopped
        }
      }
      node.disconnect();
    }
    this.activeNodes = [];
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.masterGain = null;
    this.ambientGain = null;
  }
}
