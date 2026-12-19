import { getLearning } from "@/lib/learning";

// Looks the learning hub up before the route's loading.tsx boundary, so an
// unknown enrollment (or someone else's) is a real 404. Cached per request.
export default async function LearnLayout({
  children,
  params,
}: LayoutProps<"/[locale]/my-courses/enrollments/[reference]/learn">) {
  const { reference } = await params;
  await getLearning(decodeURIComponent(reference));

  return children;
}
