import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { firstParam } from "@/lib/first-param";
import { lookupVoucher } from "@/lib/api/company-vouchers";
import { requireCurrentUser } from "@/lib/api/sessions";
import { getMyMembership } from "@/lib/membership";
import { isCompanyCode, redeemHref } from "@/lib/company-voucher";
import Container from "@/components/reusable/container";
import BackLink from "@/components/reusable/detail/back-link";
import PageHeading from "@/components/main/page-heading";
import CompanyVoucherBooking from "@/components/gift/company-voucher-booking";
import { AccountEmpty } from "@/components/reusable/account-list";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.GiftRedeem.company");

  return { title: t("bookTitle"), robots: { index: false } };
}

// Books the flight of a company voucher (?code=). Signed-in only
// (PROTECTED_ROUTES). A code that can't be booked goes back to the redeem
// page, which says why.
export default async function CompanyVoucherBookPage({
  searchParams,
}: PageProps<"/[locale]/gift/redeem/book">) {
  const [t, locale, query] = await Promise.all([
    getTranslations("Pages.GiftRedeem"),
    getLocale() as Promise<Locale>,
    searchParams,
  ]);
  const code = (firstParam(query.code) ?? "").slice(0, 32);
  if (!isCompanyCode(code)) return redirect({ href: "/gift/redeem", locale });

  const [result, user, membership] = await Promise.all([
    lookupVoucher(code),
    requireCurrentUser(),
    // Only prefills the ID number.
    getMyMembership().catch(() => null),
  ]);
  if (
    !result.ok ||
    result.data.state !== "ready" ||
    result.data.kind !== "experience"
  ) {
    return redirect({ href: redeemHref(code), locale });
  }
  const voucher = result.data;
  const routes = voucher.routes ?? [];

  return (
    <Container className="mt-21.25 flex max-w-220 flex-col gap-8 py-10 md:py-15">
      <BackLink
        href={redeemHref(code)}
        label={t("company.back")}
        className="w-fit justify-start font-semibold"
      />
      <PageHeading
        subtitle={
          voucher.company
            ? t("company.from", { company: voucher.company.name })
            : t("company.label")
        }
        title={voucher.product?.name[locale] ?? t("company.bookTitle")}
        description={t("company.bookDescription")}
      />
      {routes.length > 0 ? (
        <CompanyVoucherBooking
          voucher={voucher}
          routes={routes}
          lead={{
            fullName: user.name,
            phone: user.mobile,
            dateOfBirth: user.date_of_birth,
            idNumber: membership?.documents.personal?.number ?? "",
          }}
        />
      ) : (
        <AccountEmpty>{t("company.noRoutes")}</AccountEmpty>
      )}
    </Container>
  );
}
