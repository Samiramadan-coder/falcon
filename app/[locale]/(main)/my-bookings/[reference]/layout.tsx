import { getMyBooking } from "@/lib/my-bookings";

// Looks the booking up before the route's loading.tsx boundary: a layout sits
// outside that Suspense, so an unknown reference (or someone else's) hits
// notFound() before the skeleton streams and the response is a real 404
// rather than a 200 with "Page not found" in it. The list's page and
// loading.tsx live in the (list) group so its skeleton doesn't wrap this
// layout too. my-bookings/error.tsx still catches other failures. The lookup
// is cached per request, so the page and generateMetadata reuse it.
export default async function BookingDetailsLayout({
  children,
  params,
}: LayoutProps<"/[locale]/my-bookings/[reference]">) {
  const { reference } = await params;
  await getMyBooking(decodeURIComponent(reference));

  return children;
}
