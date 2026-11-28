import * as motion from "motion/react-client";
import { useTranslations } from "next-intl";
import { drift } from "@/lib/motion";
import DashboardPageHeading from "@/components/main/dashboard-page-heading";
import PageHeaderImage from "@/components/main/page-header-image";
import Container from "@/components/reusable/container";
import academyHero from "@/public/images/academy-hero.png";

// Shared by the academy page, loading.tsx and error.tsx, so the hero stays
// put while the courses load or after a failure. The heading isn't animated
// for the same reason: the page would replay the entrance after the loading
// state. `children` (the stats, which need the courses) goes under it.
export default function AcademyHero({
  children,
}: {
  children?: React.ReactNode;
}) {
  const t = useTranslations("Pages.Academy");

  return (
    // Full-bleed: the photo spans the viewport, the content stays on the grid.
    <section className="relative isolate flex h-[64vh] min-h-120 items-center overflow-hidden">
      <motion.div {...drift} className="absolute inset-0 -z-10">
        <PageHeaderImage
          pageKey="academy"
          fallback={academyHero}
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-[50%_42%]"
          preload
        />
      </motion.div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-b from-background/55 via-background/40 to-background/95"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-r from-background/85 via-background/15 to-background/55 rtl:bg-linear-to-l"
      />

      <Container className="flex max-w-300 flex-col gap-10">
        <DashboardPageHeading
          pageKey="academy"
          subtitle={t("subtitle")}
          title={t("title")}
          description={t("description")}
          subtitleClassName="flex items-center gap-3.5 before:h-px before:w-10 before:bg-primary"
          titleClassName="max-w-195 text-[44px] font-black md:text-[76px]"
        />
        {children}
      </Container>
    </section>
  );
}
