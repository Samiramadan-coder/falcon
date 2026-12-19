"use client";

import { useEffect, useState } from "react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { ImagePlus, Minus, Plus, X } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import {
  businessRoutes,
  corporateConfig,
  corporateProducts,
} from "@/constants/business";
import {
  saveBusinessDraft,
  useBusinessDraft,
} from "@/lib/business-draft";
import { useCorporatePrice } from "@/hooks/use-corporate-price";
import { useMoney } from "@/components/booking/use-money";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PageHeading from "@/components/main/page-heading";
import OptionCard from "@/components/gift/option-card";
import SectionCard from "@/components/business/section-card";
import CorporateTotals from "@/components/business/corporate-totals";
import VoucherCard from "@/components/business/voucher-card";
import type {
  CorporateCatalog,
  CorporateCatalogPackage,
  CorporateOrderInput,
  CorporateProduct,
} from "@/types/corporate";

type Props = {
  catalog: CorporateCatalog;
  // From ?package=: loaded into the draft once, then the query is dropped.
  seed: CorporateOrderInput | null;
};

const QUICK_ADD = [5, 10, 25] as const;
const MAX_QUANTITY = 10000;
const LOGO_TYPES = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];
const LOGO_MAX_BYTES = 2 * 1024 * 1024;

const sameInput = (a?: CorporateOrderInput, b?: CorporateOrderInput | null) =>
  JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

// The day the printed cards are ready: the lead time counted in working days
// (Monday to Friday) from today.
function readyBy(workingDays: number) {
  const date = new Date();
  let left = workingDays;
  while (left > 0) {
    date.setDate(date.getDate() + 1);
    if (date.getDay() !== 0 && date.getDay() !== 6) left -= 1;
  }
  return date;
}

export default function PackageBuilder(props: Props) {
  const draft = useBusinessDraft();
  const router = useRouter();
  const { seed } = props;

  // The seed becomes the draft; with it saved, ?package= is dropped so a
  // refresh keeps the edits instead of loading the package again.
  useEffect(() => {
    if (!seed || draft === undefined) return;
    if (!sameInput(draft?.input, seed)) saveBusinessDraft({ input: seed });
    router.replace(businessRoutes.build);
  }, [seed, draft, router]);

  // Session storage is only readable in the browser.
  if (draft === undefined) {
    return (
      <div
        aria-busy="true"
        className="h-96 animate-pulse rounded-[28px] border border-border bg-card"
      />
    );
  }

  return <BuilderBody {...props} input={seed ?? draft?.input ?? null} />;
}

