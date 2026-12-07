import { getMyEventRegistration } from "@/lib/event-registrations";

// Looks the registration up before the route's loading.tsx boundary: a
// layout sits outside that Suspense, so an unknown reference (or someone
// else's) hits notFound() before the skeleton streams and the response is a
// real 404. The list's page and loading.tsx live in the (list) group so its
// skeleton doesn't wrap this layout too. The lookup is cached per request.
export default async function RegistrationLayout({
  children,
  params,
}: LayoutProps<"/[locale]/tickets/[reference]">) {
  const { reference } = await params;
  await getMyEventRegistration(decodeURIComponent(reference));

  return children;
}
