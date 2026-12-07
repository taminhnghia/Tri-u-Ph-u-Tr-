import type { Question } from '../types/game.ts';

type QuestionBankModule = typeof import('./questions.ts');

let cachedModule: QuestionBankModule | null = null;
let inflightPromise: Promise<QuestionBankModule> | null = null;

export async function loadQuestionBank(): Promise<QuestionBankModule> {
  if (cachedModule) return cachedModule;
  if (!inflightPromise) {
    inflightPromise = import('./questions.ts').then((mod) => {
      cachedModule = mod;
      return mod;
    });
  }
  return inflightPromise;
}

export function getCachedAllQuestions(): Question[] {
  return cachedModule ? cachedModule.ALL_QUESTIONS : [];
}

export function isQuestionBankLoaded(): boolean {
  return cachedModule !== null;
}
