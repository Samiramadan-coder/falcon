"use client";

import { useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { getDirection, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { businessRoutes } from "@/constants/business";
import { saveBusinessDraft, useBusinessDraft } from "@/lib/business-draft";
import {
  newOrderInput,
  sameLines,
  sameOrderInput,
} from "@/lib/corporate-order";
import { useCorporatePrice } from "@/hooks/use-corporate-price";
import { useMoney } from "@/components/booking/use-money";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PageHeading from "@/components/main/page-heading";
import BackLink from "@/components/reusable/detail/back-link";
import BusinessLoading from "@/components/business/business-loading";
import type {
  CorporateCatalog,
  CorporateCatalogPackage,
  CorporateOrderInput,
  CorporateProduct,
} from "@/types/corporate";
import BuilderSection from "./builder-section";
import BuilderSummary from "./builder-summary";
import DeliveryOptions from "./delivery-options";
import LogoOption from "./logo-option";
import ProductRow, { MAX_QUANTITY } from "./product-row";

type Props = {
  catalog: CorporateCatalog;
  // From ?package=: loaded into the draft once, then the query is dropped.
  seed: CorporateOrderInput | null;
  // The company's logo on file, for a signed-in customer who has one.
  savedLogoSrc: string | null;
  // The company's owner: a picked logo is saved to the company.
  canUploadLogo: boolean;
};

export default function PackageBuilder(props: Props) {
  const draft = useBusinessDraft();
  const router = useRouter();
  const { seed } = props;

  // The seed becomes the draft; with it saved, ?package= is dropped so a
  // refresh keeps the edits instead of loading the package again.
  useEffect(() => {
    if (!seed || draft === undefined) return;
    if (!sameOrderInput(draft?.input, seed)) saveBusinessDraft({ input: seed });
    router.replace(businessRoutes.build);
  }, [seed, draft, router]);

  if (draft === undefined) return <BusinessLoading />;

  return <BuilderBody {...props} input={seed ?? draft?.input ?? null} />;
}

function BuilderBody({
  catalog,
  input: saved,
  savedLogoSrc,
  canUploadLogo,
}: Props & { input: CorporateOrderInput | null }) {
  const t = useTranslations("Pages.ForBusiness.build");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const money = useMoney();

  const input = saved ?? newOrderInput(catalog);
  const quantities = new Map(
    input.lines.map((line) => [line.product, line.quantity]),
  );

  const { state, retry } = useCorporatePrice(
    input.lines.length > 0 ? input : null,
  );
  const price = state.status === "ready" ? state.price : null;

  const update = (patch: Partial<CorporateOrderInput>) =>
    saveBusinessDraft({ input: { ...input, ...patch } });

  // Lines stay in the catalog's order; a quantity of 0 drops the line.
  const withQuantities = (next: Map<string, number>) =>
    catalog.products
      .map((product) => ({
        product: product.key,
        quantity: next.get(product.key) ?? 0,
      }))
      .filter((line) => line.quantity > 0);

  const setQuantity = (product: string, quantity: number) => {
    const next = new Map(quantities);
    next.set(product, Math.min(Math.max(quantity, 0), MAX_QUANTITY));
    update({ lines: withQuantities(next) });
  };

  const loadPackage = (pkg: CorporateCatalogPackage) =>
    update({ lines: pkg.lines });

  const experiences = catalog.products.filter(
    (product) => product.kind === "experience",
  );
  const credits = catalog.products.filter(
    (product) => product.kind === "wallet_credit",
  );

  const firstProduct = catalog.products.find((product) =>
    quantities.has(product.key),
  );
  // The server's amount for a line; null until the price for the current
  // quantities is in.
  const lineTotal = (product: string) => {
    const amount = price?.lines.find((line) => line.product === product)?.amount;
    return amount ? money(amount.amount, amount.currency) : null;
  };
  const rowProps = (product: CorporateProduct) => ({
    product,
    quantity: quantities.get(product.key) ?? 0,
    total: lineTotal(product.key),
    onChange: (quantity: number) => setQuantity(product.key, quantity),
  });

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-6">
        <BackLink
          href="/business#packages"
          label={t("back")}
          className="w-fit justify-start font-semibold"
        />
        <PageHeading
          title={t("title")}
          description={t("description", { count: catalog.min_order_quantity })}
          animated
        />
      </div>

      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)] lg:gap-12">
        <div className="flex min-w-0 flex-col gap-14">
          <BuilderSection
            id="build-products"
            title={t("sections.products")}
            description={t("sections.productsDescription")}
          >
            {catalog.packages.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 rounded-[18px] border border-border bg-card px-4 py-3">
                <span className="me-1 text-[15px]">{t("packages.label")}</span>
                {catalog.packages.map((pkg) => {
                  const active = sameLines(pkg.lines, input.lines);

                  return (
                    <Button
                      key={pkg.key}
                      type="button"
                      variant="outline"
                      aria-pressed={active}
                      onClick={() => loadPackage(pkg)}
                      className={cn(
                        "h-9 cursor-pointer rounded-full bg-transparent px-4 text-[14px] font-bold hover:border-primary hover:bg-transparent",
                        active && "border-primary text-primary hover:text-primary",
                      )}
                    >
                      {pkg.name[locale]}
                    </Button>
                  );
                })}
              </div>
            )}

            <ul className="flex flex-col gap-4">
              {experiences.map((product) => (
                <li
                  key={product.key}
                  className="rounded-[24px] border border-border bg-card p-4 md:p-5"
                >
                  <ProductRow {...rowProps(product)} detailed />
                </li>
              ))}

              {credits.length > 0 && (
                <li className="rounded-[24px] border border-border bg-card p-4 md:p-5">
                  <div className="flex items-center gap-4 pb-4 md:gap-5 md:pb-5">
                    <div className="flex min-w-0 flex-col gap-1.5">
                      <h3 className="text-[18px] font-bold">
                        {t("products.walletCredit")}
                      </h3>
                      <p className="text-[15px] text-foreground-2">
                        {credits[0].description[locale]}
                      </p>
                    </div>
                  </div>
                  <ul>
                    {credits.map((product) => (
                      <li
                        key={product.key}
                        className="border-t border-border py-4 last:pb-0"
                      >
                        <ProductRow {...rowProps(product)} />
                      </li>
                    ))}
                  </ul>
                </li>
              )}
            </ul>

            <p className="text-[14px] text-foreground-2">
              {t("minimum", { count: catalog.min_order_quantity })}
              {credits.length > 0 && ` ${t("creditMinimum")}`}
            </p>
          </BuilderSection>

          <BuilderSection id="build-options" title={t("sections.options")}>
            <div className="flex flex-col items-start gap-3">
              <div className="flex flex-col gap-1">
                <h3 id="build-validity" className="text-[17px] font-bold">
                  {t("sections.validity")}
                </h3>
                <p className="text-[15px] text-foreground-2">
                  {t("validity.description")}
                </p>
              </div>
              <Tabs
                dir={getDirection(locale)}
                value={String(input.validity_months)}
                onValueChange={(months) =>
                  update({ validity_months: Number(months) })
                }
              >
                <TabsList
                  aria-labelledby="build-validity"
                  className="max-w-full flex-wrap gap-1 rounded-[26px] border border-border bg-card p-1 group-data-horizontal/tabs:h-auto"
                >
                  {catalog.validity_months_options.map((months) => (
                    <TabsTrigger
                      key={months}
                      value={String(months)}
                      className="h-11 flex-none cursor-pointer rounded-full px-5 text-[15px] font-bold text-foreground-2 data-active:bg-primary data-active:text-primary-foreground group-data-[variant=default]/tabs-list:data-active:shadow-none"
                    >
                      {t("validity.option", { months })}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </div>

            <LogoOption
              enabled={input.logo}
              fee={catalog.logo_fee}
              savedSrc={savedLogoSrc}
              canUpload={canUploadLogo}
              voucherTitle={firstProduct?.name[locale]}
              onChange={(logo) => update({ logo })}
            />
          </BuilderSection>

          <BuilderSection
            id="build-delivery"
            title={t("sections.delivery")}
            description={t("delivery.description")}
          >
            <DeliveryOptions
              catalog={catalog}
              labelledBy="build-delivery"
              value={input.delivery}
              onChange={(delivery) => update({ delivery })}
            />
          </BuilderSection>
        </div>

        <BuilderSummary
          empty={input.lines.length === 0}
          minimum={catalog.min_order_quantity}
          state={state}
          onRetry={retry}
          onContinue={() => router.push(businessRoutes.checkout)}
        />
      </div>
    </div>
  );
}
