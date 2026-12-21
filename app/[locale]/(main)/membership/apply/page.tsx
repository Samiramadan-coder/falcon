import type { Metadata } from "next";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import {
  canApplyForMembership,
  getMyMembership,
  getPathwayPrices,
} from "@/lib/membership";
import Container from "@/components/reusable/container";
import { getLocale, getTranslations } from "next-intl/server";
import { getBusinessSettings } from "@/lib/business-settings";
import { toAed, vatRate } from "@/lib/business-settings-shared";
import MembershipApplyForm from "@/components/membership/apply/membership-apply-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return {
    title: t("Pages.Membership.application.metaTitle"),
    description: t("Pages.Membership.description"),
  };
}

export default async function MembershipApplyPage() {
  const [t, settings, info, pathwayPrices] = await Promise.all([
    getTranslations(),
    getBusinessSettings(),
    getMyMembership(),
    getPathwayPrices(),
  ]);

  // Members and applicants follow their membership on its page instead.
  if (!canApplyForMembership(info)) {
    return redirect({
      href: "/membership",
      locale: (await getLocale()) as Locale,
    });
  }

  const amount = toAed(settings.membership.application_fee);

  const vat = settings.tax.prices_include_vat
    ? null
    : Math.round(amount * vatRate(settings) * 100) / 100;

  return (
    <Container className="mt-21.25 py-10 md:py-15">
      <div className="mx-auto flex max-w-160 flex-col gap-8">
        <h1 className="font-big-shoulders text-[34px] font-extrabold leading-tight text-hz-sand md:text-[40px] rtl:leading-[1.3]">
          {t("Pages.Membership.application.title")}
        </h1>

        <MembershipApplyForm
          fee={{ amount, vat, total: amount + (vat ?? 0) }}
          pathwayPrices={pathwayPrices}
          vatPercent={settings.tax.vat_rate_percent}
        />
      </div>
    </Container>
  );
}
