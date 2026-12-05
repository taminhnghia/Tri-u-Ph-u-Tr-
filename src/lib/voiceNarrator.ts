import type { Language, McPersona } from '../types/game.ts';

const LANG_LOCALES: Record<Language, string> = {
  vi: 'vi-VN',
  en: 'en-US',
  ja: 'ja-JP',
  es: 'es-ES',
};

const OPTION_PREFIXES = ['A', 'B', 'C', 'D'] as const;

// Minimal valid 44-byte + 40-byte silent PCM WAV (8kHz 8-bit mono) to claim Media Loudspeaker routing on iOS/Android
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRkYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YSIAAACA' +
  'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIA=';

interface NavigatorWithAudioSession extends Navigator {
  audioSession?: {
    type: 'auto' | 'playback' | 'transient' | 'transient-solo' | 'ambient' | 'play-and-record';
  };
}

const STUDIO_TTS_COOLDOWN_KEY = 'tp_studio_tts_cooldown_until';

class VoiceNarrator {
  private enabled = false;
  private rate = 1.05;
  private persona: McPersona = 'formal';
  private studioVoice = true;
  private audioEl: HTMLAudioElement | null = null;
  private abortController: AbortController | null = null;
  private blobUrlCache = new Map<string, string>();
  private readonly maxCacheEntries = 48;
  private speakSeq = 0;
  private studioTtsCooldownUntil = 0;
  private cooldownHydrated = false;

  private isStudioTtsInCooldown(): boolean {
    if (!this.cooldownHydrated && typeof window !== 'undefined') {
      this.cooldownHydrated = true;
      try {
        const stored = Number(window.localStorage.getItem(STUDIO_TTS_COOLDOWN_KEY) || '0');
        if (Number.isFinite(stored) && stored > 0) {
          this.studioTtsCooldownUntil = stored;
        }
      } catch {
        // Ignore storage read errors
      }
    }
    return Date.now() < this.studioTtsCooldownUntil;
  }

