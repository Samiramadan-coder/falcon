import { getTranslations } from "next-intl/server";
import { cn } from "@/lib/utils";
import { businessRoutes, type CorporatePackage } from "@/constants/business";
import { quotePackage } from "@/lib/business-pricing";
import { getBusinessSettings } from "@/lib/business-settings";
import { vatRate } from "@/lib/business-settings-shared";
import { formatAmount } from "@/lib/utils";
import PanelCard from "@/components/reusable/panel-card";
import PillLink from "@/components/reusable/pill-link";

export default async function PackageCard({ pkg }: { pkg: CorporatePackage }) {
  const [t, settings] = await Promise.all([
    getTranslations(),
    getBusinessSettings(),
  ]);
  const quote = quotePackage(pkg, vatRate(settings));
  const price = (amount: number) =>
    t("Pages.ForBusiness.price", { amount: formatAmount(amount, 2) });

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
            {t(`Pages.ForBusiness.packages.items.${pkg.key}.name`)}
          </h3>
          {pkg.featured && (
            <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-primary px-3 py-1.5 text-[14px] font-bold leading-none text-primary-foreground">
              {t("Pages.ForBusiness.packages.featured")}
            </span>
          )}
        </div>

        <p className="text-pretty text-[16px] leading-relaxed text-foreground-2">
          {t(`Pages.ForBusiness.packages.items.${pkg.key}.tagline`)}
        </p>

        <dl className="flex flex-col divide-y divide-border border-y border-border">
          {pkg.items.map((item) => (
            <div
              key={item.product}
              className="flex items-center justify-between gap-4 py-2.5 text-[16px]"
            >
              <dt className="text-foreground-2">
                {t(`Pages.ForBusiness.products.${item.product}.shortTitle`)}
              </dt>
              <dd className="font-bold">{item.quantity}</dd>
            </div>
          ))}
        </dl>

        <div className="flex items-center justify-between gap-3">
          <p className="text-[17px] font-bold">
            {t("Pages.ForBusiness.packages.vouchers", {
              count: quote.vouchers,
            })}
          </p>
          <span className="rounded-full border border-primary/60 px-3 py-1 text-[14px] font-bold text-primary">
            {t("Pages.ForBusiness.packages.discount", {
              percent: quote.discountPercent,
            })}
          </span>
        </div>

        <div className="mt-auto flex flex-col gap-1.5">
          <p className="text-[14px] text-foreground-2/80">
            {t("Pages.ForBusiness.packages.total", {
              vat: settings.tax.vat_rate_percent,
            })}
          </p>
          <p className="whitespace-nowrap font-big-shoulders text-[32px] font-extrabold leading-none tabular-nums xl:text-[30px] rtl:leading-[1.25]">
            {price(quote.total)}
          </p>
          <p className="text-[15px] text-foreground-2">
            {t("Pages.ForBusiness.packages.perVoucher", {
              price: price(quote.perVoucher),
            })}
          </p>
          {quote.nextTier && (
            <p className="text-pretty text-[14px] text-foreground-2/80">
              {t("Pages.ForBusiness.packages.nextTier", {
                count: quote.nextTier.vouchersNeeded,
                percent: quote.nextTier.percent,
              })}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-3 border-t border-border p-6">
        <PillLink href={`${businessRoutes.checkout}?package=${pkg.key}`}>
          {t("Pages.ForBusiness.packages.choose")}
        </PillLink>
        <PillLink
          href={`${businessRoutes.build}?package=${pkg.key}`}
          variant="ghost"
        >
          {t("Pages.ForBusiness.packages.customise")}
        </PillLink>
      </div>
    </PanelCard>
  );
}
