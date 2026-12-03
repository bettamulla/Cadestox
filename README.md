# Cadestox Ã¢â‚¬â€ unified restocking + renewal weekly approval feed

One merged product combining all distinct features observed across **10 source companies** (Supply Drop, Box And Ready, Essentials By FR, Amazon Subscribe & Save, TrackMyRenewals, SubsRenewal, SubWise Track, Renew Reminder, TrackMySubs, SubTracker) plus the `ajnart/subs` reference. Built **clean-room on open libraries**. See `RECYCLED_CODE.md`.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # verified: tsc -b && vite build
```

## What's implemented
- **Tabs:** Weekly approval **feed**, **calendar**, **insights**, **inbox**, **settings**.
- Unified **weekly approval feed** merging `restock` + `renewal` (`src/feed.ts`).
- Deterministic **consumption prediction Ã¢â€ â€™ predicted stockout** (moving average).
- Cadence engine: daily/weekly/monthly/quarterly/yearly + every-N, day-of-month preservation, **monthly/yearly normalization**, calendar projection (`src/cadence.ts`, clean-room reimplementation inspired by ajnart/subs).
- Honest **multi-currency** totals: native per currency, never silently summed, partial-flagged converted estimates (`src/money.ts`).
- **Local-first persistence** (localStorage), **versioned JSON backup export/import**, **CSV renewal import**, **household-basics preset**, **quick note** stub.
- Actions: **add-to-cart / create carts, keep, cancel, downgrade, reschedule, snooze, pause, skip, remind, edit-qty**.
- Reminder model: **multi-channel; leads; hour + timezone; cancellation-deadline**; combined-feature registry with provenance (`src/combinedFeatures.ts`); unified data model (`src/types.ts`); combined **decision vocabulary** in `src/store.ts`.

## What's stubbed (flagged, not faked)
- `not implemented` in `combinedFeatures.ts`: keyboard palette, BYO-AI key, read-only bank sync, free-starter.
- Ingestion (real email-forward, OCR/screenshot, AI parsing), notification sending (SMS/WhatsApp/Telegram/email/push), live Amazon/Instacart deep-links, public API/webhooks require a **backend + credentials**.
- Multi-currency conversion needs a live FX source; offline build shows honest **native totals**.

## Landing-page research
Fetched public landing-page code for all 10 companies lives in `../research_output/landing_pages/` Ã¢â‚¬â€ **research-only, reuse rights not verified.**



