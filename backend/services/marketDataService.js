import YahooFinanceClass from 'yahoo-finance2';
import logger from '../utils/logger.js';
import { getEnvKey, requestJson, runProviderPool } from './externalApiService.js';

const yahooFinance = typeof YahooFinanceClass === 'function'
  ? new YahooFinanceClass()
  : YahooFinanceClass;

const symbolToSlug = (symbol) => symbol.toUpperCase().trim();

const normalizeQuote = ({ symbol, companyName, price, change, changePercent, marketCap, peRatio, eps, fiftyTwoWeekHigh, fiftyTwoWeekLow, volume, averageVolume, currency, exchange }) => ({
  symbol,
  companyName,
  price,
  change,
  changePercent,
  marketCap,
  peRatio,
  eps,
  fiftyTwoWeekHigh,
  fiftyTwoWeekLow,
  volume,
  averageVolume,
  currency,
  exchange,
});

const buildUrl = (base, params) => {
  const url = new URL(base);
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  });
  return url.toString();
};

const parseNumeric = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const number = Number(String(value).replace(/,/g, ''));
  return Number.isFinite(number) ? number : null;
};

const parseDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString().split('T')[0];
};

const isQuoteValid = (quote) => Boolean(quote && typeof quote.symbol === 'string' && typeof quote.price === 'number');
const isProfileValid = (profile) => Boolean(profile && typeof profile.description === 'string' && typeof profile.sector === 'string');
const isFinancialsValid = (financials) => Boolean(financials && Array.isArray(financials.incomeStatement) && Array.isArray(financials.balanceSheet) && Array.isArray(financials.cashFlow));
const isHistoricalValid = (history) => Array.isArray(history) && history.length > 0 && typeof history[0].date === 'string';
const isSearchValid = (list) => Array.isArray(list) && list.length > 0;

const alphaVantageQuote = async (symbol) => {
  const apiKey = getEnvKey('ALPHA_VANTAGE_API_KEY');
  if (!apiKey) return null;
  const url = buildUrl('https://www.alphavantage.co/query', {
    function: 'GLOBAL_QUOTE',
    symbol,
    apikey: apiKey,
  });
  const data = await requestJson(url, { providerName: 'AlphaVantage/Quote' });
  if (!data?.['Global Quote']) return null;
  const quote = data['Global Quote'];
  return normalizeQuote({
    symbol: quote['01. symbol'] || symbol,
    companyName: symbol,
    price: parseNumeric(quote['05. price']),
    change: parseNumeric(quote['09. change']),
    changePercent: parseNumeric(quote['10. change percent']?.replace('%', '')),
    marketCap: null,
    peRatio: null,
    eps: null,
    fiftyTwoWeekHigh: null,
    fiftyTwoWeekLow: null,
    volume: parseNumeric(quote['06. volume']),
    averageVolume: null,
    currency: 'USD',
    exchange: null,
  });
};

const finnHubQuote = async (symbol) => {
  const apiKey = getEnvKey('FINNHUB_API_KEY');
  if (!apiKey) return null;
  const url = buildUrl('https://finnhub.io/api/v1/quote', {
    symbol,
    token: apiKey,
  });
  const data = await requestJson(url, { providerName: 'Finnhub/Quote' });
  if (!data || typeof data.c !== 'number') return null;
  return normalizeQuote({
    symbol,
    companyName: symbol,
    price: data.c,
    change: data.d,
    changePercent: data.dp,
    marketCap: null,
    peRatio: null,
    eps: null,
    fiftyTwoWeekHigh: data.h || null,
    fiftyTwoWeekLow: data.l || null,
    volume: data.v || null,
    averageVolume: null,
    currency: 'USD',
    exchange: null,
  });
};

