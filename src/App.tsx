import { useEffect, useMemo, useState } from 'react';
import type { Item, ReminderPrefs } from './types';
import { useStore } from './store';
import { buildWeeklyApprovalFeed } from './feed';
import { nativeTotals, formatMoney } from './money';
import { monthlyAmount, yearlyAmount, projectDue } from './cadence';
// combined feature registry retained in src/combinedFeatures.ts

type Tab = 'feed' | 'calendar' | 'insights' | 'inbox' | 'settings';
type Filter = 'all' | 'restock' | 'renewal' | 'done';

export default function App() {
  const store = useStore();
  const { items, reminders, setReminders, currency, setCurrency, monthlyBudget, setMonthlyBudget } = store;
  const [tab, setTab] = useState<Tab>('feed');
  const [filter, setFilter] = useState<Filter>('all');
  const [leadDays, setLeadDays] = useState(7);
  const [done, setDone] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [activeIdx, setActiveIdx] = useState(0);

  const feed = useMemo(() => buildWeeklyApprovalFeed(items, leadDays), [items, leadDays]);
  const visible = feed.filter(c => {
    if (filter === 'restock') return c.item.type === 'restock';
    if (filter === 'renewal') return c.item.type === 'renewal';
    if (filter === 'done') return done.has(c.item.id);
    return !done.has(c.item.id);
  });

  function mark(id: string, decision: string) { store.decide(id, decision as any); setDone(p => new Set(p).add(id)); }
  function toggleSel(id: string) { setSelected(p => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; }); }

  // keyboard triage (Linear/Superhuman-style): J/K move, M keep, C cancel, S snooze, A cart, Enter select
  const visibleFeed = visible;
  useEffect(() => {
    if (tab !== 'feed') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /input|textarea|select/i.test(e.target.tagName)) return;
      const list = visibleFeed;
      const cur = list[activeIdx];
      const key = e.key.toLowerCase();
      if (key === 'j') setActiveIdx(i => Math.min(list.length - 1, i + 1));
      else if (key === 'k') setActiveIdx(i => Math.max(0, i - 1));
      else if (key === 'c' && cur) mark(cur.item.id, 'cancel');
      else if (key === 's' && cur) mark(cur.item.id, 'snooze');
      else if (key === 'a' && cur) mark(cur.item.id, cur.item.type === 'restock' ? 'add-to-cart' : 'keep');
      else if (key === 'm' && cur) mark(cur.item.id, 'keep');
      else if (e.key === 'Enter' && cur) toggleSel(cur.item.id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tab, visibleFeed, activeIdx]);

  return (
    <div style={{ maxWidth: 920, margin: '0 auto', padding: 24 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 8, marginBottom: 4 }}>
        <h1 className="name" style={{ margin: 0 }}>Cadestox</h1>
      </header>

      <nav style={{ display: 'flex', gap: 6, margin: '16px 0', flexWrap: 'wrap' }}>
        {(['feed', 'calendar', 'insights', 'inbox', 'settings'] as Tab[]).map(t => (
          <button key={t} onClick={() => setTab(t)} className={'tab' + (tab === t ? ' active' : '')}>{t === 'feed' ? 'Triage' : t}</button>
        ))}
      </nav>

      {tab === 'feed' && <Feed visible={visible} filter={filter} setFilter={setFilter} feed={feed} done={done} selected={selected} leadDays={leadDays} setLeadDays={setLeadDays} toggleSel={toggleSel} mark={mark} setSelected={setSelected} activeIdx={activeIdx} />}
      {tab === 'calendar' && <Calendar items={items} />}
      {tab === 'insights' && <Insights items={items} currency={currency} monthlyBudget={monthlyBudget} />}
      {tab === 'inbox' && <Inbox store={store} />}
      {tab === 'settings' && <Settings store={store} reminders={reminders} setReminders={setReminders} currency={currency} setCurrency={setCurrency} monthlyBudget={monthlyBudget} setMonthlyBudget={setMonthlyBudget} />}

    </div>
  );
}

