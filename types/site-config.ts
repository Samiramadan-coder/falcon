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
  | "quickBooking";

export type Feature = {
  enabled: boolean;
  // Shown in place of a disabled feature; null so far.
  title: Translated | null;
  message: Translated | null;
};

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

// GET /v1/site-config. Only the parts the site reads so far are typed;
// home_sections, page_headers, seo and announcement come later.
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
  generated_at: string;
};

export type SiteConfigResponse = {
  success: boolean;
  message: string;
  data: SiteConfig;
};
