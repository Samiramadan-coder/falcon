import type { Metadata } from "next";
import { getMyBookings } from "@/lib/my-bookings";
import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getCheckout } from "@/lib/api/wallet";
import Container from "@/components/reusable/container";
import { AccountEmpty } from "@/components/reusable/account-list";
import MyBookingsTabs from "@/components/my-bookings/my-bookings-tabs";
import MyBookingsEmpty from "@/components/my-bookings/my-bookings-empty";
import MyBookingsTable from "@/components/my-bookings/my-bookings-table";
import MyBookingsHeading from "@/components/my-bookings/my-bookings-heading";
import {
  loadMyBookingsSearchParams,
  myBookingsSearch,
} from "@/lib/my-bookings-search-params";
import PageNav from "@/components/reusable/page-nav";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.MyBookings");

  return { title: t("title") };
}

// Signed-in only (PROTECTED_ROUTES); error.tsx shows if the fetch fails.
// ?checkout= is a card payment the gateway sent the customer back from: it
// goes on to the booking it paid for.
export default async function Page({
  searchParams,
}: PageProps<"/[locale]/my-bookings">) {
  const { status, page, checkout } =
    await loadMyBookingsSearchParams(searchParams);

  if (checkout) {
    const result = await getCheckout(checkout);
    const paidFor = result.ok ? result.data.paid_for : null;
    if (paidFor?.type === "booking") {
      redirect({
        href: {
          pathname: `/my-bookings/${encodeURIComponent(paidFor.reference)}`,
          query: { checkout },
        },
        locale: (await getLocale()) as Locale,
      });
    }
  }

  const [t, { data: bookings, meta }] = await Promise.all([
    getTranslations("Pages.MyBookings"),
    getMyBookings(status, page),
  ]);

  return (
    <Container className="mt-21.25 container max-w-332 py-10 md:py-15">
      <MyBookingsHeading />

      <div className="mt-7">
        <MyBookingsTabs>
          {bookings.length ? (
            <MyBookingsTable bookings={bookings} />
          ) : status === "upcoming" ? (
            <MyBookingsEmpty />
          ) : (
            <AccountEmpty>{t("empty.past")}</AccountEmpty>
          )}

          <PageNav
            label={t("pagination")}
            href={(page) => `/my-bookings${myBookingsSearch({ status, page })}`}
            page={meta.current_page}
            lastPage={meta.last_page}
          />
        </MyBookingsTabs>
      </div>
    </Container>
  );
}
