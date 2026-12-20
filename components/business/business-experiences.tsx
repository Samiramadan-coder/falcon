import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getCorporateCatalog } from "@/lib/corporate";
import { formatMoney } from "@/lib/money";
import PanelCard from "@/components/reusable/panel-card";
import * as motion from "motion/react-client";
import { fadeUp } from "@/lib/motion";
import SectionHeading from "@/components/reusable/section-heading";

// Rows of three on lg and two on sm; a short last row's cards grow to fill it.
function spanClassName(index: number, count: number) {
  const remainder = count % 3;
  const lg =
    remainder === 1 && index === count - 1
      ? "lg:col-span-6"
      : remainder === 2 && index >= count - 2
        ? "lg:col-span-3"
        : "lg:col-span-2";
  const sm = count % 2 === 1 && index === count - 1 ? "sm:col-span-2" : "";

  return `${sm} ${lg}`;
}

// The experiences with the catalog's names, descriptions and prices (before
// VAT), so a price changed in the dashboard shows here too. The wallet credits
// share one card, from the lowest of them.
export default async function BusinessExperiences() {
  const [t, locale, catalog] = await Promise.all([
    getTranslations("Pages.ForBusiness"),
    getLocale() as Promise<Locale>,
    getCorporateCatalog(),
  ]);

  const credits = catalog.products.filter(
    (product) => product.kind === "wallet_credit",
  );
  const cheapestCredit = credits.reduce<(typeof credits)[number] | null>(
    (lowest, product) =>
      !lowest || product.price.amount < lowest.price.amount ? product : lowest,
    null,
  );
  const cards = [
    ...catalog.products
      .filter((product) => product.kind === "experience")
      .map((product) => ({
        key: product.key,
        title: product.name[locale],
        description: product.description[locale],
        price: product.price,
      })),
    ...(cheapestCredit
      ? [
          {
            key: "wallet_credit",
            title: t("build.products.walletCredit"),
            description: cheapestCredit.description[locale],
            price: cheapestCredit.price,
          },
        ]
      : []),
  ];
  if (!cards.length) return null;

  return (
    <section>
      <SectionHeading
        title={t("experiences.title")}
        description={t("experiences.description")}
      />

      <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
        {cards.map((card, index) => (
          <li key={card.key} className={spanClassName(index, cards.length)}>
            <motion.div {...fadeUp()} className="h-full">
              <PanelCard className="flex h-full flex-col p-0 md:p-0">
                <div className="flex flex-1 flex-col gap-3 p-6">
                  <h3 className="font-big-shoulders text-[26px] font-extrabold leading-tight rtl:leading-[1.3]">
                    {card.title}
                  </h3>
                  <p className="text-pretty text-[16px] leading-relaxed text-foreground-2">
                    {card.description}
                  </p>

                  <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
                    <p className="flex items-baseline gap-2">
                      <span className="text-[14px] text-foreground-2/80">
                        {t("experiences.from")}
                      </span>
                      <span className="font-big-shoulders text-[30px] font-extrabold leading-none rtl:leading-[1.25]">
                        {formatMoney(
                          card.price.amount,
                          card.price.currency,
                          locale,
                        )}
                      </span>
                    </p>
                    <span className="rounded-full border border-border px-3 py-1 text-[14px] text-foreground-2">
                      {t("experiences.noLicence")}
                    </span>
                  </div>
                </div>
              </PanelCard>
            </motion.div>
          </li>
        ))}
      </ul>
    </section>
  );
}
