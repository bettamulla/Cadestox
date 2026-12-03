// Honest multi-currency totals. Pattern reimplemented (not copied) from ajnart/subs:
// - always show native-currency totals per currency
// - NEVER silently sum across currencies
// - converted totals are flagged "partial" when any rate is missing

export interface CurrencyTotal { currency: string; amount: number; }

export function nativeTotals(amounts: { amount: number; currency: string }[]): CurrencyTotal[] {
  const m = new Map<string, number>();
  for (const a of amounts) m.set(a.currency, (m.get(a.currency) ?? 0) + a.amount);
  return [...m.entries()].map(([currency, amount]) => ({ currency, amount })).sort((a, b) => a.currency.localeCompare(b.currency));
}

export function formatMoney(amount: number, currency: string): string {
  try { return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount); }
  catch { return `${amount.toFixed(2)} ${currency}`; }
}

// Converted estimate only; `rates` maps currency -> units-per-base. Returns null when a rate is missing.
export function convert(amount: number, from: string, to: string, rates: Record<string, number>, base: string): number | null {
  const rFrom = from === base ? 1 : rates[from];
  const rTo = to === base ? 1 : rates[to];
  if (!rFrom || !rTo) return null;
  return (amount / rFrom) * rTo;
}

export function convertedTotal(amounts: { amount: number; currency: string }[], to: string, rates: Record<string, number>, base: string): { value: number; partial: boolean } {
  let value = 0, partial = false;
  for (const a of amounts) {
    const c = convert(a.amount, a.currency, to, rates, base);
    if (c === null) { partial = true; } else value += c;
  }
  return { value, partial };
}
