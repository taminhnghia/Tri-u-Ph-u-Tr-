import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  DifficultyTier,
  Language,
  McPersona,
  PhoneExpertResponse,
  Question,
  QuestionCategory,
  QuestionPackFull,
} from '../types/game.ts';

const VALID_CATEGORIES: QuestionCategory[] = [
  'science',
  'history',
  'geography',
  'culture',
  'sports',
  'technology',
  'nature',
  'literature',
];

const LANG_NAMES: Record<Language, string> = {
  vi: 'Vietnamese',
  en: 'English',
  ja: 'Japanese',
  es: 'Spanish',
};

let cachedClient: GoogleGenAI | null = null;
let cachedTtsClient: GoogleGenAI | null = null;
const ttsAudioCache = new Map<string, string>();
const MAX_TTS_CACHE = 160;

let ttsCooldownUntilMs = 0;
let ttsCooldownIsDaily = false;

export class TtsQuotaError extends Error {
  public readonly retryAfterSec: number;
  public readonly isDailyLimit: boolean;

  constructor(message: string, retryAfterSec: number, isDailyLimit: boolean) {
    super(message);
    this.name = 'TtsQuotaError';
    this.retryAfterSec = retryAfterSec;
    this.isDailyLimit = isDailyLimit;
  }
}

function parseTtsQuotaError(err: unknown): { retryAfterSec: number; isDailyLimit: boolean } | null {
  const raw = err instanceof Error ? err.message : String(err ?? '');
  const status =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : 0;
  const isQuota =
    status === 429 ||
    raw.includes('RESOURCE_EXHAUSTED') ||
    raw.includes('"code":429') ||
    raw.toLowerCase().includes('quota exceeded') ||
    raw.toLowerCase().includes('rate limit');

  if (!isQuota) return null;

  const isDailyLimit =
    raw.includes('PerDay') ||
    raw.toLowerCase().includes('per day') ||
    /retry in \d+h/i.test(raw);

  let retryAfterSec = isDailyLimit ? 21600 : 60;
  const retryDelayMatch = raw.match(/"retryDelay"\s*:\s*"(\d+)s"/i);
  if (retryDelayMatch) {
    const parsed = Number(retryDelayMatch[1]);
    if (Number.isFinite(parsed) && parsed > 0) {
      retryAfterSec = parsed;
    }
  } else {
    const retrySecMatch = raw.match(/retry in (\d+(?:\.\d+)?)s/i);
    if (retrySecMatch) {
      const parsed = Math.ceil(Number(retrySecMatch[1]));
      if (Number.isFinite(parsed) && parsed > 0) {
        retryAfterSec = parsed;
      }
    }
  }

  const boundedSec = isDailyLimit
    ? Math.max(1800, Math.min(86400, Math.ceil(retryAfterSec)))
    : Math.max(30, Math.min(600, Math.ceil(retryAfterSec)));
  return { retryAfterSec: boundedSec, isDailyLimit: isDailyLimit || boundedSec >= 600 };
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedClient;
}

function getTtsClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  if (!cachedTtsClient) {
    cachedTtsClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedTtsClient;
}

