import type { Translated } from "@/types/fleet";

// Keys of SiteConfig["features"].
export type FeatureKey =
  | "hourlyFlights"
  | "selfFly"
  | "trialFlights"
  | "onlineBooking"
  | "academy"
  | "membership"
  | "events"
  | "gifts"
  | "giftRedeem"
  | "business"
  | "wallet"
  | "gallery"
  | "liveWeather"
  | "reviews"
  | "contactForm"
  | "quickBooking"
  // Card payment at the gateway (spec 020); off by default in the API, and
  // here until the API sends it. The real provider comes with EFA-112.
  | "cardPayments";

export type Feature = {
  enabled: boolean;
  // Shown in place of a disabled feature; null so far.
  title: Translated | null;
  message: Translated | null;
};

// An upload set in the dashboard.
export type SiteImage = { url: string };

// A link set in the dashboard. Hidden while its feature is disabled.
export type SiteLink = {
  label: Translated;
  href: string;
  feature: FeatureKey | null;
};

export type SiteButton = SiteLink & {
  style: "primary" | "secondary" | (string & {});
};

export type SiteContact = {
  // E.164, e.g. "+971543262721".
  phone: string;
  whatsapp: string | null;
  email: string;
  address: Translated;
  map_url: string | null;
  hours: Translated;
  // Always [] so far; tighten this once the API sends real values.
  social: unknown[];
};

// The tones the API accepts (config/site.php, announcement_tones). Keep the
// two in step: a tone added there needs a style in announcement-bar.tsx.
export type AnnouncementTone = "info" | "warning" | "promo";

// The bar above the header.
export type Announcement = {
  enabled: boolean;
  text: Translated;
  // Always null so far; a plain href or a labelled link are both handled.
  link: string | { href: string; label?: Translated | null } | null;
  tone: AnnouncementTone | (string & {});
  // ISO 8601, or null for no limit.
  starts_at: string | null;
  ends_at: string | null;
  dismissible: boolean;
  // enabled and inside the dates, as of generated_at.
  active: boolean;
};

// Keys of SiteConfig["page_headers"].
export type PageHeaderKey =
  | "fleet"
  | "trial-flights"
  | "academy"
  | "events"
  | "gallery"
  | "membership"
  | "gift"
  | "business"
  | "about"
  | "contact";

// A page heading set in the dashboard. Null fields fall back to ours.
export type PageHeader = {
  eyebrow: Translated | null;
  title: Translated | null;
  subtitle: Translated | null;
  // Always null so far.
  image: string | null;
};

// A page's metadata set in the dashboard. Only "home" so far.
export type PageSeo = {
  // Already includes the brand, so it replaces the layout's title template.
  title: Translated | null;
  description: Translated | null;
  // Always null so far.
  image: string | null;
};

// A home page section. The API sends them in display order; `type` picks
// the component and the rest is its content. Fields a type doesn't use are
// left out, and null ones fall back to ours.
export type HomeSection = {
  key: string;
  type:
    | "hero"
    | "quick_booking"
    | "weather"
    | "fleet"
    | "trial_routes"
    | "how_it_works"
    | "academy"
    | "membership"
    | "events"
    | "gift_wallet"
    | "proof"
    | "final_call"
    | (string & {});
  visible: boolean;
  feature: FeatureKey | null;
  eyebrow?: Translated | null;
  title?: Translated | null;
  subtitle?: Translated | null;
  buttons?: SiteButton[] | null;
  items?: {
    // Slugs, in display order.
    aircraft?: string[];
    routes?: string[];
    steps?: { title: Translated; body: Translated }[];
    stats?: { value: string; label: Translated }[];
  } | null;
  // The section's photo and its backdrop; null falls back to ours.
  image: SiteImage | null;
  background: SiteImage | null;
};

// GET /v1/site-config.
export type SiteConfig = {
  channel: string;
  features: Record<FeatureKey, Feature>;
  contact: SiteContact;
  navigation: {
    logo: string | null;
    header_links: SiteLink[];
    header_buttons: SiteButton[];
  };
  footer: {
    logo: string | null;
    tagline: Translated;
    columns: { title: Translated; links: SiteLink[] }[];
    legal_links: SiteLink[];
    copyright: Translated;
  };
  announcement: Announcement;
  page_headers: Partial<Record<PageHeaderKey, PageHeader>>;
  seo: Partial<Record<string, PageSeo>>;
  home_sections: HomeSection[];
  generated_at: string;
};

export type SiteConfigResponse = {
  success: boolean;
  message: string;
  data: SiteConfig;
};
