import { useDB } from '../context/DatabaseContext';

export function useCurrency() {
  const { currency } = useDB();

  const format = (amount: number, showDecimals = true): string => {
    const places = showDecimals ? currency.decimal_places : 0;
    const formatted = amount
      .toFixed(places)
      .replace(/\B(?=(\d{3})+(?!\d))/g, currency.thousands_separator)
      .replace('.', currency.decimal_separator);

    return currency.position === 'before'
      ? `${currency.symbol}${formatted}`
      : `${formatted} ${currency.symbol}`;
  };

  const formatInt = (amount: number): string => format(amount, false);

  const formatCompact = (amount: number): string => {
    if (amount >= 1_000_000) return format(amount / 1_000_000) + 'M';
    if (amount >= 1_000) return format(amount / 1_000) + 'K';
    return format(amount);
  };

  return {
    symbol: currency.symbol,
    code: currency.code,
    name: currency.name,
    format,
    formatInt,
    formatCompact,
    currency,
  };
}
