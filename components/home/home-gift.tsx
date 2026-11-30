import Image from "next/image";
import * as motion from "motion/react-client";
import { getTranslations } from "next-intl/server";
import { fadeUp } from "@/lib/motion";
import { formatAmount } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { getBusinessSettings } from "@/lib/business-settings";
import { toAed } from "@/lib/business-settings-shared";
import { samplePoints } from "@/constants/home";
import PillLink from "@/components/reusable/pill-link";
import type { HomeSectionContent } from "@/lib/home-sections";
import { getFeatures } from "@/lib/site-config";
import { dashboardImage } from "@/lib/images";
import { cn } from "@/lib/utils";
import desertSunset from "@/public/images/exp-desert-sunset.png";

const chipClassName =
  "inline-flex rounded-full border px-4 py-2 text-[15px] font-bold transition-colors";

// Gift vouchers on the left, the Falcon Points wallet teaser on the right.
// Each half drops out while its page (/gift, /wallet) is switched off.
export default async function HomeGift({
  section,
}: {
  section?: HomeSectionContent;
}) {
  const [t, { isHrefOn }, settings] = await Promise.all([
    getTranslations(),
    getFeatures(),
    getBusinessSettings(),
  ]);
  const showGift = isHrefOn("/gift");
  const showWallet = isHrefOn("/wallet");
  if (!showGift && !showWallet) return null;

  const progress = Math.round(
    (samplePoints.points / samplePoints.target) * 100,
  );
  const progressLabel = t("Pages.Home.points.progress", {
    tier: t(`Pages.Home.points.tiers.${samplePoints.tier}`),
    next: t(`Pages.Home.points.tiers.${samplePoints.next}`),
    points: formatAmount(samplePoints.points),
    target: formatAmount(samplePoints.target),
  });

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
          <div className="flex flex-col gap-2.5">
            <div
              role="progressbar"
              aria-label={progressLabel}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              className="h-2 w-full overflow-hidden rounded-full bg-card-2"
            >
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${progress}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
                className="h-full rounded-full bg-primary"
              />
            </div>
            <p className="text-[14px] text-foreground-2/80">{progressLabel}</p>
          </div>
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
