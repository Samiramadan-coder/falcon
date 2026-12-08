import { getMyApplication } from "@/lib/academy";

// Looks the application up before the route's loading.tsx boundary, so an
// unknown reference (or someone else's) is a real 404. Cached per request.
export default async function ApplicationLayout({
  children,
  params,
}: LayoutProps<"/[locale]/my-courses/applications/[reference]">) {
  const { reference } = await params;
  await getMyApplication(decodeURIComponent(reference));

  return children;
}