const fmpQuote = async (symbol) => {
  const apiKey = getEnvKey('FMP_API_KEY');
  if (!apiKey) return null;
  const url = buildUrl(`https://financialmodelingprep.com/api/v3/quote/${symbol}`, {
    apikey: apiKey,
  });
  const data = await requestJson(url, { providerName: 'FMP/Quote' });
  if (!Array.isArray(data) || data.length === 0) return null;
  const quote = data[0];
  return normalizeQuote({
    symbol: quote.symbol,
    companyName: quote.name || quote.symbol,
    price: parseNumeric(quote.price),
    change: parseNumeric(quote.change),
    changePercent: parseNumeric(quote.changesPercentage),
    marketCap: parseNumeric(quote.marketCap),
    peRatio: parseNumeric(quote.pe),
    eps: parseNumeric(quote.eps),
    fiftyTwoWeekHigh: parseNumeric(quote.yearHigh),
    fiftyTwoWeekLow: parseNumeric(quote.yearLow),
    volume: parseNumeric(quote.volume),
    averageVolume: parseNumeric(quote.avgVolume),
    currency: quote.currency || 'USD',
    exchange: quote.exchange || null,
  });
};

const twelveDataQuote = async (symbol) => {
  const apiKey = getEnvKey('TWELVE_DATA_API_KEY');
  if (!apiKey) return null;
  const url = buildUrl('https://api.twelvedata.com/quote', {
    symbol,
    apikey: apiKey,
  });
  const data = await requestJson(url, { providerName: 'TwelveData/Quote' });
  if (!data || parseNumeric(data.price) === null) return null;
  return normalizeQuote({
    symbol,
    companyName: symbol,
    price: parseNumeric(data.price),
    change: parseNumeric(data.change),
    changePercent: parseNumeric(data.percent_change),
    marketCap: null,
    peRatio: parseNumeric(data.pe) || null,
    eps: parseNumeric(data.eps) || null,
    fiftyTwoWeekHigh: parseNumeric(data['52_week_high']) || null,
    fiftyTwoWeekLow: parseNumeric(data['52_week_low']) || null,
    volume: parseNumeric(data.volume) || null,
    averageVolume: null,
    currency: data.currency || 'USD',
    exchange: null,
  });
};

const polygonQuote = async (symbol) => {
  const apiKey = getEnvKey('POLYGON_API_KEY');
  if (!apiKey) return null;
  const url = buildUrl(`https://api.polygon.io/v1/last_quote/stocks/${symbol}`, {
    apiKey,
  });
  const data = await requestJson(url, { providerName: 'Polygon/Quote' });
  if (!data || parseNumeric(data.last?.price) === null) return null;
  return normalizeQuote({
    symbol,
    companyName: symbol,
    price: parseNumeric(data.last.price),
    change: parseNumeric(data.last.price) - parseNumeric(data.prev?.price) || null,
    changePercent: null,
    marketCap: null,
    peRatio: null,
    eps: null,
    fiftyTwoWeekHigh: null,
    fiftyTwoWeekLow: null,
    volume: parseNumeric(data.last.size),
    averageVolume: null,
    currency: 'USD',
    exchange: null,
  });
};

const yahooQuote = async (symbol) => {
  try {
    const quote = await yahooFinance.quote(symbol);
    if (!quote) return null;
    return normalizeQuote({
      symbol: quote.symbol,
      companyName: quote.longName || quote.shortName || symbol,
      price: quote.regularMarketPrice,
      change: quote.regularMarketChange,
      changePercent: quote.regularMarketChangePercent,
      marketCap: quote.marketCap,
      peRatio: quote.trailingPE || quote.forwardPE || null,
      eps: quote.epsTrailingTwelveMonths || null,
      fiftyTwoWeekHigh: quote.fiftyTwoWeekHigh,
      fiftyTwoWeekLow: quote.fiftyTwoWeekLow,
      volume: quote.regularMarketVolume,
      averageVolume: quote.averageDailyVolume10Day || quote.regularMarketVolume,
      currency: quote.currency || 'USD',
      exchange: quote.fullExchangeName || quote.exchange,
    });
  } catch (error) {
    logger.warn(`[Yahoo Finance] quote failed for ${symbol}: ${error.message}`);
    return null;
  }
};

