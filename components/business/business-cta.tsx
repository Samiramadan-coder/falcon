import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getContact } from "@/lib/contact";
import desertSunset from "@/public/images/exp-desert-sunset.png";
import { businessRoutes, salesWhatsappHref } from "@/constants/business";
import PillLink from "@/components/reusable/pill-link";

export default async function BusinessCta() {
  const locale = (await getLocale()) as Locale;
  const [t, contact] = await Promise.all([
    getTranslations(),
    getContact(locale),
  ]);
  const whatsappHref = salesWhatsappHref(
    contact,
    t("Pages.ForBusiness.sales.whatsappMessage"),
  );

  return (
    <section className="relative flex min-h-95 overflow-hidden rounded-[36px] border border-border md:min-h-105">
      <Image
        src={desertSunset}
        alt=""
        fill
        sizes="(min-width: 1328px) 1328px, 100vw"
        placeholder="blur"
        className="object-cover rtl:-scale-x-100"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-r from-background/95 via-background/60 to-background/10 rtl:bg-linear-to-l"
      />

      <div className="relative flex w-full max-w-160 flex-col items-start justify-center gap-6 p-6 md:p-14">
        <h2 className="text-balance font-big-shoulders text-[48px] font-extrabold leading-[0.92] md:text-[80px] rtl:leading-[1.15] rtl:md:text-[64px]">
          {t("Pages.ForBusiness.cta.title")}
        </h2>
        <p className="max-w-115 text-pretty text-[18px] leading-relaxed text-foreground-2">
          {t("Pages.ForBusiness.cta.description")}
        </p>

        <div className="flex flex-wrap gap-3">
          <PillLink href={businessRoutes.build}>
            {t("Pages.ForBusiness.cta.build")}
          </PillLink>
          {whatsappHref && (
            <PillLink href={whatsappHref} variant="ghost" external>
              {t("Pages.ForBusiness.cta.sales")}
            </PillLink>
          )}
        </div>
      </div>
    </section>
  );
}
