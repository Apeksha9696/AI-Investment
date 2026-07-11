import axios from 'axios';
import logger from '../utils/logger.js';

const DEFAULT_TIMEOUT_MS = 10000;
const httpClient = axios.create({ timeout: DEFAULT_TIMEOUT_MS });

const isNonEmptyString = (value) => typeof value === 'string' && value.trim() !== '';

export const getEnvKey = (name) => {
  const value = process.env[name];
  return isNonEmptyString(value) ? value.trim() : '';
};

export const requestJson = async (url, options = {}) => {
  const {
    providerName = 'ExternalApi',
    timeout = DEFAULT_TIMEOUT_MS,
    headers = {},
    params = {},
    validateStatus,
    logError = true,
  } = options;

  try {
    const response = await httpClient.get(url, {
      headers,
      params,
      timeout,
      validateStatus: validateStatus || ((status) => status >= 200 && status < 300),
    });

    if (response.status < 200 || response.status >= 300) {
      throw new Error(`HTTP ${response.status}`);
    }

    return response.data;
  } catch (error) {
    if (logError) {
      logger.warn(`[${providerName}] request failed: ${error.message}`);
    }
    return null;
  }
};

export const runProviderPool = async (providers, validator) => {
  const results = await Promise.all(
    providers.map(async (provider, index) => {
      try {
        return await provider();
      } catch (error) {
        logger.warn(`[provider-${index + 1}] ${error.message}`);
        return null;
      }
    })
  );

  return results.find((value) => validator(value)) || null;
};
