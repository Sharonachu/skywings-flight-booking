/**
 * SkyWings Centralized Formatting Utilities
 * Provides standardized, localized formatting across all presentation components.
 */

const CURRENCY_RATES = {
  USD: { rate: 1, symbol: '$', locale: 'en-US' },
  INR: { rate: 84.5, symbol: '₹', locale: 'en-IN' },
  EUR: { rate: 0.92, symbol: '€', locale: 'de-DE' },
  GBP: { rate: 0.79, symbol: '£', locale: 'en-GB' }
};

/**
 * Format a price value in USD base into target currency
 */
export function formatCurrency(amountInUSD, currency = 'INR') {
  const curr = CURRENCY_RATES[currency] || CURRENCY_RATES.INR;
  const converted = Math.round((Number(amountInUSD) || 0) * curr.rate);
  return `${curr.symbol}${converted.toLocaleString(curr.locale)}`;
}

/**
 * Convert minutes into human-readable duration (e.g. 2h 45m)
 */
export function formatDuration(minutes) {
  if (!minutes || isNaN(minutes)) return '0m';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

/**
 * Format an ISO date string (YYYY-MM-DD) into readable format
 */
export function formatDate(dateString, options = { weekday: 'short', month: 'short', day: 'numeric' }) {
  if (!dateString) return '';
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return dateString;
  return d.toLocaleDateString('en-US', options);
}

/**
 * Mask sensitive string data (passports, credit cards)
 */
export function maskSensitive(str, visibleChars = 4) {
  if (!str) return '';
  const s = String(str);
  if (s.length <= visibleChars) return s;
  return '•'.repeat(s.length - visibleChars) + s.slice(-visibleChars);
}
