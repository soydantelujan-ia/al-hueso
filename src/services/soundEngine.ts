/**
 * Motor de audio sintetizado vía Web Audio API + DynamicsCompressorNode
 * Optimizado para sonar fuerte y claro en parlantes de celular y funcionar 100% offline.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private outputNode: AudioNode | null = null;
  private enabled = true;

  public setEnabled(next: boolean): void {
    this.enabled = next;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-18, this.ctx.currentTime);
      compressor.knee.setValueAtTime(12, this.ctx.currentTime);
      compressor.ratio.setValueAtTime(8, this.ctx.currentTime);
      compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
      compressor.release.setValueAtTime(0.15, this.ctx.currentTime);

      const masterGain = this.ctx.createGain();
      masterGain.gain.setValueAtTime(1.15, this.ctx.currentTime);

      compressor.connect(masterGain);
      masterGain.connect(this.ctx.destination);
      this.outputNode = compressor;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    type: OscillatorType = 'triangle',
    volume = 0.55,
    delaySec = 0,
  ): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.outputNode) return;

    const start = ctx.currentTime + delaySec;
    const stop = start + durationSec;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, start);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), stop);
    }

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(volume, start + Math.min(0.015, durationSec * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.001, stop);

    osc.connect(gain);
    gain.connect(this.outputNode);

    osc.start(start);
    osc.stop(stop + 0.02);
  }

  public playTap(): void {
    this.tone(520, 420, 0.045, 'triangle', 0.3);
  }

  public playCardFlip(): void {
    this.tone(360, 640, 0.08, 'sine', 0.35);
    this.tone(680, 740, 0.06, 'triangle', 0.22, 0.04);
  }

  public playShuffle(): void {
    for (let i = 0; i < 4; i += 1) {
      this.tone(320 + i * 90, 480 + i * 95, 0.055, 'triangle', 0.32, i * 0.045);
    }
  }

  public playCountdownTick(step: 3 | 2 | 1): void {
    const freqMap: Record<3 | 2 | 1, number> = { 3: 440, 2: 523.25, 1: 659.25 };
    const f = freqMap[step];
    this.tone(f, f * 0.96, 0.17, 'square', 0.52);
    this.tone(f * 0.5, f * 0.5, 0.14, 'triangle', 0.45);
  }

  public playThumbsGo(): void {
    // Doble timbre potente estilo game-show para "¡PULGARES YA!"
    this.tone(784, 880, 0.18, 'sawtooth', 0.65, 0);
    this.tone(1046.5, 1174.66, 0.38, 'square', 0.72, 0.11);
    this.tone(523.25, 523.25, 0.35, 'triangle', 0.55, 0.11);
  }

  public playRouletteTick(stepIndex = 0): void {
    const f = 480 + (stepIndex % 5) * 65;
    this.tone(f, f * 0.85, 0.045, 'triangle', 0.42);
  }

  public playRouletteWinner(): void {
    this.tone(523.25, 523.25, 0.11, 'triangle', 0.6, 0);
    this.tone(659.25, 659.25, 0.11, 'triangle', 0.62, 0.09);
    this.tone(783.99, 783.99, 0.14, 'triangle', 0.65, 0.18);
    this.tone(1046.5, 1046.5, 0.32, 'square', 0.58, 0.27);
  }

  public playDevilsAdvocate(): void {
    // Acorde dramático descendente/tenso para Abogado del Diablo
    this.tone(311.13, 293.66, 0.22, 'sawtooth', 0.58, 0);
    this.tone(466.16, 440, 0.28, 'sawtooth', 0.55, 0.14);
    this.tone(622.25, 587.33, 0.36, 'square', 0.52, 0.24);
  }

  public playPoint(): void {
    this.tone(987.77, 987.77, 0.09, 'sine', 0.6, 0);
    this.tone(1318.51, 1318.51, 0.24, 'triangle', 0.65, 0.08);
  }

  public playTimerDone(): void {
    for (let i = 0; i < 3; i += 1) {
      this.tone(880, 784, 0.14, 'square', 0.62, i * 0.18);
    }
  }
}

export const soundEngine = new SoundEngine();
