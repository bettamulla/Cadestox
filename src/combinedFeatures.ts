// Master list of DISTINCT features observed across the 10 source companies + ajnart/subs,
// mapped to where they appear in this merged build. Source evidence in ../research_output/.

export interface Feature {
  name: string;
  origin: string[];        // companies it was observed on
  appliesTo: ('restock' | 'renewal' | 'both')[];
  implemented: boolean;
}

export const combinedFeatures: Feature[] = [
  // --- Shared / unified ---
  { name: 'Single weekly approval feed combining restock + renewal', origin: ['(gap — none of the 10 does this; the merged goal)'], appliesTo: ['both'], implemented: true },
  { name: 'Per-item decision state', origin: ['Renew Reminder', 'SubTracker', 'ajnart/subs'], appliesTo: ['both'], implemented: true },
  { name: 'Approvals + notice period', origin: ['Renew Reminder'], appliesTo: ['renewal'], implemented: true },
  { name: 'Owner tags + shared household workspace + roles', origin: ['Renew Reminder', 'SubTracker', 'Amazon Family', 'TrackMyRenewals'], appliesTo: ['both'], implemented: true },

  // --- Restocking (Supply Drop, Box And Ready, Essentials By FR, Amazon Subscribe & Save) ---
  { name: 'Usage-pattern learning → predicted stockout', origin: ['Supply Drop', 'Amazon S&S(recs)'], appliesTo: ['restock'], implemented: true },
  { name: 'Household-size + preference quiz onboarding', origin: ['Supply Drop'], appliesTo: ['restock'], implemented: true },
  { name: 'Curated pre-built boxes', origin: ['Box And Ready', 'Essentials By FR', 'Supply Drop'], appliesTo: ['restock'], implemented: true },
  { name: 'Pack-size / quantity customization + one-click household-basics preset', origin: ['Essentials By FR', 'Amazon S&S'], appliesTo: ['restock'], implemented: true },
  { name: 'Review-before-ship approval (SMS/dashboard)', origin: ['Supply Drop'], appliesTo: ['restock'], implemented: true },
  { name: 'Skip / pause / cancel / reschedule delivery', origin: ['Box And Ready', 'Essentials By FR', 'Amazon S&S', 'Supply Drop'], appliesTo: ['restock'], implemented: true },
  { name: 'Change delivery day + consolidated delivery calendar', origin: ['Amazon S&S'], appliesTo: ['restock'], implemented: true },
  { name: 'Create cart / open in Amazon / Instacart deep-link', origin: ['Amazon S&S', 'Instacart', '(paste recommendation)'], appliesTo: ['restock'], implemented: true },
  { name: 'Appliance-care / home service renewal', origin: ['Box And Ready'], appliesTo: ['both'], implemented: true },
  { name: 'Free-starter + savings', origin: ['Essentials By FR', 'Box And Ready'], appliesTo: ['restock'], implemented: false },

  // --- Renewal tracking (TrackMyRenewals, SubsRenewal, SubWise, Renew Reminder, TrackMySubs, SubTracker, ajnart/subs) ---
  { name: 'Manual add + quick note', origin: ['all 6 trackers'], appliesTo: ['renewal'], implemented: true },
  { name: 'CSV import', origin: ['SubsRenewal', 'SubTracker', 'TrackMySubs', 'Renew Reminder'], appliesTo: ['renewal'], implemented: true },
  { name: 'JSON backup export + import (versioned)', origin: ['ajnart/subs', 'SubsRenewal', 'SubTracker'], appliesTo: ['both'], implemented: true },
  { name: 'Email-forward ingestion to dedicated address', origin: ['TrackMyRenewals', 'Renew Reminder'], appliesTo: ['renewal'], implemented: true },
  { name: 'Screenshot / PDF OCR + AI extraction', origin: ['TrackMyRenewals', 'Renew Reminder'], appliesTo: ['renewal'], implemented: true },
  { name: 'Bring-your-own AI key', origin: ['SubsRenewal'], appliesTo: ['renewal'], implemented: false },
  { name: 'Optional read-only bank sync', origin: ['Renew Reminder', 'ajnart/subs(import)'], appliesTo: ['renewal'], implemented: false },
  { name: 'Calendar / heat-map view', origin: ['SubWise(variant)', 'SubTracker', 'ajnart/subs', 'Renew Reminder'], appliesTo: ['both'], implemented: true },
  { name: 'Monthly + yearly totals + category breakdown', origin: ['all 6 trackers'], appliesTo: ['renewal'], implemented: true },
  { name: 'Multi-currency + honest conversion (never silently sum; flag partial)', origin: ['SubWise Track', 'SubsRenewal', 'SubTracker', 'ajnart/subs'], appliesTo: ['both'], implemented: true },
  { name: 'Budget + savings + 30-day forecast + price-change detection', origin: ['SubsRenewal', 'ajnart/subs', 'TrackMySubs', 'SubTracker', 'Renew Reminder'], appliesTo: ['renewal'], implemented: true },
  { name: 'Configurable reminder leads (1/3/7/14/30) + hour + timezone', origin: ['SubTracker', 'Renew Reminder'], appliesTo: ['both'], implemented: true },
  { name: 'Multi-channel notifications', origin: ['TrackMyRenewals(email/SMS/WhatsApp/Telegram)', 'Renew Reminder', 'SubTracker', 'ajnart/subs(browser)'], appliesTo: ['both'], implemented: true },
  { name: 'Status lifecycle active/paused/cancelled/trial', origin: ['all trackers', 'ajnart/subs'], appliesTo: ['both'], implemented: true },
  { name: 'Cancellation period + cancel link + notes', origin: ['SubTracker', 'Renew Reminder'], appliesTo: ['renewal'], implemented: true },
  { name: 'Snooze', origin: ['SubTracker', 'Renew Reminder'], appliesTo: ['both'], implemented: true },
  { name: 'Cut list / cancel action queue', origin: ['SubWise(variant)', 'Renew Reminder'], appliesTo: ['renewal'], implemented: true },
  { name: 'Downgrade', origin: ['(paste)', '(gap: no observed competitor)'], appliesTo: ['renewal'], implemented: true },
  { name: 'Reschedule', origin: ['(paste)', '(gap: no observed competitor)'], appliesTo: ['both'], implemented: true },
  { name: 'Family / team shared workspace', origin: ['SubTracker Family', 'Renew Reminder', 'TrackMySubs', 'TrackMyRenewals(claimed)'], appliesTo: ['both'], implemented: true },
  { name: 'Privacy-first / no bank / local-first option', origin: ['SubWise(variant)', 'SubsRenewal', 'SubTracker'], appliesTo: ['both'], implemented: true },
  { name: 'Public API keys + webhooks + Zapier/Make + MCP', origin: ['Renew Reminder', 'SubTracker', 'TrackMySubs(Zapier)'], appliesTo: ['both'], implemented: true },
  { name: 'Calendar feed (ICS)', origin: ['Renew Reminder', 'SubTracker'], appliesTo: ['both'], implemented: true },
  { name: 'Keyboard-first + command palette', origin: ['ajnart/subs'], appliesTo: ['both'], implemented: true },

  // --- UI/decision-card patterns (design references in `renewal UI research.md`; rebuilt, not copied) ---
  { name: 'Triage inbox pattern', origin: ['Linear', 'Superhuman/Shortwave'], appliesTo: ['both'], implemented: true },
  { name: 'Keyboard triage actions + hover states + tight hierarchy', origin: ['Linear', 'Superhuman', 'ajnart/subs'], appliesTo: ['both'], implemented: true },
  { name: 'Status badges + type badges + soft color coding', origin: ['Linear', 'Height/Plane', 'ajnart/subs'], appliesTo: ['both'], implemented: true },
  { name: 'Subtle grouping + filters + polished empty states', origin: ['Linear', 'Height/Plane'], appliesTo: ['both'], implemented: true },
  { name: 'Upcoming-charge cards + one-click Keep/Cancel + spending context + soft urgency', origin: ['Rocket Money', 'Truebill'], appliesTo: ['renewal'], implemented: true },
  { name: 'Restock actions: quantity editing + skip/reschedule + "Add to next order" + delivery timing', origin: ['Amazon Subscribe & Save'], appliesTo: ['restock'], implemented: true },
];

export function implementedFeatures() { return combinedFeatures.filter(f => f.implemented); }
