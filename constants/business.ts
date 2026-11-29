import type { StaticImageData } from "next/image";
import sunriseDesert from "@/public/images/exp-sunrise-desert.png";
import paramotor from "@/public/images/fleet-paramotor.png";
import gyro from "@/public/images/fleet-gyro.png";
import lightSport from "@/public/images/fleet-lsa.png";
import desertSunset from "@/public/images/exp-desert-sunset.png";
import type { Contact } from "@/lib/contact";

// VAT comes from the dashboard (BusinessSettings.tax); the corporate rules
// below aren't in /v1/settings yet.
export const corporateConfig = {
  minimumOrder: 10,
  customOrderThreshold: 500,
  // Ascending; the highest tier an order reaches applies.
  discountTiers: [
    { minVouchers: 25, percent: 5 },
    { minVouchers: 100, percent: 10 },
    { minVouchers: 250, percent: 15 },
  ],
  validityMonths: { short: 6, long: 12 },
  companyLogoFeeAed: 500,
  printedCard: { feeAed: 15, leadWorkingDays: 5 },
} as const;

// Each key maps to `Pages.ForBusiness.products.<key>`.
export type CorporateProductKey =
  "scenic" | "poweredParachute" | "gyrocopter" | "lightSport" | "walletCredit";

export const corporateProducts: Record<
  CorporateProductKey,
  { unitPriceAed: number; image: StaticImageData }
> = {
  scenic: { unitPriceAed: 550, image: sunriseDesert },
  poweredParachute: { unitPriceAed: 450, image: paramotor },
  gyrocopter: { unitPriceAed: 500, image: gyro },
  lightSport: { unitPriceAed: 600, image: lightSport },
  walletCredit: { unitPriceAed: 250, image: desertSunset },
};

// Each key maps to `Pages.ForBusiness.packages.items.<key>`.
export const corporatePackages = [
  {
    key: "starter",
    featured: false,
    items: [{ product: "scenic", quantity: 25 }],
  },
  {
    key: "business",
    featured: true,
    items: [
      { product: "scenic", quantity: 60 },
      { product: "poweredParachute", quantity: 25 },
      { product: "gyrocopter", quantity: 15 },
    ],
  },
  {
    key: "enterprise",
    featured: false,
    items: [
      { product: "scenic", quantity: 150 },
      { product: "poweredParachute", quantity: 50 },
      { product: "gyrocopter", quantity: 30 },
      { product: "lightSport", quantity: 20 },
    ],
  },
] as const satisfies readonly {
  key: string;
  featured: boolean;
  items: readonly { product: CorporateProductKey; quantity: number }[];
}[];

export type CorporatePackage = (typeof corporatePackages)[number];

// The three vouchers fanned out in the hero, back to front.
export const heroVouchers = [
  { product: "scenic", code: "EFA-2026-0147" },
  { product: "poweredParachute", code: "EFA-2026-0148" },
  { product: "gyrocopter", code: "EFA-2026-0149" },
] as const satisfies readonly { product: CorporateProductKey; code: string }[];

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

// Each key maps to `Pages.ForBusiness.faq.items.<key>`.
export const businessFaq = [
  "validity",
  "booking",
  "weather",
  "licence",
  "extension",
  "invoice",
] as const;

// TODO: these routes are not built yet.
export const businessRoutes = {
  build: "/business/build",
  checkout: "/business/checkout",
} as const;

// null when the dashboard has no WhatsApp number.
export const salesWhatsappHref = (contact: Contact, message: string) =>
  contact.links.whatsapp &&
  `${contact.links.whatsapp}?text=${encodeURIComponent(message)}`;

export const salesEmailHref = (contact: Contact, subject: string) =>
  `${contact.links.email}?subject=${encodeURIComponent(subject)}`;
