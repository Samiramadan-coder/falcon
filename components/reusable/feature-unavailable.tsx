import { CirclePause } from "lucide-react";
import type { Locale } from "@/i18n/routing";
import type { FeatureKey } from "@/types/site-config";
import { getLocale, getTranslations } from "next-intl/server";
import { getContact } from "@/lib/contact";
import { getFeatures, getSiteConfig } from "@/lib/site-config";
import PillLink from "@/components/reusable/pill-link";

// A page whose feature is switched off in the dashboard. Rendered by
// not-found.tsx, so it answers 404 and Next marks it noindex. The title and
// message are the dashboard's (ours while it leaves them empty); the second
// button is the contact page, or a call while the contact form is off.
export default async function FeatureUnavailable({
  feature,
}: {
  feature: FeatureKey;
}) {
  const locale = (await getLocale()) as Locale;
  const [t, config, { isFeatureOn }, contact] = await Promise.all([
    getTranslations("FeatureUnavailable"),
    getSiteConfig(),
    getFeatures(),
    getContact(locale),
  ]);
  const { title, message } = config?.features?.[feature] ?? {};

  return (
    <div className="mx-auto mt-21.25 flex max-w-md flex-col items-center gap-4 px-5 py-24 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-primary/15 text-primary">
        <CirclePause className="size-7" strokeWidth={1.5} aria-hidden="true" />
      </span>
      <h1 className="font-big-shoulders text-[clamp(26px,5vw,32px)] font-extrabold">
        {title?.[locale] || t("title")}
      </h1>
      <p className="text-foreground-2">
        {message?.[locale] || t("description")}
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <PillLink href="/">{t("home")}</PillLink>
        {isFeatureOn("contactForm") ? (
          <PillLink href="/contact" variant="ghost">
            {t("contact")}
          </PillLink>
        ) : (
          // A plain <a>: PillLink's external mode opens a new tab.
          <a
            href={contact.links.phone}
            className="inline-flex items-center justify-center whitespace-nowrap rounded-full border border-foreground/35 px-6 py-3.25 text-[15px] font-bold transition-colors hover:bg-foreground/10"
          >
            {t.rich("call", {
              phone: contact.phone,
              ltr: (chunks) => <span dir="ltr">{chunks}</span>,
            })}
          </a>
        )}
      </div>
    </div>
  );
}
