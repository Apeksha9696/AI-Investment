import { apiClient } from './apiClient';

// Thin wrapper around the /api/finance/* endpoints. Hooks call these functions;
// components never call the API client directly.
export const financeApi = {
  searchCompanies: (query) =>
    apiClient.get(`/finance/search?q=${encodeURIComponent(query)}`),

  getQuote: (symbol) => apiClient.get(`/finance/quote/${encodeURIComponent(symbol)}`),

  getHistory: (symbol, range) =>
    apiClient.get(`/finance/history/${encodeURIComponent(symbol)}?range=${range}`),

  getDetails: (symbol) => apiClient.get(`/finance/details/${encodeURIComponent(symbol)}`),

  getFinancials: (symbol) =>
    apiClient.get(`/finance/financials/${encodeURIComponent(symbol)}`),

  getNews: (symbol) => apiClient.get(`/finance/news/${encodeURIComponent(symbol)}`),
};