function Feed(p: any) {
  const { visible, filter, setFilter, feed, done, selected, leadDays, setLeadDays, toggleSel, mark, setSelected, activeIdx } = p;
  const ordered = [...visible].sort((a, b) => a.item.type === b.item.type ? a.dueInDays - b.dueInDays : a.item.type === 'restock' ? -1 : 1);
  const restock = ordered.filter(c => c.item.type === 'restock');
  const renewal = ordered.filter(c => c.item.type === 'renewal');
  const restockCount = feed.filter((c: any) => c.item.type === 'restock').length;
  const renewalCount = feed.filter((c: any) => c.item.type === 'renewal').length;
  return <div>
    <div className="filterbar">
      <Seg filter={filter} setFilter={setFilter} count={feed.length} done={done.size} />
      <div className="contextbar">
        <span className="muted small">Showing <b>{restockCount}</b> restocks &amp; <b>{renewalCount}</b> renewals · Lead <b>{leadDays}</b> days</span>
        <label className="lead">Lead days{' '}
          <select value={leadDays} onChange={e => setLeadDays(Number(e.target.value))}>{[1, 3, 7, 14, 30].map(d => <option key={d} value={d}>{d}</option>)}</select></label>
      </div>
      <span className="kbd-bar"><kbd>J</kbd>/<kbd>K</kbd> move <kbd>M</kbd> keep <kbd>C</kbd> cancel <kbd>S</kbd> snooze <kbd>A</kbd> cart <kbd>Enter</kbd> select</span>
    </div>
    {selected.size > 0 && <div className="bulkbar">
      <strong>{selected.size} selected</strong>
      <button className="btn" onClick={() => { selected.forEach((id: string) => mark(id, 'keep')); setSelected(new Set()); }}>Mark reviewed</button>
      <button className="btn-primary" onClick={() => { selected.forEach((id: string) => mark(id, 'add-to-cart')); setSelected(new Set()); }}>Create carts</button>
    </div>}
    {ordered.length === 0 ? <div className="empty"><strong>All caught up</strong><div className="small" style={{ marginTop: 4 }}>Nothing due this week.</div></div> : <>
      {filter !== 'renewal' && restock.length > 0 && <>
        <div className="group restock">Restock<span className="count">{restock.length}</span><span className="rule" /></div>
        {restock.map((card: any, idx: number) => <Card key={card.item.id + ':r' + idx} card={card} selected={selected} toggleSel={toggleSel} mark={mark} active={idx === activeIdx} />)}
      </>}
      {filter !== 'restock' && renewal.length > 0 && <>
        <div className="group renewal">Renewals<span className="count">{renewal.length}</span><span className="rule" /></div>
        {renewal.map((card: any, idx: number) => <Card key={card.item.id + ':n' + idx} card={card} selected={selected} toggleSel={toggleSel} mark={mark} active={(restock.length + idx) === activeIdx} />)}
      </>}
    </>}
  </div>;
}

