class StudioSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private musicEnabled = false;
  private sfxVolume = 0.85;
  private musicVolume = 0.7;
  private duckMultiplier = 1.0;
  private hapticsEnabled = true;
  private musicTimer: ReturnType<typeof setInterval> | null = null;
  private activeTier: 1 | 2 | 3 | null = null;
  private musicBeat = 0;

  public setEnabled(val: boolean): void {
    this.enabled = val;
    if (!val) {
      this.stopTensionMusic();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setMusicEnabled(val: boolean): void {
    this.musicEnabled = val;
    if (!val) {
      this.stopTensionMusic();
    }
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public setSfxVolume(val: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, Number.isFinite(val) ? val : 0.85));
  }

  public getSfxVolume(): number {
    return this.sfxVolume;
  }

  public setMusicVolume(val: number): void {
    this.musicVolume = Math.max(0, Math.min(1, Number.isFinite(val) ? val : 0.7));
  }

  public getMusicVolume(): number {
    return this.musicVolume;
  }

  /**
   * Automatically reduces background tension music volume (~28%) while the Voice MC is speaking,
   * then restores full music volume once narration ends.
   */
  public setDucking(ducked: boolean): void {
    this.duckMultiplier = ducked ? 0.28 : 1.0;
  }

  public isDucked(): boolean {
    return this.duckMultiplier < 0.99;
  }

  public setHapticsEnabled(val: boolean): void {
    this.hapticsEnabled = val;
  }

  public isHapticsEnabled(): boolean {
    return this.hapticsEnabled;
  }

  public vibrate(pattern: number | number[]): void {
    if (!this.hapticsEnabled || typeof navigator === 'undefined') return;
    if (typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore browser vibration restrictions
      }
    }
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0
  ): void {
    const ctx = this.getContext();
    const scaledVol = volume * this.sfxVolume;
    if (!ctx || scaledVol <= 0.0002) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(scaledVol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private ambientPulse(freq: number, duration: number, volume: number): void {
    const ctx = this.getContext();
    const scaledVol = volume * this.musicVolume * this.duckMultiplier;
    if (!ctx || !this.musicEnabled || scaledVol <= 0.0002) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(scaledVol, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  /**
   * 3-Tier Dynamic Studio Tension Music Bed:
   * - Tier 1 (Q1-5): Warm low broadcast groove
   * - Tier 2 (Q6-10): Tense heartbeat synth pulse
   * - Tier 3 (Q11-15 / Finale): High-stakes dramatic pulse
   */
  public startTensionMusic(tier: 1 | 2 | 3): void {
    if (!this.enabled || !this.musicEnabled) {
      this.stopTensionMusic();
      return;
    }
    if (this.activeTier === tier && this.musicTimer !== null) return;
    this.stopTensionMusic();
    this.activeTier = tier;
    this.musicBeat = 0;

    const intervalMs = tier === 1 ? 900 : tier === 2 ? 620 : 440;
    const patterns: Record<1 | 2 | 3, number[]> = {
      1: [110, 110, 146.83, 130.81],
      2: [98, 116.54, 98, 130.81, 98, 146.83],
      3: [87.31, 103.83, 92.5, 116.54, 87.31, 130.81, 82.41, 123.47],
    };
    const notes = patterns[tier];

    const playStep = () => {
      if (!this.enabled || !this.musicEnabled) {
        this.stopTensionMusic();
        return;
      }
      const note = notes[this.musicBeat % notes.length];
      this.ambientPulse(note, (intervalMs / 1000) * 0.82, tier === 3 ? 0.045 : 0.032);
      if (tier >= 2 && this.musicBeat % 2 === 0) {
        this.ambientPulse(note * 2, 0.12, 0.015);
      }
      this.musicBeat += 1;
    };

    playStep();
    this.musicTimer = setInterval(playStep, intervalMs);
  }

  public stopTensionMusic(): void {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.activeTier = null;
  }

  public playClick(): void {
    this.tone(540, 0.07, 'triangle', 0.06);
    this.vibrate(10);
  }

  public playSelect(): void {
    this.tone(680, 0.075, 'sine', 0.065);
    this.vibrate(12);
  }

  public playLockIn(): void {
    this.tone(220, 0.45, 'triangle', 0.09, 0);
    this.tone(329.63, 0.45, 'sine', 0.07, 0.04);
    this.tone(440, 0.55, 'sine', 0.06, 0.08);
    this.vibrate(25);
  }

  public playCorrect(): void {
    this.tone(523.25, 0.18, 'triangle', 0.09, 0);
    this.tone(659.25, 0.18, 'triangle', 0.09, 0.09);
    this.tone(783.99, 0.35, 'sine', 0.1, 0.18);
    this.vibrate([18, 30, 24]);
  }

  public playCombo(multiplier: number): void {
    const base = 523.25 + Math.min(4, multiplier) * 85;
    this.tone(base, 0.1, 'triangle', 0.08, 0);
    this.tone(base * 1.25, 0.16, 'sine', 0.09, 0.06);
    this.vibrate([15, 25, 25]);
  }

  public playEmote(): void {
    this.tone(660, 0.08, 'sine', 0.045, 0);
    this.tone(880, 0.1, 'triangle', 0.045, 0.05);
  }

  public playMilestone(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, idx === notes.length - 1 ? 0.65 : 0.2, 'triangle', 0.1, idx * 0.1);
    });
    this.vibrate([25, 40, 35]);
  }

  public playWrong(): void {
    this.tone(246.94, 0.28, 'sawtooth', 0.06, 0);
    this.tone(185.0, 0.45, 'sawtooth', 0.06, 0.18);
    this.tone(130.81, 0.6, 'triangle', 0.08, 0.36);
    this.vibrate([70, 40, 70]);
  }

  public playTick(urgent = false): void {
    this.tone(urgent ? 980 : 720, 0.05, 'sine', urgent ? 0.07 : 0.035);
    if (urgent) this.vibrate(12);
  }

  public playLifeline(): void {
    this.tone(440, 0.14, 'sine', 0.07, 0);
    this.tone(660, 0.16, 'sine', 0.07, 0.08);
    this.tone(880, 0.28, 'triangle', 0.08, 0.16);
    this.vibrate(20);
  }

  public playPhoneRing(): void {
    for (let i = 0; i < 2; i++) {
      this.tone(440, 0.18, 'sine', 0.055, i * 0.28);
      this.tone(480, 0.18, 'sine', 0.055, i * 0.28);
    }
    this.vibrate([30, 50, 30]);
  }

  public playWheelTick(): void {
    this.tone(1180, 0.035, 'triangle', 0.055);
  }

  public playBuzzer(playerIndex = 0): void {
    const pitches = [392.0, 493.88, 587.33, 659.25];
    const base = pitches[playerIndex % pitches.length];
    this.tone(base, 0.12, 'sawtooth', 0.08, 0);
    this.tone(base * 1.5, 0.2, 'triangle', 0.09, 0.06);
    this.vibrate([25, 20, 35]);
  }

  public playItemUse(): void {
    this.tone(587.33, 0.12, 'triangle', 0.08, 0);
    this.tone(880, 0.14, 'sine', 0.08, 0.07);
    this.tone(1174.66, 0.3, 'sine', 0.08, 0.14);
    this.vibrate([15, 20, 30]);
  }

  public playVictory(): void {
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.51];
    fanfare.forEach((n, idx) => {
      this.tone(n, idx === fanfare.length - 1 ? 0.9 : 0.18, 'triangle', 0.1, idx * 0.11);
    });
    this.vibrate([30, 40, 30, 40, 90]);
  }

  private pianoNote(freq: number, duration: number, delay: number, volume = 0.095): void {
    const ctx = this.getContext();
    const scaledVol = volume * this.sfxVolume;
    if (!ctx || scaledVol <= 0.0002) return;
    const now = ctx.currentTime + delay;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(scaledVol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.22, now);
    osc1.connect(gain);
    osc2.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(ctx.destination);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.03);
    osc2.stop(now + duration + 0.03);
  }

  /**
   * Plays an offline Web Audio trivia melody, chord, interval, or Morse signal.
   * Returns total clip duration in milliseconds.
   */
  public playAudioTrivia(preset: string): number {
    // Allow playing even if SFX toggle is off so audio questions remain playable when user clicks Play
    const prevEnabled = this.enabled;
    this.enabled = true;
    const ctx = this.getContext();
    this.enabled = prevEnabled;
    if (!ctx) return 0;

    // Helper: sequence of [freqHz, durationSec, gapAfterSec]
    const playSeq = (seq: [number, number, number][], isMorse = false): number => {
      let t = 0.04;
      for (const [f, d, gap] of seq) {
        if (f > 0) {
          if (isMorse) {
            const now = ctx.currentTime + t;
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(f, now);
            g.gain.setValueAtTime(0.0001, now);
            g.gain.exponentialRampToValueAtTime(0.11, now + 0.008);
            g.gain.setValueAtTime(0.11, now + Math.max(0.02, d - 0.012));
            g.gain.exponentialRampToValueAtTime(0.0001, now + d);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + d + 0.02);
          } else {
            this.pianoNote(f, d + 0.08, t);
          }
        }
        t += d + gap;
      }
      return Math.round(t * 1000);
    };

    const playChord = (freqs: number[], dur = 1.1): number => {
      freqs.forEach((f, idx) => this.pianoNote(f, dur, 0.05 + idx * 0.06, 0.075));
      return Math.round((dur + 0.3) * 1000);
    };

    switch (preset) {
      case 'ode_to_joy': // E E F G G F E D C C D E E D D
        return playSeq([
          [329.63, 0.28, 0.05], [329.63, 0.28, 0.05], [349.23, 0.28, 0.05], [392.0, 0.28, 0.05],
          [392.0, 0.28, 0.05], [349.23, 0.28, 0.05], [329.63, 0.28, 0.05], [293.66, 0.28, 0.05],
          [261.63, 0.28, 0.05], [261.63, 0.28, 0.05], [293.66, 0.28, 0.05], [329.63, 0.45, 0.06],
        ]);
      case 'fur_elise': // E5 D#5 E5 D#5 E5 B4 D5 C5 A4
        return playSeq([
          [659.25, 0.2, 0.04], [622.25, 0.2, 0.04], [659.25, 0.2, 0.04], [622.25, 0.2, 0.04],
          [659.25, 0.2, 0.04], [493.88, 0.2, 0.04], [587.33, 0.2, 0.04], [523.25, 0.2, 0.04],
          [440.0, 0.55, 0.05],
        ]);
      case 'twinkle': // C C G G A A G - F F E E D D C
        return playSeq([
          [261.63, 0.26, 0.06], [261.63, 0.26, 0.06], [392.0, 0.26, 0.06], [392.0, 0.26, 0.06],
          [440.0, 0.26, 0.06], [440.0, 0.26, 0.06], [392.0, 0.52, 0.1],
        ]);
      case 'canon_d': // D A B F# G D G A
        return playSeq([
          [587.33, 0.36, 0.06], [440.0, 0.36, 0.06], [493.88, 0.36, 0.06], [369.99, 0.36, 0.06],
          [392.0, 0.36, 0.06], [293.66, 0.36, 0.06], [392.0, 0.36, 0.06], [440.0, 0.52, 0.06],
        ]);
      case 'fifth_symphony': // G G G Eb - F F F D
        return playSeq([
          [392.0, 0.15, 0.04], [392.0, 0.15, 0.04], [392.0, 0.15, 0.04], [311.13, 0.65, 0.2],
          [349.23, 0.15, 0.04], [349.23, 0.15, 0.04], [349.23, 0.15, 0.04], [293.66, 0.72, 0.05],
        ]);
      case 'happy_birthday': // C C D C F E
        return playSeq([
          [261.63, 0.2, 0.05], [261.63, 0.2, 0.05], [293.66, 0.38, 0.06],
          [261.63, 0.38, 0.06], [349.23, 0.38, 0.06], [329.63, 0.65, 0.05],
        ]);
      case 'morse_sos': // ... --- ...
        return playSeq([
          [740, 0.1, 0.08], [740, 0.1, 0.08], [740, 0.1, 0.22],
          [740, 0.3, 0.08], [740, 0.3, 0.08], [740, 0.3, 0.22],
          [740, 0.1, 0.08], [740, 0.1, 0.08], [740, 0.1, 0.1],
        ], true);
      case 'morse_ok': // ---  -.-
        return playSeq([
          [740, 0.3, 0.08], [740, 0.3, 0.08], [740, 0.3, 0.28],
          [740, 0.3, 0.08], [740, 0.1, 0.08], [740, 0.3, 0.1],
        ], true);
      case 'major_triad':
        return playChord([261.63, 329.63, 392.0, 523.25], 1.25);
      case 'minor_triad':
        return playChord([220.0, 261.63, 329.63, 440.0], 1.25);
      case 'octave_jump':
        return playSeq([
          [261.63, 0.45, 0.12], [523.25, 0.65, 0.1], [261.63, 0.35, 0.08], [523.25, 0.6, 0.05],
        ]);
      case 'pentatonic': // C D E G A C5
      default:
        return playSeq([
          [261.63, 0.22, 0.05], [293.66, 0.22, 0.05], [329.63, 0.22, 0.05],
          [392.0, 0.22, 0.05], [440.0, 0.22, 0.05], [523.25, 0.5, 0.05],
        ]);
    }
  }
}

export const soundEngine = new StudioSoundEngine();
