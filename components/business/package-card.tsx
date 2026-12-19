import { getLocale, getTranslations } from "next-intl/server";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/money";
import type { Locale } from "@/i18n/routing";
import { businessRoutes } from "@/constants/business";
import PanelCard from "@/components/reusable/panel-card";
import PillLink from "@/components/reusable/pill-link";
import type {
  CorporateCatalogPackage,
  CorporatePrice,
} from "@/types/corporate";

// A ready package. Every figure is the API's price for its lines
// (POST /corporate/price): `price` is null if that call failed, and the card
// then shows without a total.
export default async function PackageCard({
  pkg,
  price,
}: {
  pkg: CorporateCatalogPackage;
  price: CorporatePrice | null;
}) {
  const [t, locale] = await Promise.all([
    getTranslations("Pages.ForBusiness.packages"),
    getLocale() as Promise<Locale>,
  ]);
  const money = (amount: number, currency: string) =>
    formatMoney(amount, currency, locale);
  const vouchers = pkg.lines.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <PanelCard
      className={cn(
        "flex h-full flex-col p-0 md:p-0",
        pkg.featured && "border-primary/70",
      )}
    >
      <div className="flex flex-1 flex-col gap-5 p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h3 className="min-w-0 font-big-shoulders text-[36px] font-extrabold leading-[1.1] rtl:leading-[1.25]">
            {pkg.name[locale]}
          </h3>
          {pkg.featured && (
            <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-primary px-3 py-1.5 text-[14px] font-bold leading-none text-primary-foreground">
              {t("featured")}
            </span>
          )}
        </div>

        <p className="text-pretty text-[16px] leading-relaxed text-foreground-2">
          {pkg.description[locale]}
        </p>

        <dl className="flex flex-col divide-y divide-border border-y border-border">
          {(price?.lines ?? []).map((line) => (
            <div
              key={line.product}
              className="flex items-center justify-between gap-4 py-2.5 text-[16px]"
            >
              <dt className="text-foreground-2">{line.name[locale]}</dt>
              <dd className="font-bold">{line.quantity}</dd>
            </div>
          ))}
        </dl>

        <div className="flex items-center justify-between gap-3">
          <p className="text-[17px] font-bold">
            {t("vouchers", { count: price?.voucher_count ?? vouchers })}
          </p>
          {price && price.discount_percent > 0 && (
            <span className="rounded-full border border-primary/60 px-3 py-1 text-[14px] font-bold text-primary">
              {t("discount", { percent: price.discount_percent })}
            </span>
          )}
        </div>

        {price && (
          <div className="mt-auto flex flex-col gap-1.5">
            <p className="text-[14px] text-foreground-2/80">
              {t("total", { vat: price.vat_rate_percent })}
            </p>
            <p className="whitespace-nowrap font-big-shoulders text-[32px] font-extrabold leading-none tabular-nums xl:text-[30px] rtl:leading-[1.25]">
              {money(price.total.amount, price.total.currency)}
            </p>
            <p className="text-[15px] text-foreground-2">
              {t("perVoucher", {
                price: money(
                  Math.round(price.total.amount / price.voucher_count),
                  price.total.currency,
                ),
              })}
            </p>
            {price.next_tier && (
              <p className="text-pretty text-[14px] text-foreground-2/80">
                {t("nextTier", {
                  count: price.next_tier.missing,
                  percent: price.next_tier.percent,
                })}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-3 border-t border-border p-6">
        <PillLink href={`${businessRoutes.checkout}?package=${pkg.key}`}>
          {t("choose")}
        </PillLink>
        <PillLink
          href={`${businessRoutes.build}?package=${pkg.key}`}
          variant="ghost"
        >
          {t("customise")}
        </PillLink>
      </div>
    </PanelCard>
  );
}
