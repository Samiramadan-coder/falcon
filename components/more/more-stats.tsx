import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { getFeatureCheck } from "@/lib/site-config";

const statClassName =
  "block rounded-2xl border border-border bg-card px-5 py-4.5 transition-colors";

// Static until the wallet, bookings and documents APIs are wired up.
export default async function ProfileStats() {
  const [t, enabled] = await Promise.all([
    getTranslations("Pages.More.stats"),
    getFeatureCheck(),
  ]);
  // The wallet cards link to /wallet only while it's switched on.
  const walletHref = enabled("wallet") ? "/wallet" : undefined;

  const stats: {
    label: string;
    value: string;
    href?: string;
    muted?: boolean;
  }[] = [
    {
      label: t("wallet"),
      value: t("walletValue", { amount: 0 }),
      href: walletHref,
    },
    {
      label: t("points"),
      value: t("pointsValue", { count: 0 }),
      href: walletHref,
    },
    {
      label: t("upcoming"),
      value: "0",
    },
    {
      label: t("license"),
      value: t("notSubmitted"),
      muted: true,
    },
  ];

  return (
    <div className="mb-7 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3.5">
      {stats.map(({ label, value, href, muted }) => {
        const content = (
          <>
            <div className="mb-2 text-sm text-muted">{label}</div>
            <div
              className={cn(
                "font-big-shoulders text-[19px] leading-[1.3] font-extrabold",
                muted && "text-muted",
              )}
            >
              {value}
            </div>
          </>
        );

        return href ? (
          <Link
            key={label}
            href={href}
            className={cn(statClassName, "hover:border-primary/50")}
          >
            {content}
          </Link>
        ) : (
          <div key={label} className={statClassName}>
            {content}
          </div>
        );
      })}
    </div>
  );
}
