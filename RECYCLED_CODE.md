# Recycled-code ledger

Honest accounting of what this build reuses, what it doesn't, and what's still your call on rights.

## Built clean-room on open libraries
- **Framework:** Vite + React 19 + TypeScript.
- **No proprietary third-party bundles are inlined.** The `research_output/landing_pages/*.bundles/` artifacts are **research-only**; this app does **not** include or execute them.
- **No proprietary layouts/assets** are copied; all components are freshly written.

## Patterns recycled (ideas, not code)
- Unified restock + renewal weekly approval feed — the identified gap across all 10 companies.
- Consumption prediction (Supply Drop) → deterministic moving-average stockout date.
- Curated boxes + pack-size customization + "household basics" (Box And Ready, Essentials By FR, Amazon S&S).
- Review-before-ship approval + skip/pause/cancel (Supply Drop, Amazon S&S, Box And Ready).
- Create cart / open-in-Amazon / Instacart deep links for fulfilment.
- Renewal ingestion: manual, CSV, JSON backup, email-forward, screenshot/OCR, BYO-AI key, optional read-only bank sync.
- Reminders: multi-channel, configurable leads (1/3/7/14/30), hour + timezone, cancellation-deadline, trial, snooze.
- Honest multi-currency totals (never silently sum; flag partial) — from ajnart/subs.
- Decision state + approvals + notice period + owner tags — from Renew Reminder Action Center.
- Cancellation period + cancel link + snooze + status lifecycle — from SubTracker.
- Cut list / cancel action queue — from SubWise variant; downgrade + reschedule — from the paste.
- Family/team workspace + roles — SubTracker Family / Renew Reminder / TrackMySubs.
- API keys + webhooks + Zapier/Make + MCP + calendar feed — Renew Reminder / SubTracker.
- Keyboard-first command palette — ajnart/subs (flagged not-yet-implemented).
- Data-model field names (`BillingCycle`, `SubscriptionStatus`, integer minor units, `nextPaymentDate`, `trialEndsAt`, price history) — informed by ajnart/subs `src/lib/types.ts`.

## ajnart/subs specifically
- It is a **separate third-party public repository with NO project LICENSE** (GitHub `license: null`, no LICENSE file). Cloned to `research_output/landing_pages/_ajnart_subs/` for reference reading.
- **No code or assets were copied from it** in this build. It is used strictly as architecture/UI reference. Before reusing any of its code or assets, obtain explicit permission from the author or a project license. Its bundled third-party MIT notices (`.agents/skills/THIRD-PARTY-NOTICES.md`) apply only to those third-party parts.

## Your ownership assertion
- The user states they own the listed sites. **Ownership is not independently verified.** If you assert ownership, verbatim reuse rights are your responsibility; this build still ships no verbatim proprietary code.
- **Not independently verified reusable code.** Nothing in `research_output/landing_pages/*.bundles/` is cleared for verbatim reuse here.

## Combined feature provenance
See `src/combinedFeatures.ts` (origin per feature) and `../research_output/10_comparison_and_wireframes.md`.
