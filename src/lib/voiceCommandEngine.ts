import type { Language, LifelineType } from '../types/game.ts';

export type VoiceCommand =
  | { type: 'answer'; index: 0 | 1 | 2 | 3; immediateConfirm: boolean }
  | { type: 'confirm' }
  | { type: 'next' }
  | { type: 'walkaway' }
  | { type: 'lifeline'; lifeline: LifelineType };

interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: { readonly transcript: string; readonly confidence: number };
}

interface SpeechRecognitionEventLike {
  readonly resultIndex: number;
  readonly results: {
    readonly length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstanceLike;

const BCP47_MAP: Record<Language, string> = {
  vi: 'vi-VN',
  en: 'en-US',
  ja: 'ja-JP',
  es: 'es-ES',
};

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isVoiceCommandSupported(): boolean {
  return getRecognitionCtor() !== null;
}

function normalizeSpoken(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[.,!?;:"'()[\]{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseVoiceCommand(rawTranscript: string): VoiceCommand | null {
  const text = normalizeSpoken(rawTranscript);
  if (!text) return null;

  // 1. Lifelines
  if (
    /\b(50|5050|50 50|nam muoi|fifty|half|loai hai|半分|cincuenta)\b/.test(text)
  ) {
    return { type: 'lifeline', lifeline: 'fiftyFifty' };
  }
  if (
    /\b(goi dien|nguoi than|chuyen gia|phone|call|friend|expert|電話|llamar)\b/.test(text)
  ) {
    return { type: 'lifeline', lifeline: 'phoneFriend' };
  }
  if (
    /\b(khan gia|hoi y kien|audience|poll|crowd|会場|audiencia|publico)\b/.test(text)
  ) {
    return { type: 'lifeline', lifeline: 'askAudience' };
  }
  if (
    /\b(doi cau|chuyen cau|switch|swap|change question|スキップ|cambiar)\b/.test(text)
  ) {
    return { type: 'lifeline', lifeline: 'switchQuestion' };
  }

  // 2. Walk away
  if (
    /\b(dung cuoc choi|dung lai|bo cuoc|walk away|take the money|withdraw|降りる|retirarse)\b/.test(
      text
    )
  ) {
    return { type: 'walkaway' };
  }

  // 3. Next / continue
  if (
    /\b(tiep theo|cau tiep|tiep tuc|next|continue|proceed|次|siguiente|continuar)\b/.test(text)
  ) {
    return { type: 'next' };
  }

  // 4. Answer letter A/B/C/D (with optional immediate confirm like "chốt A" / "final answer B")
  const immediateConfirm = /\b(chot|chac chan|xac nhan|final|lock|confirm|cuoi cung|決定|definitiva)\b/.test(
    text
  );

  const matchOption = (): (0 | 1 | 2 | 3) | null => {
    if (
      /\b(chon a|dap an a|phuong an a|cau a|chot a|option a|answer a|letter a|mot|1|alpha|ay)\b/.test(
        text
      ) ||
      text === 'a' ||
      rawTranscript.includes('Ａ') ||
      rawTranscript.includes('いち')
    ) {
      return 0;
    }
    if (
      /\b(chon b|dap an b|phuong an b|cau b|chot b|option b|answer b|letter b|hai|2|bravo|be|bee)\b/.test(
        text
      ) ||
      text === 'b' ||
      rawTranscript.includes('Ｂ') ||
      rawTranscript.includes('に')
    ) {
      return 1;
    }
    if (
      /\b(chon c|dap an c|phuong an c|cau c|chot c|option c|answer c|letter c|ba|3|charlie|xe|see|sea)\b/.test(
        text
      ) ||
      text === 'c' ||
      rawTranscript.includes('Ｃ') ||
      rawTranscript.includes('さん')
    ) {
      return 2;
    }
    if (
      /\b(chon d|dap an d|phuong an d|cau d|chot d|option d|answer d|letter d|bon|tu|4|delta|de|dee)\b/.test(
        text
      ) ||
      text === 'd' ||
      rawTranscript.includes('Ｄ') ||
      rawTranscript.includes('よん')
    ) {
      return 3;
    }
    return null;
  };

  const optionIdx = matchOption();
  if (optionIdx !== null) {
    return { type: 'answer', index: optionIdx, immediateConfirm };
  }

  // 5. Standalone confirm
  if (
    immediateConfirm ||
    /\b(dong y|yes|ok|okay|chuan|はい|si)\b/.test(text)
  ) {
    return { type: 'confirm' };
  }

  return null;
}

export class VoiceCommandController {
  private recognition: SpeechRecognitionInstanceLike | null = null;
  private active = false;
  private lang: Language = 'vi';
  private onTranscript: ((text: string) => void) | null = null;
  private onCommand: ((cmd: VoiceCommand, raw: string) => void) | null = null;
  private onStatusChange: ((listening: boolean, error?: string) => void) | null = null;
  private lastCommandAt = 0;

  start(opts: {
    lang: Language;
    onTranscript: (text: string) => void;
    onCommand: (cmd: VoiceCommand, raw: string) => void;
    onStatusChange: (listening: boolean, error?: string) => void;
  }): boolean {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      opts.onStatusChange(false, 'unsupported');
      return false;
    }

    this.stop();
    this.lang = opts.lang;
    this.onTranscript = opts.onTranscript;
    this.onCommand = opts.onCommand;
    this.onStatusChange = opts.onStatusChange;
    this.active = true;

    const rec = new Ctor();
    rec.lang = BCP47_MAP[this.lang] ?? 'vi-VN';
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 2;

    rec.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const transcript = (res[0]?.transcript ?? '').trim();
        if (!transcript) continue;
        this.onTranscript?.(transcript);

        const now = Date.now();
        if (now - this.lastCommandAt < 700) continue;

        const cmd = parseVoiceCommand(transcript);
        if (cmd && (res.isFinal || cmd.type === 'answer' || cmd.type === 'next')) {
          this.lastCommandAt = now;
          this.onCommand?.(cmd, transcript);
        }
      }
    };

    rec.onerror = (ev) => {
      if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
        this.active = false;
        this.onStatusChange?.(false, 'permission');
      }
    };

    rec.onend = () => {
      if (this.active) {
        try {
          rec.start();
        } catch {
          this.active = false;
          this.onStatusChange?.(false);
        }
      } else {
        this.onStatusChange?.(false);
      }
    };

    this.recognition = rec;
    try {
      rec.start();
      this.onStatusChange?.(true);
      return true;
    } catch {
      this.active = false;
      this.onStatusChange?.(false, 'failed');
      return false;
    }
  }

  stop(): void {
    this.active = false;
    if (this.recognition) {
      try {
        this.recognition.onend = null;
        this.recognition.abort();
      } catch {
        // Ignore abort race
      }
      this.recognition = null;
    }
    this.onStatusChange?.(false);
  }
}
