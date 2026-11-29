import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import PageHeading from "@/components/main/page-heading";
import { getMyBookings } from "@/lib/my-bookings";
import MyBookingsEmpty from "@/components/my-bookings/my-bookings-empty";
import MyBookingsTable from "@/components/my-bookings/my-bookings-table";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.MyBookings");

  return { title: t("title") };
}

// error.tsx shows if the fetch fails.
export default async function Page() {
  const t = await getTranslations("Pages.MyBookings");
  const bookings = await getMyBookings();

  return (
    <Container className="mt-21.25 container max-w-332 py-10 md:py-15">
      <PageHeading
        title={t("title")}
        subtitle={t("subtitle")}
        subtitleClassName="text-sm flex items-center gap-3 before:block before:h-px before:w-8 before:bg-current"
      />

      <div className="mt-7">
        {bookings.length ? (
          <MyBookingsTable bookings={bookings} />
        ) : (
          <MyBookingsEmpty />
        )}
      </div>
    </Container>
  );
}
