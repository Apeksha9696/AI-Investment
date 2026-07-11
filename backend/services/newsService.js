import logger from '../utils/logger.js';
import { getEnvKey, requestJson } from './externalApiService.js';
import { marketDataService } from './marketDataService.js';

const NEWS_API_BASE = 'https://newsapi.org/v2/everything';

/**
 * Dedicated integration with newsapi.org — kept separate from
 * financeService so the "real" News API requirement is a clearly
 * identifiable, swappable integration rather than buried inside the
 * Yahoo Finance service.
 */
export const newsService = 
{
  isConfigured() 
  {
    return Boolean(getEnvKey('NEWS_API_KEY'));
  },

  async fetchCompanyNews(symbol, companyNameHint) {
    if (!this.isConfigured()) {
      logger.warn('NEWS_API_KEY is not set. Skipping live News API call.');
      return null;
    }

    const query = companyNameHint && companyNameHint !== symbol
      ? `"${companyNameHint}" OR ${symbol}`
      : symbol;

    const params = new URLSearchParams({
      q: query,
      language: 'en',
      sortBy: 'publishedAt',
      pageSize: '8',
    });

    const data = await requestJson(`${NEWS_API_BASE}?${params.toString()}`, {
      providerName: 'NewsAPI',
      headers: { 'X-Api-Key': getEnvKey('NEWS_API_KEY') },
    });

    if (!data?.articles || data.articles.length === 0) {
      logger.info(`News API returned no articles for "${query}". Trying Polygon fallback.`);
      return this.fetchPolygonFallback(symbol);
    }

    return data.articles.map((article, idx) => ({
      uuid: `newsapi-${symbol}-${idx}-${Date.parse(article.publishedAt) || idx}`,
      title: article.title,
      publisher: article.source?.name || 'Unknown Publisher',
      link: article.url,
      providerPublishTime: article.publishedAt
        ? Math.floor(new Date(article.publishedAt).getTime() / 1000)
        : Math.floor(Date.now() / 1000),
      type: 'STORY',
      description: article.description || null,
    }));
  },

  async fetchPolygonFallback(symbol) {
    try {
      return await marketDataService.getNews(symbol);
    } catch (error) {
      logger.warn(`Polygon news fallback failed for ${symbol}: ${error.message}`);
      return null;
    }
  },
};
