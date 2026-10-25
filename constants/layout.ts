export const navLinks = [
  { href: "/", labelKey: "home" },
  { href: "/fleet", labelKey: "fleet" },
  { href: "/trial-flights", labelKey: "trialFlights" },
  { href: "/academy", labelKey: "academy" },
  { href: "/membership", labelKey: "membership" },
  { href: "/events", labelKey: "events" },
  { href: "/gift-a-flight", labelKey: "giftAFlight" },
  { href: "/for-business", labelKey: "forBusiness" },
  { href: "/about", labelKey: "about" },
  { href: "/contact", labelKey: "contact" },
] as const;

export type NavLinkItem = {
  href: string;
  labelKey: (typeof navLinks)[number]["labelKey"];
};

// Footer labels are full message keys because they mix Header and Footer namespaces.
export const footerLinks = {
  explore: [
    { href: "/", labelKey: "Header.home" },
    { href: "/fleet", labelKey: "Header.fleet" },
    { href: "/trial-flights", labelKey: "Header.trialFlights" },
    { href: "/academy", labelKey: "Header.academy" },
    { href: "/membership", labelKey: "Header.membership" },
  ],
  more: [
    { href: "/events", labelKey: "Header.events" },
    { href: "/gift-a-flight", labelKey: "Header.giftAFlight" },
    { href: "/for-business", labelKey: "Header.forBusiness" },
    { href: "/about", labelKey: "Header.about" },
    { href: "/contact", labelKey: "Header.contact" },
    { href: "/wallet", labelKey: "Footer.wallet" },
    { href: "/gallery", labelKey: "Footer.gallery" },
  ],
  legal: [
    { href: "/terms", labelKey: "Footer.terms" },
    { href: "/privacy", labelKey: "Footer.privacy" },
    { href: "/refund-policy", labelKey: "Footer.refundPolicy" },
    { href: "/liability-waiver", labelKey: "Footer.liabilityWaiver" },
  ],
} as const;

export const contactInfo = {
  phone: "+971 54 326 2721",
  email: "info@emiratesfalcons.ae",
} as const;

// TODO: replace the Threads placeholder with the real profile URL.
export const socialLinks = [
  {
    platform: "instagram",
    label: "Instagram",
    href: "https://instagram.com/emiratesfalcons",
  },
  {
    platform: "tiktok",
    label: "TikTok",
    href: "https://tiktok.com/@emiratesfalcons",
  },
  { platform: "threads", label: "Threads", href: "#" },
  {
    platform: "youtube",
    label: "YouTube",
    href: "https://youtube.com/@emiratesfalcons",
  },
  {
    platform: "linkedin",
    label: "LinkedIn",
    href: "https://linkedin.com/company/emiratesfalcons",
  },
] as const;

export type SocialPlatform = (typeof socialLinks)[number]["platform"];