export async function synthesizeMcSpeech(
  textRaw: string,
  lang: Language,
  persona: McPersona | 'expert' = 'formal'
): Promise<string> {
  const cleanText = textRaw.trim().replace(/\s+/g, ' ').slice(0, 900);
  if (!cleanText) {
    throw new Error('Text is required for speech synthesis.');
  }

  const cacheKey = `${lang}:${persona}:${cleanText}`;
  const cached = ttsAudioCache.get(cacheKey);
  if (cached) {
    ttsAudioCache.delete(cacheKey);
    ttsAudioCache.set(cacheKey, cached);
    return cached;
  }

  const now = Date.now();
  if (now < ttsCooldownUntilMs) {
    const remainingSec = Math.max(1, Math.ceil((ttsCooldownUntilMs - now) / 1000));
    throw new TtsQuotaError(
      'AI TTS quota cooldown active; using browser speech fallback.',
      remainingSec,
      ttsCooldownIsDaily
    );
  }

  const ttsAi = getTtsClient();
  const langName = LANG_NAMES[lang] ?? 'Vietnamese';
  let voiceName = 'Kore';
  let styleDirective = `Clear, articulate ${langName} television quiz show host, warm and measured pacing`;
  if (persona === 'playful') {
    voiceName = 'Puck';
    styleDirective = `Upbeat, cheerful, energetic ${langName} game show host with lively intonation`;
  } else if (persona === 'dramatic') {
    voiceName = 'Charon';
    styleDirective = `Deep, suspenseful, dramatic ${langName} prime-time quiz host building tension`;
  } else if (persona === 'expert') {
    voiceName = 'Fenrir';
    styleDirective = `Calm, knowledgeable ${langName} academic advisor speaking clearly over a studio phone line`;
  } else if (lang === 'ja') {
    voiceName = 'Zephyr';
  }

  let response;
  try {
    response = await ttsAi.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: cleanText,
              speechMetadata: {
                style: styleDirective,
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName,
            },
          },
        },
      },
    });
  } catch (err) {
    const quota = parseTtsQuotaError(err);
    if (quota) {
      ttsCooldownUntilMs = Date.now() + quota.retryAfterSec * 1000;
      ttsCooldownIsDaily = quota.isDailyLimit;
      console.warn(
        `AI TTS quota reached (${quota.isDailyLimit ? 'daily' : 'per-minute'}); pausing Gemini TTS for ${quota.retryAfterSec}s and falling back to browser voice.`
      );
      throw new TtsQuotaError(
        'AI TTS quota exhausted; using browser speech fallback.',
        quota.retryAfterSec,
        quota.isDailyLimit
      );
    }
    throw err;
  }

  const parts = response.candidates?.[0]?.content?.parts ?? [];
  const audioPart = parts.find((p) => p.inlineData?.data);
  const audioBase64 = audioPart?.inlineData?.data;
  if (!audioBase64 || audioBase64.length < 64) {
    throw new Error('TTS model did not return audio data.');
  }

  if (ttsAudioCache.size >= MAX_TTS_CACHE) {
    const oldestKey = ttsAudioCache.keys().next().value;
    if (oldestKey) ttsAudioCache.delete(oldestKey);
  }
  ttsAudioCache.set(cacheKey, audioBase64);
  return audioBase64;
}

