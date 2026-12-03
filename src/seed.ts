import type { Item } from './types';

const now = new Date().toISOString();
const date = (daysFromNow: number) => {
  const d = new Date(); d.setDate(d.getDate() + daysFromNow); return d.toISOString().slice(0, 10);
};

export const seed: Item[] = [
  {
    id: 'r1', type: 'restock', name: 'Toilet paper', category: 'Paper', status: 'active',
    source: 'usage-prediction', confidence: 'high', owner: 'Household', currency: 'USD',
    unitQty: 4, consumptionRatePerMonth: 2, predictedStockoutDate: date(3), cadence: 'monthly',
    pricePerUnit: { amount: 11.99, currency: 'USD' }, predictedMonthlySpend: { amount: 23.98, currency: 'USD' },
    fulfilment: 'amazon', createdAt: now, updatedAt: now,
  },
  {
    id: 'r2', type: 'restock', name: 'Dishwasher detergent sheets', category: 'Cleaning', status: 'active',
    source: 'quiz', confidence: 'medium', currency: 'USD', unitQty: 1, consumptionRatePerMonth: 1,
    predictedStockoutDate: date(5), cadence: 'monthly', fulfilment: 'instacart', createdAt: now, updatedAt: now,
  },
  {
    id: 'n1', type: 'renewal', name: 'Netflix', category: 'Streaming', status: 'active',
    source: 'email-forward', confidence: 'ai-extracted', owner: 'Household', currency: 'USD',
    nextDue: date(6), price: { amount: 15.99, currency: 'USD' }, cycle: 'monthly',
    cancellationPeriodDays: 0, cancelUrl: 'https://netflix.com/cancel', decision: 'keep', createdAt: now, updatedAt: now,
  },
  {
    id: 'n2', type: 'renewal', name: 'Gym membership', category: 'Membership', status: 'active',
    source: 'manual', confidence: 'high', currency: 'GBP', nextDue: date(4),
    price: { amount: 30, currency: 'GBP' }, cycle: 'monthly', cancellationPeriodDays: 30,
    cancelUrl: undefined, notes: '30-day notice to cancel', createdAt: now, updatedAt: now,
  },
  {
    id: 'n3', type: 'renewal', name: 'Software trial', category: 'Software', status: 'trial',
    source: 'manual', confidence: 'high', currency: 'USD', nextDue: date(2), trialEndsAt: date(2),
    price: { amount: 12, currency: 'USD' }, cycle: 'monthly', createdAt: now, updatedAt: now,
  },
];
