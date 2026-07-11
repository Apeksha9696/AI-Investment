import { apiClient } from './apiClient';

// Wrapper around the /api/research/* endpoints (the LangGraph-powered
// AI agent). Kept separate from financeApi since it's a different
// backend pipeline with different latency/error characteristics.
export const researchApi = {
  generateReport: (symbol) => apiClient.post('/research/report', { symbol }),

  chatAboutStock: (symbol, message, contextData) =>
    apiClient.post('/research/chat', { symbol, message, contextData }),
};
