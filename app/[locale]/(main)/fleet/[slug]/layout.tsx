import { getAircraft } from "@/lib/fleet";
import { ensureFound } from "@/lib/ensure-found";

// An unknown slug is a real 404 (../not-found.tsx).
export default async function AircraftLayout({
  children,
  params,
}: LayoutProps<"/[locale]/fleet/[slug]">) {
  const { slug } = await params;
  await ensureFound(getAircraft(slug));

  return children;
}
