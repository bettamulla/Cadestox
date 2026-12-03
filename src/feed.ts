import type { Item, WeeklyApprovalCard, Decision, RestockAction } from './types';

const MS_PER_DAY = 86_400_000;

export function daysBetween(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / MS_PER_DAY);
}

// Deterministic prediction (no ML): moving-average consumption -> predicted stockout date.
export function predictedStockout(consumptionPerMonth: number, currentQty: number, now = new Date()): string | undefined {
  if (consumptionPerMonth <= 0) return undefined;
  const daysLeft = Math.floor((currentQty / consumptionPerMonth) * 30);
  return new Date(now.getTime() + daysLeft * MS_PER_DAY).toISOString().slice(0, 10);
}

// Build the unified weekly approval feed from both restock + renewal items.
export function buildWeeklyApprovalFeed(items: Item[], leadDays = 7, now = new Date()): WeeklyApprovalCard[] {
  const cards: WeeklyApprovalCard[] = [];
  for (const item of items) {
    if (item.status !== 'active' && item.status !== 'trial') continue;

    if (item.type === 'restock') {
      const due = item.predictedStockoutDate ?? item.nextDue;
      const dueInDays = due ? daysBetween(now, new Date(due)) : Infinity;
      if (dueInDays <= leadDays) {
        cards.push({ item, dueInDays, reason: `predicted stockout in ${dueInDays}d`, suggestedDecision: 'add-to-cart' as RestockAction });
      }
    } else {
      const due = item.nextDue;
      const dueInDays = due ? daysBetween(now, new Date(due)) : Infinity;
      const notice = item.cancellationPeriodDays ?? 0;
      // cancellation notice deadline (Renew Reminder/SubTracker) => surface early
      const effectiveDays = dueInDays - notice;
      // trials: a single "trial ends" card below; skip duplicate renewal-due card
      if (item.status !== 'trial' && effectiveDays <= leadDays) {
        cards.push({
          item,
          dueInDays,
          reason: notice > 0 ? `renews in ${dueInDays}d; notice ${notice}d (decide by ~${Math.max(0, effectiveDays)}d)` : `renews in ${dueInDays}d`,
          suggestedDecision: (item.decision ?? 'keep') as Decision,
        });
      }
      // trial about to convert
      if (item.status === 'trial' && item.trialEndsAt) {
        const trialDays = daysBetween(now, new Date(item.trialEndsAt));
        if (trialDays <= leadDays) cards.push({ item, dueInDays: trialDays, reason: `trial ends in ${trialDays}d`, suggestedDecision: 'cancel' });
      }
    }
  }
  return cards.sort((a, b) => a.dueInDays - b.dueInDays);
}
