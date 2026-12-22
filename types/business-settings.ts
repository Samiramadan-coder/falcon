import type { Money, Translated } from "@/types/fleet";

// GET /v1/settings. Amounts are in minor units (fils), like the rest of the
// API: { amount: 20000, currency: "AED" } is AED 200.
export type BusinessSettings = {
  tax: {
    vat_rate_percent: number;
    prices_include_vat: boolean;
  };
  booking: {
    min_notice_hours: number;
    max_days_ahead: number;
    slot_minutes: number;
    min_duration_hours: number;
    max_duration_hours: number;
    check_in_minutes_before: number;
    payment_hold_minutes: number;
    pay_on_arrival: boolean;
    // The youngest a passenger may be, in whole years on the flight date
    // (lib/passenger-age.ts). 0 means no limit.
    min_passenger_age: number;
    // Passengers younger than this fly with a parent or guardian signing
    // the waiver for them. 0 means never.
    guardian_under_age: number;
    // Whether the site shows the age and weight limits to customers. The
    // minimum age is enforced either way.
    show_passenger_limits: boolean;
    // The heaviest passenger allowed, in kg. Shown only, never checked. 0
    // means no limit.
    max_passenger_weight_kg: number;
  };
  hours: {
    // "HH:mm" on the club's clock.
    open_time: string;
    close_time: string;
    // ISO weekdays: 1 is Monday, 7 is Sunday.
    operating_days: number[];
    // YYYY-MM-DD.
    closed_dates: string[];
  };
  cancellation: {
    full_refund_hours: number;
    late_refund_percent: number;
    free_reschedules: number;
    reschedule_min_hours: number;
    no_show_refund_percent: number;
    no_show_fee: Money;
    wallet_refund_hours: number;
    card_refund_business_days: number;
  };
  points: {
    earn_per_aed: number;
    points_per_aed: number;
    min_redeem_points: number;
    expiry_months: number;
    tiers: { key: string; name: Translated; min_points: number }[];
  };
  membership: {
    application_fee: Money;
    annual_fee: Money;
    renewal_fee: Money;
    grace_days: number;
    reminder_days: number[];
    renewal_window_days: number;
  };
  academy: {
    approval_fee: Money;
    max_installments: number;
    quiz_pass_percent: number;
  };
  events: {
    max_tickets_per_member: number;
    // Whether a paid event can be booked now and paid at the desk.
    pay_on_arrival: boolean;
  };
  gifts: {
    value_min: Money;
    value_max: Money;
    value_presets: Money[];
    validity_months: number;
    message_max_chars: number;
  };
  wallet: {
    topup_min: Money;
    topup_max: Money;
    topup_presets: Money[];
  };
  // The club's bank account, for course installments paid by bank transfer
  // (also printed on the corporate proforma).
  payments: {
    bank_transfer_enabled: boolean;
    bank_name: string;
    bank_account_name: string;
    bank_iban: string;
    bank_swift: string;
    bank_transfer_note_en: string | null;
    bank_transfer_note_ar: string | null;
  };
  weather: {
    recheck_hours: number[];
  };
};

export type BusinessSettingsResponse = {
  success: boolean;
  message: string;
  data: { settings: BusinessSettings };
};
