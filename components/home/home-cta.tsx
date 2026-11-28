import Image from "next/image";
import * as motion from "motion/react-client";
import { getLocale, getTranslations } from "next-intl/server";
import { getFeatureCheck } from "@/lib/site-config";
import { fadeUp } from "@/lib/motion";
import type { Locale } from "@/i18n/routing";
import { getContact } from "@/lib/contact";
import PillLink from "@/components/reusable/pill-link";
import runway from "@/public/images/hz-runway.jpg";

export default async function HomeCta() {
  const locale = (await getLocale()) as Locale;
  const [t, enabled, contact] = await Promise.all([
    getTranslations(),
    getFeatureCheck(),
    getContact(locale),
  ]);
  const ltr = (chunks: React.ReactNode) => (
    <span dir="ltr" className="inline-block">
      {chunks}
    </span>
  );

  return (
    <section
      id="book"
      className="relative flex h-115 scroll-mt-24 items-end overflow-hidden rounded-[36px] border border-border"
    >
      <Image
        src={runway}
        alt=""
        fill
        sizes="(min-width: 1328px) 1328px, 100vw"
        placeholder="blur"
        className="object-cover object-[50%_60%]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-t from-background/95 via-background/40 to-transparent"
      />

      <motion.div
        {...fadeUp()}
        className="relative flex w-full flex-col gap-6 p-6 md:flex-row md:items-end md:justify-between md:gap-10 md:p-14"
      >
        <h2 className="text-balance font-big-shoulders text-[60px] font-extrabold leading-[0.88] md:text-[120px] rtl:leading-[1.1] rtl:md:text-[96px]">
          {t.rich("Pages.Home.cta.title", { time: ltr })}
        </h2>
        <div className="flex flex-wrap gap-3 md:shrink-0">
          {enabled("hourlyFlights") && (
            <PillLink href="/fleet">{t("Pages.Home.cta.book")}</PillLink>
          )}
          <a
            href={contact.links.phone}
            className="inline-flex items-center justify-center whitespace-nowrap rounded-full border border-foreground/35 px-6 py-3.25 text-[15px] font-bold transition-colors hover:bg-foreground/10"
          >
            {t.rich("Pages.Home.cta.call", {
              phone: contact.phone,
              ltr: (chunks) => (
                <span dir="ltr" className="ms-1">
                  {chunks}
                </span>
              ),
            })}
          </a>
        </div>
      </motion.div>
    </section>
  );
}
