import {
  HelpIcon,
  AboutIcon,
  TermsIcon,
  WalletIcon,
  GalleryIcon,
  BookingsIcon,
  InvoicesIcon,
  DocumentsIcon,
  CertificatesIcon,
  NotificationsIcon,
} from "@/components/more/account-icons";
import type { FeatureKey } from "@/types/site-config";

export type AccountMenuItem = {
  key:
    | "bookings"
    | "wallet"
    | "certificates"
    | "documents"
    | "notifications"
    | "invoices"
    | "profile"
    | "gallery"
    | "help"
    | "about"
    | "terms";
  icon: () => React.ReactNode;
  href?: string;
  // Hidden while this feature is switched off in the dashboard.
  feature?: FeatureKey;
};

export const accountMenu: readonly AccountMenuItem[] = [
  { key: "bookings", icon: BookingsIcon, href: "/my-bookings" },
  { key: "wallet", icon: WalletIcon, href: "/wallet", feature: "wallet" },
  { key: "certificates", icon: CertificatesIcon },
  { key: "documents", icon: DocumentsIcon },
  { key: "notifications", icon: NotificationsIcon },
  { key: "invoices", icon: InvoicesIcon },
  { key: "profile", icon: InvoicesIcon, href: "/profile" },
  { key: "gallery", icon: GalleryIcon, href: "/gallery", feature: "gallery" },
  { key: "help", icon: HelpIcon, href: "/contact" },
  { key: "about", icon: AboutIcon, href: "/about" },
  { key: "terms", icon: TermsIcon, href: "/legal/terms" },
];