const alphaVantageOverview = async (symbol) => {
  const apiKey = getEnvKey('ALPHA_VANTAGE_API_KEY');
  if (!apiKey) return null;
  const url = buildUrl('https://www.alphavantage.co/query', {
    function: 'OVERVIEW',
    symbol,
    apikey: apiKey,
  });
  const data = await requestJson(url, { providerName: 'AlphaVantage/Overview' });
  if (!data || !data.Symbol) return null;
  return {
    sector: data.Sector || null,
    industry: data.Industry || null,
    website: data.Website || null,
    description: data.Description || null,
    employees: parseNumeric(data.FullTimeEmployees) || null,
    city: null,
    country: null,
    beta: parseNumeric(data.Beta) || null,
    profitMargin: parseNumeric(data.ProfitMargin) || null,
    operatingMargin: parseNumeric(data.OperatingMarginTTM) || null,
    returnOnAssets: parseNumeric(data.ReturnOnAssetsTTM) || null,
    returnOnEquity: parseNumeric(data.ReturnOnEquityTTM) || null,
    revenueGrowth: parseNumeric(data.RevenueGrowthTTM) || null,
    debtToEquity: parseNumeric(data.DebtToEquity) || null,
    freeCashflow: parseNumeric(data.FreeCashFlowTTM) || null,
    totalCash: null,
    totalDebt: null,
  };
};

const finnHubProfile = async (symbol) => {
  const apiKey = getEnvKey('FINNHUB_API_KEY');
  if (!apiKey) return null;
  const url = buildUrl('https://finnhub.io/api/v1/stock/profile2', {
    symbol,
    token: apiKey,
  });
  const data = await requestJson(url, { providerName: 'Finnhub/Profile' });
  if (!data || !data.name) return null;
  return {
    sector: data.finnhubIndustry || data.currency || null,
    industry: data.finnhubIndustry || null,
    website: data.weburl || null,
    description: data.description || null,
    employees: parseNumeric(data.employeeTotal) || null,
    city: data.city || null,
    country: data.country || null,
    beta: null,
    profitMargin: null,
    operatingMargin: null,
    returnOnAssets: null,
    returnOnEquity: null,
    revenueGrowth: null,
    debtToEquity: null,
    freeCashflow: null,
    totalCash: null,
    totalDebt: null,
  };
};

const fmpProfile = async (symbol) => {
  const apiKey = getEnvKey('FMP_API_KEY');
  if (!apiKey) return null;
  const url = buildUrl(`https://financialmodelingprep.com/api/v3/profile/${symbol}`, {
    apikey: apiKey,
  });
  const data = await requestJson(url, { providerName: 'FMP/Profile' });
  if (!Array.isArray(data) || data.length === 0) return null;
  const profile = data[0];
  return {
    sector: profile.sector || null,
    industry: profile.industry || null,
    website: profile.website || null,
    description: profile.description || null,
    employees: parseNumeric(profile.fullTimeEmployees) || null,
    city: profile.city || null,
    country: profile.country || null,
    beta: parseNumeric(profile.beta) || null,
    profitMargin: parseNumeric(profile.profitMargin) || null,
    operatingMargin: parseNumeric(profile.operatingMargin) || null,
    returnOnAssets: parseNumeric(profile.returnOnAssets) || null,
    returnOnEquity: parseNumeric(profile.returnOnEquity) || null,
    revenueGrowth: parseNumeric(profile.revenueGrowth) || null,
    debtToEquity: parseNumeric(profile.debtToEquity) || null,
    freeCashflow: parseNumeric(profile.freeCashFlow) || null,
    totalCash: parseNumeric(profile.cash) || null,
    totalDebt: parseNumeric(profile.totalDebt) || null,
  };
};

const polygonTicker = async (symbol) => {
  const apiKey = getEnvKey('POLYGON_API_KEY');
  if (!apiKey) return null;
  const url = buildUrl('https://api.polygon.io/v3/reference/tickers', {
    ticker: symbol,
    active: true,
    apiKey,
  });
  const data = await requestJson(url, { providerName: 'Polygon/Ticker' });
  if (!data?.results?.length) return null;
  const item = data.results[0];
  return {
    sector: item.market_sector || null,
    industry: item.description || null,
    website: item.homepage_url || null,
    description: item.description || null,
    employees: null,
    city: item.address?.city || null,
    country: item.address?.country || null,
    beta: null,
    profitMargin: null,
    operatingMargin: null,
    returnOnAssets: null,
    returnOnEquity: null,
    revenueGrowth: null,
    debtToEquity: null,
    freeCashflow: null,
    totalCash: null,
    totalDebt: null,
  };
};

