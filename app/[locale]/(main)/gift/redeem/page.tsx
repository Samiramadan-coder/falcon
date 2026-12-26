import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import PageHeading from "@/components/main/page-heading";
import GiftRedeemForm from "@/components/gift/gift-redeem-form";
import { getBusinessSettings } from "@/lib/business-settings";
import { pageMetadata } from "@/lib/seo";
import { getCurrentUser } from "@/lib/api/sessions";
import { lookupVoucher } from "@/lib/api/company-vouchers";
import { isCompanyCode } from "@/lib/company-voucher";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.GiftRedeem");

  return pageMetadata(t("eyebrow"), t("description"));
}

// `?code=` comes from the gift email, a company voucher's QR code, and back
// from signing in.
export default async function GiftRedeemPage({
  searchParams,
}: PageProps<"/[locale]/gift/redeem">) {
  const [t, settings, user, { code }] = await Promise.all([
    getTranslations("Pages.GiftRedeem"),
    getBusinessSettings(),
    getCurrentUser(),
    searchParams,
  ]);
  const initialCode = typeof code === "string" ? code.slice(0, 32) : "";
  const initialVoucher = isCompanyCode(initialCode)
    ? await lookupVoucher(initialCode)
    : null;

  return (
    <Container className="mt-21.25 flex max-w-275 flex-col gap-10 py-12 md:py-16">
      <PageHeading
        subtitle={t("eyebrow")}
        title={t("title")}
        description={t("description")}
        descriptionClassName="max-w-[56ch]"
        animated
      />

      <GiftRedeemForm
        // A new ?code= starts over.
        key={initialCode}
        signedIn={!!user}
        initialCode={initialCode}
        initialVoucher={initialVoucher}
        emptyText={t("emptyPreview", {
          months: settings.gifts.validity_months,
        })}
      />
    </Container>
  );
}
