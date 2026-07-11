import { useCallback, useEffect, useState } from 'react';
import { researchApi } from '../services/researchApi';

/**
 * The AI report is deliberately NOT auto-fetched alongside market data —
 * running the full LangGraph pipeline costs real Gemini tokens and takes
 * several seconds, so it's user-initiated via an explicit "Generate report"
 * action. Report state resets whenever the active symbol changes.
 */
export function useResearchReport(symbol) {
  const [report, setReport] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setReport(null);
    setError(null);
    setIsGenerating(false);
  }, [symbol]);

  const generate = useCallback(async () => {
    if (!symbol) return;
    setIsGenerating(true);
    setError(null);
    try {
      const data = await researchApi.generateReport(symbol);
      setReport(data);
    } catch (err) {
      setError(err.message || 'Failed to generate the research report');
    } finally {
      setIsGenerating(false);
    }
  }, [symbol]);

  return { report, isGenerating, error, generate };
}
