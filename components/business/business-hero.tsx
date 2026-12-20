import { Check } from "lucide-react";
import { getTranslations } from "next-intl/server";
import {
  getCorporateCatalog,
  getVisitorCompany,
  hasQuotes,
} from "@/lib/corporate";
import heroSky from "@/public/images/hz-hero-sky.jpg";
import { businessRoutes, heroVouchers } from "@/constants/business";
import * as motion from "motion/react-client";
import { drift, float, rise } from "@/lib/motion";
import PillLink from "@/components/reusable/pill-link";
import VoucherCard from "./voucher-card";
import DashboardPageHeading from "@/components/main/dashboard-page-heading";
import PageHeaderImage from "@/components/main/page-header-image";

// Position, tilt and entrance delay (s) for each card in the stack.
const stackLayout = [
  { position: "top-0 start-0", tilt: "-rotate-8 rtl:rotate-8", delay: 0.42 },
  {
    position: "top-[24%] start-[13%]",
    tilt: "rotate-2 rtl:-rotate-2",
    delay: 0.59,
  },
  {
    position: "top-[48%] start-[26%]",
    tilt: "rotate-7 rtl:-rotate-7",
    delay: 0.76,
  },
];

export default async function BusinessHero() {
  const [t, catalog, company, showQuotes] = await Promise.all([
    getTranslations(),
    getCorporateCatalog(),
    getVisitorCompany(),
    hasQuotes(),
  ]);
  const maxDiscount = Math.max(0, ...catalog.tiers.map((tier) => tier.percent));

  const perks = [
    t("Pages.ForBusiness.hero.perks.licence"),
    t("Pages.ForBusiness.hero.perks.minimum", {
      count: catalog.min_order_quantity,
    }),
    ...(maxDiscount > 0
      ? [t("Pages.ForBusiness.hero.perks.discount", { percent: maxDiscount })]
      : []),
  ];

  return (
    <section className="relative isolate overflow-hidden rounded-[36px] border border-border">
      <motion.div {...drift} className="absolute inset-0">
        <PageHeaderImage
          pageKey="business"
          fallback={heroSky}
          alt=""
          fill
          sizes="(min-width: 1328px) 1328px, 100vw"
          className="object-cover object-[50%_45%]"
          preload
        />
      </motion.div>

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-b from-background/85 via-background/45 to-background/30 lg:bg-linear-to-r lg:from-background/90 lg:via-background/45 lg:to-transparent rtl:lg:bg-linear-to-l"
      />

      <div className="relative grid items-center gap-12 p-6 pb-10 md:p-14 lg:min-h-160 lg:grid-cols-[1.05fr_1fr] lg:gap-8">
        <div className="flex max-w-155 flex-col items-start gap-6">
          <DashboardPageHeading
            pageKey="business"
            title={t("Pages.ForBusiness.hero.title")}
            description={t("Pages.ForBusiness.hero.description")}
            subtitle={t("Pages.ForBusiness.hero.subtitle")}
            titleClassName="text-[56px] leading-[0.9] md:text-[104px] rtl:leading-[1.15] rtl:md:text-[84px]"
            descriptionClassName="text-[19px]"
            animated
          />

          <motion.div {...rise(0.38)} className="flex flex-wrap gap-3">
            <PillLink href={businessRoutes.build}>
              {t("Pages.ForBusiness.hero.build")}
            </PillLink>
            <PillLink href="#packages" variant="ghost">
              {t("Pages.ForBusiness.hero.seePackages")}
            </PillLink>
            {company && (
              <PillLink href={businessRoutes.orders} variant="ghost">
                {t("Pages.ForBusiness.orders.title")}
              </PillLink>
            )}
            {showQuotes && (
              <PillLink href={businessRoutes.quotes} variant="ghost">
                {t("Pages.ForBusiness.quotes.title")}
              </PillLink>
            )}
          </motion.div>

          <motion.ul {...rise(0.48)} className="flex flex-wrap gap-x-5 gap-y-2">
            {perks.map((perk) => (
              <li
                key={perk}
                className="flex items-center gap-2 text-[15px] text-foreground-2"
              >
                <Check
                  className="size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                {perk}
              </li>
            ))}
          </motion.ul>
        </div>

        <div
          aria-hidden="true"
          className="relative mx-auto aspect-10/9 w-full max-w-115"
        >
          {heroVouchers.map((voucher, index) => {
            const layout = stackLayout[index];

            return (
              <motion.div
                key={voucher.code}
                {...rise(layout.delay)}
                className={`absolute w-[74%] ${layout.position}`}
              >
                <motion.div {...float(index * 0.9)}>
                  <div className={layout.tilt}>
                    <VoucherCard
                      title={t(
                        `Pages.ForBusiness.products.${voucher.product}.shortTitle`,
                      )}
                      code={voucher.code}
                      logoLabel={t("Pages.ForBusiness.voucher.logo")}
                      voucherLabel={t("Pages.ForBusiness.voucher.label")}
                    />
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
