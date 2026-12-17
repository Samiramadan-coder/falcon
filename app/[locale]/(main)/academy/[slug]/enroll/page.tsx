import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link, redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { Money } from "@/types/fleet";
import type { Membership } from "@/types/membership";
import { getWallet } from "@/lib/api/wallet";
import { getMyMembership } from "@/lib/membership";
import { getBusinessSettings } from "@/lib/business-settings";
import {
  academyPayMethods,
  documentSlots,
  findMyApplicationFor,
  getCourse,
} from "@/lib/academy";
import { applicationHref, courseHref } from "@/constants/academy";
import { formatMoney } from "@/lib/money";
import { splitVat } from "@/lib/academy-pricing";
import Container from "@/components/reusable/container";
import ApprovalSteps from "@/components/academy/approval-steps";
import CourseApplyForm from "@/components/academy/apply/course-apply-form";
import type { ApprovalFeeAmounts } from "@/components/academy/apply/approval-fee";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/academy/[slug]/enroll">): Promise<Metadata> {
  const { slug } = await params;
  const [t, course, locale] = await Promise.all([
    getTranslations("Pages.Academy.apply"),
    getCourse(slug),
    getLocale() as Promise<Locale>,
  ]);

  return {
    title: t("metaTitle", { course: course.name[locale] }),
    robots: { index: false },
  };
}

// Membership stages that no longer count for the waiver.
const LAPSED = new Set(["rejected", "expired", "suspended"]);

// The API waives the fee on membership pathway courses for a member, or an
// applicant who paid the membership application fee. This mirrors it to
// word the page; the API's answer is what the application shows after.
const feeWaived = (pathway: boolean, membership: Membership | null) =>
  pathway &&
  !!membership?.application_fee_paid &&
  !LAPSED.has(membership.stage);

// The approval fee from the settings, split into amount and VAT.
function approvalFee(
  fee: Money,
  vatRatePercent: number,
  pricesIncludeVat: boolean,
): Pick<ApprovalFeeAmounts, "amount" | "vat" | "total"> {
  const { subtotal, vat, total } = splitVat(fee, vatRatePercent, pricesIncludeVat);
  return { amount: subtotal, vat, total };
}

// Signed-in only (PROTECTED_ROUTES). The administrative approval comes
// before enrolling: one application per course, so anyone who already
// applied follows theirs instead.
export default async function CourseEnrollPage({
  params,
}: PageProps<"/[locale]/academy/[slug]/enroll">) {
  const { slug } = await params;
  const locale = (await getLocale()) as Locale;
  const course = await getCourse(slug);

  const existing = await findMyApplicationFor(course.id);
  if (existing) {
    return redirect({ href: applicationHref(existing.reference), locale });
  }

  const [t, settings, { all: methods }, info] = await Promise.all([
    getTranslations("Pages.Academy"),
    getBusinessSettings(),
    academyPayMethods(),
    getMyMembership(),
  ]);
  // Shown beside the wallet option; the API still checks it.
  const wallet = methods.includes("wallet") ? await getWallet() : null;
  const { vat_rate_percent, prices_include_vat } = settings.tax;
  const pathway = course.kind === "membership_pathway";
  const waived = feeWaived(pathway, info?.membership ?? null);

  return (
    <Container className="mt-21.25 py-10 md:py-15">
      <div className="mx-auto flex max-w-160 flex-col gap-7">
        <Link
          href={courseHref(course.slug)}
          className="flex w-fit items-center gap-2 text-sm font-semibold text-foreground-2 hover:text-foreground"
        >
          <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
          {course.name[locale]}
        </Link>

        <header className="flex flex-col gap-3">
          <p className="text-[14px] font-semibold text-primary">
            {t("apply.eyebrow")}
          </p>
          <h1 className="font-big-shoulders text-[34px] font-extrabold leading-tight text-hz-sand md:text-[40px] rtl:leading-[1.3]">
            {t("apply.title")}
          </h1>
          <p className="text-[15px] leading-relaxed text-foreground-2">
            {t("apply.description")}
          </p>
          <p className="text-[14px]">
            {t("apply.course", {
              course: course.name[locale],
              price: formatMoney(
                course.price.amount,
                course.price.currency,
                locale,
              ),
            })}
          </p>
        </header>

        <ApprovalSteps
          status={null}
          // As the API's medical.required: not for a waived pathway course.
          medicalRequired={course.medical_required && !waived}
        />

        <CourseApplyForm
          courseKey={course.slug}
          fee={{
            ...approvalFee(
              settings.academy.approval_fee,
              vat_rate_percent,
              prices_include_vat,
            ),
            vatRatePercent: vat_rate_percent,
            pricesIncludeVat: prices_include_vat,
            waived,
          }}
          methods={methods}
          walletBalance={wallet?.ok ? wallet.data.balance : null}
          documents={documentSlots(info?.documents ?? null)}
        />
      </div>
    </Container>
  );
}
