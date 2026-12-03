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

  public setEnabled(val: boolean): void {
    this.enabled = val;
    if (!val) {
      this.stop();
    }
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

  public speakQuestion(
    questionText: string,
    options: [string, string, string, string],
    lang: Language,
    questionNumber?: number
  ): void {
    if (!this.enabled || !this.isSupported()) return;
    this.stop();

    const locale = LANG_LOCALES[lang] ?? 'vi-VN';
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

    const fullText = `${prefix}${questionText}. ${optionsSpoken}`;

    try {
      const utterance = new SpeechSynthesisUtterance(fullText);
      utterance.lang = locale;
      utterance.rate = lang === 'vi' ? 1.02 : 1.0;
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
}

export const voiceNarrator = new VoiceNarrator();
