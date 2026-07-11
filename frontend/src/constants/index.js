// Centralized constants — the only place magic strings/numbers should live.

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const CHART_RANGES = [
  { value: '1W', label: '1W' },
  { value: '1M', label: '1M' },
  { value: '6M', label: '6M' },
  { value: '1Y', label: '1Y' },
  { value: '5Y', label: '5Y' },
];

export const DEFAULT_CHART_RANGE = '1M';

// Investment score bands drive color + label across the research UI.
export const SCORE_BANDS = [
  { min: 75, max: 100, label: 'Strong', tone: 'emerald' },
  { min: 55, max: 74, label: 'Favorable', tone: 'brand' },
  { min: 45, max: 54, label: 'Neutral', tone: 'amber' },
  { min: 0, max: 44, label: 'Cautious', tone: 'rose' },
];

export const RECOMMENDATION_TONE = {
  BUY: 'emerald',
  HOLD: 'amber',
  SELL: 'rose',
};

export const SENTIMENT_TONE = {
  Bullish: 'emerald',
  Neutral: 'amber',
  Bearish: 'rose',
};

export const RECENT_SEARCHES_KEY = 'lab_recent_searches';
export const MAX_RECENT_SEARCHES = 6;

export const DEFAULT_WATCHLIST = ['AAPL', 'TSLA', 'NVDA', 'MSFT'];
