import { useEffect, useRef, useState } from 'react';
import { financeApi } from '../services/financeApi';

const DEBOUNCE_MS = 300;

/**
 * Manages the search-as-you-type experience: debounces input, tracks
 * loading/error state, and cancels stale requests when the query changes.
 */
export function useCompanySearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 1) {
      setResults([]);
      setIsLoading(false);
      setError(null);
      return undefined;
    }

    const currentRequestId = ++requestIdRef.current;
    setIsLoading(true);
    setError(null);

    const timer = setTimeout(async () => {
      try {
        const data = await financeApi.searchCompanies(trimmed);
        if (currentRequestId === requestIdRef.current) {
          setResults(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (currentRequestId === requestIdRef.current) {
          setError(err.message || 'Search failed');
          setResults([]);
        }
      } finally {
        if (currentRequestId === requestIdRef.current) {
          setIsLoading(false);
        }
      }
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [query]);

  return { query, setQuery, results, isLoading, error };
}
