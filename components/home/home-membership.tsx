import * as motion from "motion/react-client";
import { getFormatter, getTranslations } from "next-intl/server";
import { formatDate } from "@/lib/time";
import { fadeUp } from "@/lib/motion";
import { formatAmount } from "@/lib/utils";
import { membershipPathways, membershipSteps } from "@/constants/membership";
import { getBusinessSettings } from "@/lib/business-settings";
import { toAed } from "@/lib/business-settings-shared";
import HomeButtons from "./home-buttons";
import MembershipCard from "./membership-card";
import type { HomeButton, HomeSectionContent } from "@/lib/home-sections";
import { getFeatures } from "@/lib/site-config";
import { getCurrentUser } from "@/lib/api/sessions";
import {
  getMembershipState,
  getMyMembership,
  getPathwayPrices,
} from "@/lib/membership";

type View = "promo" | "active" | "action" | "inactive" | "inProgress";

// Sits on the light "paper" band of the home page, after the academy.
export default async function HomeMembership({
  section,
}: {
  section?: HomeSectionContent;
}) {
  const [t, format, settings, { onlyOn }, info, user, prices] =
    await Promise.all([
      getTranslations(),
      getFormatter(),
      getBusinessSettings(),
      getFeatures(),
      getMyMembership(),
      getCurrentUser(),
      getPathwayPrices(),
    ]);
  const { membership } = settings;
  const { status, currentStep, needsMedical } = getMembershipState(info);

  // Visitors and rejected applicants see the offer; everyone else sees where
  // they stand.
  const view: View =
    status === "notMember" || status === "rejected"
      ? "promo"
      : status === "active"
        ? "active"
        : status === "changesRequested" || needsMedical
          ? "action"
          : status === "expired" || status === "suspended"
            ? "inactive"
            : "inProgress";

  // Their own state replaces the dashboard's "apply" buttons with the one
  // page that helps them.
  const own: Record<Exclude<View, "promo">, HomeButton> = {
    active: {
      href: "/membership",
      label: t("Pages.Home.membership.member.cta.view"),
      style: "primary",
    },
    inactive: {
      href: "/membership",
      label: t("Pages.Home.membership.member.cta.view"),
      style: "primary",
    },
    inProgress: {
      href: "/membership",
      label: t("Pages.Home.membership.member.cta.track"),
      style: "primary",
    },
    action: {
      href: "/more/documents",
      label: t("Pages.Home.membership.member.cta.documents"),
      style: "primary",
    },
  };
  const buttons = onlyOn(
    view === "promo"
      ? (section?.buttons ?? [
          {
            href: "/membership",
            label: t("Pages.Home.membership.apply"),
            style: "primary",
          },
        ])
      : [own[view]],
  );
  // Only the statuses that show a hint have one.
  const hintKey = needsMedical
    ? "medical"
    : status === "medical"
      ? "medicalPending"
      : status === "active" || status === "rejected" || status === "notMember"
        ? null
        : status;
  const validUntil = info?.membership?.valid_until;
  const cardNumber = info?.membership?.card_number;
  const day = (value: string) =>
    formatDate(format, value);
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
      className="grid scroll-mt-24 items-center gap-12 border-ink/15 not-first:border-t not-first:pt-18 md:not-first:pt-24 xl:grid-cols-2 xl:gap-16 xl:not-first:pt-30"
    >
      <motion.div {...fadeUp()} className="flex flex-col gap-8">
        <div className="flex flex-col gap-5">
          <h2 className="text-balance font-big-shoulders text-[52px] font-extrabold leading-[0.9] md:text-[72px] xl:text-[88px] rtl:leading-[1.15] rtl:md:text-[60px] rtl:xl:text-[72px]">
            {section?.title ?? t("Pages.Home.membership.title")}
          </h2>
          <p className="max-w-140 text-pretty text-[19px] leading-relaxed text-ink-2">
            {section?.subtitle ?? t("Pages.Home.membership.description")}
          </p>
        </div>

        <ul className="grid gap-3 sm:grid-cols-3">
          {membershipPathways.map(({ key }) => (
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
              {/* Before VAT, as the note under the list says. */}
              {prices[key] && (
                <p className="mt-auto pt-2 font-big-shoulders text-[28px] font-semibold text-ember">
                  {price(prices[key].amount)}
                </p>
              )}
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

      {view === "promo" ? (
        // A sample membership card, so visitors see what they get.
        <MembershipCard
          sample
          title={t("Pages.Home.membership.card.title")}
          name={t("Pages.Home.membership.card.name")}
        >
          <p>
            <span dir="ltr">EFA-M-XXXXX</span>
            {" · "}
            {t("Pages.Home.membership.card.validUntil", {
              date: t("Pages.Home.membership.card.validDate"),
            })}
            {" · "}
            {t("Pages.Home.membership.card.approved")}
          </p>
        </MembershipCard>
      ) : view === "active" || view === "inactive" ? (
        // The member's own card.
        <MembershipCard
          title={t("Pages.Home.membership.card.title")}
          name={user?.name}
          badge={
            view === "inactive"
              ? t(`Pages.Membership.status.states.${status}.label`)
              : undefined
          }
        >
          <p>
            {cardNumber && <span dir="ltr">{cardNumber}</span>}
            {cardNumber && validUntil && " · "}
            {validUntil &&
              t("Pages.Home.membership.card.validUntil", {
                date: day(validUntil),
              })}
            {view === "active" && info?.self_fly.eligible && (
              <>
                {" · "}
                {t("Pages.Home.membership.card.approved")}
              </>
            )}
          </p>
          {view === "inactive" && hintKey && (
            <p className="mt-1">
              {t(`Pages.Home.membership.member.hints.${hintKey}`)}
            </p>
          )}
        </MembershipCard>
      ) : (
        // The application's status.
        <MembershipCard
          title={t("Pages.Home.membership.member.applicationTitle")}
          badge={
            view === "action"
              ? t("Pages.Home.membership.member.actionNeeded")
              : t(`Pages.Membership.status.states.${status}.label`)
          }
        >
          <p>
            {t("Pages.Home.membership.member.step", {
              current: Math.min(currentStep + 1, membershipSteps.length),
              total: membershipSteps.length,
            })}
          </p>
          {hintKey && (
            <p className="mt-1">
              {t(`Pages.Home.membership.member.hints.${hintKey}`)}
            </p>
          )}
        </MembershipCard>
      )}
    </section>
  );
}