const fetchFmpFinancialStatements = async (symbol) => {
  const apiKey = getEnvKey('FMP_API_KEY');
  if (!apiKey) return null;
  const fetchStatement = async (endpoint) => {
    const url = buildUrl(`https://financialmodelingprep.com/api/v3/${endpoint}/${symbol}`, {
      limit: 4,
      apikey: apiKey,
    });
    const data = await requestJson(url, { providerName: `FMP/${endpoint}` });
    return Array.isArray(data) ? data : null;
  };

  const [incomeData, balanceData, cashData] = await Promise.all([
    fetchStatement('income-statement'),
    fetchStatement('balance-sheet-statement'),
    fetchStatement('cash-flow-statement'),
  ]);

  if (!incomeData || !balanceData || !cashData) return null;

  const normalizeRows = (rows, mapping) => rows.map((row) => ({
    date: parseDate(row.date),
    ...Object.fromEntries(Object.entries(mapping).map(([target, field]) => [target, parseNumeric(row[field])])),
  }));

  return {
    incomeStatement: normalizeRows(incomeData, {
      totalRevenue: 'revenue',
      grossProfit: 'grossProfit',
      operatingIncome: 'operatingIncome',
      netIncome: 'netIncome',
      ebit: 'ebit',
    }),
    balanceSheet: normalizeRows(balanceData, {
      totalAssets: 'totalAssets',
      totalLiabilities: 'totalLiabilities',
      totalStockholderEquity: 'totalStockholdersEquity',
      cash: 'cashAndCashEquivalents',
      longTermDebt: 'longTermDebt',
    }),
    cashFlow: normalizeRows(cashData, {
      operatingCashflow: 'operatingCashFlow',
      investingCashflow: 'investingCashFlow',
      financingCashflow: 'financingCashFlow',
      capitalExpenditures: 'capitalExpenditure',
      freeCashFlow: 'freeCashFlow',
    }),
  };
};

const finnHubFinancials = async (symbol) => {
  const apiKey = getEnvKey('FINNHUB_API_KEY');
  if (!apiKey) return null;
  const url = buildUrl('https://finnhub.io/api/v1/stock/metric', {
    symbol,
    metric: 'all',
    token: apiKey,
  });
  const data = await requestJson(url, { providerName: 'Finnhub/Financials' });
  if (!data?.metric) return null;
  return {
    incomeStatement: [{
      date: parseDate(data.metric['52WeekHighDate'] || Date.now()),
      totalRevenue: parseNumeric(data.metric['revenueGrowthAnnual']),
      grossProfit: parseNumeric(data.metric['grossMarginAnnual']),
      operatingIncome: parseNumeric(data.metric['operatingMarginAnnual']),
      netIncome: parseNumeric(data.metric['netIncomeAnnual']),
      ebit: parseNumeric(data.metric['ebitdaAnnual']),
    }],
    balanceSheet: [{
      date: parseDate(Date.now()),
      totalAssets: parseNumeric(data.metric['totalAssetsAnnual']),
      totalLiabilities: parseNumeric(data.metric['totalLiabilitiesNetAnnual']),
      totalStockholderEquity: parseNumeric(data.metric['totalStockholderEquityAnnual']),
      cash: parseNumeric(data.metric['cashAndCashEquivalentsAtCarryingValueAnnual']),
      longTermDebt: parseNumeric(data.metric['longTermDebtTotalAnnual']),
    }],
    cashFlow: [{
      date: parseDate(Date.now()),
      operatingCashflow: parseNumeric(data.metric['operatingCashflowAnnual']),
      investingCashflow: parseNumeric(data.metric['investingCashflowAnnual']),
      financingCashflow: parseNumeric(data.metric['financingCashflowAnnual']),
      capitalExpenditures: parseNumeric(data.metric['capitalExpendituresAnnual']),
      freeCashFlow: parseNumeric(data.metric['freeCashFlowAnnual']),
    }],
  };
};

