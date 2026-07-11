import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { RECENT_SEARCHES_KEY, MAX_RECENT_SEARCHES } from '../constants';

const AppContext = createContext(null);

function readRecentSearches() {
  try {
    const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function AppProvider({ children }) {
  const [activeSymbol, setActiveSymbol] = useState(null);
  const [recentSearches, setRecentSearches] = useState(readRecentSearches);
  const [toasts, setToasts] = useState([]);

  const selectCompany = useCallback((symbol, name) => {
    setActiveSymbol(symbol);
    setRecentSearches((prev) => {
      const entry = { symbol, name };
      const deduped = [entry, ...prev.filter((item) => item.symbol !== symbol)].slice(
        0,
        MAX_RECENT_SEARCHES
      );
      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(deduped));
      } catch {
        // Storage may be unavailable (private browsing); fail silently.
      }
      return deduped;
    });
  }, []);

  const pushToast = useCallback((message, tone = 'brand') => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const value = useMemo(
    () => ({
      activeSymbol,
      selectCompany,
      recentSearches,
      toasts,
      pushToast,
      dismissToast,
    }),
    [activeSymbol, selectCompany, recentSearches, toasts, pushToast, dismissToast]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used within an AppProvider');
  return ctx;
}
