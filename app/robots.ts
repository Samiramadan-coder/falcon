import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/api/site-url";
import { routing } from "@/i18n/routing";
import { GUEST_ONLY_ROUTES, PROTECTED_ROUTES } from "@/lib/auth-routes";

// Kept out of search besides the pages that need an account: the steps of an
// order, a customer's quotes, and certificates (anyone with the code may open
// one, but it names a person).
const PRIVATE_ROUTES = [
  "/business/checkout",
  "/business/quotes",
  "/certificates/verify",
];

// Everything is open to search engines except the private pages, in every
// language. Rules match by prefix, so sub-pages are covered too.
export default async function robots(): Promise<MetadataRoute.Robots> {
  const origin = await siteOrigin();
  const routes = [...PROTECTED_ROUTES, ...GUEST_ONLY_ROUTES, ...PRIVATE_ROUTES];

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        ...routes,
        ...routing.locales.flatMap((locale) =>
          routes.map((route) => `/${locale}${route}`),
        ),
      ],
    },
    sitemap: `${origin}/sitemap.xml`,
  };
}