interface RawGeneratedQuestion {
  category: string;
  difficulty: number;
  text: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

interface RawGeneratedPack {
  packTitle: string;
  packDescription: string;
  accentTag: string;
  questions: RawGeneratedQuestion[];
}

function sanitizeCategory(raw: string): QuestionCategory {
  const lower = (raw || '').toLowerCase().trim() as QuestionCategory;
  return VALID_CATEGORIES.includes(lower) ? lower : 'culture';
}

function wrapMultiLang(text: string): Record<Language, string> {
  return { vi: text, en: text, ja: text, es: text };
}

function wrapMultiLangOptions(opts: [string, string, string, string]): Record<Language, [string, string, string, string]> {
  return { vi: opts, en: opts, ja: opts, es: opts };
}

export async function generateAiTopicPack(
  topicRaw: string,
  lang: Language
): Promise<QuestionPackFull> {
  const topic = topicRaw.trim().replace(/\s+/g, ' ').slice(0, 80);
  if (topic.length < 2) {
    throw new Error('Topic must be at least 2 characters.');
  }

  const ai = getAiClient();
  const targetLangName = LANG_NAMES[lang] ?? 'Vietnamese';

  const prompt = `Create a "Who Wants to Be a Millionaire" trivia pack about the topic: "${topic}".
Write all text (packTitle, packDescription, question text, 4 options, hint, explanation) naturally and accurately in ${targetLangName}.
Requirements:
- Generate EXACTLY 15 unique, factually accurate multiple-choice questions.
- Questions 1-5 must have difficulty = 1 (easy warm-up).
- Questions 6-10 must have difficulty = 2 (intermediate).
- Questions 11-15 must have difficulty = 3 (challenging).
- Each question must have EXACTLY 4 distinct options and a valid correctIndex (0, 1, 2, or 3).
- Vary correctIndex across 0, 1, 2, and 3 evenly.
- Provide a concise factual hint (without naming the exact answer word directly) and a clear 1-sentence explanation.
- Pick category and accentTag from: science, history, geography, culture, sports, technology, nature, literature.`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          packTitle: { type: Type.STRING },
          packDescription: { type: Type.STRING },
          accentTag: { type: Type.STRING },
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING },
                difficulty: { type: Type.INTEGER },
                text: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                correctIndex: { type: Type.INTEGER },
                hint: { type: Type.STRING },
                explanation: { type: Type.STRING },
              },
              required: ['category', 'difficulty', 'text', 'options', 'correctIndex', 'hint', 'explanation'],
            },
          },
        },
        required: ['packTitle', 'packDescription', 'accentTag', 'questions'],
      },
    },
  });

  const jsonStr = (response.text ?? '').trim();
  if (!jsonStr) {
    throw new Error('Model returned an empty response.');
  }

  let parsed: RawGeneratedPack;
  try {
    parsed = JSON.parse(jsonStr) as RawGeneratedPack;
  } catch {
    throw new Error('Failed to parse generated question pack JSON.');
  }

  if (!Array.isArray(parsed.questions) || parsed.questions.length < 10) {
    throw new Error('Generated pack did not contain enough valid questions.');
  }

  const slug = topic
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 20) || 'topic';
  const packId = `ai-${slug}-${Date.now().toString(36).slice(-5)}`;

  const questions: Question[] = parsed.questions.slice(0, 15).map((raw, idx) => {
    const cleanOpts = (Array.isArray(raw.options) ? raw.options : [])
      .map((o) => String(o ?? '').trim().slice(0, 120))
      .filter(Boolean);
    while (cleanOpts.length < 4) {
      cleanOpts.push(`Option ${cleanOpts.length + 1}`);
    }
    const fourOpts: [string, string, string, string] = [
      cleanOpts[0],
      cleanOpts[1],
      cleanOpts[2],
      cleanOpts[3],
    ];
    const diff: DifficultyTier = idx < 5 ? 1 : idx < 10 ? 2 : 3;
    const correctIndex = (
      Number.isInteger(raw.correctIndex) && raw.correctIndex >= 0 && raw.correctIndex <= 3
        ? raw.correctIndex
        : 0
    ) as 0 | 1 | 2 | 3;

    return {
      id: `${packId}-q${idx + 1}`,
      packId,
      category: sanitizeCategory(raw.category),
      difficulty: diff,
      text: wrapMultiLang(String(raw.text ?? '').trim().slice(0, 260)),
      options: wrapMultiLangOptions(fourOpts),
      correctIndex,
      hint: wrapMultiLang(String(raw.hint ?? '').trim().slice(0, 200)),
      explanation: wrapMultiLang(String(raw.explanation ?? '').trim().slice(0, 320)),
    };
  });

  const cleanTitle = (parsed.packTitle || topic).trim().slice(0, 70);
  const cleanDesc = (parsed.packDescription || topic).trim().slice(0, 180);
  const approxKb = Math.max(8, Math.round(JSON.stringify(questions).length / 1024));

  return {
    id: packId,
    weekNumber: 52,
    isCore: false,
    isNew: true,
    isCustomAi: true,
    releasedAt: new Date().toISOString().slice(0, 10),
    questionCount: questions.length,
    sizeKb: approxKb,
    title: wrapMultiLang(cleanTitle),
    description: wrapMultiLang(cleanDesc),
    accentTag: sanitizeCategory(parsed.accentTag),
    questions,
  };
}

