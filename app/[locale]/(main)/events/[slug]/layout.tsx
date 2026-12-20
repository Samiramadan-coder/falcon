import { getEvent } from "@/lib/events";
import { ensureFound } from "@/lib/ensure-found";

// An unknown slug is a real 404 (../not-found.tsx).
export default async function EventLayout({
  children,
  params,
}: LayoutProps<"/[locale]/events/[slug]">) {
  const { slug } = await params;
  await ensureFound(getEvent(slug));

  return children;
}
