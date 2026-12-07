import type { Language, McPersona } from '../types/game.ts';
import { soundEngine } from './soundEngine.ts';

export type NarratorPlaybackState = 'idle' | 'loading' | 'speaking';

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

function normalizeSpokenText(raw: string, lang: Language): string {
  let out = raw.trim().replace(/\s+/g, ' ');
  if (lang === 'vi') {
    out = out
      .replace(/km²/gi, ' ki-lô-mét vuông')
      .replace(/m²/gi, ' mét vuông')
      .replace(/m³/gi, ' mét khối')
      .replace(/°C/gi, ' độ C')
      .replace(/°F/gi, ' độ F')
      .replace(/CO₂/g, 'C O 2')
      .replace(/H₂O/g, 'H 2 O')
      .replace(/O₂/g, 'ô-xy')
      .replace(/(\d+)%/g, '$1 phần trăm')
      .replace(/\s*[—–]\s*/g, ', ')
      .replace(/\s*×\s*/g, ' nhân ')
      .replace(/\s*÷\s*/g, ' chia ');
  } else if (lang === 'en') {
    out = out
      .replace(/km²/gi, ' square kilometers')
      .replace(/m²/gi, ' square meters')
      .replace(/°C/gi, ' degrees Celsius')
      .replace(/°F/gi, ' degrees Fahrenheit')
      .replace(/CO₂/g, 'C O 2')
      .replace(/H₂O/g, 'H 2 O')
      .replace(/\s*[—–]\s*/g, ', ')
      .replace(/\s*×\s*/g, ' times ')
      .replace(/\s*÷\s*/g, ' divided by ');
  } else if (lang === 'es') {
    out = out
      .replace(/km²/gi, ' kilómetros cuadrados')
      .replace(/°C/gi, ' grados Celsius')
      .replace(/CO₂/g, 'C O 2')
      .replace(/H₂O/g, 'H 2 O')
      .replace(/\s*[—–]\s*/g, ', ');
  } else {
    out = out
      .replace(/km²/gi, '平方キロメートル')
      .replace(/°C/gi, '度')
      .replace(/CO₂/g, '二酸化炭素')
      .replace(/H₂O/g, 'エイチツーオー');
  }
  return out.replace(/\s+/g, ' ').trim();
}

