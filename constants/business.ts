import type { StaticImageData } from "next/image";
import sunriseDesert from "@/public/images/exp-sunrise-desert.png";
import paramotor from "@/public/images/fleet-paramotor.png";
import gyro from "@/public/images/fleet-gyro.png";
import type { Contact } from "@/lib/contact";
import type {
  CorporateCatalog,
  CorporateOrderStatus,
  CorporatePaymentMethod,
  CorporatePrice,
} from "@/types/corporate";

// The ways this total can be paid: the price's own list, or for a saved
// quote (whose price has none) the catalog's, without invoice below its
// minimum total.
export const openPaymentMethods = (
  price: CorporatePrice | null,
  catalog: CorporateCatalog,
): CorporatePaymentMethod[] => {
  if (price?.payment_methods) return price.payment_methods;
  if (!price) return catalog.payment_methods;
  return catalog.payment_methods.filter(
    (method) =>
      method !== "invoice" ||
      price.total.amount >= catalog.invoice_min_total.amount,
  );
};

// Each key maps to `Pages.ForBusiness.products.<key>.shortTitle`. Prices
// and the rest of the products come from the catalog.
export type HeroProductKey = "scenic" | "poweredParachute" | "gyrocopter";

// The three vouchers fanned out in the hero, back to front.
export const heroVouchers = [
  { product: "scenic", code: "EFA-2026-0147", image: sunriseDesert },
  { product: "poweredParachute", code: "EFA-2026-0148", image: paramotor },
  { product: "gyrocopter", code: "EFA-2026-0149", image: gyro },
] as const satisfies readonly {
  product: HeroProductKey;
  code: string;
  image: StaticImageData;
}[];

// Each key maps to `Pages.ForBusiness.steps.items.<key>`.
export const businessSteps = ["choose", "pay", "deliver", "track"] as const;

// Each key maps to `Pages.ForBusiness.useCases.items.<key>`.
export const businessUseCases = [
  "customers",
  "employees",
  "events",
  "vip",
] as const;

// Each key maps to `Pages.ForBusiness.print.features.<key>`.
export const printFeatures = ["logo", "qr", "box"] as const;

// The statuses the site words (`Pages.ForBusiness.order.status.<key>`);
// anything newer from the API shows the generic text.
const orderStatuses = [
  "pending_approval",
  "awaiting_payment",
  "paid",
  "issued",
  "printing",
  "ready",
  "out_for_delivery",
  "delivered",
  "cancelled",
] as const;

export const orderStatusKey = (status: CorporateOrderStatus) =>
  orderStatuses.find((item) => item === status) ?? "unknown";

export const businessRoutes = {
  build: "/business/build",
  checkout: "/business/checkout",
  checkoutPackage: (key: string) =>
    `/business/checkout?package=${encodeURIComponent(key)}`,
  checkoutQuote: (number: string) =>
    `/business/checkout?quote=${encodeURIComponent(number)}`,
  quotes: "/business/quotes",
  quote: (number: string) => `/business/quotes/${encodeURIComponent(number)}`,
  portal: "/business/portal",
  vouchers: "/business/portal/vouchers",
  cards: "/business/portal/cards",
  send: "/business/portal/send",
  // Opens the form on one person, for a voucher of this product.
  sendProduct: (key: string) =>
    `/business/portal/send?experience=${encodeURIComponent(key)}`,
  invoices: "/business/portal/invoices",
  company: "/business/portal/company",
  // Back to `url` (a path here) after editing.
  companyFrom: (url: string) =>
    `/business/portal/company?callbackUrl=${encodeURIComponent(url)}`,
  orders: "/business/portal/orders",
  order: (number: string) => `/business/orders/${encodeURIComponent(number)}`,
} as const;

// null when the dashboard has no WhatsApp number.
export const salesWhatsappHref = (contact: Contact, message: string) =>
  contact.links.whatsapp &&
  `${contact.links.whatsapp}?text=${encodeURIComponent(message)}`;

export const salesEmailHref = (contact: Contact, subject: string) =>
  `${contact.links.email}?subject=${encodeURIComponent(subject)}`;
