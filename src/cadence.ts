import type { Cycle, Item } from './types';

const MS_PER_DAY = 86_400_000;

// Reimplemented cadence logic (clean-room; inspired by ajnart/subs `nextPaymentDate`, `monthlyAmount`).

export function parseLocalDate(s: string): Date {
  // parse YYYY-MM-DD at midday for timezone stability
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

export function nextDue(dateStr: string, cycle: Cycle): string {
  const dt = parseLocalDate(dateStr);
  const y = dt.getFullYear(), m = dt.getMonth(), d = dt.getDate();
  const out = new Date(dt);
  const advanceMonths = (months: number) => {
    const targetMonth = m + months;
    const last = new Date(y, targetMonth + 1, 0).getDate();
    out.setFullYear(y, targetMonth, Math.min(d, last)); // preserve day-of-month in short months
  };
  switch (cycle) {
    case 'daily': out.setDate(d + 1); break;
    case 'weekly': out.setDate(d + 7); break;
    case 'monthly': advanceMonths(1); break;
    case 'quarterly': advanceMonths(3); break;
    case 'yearly': advanceMonths(12); break;
    default: {
      const wk = /^every_(\d+)_weeks$/.exec(cycle); const mo = /^every_(\d+)_months$/.exec(cycle);
      if (wk) out.setDate(d + 7 * Number(wk[1]));
      else if (mo) advanceMonths(Number(mo[1]));
    }
  }
  const iso = `${out.getFullYear()}-${String(out.getMonth() + 1).padStart(2, '0')}-${String(out.getDate()).padStart(2, '0')}`;
  return iso;
}

export function monthlyAmount(amount: number, cycle: Cycle): number {
  switch (cycle) {
    case 'daily': return amount * 365 / 12;
    case 'weekly': return amount * 52 / 12;
    case 'monthly': return amount;
    case 'quarterly': return amount / 3;
    case 'yearly': return amount / 12;
    default: {
      const wk = /^every_(\d+)_weeks$/.exec(cycle); const mo = /^every_(\d+)_months$/.exec(cycle);
      if (wk) return amount * (52 / Number(wk[1])) / 12;
      if (mo) return amount / Number(mo[1]);
      return amount;
    }
  }
}

export function yearlyAmount(amount: number, cycle: Cycle): number { return monthlyAmount(amount, cycle) * 12; }

// simple projection of due dates within a range (calendar view)
export function projectDue(item: Item, startISO: string, endISO: string): string[] {
  const start = parseLocalDate(startISO).getTime(), end = parseLocalDate(endISO).getTime();
  const out: string[] = [];
  const seedISO = (item.nextDue ?? '').slice(0, 10);
  if (!seedISO) return out;
  let cur = parseLocalDate(seedISO);
  let guard = 0;
  while (cur.getTime() < start && guard++ < 1000) cur = parseLocalDate(nextDue(iso(cur), cycleOf(item)));
  guard = 0;
  while (cur.getTime() <= end && guard++ < 1000) {
    if (cur.getTime() >= start) out.push(iso(cur));
    cur = parseLocalDate(nextDue(iso(cur), cycleOf(item)));
  }
  return out;
}
function cycleOf(item: Item): Cycle { return item.type === 'restock' ? item.cadence : item.cycle; }
function iso(d: Date): string { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }

export { MS_PER_DAY };
