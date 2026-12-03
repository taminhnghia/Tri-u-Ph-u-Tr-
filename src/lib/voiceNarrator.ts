import type { Language } from '../types/game.ts';

const LANG_LOCALES: Record<Language, string> = {
  vi: 'vi-VN',
  en: 'en-US',
  ja: 'ja-JP',
  es: 'es-ES',
};

const OPTION_PREFIXES = ['A', 'B', 'C', 'D'] as const;

class VoiceNarrator {
  private enabled = false;
  private rate = 1.05;

  public setEnabled(val: boolean): void {
    this.enabled = val;
    if (!val) {
      this.stop();
    }
  }

  public setRate(rate: number): void {
    this.rate = Math.max(0.8, Math.min(1.35, rate));
  }

  public getRate(): number {
    return this.rate;
  }

  public isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  public stop(): void {
    if (!this.isSupported()) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors
    }
  }

  private speakRaw(text: string, lang: Language): void {
    if (!this.enabled || !this.isSupported() || !text.trim()) return;
    this.stop();
    const locale = LANG_LOCALES[lang] ?? 'vi-VN';

    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = locale;
      utterance.rate = this.rate;
      utterance.pitch = 1.0;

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

    this.speakRaw(`${prefix}${questionText}. ${optionsSpoken}`, lang);
  }

  public speakOutcome(isCorrect: boolean, lang: Language): void {
    if (!this.enabled || !this.isSupported()) return;
    const phrases: Record<Language, { ok: string; bad: string }> = {
      vi: { ok: 'Chính xác! Xin chúc mừng!', bad: 'Rất tiếc, chưa chính xác.' },
      en: { ok: 'Correct! Well played!', bad: 'Not quite right.' },
      ja: { ok: '正解です！お見事！', bad: '残念、不正解です。' },
      es: { ok: '¡Correcto! ¡Excelente!', bad: 'Incorrecto.' },
    };
    this.speakRaw(isCorrect ? phrases[lang].ok : phrases[lang].bad, lang);
  }
}

export const voiceNarrator = new VoiceNarrator();