export interface ExplainQuestionInput {
  questionText: string;
  options: string[];
  correctIndex: number;
  lang: Language;
}

export async function explainQuestionWithAi(input: ExplainQuestionInput): Promise<{
  deepExplanation: string;
  memoryTip: string;
  funFact: string;
}> {
  const cleanQ = input.questionText.trim().slice(0, 300);
  const cleanOpts = input.options.slice(0, 4).map((o) => String(o ?? '').trim().slice(0, 120));
  if (!cleanQ || cleanOpts.length < 2) {
    throw new Error('Invalid question payload for AI explanation.');
  }
  const safeCorrect =
    Number.isInteger(input.correctIndex) && input.correctIndex >= 0 && input.correctIndex < cleanOpts.length
      ? input.correctIndex
      : 0;

  const ai = getAiClient();
  const targetLangName = LANG_NAMES[input.lang] ?? 'Vietnamese';
  const letters = ['A', 'B', 'C', 'D'];
  const formattedOpts = cleanOpts.map((o, i) => `${letters[i]}. ${o}`).join('\n');

  const prompt = `You are an engaging trivia mentor explaining a quiz question in ${targetLangName}.
Question: "${cleanQ}"
Options:
${formattedOpts}
Correct Answer: ${letters[safeCorrect]}. ${cleanOpts[safeCorrect]}

Return JSON with:
- deepExplanation: 2 concise, crystal-clear sentences explaining why ${letters[safeCorrect]} is correct (and briefly clarifying any tricky distractor).
- memoryTip: 1 catchy, practical memory hook or mnemonic so the learner remembers this forever.
- funFact: 1 surprising, verified real-world fact connected to this topic.`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          deepExplanation: { type: Type.STRING },
          memoryTip: { type: Type.STRING },
          funFact: { type: Type.STRING },
        },
        required: ['deepExplanation', 'memoryTip', 'funFact'],
      },
    },
  });

  const jsonStr = (response.text ?? '').trim();
  if (!jsonStr) {
    throw new Error('AI returned an empty explanation.');
  }

  let parsed: { deepExplanation?: string; memoryTip?: string; funFact?: string };
  try {
    parsed = JSON.parse(jsonStr) as { deepExplanation?: string; memoryTip?: string; funFact?: string };
  } catch {
    throw new Error('Failed to parse AI explanation response.');
  }

  return {
    deepExplanation: String(parsed.deepExplanation ?? '').trim().slice(0, 500),
    memoryTip: String(parsed.memoryTip ?? '').trim().slice(0, 260),
    funFact: String(parsed.funFact ?? '').trim().slice(0, 280),
  };
}

