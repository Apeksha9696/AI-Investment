import { BadRequestError } from '../utils/errors.js';

// Permissive ticker pattern: letters/numbers, optional dot-suffix (e.g. BRK.B, TATASTEEL.NS, 3M)
const TICKER_PATTERN = /^[A-Za-z0-9]{1,15}(\.[A-Za-z]{1,3})?$/;

export function isValidTicker(value) {
  return typeof value === 'string' && TICKER_PATTERN.test(value.trim());
}

/**
 * Validates :symbol route params. Use on any route shaped like
 * /resource/:symbol.
 */
export function validateSymbolParam(req, res, next) {
  const { symbol } = req.params;
  if (!symbol || !isValidTicker(symbol)) {
    return next(new BadRequestError(`"${symbol}" is not a valid stock ticker symbol.`));
  }
  next();
}

/**
 * Validates { symbol } in a JSON request body — used by POST /research/report.
 */
export function validateSymbolBody(req, res, next) {
  const { symbol } = req.body || {};
  if (!symbol || !isValidTicker(symbol)) {
    return next(new BadRequestError('Request body must include a valid "symbol" field.'));
  }
  next();
}

/**
 * Validates the chat endpoint body: { symbol, message, contextData? }.
 */
export function validateChatBody(req, res, next) {
  const { symbol, message } = req.body || {};
  if (!symbol || !isValidTicker(symbol)) {
    return next(new BadRequestError('Request body must include a valid "symbol" field.'));
  }
  if (!message || typeof message !== 'string' || !message.trim()) {
    return next(new BadRequestError('Request body must include a non-empty "message" field.'));
  }
  if (message.length > 2000) {
    return next(new BadRequestError('"message" must be 2000 characters or fewer.'));
  }
  next();
}
