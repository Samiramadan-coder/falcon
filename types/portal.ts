import type { Invoice } from "@/types/account";
import type { Money, Translated } from "@/types/fleet";
import type {
  CorporateCompany,
  CorporateOrder,
  CorporateVoucherStatus,
} from "@/types/corporate";

// The business portal (EFA-66): GET/POST /v1/portal/*, for any member of a
// company.

export type PortalOverview = {
  company: CorporateCompany;
  role: "owner" | "member" | (string & {});
  vouchers: {
    issued: number;
    // Assigned and unassigned together.
    ready: number;
    assigned: number;
    unassigned: number;
    booked: number;
    used: number;
    expired: number;
    void: number;
    expiring_30_days: number;
  };
  orders: {
    count: number;
    pending_approval: number;
    awaiting_payment: number;
    balance_due: Money;
    paid: Money;
  };
  credit: { limit: Money; used: Money; available: Money } | null;
  extension_requests_pending: number;
  // The newest five.
  recent_orders: CorporateOrder[];
  // The last six things that happened to the company's vouchers, newest first.
  recent_activity: PortalActivity[];
};

export type PortalActivity = {
  type:
    | "sent"
    | "resent"
    | "booked"
    // Turned into wallet credit.
    | "credited"
    | "flown"
    | "cancelled"
    | "no_show"
    | "reinstated"
    | (string & {});
  at: string;
  code: string;
  // The name the company gave.
  recipient: string | null;
  product: { key: string; name: Translated };
  flight: { name: Translated; starts_at: string } | null;
  // What a cancellation or no-show did to the voucher.
  outcome: "returned" | "forfeited" | null;
};

export type PortalVoucher = {
  // EFA-B-XXXX-XXXX
  code: string;
  // A ready code is assigned once it has a recipient.
  status: CorporateVoucherStatus;
  // null unless used; credited is wallet credit.
  used_reason:
    | "flown"
    | "late_cancellation"
    | "no_show"
    | "credited"
    | (string & {})
    | null;
  product: { key: string; name: Translated };
  kind: "experience" | "wallet_credit";
  // YYYY-MM-DD
  expires_on: string;
  // EFA-CO-00001
  order: string;
  recipient: {
    name: string;
    email: string;
    language: string | null;
    message: string | null;
    // YYYY-MM-DD
    send_on: string | null;
    sent_at: string | null;
  } | null;
  redeemed_at: string | null;
  booking: { reference: string; status: string; starts_at: string } | null;
};

export type PortalTeamMember = {
  user_id: number;
  name: string;
  email: string;
  mobile: string | null;
  role: "owner" | "member" | (string & {});
  joined_at: string | null;
  is_me: boolean;
};

export type ExtensionRequest = {
  id: number;
  status: "pending" | "approved" | "rejected" | (string & {});
  codes: string[];
  voucher_count: number;
  // All YYYY-MM-DD.
  current_expires_on: string | null;
  expires_on: string;
  approved_expires_on: string | null;
  reason: string | null;
  decision_reason: string | null;
  created_at: string;
};

export type RecipientsResult = {
  assigned: number;
  sent_now: number;
  scheduled: number;
};

type Envelope<T> = { success: boolean; message: string; data: T };

type Page<T> = Envelope<T[]> & {
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
};

export type PortalOverviewResponse = Envelope<{ overview: PortalOverview }>;
export type PortalVouchersResponse = Page<PortalVoucher>;
export type PortalInvoicesResponse = Page<Invoice>;
export type PortalTeamResponse = Envelope<{ team: PortalTeamMember[] }>;
export type ExtensionRequestsResponse = Page<ExtensionRequest>;
export type RecipientsResponse = Envelope<RecipientsResult>;
export type ResendVoucherResponse = Envelope<{ voucher: PortalVoucher }>;