function Card({ card, selected, toggleSel, mark, active }: any) {
  const it = card.item as Item; const isRestock = it.type === 'restock';
  return <div className={'card ' + (isRestock ? 'type-restock' : 'type-renewal') + (active ? ' active' : '')}>
    <div className="card-leading">
      <input type="checkbox" checked={selected.has(it.id)} onChange={() => toggleSel(it.id)} />
      <span className={'badge ' + (isRestock ? 'restock' : 'renewal')}>{isRestock ? 'Restock' : 'Renewal'}</span>
    </div>
    <div className="card-body" style={{ flex: 1, minWidth: 0 }}>
      <div className="card-head">
        <span className="card-title">{it.name}</span>
        {card.dueInDays <= 1 && <span className="urgency">soon</span>}
        {it.confidence === 'ai-extracted' && <span className="chip">AI-extracted</span>}
      </div>
      <div className="card-tags">
        <span className="tag cat-tag">{it.category}</span>
        {it.owner && <span className="tag">@{it.owner}</span>}
        <span className="tag">source · {it.source}</span>
      </div>
      <div className="card-meta"><span className="status">{card.reason}</span>{it.cancellationPeriodDays ? <span className="muted-2"> · notice {it.cancellationPeriodDays}d</span> : null}</div>
      <div className="card-actions">
        {isRestock ? <>
          <button className="btn-primary" onClick={() => mark(it.id, 'add-to-cart')}>Add to next order</button>
          <span className="actions-secondary">
            <button className="btn-ghost" onClick={() => mark(it.id, 'edit-quantity')}>Edit qty</button>
            <button className="btn-ghost" onClick={() => mark(it.id, 'skip-delivery')}>Skip</button>
            <button className="btn-ghost" onClick={() => mark(it.id, 'reschedule')}>Reschedule</button>
            <button className="btn-ghost" onClick={() => mark(it.id, 'cancel')}>Cancel</button>
          </span>
        </> : <>
          <button className="btn-primary" onClick={() => mark(it.id, 'keep')}>Keep</button>
          <span className="actions-secondary">
            <button className="btn-ghost" onClick={() => mark(it.id, 'cancel')}>Cancel</button>
            <button className="btn-ghost" onClick={() => mark(it.id, 'downgrade')}>Downgrade</button>
            <button className="btn-ghost" onClick={() => mark(it.id, 'reschedule')}>Reschedule</button>
            <button className="btn-ghost" onClick={() => mark(it.id, 'snooze')}>Snooze</button>
            {it.cancelUrl && <a className="btn-ghost" href={it.cancelUrl} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>Open cancel link</a>}
          </span>
        </>}
      </div>
    </div>
  </div>;
}

function Seg({ filter, setFilter, count, done }: any) {
  const opts: [string, string][] = [['all', `All (${count})`], ['restock', 'Restock'], ['renewal', 'Renewals'], ['done', `Done (${done})`]];
  return <div className="seg" role="tablist" aria-label="Filter">{opts.map(([v, label]) => <button key={v} role="tab" aria-selected={filter === v} onClick={() => setFilter(v)} className={filter === v ? 'active' : ''}>{label}</button>)}</div>;
}

