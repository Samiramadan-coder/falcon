import Image from "next/image";
import * as motion from "motion/react-client";
import { unstable_rethrow } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { fadeUp } from "@/lib/motion";
import { formatAmount } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { getBusinessSettings } from "@/lib/business-settings";
import { toAed } from "@/lib/business-settings-shared";
import PillLink from "@/components/reusable/pill-link";
import type { HomeSectionContent } from "@/lib/home-sections";
import { getFeatures } from "@/lib/site-config";
import { getCurrentUser } from "@/lib/api/sessions";
import { getWallet } from "@/lib/api/wallet";
import { getMyPoints } from "@/lib/account";
import { formatMoney } from "@/lib/money";
import type { Locale } from "@/i18n/routing";
import { dashboardImage } from "@/lib/images";
import { cn } from "@/lib/utils";
import desertSunset from "@/public/images/exp-desert-sunset.png";

// Numbers the section can do without: left out if they fail to load. The
// sign-in redirect of an expired session still goes through.
const orNull = <T,>(promise: Promise<T>) =>
  promise.catch((error) => {
    unstable_rethrow(error);
    return null;
  });

// The signed-in member's live balance and points; null for guests.
async function getMemberNumbers() {
  if (!(await getCurrentUser())) return null;
  const [wallet, points] = await Promise.all([
    orNull(getWallet()),
    orNull(getMyPoints()),
  ]);
  return { wallet: wallet?.ok ? wallet.data : null, points };
}

const chipClassName =
  "inline-flex rounded-full border px-4 py-2 text-[15px] font-bold transition-colors";

// Gift vouchers on the left, the Falcon Points wallet on the right: the
// member's live balance, points and tier when signed in, a teaser for guests.
// Each half drops out while its page (/gift, /wallet) is switched off.
export default async function HomeGift({
  section,
}: {
  section?: HomeSectionContent;
}) {
  const [t, { isHrefOn }, settings, locale] = await Promise.all([
    getTranslations(),
    getFeatures(),
    getBusinessSettings(),
    getLocale() as Promise<Locale>,
  ]);
  const showGift = isHrefOn("/gift");
  const showWallet = isHrefOn("/wallet");
  if (!showGift && !showWallet) return null;

  const member = showWallet ? await getMemberNumbers() : null;
  const points = member?.points ?? null;
  const nextTier =
    points?.next_tier && points.progress_percent !== null
      ? points.next_tier.name[locale]
      : null;

  return (
    <section
      id="gift"
      className={cn(
        "grid scroll-mt-24 gap-5",
        showGift && showWallet && "lg:grid-cols-[1.2fr_1fr]",
      )}
    >
      {showGift && (
        <motion.div
          {...fadeUp()}
          className="relative flex min-h-110 overflow-hidden rounded-[32px] border border-border md:min-h-119"
        >
          <Image
            {...dashboardImage(section?.background ?? section?.image, desertSunset)}
            alt=""
            fill
            sizes="(min-width: 1024px) 720px, 100vw"
            className="object-cover rtl:-scale-x-100"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-r from-background/95 via-background/60 to-background/10 rtl:bg-linear-to-l"
          />
          <div className="relative flex w-full max-w-140 flex-col items-start gap-6 p-6 md:p-12">
            <h2 className="text-balance font-big-shoulders text-[48px] font-extrabold leading-[0.9] md:text-[72px] rtl:leading-[1.15] rtl:md:text-[60px]">
              {section?.title ?? t("Pages.Home.gift.title")}
            </h2>
            <p className="max-w-115 text-pretty text-[18px] leading-relaxed text-foreground-2">
              {section?.subtitle ?? t("Pages.Home.gift.description")}
            </p>
            <ul className="flex flex-wrap gap-2.5">
              {settings.gifts.value_presets.map(toAed).map((amount) => (
                <li key={amount}>
                  <Link
                    href="/gift"
                    className={`${chipClassName} border-foreground/35 hover:bg-foreground/10`}
                  >
                    {t("Pages.Home.gift.amount", {
                      amount: formatAmount(amount),
                    })}
                  </Link>
                </li>
              ))}
              {isHrefOn("/trial-flights") && (
                <li>
                  <Link
                    href="/trial-flights"
                    className={`${chipClassName} border-primary/60 text-primary hover:bg-primary/10`}
                  >
                    {t("Pages.Home.gift.sunrise")}
                  </Link>
                </li>
              )}
            </ul>
            <PillLink href="/gift" className="mt-2">
              {t("Pages.Home.gift.send")}
            </PillLink>
          </div>
        </motion.div>
      )}

      {showWallet && (
        <motion.div
          {...fadeUp(0.1)}
          className="flex flex-col gap-6 rounded-[32px] border border-border bg-card p-6 md:p-12"
        >
          <h2 className="text-balance font-big-shoulders text-[44px] font-extrabold leading-[0.92] md:text-[64px] rtl:leading-[1.15] rtl:md:text-[54px]">
            {t("Pages.Home.points.title")}
          </h2>
          <p className="text-pretty text-[18px] leading-relaxed text-foreground-2">
            {t("Pages.Home.points.description")}
          </p>
          {member && (
            <dl className="grid grid-cols-2 gap-3">
              {member.wallet && (
                <div className="flex flex-col gap-1 rounded-2xl bg-card-2 px-4 py-3.5">
                  <dt className="text-[13px] text-foreground-2">
                    {t("Pages.Home.points.balance")}
                  </dt>
                  <dd dir="ltr" className="text-[20px] font-bold text-hz-sand rtl:text-end">
                    {formatMoney(
                      member.wallet.balance.amount,
                      member.wallet.balance.currency,
                      locale,
                    )}
                  </dd>
                </div>
              )}
              {points && (
                <div className="flex flex-col gap-1 rounded-2xl bg-card-2 px-4 py-3.5">
                  <dt className="text-[13px] text-foreground-2">
                    {t("Pages.Home.points.points")}
                  </dt>
                  <dd className="flex flex-wrap items-baseline gap-2">
                    <span dir="ltr" className="text-[20px] font-bold text-hz-sand">
                      {formatAmount(points.balance)}
                    </span>
                    {points.tier && (
                      <span className="text-[13px] font-semibold text-primary">
                        {t("Pages.Home.points.tier", {
                          tier: points.tier.name[locale],
                        })}
                      </span>
                    )}
                  </dd>
                </div>
              )}
            </dl>
          )}
          {points && nextTier && (
            <div className="flex flex-col gap-2.5">
              <div
                role="progressbar"
                aria-label={t("Pages.Home.points.progressLabel", {
                  tier: nextTier,
                })}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={points.progress_percent ?? 0}
                className="h-2 w-full overflow-hidden rounded-full bg-card-2"
              >
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{
                    width: `${Math.min(100, points.progress_percent ?? 0)}%`,
                  }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
                  className="h-full rounded-full bg-primary"
                />
              </div>
              <p className="text-[14px] text-foreground-2/80">
                {t("Pages.Home.points.toNextTier", {
                  count: formatAmount(points.points_to_next_tier ?? 0),
                  tier: nextTier,
                })}
              </p>
            </div>
          )}
          <div className="mt-auto pt-2">
            <PillLink href="/wallet" variant="ghost">
              {t("Pages.Home.points.wallet")}
            </PillLink>
          </div>
        </motion.div>
      )}
    </section>
  );
}