const polygonFinancials = async (symbol) => {
  const apiKey = getEnvKey('POLYGON_API_KEY');
  if (!apiKey) return null;
  const profile = await polygonTicker(symbol);
  if (!profile) return null;
  return {
    incomeStatement: [{
      date: parseDate(Date.now()),
      totalRevenue: null,
      grossProfit: null,
      operatingIncome: null,
      netIncome: null,
      ebit: null,
    }],
    balanceSheet: [{
      date: parseDate(Date.now()),
      totalAssets: null,
      totalLiabilities: null,
      totalStockholderEquity: null,
      cash: profile.totalCash || null,
      longTermDebt: null,
    }],
    cashFlow: [{
      date: parseDate(Date.now()),
      operatingCashflow: null,
      investingCashflow: null,
      financingCashflow: null,
      capitalExpenditures: null,
      freeCashFlow: null,
    }],
  };
};

const alphaVantageHistorical = async (symbol, interval, rangeDays) => {
  const apiKey = getEnvKey('ALPHA_VANTAGE_API_KEY');
  if (!apiKey) return null;
  const url = buildUrl('https://www.alphavantage.co/query', {
    function: 'TIME_SERIES_DAILY_ADJUSTED',
    symbol,
    outputsize: 'compact',
    apikey: apiKey,
  });
  const data = await requestJson(url, { providerName: 'AlphaVantage/Historical' });
  const series = data?.['Time Series (Daily)'];
  if (!series) return null;
  return Object.entries(series)
    .map(([date, values]) => ({
      date,
      open: parseNumeric(values['1. open']),
      high: parseNumeric(values['2. high']),
      low: parseNumeric(values['3. low']),
      close: parseNumeric(values['4. close']),
      volume: parseNumeric(values['6. volume']),
    }))
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(-rangeDays);
};

const twelveDataHistorical = async (symbol, interval, range) => {
  const apiKey = getEnvKey('TWELVE_DATA_API_KEY');
  if (!apiKey) return null;
  const url = buildUrl('https://api.twelvedata.com/time_series', {
    symbol,
    interval,
    outputsize: 500,
    format: 'JSON',
    apikey: apiKey,
  });
  const data = await requestJson(url, { providerName: 'TwelveData/Historical' });
  if (!Array.isArray(data?.values)) return null;
  return data.values
    .map((row) => ({
      date: parseDate(row.datetime),
      open: parseNumeric(row.open),
      high: parseNumeric(row.high),
      low: parseNumeric(row.low),
      close: parseNumeric(row.close),
      volume: parseNumeric(row.volume),
    }))
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(-range);
};

const polygonHistorical = async (symbol, rangeDays) => {
  const apiKey = getEnvKey('POLYGON_API_KEY');
  if (!apiKey) return null;
  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - Math.max(rangeDays, 30));
  const url = buildUrl(`https://api.polygon.io/v2/aggs/ticker/${symbol}/range/1/day/${from.toISOString().split('T')[0]}/${to.toISOString().split('T')[0]}`, {
    adjusted: true,
    sort: 'asc',
    limit: 500,
    apiKey,
  });
  const data = await requestJson(url, { providerName: 'Polygon/Historical' });
  if (!Array.isArray(data?.results)) return null;
  return data.results.map((item) => ({
    date: parseDate(item.t),
    open: parseNumeric(item.o),
    high: parseNumeric(item.h),
    low: parseNumeric(item.l),
    close: parseNumeric(item.c),
    volume: parseNumeric(item.v),
  }));
};

const fmpSearch = async (query) => {
  const apiKey = getEnvKey('FMP_API_KEY');
  if (!apiKey) return null;
  const url = buildUrl('https://financialmodelingprep.com/api/v3/search', {
    query,
    limit: 10,
    exchange: 'NASDAQ',
    apikey: apiKey,
  });
  const data = await requestJson(url, { providerName: 'FMP/Search' });
  if (!Array.isArray(data)) return null;
  return data.map((item) => ({
    symbol: item.symbol,
    name: item.name || item.symbol,
    exchDisp: item.exchangeShortName || item.exchange || 'N/A',
    typeDisp: item.type || 'Equity',
  }));
};

