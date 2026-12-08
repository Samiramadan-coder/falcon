import FeatureGate from "@/components/reusable/feature-gate";
import { courseEnrollHref } from "@/constants/academy";

// Applying also needs online booking on (routeFeatures); the academy
// layout above only checks the academy itself.
export default async function CourseEnrollLayout({
  children,
  params,
}: LayoutProps<"/[locale]/academy/[slug]/enroll">) {
  const { slug } = await params;
  return <FeatureGate href={courseEnrollHref(slug)}>{children}</FeatureGate>;
}
