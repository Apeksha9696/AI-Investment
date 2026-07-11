import { useCallback, useEffect, useState } from 'react';
import { financeApi } from '../services/financeApi';
import { DEFAULT_CHART_RANGE } from '../constants';

const INITIAL_STATE = {
  quote: null,
  details: null,
  financials: null,
  news: [],
  history: [],
};

/**
 * Fetches quote, company details, financial statements, and news in
 * parallel for the active symbol. History is fetched separately since it
 * re-fetches independently whenever the chart range changes.
 */
export function useStockData(symbol) {
  const [data, setData] = useState(INITIAL_STATE);
  const [range, setRange] = useState(DEFAULT_CHART_RANGE);
  const [isLoading, setIsLoading] = useState(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!symbol) {
      setData(INITIAL_STATE);
      return undefined;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);

    (async () => {
      // Promise.allSettled instead of Promise.all: one endpoint failing
      // (e.g. news or financials not implemented yet) should not wipe out
      // data that loaded successfully from the others.
      const [quoteR, detailsR, financialsR, newsR] = await Promise.allSettled([
        financeApi.getQuote(symbol),
        financeApi.getDetails(symbol),
        financeApi.getFinancials(symbol),
        financeApi.getNews(symbol),
      ]);

      if (cancelled) return;

      const results = { quote: quoteR, details: detailsR, financials: financialsR, news: newsR };
      const failed = Object.entries(results).filter(([, r]) => r.status === 'rejected');

      setData((prev) => ({
        ...prev,
        quote: quoteR.status === 'fulfilled' ? quoteR.value : prev.quote,
        details: detailsR.status === 'fulfilled' ? detailsR.value : prev.details,
        financials: financialsR.status === 'fulfilled' ? financialsR.value : prev.financials,
        news: newsR.status === 'fulfilled' ? newsR.value : prev.news,
      }));

      if (failed.length) {
        const allFailed = failed.length === Object.keys(results).length;
        const firstMessage = failed[0][1].reason?.message || 'Failed to load market data';
        setError(
          allFailed
            ? firstMessage
            : `Some data didn't load (${failed.map(([k]) => k).join(', ')}): ${firstMessage}`
        );
      }

      setIsLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [symbol, reloadKey]);

  useEffect(() => {
    if (!symbol) return undefined;
    let cancelled = false;
    setIsHistoryLoading(true);

    (async () => {
      try {
        const history = await financeApi.getHistory(symbol, range);
        if (!cancelled) setData((prev) => ({ ...prev, history }));
      } catch {
        if (!cancelled) setData((prev) => ({ ...prev, history: [] }));
      } finally {
        if (!cancelled) setIsHistoryLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [symbol, range]);

  const refetch = useCallback(() => setReloadKey((k) => k + 1), []);

  return { ...data, range, setRange, isLoading, isHistoryLoading, error, refetch };
}
