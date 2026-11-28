import type { Locale } from "@/i18n/routing";
import type { FeatureKey } from "@/types/site-config";
import { getSiteConfig } from "@/lib/site-config";
import { isFeatureEnabled } from "@/lib/site-features";
import { getLocale, getTranslations } from "next-intl/server";
import DetailNotFound from "@/components/reusable/detail/detail-not-found";

// Renders `children` while `feature` is on. When it's switched off in the
// dashboard, shows the dashboard's title and message instead (or ours, when
// it leaves them empty). Wrap a route's layout.tsx in it to cover the page
// and everything under it.
export default async function FeatureGate({
  feature,
  children,
}: {
  feature: FeatureKey;
  children: React.ReactNode;
}) {
  const config = await getSiteConfig();
  if (isFeatureEnabled(config?.features, feature)) return children;

  const [t, locale] = await Promise.all([
    getTranslations("FeatureUnavailable"),
    getLocale() as Promise<Locale>,
  ]);
  const { title, message } = config?.features[feature] ?? {};

  return (
    <DetailNotFound
      title={title?.[locale] || t("title")}
      description={message?.[locale] || t("description")}
      href="/"
      label={t("home")}
    />
  );
}
