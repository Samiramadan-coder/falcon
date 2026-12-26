import {
  HelpIcon,
  AboutIcon,
  TermsIcon,
  WalletIcon,
  GiftsIcon,
  GalleryIcon,
  BookingsIcon,
  TicketsIcon,
  InvoicesIcon,
  DocumentsIcon,
  CertificatesIcon,
  NotificationsIcon,
  MembershipIcon,
  CoursesIcon,
} from "@/components/more/account-icons";

export type AccountMenuItem = {
  key:
    | "membership"
    | "bookings"
    | "tickets"
    | "courses"
    | "wallet"
    | "gifts"
    | "businessPortal"
    | "certificates"
    | "documents"
    | "notifications"
    | "invoices"
    | "refunds"
    | "profile"
    | "gallery"
    | "help"
    | "about"
    | "terms"
    | "privacy"
    | "cancellation"
    | "waiver";
  icon: () => React.ReactNode;
  // Hidden while this page is switched off in the dashboard
  // (routeFeatures); the member's own records (personalRoutes) never are.
  href?: string;
};

// Leads the menu for anyone without an active membership (AccountMenu).
export const membershipMenuItem: AccountMenuItem = {
  key: "membership",
  icon: MembershipIcon,
  href: "/membership",
};

// Only for customers whose company has ordered vouchers (AccountMenu).
export const businessPortalMenuItem: AccountMenuItem = {
  key: "businessPortal",
  icon: InvoicesIcon,
  href: "/business/portal",
};

export const accountMenu: readonly AccountMenuItem[] = [
  { key: "bookings", icon: BookingsIcon, href: "/my-bookings" },
  { key: "tickets", icon: TicketsIcon, href: "/tickets" },
  { key: "courses", icon: CoursesIcon, href: "/my-courses" },
  { key: "wallet", icon: WalletIcon, href: "/wallet" },
  { key: "gifts", icon: GiftsIcon, href: "/my-gifts" },
  { key: "certificates", icon: CertificatesIcon, href: "/more/certificates" },
  { key: "documents", icon: DocumentsIcon, href: "/more/documents" },
  { key: "notifications", icon: NotificationsIcon, href: "/notifications" },
  { key: "invoices", icon: InvoicesIcon, href: "/invoices" },
  { key: "refunds", icon: WalletIcon, href: "/refunds" },
  { key: "profile", icon: InvoicesIcon, href: "/profile" },
  { key: "gallery", icon: GalleryIcon, href: "/gallery" },
  { key: "help", icon: HelpIcon, href: "/contact" },
  { key: "about", icon: AboutIcon, href: "/about" },
  { key: "terms", icon: TermsIcon, href: "/legal/terms" },
  { key: "privacy", icon: TermsIcon, href: "/legal/privacy" },
  { key: "cancellation", icon: TermsIcon, href: "/legal/cancellation" },
  { key: "waiver", icon: TermsIcon, href: "/legal/waiver" },
];
