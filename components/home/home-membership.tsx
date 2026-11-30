import { Plane } from "lucide-react";
import * as motion from "motion/react-client";
import { getTranslations } from "next-intl/server";
import { fadeUp } from "@/lib/motion";
import { formatAmount } from "@/lib/utils";
import { membershipPathways } from "@/constants/membership";
import { getBusinessSettings } from "@/lib/business-settings";
import { toAed } from "@/lib/business-settings-shared";
import HomeButtons from "./home-buttons";
import type { HomeSectionContent } from "@/lib/home-sections";
import { getFeatures } from "@/lib/site-config";
import { shouldPromoteMembership } from "@/lib/membership";

// Sits on the light "paper" band of the home page, after the academy.
export default async function HomeMembership({
  section,
}: {
  section?: HomeSectionContent;
}) {
  const [t, settings, { onlyOn }, promoteMembership] = await Promise.all([
    getTranslations(),
    getBusinessSettings(),
    getFeatures(),
    shouldPromoteMembership(),
  ]);
  const { membership } = settings;
  const buttons = onlyOn(
    section?.buttons ?? [
      {
        href: "/membership",
        label: t("Pages.Home.membership.apply"),
        style: "primary",
      },
    ],
    // Active members have already joined, so "apply" buttons go.
  ).filter(
    (button) =>
      promoteMembership || !button.href.match(/^\/membership(?:[/?#]|$)/),
  );
  const price = (amount: number) =>
    t("Pages.Home.membership.price", { amount: formatAmount(amount) });
  const strong = (chunks: React.ReactNode) => (
    <strong className="font-semibold text-ink">{chunks}</strong>
  );

  return (
    <section
      id="membership"
      // The rule parts it from the academy above; first on the band (the
      // academy switched off) it would be a stray line, so it goes.
      className="grid scroll-mt-24 items-center gap-12 border-ink/15 not-first:border-t not-first:pt-18 md:not-first:pt-30 lg:grid-cols-2 lg:gap-16"
    >
      <motion.div {...fadeUp()} className="flex flex-col gap-8">
        <div className="flex flex-col gap-5">
          <h2 className="text-balance font-big-shoulders text-[52px] font-extrabold leading-[0.9] md:text-[88px] rtl:leading-[1.15] rtl:md:text-[72px]">
            {section?.title ?? t("Pages.Home.membership.title")}
          </h2>
          <p className="max-w-140 text-pretty text-[19px] leading-relaxed text-ink-2">
            {section?.subtitle ?? t("Pages.Home.membership.description")}
          </p>
        </div>

        <ul className="grid gap-3 sm:grid-cols-3">
          {membershipPathways.map(({ key, priceAed }) => (
            <li
              key={key}
              className="flex flex-col gap-2 rounded-[20px] border border-ink/15 p-5"
            >
              <h3 className="font-big-shoulders text-[24px] font-semibold leading-tight rtl:leading-[1.3]">
                {t(`Pages.Membership.pathways.items.${key}.name`)}
              </h3>
              <p className="text-pretty text-[13px] leading-relaxed text-ink-2">
                {t(`Pages.Home.membership.pathways.${key}`)}
              </p>
              <p className="mt-auto pt-2 font-big-shoulders text-[28px] font-semibold text-ember">
                {price(priceAed)}
              </p>
            </li>
          ))}
        </ul>

        <p className="flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-ink-2">
          <span>
            {t.rich("Pages.Home.membership.application", {
              price: price(toAed(membership.application_fee)),
              strong,
            })}
          </span>
          <span>
            {t.rich("Pages.Home.membership.membershipFee", {
              price: price(toAed(membership.annual_fee)),
              strong,
            })}
          </span>
          <span>
            {t.rich("Pages.Home.membership.renewal", {
              price: price(toAed(membership.renewal_fee)),
              strong,
            })}
          </span>
          <span>
            {t("Pages.Home.membership.vatNote", {
              vat: settings.tax.vat_rate_percent,
            })}
          </span>
        </p>

        {buttons.length > 0 && (
          <div className="flex flex-wrap gap-3">
            <HomeButtons
              buttons={buttons}
              ghostClassName="border-ink/35 hover:bg-ink/5"
            />
          </div>
        )}
      </motion.div>

      {/* A sample membership card, so visitors see what they get. */}
      <motion.div
        {...fadeUp(0.15)}
        aria-hidden="true"
        className="w-full max-w-160 justify-self-center lg:max-w-none"
      >
        <div className="relative flex aspect-[1.6/1] w-full flex-col justify-between overflow-hidden rounded-[26px] border border-primary/40 bg-[radial-gradient(120%_140%_at_100%_0%,#2c4a7c_0%,#13284b_55%,#0b1830_100%)] p-5 shadow-[0_32px_64px_rgba(20,36,58,0.4)] md:p-8">
          <Plane
            className="absolute -end-6 -top-6 size-48 rotate-45 text-primary/10 rtl:-rotate-45"
            strokeWidth={1}
          />
          <p className="relative font-big-shoulders text-[20px] font-semibold leading-tight text-primary md:text-[26px] rtl:leading-[1.3]">
            {t("Pages.Home.membership.card.title")}
          </p>
          <div className="relative flex flex-col gap-1">
            <p className="font-big-shoulders text-[24px] font-semibold leading-tight text-foreground md:text-[32px] rtl:leading-[1.3]">
              {t("Pages.Home.membership.card.name")}
            </p>
            <p className="text-[13px] leading-relaxed text-foreground-2">
              <span dir="ltr">EFA-M-XXXXX</span>
              {" · "}
              {t("Pages.Home.membership.card.validUntil", {
                date: t("Pages.Home.membership.card.validDate"),
              })}
              {" · "}
              {t("Pages.Home.membership.card.approved")}
            </p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
