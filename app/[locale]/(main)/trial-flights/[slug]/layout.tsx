import { getTrialRoute } from "@/lib/trial-routes";
import { ensureFound } from "@/lib/ensure-found";

// An unknown slug is a real 404 (../not-found.tsx).
export default async function TrialRouteLayout({
  children,
  params,
}: LayoutProps<"/[locale]/trial-flights/[slug]">) {
  const { slug } = await params;
  await ensureFound(getTrialRoute(slug));

  return children;
}