function Btn({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return <button className="btn" onClick={onClick}>{children}</button>;
}

function Calendar({ items }: { items: Item[] }) {
  const today = new Date(); const startISO = iso(new Date(today.getFullYear(), today.getMonth(), 1));
  const endISO = iso(new Date(today.getFullYear(), today.getMonth() + 1, 0));
  const rows = items.filter(i => i.status === 'active' || i.status === 'trial').flatMap(i => projectDue(i, startISO, endISO).map(d => ({ d, item: i }))).sort((a, b) => a.d.localeCompare(b.d));
  return <div><h3>This month</h3>{rows.length === 0 ? <p className="muted">No due items.</p> : <ul style={{ fontSize: 14 }}>{rows.map((r, idx) => <li key={idx}><code>{r.d}</code> · <strong>{r.item.name}</strong> ({r.item.type})</li>)}</ul>}<p style={{ fontSize: 12 }} className="muted">Calendar projection; combined restock + renewal. ICS feed export not wired.</p></div>;
}

function Insights({ items, currency, monthlyBudget }: { items: Item[]; currency: string; monthlyBudget: number }) {
  const renewals = items.filter(i => i.type === 'renewal' && i.status === 'active') as any[];
  const restocks = items.filter(i => i.type === 'restock') as any[];
  const monthlySpend = renewals.map(r => ({ amount: monthlyAmount(r.price.amount, r.cycle), currency: r.price.currency }));
  const yearlySpend = renewals.map(r => ({ amount: yearlyAmount(r.price.amount, r.cycle), currency: r.price.currency }));
  const monthlyNative = nativeTotals(monthlySpend); const yearlyNative = nativeTotals(yearlySpend);
  const restockNative = nativeTotals(restocks.filter(r => r.predictedMonthlySpend).map(r => r.predictedMonthlySpend));
  const byCategory = new Map<string, number>(); renewals.forEach(r => byCategory.set(r.category, (byCategory.get(r.category) ?? 0) + monthlyAmount(r.price.amount, r.cycle)));
  return <div style={{ fontSize: 14, display: 'grid', gap: 12 }}>
    <section><h3>Renewals · honest multi-currency totals</h3>
      <p className="muted">Native totals per currency; never silently summed; converted estimates flagged partial. (Currency pref: {currency}.)</p>
      <h4>Monthly (native)</h4><ul>{monthlyNative.map(t => <li key={t.currency}>{formatMoney(t.amount, t.currency)}</li>)}</ul>
      <h4>Yearly (native)</h4><ul>{yearlyNative.map(t => <li key={t.currency}>{formatMoney(t.amount, t.currency)}</li>)}</ul>
      {restockNative.length > 0 && <><h4>Predicted monthly restock spend (native)</h4><ul>{restockNative.map(t => <li key={t.currency}>{formatMoney(t.amount, t.currency)}</li>)}</ul></>}
      <h4>By category (monthly, native currency mix)</h4><ul>{[...byCategory.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => <li key={k}>{k}: {v.toFixed(2)}</li>)}</ul>
      <p>Monthly budget target: {formatMoney(monthlyBudget, currency)} {monthlyBudget ? `(native monthly may exceed; not summed across currencies)` : ''}</p>
    </section>
  </div>;
}

function Inbox({ store }: { store: ReturnType<typeof useStore> }) {
  const [name, setName] = useState(''); const [note, setNote] = useState(''); const [amount, setAmount] = useState(''); const [curr, setCurr] = useState('USD'); const [type, setType] = useState<'restock' | 'renewal'>('renewal');
  const addManual = () => { if (!name.trim()) return; const now = new Date().toISOString(); const base = { id: `m_${Date.now()}`, name, category: 'Other', status: 'active' as const, source: 'manual' as const, confidence: 'high' as const, currency: curr, createdAt: now, updatedAt: now };
    if (type === 'restock') store.add({ ...base, type: 'restock', unitQty: 1, consumptionRatePerMonth: 1, cadence: 'monthly', fulfilment: 'amazon' } as Item);
    else store.add({ ...base, type: 'renewal', price: { amount: Number(amount) || 0, currency: curr }, cycle: 'monthly' } as Item);
    setName(''); setAmount(''); };
  return <div style={{ display: 'grid', gap: 12 }}>
    <section><h3>Quick add</h3><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <select value={type} onChange={e => setType(e.target.value as any)}><option value="renewal">Renewal</option><option value="restock">Restock</option></select>
      <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
      <input placeholder="Amount" value={amount} onChange={e => setAmount(e.target.value)} style={{ width: 90 }} />
      <select value={curr} onChange={e => setCurr(e.target.value)}>{['USD', 'GBP', 'EUR', 'CAD', 'AUD', 'JPY'].map(c => <option key={c}>{c}</option>)}</select>
      <button className="btn-primary" onClick={addManual}>Add</button></div></section>
    <section><h3>Quick note</h3><p style={{ fontSize: 13 }} className="muted">Type notes like "Netflix renews March 15". (AI parsing stub; wire BYO-AI key / backend.)</p>
      <input placeholder='e.g. "Netflix family plan renews March 15"' value={note} onChange={e => setNote(e.target.value)} style={{ width: '100%' }} /></section>
    <section><h3>Email forward</h3><p style={{ fontSize: 13 }} className="muted">Dedicated address pattern (TrackMyRenewals / Renew Reminder): forward receipts to <code>add@yourdomain</code>. Requires backend mail parsing; not wired in this front-end build.</p></section>
    <section><h3>Screenshot / PDF (OCR)</h3><p style={{ fontSize: 13 }} className="muted">AI extraction pattern; requires OCR + BYO-AI key. Stubbed.</p></section>
    <section><h3>CSV import (renewals)</h3><CSVImport store={store} /></section>
    <section><h3>Household basics</h3><p style={{ fontSize: 13 }} className="muted">One-click preset (Essentials By FR) + household quiz (Supply Drop). Adds toilet paper restock.</p>
      <button className="btn" onClick={() => { const now = new Date().toISOString(); store.add({ id: `hb_${Date.now()}`, type: 'restock', name: 'Toilet paper', category: 'Paper', status: 'active', source: 'preset', confidence: 'high', currency: 'USD', unitQty: 4, consumptionRatePerMonth: 2, cadence: 'monthly', createdAt: now, updatedAt: now } as Item); }}>Add household basics</button></section>
    <section><h3>JSON backup</h3><p style={{ fontSize: 13 }} className="muted">Versioned export/import (ajnart/subs pattern). See Settings.</p></section>
  </div>;
}

function CSVImport({ store }: { store: ReturnType<typeof useStore> }) {
  return <input type="file" accept=".csv,text/csv" onChange={async e => { const f = e.target.files?.[0]; if (f) store.importCSV(await f.text()); }} />;
}

function Settings(p: any) {
  const { store, reminders, setReminders, currency, setCurrency, monthlyBudget, setMonthlyBudget } = p;
  const set = (patch: Partial<ReminderPrefs>) => setReminders({ ...reminders, ...patch });
  const download = () => { const blob = new Blob([store.exportJSON()], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'cadestox-backup.json'; a.click(); };
  return <div style={{ display: 'grid', gap: 12, fontSize: 14 }}>
    <section><h3>Reminders</h3>
      <label>Lead days (comma): <input value={reminders.leadDays.join(',')} onChange={e => set({ leadDays: e.target.value.split(',').map(s => Number(s.trim())).filter(n => !isNaN(n)) })} style={{ width: 120 }} /></label>
      <label style={{ marginLeft: 12 }}>Hour (0-23): <input type="number" value={reminders.hour} onChange={e => set({ hour: Number(e.target.value) })} style={{ width: 60 }} /></label>
      <label style={{ marginLeft: 12 }}>Timezone: <input value={reminders.timezone} onChange={e => set({ timezone: e.target.value })} style={{ width: 140 }} /></label>
      <div style={{ marginTop: 8 }}>Channels: {(['email', 'push', 'sms', 'whatsapp', 'telegram', 'calendar'] as const).map(ch => <label key={ch} style={{ marginRight: 10 }}><input type="checkbox" checked={reminders.channels.includes(ch)} onChange={e => set({ channels: e.target.checked ? [...reminders.channels, ch] : reminders.channels.filter((c: string) => c !== ch) })} /> {ch}</label>)}</div>
      <p style={{ fontSize: 12 }} className="muted">Sending requires backend provider credits; modelled only.</p></section>
    <section><h3>Display</h3><label>Currency: <input value={currency} onChange={e => setCurrency(e.target.value.toUpperCase())} style={{ width: 70 }} /></label>
      <label style={{ marginLeft: 12 }}>Monthly budget: <input type="number" value={monthlyBudget} onChange={e => setMonthlyBudget(Number(e.target.value))} style={{ width: 100 }} /></label></section>
    <section><h3>Data</h3><button className="btn-primary" onClick={download}>Export JSON backup</button>{' '}
      <label style={{ marginLeft: 8 }}>Import JSON <input type="file" accept="application/json,.json" onChange={async e => { const f = e.target.files?.[0]; if (f) store.importJSON(await f.text()); }} /></label></section>
    <section><h3>Privacy</h3><p style={{ fontSize: 13 }} className="muted">Local-first (localStorage); no bank required; no third-party analytics in this build; export/delete anytime.</p></section>
  </div>;
}

function iso(d: Date): string { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
