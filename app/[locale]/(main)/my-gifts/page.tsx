import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import PageHeading from "@/components/main/page-heading";
import MyGifts from "@/components/gift/my-gifts";
import { getMyBookingCredits, getMyGifts } from "@/lib/my-gifts";
import { myGiftsTabs, type MyGiftsTab } from "@/constants/gift";
import { firstParam } from "@/lib/first-param";
import { getCheckout } from "@/lib/api/wallet";
import CheckoutNotice from "@/components/reusable/checkout-notice";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.MyGifts");

  return { title: t("title") };
}

// Signed-in only (PROTECTED_ROUTES); error.tsx shows if a fetch fails.
// ?checkout= is a card purchase the gateway sent the buyer back from.
export default async function MyGiftsPage({
  searchParams,
}: PageProps<"/[locale]/my-gifts">) {
  const query = await searchParams;
  const checkoutId = firstParam(query.checkout);
  const [t, sent, received, credits, checkout] = await Promise.all([
    getTranslations("Pages.MyGifts"),
    getMyGifts("sent"),
    getMyGifts("received"),
    getMyBookingCredits(),
    checkoutId ? getCheckout(checkoutId) : null,
  ]);
  const tab = firstParam(query.tab);
  const paidFor = checkout?.ok ? checkout.data : null;
  const bought = paidFor?.paid_for
    ? sent.find((gift) => gift.code === paidFor.paid_for?.reference)
    : undefined;
  const initialTab =
    myGiftsTabs.find((value) => value === tab) ?? ("sent" as MyGiftsTab);

  return (
    <Container className="mt-21.25 container max-w-332 py-10 md:py-15">
      <PageHeading
        title={t("title")}
        subtitle={t("subtitle")}
        subtitleClassName="text-sm flex items-center gap-3 before:block before:h-px before:w-8 before:bg-current"
      />

      <div className="mt-7 flex flex-col gap-5">
        {paidFor && (
          <CheckoutNotice
            checkout={paidFor}
            text={{
              paid: t(
                bought?.status === "scheduled"
                  ? "checkout.paidScheduled"
                  : "checkout.paid",
              ),
              pending: t("checkout.pending"),
              failed: paidFor.failure
                ? t("checkout.failed", { reason: paidFor.failure.message })
                : t("checkout.failedGeneric"),
            }}
          />
        )}
        <MyGifts
          sent={sent}
          received={received}
          credits={credits}
          initialTab={initialTab}
        />
      </div>
    </Container>
  );
}
