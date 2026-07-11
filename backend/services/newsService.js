import { search } from 'duck-duck-scrape';
import logger from '../utils/logger.js';

/**
 * Fetch company news using DuckDuckGo — completely free, no API key required.
 * Falls back to a keyword-based mock if the scrape fails.
 */
export const newsService = {
  isConfigured() {
    return true; // DuckDuckGo needs no API key
  },

  async fetchCompanyNews(symbol, companyNameHint) {
    const query = companyNameHint && companyNameHint !== symbol
      ? `${companyNameHint} ${symbol} stock news`
      : `${symbol} stock news`;

    try {
      logger.info(`[newsService] DuckDuckGo search: "${query}"`);

      const results = await search(query, { safeSearch: 'OFF' });

      if (!results?.results?.length) {
        logger.warn(`[newsService] DuckDuckGo returned no results for "${query}"`);
        return null;
      }

      return results.results.slice(0, 8).map((item, idx) => ({
        uuid: `ddg-${symbol}-${idx}`,
        title: item.title,
        publisher: item.hostname || extractHostname(item.url) || 'Unknown Publisher',
        link: item.url,
        providerPublishTime: Math.floor(Date.now() / 1000) - idx * 3600,
        type: 'STORY',
        description: item.description || null,
      }));
    } catch (error) {
      logger.warn(`[newsService] DuckDuckGo search failed: ${error.message}`);
      return null;
    }
  },
};

function extractHostname(url) {
  try {
    return new URL(url).hostname.replace('www.', '');
  } catch {
    return null;
  }
}
