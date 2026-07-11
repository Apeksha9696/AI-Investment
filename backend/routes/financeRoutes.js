import express from 'express';
import { financeService } from '../services/financeService.js';
import { validateSymbolParam } from '../validators/requestValidators.js';
import { BadRequestError } from '../utils/errors.js';
import logger from '../utils/logger.js';

const router = express.Router();

// GET /api/finance/search?q=query
router.get('/search', async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q || !q.trim()) {
      throw new BadRequestError('Search query "q" is required');
    }
    const results = await financeService.searchCompanies(q.trim());
    res.json(results);
  } catch (error) {
    logger.error('Error in /search route', error);
    next(error);
  }
});

// GET /api/finance/quote/:symbol
router.get('/quote/:symbol', validateSymbolParam, async (req, res, next) => {
  try {
    const { symbol } = req.params;
    const quote = await financeService.getQuote(symbol.toUpperCase());
    res.json(quote);
  } catch (error) {
    logger.error(`Error in /quote/${req.params.symbol} route`, error);
    next(error);
  }
});

// GET /api/finance/history/:symbol?range=1M
router.get('/history/:symbol', validateSymbolParam, async (req, res, next) => {
  try {
    const { symbol } = req.params;
    const { range } = req.query; // '1W', '1M', '6M', '1Y', '5Y'
    const history = await financeService.getHistoricalData(symbol.toUpperCase(), range);
    res.json(history);
  } catch (error) {
    logger.error(`Error in /history/${req.params.symbol} route`, error);
    next(error);
  }
});

// GET /api/finance/details/:symbol
router.get('/details/:symbol', validateSymbolParam, async (req, res, next) => {
  try {
    const { symbol } = req.params;
    const details = await financeService.getCompanyDetails(symbol.toUpperCase());
    res.json(details);
  } catch (error) {
    logger.error(`Error in /details/${req.params.symbol} route`, error);
    next(error);
  }
});

// GET /api/finance/financials/:symbol
router.get('/financials/:symbol', validateSymbolParam, async (req, res, next) => {
  try {
    const { symbol } = req.params;
    const financials = await financeService.getFinancials(symbol.toUpperCase());
    res.json(financials);
  } catch (error) {
    logger.error(`Error in /financials/${req.params.symbol} route`, error);
    next(error);
  }
});

// GET /api/finance/news/:symbol
router.get('/news/:symbol', validateSymbolParam, async (req, res, next) => {
  try {
    const { symbol } = req.params;
    const news = await financeService.getNews(symbol.toUpperCase());
    res.json(news);
  } catch (error) {
    logger.error(`Error in /news/${req.params.symbol} route`, error);
    next(error);
  }
});

export default router;
