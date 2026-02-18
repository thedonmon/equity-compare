const currencyFmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const currencyFmtPrecise = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const numberFmt = new Intl.NumberFormat('en-US');

export function money(x: number): string {
  return currencyFmt.format(x);
}

export function moneyPrecise(x: number): string {
  return currencyFmtPrecise.format(x);
}

export function formatNumber(x: number): string {
  return numberFmt.format(x);
}

export function pct(x: number): string {
  return `${(x * 100).toFixed(0)}%`;
}

export function valuationLabel(v: number): string {
  if (v >= 1e9) {
    return v % 1e9 === 0 ? `$${v / 1e9}B` : `$${(v / 1e9).toFixed(1)}B`;
  }
  return `$${v / 1e6}M`;
}