const twelveDataSearch = async (query) => {
  const apiKey = getEnvKey('TWELVE_DATA_API_KEY');
  if (!apiKey) return null;
  const url = buildUrl('https://api.twelvedata.com/symbol_search', {
    symbol: query,
    apikey: apiKey,
  });
  const data = await requestJson(url, { providerName: 'TwelveData/Search' });
  if (!Array.isArray(data?.data)) return null;
  return data.data.map((item) => ({
    symbol: item.symbol,
    name: item.instrument_name || item.symbol,
    exchDisp: item.exchange || 'N/A',
    typeDisp: item.instrument_type || 'Equity',
  }));
};

const polygonSearch = async (query) => {
  const apiKey = getEnvKey('POLYGON_API_KEY');
  if (!apiKey) return null;
  const url = buildUrl('https://api.polygon.io/v3/reference/tickers', {
    search: query,
    active: true,
    limit: 10,
    apiKey,
  });
  const data = await requestJson(url, { providerName: 'Polygon/Search' });
  if (!Array.isArray(data?.results)) return null;
  return data.results.map((item) => ({
    symbol: item.ticker,
    name: item.name || item.ticker,
    exchDisp: item.market || 'N/A',
    typeDisp: item.locale || 'Equity',
  }));
};

const finnHubSearch = async (query) => {
  const apiKey = getEnvKey('FINNHUB_API_KEY');
  if (!apiKey) return null;
  const url = buildUrl('https://finnhub.io/api/v1/search', {
    q: query,
    token: apiKey,
  });
  const data = await requestJson(url, { providerName: 'Finnhub/Search' });
  if (!Array.isArray(data?.result)) return null;
  return data.result.map((item) => ({
    symbol: item.symbol,
    name: item.description || item.symbol,
    exchDisp: item.exchange || 'N/A',
    typeDisp: 'Equity',
  }));
};

const searchDefaults = (query) => {
  const symbol = query.toUpperCase();
  return [
    { symbol: 'AAPL', name: 'Apple Inc.', exchDisp: 'NASDAQ', typeDisp: 'Equity' },
    { symbol: 'TSLA', name: 'Tesla, Inc.', exchDisp: 'NASDAQ', typeDisp: 'Equity' },
    { symbol: 'NVDA', name: 'NVIDIA Corporation', exchDisp: 'NASDAQ', typeDisp: 'Equity' },
    { symbol: 'MSFT', name: 'Microsoft Corporation', exchDisp: 'NASDAQ', typeDisp: 'Equity' },
  ].filter((item) => item.symbol.includes(symbol) || item.name.toLowerCase().includes(query.toLowerCase()));
};

const rangeToInterval = (range) => {
  switch (range) {
    case '1W': return { interval: '15min', days: 7 };
    case '1M': return { interval: '1day', days: 30 };
    case '6M': return { interval: '1day', days: 180 };
    case '1Y': return { interval: '1day', days: 365 };
    case '5Y': return { interval: '1week', days: 1825 };
    default: return { interval: '1day', days: 30 };
  }
};

const mergeProfile = (...profiles) => {
  const merged = {};
  for (const profile of profiles) {
    if (!profile) continue;
    Object.entries(profile).forEach(([key, value]) => {
      if (merged[key] === undefined || merged[key] === null) {
        merged[key] = value;
      }
    });
  }
  return merged;
};

