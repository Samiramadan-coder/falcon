import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getContact } from "@/lib/contact";
import { getCorporateCatalog, getPackagePrices } from "@/lib/corporate";
import {
  salesEmailHref,
  salesWhatsappHref,
} from "@/constants/business";
import { formatAmount } from "@/lib/utils";
import PillLink from "@/components/reusable/pill-link";
import * as motion from "motion/react-client";
import { fadeUp } from "@/lib/motion";
import SectionHeading from "@/components/reusable/section-heading";
import PackageCard from "./package-card";

export default async function BusinessPackages() {
  const locale = (await getLocale()) as Locale;
  const [t, contact, catalog] = await Promise.all([
    getTranslations(),
    getContact(locale),
    getCorporateCatalog(),
  ]);
  const prices = await getPackagePrices(catalog);
  const whatsappHref = salesWhatsappHref(
    contact,
    t("Pages.ForBusiness.sales.whatsappMessage"),
  );

  const tiers = [...catalog.tiers]
    .sort((a, b) => a.min_quantity - b.min_quantity)
    .map((tier) =>
      t("Pages.ForBusiness.packages.tier", {
        percent: tier.percent,
        count: formatAmount(tier.min_quantity),
      }),
    )
    .join(t("Pages.ForBusiness.packages.tierSeparator"));

  return (
    <section id="packages" className="scroll-mt-28">
      <SectionHeading
        title={t("Pages.ForBusiness.packages.title")}
        description={t(
          tiers
            ? "Pages.ForBusiness.packages.description"
            : "Pages.ForBusiness.packages.descriptionFlat",
          { tiers, count: catalog.min_order_quantity },
        )}
      />

      <ul className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {catalog.packages.map((pkg) => (
          <li key={pkg.key}>
            <motion.div {...fadeUp()} className="h-full">
              <PackageCard pkg={pkg} price={prices.get(pkg.key) ?? null} />
            </motion.div>
          </li>
        ))}

        <li>
          <motion.div {...fadeUp()} className="h-full">
            <div className="flex h-full flex-col rounded-[24px] border border-dashed border-foreground/35">
              <div className="flex flex-1 flex-col gap-5 p-6">
                <h3 className="font-big-shoulders text-[36px] font-extrabold leading-none rtl:leading-[1.25]">
                  {t("Pages.ForBusiness.packages.custom.title")}
                </h3>
                <p className="text-pretty text-[16px] leading-relaxed text-foreground-2">
                  {t("Pages.ForBusiness.packages.custom.description", {
                    count: formatAmount(catalog.large_order_quantity),
                  })}
                </p>
              </div>

              <div className="flex flex-wrap gap-3 border-t border-dashed border-foreground/35 p-6">
                {whatsappHref && (
                  <PillLink href={whatsappHref} external>
                    {t("Pages.ForBusiness.packages.custom.whatsapp")}
                  </PillLink>
                )}
                <PillLink
                  href={salesEmailHref(
                    contact,
                    t("Pages.ForBusiness.sales.emailSubject"),
                  )}
                  variant="ghost"
                  external
                >
                  {t("Pages.ForBusiness.packages.custom.email")}
                </PillLink>
              </div>
            </div>
          </motion.div>
        </li>
      </ul>
    </section>
  );
}
