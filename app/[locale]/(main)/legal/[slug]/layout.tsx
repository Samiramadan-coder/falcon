import { loadLegalPage } from "./load-page";

// Looks the page up before the route's loading.tsx boundary: a layout sits
// outside that Suspense, so an unknown slug's notFound() runs before the
// skeleton streams and the response is a real 404 rather than a 200 with
// "Page not found" in it. legal/not-found.tsx and legal/error.tsx sit one
// level up so they catch what this layout throws. The lookup is cached per
// request, so the page and generateMetadata reuse it.
export default async function LegalPageLayout({
  children,
  params,
}: LayoutProps<"/[locale]/legal/[slug]">) {
  const { slug } = await params;
  await loadLegalPage(slug);

  return children;
}
