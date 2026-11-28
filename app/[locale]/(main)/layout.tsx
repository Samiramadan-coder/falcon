import type { Locale } from "@/i18n/routing";
import { getLocale } from "next-intl/server";
import Header from "@/components/main/header";
import Footer from "@/components/main/footer";
import { getActiveAnnouncement } from "@/lib/announcement";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = (await getLocale()) as Locale;
  const announcement = await getActiveAnnouncement(locale);

  // .has-announcement sets --announcement-h, which pushes the page down by
  // the bar's height so the fixed header doesn't cover it.
  return (
    <div className={announcement ? "has-announcement contents" : "contents"}>
      <Header announcement={announcement} />
      <main className="flex-1 pt-[var(--announcement-h,0px)]">{children}</main>
      <Footer />
    </div>
  );
}