export async function generateAiPackFromNotes(
  notesRaw: string,
  titleHint: string,
  lang: Language,
  count: 5 | 10 | 15 = 15
): Promise<QuestionPackFull> {
  const notes = notesRaw.trim().slice(0, 16000);
  if (notes.length < 40) {
    throw new Error('Please paste at least 40 characters of study notes or text.');
  }
  const targetCount: 5 | 10 | 15 = count === 5 ? 5 : count === 10 ? 10 : 15;
  const easyEnd = Math.max(2, Math.round(targetCount / 3));
  const medEnd = Math.max(easyEnd + 1, Math.round((targetCount * 2) / 3));

  const ai = getAiClient();
  const targetLangName = LANG_NAMES[lang] ?? 'Vietnamese';
  const safeTitleHint = titleHint.trim().slice(0, 70);

  const prompt = `You are a master trivia quiz designer. Convert the following study notes / CSV table / reference passage into a ${targetCount}-question "Who Wants to Be a Millionaire" trivia pack written naturally in ${targetLangName}.
${safeTitleHint ? `Preferred pack title: "${safeTitleHint}".` : ''}

SOURCE NOTES:
"""
${notes}
"""

Requirements:
- Base EVERY question strictly on facts present in (or directly implied by) the source notes above.
- Generate EXACTLY ${targetCount} unique multiple-choice questions (Q1-${easyEnd} difficulty 1, Q${easyEnd + 1}-${medEnd} difficulty 2, Q${medEnd + 1}-${targetCount} difficulty 3).
- Each question must have EXACTLY 4 plausible distinct options and a valid correctIndex (0, 1, 2, or 3), balanced across 0-3.
- Include a concise hint and a clear 1-sentence explanation referencing the note content.
- Pick category and accentTag from: science, history, geography, culture, sports, technology, nature, literature.`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          packTitle: { type: Type.STRING },
          packDescription: { type: Type.STRING },
          accentTag: { type: Type.STRING },
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING },
                difficulty: { type: Type.INTEGER },
                text: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                correctIndex: { type: Type.INTEGER },
                hint: { type: Type.STRING },
                explanation: { type: Type.STRING },
              },
              required: ['category', 'difficulty', 'text', 'options', 'correctIndex', 'hint', 'explanation'],
            },
          },
        },
        required: ['packTitle', 'packDescription', 'accentTag', 'questions'],
      },
    },
  });

  const jsonStr = (response.text ?? '').trim();
  if (!jsonStr) {
    throw new Error('Model returned an empty response.');
  }

  let parsed: RawGeneratedPack;
  try {
    parsed = JSON.parse(jsonStr) as RawGeneratedPack;
  } catch {
    throw new Error('Failed to parse generated study pack JSON.');
  }

  const minRequired = Math.min(4, targetCount);
  if (!Array.isArray(parsed.questions) || parsed.questions.length < minRequired) {
    throw new Error('Generated study pack did not contain enough valid questions.');
  }

  const packId = `ai-notes-${Date.now().toString(36).slice(-6)}`;
  const questions: Question[] = parsed.questions.slice(0, targetCount).map((raw, idx) => {
    const cleanOpts = (Array.isArray(raw.options) ? raw.options : [])
      .map((o) => String(o ?? '').trim().slice(0, 120))
      .filter(Boolean);
    while (cleanOpts.length < 4) {
      cleanOpts.push(`Option ${cleanOpts.length + 1}`);
    }
    const fourOpts: [string, string, string, string] = [
      cleanOpts[0],
      cleanOpts[1],
      cleanOpts[2],
      cleanOpts[3],
    ];
    const diff: DifficultyTier = idx < easyEnd ? 1 : idx < medEnd ? 2 : 3;
    const correctIndex = (
      Number.isInteger(raw.correctIndex) && raw.correctIndex >= 0 && raw.correctIndex <= 3
        ? raw.correctIndex
        : 0
    ) as 0 | 1 | 2 | 3;

    return {
      id: `${packId}-q${idx + 1}`,
      packId,
      category: sanitizeCategory(raw.category),
      difficulty: diff,
      text: wrapMultiLang(String(raw.text ?? '').trim().slice(0, 260)),
      options: wrapMultiLangOptions(fourOpts),
      correctIndex,
      hint: wrapMultiLang(String(raw.hint ?? '').trim().slice(0, 200)),
      explanation: wrapMultiLang(String(raw.explanation ?? '').trim().slice(0, 320)),
    };
  });

  const cleanTitle = (safeTitleHint || parsed.packTitle || 'Study Notes Quiz').trim().slice(0, 70);
  const cleanDesc = (parsed.packDescription || 'Generated from study notes').trim().slice(0, 180);
  const approxKb = Math.max(8, Math.round(JSON.stringify(questions).length / 1024));

  return {
    id: packId,
    weekNumber: 66,
    isCore: false,
    isNew: true,
    isCustomAi: true,
    releasedAt: new Date().toISOString().slice(0, 10),
    questionCount: questions.length,
    sizeKb: approxKb,
    title: wrapMultiLang(cleanTitle),
    description: wrapMultiLang(cleanDesc),
    accentTag: sanitizeCategory(parsed.accentTag),
    questions,
  };
}

