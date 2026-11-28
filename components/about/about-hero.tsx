import Image from "next/image";
import { getTranslations } from "next-intl/server";
import heroSky from "@/public/images/hz-hero-sky.jpg";
import plane from "@/public/images/efa-a32-flight.png";
import * as motion from "motion/react-client";
import { drift, float, rise } from "@/lib/motion";
import DashboardPageHeading from "@/components/main/dashboard-page-heading";
import PageHeaderImage from "@/components/main/page-header-image";

export default async function AboutHero() {
  const t = await getTranslations();

  return (
    <section className="relative flex min-h-130 flex-col overflow-hidden rounded-[36px] border border-border md:min-h-140">
      <motion.div {...drift} className="absolute inset-0">
        <PageHeaderImage
          pageKey="about"
          fallback={heroSky}
          alt=""
          fill
          sizes="(min-width: 1328px) 1328px, 100vw"
          className="object-cover object-[50%_40%]"
          preload
        />
      </motion.div>

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-b from-background/80 via-background/20 to-background/10 md:bg-linear-to-r md:from-background/85 md:via-background/35 md:to-transparent rtl:md:bg-linear-to-l"
      />

      {/* Separate wrappers keep the entrance, float and RTL flip transforms
          from overriding each other. */}
      <motion.div
        {...rise(0.42)}
        className="pointer-events-none absolute -bottom-4 inset-e-[-6%] w-[96%] md:bottom-6 md:inset-e-[-3%] md:w-[62%]"
      >
        <motion.div {...float()}>
          <Image
            src={plane}
            alt={t("Pages.About.hero.planeAlt")}
            sizes="(min-width: 768px) 62vw, 96vw"
            className="h-auto w-full drop-shadow-[0_30px_40px_rgba(0,0,0,0.45)] rtl:-scale-x-100"
            preload
          />
        </motion.div>
      </motion.div>

      <div className="relative flex max-w-160 flex-col gap-5 p-6 md:p-14">
        <DashboardPageHeading
          pageKey="about"
          title={t("Pages.About.hero.title")}
          description={t("Pages.About.hero.description")}
          subtitle={t("Pages.About.hero.subtitle")}
          titleClassName="text-[56px] font-extrabold leading-[0.9] text-hz-sand md:text-[104px] rtl:leading-[1.15] rtl:md:text-[84px]"
          descriptionClassName="text-[19px]"
          animated
        />
      </div>
    </section>
  );
}
