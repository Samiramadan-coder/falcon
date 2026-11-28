import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { getFeatureCheck } from "@/lib/site-config";
import PillLink from "@/components/reusable/pill-link";
import * as motion from "motion/react-client";
import { fadeUp } from "@/lib/motion";
import runway from "@/public/images/hz-runway.jpg";

export default async function AboutCta() {
  const [t, enabled] = await Promise.all([
    getTranslations(),
    getFeatureCheck(),
  ]);

  return (
    <section className="relative flex min-h-100 items-end overflow-hidden rounded-[36px] border border-border">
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
        <h2 className="text-balance font-big-shoulders text-[52px] font-extrabold leading-[0.9] md:text-[96px] rtl:leading-[1.15] rtl:md:text-[80px]">
          {t("Pages.About.cta.title")}
        </h2>

        <div className="flex flex-wrap gap-3 md:shrink-0">
          {enabled("hourlyFlights") && (
            <PillLink href="/fleet">{t("Pages.About.cta.book")}</PillLink>
          )}
          <PillLink href="/contact" variant="ghost">
            {t("Pages.About.cta.contact")}
          </PillLink>
        </div>
      </motion.div>
    </section>
  );
}
