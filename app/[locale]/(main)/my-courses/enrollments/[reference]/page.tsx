import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getCheckout, getWallet } from "@/lib/api/wallet";
import { academyPayMethods, getMyEnrollment } from "@/lib/academy";
import Container from "@/components/reusable/container";
import { accountPageClassName } from "@/components/reusable/account-list";
import EnrollmentDetails from "@/components/my-courses/enrollment-details";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/my-courses/enrollments/[reference]">): Promise<Metadata> {
  const { reference } = await params;
  const t = await getTranslations("Pages.MyCourses.enrollment");
  const enrollment = await getMyEnrollment(decodeURIComponent(reference));

  return { title: t("metaTitle", { reference: enrollment.reference }) };
}

const one = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

// Unknown references 404; other failures show error.tsx. ?checkout= is the
// card payment the gateway sent the customer back from.
export default async function EnrollmentPage({
  params,
  searchParams,
}: PageProps<"/[locale]/my-courses/enrollments/[reference]">) {
  const { reference } = await params;
  const checkoutId = one((await searchParams).checkout);
  const [enrollment, checkout, methods] = await Promise.all([
    getMyEnrollment(decodeURIComponent(reference)),
    checkoutId ? getCheckout(checkoutId) : null,
    academyPayMethods(),
  ]);
  const payable =
    ["pending_payment", "active"].includes(enrollment.status) &&
    enrollment.outstanding.amount > 0;
  // Shown beside the wallet option; the API still checks it.
  const wallet =
    payable && methods.online.includes("wallet") ? await getWallet() : null;

  return (
    <Container className={accountPageClassName}>
      <EnrollmentDetails
        enrollment={enrollment}
        checkout={checkout?.ok ? checkout.data : null}
        payMethods={methods.online}
        walletBalance={wallet?.ok ? wallet.data.balance : null}
      />
    </Container>
  );
}
