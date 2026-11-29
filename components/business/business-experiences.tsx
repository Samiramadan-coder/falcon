import Image from "next/image";
import { getFormatter, getTranslations } from "next-intl/server";
import { getBusinessSettings } from "@/lib/business-settings";
import { toAed } from "@/lib/business-settings-shared";
import {
  corporateProducts,
  type CorporateProductKey,
} from "@/constants/business";
import { formatAmount } from "@/lib/utils";
import PanelCard from "@/components/reusable/panel-card";
import * as motion from "motion/react-client";
import { fadeUp } from "@/lib/motion";
import SectionHeading from "@/components/reusable/section-heading";

// Three cards on the first row and two wider ones on the second (lg).
const layout: { product: CorporateProductKey; span: string }[] = [
  { product: "scenic", span: "lg:col-span-2" },
  { product: "poweredParachute", span: "lg:col-span-2" },
  { product: "gyrocopter", span: "lg:col-span-2" },
  { product: "lightSport", span: "lg:col-span-3" },
  { product: "walletCredit", span: "sm:col-span-2 lg:col-span-3" },
];

export default async function BusinessExperiences() {
  const [t, format, settings] = await Promise.all([
    getTranslations(),
    getFormatter(),
    getBusinessSettings(),
  ]);
  // Wallet credit comes in the gift voucher amounts: "250, 500 or 1,000".
  // Only walletCredit's description uses it; next-intl ignores the rest.
  const values = {
    amounts: format.list(
      settings.gifts.value_presets.map((preset) => formatAmount(toAed(preset))),
      { type: "disjunction" },
    ),
  };

  return (
    <section>
      <SectionHeading
        title={t("Pages.ForBusiness.experiences.title")}
        description={t("Pages.ForBusiness.experiences.description")}
      />

      <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
        {layout.map(({ product, span }) => {
          const { image, unitPriceAed } = corporateProducts[product];

          return (
            <li key={product} className={span}>
              <motion.div {...fadeUp()} className="h-full">
                <PanelCard className="flex h-full flex-col p-0 md:p-0">
                  <div className="relative h-50 w-full">
                    <Image
                      src={image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 660px, (min-width: 640px) 50vw, 100vw"
                      placeholder="blur"
                      className="object-cover"
                    />
                  </div>

                  <div className="flex flex-1 flex-col gap-3 p-6">
                    <h3 className="font-big-shoulders text-[26px] font-extrabold leading-tight rtl:leading-[1.3]">
                      {t(`Pages.ForBusiness.products.${product}.title`)}
                    </h3>
                    <p className="text-pretty text-[16px] leading-relaxed text-foreground-2">
                      {t(
                        `Pages.ForBusiness.products.${product}.description`,
                        values,
                      )}
                    </p>

                    <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
                      <p className="flex items-baseline gap-2">
                        <span className="text-[14px] text-foreground-2/80">
                          {t("Pages.ForBusiness.experiences.from")}
                        </span>
                        <span className="font-big-shoulders text-[30px] font-extrabold leading-none rtl:leading-[1.25]">
                          {t("Pages.ForBusiness.price", {
                            amount: formatAmount(unitPriceAed),
                          })}
                        </span>
                      </p>
                      <span className="rounded-full border border-border px-3 py-1 text-[14px] text-foreground-2">
                        {t("Pages.ForBusiness.experiences.noLicence")}
                      </span>
                    </div>
                  </div>
                </PanelCard>
              </motion.div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