function splitSpeechChunks(text: string, maxLen = 180): string[] {
  if (text.length <= maxLen) return [text];
  const sentences = text
    .split(/(?<=[.!?。！？])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const chunks: string[] = [];
  let buffer = '';
  for (const sentence of sentences) {
    if (!buffer) {
      buffer = sentence;
    } else if (buffer.length + 1 + sentence.length <= maxLen) {
      buffer = `${buffer} ${sentence}`;
    } else {
      chunks.push(buffer);
      buffer = sentence;
    }
  }
  if (buffer) chunks.push(buffer);
  return chunks.length > 0 ? chunks : [text.slice(0, maxLen)];
}

class VoiceNarrator {
  private enabled = false;
  private rate = 1.0;
  private persona: McPersona = 'formal';
  private readOptions = true;
  private readExplanation = true;
  private studioVoice = true;
  private audioEl: HTMLAudioElement | null = null;
  private abortController: AbortController | null = null;
  private blobUrlCache = new Map<string, string>();
  private readonly maxCacheEntries = 64;
  private speakSeq = 0;
  private studioTtsCooldownUntil = 0;
  private studioTtsCooldownIsQuota = false;
  private cooldownHydrated = false;
  private speakerUnlocked = false;
  private playbackState: NarratorPlaybackState = 'idle';
  private stateListeners = new Set<(state: NarratorPlaybackState) => void>();
  private cachedVoices: SpeechSynthesisVoice[] = [];
  private activeUtterance: SpeechSynthesisUtterance | null = null;
  private fallbackDelayTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.bindVoiceListListener();
      this.bindGlobalGestureUnlock();
    }
  }

  private bindVoiceListListener(): void {
    if (!('speechSynthesis' in window)) return;
    const refreshVoices = () => {
      try {
        const list = window.speechSynthesis.getVoices();
        if (list.length > 0) {
          this.cachedVoices = list;
        }
      } catch {
        // Ignore browser voice list errors
      }
    };
    refreshVoices();
    try {
      window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
    } catch {
      // Older browsers may not implement EventTarget on speechSynthesis
    }
  }

  private bindGlobalGestureUnlock(): void {
    const onFirstGesture = () => {
      this.unlockSpeaker();
      window.removeEventListener('pointerdown', onFirstGesture, true);
      window.removeEventListener('keydown', onFirstGesture, true);
    };
    window.addEventListener('pointerdown', onFirstGesture, { capture: true, passive: true });
    window.addEventListener('keydown', onFirstGesture, { capture: true, passive: true });
  }

  private setPlaybackState(next: NarratorPlaybackState): void {
    if (this.playbackState === next) return;
    this.playbackState = next;
    // Automatically duck background tension music while MC is speaking
    soundEngine.setDucking(next === 'speaking');
    for (const listener of this.stateListeners) {
      try {
        listener(next);
      } catch {
        // Ignore listener errors
      }
    }
  }

  public getPlaybackState(): NarratorPlaybackState {
    return this.playbackState;
  }

  public subscribeState(listener: (state: NarratorPlaybackState) => void): () => void {
    this.stateListeners.add(listener);
    listener(this.playbackState);
    return () => {
      this.stateListeners.delete(listener);
    };
  }

  private isStudioTtsInCooldown(): boolean {
    if (!this.cooldownHydrated && typeof window !== 'undefined') {
      this.cooldownHydrated = true;
      try {
        const stored = Number(window.localStorage.getItem(STUDIO_TTS_COOLDOWN_KEY) || '0');
        if (Number.isFinite(stored) && stored > 0) {
          this.studioTtsCooldownUntil = stored;
          this.studioTtsCooldownIsQuota = stored - Date.now() > 120_000;
        }
      } catch {
        // Ignore storage read errors
      }
    }
    return Date.now() < this.studioTtsCooldownUntil;
  }

  private setStudioTtsCooldown(retryAfterSec: number, isQuota: boolean): void {
    const safeSec = Math.max(20, Math.min(21600, Math.ceil(retryAfterSec)));
    this.studioTtsCooldownUntil = Date.now() + safeSec * 1000;
    this.studioTtsCooldownIsQuota = isQuota;
    this.cooldownHydrated = true;
    if (typeof window !== 'undefined' && isQuota) {
      try {
        window.localStorage.setItem(STUDIO_TTS_COOLDOWN_KEY, String(this.studioTtsCooldownUntil));
      } catch {
        // Ignore storage write errors
      }
    }
  }

  private clearTransientCooldown(): void {
    if (!this.studioTtsCooldownIsQuota) {
      this.studioTtsCooldownUntil = 0;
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
      el.addEventListener('ended', () => {
        if (this.playbackState === 'speaking') {
          this.setPlaybackState('idle');
        }
      });
      el.addEventListener('error', () => {
        if (this.playbackState === 'speaking') {
          this.setPlaybackState('idle');
        }
      });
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
   * from earpiece ("loa trong") to Media Loudspeaker ("loa ngoài") and unlock HTMLAudioElement.
   */
  public unlockSpeaker(): void {
    this.configureMediaLoudspeakerSession();
    if (this.speakerUnlocked) return;

    const el = this.ensureAudioElement();
    if (el && el.paused && this.playbackState === 'idle') {
      try {
        el.src = SILENT_WAV_DATA_URI;
        el.volume = 1.0;
        el.muted = false;
        const p = el.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            this.speakerUnlocked = true;
          }).catch(() => {
            // Autoplay unlock deferred until next user tap
          });
        } else {
          this.speakerUnlocked = true;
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

  public setReadOptions(val: boolean): void {
    this.readOptions = val;
  }

  public getReadOptions(): boolean {
    return this.readOptions;
  }

  public setReadExplanation(val: boolean): void {
    this.readExplanation = val;
  }

  public getReadExplanation(): boolean {
    return this.readExplanation;
  }

  public isSupported(): boolean {
    return typeof window !== 'undefined' && (typeof Audio !== 'undefined' || 'speechSynthesis' in window);
  }

  public stop(): void {
    this.speakSeq += 1;
    if (this.fallbackDelayTimer) {
      clearTimeout(this.fallbackDelayTimer);
      this.fallbackDelayTimer = null;
    }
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
    this.activeUtterance = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore synthesis cancel errors
      }
    }
    this.setPlaybackState('idle');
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
        p.then(() => {
          this.speakerUnlocked = true;
          if (seq === this.speakSeq) {
            this.setPlaybackState('speaking');
          }
          resolve(true);
        }).catch(() => resolve(false));
      } else {
        this.speakerUnlocked = true;
        if (seq === this.speakSeq) {
          this.setPlaybackState('speaking');
        }
        resolve(true);
      }
    });
  }

  private pickBestBrowserVoice(lang: Language): SpeechSynthesisVoice | undefined {
    const locale = (LANG_LOCALES[lang] ?? 'vi-VN').toLowerCase();
    const liveList =
      typeof window !== 'undefined' && 'speechSynthesis' in window
        ? window.speechSynthesis.getVoices()
        : [];
    const voices = liveList.length > 0 ? liveList : this.cachedVoices;
    if (voices.length === 0) return undefined;

    return (
      voices.find((v) => v.lang.toLowerCase() === locale && v.localService) ||
      voices.find((v) => v.lang.toLowerCase() === locale) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(lang))
    );
  }

  private speakFallbackBrowser(text: string, lang: Language, seq: number): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.setPlaybackState('idle');
      return;
    }
    this.configureMediaLoudspeakerSession();
    const locale = LANG_LOCALES[lang] ?? 'vi-VN';
    const chunks = splitSpeechChunks(text, 180);

    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancel error
    }

    // Chrome/Edge silently drops speak() if invoked synchronously right after cancel()
    this.fallbackDelayTimer = setTimeout(() => {
      if (seq !== this.speakSeq) return;
      const matchedVoice = this.pickBestBrowserVoice(lang);
      let idx = 0;

      const speakNextChunk = () => {
        if (seq !== this.speakSeq || idx >= chunks.length) {
          this.activeUtterance = null;
          if (seq === this.speakSeq) {
            this.setPlaybackState('idle');
          }
          return;
        }
        try {
          const utterance = new SpeechSynthesisUtterance(chunks[idx]);
          utterance.lang = locale;
          utterance.rate = this.rate;
          utterance.pitch = 1.0;
          utterance.volume = 1.0;
          if (matchedVoice) {
            utterance.voice = matchedVoice;
          }
          utterance.onstart = () => {
            if (seq === this.speakSeq) {
              this.setPlaybackState('speaking');
            }
          };
          utterance.onend = () => {
            if (seq !== this.speakSeq) return;
            idx += 1;
            speakNextChunk();
          };
          utterance.onerror = () => {
            if (seq === this.speakSeq) {
              this.activeUtterance = null;
              this.setPlaybackState('idle');
            }
          };
          // Keep strong reference to prevent Chromium garbage-collecting mid-utterance
          this.activeUtterance = utterance;
          window.speechSynthesis.speak(utterance);
        } catch {
          this.activeUtterance = null;
          if (seq === this.speakSeq) {
            this.setPlaybackState('idle');
          }
        }
      };

      speakNextChunk();
    }, 60);
  }

  private async speakRaw(text: string, lang: Language, forcePlay = false): Promise<void> {
    if ((!this.enabled && !forcePlay) || !this.isSupported() || !text.trim()) return;
    const cleanText = normalizeSpokenText(text, lang).slice(0, 900);
    if (!cleanText) return;

    this.stop();
    const mySeq = this.speakSeq;
    if (forcePlay) {
      this.clearTransientCooldown();
    }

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
        this.setPlaybackState('loading');
        const controller = new AbortController();
        this.abortController = controller;
        const timeoutId = setTimeout(() => controller.abort(), 14_000);
        try {
          const res = await fetch('/api/ai/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: cleanText, lang, persona: this.persona }),
            signal: controller.signal,
          });
          clearTimeout(timeoutId);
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
            this.setStudioTtsCooldown(retryAfterSec, true);
          } else if (res.status >= 500) {
            this.setStudioTtsCooldown(30, false);
          }
        } catch {
          clearTimeout(timeoutId);
          if (mySeq !== this.speakSeq) return;
          // Fall back gracefully to browser synthesis when offline or TTS unavailable
        }
      }
    }

    if (mySeq === this.speakSeq) {
      this.speakFallbackBrowser(cleanText, lang, mySeq);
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
    questionNumber?: number,
    eliminatedIndices: number[] = [],
    forcePlay = false
  ): void {
    if ((!this.enabled && !forcePlay) || !this.isSupported()) return;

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

    const cleanQ = questionText.trim().replace(/[.!?。！？]+$/, '');
    const qEnd = lang === 'ja' ? '？' : '? ';

    if (!this.readOptions) {
      void this.speakRaw(`${prefix}${cleanQ}${qEnd}`.trim(), lang, forcePlay);
      return;
    }

    const optionsSpoken = options
      .map((opt, idx) => {
        if (eliminatedIndices.includes(idx)) return null;
        const letter = OPTION_PREFIXES[idx];
        const cleanOpt = opt.trim().replace(/[.。]+$/, '');
        if (lang === 'vi') return `Đáp án ${letter}, ${cleanOpt}.`;
        if (lang === 'ja') return `${letter}、${cleanOpt}。`;
        if (lang === 'es') return `Opción ${letter}, ${cleanOpt}.`;
        return `Option ${letter}, ${cleanOpt}.`;
      })
      .filter((s): s is string => Boolean(s))
      .join(' ');

    void this.speakRaw(`${prefix}${cleanQ}${qEnd}${optionsSpoken}`, lang, forcePlay);
  }

  public speakExplanation(explanationText: string, lang: Language, forcePlay = true): void {
    const clean = explanationText.trim();
    if (!clean || (!this.enabled && !forcePlay) || !this.isSupported()) return;
    const prefix =
      lang === 'vi'
        ? 'Giải thích: '
        : lang === 'ja'
          ? '解説。'
          : lang === 'es'
            ? 'Explicación: '
            : 'Explanation: ';
    if (forcePlay) this.unlockSpeaker();
    void this.speakRaw(`${prefix}${clean}`, lang, forcePlay);
  }

  public speakOutcome(isCorrect: boolean, lang: Language, explanationText?: string): void {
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
    const baseLine = isCorrect ? pack.ok : pack.bad;
    const cleanExp = explanationText?.trim();
    if (this.readExplanation && cleanExp) {
      void this.speakRaw(`${baseLine} ${cleanExp}`, lang);
    } else {
      void this.speakRaw(baseLine, lang);
    }
  }
}

export const voiceNarrator = new VoiceNarrator();
