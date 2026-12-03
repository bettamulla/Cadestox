// Unified domain model — merges restocking + renewal patterns observed across
// Supply Drop, Box And Ready, Essentials By FR, Amazon Subscribe & Save,
// TrackMyRenewals, SubsRenewal, SubWise Track, Renew Reminder, TrackMySubs,
// SubTracker, and ajnart/subs. Clean-room; no proprietary code reused.

export type ItemType = 'restock' | 'renewal';

export type Status = 'active' | 'paused' | 'cancelled' | 'trial';

export type Cycle =
  | 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly'
  | `every_${number}_weeks` | `every_${number}_months`;

export type Source =
  | 'manual' | 'quiz' | 'usage-prediction' | 'email-forward' | 'screenshot-ocr'
  | 'csv-import' | 'json-import' | 'bank-sync' | 'ai-parse' | 'preset' | 'statement-import';

export type Confidence = 'high' | 'medium' | 'low' | 'ai-extracted';

// Renewal-specific action vocabulary (Renew Reminder, SubTracker, Subwise Cut List, ajnart/subs)
export type Decision =
  | 'keep' | 'cancel' | 'downgrade' | 'reschedule' | 'renegotiate'
  | 'request-info' | 'defer' | 'skip' | 'snooze' | 'pause' | 'remind';

// Restock-specific action vocabulary (Supply Drop, Box And Ready, Essentials By FR, Amazon S&S)
export type RestockAction =
  | 'add-to-cart' | 'skip-delivery' | 'pause' | 'cancel' | 'edit-quantity'
  | 'change-frequency' | 'change-delivery-day' | 'top-up' | 'remind';

export interface Money { amount: number; currency: string; }

export interface ReminderPrefs {
  leadDays: number[];          // e.g. [1, 3, 7]
  hour: number;                // 0-23
  timezone: string;            // IANA
  channels: ReminderChannel[];
}

export type ReminderChannel = 'email' | 'push' | 'sms' | 'whatsapp' | 'telegram' | 'calendar';

interface Base {
  id: string;
  name: string;
  category: string;
  type: ItemType;
  status: Status;
  source: Source;
  confidence: Confidence;
  owner?: string;              // household/family owner tag
  notes?: string;
  currency: string;
  nextDue?: string;            // ISO date
  cancellationPeriodDays?: number;   // notice period (Renew Reminder/SubTracker)
  cancelUrl?: string;                // cancellation link
  createdAt: string;
  updatedAt: string;
}

export interface RestockItem extends Base {
  type: 'restock';
  unitQty: number;
  consumptionRatePerMonth: number;   // usage-pattern learning (Supply Drop)
  predictedStockoutDate?: string;    // derived
  cadence: Cycle;                    // delivery cadence
  pricePerUnit?: Money;
  predictedMonthlySpend?: Money;
  fulfilment?: 'amazon' | 'instacart' | 'own-box' | 'manual';  // cart/deep-link target
}

export interface RenewalItem extends Base {
  type: 'renewal';
  price: Money;
  cycle: Cycle;
  trialEndsAt?: string | null;
  lastCharged?: string;
  priceHistory?: { date: string; amount: number; currency: string }[];
  decision?: Decision;               // recorded decision state (Renew Reminder Action Center)
}

export type Item = RestockItem | RenewalItem;

export interface HouseholdMember { id: string; name: string; role: 'admin' | 'member' | 'viewer'; }

export interface WeeklyApprovalCard {
  item: Item;
  reason: string;
  suggestedDecision: Decision | RestockAction;
  dueInDays: number;
}
