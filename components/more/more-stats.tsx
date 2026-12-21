import { unstable_rethrow } from "next/navigation";
import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { getFeatures } from "@/lib/site-config";
import { getWallet } from "@/lib/api/wallet";
import { getMyPoints } from "@/lib/account";
import { getMyBookings } from "@/lib/my-bookings";

const statClassName =
  "block rounded-2xl border border-border bg-card px-5 py-4.5 transition-colors";

// A balance the page can do without: "—" if it fails to load. The sign-in
// redirect of an expired session still goes through.
const orNull = <T,>(promise: Promise<T>) =>
  promise.catch((error) => {
    unstable_rethrow(error);
    return null;
  });

// The license stays static until its API is wired.
export default async function ProfileStats() {
  const [t, { isHrefOn }, locale, wallet, points, upcoming] = await Promise.all(
    [
      getTranslations("Pages.More.stats"),
      getFeatures(),
      getLocale(),
      orNull(getWallet()),
      orNull(getMyPoints()),
      // Only the count is needed: meta.total of a one-row page.
      orNull(getMyBookings("upcoming", 1, 1)),
    ],
  );
  // The wallet cards link to /wallet only while it's switched on.
  const walletOn = isHrefOn("/wallet");
  const number = (value: number, fraction = 0) =>
    new Intl.NumberFormat(locale, {
      numberingSystem: "latn",
      maximumFractionDigits: fraction,
    }).format(value);

  const stats: {
    label: string;
    value: string;
    href?: string;
    muted?: boolean;
  }[] = [
    {
      label: t("wallet"),
      value: wallet?.ok
        ? t("walletValue", {
            amount: number(wallet.data.balance.amount / 100, 2),
          })
        : "—",
      href: walletOn ? "/wallet" : undefined,
    },
    {
      label: t("points"),
      value: points ? t("pointsValue", { count: number(points.balance) }) : "—",
      href: walletOn ? "/wallet?tab=points" : undefined,
    },
    {
      label: t("upcoming"),
      value: upcoming ? number(upcoming.meta.total) : "—",
      href: isHrefOn("/my-bookings") ? "/my-bookings" : undefined,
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
            <div className="mb-2 text-sm text-muted-foreground">{label}</div>
            <div
              className={cn(
                "font-big-shoulders text-[19px] leading-[1.3] font-extrabold",
                muted && "text-muted-foreground",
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
