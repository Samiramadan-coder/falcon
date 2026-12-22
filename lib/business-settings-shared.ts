import type { Money } from "@/types/fleet";
import type { BusinessSettings } from "@/types/business-settings";

// Shared by the server (lib/business-settings.ts) and the client provider.

const aed = (dirhams: number): Money => ({
  amount: dirhams * 100,
  currency: "AED",
});

// Used while the API is down, so prices and limits still show. Mirrors the
// dashboard's values as of EFA launch; the API always wins when it answers.
export const DEFAULT_BUSINESS_SETTINGS: BusinessSettings = {
  tax: { vat_rate_percent: 5, prices_include_vat: false },
  booking: {
    min_notice_hours: 2,
    max_days_ahead: 60,
    slot_minutes: 60,
    min_duration_hours: 1,
    max_duration_hours: 4,
    check_in_minutes_before: 30,
    payment_hold_minutes: 10,
    pay_on_arrival: true,
    // No age check in the browser while the API is down; POST /v1/bookings
    // still applies the dashboard's.
    min_passenger_age: 0,
    guardian_under_age: 18,
    // Hidden while the API is down.
    show_passenger_limits: false,
    max_passenger_weight_kg: 0,
  },
  hours: {
    open_time: "06:00",
    close_time: "19:00",
    operating_days: [1, 2, 3, 4, 6, 7],
    closed_dates: [],
  },
  cancellation: {
    full_refund_hours: 24,
    late_refund_percent: 0,
    free_reschedules: 1,
    reschedule_min_hours: 24,
    no_show_refund_percent: 0,
    no_show_fee: aed(0),
    wallet_refund_hours: 24,
    card_refund_business_days: 7,
  },
  points: {
    earn_per_aed: 1,
    points_per_aed: 100,
    min_redeem_points: 500,
    expiry_months: 12,
    tiers: [
      { key: "silver", name: { en: "Silver", ar: "فضي" }, min_points: 0 },
      { key: "gold", name: { en: "Gold", ar: "ذهبي" }, min_points: 5000 },
      {
        key: "platinum",
        name: { en: "Platinum", ar: "بلاتيني" },
        min_points: 15000,
      },
    ],
  },
  membership: {
    application_fee: aed(200),
    annual_fee: aed(1500),
    renewal_fee: aed(1000),
    grace_days: 0,
    reminder_days: [30, 14, 3],
    renewal_window_days: 60,
  },
  academy: {
    approval_fee: aed(200),
    max_installments: 4,
    quiz_pass_percent: 80,
  },
  events: { max_tickets_per_member: 10, pay_on_arrival: false },
  gifts: {
    value_min: aed(100),
    value_max: aed(10000),
    value_presets: [aed(250), aed(500), aed(1000)],
    validity_months: 12,
    message_max_chars: 200,
  },
  wallet: {
    topup_min: aed(100),
    topup_max: aed(10000),
    topup_presets: [aed(100), aed(250), aed(500), aed(1000)],
  },
  // No bank details while the API is down, so no transfer is offered.
  payments: {
    bank_transfer_enabled: false,
    bank_name: "",
    bank_account_name: "",
    bank_iban: "",
    bank_swift: "",
    bank_transfer_note_en: null,
    bank_transfer_note_ar: null,
  },
  weather: { recheck_hours: [24, 3, 1] },
};

// Minor units to whole dirhams, for the parts of the site that still count
// in AED (gift form, membership copy): 20000 → 200.
export const toAed = (money: Money) => money.amount / 100;

// The VAT rate as a fraction: 5 → 0.05.
export const vatRate = (settings: BusinessSettings) =>
  settings.tax.vat_rate_percent / 100;

// What the customer pays for a price in AED: VAT added unless the dashboard's
// prices already include it. Rounded to fils.
export const withVat = (amount: number, settings: BusinessSettings) =>
  settings.tax.prices_include_vat
    ? amount
    : Math.round(amount * (1 + vatRate(settings)) * 100) / 100;

// The weekdays the club is closed, as Date#getDay() numbers (0 is Sunday).
// The API lists the open ones as ISO weekdays (7 is Sunday).
export function closedWeekdays(settings: BusinessSettings): number[] {
  const open = new Set(settings.hours.operating_days.map((day) => day % 7));
  return [0, 1, 2, 3, 4, 5, 6].filter((day) => !open.has(day));
}
