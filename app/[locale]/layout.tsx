import "@/app/globals.css";
import { Toaster } from "sonner";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSiteConfig } from "@/lib/site-config";
import { getTranslations } from "next-intl/server";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { getDirection, routing } from "@/i18n/routing";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { Big_Shoulders, Cairo, Hanken_Grotesk } from "next/font/google";
import OfflineBanner from "@/components/reusable/offline-banner";
import MotionProvider from "@/components/reusable/motion-provider";
import SiteConfigProvider from "@/components/reusable/site-config-provider";

const bigShoulders = Big_Shoulders({
  variable: "--font-heading",
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: false,
});

const hankenGrotex = Hanken_Grotesk({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: false,
});

// Neither font above has Arabic letters, so Arabic pages use Cairo for all
// their text (globals.css). Not preloaded: English pages don't need it.
const cairo = Cairo({
  variable: "--font-arabic",
  subsets: ["arabic"],
  display: "swap",
  preload: false,
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");

  return {
    title: { default: t("title"), template: `%s | ${t("title")}` },
    description: t("description"),
  };
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Shares its fetch with the header and footer (React cache).
  const config = await getSiteConfig();

  return (
    <html
      lang={locale}
      dir={getDirection(locale)}
      className={`${bigShoulders.variable} ${hankenGrotex.variable} ${cairo.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <NextIntlClientProvider>
          <SiteConfigProvider
            value={
              config && {
                features: config.features,
                contact: config.contact,
                page_headers: config.page_headers,
              }
            }
          >
            <NuqsAdapter>
              <MotionProvider>{children}</MotionProvider>
            </NuqsAdapter>
          </SiteConfigProvider>
          <Toaster />
          <OfflineBanner />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
