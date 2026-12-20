import { getCourse } from "@/lib/academy";
import { ensureFound } from "@/lib/ensure-found";

// An unknown slug is a real 404 (../not-found.tsx).
export default async function CourseLayout({
  children,
  params,
}: LayoutProps<"/[locale]/academy/[slug]">) {
  const { slug } = await params;
  await ensureFound(getCourse(slug));

  return children;
}
