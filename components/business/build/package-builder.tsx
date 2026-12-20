"use client";

import { useEffect, useState } from "react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import {
  Check,
  Download,
  ImagePlus,
  Mail,
  Minus,
  Plus,
  Printer,
  X,
} from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { getDirection, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import {
  businessRoutes,
} from "@/constants/business";
import {
  saveBusinessDraft,
  useBusinessDraft,
} from "@/lib/business-draft";
import { useCorporatePrice } from "@/hooks/use-corporate-price";
import { useMoney } from "@/components/booking/use-money";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PageHeading from "@/components/main/page-heading";
import BackLink from "@/components/reusable/detail/back-link";
import CorporateTotals from "@/components/business/corporate-totals";
import VoucherCard from "@/components/business/voucher-card";
import type {
  CorporateCatalog,
  CorporateCatalogPackage,
  CorporateDelivery,
  CorporateOrderInput,
  CorporatePackageLine,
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

const DELIVERY_ICONS: Record<CorporateDelivery, typeof Mail> = {
  digital: Download,
  email: Mail,
  printed: Printer,
};

// Whatever order the lines come in.
const sameLines = (a: CorporatePackageLine[], b: CorporatePackageLine[]) =>
  a.length === b.length &&
  a.every((line) =>
    b.some(
      (other) =>
        other.product === line.product && other.quantity === line.quantity,
    ),
  );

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

            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex min-w-0 flex-col gap-1">
                  <label
                    htmlFor="build-logo"
                    className="cursor-pointer text-[17px] font-bold"
                  >
                    {t("sections.logo")}
                  </label>
                  <p
                    id="build-logo-description"
                    className="text-[15px] text-foreground-2"
                  >
                    {t("logo.fee", {
                      price: money(
                        catalog.logo_fee.amount,
                        catalog.logo_fee.currency,
                      ),
                    })}
                  </p>
                </div>
                <Switch
                  id="build-logo"
                  size="lg"
                  checked={input.logo}
                  onCheckedChange={toggleLogo}
                  aria-describedby="build-logo-description"
                  className="cursor-pointer data-unchecked:border-border [&_[data-slot=switch-thumb]]:data-unchecked:bg-foreground"
                />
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

              <div
                aria-label={t("logo.previewLabel")}
                role="group"
                className="flex max-w-110 flex-col gap-4"
              >
                <VoucherCard
                  title={firstProduct?.name[locale] ?? t("logo.previewTitle")}
                  code="EFA-2026-0147"
                  logoLabel={t("logo.previewLogo")}
                  logoSrc={input.logo ? logoUrl : null}
                  voucherLabel={t("logo.previewVoucher")}
                />
                <p className="text-[14px] text-foreground-2">
                  {t("logo.previewHint")}
                </p>
              </div>
            </div>
          </BuilderSection>

          <BuilderSection
            id="build-delivery"
            title={t("sections.delivery")}
            description={t("delivery.description")}
          >
            <RadioGroup
              dir={getDirection(locale)}
              aria-labelledby="build-delivery"
              value={input.delivery}
              onValueChange={(delivery) =>
                update({ delivery: delivery as CorporateDelivery })
              }
              className="gap-4 md:grid-cols-3"
            >
              {catalog.deliveries.map((delivery) => {
                const active = input.delivery === delivery;
                const Icon = DELIVERY_ICONS[delivery];
                const id = `build-delivery-${delivery}`;

                return (
                  <label
                    key={delivery}
                    htmlFor={id}
                    className={cn(
                      "relative flex cursor-pointer flex-col gap-3 rounded-[20px] border p-4 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-primary/55",
                      active
                        ? "border-primary bg-card-2"
                        : "border-border bg-card hover:border-foreground/40",
                    )}
                  >
                    <RadioGroupItem
                      id={id}
                      value={delivery}
                      aria-labelledby={`${id}-title`}
                      aria-describedby={`${id}-details`}
                      className="pointer-events-none absolute size-px opacity-0"
                    />
                    <span className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-background text-primary"
                      >
                        <Icon className="size-5" strokeWidth={1.75} />
                      </span>
                      <span
                        id={`${id}-title`}
                        className="min-w-0 flex-1 text-[17px] font-bold"
                      >
                        {t(`delivery.options.${delivery}.title`)}
                      </span>
                      {active && (
                        <Check
                          aria-hidden="true"
                          className="size-5 shrink-0 text-primary"
                        />
                      )}
                    </span>
                    <span
                      id={`${id}-details`}
                      className="flex flex-1 flex-col justify-between gap-3 text-[15px]"
                    >
                      <span className="text-foreground-2">
                        {t(`delivery.options.${delivery}.description`)}
                      </span>
                      <span className="font-bold text-primary">
                        {delivery === "printed"
                          ? [
                              t("delivery.perCard", {
                                price: money(
                                  catalog.print_fee_per_card.amount,
                                  catalog.print_fee_per_card.currency,
                                ),
                              }),
                              catalog.delivery_fee.amount > 0 &&
                                t("delivery.deliveryFee", {
                                  price: money(
                                    catalog.delivery_fee.amount,
                                    catalog.delivery_fee.currency,
                                  ),
                                }),
                            ]
                              .filter(Boolean)
                              .join(" · ")
                          : t("delivery.free")}
                      </span>
                    </span>
                  </label>
                );
              })}
            </RadioGroup>
            {input.delivery === "printed" && (
              <p className="rounded-[14px] border border-border bg-foreground/5 px-4 py-3 text-[14px]">
                {t("delivery.readyBy", {
                  days: catalog.print_ready_days,
                  date: format.dateTime(readyBy(catalog.print_ready_days), {
                    dateStyle: "long",
                  }),
                })}
              </p>
            )}
          </BuilderSection>
        </div>

        <aside
          aria-labelledby="build-summary"
          className="min-w-0 rounded-[28px] border border-border bg-card lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto lg:[scrollbar-width:thin]"
        >
          <div className="flex flex-col gap-5 p-6">
            <h2
              id="build-summary"
              className="font-big-shoulders text-[28px] font-extrabold leading-none rtl:leading-[1.25]"
            >
              {t("summary.title")}
            </h2>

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

function BuilderSection({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2
          id={id}
          className="font-big-shoulders text-[36px] font-extrabold leading-none text-hz-sand md:text-[42px] rtl:leading-[1.25]"
        >
          {title}
        </h2>
        {description && (
          <p className="text-[16px] text-foreground-2">{description}</p>
        )}
      </div>
      {children}
    </section>
  );
}

// A voucher with its quantity. Wallet credits share one card, so their rows
// come without a description.
function ProductRow({
  product,
  quantity,
  total,
  detailed = false,
  onChange,
}: {
  product: CorporateProduct;
  quantity: number;
  // The line's amount from the API; null while it loads.
  total: string | null;
  // Shows the description and the larger price.
  detailed?: boolean;
  onChange: (quantity: number) => void;
}) {
  const t = useTranslations("Pages.ForBusiness.build");
  const locale = useLocale() as Locale;
  const money = useMoney();
  const name = product.name[locale];
  const inputId = `build-qty-${product.key}`;

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between md:gap-5">
      <div className="flex min-w-0 items-center gap-4 md:gap-5">
        <div className="flex min-w-0 flex-col gap-1.5">
          <label
            htmlFor={inputId}
            className={cn("font-bold", detailed ? "text-[18px]" : "text-[17px]")}
          >
            {name}
          </label>
          {detailed && (
            <span className="text-[15px] text-foreground-2">
              {product.description[locale]}
            </span>
          )}
          <span
            className={cn(
              "text-[15px]",
              detailed ? "font-bold text-primary" : "text-foreground-2",
            )}
          >
            {t("products.unit", {
              price: money(product.price.amount, product.price.currency),
            })}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 flex-col gap-2 sm:items-end">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={t("quantity.decrease", { name })}
            disabled={quantity <= 0}
            onClick={() => onChange(quantity - 1)}
            className="size-11 cursor-pointer rounded-full border-foreground/40 bg-transparent"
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
            className="h-11 w-20 rounded-[14px] bg-background text-center text-[17px] font-bold tabular-nums md:text-[17px]"
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={t("quantity.increase", { name })}
            disabled={quantity >= MAX_QUANTITY}
            onClick={() => onChange(quantity + 1)}
            className="size-11 cursor-pointer rounded-full border-foreground/40 bg-transparent"
          >
            <Plus aria-hidden="true" />
          </Button>
        </div>

        <div className="flex gap-2">
          {QUICK_ADD.map((step) => (
            <Button
              key={step}
              type="button"
              variant="outline"
              aria-label={t("quantity.add", { count: step, name })}
              onClick={() => onChange(quantity + step)}
              className="h-9 min-w-13 cursor-pointer rounded-full bg-transparent px-3 text-[14px] font-bold text-foreground-2 tabular-nums hover:border-primary hover:bg-transparent"
            >
              <bdi dir="ltr">+{step}</bdi>
            </Button>
          ))}
        </div>

        {/* Keeps its height while the price loads, so the rows don't jump. */}
        {quantity > 0 && (
          <p className="min-h-6 text-[15px] text-foreground-2">
            {total && (
              <>
                {t("products.lineTotal")}{" "}
                <span className="font-bold text-foreground">{total}</span>
              </>
            )}
          </p>
        )}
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
