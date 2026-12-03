import { useCallback, useEffect, useState } from 'react';
import type { Item, Decision, RestockAction, ReminderPrefs } from './types';
import { seed } from './seed';

const KEY = 'mergedfeed.v1';
const REM_KEY = 'mergedfeed.reminders';

export interface Backup { version: 3; exportedAt: string; items: Item[]; preferences: { currency: string; monthlyBudget: number }; reminders: ReminderPrefs; }

const defaultReminders: ReminderPrefs = { leadDays: [1, 3, 7], hour: 9, timezone: 'UTC', channels: ['email'] };

export function useStore() {
  const [items, setItems] = useState<Item[]>(() => load(KEY) ?? seed);
  const [reminders, setReminders] = useState<ReminderPrefs>(() => load(REM_KEY) ?? defaultReminders);
  const [currency, setCurrency] = useState<string>(() => localStorage.getItem('mergedfeed.currency') ?? 'USD');
  const [monthlyBudget, setMonthlyBudget] = useState<number>(() => Number(localStorage.getItem('mergedfeed.budget') ?? 0));

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(items)); }, [items]);
  useEffect(() => { localStorage.setItem(REM_KEY, JSON.stringify(reminders)); }, [reminders]);
  useEffect(() => { localStorage.setItem('mergedfeed.currency', currency); }, [currency]);
  useEffect(() => { localStorage.setItem('mergedfeed.budget', String(monthlyBudget)); }, [monthlyBudget]);

  const add = useCallback((item: Item) => setItems(p => [item, ...p]), []);
  const update = useCallback((id: string, patch: Partial<Item>) => setItems(p => p.map(it => it.id === id ? { ...it, ...patch, updatedAt: new Date().toISOString() } as Item : it)), []);
  const remove = useCallback((id: string) => setItems(p => p.filter(it => it.id !== id)), []);

  // combined decision vocabulary (merged actions)
  const decide = useCallback((id: string, decision: Decision | RestockAction) => {
    setItems(p => p.map(it => {
      if (it.id !== id) return it;
      const base = { ...it, updatedAt: new Date().toISOString() } as Item;
      if (it.type === 'renewal') {
        const status = decision === 'cancel' ? 'cancelled' : decision === 'pause' ? 'paused' : it.status;
        return { ...base, decision: decision as Decision, status } as Item;
      }
      const status = decision === 'cancel' ? 'cancelled' : decision === 'pause' ? 'paused' : it.status;
      return { ...base, status } as Item;
    }));
  }, []);

  const exportJSON = useCallback((): string => JSON.stringify({ version: 3, exportedAt: new Date().toISOString(), items, preferences: { currency, monthlyBudget }, reminders }, null, 2), [items, reminders, currency, monthlyBudget]);
  const importJSON = useCallback((text: string) => { const b = JSON.parse(text); if (Array.isArray(b.items)) setItems(b.items); if (b.reminders) setReminders(b.reminders); if (b.preferences?.currency) setCurrency(b.preferences.currency); }, []);
  const importCSV = useCallback((text: string) => { setItems(p => [...parseRenewalsCSV(text), ...p]); }, []);

  return { items, reminders, setReminders, currency, setCurrency, monthlyBudget, setMonthlyBudget, add, update, remove, decide, exportJSON, importJSON, importCSV };
}

function load<T>(key: string): T | null { try { const s = localStorage.getItem(key); return s ? JSON.parse(s) as T : null; } catch { return null; } }

// minimal CSV -> renewal items (reimplemented; no external parser)
export function parseRenewalsCSV(text: string): Item[] {
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  if (!lines.length) return [];
  const header = lines[0].toLowerCase().split(',').map(h => h.trim());
  const hasHeader = header.some(h => ['name', 'price', 'amount', 'renewal', 'date', 'currency', 'category'].includes(h));
  const rows = hasHeader ? lines.slice(1) : lines;
  const now = new Date().toISOString();
  const idx = (n: string, fallback: number) => { const i = header.indexOf(n); return i >= 0 ? i : fallback; };
  return rows.map((line, i) => {
    const cells = line.split(',').map(c => c.trim().replace(/^"|"$/g, ''));
    const name = cells[idx('name', 0)] ?? 'Untitled';
    const amount = Number(cells[idx('price', idx('amount', 1))] ?? 0) || 0;
    const currency = (cells[idx('currency', 2)] ?? 'USD').toUpperCase().slice(0, 3);
    const nextDue = (cells[idx('nextduedate', idx('renewal', idx('date', 3)))] ?? '').slice(0, 10);
    const category = cells[idx('category', 4)] ?? 'Other';
    return {
      id: `csv_${Date.now()}_${i}`, type: 'renewal', name, category, status: 'active', source: 'csv-import', confidence: 'medium',
      currency, nextDue, price: { amount, currency }, cycle: 'monthly', createdAt: now, updatedAt: now,
    } as Item;
  });
}
