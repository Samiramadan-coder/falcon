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