export const marketDataService = {
  async searchCompanies(query) {
    const trimmed = query?.trim();
    if (!trimmed) return [];

    const results = await Promise.all([
      fmpSearch(trimmed),
      twelveDataSearch(trimmed),
      polygonSearch(trimmed),
      finnHubSearch(trimmed),
    ]);

    const firstMatch = results.find((value) => isSearchValid(value));
    if (firstMatch) return firstMatch;

    const fallback = searchDefaults(trimmed);
    if (fallback.length > 0) return fallback;

    try {
      const yahooResult = await yahooFinance.search(trimmed, { newsCount: 0 });
      return (yahooResult?.quotes || []).map((quote) => ({
        symbol: quote.symbol,
        name: quote.shortname || quote.longname || quote.symbol,
        exchDisp: quote.exchDisp || quote.exchange || 'N/A',
        typeDisp: quote.typeDisp || quote.quoteType || 'Equity',
      }));
    } catch (error) {
      logger.warn(`Yahoo Search fallback failed: ${error.message}`);
      return [];
    }
  },

  async getQuote(symbol) {
    const sym = symbolToSlug(symbol);

    // Fetch all providers in parallel and merge results so every field gets populated
    const [avQuote, fhQuote, fmpQ, tdQuote, polyQuote, yahooQ] = await Promise.all([
      alphaVantageQuote(sym),
      finnHubQuote(sym),
      fmpQuote(sym),
      twelveDataQuote(sym),
      polygonQuote(sym),
      yahooQuote(sym),
    ]);

    // Priority order: FMP and Yahoo have the most complete data (marketCap, PE, EPS)
    const sources = [fmpQ, yahooQ, tdQuote, avQuote, fhQuote, polyQuote].filter(Boolean);
    if (sources.length === 0) return null;

    // Merge: for each field, use the first non-null value across all sources
    const merged = {};
    const fields = ['symbol', 'companyName', 'price', 'change', 'changePercent', 'marketCap', 'peRatio', 'eps', 'fiftyTwoWeekHigh', 'fiftyTwoWeekLow', 'volume', 'averageVolume', 'currency', 'exchange'];
    for (const field of fields) {
      for (const src of sources) {
        if (src[field] !== null && src[field] !== undefined) {
          merged[field] = src[field];
          break;
        }
      }
    }

    return isQuoteValid(merged) ? merged : null;
  },

  async getCompanyDetails(symbol) {
    const sym = symbolToSlug(symbol);
    const profiles = (await Promise.all([
      fmpProfile(sym),
      finnHubProfile(sym),
      alphaVantageOverview(sym),
      polygonTicker(sym),
    ])).filter(Boolean);

    let profile = mergeProfile(...profiles);
    if (!isProfileValid(profile) && profiles.length === 0) {
      try {
        const yahooDetails = await yahooFinance.quoteSummary(sym, { modules: ['summaryProfile', 'defaultKeyStatistics', 'financialData'] });
        const summary = yahooDetails?.summaryProfile || {};
        const stats = yahooDetails?.defaultKeyStatistics || {};
        const financial = yahooDetails?.financialData || {};
        profile = {
          sector: summary.sector || null,
          industry: summary.industry || null,
          website: summary.website || null,
          description: summary.longBusinessSummary || null,
          employees: summary.fullTimeEmployees || null,
          city: summary.city || null,
          country: summary.country || null,
          beta: stats.beta || null,
          profitMargin: financial.profitMargins || null,
          operatingMargin: financial.operatingMargins || null,
          returnOnAssets: financial.returnOnAssets || null,
          returnOnEquity: financial.returnOnEquity || null,
          revenueGrowth: financial.revenueGrowth || null,
          debtToEquity: financial.debtToEquity || null,
          freeCashflow: financial.freeCashflow || null,
          totalCash: financial.totalCash || null,
          totalDebt: financial.totalDebt || null,
        };
      } catch (error) {
        logger.warn(`Yahoo details fallback failed for ${sym}: ${error.message}`);
      }
    }

    // Previously this always returned an object filled with 'N/A' /
    // 'No summary available.' placeholders, which are strings — so
    // financeService's isValidProfile check ("description is a string")
    // accepted this as valid data and its much richer MOCK_PROFILES
    // fallback never ran. Return null when we truly have nothing, so
    // financeService can use its own fallback instead.
    if (!isProfileValid(profile)) return null;

    const quote = await this.getQuote(sym);
    return {
      sector: profile.sector || 'N/A',
      industry: profile.industry || 'N/A',
      website: profile.website || 'N/A',
      description: profile.description || 'No summary available.',
      employees: profile.employees || null,
      city: profile.city || '',
      country: profile.country || '',
      beta: profile.beta || null,
      profitMargin: profile.profitMargin || null,
      operatingMargin: profile.operatingMargin || null,
      returnOnAssets: profile.returnOnAssets || null,
      returnOnEquity: profile.returnOnEquity || null,
      revenueGrowth: profile.revenueGrowth || null,
      debtToEquity: profile.debtToEquity || null,
      freeCashflow: profile.freeCashflow || null,
      totalCash: profile.totalCash || null,
      totalDebt: profile.totalDebt || null,
      companyName: quote?.companyName || sym,
    };
  },

  async getFinancials(symbol) {
    const sym = symbolToSlug(symbol);
    const financials = await runProviderPool(
      [() => fetchFmpFinancialStatements(sym), () => finnHubFinancials(sym), () => polygonFinancials(sym)],
      isFinancialsValid,
    );

    if (financials) return financials;

    logger.warn(`All live financial providers failed for ${sym}. Generating fallback financial data.`);
    const hashCode = sym.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const baseRevenue = (hashCode * 10000000) + 5000000000;
    const years = ['2025-12-31', '2024-12-31', '2023-12-31'];

    const normalizeRows = (mapping) => years.map((date, idx) => {
      const multiplier = 1 - idx * 0.08;
      return {
        date,
        ...Object.fromEntries(Object.entries(mapping).map(([key, value]) => [key, Math.round(baseRevenue * value * multiplier)])),
      };
    });

    return {
      incomeStatement: normalizeRows({ totalRevenue: 1, grossProfit: 0.42, operatingIncome: 0.18, netIncome: 0.12, ebit: 0.20 }),
      balanceSheet: normalizeRows({ totalAssets: 1.5, totalLiabilities: 0.8, totalStockholderEquity: 0.7, cash: 0.25, longTermDebt: 0.3 }),
      cashFlow: normalizeRows({ operatingCashflow: 0.15, investingCashflow: -0.05, financingCashflow: -0.08, capitalExpenditures: -0.05, freeCashFlow: 0.10 }),
    };
  },

  async getHistoricalData(symbol, range = '1M') {
    const sym = symbolToSlug(symbol);
    const { interval, days } = rangeToInterval(range);
    const history = await runProviderPool(
      [() => twelveDataHistorical(sym, interval, days), () => alphaVantageHistorical(sym, interval, days), () => polygonHistorical(sym, days)],
      isHistoricalValid,
    );

    if (history) return history.slice(-days);

    logger.warn(`All live historical providers failed for ${sym}. Falling back to mock historical chart data.`);
    const now = new Date();
    const points = [];
    let basePrice = 100 + (sym.charCodeAt(0) % 150);
    for (let i = days; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(now.getDate() - i);
      const change = basePrice * 0.02 * (Math.random() - 0.4);
      const open = basePrice;
      basePrice = Math.max(1, basePrice + change);
      points.push({
        date: date.toISOString().split('T')[0],
        open: parseFloat(open.toFixed(2)),
        high: parseFloat((Math.max(open, basePrice) + basePrice * 0.01).toFixed(2)),
        low: parseFloat((Math.min(open, basePrice) - basePrice * 0.01).toFixed(2)),
        close: parseFloat(basePrice.toFixed(2)),
        volume: Math.floor(Math.random() * 5000000) + 200000,
      });
    }
    return points;
  },

  async getNews(symbol) {
    const sym = symbolToSlug(symbol);
    const apiKey = getEnvKey('POLYGON_API_KEY');
    if (!apiKey) return null;

    try {
      const data = await requestJson(`https://api.polygon.io/v2/reference/news?tickers=${sym}&apiKey=${apiKey}`, { providerName: 'Polygon/News' });
      if (Array.isArray(data?.results) && data.results.length) {
        return data.results.slice(0, 5).map((item, idx) => ({
          uuid: `polygon-news-${sym}-${idx}`,
          title: item.title,
          publisher: item.publisher || item.source || 'Unknown Publisher',
          link: item.article_url || item.url || item.id,
          providerPublishTime: item.publish_date ? Math.floor(new Date(item.publish_date).getTime() / 1000) : Math.floor(Date.now() / 1000),
          type: 'STORY',
          description: item.description || null,
        }));
      }
    } catch (error) {
      logger.warn(`[Polygon/News] failed for ${sym}: ${error.message}`);
    }

    return null;
  },
};
