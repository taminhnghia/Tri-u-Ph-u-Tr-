import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  DifficultyTier,
  Language,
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
  lang: Language
): Promise<QuestionPackFull> {
  const notes = notesRaw.trim().slice(0, 6000);
  if (notes.length < 40) {
    throw new Error('Please paste at least 40 characters of study notes or text.');
  }

  const ai = getAiClient();
  const targetLangName = LANG_NAMES[lang] ?? 'Vietnamese';
  const safeTitleHint = titleHint.trim().slice(0, 70);

  const prompt = `You are a master trivia quiz designer. Convert the following study notes / reference passage into a 15-question "Who Wants to Be a Millionaire" trivia pack written naturally in ${targetLangName}.
${safeTitleHint ? `Preferred pack title: "${safeTitleHint}".` : ''}

SOURCE NOTES:
"""
${notes}
"""

Requirements:
- Base EVERY question strictly on facts present in (or directly implied by) the source notes above.
- Generate EXACTLY 15 unique multiple-choice questions (Q1-5 difficulty 1, Q6-10 difficulty 2, Q11-15 difficulty 3).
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

  if (!Array.isArray(parsed.questions) || parsed.questions.length < 8) {
    throw new Error('Generated study pack did not contain enough valid questions.');
  }

  const packId = `ai-notes-${Date.now().toString(36).slice(-6)}`;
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


