import {
  AboutIcon,
  BookingsIcon,
  CertificatesIcon,
  DocumentsIcon,
  GalleryIcon,
  HelpIcon,
  InvoicesIcon,
  NotificationsIcon,
  TermsIcon,
  WalletIcon,
} from "@/components/profile/account-icons";

export type AccountMenuItem = {
  key:
    | "bookings"
    | "wallet"
    | "certificates"
    | "documents"
    | "notifications"
    | "invoices"
    | "gallery"
    | "help"
    | "about"
    | "terms";
  icon: () => React.ReactNode;
  // Left out for sections that aren't built yet; the card is shown but
  // doesn't link anywhere.
  href?: string;
};

export const accountMenu: readonly AccountMenuItem[] = [
  { key: "bookings", icon: BookingsIcon },
  { key: "wallet", icon: WalletIcon, href: "/wallet" },
  { key: "certificates", icon: CertificatesIcon },
  { key: "documents", icon: DocumentsIcon },
  { key: "notifications", icon: NotificationsIcon },
  { key: "invoices", icon: InvoicesIcon },
  { key: "gallery", icon: GalleryIcon, href: "/gallery" },
  { key: "help", icon: HelpIcon, href: "/contact" },
  { key: "about", icon: AboutIcon, href: "/about" },
  { key: "terms", icon: TermsIcon, href: "/terms" },
];
