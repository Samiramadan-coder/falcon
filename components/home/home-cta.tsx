import * as motion from "motion/react-client";
import { getLocale, getTranslations } from "next-intl/server";
import { fadeUp } from "@/lib/motion";
import type { Locale } from "@/i18n/routing";
import { getContact } from "@/lib/contact";
import HomeButtons from "./home-buttons";
import type { HomeSectionContent } from "@/lib/home-sections";
import DashboardImage from "@/components/reusable/dashboard-image";
import LtrNumbers from "@/components/reusable/ltr-numbers";
import { getFeatures } from "@/lib/site-config";

// The dashboard's final_call: its title and buttons, plus our call button.
export default async function HomeCta({
  section,
}: {
  section?: HomeSectionContent;
}) {
  const locale = (await getLocale()) as Locale;
  const [t, contact, { onlyOn }] = await Promise.all([
    getTranslations(),
    getContact(locale),
    getFeatures(),
  ]);
  // The call button always stays, so the row is never empty.
  const buttons = onlyOn(
    section?.buttons ?? [
      { href: "/fleet", label: t("Pages.Home.cta.book"), style: "primary" },
    ],
  );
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
      <DashboardImage
        image={section?.background ?? section?.image}
        alt=""
        placeholderIcon={false}
        sizes="(min-width: 1328px) 1328px, 100vw"
        className="object-cover object-[50%_60%]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-t from-background/95 via-background/40 to-transparent"
      />

      <motion.div
        {...fadeUp()}
        className="relative flex w-full flex-col gap-6 p-6 md:gap-8 md:p-12 xl:flex-row xl:items-end xl:justify-between xl:gap-10 xl:p-14"
      >
        <h2 className="text-balance font-big-shoulders text-[60px] font-extrabold leading-[0.88] md:text-[96px] xl:text-[120px] rtl:leading-[1.1] rtl:md:text-[80px] rtl:xl:text-[96px]">
          {section?.title ? (
            <LtrNumbers text={section.title} />
          ) : (
            t.rich("Pages.Home.cta.title", { time: ltr })
          )}
        </h2>
        <div className="flex flex-wrap gap-3 xl:shrink-0">
          <HomeButtons buttons={buttons} />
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
