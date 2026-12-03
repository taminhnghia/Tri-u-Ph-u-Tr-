import React, { useState } from 'react';
import { Sparkles, Lightbulb, BookOpen, AlertCircle, Loader2 } from 'lucide-react';
import type { AiExplainResponse, Language, Question } from '../types/game.ts';
import { TRANSLATIONS } from '../data/i18n.ts';

interface AiExplainCardProps {
  question: Question;
  lang: Language;
  isOnline: boolean;
  compact?: boolean;
}

const explainCache = new Map<string, AiExplainResponse>();

export const AiExplainCard: React.FC<AiExplainCardProps> = ({
  question,
  lang,
  isOnline,
  compact = false,
}) => {
  const t = TRANSLATIONS[lang];
  const cacheKey = `${question.id}:${lang}`;
  const [data, setData] = useState<AiExplainResponse | null>(
    () => explainCache.get(cacheKey) ?? null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExplain = async () => {
    const cached = explainCache.get(cacheKey);
    if (cached) {
      setData(cached);
      return;
    }
    if (!isOnline) {
      setError(t.offlineMode);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionText: question.text[lang] || question.text.en,
          options: question.options[lang] || question.options.en,
          correctIndex: question.correctIndex,
          existingExplanation: question.explanation[lang] || question.explanation.en,
          lang,
        }),
      });
      const payload = (await res.json()) as Partial<AiExplainResponse> & { error?: string };
      if (!res.ok || !payload.deepExplanation) {
        throw new Error(payload.error || 'AI explanation request failed');
      }
      const parsed: AiExplainResponse = {
        deepExplanation: payload.deepExplanation,
        memoryTip: payload.memoryTip || '',
        funFact: payload.funFact || '',
      };
      explainCache.set(cacheKey, parsed);
      setData(parsed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load AI explanation');
    } finally {
      setLoading(false);
    }
  };

  if (data) {
    return (
      <div
        className={`rounded-xl border border-[#E5B84B]/25 bg-[#E5B84B]/[0.06] ${
          compact ? 'p-3 mt-2.5' : 'p-4 mt-3'
        } space-y-2.5 text-left`}
      >
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F2C964]">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{t.aiExplainBtn}</span>
        </div>
        <p className="text-sm text-[#E7ECF5] leading-relaxed">{data.deepExplanation}</p>
        {data.memoryTip && (
          <div className="flex items-start gap-2 rounded-lg bg-[#080C17]/60 border border-white/8 px-3 py-2">
            <Lightbulb className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed">
              <span className="font-semibold text-amber-200">{t.aiMemoryTipLabel}: </span>
              <span className="text-[#CBD5E1]">{data.memoryTip}</span>
            </div>
          </div>
        )}
        {data.funFact && (
          <div className="flex items-start gap-2 rounded-lg bg-[#080C17]/60 border border-white/8 px-3 py-2">
            <BookOpen className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed">
              <span className="font-semibold text-cyan-200">{t.aiFunFactLabel}: </span>
              <span className="text-[#CBD5E1]">{data.funFact}</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={compact ? 'mt-2' : 'mt-3'}>
      <button
        type="button"
        onClick={() => void handleExplain()}
        disabled={loading || !isOnline}
        className="inline-flex items-center gap-2 rounded-lg border border-[#E5B84B]/35 bg-[#E5B84B]/10 hover:bg-[#E5B84B]/20 disabled:opacity-50 px-3 py-1.5 text-xs font-semibold text-[#F2C964] transition cursor-pointer"
      >
        {loading ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>{t.aiExplaining}</span>
          </>
        ) : (
          <>
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t.aiExplainBtn}</span>
          </>
        )}
      </button>
      {error && (
        <div className="mt-2 flex items-center gap-1.5 text-xs text-rose-300">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
