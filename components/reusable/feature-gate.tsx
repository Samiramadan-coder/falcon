import { notFound } from "next/navigation";
import { getFeatures } from "@/lib/site-config";

// Renders `children` while the page at `href` is open (lib/site-features.ts,
// routeFeatures). When its feature is switched off in the dashboard, answers
// 404 (noindex), and the nearest not-found.tsx shows the dashboard's
// "unavailable" message (FeatureUnavailable). Wrap a route's layout.tsx in it
// to cover the page and everything under it.
export default async function FeatureGate({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const { isHrefOn } = await getFeatures();
  if (!isHrefOn(href)) notFound();
  return children;
}
