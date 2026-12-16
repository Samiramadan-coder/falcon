import type { Locale } from "@/i18n/routing";
import type { Money, Translated } from "@/types/fleet";
import type { Checkout } from "@/types/wallet";

// GET /v1/events?when=; leaving it out returns every event.
export type EventWhen = "upcoming" | "past";

// GET /v1/events?type=; leaving it out returns free and paid events.
export type EventType = "free" | "paid";

// An event from GET /v1/events.
export type ClubEvent = {
  id: number;
  // The URL slug, e.g. "desert-fly-in".
  slug: string;
  name: Translated;
  description: Translated;
  // ISO 8601 with the UAE offset, e.g. "2026-11-30T16:00:00+04:00".
  starts_at: string;
  ends_at: string;
  location: Translated;
  capacity: number;
  spots_left: number;
  is_free: boolean;
  // 0 for free events.
  price: Money;
  max_tickets_per_member: number;
  agenda: {
    // "HH:mm", local time.
    time: string;
    title: Translated;
  }[];
  included: Translated[];
  audience: Translated;
  images: {
    id: number;
    url: string;
    caption: Record<Locale, string | null>;
    sort_order: number;
  }[];
  sort_order: number;
  archived: boolean;
  updated_at: string;
};

export type EventListResponse = {
  success: boolean;
  message: string;
  data: { events: ClubEvent[] };
};

// An event from GET /v1/events/{key}, where key is the id or the slug. Same
// shape as a list item.
export type EventResponse = {
  success: boolean;
  message: string;
  data: { event: ClubEvent };
};

// ---- Registrations and tickets (Customer → Events, spec 022) ----

type Envelope<T> = { success: boolean; message: string; data: T };

type PageMeta = {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
};

// The event as a registration or ticket carries it.
export type RegistrationEvent = Pick<
  ClubEvent,
  "id" | "slug" | "name" | "starts_at" | "ends_at" | "location"
>;

export type RegistrationStatus = "pending_payment" | "confirmed" | "cancelled";

// pending while the card payment is open.
export type TicketStatus = "pending" | "active" | "cancelled";

export type EventPaymentMethod =
  | "free"
  | "wallet"
  | "online"
  | "pay_on_arrival"
  | "cash"
  | "card_terminal"
  | "bank_transfer";

// A ticket inside a registration.
export type RegistrationTicket = {
  // e.g. "EFA-EV-00001-1".
  code: string;
  status: TicketStatus | (string & {});
  attendee_name: string;
  // The text to draw as a QR code (EFA-EV:{code}:{token}); only while the
  // ticket is active, else null.
  qr: string | null;
  checked_in_at: string | null;
};

// A card checkout at the gateway, the same as the wallet's.
export type EventCheckout = Checkout;

// GET /v1/me/event-registrations/{reference} and friends.
export type EventRegistration = {
  // e.g. "EFA-EV-00001".
  reference: string;
  status: RegistrationStatus | (string & {});
  cancel_reason:
    | "customer"
    | "payment_timeout"
    | "account_deleted"
    | (string & {})
    | null;
  event: RegistrationEvent;
  quantity: number;
  tickets: RegistrationTicket[];
  price: {
    lines: {
      key: string;
      label: Translated;
      quantity: number;
      unit_price: Money;
      amount: Money;
    }[];
    unit_price: Money;
    subtotal: Money;
    vat: Money;
    total: Money;
    vat_rate_percent: number;
    prices_include_vat: boolean;
  };
  payment: {
    method: EventPaymentMethod | (string & {});
    status: "free" | "unpaid" | "paid" | (string & {});
    paid_at: string | null;
  };
  // The tax invoice number, once paid.
  invoice: string | null;
  // While pending_payment.
  checkout: EventCheckout | null;
  cancelled_at: string | null;
  created_at: string;
};

// POST /v1/events/{key}/registrations. checkout is the card checkout to
// open, else null.
export type RegisterResponse = Envelope<{
  registration: EventRegistration;
  checkout: EventCheckout | null;
}>;

export type RegistrationResponse = Envelope<{
  registration: EventRegistration;
}>;

export type RegistrationsResponse = Envelope<EventRegistration[]> & {
  meta: PageMeta;
};

// GET /v1/me/tickets: a pending or active ticket of my registrations.
export type MyTicket = RegistrationTicket & {
  event: RegistrationEvent;
  registration: {
    reference: string;
    status: RegistrationStatus | (string & {});
    payment_status: string;
    payment_method: string;
  };
};

export type MyTicketsResponse = Envelope<MyTicket[]> & { meta: PageMeta };

// POST /v1/me/event-registrations/{reference}/checkout.
export type EventCheckoutResponse = Envelope<{ checkout: EventCheckout }>;