export interface StudyCoachInput {
  weakCategories: { category: QuestionCategory; accuracy: number; total: number }[];
  recentMistakes: { questionText: string; category: QuestionCategory; correctAnswer: string }[];
  lang: Language;
}

interface RawCoachResponse {
  summary: string;
  weaknessTips: { category: string; advice: string; mnemonic: string }[];
  packTitle: string;
  packDescription: string;
  accentTag: string;
  questions: RawGeneratedQuestion[];
}

export async function generateAiStudyCoach(input: StudyCoachInput) {
  const ai = getAiClient();
  const targetLangName = LANG_NAMES[input.lang] ?? 'Vietnamese';

  const catLines =
    input.weakCategories.length > 0
      ? input.weakCategories
          .slice(0, 4)
          .map((c) => `- ${c.category}: ${c.accuracy}% accuracy (${c.total} attempts)`)
          .join('\n')
      : '- science, history, geography (general knowledge tune-up)';

  const mistakeLines =
    input.recentMistakes.length > 0
      ? input.recentMistakes
          .slice(0, 8)
          .map((m, i) => `${i + 1}. [${m.category}] "${m.questionText.slice(0, 140)}" -> Correct: ${m.correctAnswer.slice(0, 80)}`)
          .join('\n')
      : 'No recorded mistakes yet — design a balanced diagnostic drill across weak or core domains.';

  const prompt = `You are an elite personal trivia coach speaking warmly and concisely in ${targetLangName}.
Analyze this learner's weak knowledge areas and recent mistakes, then craft:
1. "summary": 2-3 encouraging sentences pinpointing their biggest opportunity to level up fast.
2. "weaknessTips": 2 to 3 targeted study tips with:
   - category (one of: science, history, geography, culture, sports, technology, nature, literature)
   - advice (1 crisp actionable study strategy)
   - mnemonic (1 clever memory hook/formula)
3. A targeted 10-question practice drill pack ("packTitle", "packDescription", "accentTag", "questions") reinforcing the weak categories & related concepts (NOT verbatim copies of old questions, but fresh reinforcement questions testing the same concepts!).
   - Q1-4 difficulty = 1, Q5-7 difficulty = 2, Q8-10 difficulty = 3.
   - Each question has EXACTLY 4 distinct options, balanced correctIndex (0-3), concise hint, and clear explanation.

WEAK CATEGORIES:
${catLines}

RECENT MISTAKES:
${mistakeLines}`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          weaknessTips: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING },
                advice: { type: Type.STRING },
                mnemonic: { type: Type.STRING },
              },
              required: ['category', 'advice', 'mnemonic'],
            },
          },
          packTitle: { type: Type.STRING },
          packDescription: { type: Type.STRING },
          accentTag: { type: Type.STRING },
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING },
                difficulty: { type: Type.INTEGER },
                text: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                correctIndex: { type: Type.INTEGER },
                hint: { type: Type.STRING },
                explanation: { type: Type.STRING },
              },
              required: ['category', 'difficulty', 'text', 'options', 'correctIndex', 'hint', 'explanation'],
            },
          },
        },
        required: ['summary', 'weaknessTips', 'packTitle', 'packDescription', 'accentTag', 'questions'],
      },
    },
  });

  const jsonStr = (response.text ?? '').trim();
  if (!jsonStr) throw new Error('AI Study Coach returned an empty response.');

  let parsed: RawCoachResponse;
  try {
    parsed = JSON.parse(jsonStr) as RawCoachResponse;
  } catch {
    throw new Error('Failed to parse AI Study Coach JSON.');
  }

  if (!Array.isArray(parsed.questions) || parsed.questions.length < 5) {
    throw new Error('AI Study Coach did not return enough drill questions.');
  }

  const packId = `ai-coach-${Date.now().toString(36).slice(-6)}`;
  const questions: Question[] = parsed.questions.slice(0, 10).map((raw, idx) => {
    const cleanOpts = (Array.isArray(raw.options) ? raw.options : [])
      .map((o) => String(o ?? '').trim().slice(0, 120))
      .filter(Boolean);
    while (cleanOpts.length < 4) cleanOpts.push(`Option ${cleanOpts.length + 1}`);
    const fourOpts: [string, string, string, string] = [
      cleanOpts[0],
      cleanOpts[1],
      cleanOpts[2],
      cleanOpts[3],
    ];
    const diff: DifficultyTier = idx < 4 ? 1 : idx < 7 ? 2 : 3;
    const correctIndex = (
      Number.isInteger(raw.correctIndex) && raw.correctIndex >= 0 && raw.correctIndex <= 3
        ? raw.correctIndex
        : 0
    ) as 0 | 1 | 2 | 3;

    return {
      id: `${packId}-q${idx + 1}`,
      packId,
      category: sanitizeCategory(raw.category),
      difficulty: diff,
      text: wrapMultiLang(String(raw.text ?? '').trim().slice(0, 260)),
      options: wrapMultiLangOptions(fourOpts),
      correctIndex,
      hint: wrapMultiLang(String(raw.hint ?? '').trim().slice(0, 200)),
      explanation: wrapMultiLang(String(raw.explanation ?? '').trim().slice(0, 320)),
    };
  });

  const practicePack: QuestionPackFull = {
    id: packId,
    weekNumber: 66,
    isCore: false,
    isNew: true,
    isCustomAi: true,
    releasedAt: new Date().toISOString().slice(0, 10),
    questionCount: questions.length,
    sizeKb: Math.max(6, Math.round(JSON.stringify(questions).length / 1024)),
    title: wrapMultiLang((parsed.packTitle || 'AI Smart Coach Drill').trim().slice(0, 70)),
    description: wrapMultiLang((parsed.packDescription || 'Targeted weakness drill').trim().slice(0, 180)),
    accentTag: sanitizeCategory(parsed.accentTag),
    questions,
  };

  const weaknessTips = (Array.isArray(parsed.weaknessTips) ? parsed.weaknessTips : [])
    .slice(0, 3)
    .map((tip) => ({
      category: sanitizeCategory(tip.category),
      advice: String(tip.advice ?? '').trim().slice(0, 240),
      mnemonic: String(tip.mnemonic ?? '').trim().slice(0, 200),
    }));

  return {
    summary: String(parsed.summary ?? '').trim().slice(0, 480),
    weaknessTips,
    practicePack,
  };
}

