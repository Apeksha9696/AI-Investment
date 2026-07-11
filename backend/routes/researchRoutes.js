import express from 'express';
import rateLimit from 'express-rate-limit';
import { researchService } from '../services/researchService.js';
import { validateSymbolBody, validateChatBody } from '../validators/requestValidators.js';
import logger from '../utils/logger.js';

const router = express.Router();

// The research pipeline invokes Gemini multiple times per request and is
// far more expensive than the finance routes, so it gets its own tighter
// limiter on top of the global one applied in server.js.
const researchLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many research requests. Please wait before generating another report.' },
});

router.use(researchLimiter);

// POST /api/research/report — body: { symbol }
// Runs the full LangGraph pipeline (profile -> financials -> news ->
// sentiment -> risks -> opportunities -> score -> recommendation -> summary)
// and returns the fully structured report.
router.post('/report', validateSymbolBody, async (req, res, next) => {
  const { symbol } = req.body;
  try {
    logger.info(`[researchRoutes] Generating report for ${symbol}`);
    const report = await researchService.generateReport(symbol);
    res.json(report);
  } catch (error) {
    logger.error(`[researchRoutes] Failed to generate report for ${symbol}`, error);
    next(error);
  }
});

// POST /api/research/chat — body: { symbol, message, contextData? }
// Lets the client ask a follow-up question about a stock, optionally
// passing the previously generated report back in as context so the
// model doesn't have to re-derive it.
router.post('/chat', validateChatBody, async (req, res, next) => {
  const { symbol, message, contextData } = req.body;
  try {
    const result = await researchService.chatAboutStock(symbol, message, contextData);
    res.json(result);
  } catch (error) {
    logger.error(`[researchRoutes] Chat request failed for ${symbol}`, error);
    next(error);
  }
});

export default router;
