import { getMyEnrollment } from "@/lib/academy";

// Looks the enrollment up before the route's loading.tsx boundary, so an
// unknown reference (or someone else's) is a real 404. Cached per request.
export default async function EnrollmentLayout({
  children,
  params,
}: LayoutProps<"/[locale]/my-courses/enrollments/[reference]">) {
  const { reference } = await params;
  await getMyEnrollment(decodeURIComponent(reference));

  return children;
}
