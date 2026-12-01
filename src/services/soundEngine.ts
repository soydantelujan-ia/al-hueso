/**
 * Motor de audio potente original de "Al hueso" (Web Audio API + DynamicsCompressorNode).
 * Portado 1:1 desde el prototipo original de Gemini Canvas:
 * - Síntesis multi-oscilador (triangle + sawtooth + sine) con ligero detune (+6 / -5 cents)
 * - Ruido blanco filtrado (bandpass 1100Hz -> 3400Hz) para roce de cartas y mezcla
 * - Compresor dinámico (-16 dB, ratio 10) para sonar fuerte y claro en parlantes de celular
 */
type WaveType = OscillatorType;

interface ToneOptions {
  freqs?: number[];
  typeMix?: WaveType[];
  duration?: number;
  gainPeak?: number;
  delay?: number;
  slideTo?: number | null;
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private masterGain: GainNode | null = null;
  private enabled = true;

  public setEnabled(next: boolean): void {
    this.enabled = Boolean(next);
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public unlock(): void {
    const ctx = this.initContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
  }

  private initContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();

      // Compresor dinámico para maximizar sonoridad sin distorsión en parlantes de celular
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(12, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(10, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.002, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.15, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.95, this.ctx.currentTime);

      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone({
    freqs = [440],
    typeMix = ['triangle', 'sawtooth', 'sine'],
    duration = 0.18,
    gainPeak = 0.75,
    delay = 0,
    slideTo = null,
  }: ToneOptions): void {
    if (!this.enabled) return;
    const audioCtx = this.initContext();
    if (!audioCtx || !this.compressor) return;

    const start = audioCtx.currentTime + delay;
    const end = start + duration;

    freqs.forEach((freq, fIdx) => {
      const perVoiceGain = gainPeak / Math.sqrt(freqs.length * typeMix.length);

      typeMix.forEach((waveType, wIdx) => {
        const osc = audioCtx.createOscillator();
        const env = audioCtx.createGain();

        osc.type = waveType;
        const detuneCents = wIdx === 1 ? 6 : wIdx === 2 ? -5 : 0;
        osc.detune.setValueAtTime(detuneCents, start);
        osc.frequency.setValueAtTime(freq, start);

        if (slideTo && fIdx === 0) {
          osc.frequency.exponentialRampToValueAtTime(slideTo, end);
        }

        const weight = waveType === 'sawtooth' ? 0.55 : 1.0;
        const peak = Math.min(0.95, perVoiceGain * weight);

        env.gain.setValueAtTime(0.001, start);
        env.gain.linearRampToValueAtTime(peak, start + 0.012);
        env.gain.exponentialRampToValueAtTime(0.001, end);

        osc.connect(env);
        env.connect(this.compressor!);

        osc.start(start);
        osc.stop(end + 0.02);
      });
    });
  }

  private cardSwipe(isShuffle = false): void {
    if (!this.enabled) return;
    const audioCtx = this.initContext();
    if (!audioCtx || !this.compressor) return;

    const swipes = isShuffle ? 3 : 1;
    for (let s = 0; s < swipes; s += 1) {
      const start = audioCtx.currentTime + s * 0.065;
      const dur = 0.095;
      const bufferSize = Math.floor(audioCtx.sampleRate * dur);
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = audioCtx.createBufferSource();
      noise.buffer = buffer;

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1100, start);
      filter.frequency.exponentialRampToValueAtTime(3400, start + dur);
      filter.Q.setValueAtTime(1.6, start);

      const env = audioCtx.createGain();
      env.gain.setValueAtTime(0.001, start);
      env.gain.linearRampToValueAtTime(0.85, start + 0.015);
      env.gain.exponentialRampToValueAtTime(0.001, start + dur);

      noise.connect(filter);
      filter.connect(env);
      env.connect(this.compressor);

      noise.start(start);
      noise.stop(start + dur + 0.01);
    }
  }

  // 1. Clic táctil limpio para botones y mazos
  public playTap(): void {
    this.playTone({
      freqs: [520],
      typeMix: ['triangle', 'sine'],
      duration: 0.055,
      gainPeak: 0.5,
      slideTo: 340,
    });
  }

  // 2. Cuenta regresiva 3... 2... 1... (golpes graves y percusivos ascendentes)
  public playCountdownTick(step: 3 | 2 | 1): void {
    const map: Record<3 | 2 | 1, number> = {
      3: 350,
      2: 440,
      1: 550,
    };
    const baseFreq = map[step] || 440;
    this.playTone({
      freqs: [baseFreq * 0.5, baseFreq],
      typeMix: ['triangle', 'sawtooth', 'sine'],
      duration: 0.22,
      gainPeak: 0.9,
    });
  }

  // 3. ¡PULGARES YA! (acorde/bocina doble de programa de juegos bien fuerte y brillante)
  public playThumbsGo(): void {
    this.playTone({
      freqs: [660, 880, 1100],
      typeMix: ['triangle', 'sawtooth', 'sine'],
      duration: 0.16,
      gainPeak: 0.95,
      delay: 0,
    });
    this.playTone({
      freqs: [660, 880, 1100],
      typeMix: ['triangle', 'sawtooth', 'sine'],
      duration: 0.48,
      gainPeak: 0.98,
      delay: 0.14,
    });
  }

  // 4. Siguiente / anterior carta (roce rápido de carta con ruido blanco filtrado)
  public playCardFlip(): void {
    this.cardSwipe(false);
  }

  // 4b. Mezclar mazo (triple roce rápido de cartas)
  public playShuffle(): void {
    this.cardSwipe(true);
  }

  // 5. Tick rápido de ruleta para sorteos
  public playRouletteTick(pitchStep = 0): void {
    const freq = 480 + (pitchStep % 6) * 45;
    this.playTone({
      freqs: [freq],
      typeMix: ['triangle', 'sawtooth'],
      duration: 0.045,
      gainPeak: 0.65,
    });
  }

  // 6. Remate festivo al salir elegido un jugador (Quién arranca / Abogado del Diablo)
  public playRouletteWinner(): void {
    this.playTone({
      freqs: [587.33, 880],
      typeMix: ['triangle', 'sawtooth', 'sine'],
      duration: 0.13,
      gainPeak: 0.9,
      delay: 0,
    });
    this.playTone({
      freqs: [783.99, 1174.66],
      typeMix: ['triangle', 'sawtooth', 'sine'],
      duration: 0.34,
      gainPeak: 0.95,
      delay: 0.11,
    });
  }

  public playDevilsAdvocate(): void {
    this.playRouletteWinner();
  }

  // 7. Sumar punto (+1): doble campanita ascendente 587Hz -> 880Hz
  public playPoint(): void {
    this.playTone({
      freqs: [587.33, 1174.66],
      typeMix: ['triangle', 'sine'],
      duration: 0.12,
      gainPeak: 0.85,
      delay: 0,
    });
    this.playTone({
      freqs: [880, 1760],
      typeMix: ['triangle', 'sine'],
      duration: 0.28,
      gainPeak: 0.92,
      delay: 0.1,
    });
  }

  // 8. Fin del cronómetro opcional de debate
  public playTimerDone(): void {
    this.playThumbsGo();
  }
}

export const soundEngine = new SoundEngine();
