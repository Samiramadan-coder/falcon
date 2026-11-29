import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import PageHeading from "@/components/main/page-heading";
import GiftRedeemForm from "@/components/gift/gift-redeem-form";
import { getBusinessSettings } from "@/lib/business-settings";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.GiftRedeem");

  return { title: t("eyebrow") };
}

export default async function GiftRedeemPage() {
  const [t, settings] = await Promise.all([
    getTranslations("Pages.GiftRedeem"),
    getBusinessSettings(),
  ]);

  return (
    <Container className="mt-21.25 flex max-w-275 flex-col gap-10 py-12 md:py-16">
      <PageHeading
        subtitle={t("eyebrow")}
        title={t("title")}
        description={t("description")}
        descriptionClassName="max-w-[56ch]"
        animated
      />

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,480px)_minmax(0,1fr)] lg:gap-14">
        <GiftRedeemForm />

        {/* The gift card preview goes here once a valid code is entered. */}
        <p className="max-w-[44ch] text-[15px] leading-relaxed text-foreground-2/80">
          {t("emptyPreview", { months: settings.gifts.validity_months })}
        </p>
      </div>
    </Container>
  );
}