export async function generatePhoneExpertCall(input: {
  questionText: string;
  options: string[];
  correctIndex: number;
  category: QuestionCategory;
  difficulty: DifficultyTier;
  eliminatedIndices?: number[];
  lang: Language;
}): Promise<PhoneExpertResponse> {
  const ai = getAiClient();
  const targetLangName = LANG_NAMES[input.lang] ?? 'Vietnamese';
  const letters = ['A', 'B', 'C', 'D'];
  const eliminated = new Set(input.eliminatedIndices ?? []);
  const formattedOpts = input.options
    .slice(0, 4)
    .map((o, i) => `${letters[i]}: ${o}${eliminated.has(i) ? ' (eliminated)' : ''}`)
    .join('\n');

  const safeCorrect =
    Number.isInteger(input.correctIndex) && input.correctIndex >= 0 && input.correctIndex <= 3
      ? input.correctIndex
      : 0;
  const targetConfidence = input.difficulty === 1 ? 94 : input.difficulty === 2 ? 86 : 78;

  const prompt = `You are a brilliant Phone-a-Friend studio expert called live on a TV trivia show ("Who Wants to Be a Millionaire").
Respond naturally in ${targetLangName}.
Question (${input.category}, difficulty ${input.difficulty}/3): "${input.questionText}"
Options:
${formattedOpts}
The factually correct option is ${letters[safeCorrect]}.

Generate a realistic, vivid 2-to-3 sentence phone call transcript (max 300 characters so it speaks cleanly in ~12 seconds):
- Greet the contestant briefly as if picking up a live studio call.
- Quickly compare the likely answer ${letters[safeCorrect]} against one plausible distractor using a real factual clue.
- State clearly that you recommend ${letters[safeCorrect]} with around ${targetConfidence}% confidence.
- Invent a believable specialist name and short title matching the category (${input.category}).`;

  let parsed: {
    expertName?: string;
    expertRole?: string;
    dialogue?: string;
    confidence?: number;
  } | null = null;

  const candidateModels = ['gemini-3-flash-preview', 'gemini-2.5-flash'];
  for (const modelName of candidateModels) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              expertName: { type: Type.STRING },
              expertRole: { type: Type.STRING },
              dialogue: { type: Type.STRING },
              confidence: { type: Type.INTEGER },
            },
            required: ['expertName', 'expertRole', 'dialogue', 'confidence'],
          },
        },
      });
      const jsonStr = (response.text ?? '').trim();
      if (jsonStr) {
        parsed = JSON.parse(jsonStr) as {
          expertName?: string;
          expertRole?: string;
          dialogue?: string;
          confidence?: number;
        };
        break;
      }
    } catch (modelErr) {
      console.warn(
        `Phone expert model ${modelName} unavailable, trying fallback:`,
        modelErr instanceof Error ? modelErr.message : modelErr
      );
    }
  }

  const answerText = input.options[safeCorrect] ?? letters[safeCorrect];
  const fallbackDialogue: Record<Language, string> = {
    vi: `Alo, mình nghe rõ từ trường quay rồi! Phân tích nhanh các phương án thì ${letters[safeCorrect]} — ${answerText} — khớp kiến thức chuẩn xác nhất. Mình tự tin khoảng ${targetConfidence}%, chốt ${letters[safeCorrect]} nhé!`,
    en: `Hello, I hear you live from the studio! Looking closely at the options, ${letters[safeCorrect]} — ${answerText} — is definitely the strongest match. I am about ${targetConfidence}% sure — lock in ${letters[safeCorrect]}!`,
    ja: `もしもし、スタジオから聞こえています！選択肢を比べると、${letters[safeCorrect]}の「${answerText}」が最も確かな答えです。自信は${targetConfidence}%ほどありますよ！`,
    es: `¡Hola, te escucho en directo desde el estudio! Analizando las opciones, ${letters[safeCorrect]} — ${answerText} — es claramente la respuesta más precisa. Tengo un ${targetConfidence}% de seguridad, ¡elige ${letters[safeCorrect]}!`,
  };
  const fallbackRole: Record<Language, string> = {
    vi: 'Cố vấn Chuyên môn Trường quay',
    en: 'Studio Knowledge Advisor',
    ja: 'スタジオ専門アドバイザー',
    es: 'Asesor Experto del Estudio',
  };

  const expertName = String(parsed?.expertName || 'GS. Minh Quang').trim().slice(0, 48);
  const expertRole = String(parsed?.expertRole || fallbackRole[input.lang]).trim().slice(0, 64);
  const dialogue = String(parsed?.dialogue || fallbackDialogue[input.lang]).trim().slice(0, 340);
  const confidence = Math.max(
    65,
    Math.min(98, Math.round(Number(parsed?.confidence) || targetConfidence))
  );

  let audioBase64: string | undefined;
  try {
    audioBase64 = await synthesizeMcSpeech(dialogue, input.lang, 'expert');
  } catch (ttsErr) {
    if (!(ttsErr instanceof TtsQuotaError)) {
      console.warn(
        'Phone expert TTS synthesis skipped:',
        ttsErr instanceof Error ? ttsErr.message : ttsErr
      );
    }
  }

  return {
    expertName,
    expertRole,
    dialogue,
    recommendedIndex: safeCorrect,
    confidence,
    audioBase64,
  };
}
