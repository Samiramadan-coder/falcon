import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getCheckout } from "@/lib/api/wallet";
import { getMyEventRegistration } from "@/lib/event-registrations";
import Container from "@/components/reusable/container";
import { accountPageClassName } from "@/components/reusable/account-list";
import RegistrationDetails from "@/components/tickets/registration-details";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/tickets/[reference]">): Promise<Metadata> {
  const { reference } = await params;
  const t = await getTranslations("Pages.Tickets.details");
  const registration = await getMyEventRegistration(
    decodeURIComponent(reference),
  );

  return { title: t("metaTitle", { reference: registration.reference }) };
}

const one = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

// Unknown references 404; other failures show error.tsx. ?checkout= is the
// card payment the gateway sent the customer back from.
export default async function RegistrationPage({
  params,
  searchParams,
}: PageProps<"/[locale]/tickets/[reference]">) {
  const { reference } = await params;
  const checkoutId = one((await searchParams).checkout);
  const [registration, checkout] = await Promise.all([
    getMyEventRegistration(decodeURIComponent(reference)),
    checkoutId ? getCheckout(checkoutId) : null,
  ]);

  return (
    <Container className={accountPageClassName}>
      <RegistrationDetails
        registration={registration}
        checkout={checkout?.ok ? checkout.data : null}
      />
    </Container>
  );
}
