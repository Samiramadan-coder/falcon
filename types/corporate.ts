import type { Money, Translated } from "@/types/fleet";

// Corporate vouchers (EFA-61): GET /v1/corporate/catalog, POST
// /v1/corporate/price, quotes, company and orders. Amounts are in fils.

export type CorporateDelivery = "digital" | "email" | "printed";

export type CorporatePaymentMethod = "card" | "bank_transfer" | "invoice";

export type CorporateProduct = {
  // e.g. "scenic_flight", "lsa", "wallet_500".
  key: string;
  name: Translated;
  description: Translated;
  kind: "experience" | "wallet_credit";
  price: Money;
};

export type CorporatePackageLine = { product: string; quantity: number };

export type CorporateCatalogPackage = {
  key: string;
  name: Translated;
  description: Translated;
  featured: boolean;
  lines: CorporatePackageLine[];
  // Today's public price with the default options (no logo, by email).
  voucher_count: number;
  discount_percent: number;
  total: Money;
  per_voucher: Money;
  next_tier: CorporateNextTier | null;
};

// A volume discount: `percent` off once an order reaches `min_quantity`
// vouchers that count toward it.
export type CorporateTier = { min_quantity: number; percent: number };

export type CorporateNextTier = CorporateTier & { missing: number };

export type CorporateCatalog = {
  products: CorporateProduct[];
  packages: CorporateCatalogPackage[];
  min_order_quantity: number;
  large_order_quantity: number;
  // Ascending; the highest tier an order reaches applies.
  tiers: CorporateTier[];
  // One-time, per order.
  logo_fee: Money;
  print_fee_per_card: Money;
  // Working days to print the cards.
  print_ready_days: number;
  delivery_fee: Money;
  validity_months_options: number[];
  default_validity_months: number;
  deliveries: CorporateDelivery[];
  payment_methods: CorporatePaymentMethod[];
  invoice_min_total: Money;
  quote_validity_days: number;
  vat_rate_percent: number;
  // The terms the customer accepts; empty until the dashboard has them.
  terms: Translated;
};

export type CorporatePriceLine = {
  product: string;
  kind: "experience" | "wallet_credit";
  name: Translated;
  quantity: number;
  unit_price: Money;
  amount: Money;
  // False for lines the volume discount does not apply to (wallet credit).
  discounted: boolean;
};

export type CorporateFee = {
  key: "logo" | "printing" | "delivery" | (string & {});
  label: Translated;
  quantity: number;
  unit_price: Money;
  amount: Money;
};

// The one pricing function (POST /corporate/price); orders and quotes carry
// the same object. Nothing is worked out in the browser.
export type CorporatePrice = {
  lines: CorporatePriceLine[];
  voucher_count: number;
  // Vouchers that count toward volume discounts (wallet credits do not).
  counted_quantity: number;
  discount_percent: number;
  subtotal: Money;
  discount: Money;
  fees: CorporateFee[];
  fees_total: Money;
  vat: Money;
  total: Money;
  vat_rate_percent: number;
  prices_include_vat: boolean;
  minimum: { quantity: number; met: boolean; missing: number };
  next_tier: CorporateNextTier | null;
  requires_approval: boolean;
  validity_months: number;
  logo: boolean;
  delivery: CorporateDelivery;
  // Only from POST /corporate/price: a saved quote's price has none (see
  // openPaymentMethods).
  payment_methods?: CorporatePaymentMethod[];
};

// What the pricing function takes; also the checkout draft.
export type CorporateOrderInput = {
  lines: CorporatePackageLine[];
  validity_months: number;
  logo: boolean;
  delivery: CorporateDelivery;
};

export type CorporateQuote = {
  // EFA-Q-00001
  number: string;
  price: CorporatePrice;
  company_name: string;
  contact_name: string;
  contact_email: string;
  // YYYY-MM-DD
  valid_until: string;
  expired: boolean;
  // Carries a private token, so the PDF opens without signing in.
  pdf_url: string;
};

export type CorporateCompany = {
  id: number;
  name: string;
  trade_licence_number: string | null;
  trn: string | null;
  address: string | null;
  city: string | null;
  contact_name: string | null;
  email: string | null;
  phone: string | null;
  credit_limit: Money | null;
  on_hold: boolean;
  // Null until a logo is uploaded. Needs the customer's token: show
  // /api/business/company/logo instead.
  logo_url: string | null;
  members: { user_id: number; role: "owner" | "member" | (string & {}) }[];
};

export type CorporateOrderStatus =
  | "pending_approval"
  | "awaiting_payment"
  | "paid"
  | "issued"
  | "printing"
  | "ready"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | (string & {});

export type CorporateOrder = {
  // EFA-CO-00001
  number: string;
  status: CorporateOrderStatus;
  company: { id: number; name: string; trn: string | null; address: string | null };
  quote_number: string | null;
  payment_method: CorporatePaymentMethod;
  // Where printed cards go; the rest are null for digital and email.
  delivery: {
    method: CorporateDelivery;
    address: string | null;
    contact_name: string | null;
    phone: string | null;
  } | null;
  price: CorporatePrice;
  total: Money;
  paid: Money;
  balance: Money;
  approval: {
    required: boolean;
    reason: "large_order" | "invoice" | null;
    approved_at: string | null;
  } | null;
  // Invoice orders: when the payment falls due.
  due_on: string | null;
  checkout: { id: number; url: string | null; status: string } | null;
  // The tax invoice's number, once paid in full.
  invoice: string | null;
  cancelled: { at: string; reason: string | null } | null;
  proforma_url: string | null;
  vouchers_url: string | null;
  voucher_count: number;
  created_at: string;
};

export type CorporateVoucherStatus =
  | "ready"
  | "booked"
  | "used"
  | "void"
  // A ready code past expires_on.
  | "expired"
  | (string & {});

// One code of an issued order (GET /v1/corporate/orders/{number}/vouchers).
export type CorporateVoucher = {
  // EFA-B-XXXX-XXXX
  code: string;
  product: { key: string; name: Translated };
  kind: "experience" | "wallet_credit";
  status: CorporateVoucherStatus;
  // YYYY-MM-DD
  expires_on: string;
};

export type CorporateCompanyDetails = {
  name: string;
  trade_licence_number?: string;
  trn?: string;
  address?: string;
  city?: string;
  contact_name?: string;
  email?: string;
  phone?: string;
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

export type CorporateCatalogResponse = Envelope<CorporateCatalog>;
export type CorporatePriceResponse = Envelope<{ price: CorporatePrice }>;
export type CorporateQuoteResponse = Envelope<{ quote: CorporateQuote }>;
export type CorporateQuotesResponse = Page<CorporateQuote>;
export type CorporateCompanyResponse = Envelope<{ company: CorporateCompany }>;
export type CorporateOrderResponse = Envelope<{ order: CorporateOrder }>;
export type CorporateOrdersResponse = Page<CorporateOrder>;
export type CorporateVouchersResponse = Page<CorporateVoucher>;
