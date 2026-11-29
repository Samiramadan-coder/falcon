import { Navigation } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getContact } from "@/lib/contact";
import { contactLinks } from "@/constants/contact";
import * as motion from "motion/react-client";
import { fadeUp } from "@/lib/motion";

export default async function ContactMap() {
  const locale = (await getLocale()) as Locale;
  const [t, contact] = await Promise.all([
    getTranslations(),
    getContact(locale),
  ]);

  return (
    <section className="flex flex-col gap-6">
      <motion.div
        {...fadeUp()}
        className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <h2 className="font-big-shoulders text-[44px] font-extrabold leading-[0.95] md:text-[64px] rtl:leading-[1.15] rtl:md:text-[52px]">
          {t("Pages.Contact.map.title")}
        </h2>

        <a
          href={contact.links.map ?? contactLinks.directions}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-13 items-center justify-center gap-2 self-start rounded-full bg-primary px-8 text-[17px] font-bold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Navigation className="size-5" aria-hidden="true" />
          {t("Pages.Contact.map.directions")}
          <span className="sr-only">{t("Pages.Contact.opensInNewTab")}</span>
        </a>
      </motion.div>

      <motion.div
        {...fadeUp(0.15)}
        className="overflow-hidden rounded-[26px] border border-border"
      >
        <iframe
          title={t("Pages.Contact.map.iframeTitle")}
          src={contact.links.mapEmbed ?? contactLinks.mapEmbed}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="block h-90 w-full md:h-115"
        />
      </motion.div>
    </section>
  );
}
