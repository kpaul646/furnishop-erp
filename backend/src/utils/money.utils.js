/**
 * Money utility - handles conversion between display and storage formats.
 * All monetary values should be stored as integers in minor units (cents).
 * 
 * Example: KES 1,250.50 → stored as 125050 (cents)
 */

const currencyConfig = {
  KES: { decimalPlaces: 2, symbol: 'KSh' },
  USD: { decimalPlaces: 2, symbol: '$' },
  EUR: { decimalPlaces: 2, symbol: '€' },
  GBP: { decimalPlaces: 2, symbol: '£' },
  TZS: { decimalPlaces: 2, symbol: 'TSh' },
  UGX: { decimalPlaces: 0, symbol: 'USh' },
  NGN: { decimalPlaces: 2, symbol: '₦' },
};

function toMinorUnits(amount, currency = 'KES') {
  const config = currencyConfig[currency] || { decimalPlaces: 2 };
  const factor = Math.pow(10, config.decimalPlaces);
  return Math.round(parseFloat(amount) * factor);
}

function toDisplayAmount(minorUnits, currency = 'KES') {
  const config = currencyConfig[currency] || { decimalPlaces: 2 };
  const factor = Math.pow(10, config.decimalPlaces);
  return (minorUnits / factor).toFixed(config.decimalPlaces);
}

function formatMoney(minorUnits, currency = 'KES') {
  const config = currencyConfig[currency] || { decimalPlaces: 2, symbol: '' };
  const display = toDisplayAmount(minorUnits, currency);
  return config.symbol + ' ' + parseFloat(display).toLocaleString();
}

module.exports = { toMinorUnits, toDisplayAmount, formatMoney, currencyConfig };
