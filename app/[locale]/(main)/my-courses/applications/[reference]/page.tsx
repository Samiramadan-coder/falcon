import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getCheckout, getWallet } from "@/lib/api/wallet";
import { getMyMembership } from "@/lib/membership";
import { getBusinessSettings } from "@/lib/business-settings";
import {
  academyPayMethods,
  documentSlots,
  getCourse,
  getMyApplication,
} from "@/lib/academy";
import {
  INSTALLMENT_INTERVAL_DAYS,
  maxInstallments,
  splitVat,
} from "@/lib/academy-pricing";
import Container from "@/components/reusable/container";
import { accountPageClassName } from "@/components/reusable/account-list";
import ApplicationDetails, {
  type ApplicationActions,
} from "@/components/my-courses/application-details";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/my-courses/applications/[reference]">): Promise<Metadata> {
  const { reference } = await params;
  const t = await getTranslations("Pages.MyCourses.application");
  const application = await getMyApplication(decodeURIComponent(reference));

  return { title: t("metaTitle", { reference: application.reference }) };
}

const one = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

// Unknown references 404; other failures show error.tsx. What's loaded
// beside the application depends on what the customer can do next: the
// wallet to pay the fee or enroll, the course and settings to enroll, the
// documents on file to resubmit or to upload the medical certificate once
// approved. ?checkout= is the card payment the gateway
// sent the customer back from.
export default async function ApplicationPage({
  params,
  searchParams,
}: PageProps<"/[locale]/my-courses/applications/[reference]">) {
  const { reference } = await params;
  const checkoutId = one((await searchParams).checkout);
  const [application, checkout, methods] = await Promise.all([
    getMyApplication(decodeURIComponent(reference)),
    checkoutId ? getCheckout(checkoutId) : null,
    academyPayMethods(),
  ]);
  const { status } = application;
  const canEnroll =
    status === "approved" &&
    (!application.enrollment || application.enrollment.status === "cancelled");
  const paying = status === "pending_payment" || canEnroll;
  // Step 2: the medical certificate to upload before enrolling.
  const medicalDue =
    canEnroll &&
    application.medical.required &&
    application.medical.status !== "approved";

  const [wallet, enroll, info] = await Promise.all([
    paying && methods.online.includes("wallet") ? getWallet() : null,
    canEnroll
      ? Promise.all([
          getCourse(application.course.slug),
          getBusinessSettings(),
        ]).then(([course, settings]) => ({
          price: splitVat(
            course.price,
            settings.tax.vat_rate_percent,
            settings.tax.prices_include_vat,
          ),
          maxInstallments: maxInstallments(
            course,
            settings.academy.max_installments,
          ),
          intervalDays: INSTALLMENT_INTERVAL_DAYS,
          methods: methods.all,
        }))
      : null,
    status === "rejected" || medicalDue ? getMyMembership() : null,
  ]);

  const actions: ApplicationActions = {
    payMethods: methods.online,
    walletBalance: wallet?.ok ? wallet.data.balance : null,
    enroll,
    documents: documentSlots(info?.documents ?? null),
    medicalDocument: info?.documents.medical ?? null,
  };

  return (
    <Container className={accountPageClassName}>
      <ApplicationDetails
        application={application}
        checkout={checkout?.ok ? checkout.data : null}
        actions={actions}
      />
    </Container>
  );
}
