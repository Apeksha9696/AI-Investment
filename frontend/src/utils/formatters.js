// Pure formatting helpers — no React, no side effects, easy to unit test.

/**
 * Abbreviate large numbers: 1234567890 -> "$1.23B"
 */
export function formatCompactCurrency(value, currency = 'USD') {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const symbol = currency === 'USD' ? '$' : `${currency} `;
  const abs = Math.abs(value);

  if (abs >= 1e12) return `${symbol}${(value / 1e12).toFixed(2)}T`;
  if (abs >= 1e9) return `${symbol}${(value / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${symbol}${(value / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `${symbol}${(value / 1e3).toFixed(2)}K`;
  return `${symbol}${value.toFixed(2)}`;
}

/**
 * Standard currency formatting for prices: 181.2 -> "$181.20"
 */
export function formatPrice(value, currency = 'USD') {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `$${value.toFixed(2)}`;
  }
}

/**
 * 0.0481 -> "4.81%". Accepts either fractional (0.05) or already-percent (5) values
 * via the `isFraction` flag so callers don't need to pre-multiply.
 */
export function formatPercent(value, { isFraction = true, signed = false } = {}) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const pct = isFraction ? value * 100 : value;
  const sign = signed && pct > 0 ? '+' : '';
  return `${sign}${pct.toFixed(2)}%`;
}

/**
 * Abbreviate large plain numbers (no currency symbol): 92000000 -> "92.00M"
 */
export function formatCompactNumber(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const abs = Math.abs(value);
  if (abs >= 1e9) return `${(value / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${(value / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `${(value / 1e3).toFixed(2)}K`;
  return `${value}`;
}

/**
 * Formats a raw integer with locale-aware thousands separators.
 */
export function formatNumber(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return new Intl.NumberFormat('en-US').format(value);
}

/**
 * Unix seconds -> relative time string ("3h ago", "2d ago").
 */
export function formatRelativeTime(unixSeconds) {
  if (!unixSeconds) return '';
  const diffMs = Date.now() - unixSeconds * 1000;
  const diffMins = Math.round(diffMs / 60000);
  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.round(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.round(diffHours / 24);
  return `${diffDays}d ago`;
}

/**
 * ISO date string -> short display date ("Jan 2025").
 */
export function formatMonthYear(isoDate) {
  if (!isoDate) return '—';
  const date = new Date(isoDate);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

/**
 * Maps an investment score (0-100) to a semantic tone key used across
 * gauges, badges, and borders so color logic isn't duplicated per-component.
 */
export function toneForScore(score, bands) {
  const band = bands.find((b) => score >= b.min && score <= b.max);
  return band || bands[bands.length - 1];
}

export function classNames(...values) {
  return values.filter(Boolean).join(' ');
}