  private setStudioTtsCooldown(retryAfterSec: number): void {
    const safeSec = Math.max(30, Math.min(43200, Math.ceil(retryAfterSec)));
    this.studioTtsCooldownUntil = Date.now() + safeSec * 1000;
    this.cooldownHydrated = true;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STUDIO_TTS_COOLDOWN_KEY, String(this.studioTtsCooldownUntil));
      } catch {
        // Ignore storage write errors
      }
    }
  }

  private ensureAudioElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof document === 'undefined') return null;
    if (!this.audioEl) {
      const el = document.createElement('audio');
      el.setAttribute('playsinline', 'true');
      el.setAttribute('webkit-playsinline', 'true');
      el.preload = 'auto';
      el.volume = 1.0;
      el.muted = false;
      this.audioEl = el;
    }
    return this.audioEl;
  }

  private configureMediaLoudspeakerSession(): void {
    if (typeof navigator === 'undefined') return;
    try {
      const nav = navigator as NavigatorWithAudioSession;
      if (nav.audioSession && nav.audioSession.type !== 'playback') {
        nav.audioSession.type = 'playback';
      }
    } catch {
      // audioSession not supported on this browser
    }
  }

  /**
   * Call inside a direct user click/tap handler to switch mobile OS audio output
   * from earpiece ("loa trong") to Media Loudspeaker ("loa ngoài").
   */
  public unlockSpeaker(): void {
    this.configureMediaLoudspeakerSession();
    const el = this.ensureAudioElement();
    if (el) {
      try {
        if (el.paused) {
          el.src = SILENT_WAV_DATA_URI;
          el.volume = 1.0;
          el.muted = false;
          const p = el.play();
          if (p && typeof p.catch === 'function') {
            p.catch(() => {
              // Ignore autoplay unlock errors
            });
          }
        }
      } catch {
        // Ignore unlock errors
      }
    }

    if (typeof window !== 'undefined') {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
          }
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          gain.gain.value = 0.0001;
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.03);
          setTimeout(() => {
            ctx.close().catch(() => {});
          }, 120);
        }
      } catch {
        // Ignore WebAudio prime errors
      }
    }
  }

  public setEnabled(val: boolean): void {
    this.enabled = val;
    if (val) {
      this.unlockSpeaker();
    } else {
      this.stop();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setStudioVoice(val: boolean): void {
    this.studioVoice = val;
  }

  public isStudioVoice(): boolean {
    return this.studioVoice;
  }

  public setRate(rate: number): void {
    this.rate = Math.max(0.8, Math.min(1.35, rate));
    if (this.audioEl) {
      this.audioEl.playbackRate = this.rate;
    }
  }

  public getRate(): number {
    return this.rate;
  }

  public setPersona(persona: McPersona): void {
    this.persona = persona;
  }

  public getPersona(): McPersona {
    return this.persona;
  }

  public isSupported(): boolean {
    return typeof window !== 'undefined' && (typeof Audio !== 'undefined' || 'speechSynthesis' in window);
  }

  public stop(): void {
    this.speakSeq += 1;
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    if (this.audioEl) {
      try {
        this.audioEl.pause();
        this.audioEl.currentTime = 0;
      } catch {
        // Ignore pause errors
      }
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore synthesis cancel errors
      }
    }
  }

  private base64WavToObjectUrl(base64: string): string {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: 'audio/wav' });
    return URL.createObjectURL(blob);
  }

  private putCache(key: string, url: string): void {
    if (this.blobUrlCache.size >= this.maxCacheEntries) {
      const oldestKey = this.blobUrlCache.keys().next().value;
      if (oldestKey) {
        const oldUrl = this.blobUrlCache.get(oldestKey);
        if (oldUrl) URL.revokeObjectURL(oldUrl);
        this.blobUrlCache.delete(oldestKey);
      }
    }
    this.blobUrlCache.set(key, url);
  }

  private playUrlOnLoudspeaker(url: string, seq: number): Promise<boolean> {
    return new Promise((resolve) => {
      if (seq !== this.speakSeq) {
        resolve(false);
        return;
      }
      this.configureMediaLoudspeakerSession();
      const el = this.ensureAudioElement();
      if (!el) {
        resolve(false);
        return;
      }
      el.pause();
      el.src = url;
      el.volume = 1.0;
      el.muted = false;
      el.playbackRate = this.rate;

      const p = el.play();
      if (p && typeof p.then === 'function') {
        p.then(() => resolve(true)).catch(() => resolve(false));
      } else {
        resolve(true);
      }
    });
  }

  private speakFallbackBrowser(text: string, lang: Language): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    this.configureMediaLoudspeakerSession();
    const locale = LANG_LOCALES[lang] ?? 'vi-VN';

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = locale;
      utterance.rate = this.rate;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const matched =
        voices.find((v) => v.lang.toLowerCase() === locale.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(lang));
      if (matched) {
        utterance.voice = matched;
      }

      window.speechSynthesis.speak(utterance);
    } catch {
      // Speech synthesis may be blocked before user gesture
    }
  }

  private async speakRaw(text: string, lang: Language, forcePlay = false): Promise<void> {
    if ((!this.enabled && !forcePlay) || !this.isSupported() || !text.trim()) return;
    const cleanText = text.trim().slice(0, 420);
    this.stop();
    const mySeq = this.speakSeq;

    const canUseNetwork =
      this.studioVoice && (typeof navigator === 'undefined' || navigator.onLine !== false);

    if (canUseNetwork) {
      const cacheKey = `${lang}:${this.persona}:${cleanText}`;
      const cachedUrl = this.blobUrlCache.get(cacheKey);
      if (cachedUrl) {
        this.blobUrlCache.delete(cacheKey);
        this.blobUrlCache.set(cacheKey, cachedUrl);
        const played = await this.playUrlOnLoudspeaker(cachedUrl, mySeq);
        if (played || mySeq !== this.speakSeq) return;
      } else if (!this.isStudioTtsInCooldown()) {
        const controller = new AbortController();
        this.abortController = controller;
        try {
          const res = await fetch('/api/ai/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: cleanText, lang, persona: this.persona }),
            signal: controller.signal,
          });
          if (mySeq !== this.speakSeq) return;
          if (res.ok) {
            const data = (await res.json()) as { audioBase64?: string };
            if (data.audioBase64 && mySeq === this.speakSeq) {
              const url = this.base64WavToObjectUrl(data.audioBase64);
              this.putCache(cacheKey, url);
              const played = await this.playUrlOnLoudspeaker(url, mySeq);
              if (played || mySeq !== this.speakSeq) return;
            }
          } else if (res.status === 429) {
            let retryAfterSec = 120;
            try {
              const errData = (await res.json()) as { retryAfterSec?: number; isDailyLimit?: boolean };
              if (typeof errData.retryAfterSec === 'number' && errData.retryAfterSec > 0) {
                retryAfterSec = errData.retryAfterSec;
              } else if (errData.isDailyLimit) {
                retryAfterSec = 21600;
              }
            } catch {
              // Use default cooldown if response body isn't JSON
            }
            this.setStudioTtsCooldown(retryAfterSec);
          } else if (res.status >= 500) {
            this.setStudioTtsCooldown(60);
          }
        } catch {
          if (mySeq !== this.speakSeq) return;
          // Fall back gracefully to browser synthesis when offline or TTS unavailable
        }
      }
    }

    if (mySeq === this.speakSeq) {
      this.speakFallbackBrowser(cleanText, lang);
    }
  }

  /**
   * Plays a pre-synthesized base64 WAV buffer (e.g., Live AI Phone-a-Friend Expert voice)
   * directly on the loudspeaker channel.
   */
  public async playBase64Wav(audioBase64: string): Promise<boolean> {
    if (!audioBase64 || typeof window === 'undefined') return false;
    this.unlockSpeaker();
    this.stop();
    const mySeq = this.speakSeq;
    try {
      const url = this.base64WavToObjectUrl(audioBase64);
      const played = await this.playUrlOnLoudspeaker(url, mySeq);
      setTimeout(() => URL.revokeObjectURL(url), 45_000);
      return played;
    } catch {
      return false;
    }
  }

  public speak(text: string, lang: Language, forcePlay = true): void {
    this.unlockSpeaker();
    void this.speakRaw(text, lang, forcePlay);
  }

  public testSpeaker(lang: Language): void {
    this.unlockSpeaker();
    const samples: Record<McPersona, Record<Language, string>> = {
      formal: {
        vi: 'Xin chào quý vị! Giọng đọc MC trường quay trang trọng đã sẵn sàng phát qua loa ngoài.',
        en: 'Welcome to Millionaire Arena! Your formal studio host voice is live on loudspeaker.',
        ja: 'ようこそ！公式スタジオMCの音声がスピーカー再生に対応しました。',
        es: '¡Bienvenido! La voz oficial del presentador ya suena por el altavoz externo.',
      },
      playful: {
        vi: 'A lô trường quay ơi! MC siêu vui nhộn đã lên sóng, sẵn sàng bung hết trí tuệ nào!',
        en: 'Hey arena legends! Your upbeat playful host is on the mic—let’s crush some trivia!',
        ja: 'やあ挑戦者さん！ノリノリのMCが登場、楽しく全問正解を目指そう！',
        es: '¡Hola cracks! Tu presentador más divertido está al micrófono, ¡a por todas!',
      },
      dramatic: {
        vi: 'Ánh đèn trường quay đã tắt. Chiếc ghế nóng đang chờ câu trả lời cuối cùng của bạn.',
        en: 'The studio lights dim. The hot seat awaits your final, decisive answer.',
        ja: 'スタジオの照明が落ちました。運命の最終決断の瞬間です。',
        es: 'Se apagan las luces del plató. La silla caliente espera tu decisión final.',
      },
    };
    const byPersona = samples[this.persona] ?? samples.formal;
    void this.speakRaw(byPersona[lang] ?? byPersona.vi, lang, true);
  }

  public speakQuestion(
    questionText: string,
    options: [string, string, string, string],
    lang: Language,
    questionNumber?: number
  ): void {
    if (!this.enabled || !this.isSupported()) return;

    const prefix =
      questionNumber !== undefined
        ? lang === 'vi'
          ? `Câu hỏi số ${questionNumber}. `
          : lang === 'ja'
            ? `第${questionNumber}問。`
            : lang === 'es'
              ? `Pregunta número ${questionNumber}. `
              : `Question ${questionNumber}. `
        : '';

    const optionsSpoken = options
      .map((opt, idx) => `${OPTION_PREFIXES[idx]}: ${opt}`)
      .join('. ');

    void this.speakRaw(`${prefix}${questionText}. ${optionsSpoken}`, lang);
  }

  public speakOutcome(isCorrect: boolean, lang: Language): void {
    if (!this.enabled || !this.isSupported()) return;
    const phrases: Record<McPersona, Record<Language, { ok: string; bad: string }>> = {
      formal: {
        vi: { ok: 'Chính xác! Xin chúc mừng thí sinh!', bad: 'Rất tiếc, đó chưa phải là đáp án chính xác.' },
        en: { ok: 'Correct! A splendid answer!', bad: 'I am afraid that is not the right answer.' },
        ja: { ok: '正解です！お見事です！', bad: '残念、不正解となりました。' },
        es: { ok: '¡Correcto! ¡Una respuesta impecable!', bad: 'Lo siento, esa no es la respuesta correcta.' },
      },
      playful: {
        vi: { ok: 'Quá đỉnh luôn! Chuẩn không cần chỉnh!', bad: 'Ui tiếc quá đi, suýt chút nữa thôi!' },
        en: { ok: 'Boom! Nailed it like a genius!', bad: 'Oof, so close! Shake it off for the next one!' },
        ja: { ok: 'やったー！完璧すぎる大正解！', bad: 'おしいっ！次はきっと行けるよ！' },
        es: { ok: '¡Brutal! ¡Lo clavaste a la primera!', bad: '¡Uy, casi! ¡Ánimo para la siguiente!' },
      },
      dramatic: {
        vi: { ok: 'Bản lĩnh thép! Đáp án hoàn toàn chính xác!', bad: 'Định mệnh đã gọi tên... một lựa chọn đầy tiếc nuối.' },
        en: { ok: 'Nerves of steel! You survive to climb higher!', bad: 'A heartbreaking turn under the studio spotlight.' },
        ja: { ok: '見事な決断！運命の扉が開かれました！', bad: '無念…あと一歩のところで幕を閉じます。' },
        es: { ok: '¡Nervios de acero! ¡Respuesta magistral!', bad: 'Un giro dramático bajo los focos del plató.' },
      },
    };
    const pack = phrases[this.persona]?.[lang] ?? phrases.formal.vi;
    void this.speakRaw(isCorrect ? pack.ok : pack.bad, lang);
  }
}

export const voiceNarrator = new VoiceNarrator();