function BuilderBody({
  catalog,
  input: saved,
}: Props & { input: CorporateOrderInput | null }) {
  const t = useTranslations("Pages.ForBusiness.build");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const format = useFormatter();
  const money = useMoney();

  const input: CorporateOrderInput = saved ?? {
    lines: [],
    validity_months: catalog.default_validity_months,
    logo: false,
    delivery: "email",
  };
  const quantities = new Map(
    input.lines.map((line) => [line.product, line.quantity]),
  );

  const { state, retry } = useCorporatePrice(
    input.lines.length > 0 ? input : null,
  );
  const price = state.status === "ready" ? state.price : null;

  // The logo file is only for the preview: the draft keeps just that a logo
  // is wanted.
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [logoError, setLogoError] = useState<string>();
  useEffect(() => {
    return () => {
      if (logoUrl) URL.revokeObjectURL(logoUrl);
    };
  }, [logoUrl]);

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

  const pickLogo = (file: File | undefined) => {
    if (!file) return;
    if (!LOGO_TYPES.includes(file.type)) return setLogoError(t("logo.badType"));
    if (file.size > LOGO_MAX_BYTES) return setLogoError(t("logo.tooLarge"));
    setLogoError(undefined);
    setLogoUrl(URL.createObjectURL(file));
    if (!input.logo) update({ logo: true });
  };

  const toggleLogo = () => {
    if (input.logo) {
      setLogoUrl(null);
      setLogoError(undefined);
    }
    update({ logo: !input.logo });
  };

  const experiences = catalog.products.filter(
    (product) => product.kind === "experience",
  );
  const credits = catalog.products.filter(
    (product) => product.kind === "wallet_credit",
  );
  const canContinue = !!price && price.minimum.met;

  const goToCheckout = () => {
    if (!canContinue) return;
    router.push(businessRoutes.checkout);
  };

  const firstProduct = catalog.products.find((product) =>
    quantities.has(product.key),
  );
  const cover = corporateProducts.scenic.image;

  return (
    <div className="flex flex-col gap-10">
      <PageHeading
        subtitle={t("subtitle")}
        title={t("title")}
        description={t("description", { count: catalog.min_order_quantity })}
        animated
      />

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:gap-14">
        <div className="flex min-w-0 flex-col gap-6">
          <SectionCard
            id="build-products"
            title={t("sections.products")}
            description={t("sections.productsDescription")}
          >
            {catalog.packages.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[14px] text-foreground-2">
                  {t("packages.label")}
                </span>
                {catalog.packages.map((pkg) => (
                  <button
                    key={pkg.key}
                    type="button"
                    onClick={() => loadPackage(pkg)}
                    className="cursor-pointer rounded-full border border-border px-3.5 py-1.5 text-[14px] font-bold outline-none transition-colors hover:border-primary focus-visible:ring-2 focus-visible:ring-primary/55"
                  >
                    {pkg.name[locale]}
                  </button>
                ))}
              </div>
            )}

            <ProductGroup
              title={t("products.experiences")}
              products={experiences}
              quantities={quantities}
              onChange={setQuantity}
            />
            <ProductGroup
              title={t("products.walletCredit")}
              products={credits}
              quantities={quantities}
              onChange={setQuantity}
            />
          </SectionCard>

          <SectionCard id="build-validity" title={t("sections.validity")}>
            <div
              role="radiogroup"
              aria-labelledby="build-validity"
              className="grid gap-3 sm:grid-cols-2"
            >
              {catalog.validity_months_options.map((months) => (
                <OptionCard
                  key={months}
                  active={input.validity_months === months}
                  onSelect={() => update({ validity_months: months })}
                  className="rounded-[14px] p-4 pe-12"
                >
                  <span className="text-[16px] font-bold">
                    {t("validity.option", { months })}
                  </span>
                </OptionCard>
              ))}
            </div>
          </SectionCard>

          <SectionCard
            id="build-logo"
            title={t("sections.logo")}
            description={t("logo.description")}
          >
            <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,280px)]">
              <div className="flex flex-col gap-4">
                <div
                  role="radiogroup"
                  aria-labelledby="build-logo"
                  className="grid gap-3 sm:grid-cols-2"
                >
                  <OptionCard
                    active={!input.logo}
                    onSelect={() => input.logo && toggleLogo()}
                    className="rounded-[14px] p-4 pe-12"
                  >
                    <span className="text-[16px] font-bold">
                      {t("logo.without")}
                    </span>
                  </OptionCard>
                  <OptionCard
                    active={input.logo}
                    onSelect={() => !input.logo && toggleLogo()}
                    className="rounded-[14px] p-4 pe-12"
                  >
                    <span className="text-[16px] font-bold">
                      {t("logo.with")}
                    </span>
                  </OptionCard>
                </div>

                {input.logo && (
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <label
                        htmlFor="build-logo-file"
                        className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-border px-5 text-[15px] font-bold transition-colors hover:border-primary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/55"
                      >
                        <ImagePlus className="size-4" aria-hidden="true" />
                        {logoUrl ? t("logo.replace") : t("logo.upload")}
                        <input
                          id="build-logo-file"
                          type="file"
                          accept={LOGO_TYPES.join(",")}
                          className="sr-only"
                          onChange={(event) => {
                            pickLogo(event.target.files?.[0]);
                            event.target.value = "";
                          }}
                        />
                      </label>
                      {logoUrl && (
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => setLogoUrl(null)}
                          className="h-11 rounded-full px-4"
                        >
                          <X aria-hidden="true" />
                          {t("logo.remove")}
                        </Button>
                      )}
                    </div>
                    <p className="text-[14px] text-foreground-2">
                      {t("logo.hint")}
                    </p>
                    {logoError && (
                      <p role="alert" className="text-[14px] text-destructive">
                        {logoError}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div aria-label={t("logo.previewLabel")} role="group">
                <VoucherCard
                  title={firstProduct?.name[locale] ?? t("logo.previewTitle")}
                  code="EFA-2026-0147"
                  image={cover}
                  logoLabel={t("logo.previewLogo")}
                  logoSrc={input.logo ? logoUrl : null}
                  voucherLabel={t("logo.previewVoucher")}
                />
              </div>
            </div>
          </SectionCard>

          <SectionCard id="build-delivery" title={t("sections.delivery")}>
            <div
              role="radiogroup"
              aria-labelledby="build-delivery"
              className="grid gap-3 sm:grid-cols-3"
            >
              {catalog.deliveries.map((delivery) => (
                <OptionCard
                  key={delivery}
                  active={input.delivery === delivery}
                  onSelect={() => update({ delivery })}
                  className="flex flex-col gap-1 rounded-[14px] p-4 pe-12"
                >
                  <span className="text-[16px] font-bold">
                    {t(`delivery.options.${delivery}.title`)}
                  </span>
                  <span className="text-[14px] text-foreground-2">
                    {t(`delivery.options.${delivery}.description`)}
                  </span>
                </OptionCard>
              ))}
            </div>
            {input.delivery === "printed" && (
              <p className="rounded-[14px] border border-border bg-foreground/5 px-4 py-3 text-[14px]">
                {t("delivery.readyBy", {
                  days: corporateConfig.printedCard.leadWorkingDays,
                  date: format.dateTime(
                    readyBy(corporateConfig.printedCard.leadWorkingDays),
                    { dateStyle: "long" },
                  ),
                })}
              </p>
            )}
          </SectionCard>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="flex flex-col gap-5 rounded-[28px] border border-primary/70 bg-card p-6 md:p-8">
            <h2 className="text-[22px] font-bold">{t("summary.title")}</h2>

            {input.lines.length === 0 ? (
              <p className="text-[15px] text-foreground-2">
                {t("summary.empty", { count: catalog.min_order_quantity })}
              </p>
            ) : state.status === "error" ? (
              <div className="flex flex-col items-start gap-3">
                <p role="alert" className="text-[15px] text-destructive">
                  {state.message}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={retry}
                  className="h-10 rounded-full px-5"
                >
                  {t("summary.retry")}
                </Button>
              </div>
            ) : !price ? (
              <div
                aria-busy="true"
                aria-label={t("summary.loading")}
                className="h-56 animate-pulse rounded-[14px] bg-foreground/5"
              />
            ) : (
              <>
                <CorporateTotals price={price} showNotes />
                {price.next_tier && (
                  <TierProgress
                    count={price.counted_quantity}
                    target={price.next_tier.min_quantity}
                    label={t("summary.tierProgress", {
                      count: price.counted_quantity,
                      target: price.next_tier.min_quantity,
                    })}
                  />
                )}
                {price.voucher_count >= catalog.large_order_quantity && (
                  <p className="text-[14px] text-foreground-2">
                    {t("summary.largeOrder", {
                      count: catalog.large_order_quantity,
                    })}
                  </p>
                )}
              </>
            )}

            <Button
              type="button"
              disabled={!canContinue}
              onClick={goToCheckout}
              className="h-12 rounded-full px-6 text-[16px] font-bold"
            >
              {t("continue")}
            </Button>
            {price && (
              <p className="text-[13px] text-foreground-2/80">
                {t("continueHint", {
                  total: money(price.total.amount, price.total.currency),
                })}
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function ProductGroup({
  title,
  products,
  quantities,
  onChange,
}: {
  title: string;
  products: CorporateProduct[];
  quantities: Map<string, number>;
  onChange: (product: string, quantity: number) => void;
}) {
  if (products.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-[15px] font-bold text-foreground-2">{title}</h3>
      <ul className="flex flex-col gap-3">
        {products.map((product) => (
          <li key={product.key}>
            <ProductRow
              product={product}
              quantity={quantities.get(product.key) ?? 0}
              onChange={(quantity) => onChange(product.key, quantity)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

function ProductRow({
  product,
  quantity,
  onChange,
}: {
  product: CorporateProduct;
  quantity: number;
  onChange: (quantity: number) => void;
}) {
  const t = useTranslations("Pages.ForBusiness.build");
  const locale = useLocale() as Locale;
  const money = useMoney();
  const name = product.name[locale];
  const inputId = `build-qty-${product.key}`;

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-[18px] border p-4 transition-colors",
        quantity > 0 ? "border-primary bg-primary/5" : "border-border",
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="flex min-w-0 flex-1 basis-56 flex-col gap-0.5">
          <label htmlFor={inputId} className="text-[16px] font-bold">
            {name}
          </label>
          <span className="text-[14px] text-foreground-2">
            {product.description[locale]}
          </span>
          <span className="text-[14px] font-bold text-primary">
            {t("products.unit", {
              price: money(product.price.amount, product.price.currency),
            })}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={t("quantity.decrease", { name })}
            disabled={quantity <= 0}
            onClick={() => onChange(quantity - 1)}
            className="size-11 rounded-full"
          >
            <Minus aria-hidden="true" />
          </Button>
          <Input
            id={inputId}
            inputMode="numeric"
            dir="ltr"
            value={quantity > 0 ? String(quantity) : ""}
            placeholder="0"
            onChange={(event) =>
              onChange(Number(event.target.value.replace(/\D/g, "")) || 0)
            }
            className="h-11 w-20 rounded-full text-center text-[16px] font-bold tabular-nums"
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={t("quantity.increase", { name })}
            onClick={() => onChange(quantity + 1)}
            className="size-11 rounded-full"
          >
            <Plus aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {QUICK_ADD.map((step) => (
          <button
            key={step}
            type="button"
            aria-label={t("quantity.add", { count: step, name })}
            onClick={() => onChange(quantity + step)}
            className="cursor-pointer rounded-full border border-border px-3 py-1 text-[13px] font-bold tabular-nums outline-none transition-colors hover:border-primary focus-visible:ring-2 focus-visible:ring-primary/55"
          >
            <bdi dir="ltr">+{step}</bdi>
          </button>
        ))}
      </div>
    </div>
  );
}

function TierProgress({
  count,
  target,
  label,
}: {
  count: number;
  target: number;
  label: string;
}) {
  const percent = Math.min(100, Math.round((count / target) * 100));

  return (
    <div className="flex flex-col gap-2">
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={target}
        aria-valuenow={Math.min(count, target)}
        aria-label={label}
        className="h-2 overflow-hidden rounded-full bg-foreground/10"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width]"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="text-[13px] text-foreground-2">{label}</p>
    </div>
  );
}
