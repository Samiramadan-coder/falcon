"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { Building2 } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { businessRoutes } from "@/constants/business";
import { SIGN_IN_PATH, callbackQuery } from "@/lib/auth-routes";
import {
  payOrderByCard,
  placeCorporateOrder,
  requestQuote,
  type PlaceOrderValues,
} from "@/lib/api/corporate";
import type { ActionFailure } from "@/lib/api/errors";
import {
  clearBusinessDraft,
  saveBusinessDraft,
  saveQuote,
  useBusinessDraft,
  useStoredQuote,
  type CheckoutFormDraft,
} from "@/lib/business-draft";
import {
  businessCheckoutSchema,
  normaliseTrn,
  TRN_LENGTH,
  type BusinessCheckoutValues,
} from "@/lib/validations/business-checkout";
import { useCorporatePrice } from "@/hooks/use-corporate-price";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import PageHeading from "@/components/main/page-heading";
import SubmitBtn from "@/components/reusable/submit-btn";
import LabeledField, {
  controlClassName,
} from "@/components/reusable/labeled-field";
import CorporateTotals from "@/components/business/corporate-totals";
import PaymentMethodOptions from "./payment-method-options";
import type {
  CorporateCatalog,
  CorporateCompany,
  CorporateOrderInput,
  CorporatePaymentMethod,
  CorporatePrice,
  CorporateQuote,
} from "@/types/corporate";

type Props = {
  catalog: CorporateCatalog;
  company: CorporateCompany | null;
  // Null when signed out: they can look and ask for a quote, and sign in to
  // place the order.
  user: { name: string; email: string; mobile: string } | null;
  // From ?package=, over whatever the builder saved.
  seed: CorporateOrderInput | null;
  // From ?quote=: the order keeps that quote's prices.
  quoteNumber: string | null;
  // The quote, when the signed-in customer asked for it.
  serverQuote: CorporateQuote | null;
  // This page with its query, to come back to after signing in.
  returnTo: string;
};

// The API's field names on a first order → the form's.
const API_FIELDS: Record<string, keyof BusinessCheckoutValues> = {
  "company.name": "companyName",
  "company.trade_licence_number": "tradeLicenceNumber",
  "company.trn": "trn",
  "company.address": "address",
  "company.city": "city",
  "company.contact_name": "contactName",
  "company.email": "email",
  "company.phone": "phone",
  delivery_address: "deliveryAddress",
  delivery_contact_name: "deliveryContactName",
  delivery_phone: "deliveryPhone",
  payment_method: "paymentMethod",
};

const optional = (value: string) => value.trim() || undefined;

const sameInput = (a?: CorporateOrderInput, b?: CorporateOrderInput | null) =>
  JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

function Section({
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
    <section
      aria-labelledby={id}
      className="flex flex-col gap-5 rounded-[28px] border border-border bg-card p-6 md:p-8"
    >
      <div className="flex flex-col gap-1.5">
        <h2 id={id} className="text-[22px] font-bold">
          {title}
        </h2>
        {description && (
          <p className="text-[14px] text-foreground-2">{description}</p>
        )}
      </div>
      {children}
    </section>
  );
}

export default function BusinessCheckout(props: Props) {
  const draft = useBusinessDraft();
  const storedQuote = useStoredQuote(props.quoteNumber ?? "");

  // The seed from ?package= is kept as the draft, so the lines survive the
  // trip to sign in even if the address loses its query.
  useEffect(() => {
    if (props.seed && draft !== undefined && !sameInput(draft?.input, props.seed)) {
      saveBusinessDraft({ input: props.seed });
    }
  }, [props.seed, draft]);

  // Session storage is only readable in the browser.
  if (draft === undefined || storedQuote === undefined) {
    return (
      <div
        aria-busy="true"
        className="h-96 animate-pulse rounded-[28px] border border-border bg-card"
      />
    );
  }

  return (
    <CheckoutBody
      {...props}
      input={props.seed ?? draft?.input ?? null}
      initialForm={draft?.form}
      quote={props.serverQuote ?? storedQuote}
    />
  );
}

function CheckoutBody({
  catalog,
  company,
  user,
  quoteNumber,
  returnTo,
  input,
  initialForm,
  quote,
}: Props & {
  input: CorporateOrderInput | null;
  initialForm: Partial<CheckoutFormDraft> | undefined;
  quote: CorporateQuote | null;
}) {
  const t = useTranslations("Pages.ForBusiness.checkout");
  // The schema factories take the root translator.
  const tRoot = useTranslations();
  const locale = useLocale() as Locale;
  const router = useRouter();

  const hasCompany = !!company;
  const quoteMode = !!quoteNumber;
  const { state: priceState, retry } = useCorporatePrice(
    quoteMode ? null : input,
  );
  const price: CorporatePrice | null = quoteMode
    ? (quote?.price ?? null)
    : priceState.status === "ready"
      ? priceState.price
      : null;
  const printed = (price?.delivery ?? input?.delivery) === "printed";

  // A new form per mount: what was typed before signing in is restored from
  // the draft (never the terms: those are accepted again).
  const [initial] = useState(initialForm);
  const schema = useMemo(
    () => businessCheckoutSchema(tRoot, { hasCompany, printed }),
    [tRoot, hasCompany, printed],
  );
  const form = useForm<BusinessCheckoutValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      companyName: initial?.companyName ?? "",
      tradeLicenceNumber: initial?.tradeLicenceNumber ?? "",
      trn: initial?.trn ?? "",
      address: initial?.address ?? "",
      city: initial?.city ?? "",
      contactName: initial?.contactName ?? user?.name ?? "",
      email: initial?.email ?? user?.email ?? "",
      phone: initial?.phone ?? user?.mobile ?? "",
      paymentMethod:
        (initial?.paymentMethod as CorporatePaymentMethod | undefined) ??
        "bank_transfer",
      deliveryAddress: initial?.deliveryAddress ?? "",
      deliveryContactName: initial?.deliveryContactName ?? user?.name ?? "",
      deliveryPhone: initial?.deliveryPhone ?? user?.mobile ?? "",
      terms: false,
    },
  });
  const {
    register,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = form;
  const paymentMethod = useWatch({ control, name: "paymentMethod" });
  const terms = useWatch({ control, name: "terms" });

  // The chosen method closes if the total changes (invoice needs a minimum).
  useEffect(() => {
    const open = price?.payment_methods;
    if (open && !open.includes(paymentMethod) && open[0]) {
      setValue("paymentMethod", open[0]);
    }
  }, [price, paymentMethod, setValue]);

  const [error, setError] = useState<string>();
  const [quoting, setQuoting] = useState(false);
  // One key per order payload: retrying the same order (say after a timeout)
  // can't place it twice, changing it makes a new one.
  const idempotency = useRef({ payload: "", key: "" });

  const expired = quote?.expired ?? false;
  const canOrder = quoteMode
    ? !!quoteNumber && !expired
    : priceState.status === "ready" && priceState.price.minimum.met;

  const showFailure = (failure: ActionFailure) => {
    for (const [name, message] of Object.entries(failure.fieldErrors ?? {})) {
      const field = API_FIELDS[name];
      if (field) form.setError(field, { message });
    }
    setError(failure.message);
  };

  const formDraft = (values: BusinessCheckoutValues): CheckoutFormDraft => ({
    companyName: values.companyName,
    tradeLicenceNumber: values.tradeLicenceNumber,
    trn: values.trn,
    address: values.address,
    city: values.city,
    contactName: values.contactName,
    email: values.email,
    phone: values.phone,
    paymentMethod: values.paymentMethod,
    deliveryAddress: values.deliveryAddress,
    deliveryContactName: values.deliveryContactName,
    deliveryPhone: values.deliveryPhone,
  });

  const placeOrder = async (values: BusinessCheckoutValues) => {
    setError(undefined);

    if (!user) {
      // Ordering needs an account: keep what was typed and come back.
      saveBusinessDraft({ form: formDraft(values) });
      router.push({
        pathname: SIGN_IN_PATH,
        query: callbackQuery(returnTo),
      });
      return;
    }
    if (!canOrder) return;

    const order: PlaceOrderValues = {
      ...(quoteMode && quoteNumber
        ? { quoteNumber }
        : { input: input ?? undefined }),
      paymentMethod: values.paymentMethod,
      ...(hasCompany
        ? {}
        : {
            company: {
              name: values.companyName.trim(),
              trade_licence_number: optional(values.tradeLicenceNumber),
              trn: optional(normaliseTrn(values.trn)),
              address: optional(values.address),
              city: optional(values.city),
              contact_name: optional(values.contactName),
              email: optional(values.email),
              phone: optional(values.phone),
            },
          }),
      ...(printed
        ? {
            delivery: {
              address: values.deliveryAddress.trim(),
              contactName: values.deliveryContactName.trim(),
              phone: values.deliveryPhone.trim(),
            },
          }
        : {}),
    };
    const payload = JSON.stringify(order);
    if (idempotency.current.payload !== payload) {
      idempotency.current = { payload, key: crypto.randomUUID() };
    }

    const result = await placeCorporateOrder(order, idempotency.current.key);
    if (!result.ok) return showFailure(result);

    clearBusinessDraft();
    if (values.paymentMethod === "card") {
      const card = await payOrderByCard(result.data.number);
      if (card.ok) {
        window.location.assign(card.data.url);
        return;
      }
      // The order exists and waits for payment: it opens, and says so.
    }
    router.push(businessRoutes.order(result.data.number));
  };

  // Called from the event, so the idempotency ref is not read while rendering.
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    void form.handleSubmit(placeOrder)(event);
  };

  const askForQuote = async () => {
    if (!input) return;
    setError(undefined);
    if (!hasCompany) {
      const valid = await form.trigger(["companyName", "contactName", "email"]);
      if (!valid) return;
    }
    const values = form.getValues();

    setQuoting(true);
    const result = await requestQuote(input, {
      companyName: company?.name ?? values.companyName,
      contactName: company?.contact_name ?? values.contactName ?? user?.name ?? "",
      contactEmail: company?.email ?? values.email ?? user?.email ?? "",
    });
    setQuoting(false);
    if (!result.ok) return showFailure(result);

    saveQuote(result.data);
    router.push(businessRoutes.quote(result.data.number));
  };

  if (!quoteMode && !input) {
    return (
      <div className="flex flex-col items-start gap-5 rounded-[28px] border border-border bg-card p-8">
        <h2 className="text-[22px] font-bold">{t("empty.title")}</h2>
        <p className="max-w-[56ch] text-[15px] text-foreground-2">
          {t("empty.description")}
        </p>
        <Link
          href="/business"
          className={cn(buttonVariants(), "h-12 rounded-full px-6 font-bold")}
        >
          {t("empty.cta")}
        </Link>
      </div>
    );
  }

  const termsText = catalog.terms[locale]?.trim();

  return (
    <div className="flex flex-col gap-10">
      <PageHeading
        subtitle={t("subtitle")}
        title={t("title")}
        description={quoteMode ? t("quoteDescription") : t("description")}
        animated
      />

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:gap-14">
        <form
          noValidate
          onSubmit={submit}
          className="order-2 flex min-w-0 flex-col gap-6 lg:order-1"
        >
          {hasCompany ? (
            <Section id="biz-company" title={t("sections.company")}>
              <div className="flex items-start gap-3 rounded-[14px] border border-primary bg-primary/10 p-3.5">
                <Building2
                  className="mt-0.5 size-5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <div className="flex min-w-0 flex-col gap-0.5 text-[15px]">
                  <span className="font-bold">{company.name}</span>
                  {company.trn && (
                    <span className="text-foreground-2">
                      {t("company.trn")}{" "}
                      <bdi dir="ltr">{company.trn}</bdi>
                    </span>
                  )}
                  {company.address && (
                    <span className="text-foreground-2">
                      {[company.address, company.city]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  )}
                </div>
              </div>
              {company.on_hold && (
                <p
                  role="alert"
                  className="rounded-[14px] border border-destructive/50 bg-destructive/10 px-4 py-3 text-[14px]"
                >
                  {t("company.onHold")}
                </p>
              )}
            </Section>
          ) : (
            <>
              <Section
                id="biz-company"
                title={t("sections.company")}
                description={t("sections.companyHint")}
              >
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <LabeledField
                    id="biz-company-name"
                    label={t("fields.companyName")}
                    error={errors.companyName}
                    required
                    className="md:col-span-2"
                  >
                    <Input
                      id="biz-company-name"
                      autoComplete="organization"
                      className={controlClassName}
                      aria-invalid={!!errors.companyName}
                      {...register("companyName")}
                    />
                  </LabeledField>

                  <LabeledField
                    id="biz-trn"
                    label={t("fields.trn")}
                    error={errors.trn}
                  >
                    <Input
                      id="biz-trn"
                      inputMode="numeric"
                      dir="ltr"
                      placeholder={"0".repeat(TRN_LENGTH)}
                      className={cn(controlClassName, "text-start")}
                      aria-invalid={!!errors.trn}
                      aria-describedby="biz-trn-hint"
                      {...register("trn")}
                    />
                    <p
                      id="biz-trn-hint"
                      className="text-[13px] text-foreground-2/80"
                    >
                      {t("fields.trnHint", { count: TRN_LENGTH })}
                    </p>
                  </LabeledField>

                  <LabeledField
                    id="biz-licence"
                    label={t("fields.tradeLicence")}
                    error={errors.tradeLicenceNumber}
                  >
                    <Input
                      id="biz-licence"
                      dir="ltr"
                      className={cn(controlClassName, "text-start")}
                      aria-invalid={!!errors.tradeLicenceNumber}
                      {...register("tradeLicenceNumber")}
                    />
                  </LabeledField>

                  <LabeledField
                    id="biz-address"
                    label={t("fields.address")}
                    error={errors.address}
                    required
                  >
                    <Input
                      id="biz-address"
                      autoComplete="street-address"
                      className={controlClassName}
                      aria-invalid={!!errors.address}
                      {...register("address")}
                    />
                  </LabeledField>

                  <LabeledField
                    id="biz-city"
                    label={t("fields.city")}
                    error={errors.city}
                    required
                  >
                    <Input
                      id="biz-city"
                      autoComplete="address-level2"
                      className={controlClassName}
                      aria-invalid={!!errors.city}
                      {...register("city")}
                    />
                  </LabeledField>
                </div>
              </Section>

              <Section id="biz-contact" title={t("sections.contact")}>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <LabeledField
                    id="biz-contact-name"
                    label={t("fields.contactName")}
                    error={errors.contactName}
                    required
                    className="md:col-span-2"
                  >
                    <Input
                      id="biz-contact-name"
                      autoComplete="name"
                      className={controlClassName}
                      aria-invalid={!!errors.contactName}
                      {...register("contactName")}
                    />
                  </LabeledField>

                  <LabeledField
                    id="biz-email"
                    label={t("fields.email")}
                    error={errors.email}
                    required
                  >
                    <Input
                      id="biz-email"
                      type="email"
                      dir="ltr"
                      autoComplete="email"
                      className={cn(controlClassName, "text-start")}
                      aria-invalid={!!errors.email}
                      {...register("email")}
                    />
                  </LabeledField>

                  <LabeledField
                    id="biz-phone"
                    label={t("fields.phone")}
                    error={errors.phone}
                    required
                  >
                    <Input
                      id="biz-phone"
                      type="tel"
                      dir="ltr"
                      autoComplete="tel"
                      className={cn(controlClassName, "text-start")}
                      aria-invalid={!!errors.phone}
                      {...register("phone")}
                    />
                  </LabeledField>
                </div>
              </Section>
            </>
          )}

          {printed && (
            <Section
              id="biz-delivery"
              title={t("sections.delivery")}
              description={t("sections.deliveryHint")}
            >
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <LabeledField
                  id="biz-delivery-address"
                  label={t("fields.deliveryAddress")}
                  error={errors.deliveryAddress}
                  required
                  className="md:col-span-2"
                >
                  <Input
                    id="biz-delivery-address"
                    autoComplete="shipping street-address"
                    className={controlClassName}
                    aria-invalid={!!errors.deliveryAddress}
                    {...register("deliveryAddress")}
                  />
                </LabeledField>

                <LabeledField
                  id="biz-delivery-name"
                  label={t("fields.deliveryContactName")}
                  error={errors.deliveryContactName}
                  required
                >
                  <Input
                    id="biz-delivery-name"
                    className={controlClassName}
                    aria-invalid={!!errors.deliveryContactName}
                    {...register("deliveryContactName")}
                  />
                </LabeledField>

                <LabeledField
                  id="biz-delivery-phone"
                  label={t("fields.deliveryPhone")}
                  error={errors.deliveryPhone}
                  required
                >
                  <Input
                    id="biz-delivery-phone"
                    type="tel"
                    dir="ltr"
                    className={cn(controlClassName, "text-start")}
                    aria-invalid={!!errors.deliveryPhone}
                    {...register("deliveryPhone")}
                  />
                </LabeledField>
              </div>
            </Section>
          )}

          <Section id="biz-payment" title={t("sections.payment")}>
            <PaymentMethodOptions
              catalog={catalog}
              company={company}
              price={price}
              value={paymentMethod}
              onChange={(method) => setValue("paymentMethod", method)}
            />
          </Section>

          <Section id="biz-review" title={t("sections.review")}>
            {termsText && (
              <div
                tabIndex={0}
                aria-label={t("termsLabel")}
                className="max-h-60 overflow-y-auto whitespace-pre-line rounded-[14px] border border-border bg-background px-4 py-3 text-[14px] leading-relaxed text-foreground-2 outline-none focus-visible:ring-2 focus-visible:ring-primary/55"
              >
                {termsText}
              </div>
            )}
            <div className="flex items-start gap-3 text-[15px]">
              <Checkbox
                id="biz-terms"
                checked={terms}
                onCheckedChange={(checked) =>
                  setValue("terms", checked === true, {
                    shouldValidate: form.formState.isSubmitted,
                  })
                }
                aria-invalid={!!errors.terms}
                className="mt-0.5 size-5"
              />
              <label htmlFor="biz-terms" className="cursor-pointer">
                {t("terms")}
              </label>
            </div>
            <FieldError errors={[errors.terms]} />
          </Section>

          {expired && (
            <p
              role="alert"
              className="rounded-[14px] border border-destructive/50 bg-destructive/10 px-4 py-3 text-[14px]"
            >
              {t("quoteExpired")}
            </p>
          )}
          <FieldError className="text-[15px]" errors={[{ message: error }]} />

          {!user && (
            <p
              role="status"
              className="rounded-[14px] border border-border bg-foreground/5 px-4 py-3 text-[14px]"
            >
              {t("signInNote")}
            </p>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <SubmitBtn
              loading={isSubmitting}
              disabled={!canOrder || quoting}
              label={user ? t("submit.place") : t("submit.signIn")}
              loadingLabel={t("submit.placing")}
              className="h-14 px-8 text-[16px] hover:brightness-110 sm:w-fit"
            />
            {!quoteMode && (
              <Button
                type="button"
                variant="outline"
                disabled={!canOrder || isSubmitting || quoting}
                onClick={askForQuote}
                className="h-14 cursor-pointer rounded-full px-8 text-[16px] font-bold"
              >
                {quoting ? t("submit.quoting") : t("submit.quote")}
              </Button>
            )}
          </div>
        </form>

        <aside
          aria-label={t("summary.title")}
          className="order-1 flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:order-2 lg:self-start"
        >
          <div className="flex flex-col gap-5 rounded-[28px] border border-border bg-card p-6 md:p-8">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-[22px] font-bold">{t("summary.title")}</h2>
              {quoteNumber && (
                <span
                  dir="ltr"
                  className="rounded-full border border-primary/60 px-3 py-1 text-[13px] font-bold text-primary"
                >
                  {quoteNumber}
                </span>
              )}
            </div>

            {price ? (
              <CorporateTotals price={price} showNotes={!quoteMode} />
            ) : quoteMode ? (
              <p className="text-[15px] text-foreground-2">
                {t("summary.quotePrices")}
              </p>
            ) : priceState.status === "error" ? (
              <div role="alert" className="flex flex-col items-start gap-3">
                <p className="text-[15px]">{priceState.message}</p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={retry}
                  className="cursor-pointer rounded-full"
                >
                  {t("summary.retry")}
                </Button>
              </div>
            ) : (
              <div
                aria-busy="true"
                aria-label={t("summary.loading")}
                className="flex flex-col gap-3"
              >
                {[0, 1, 2, 3].map((row) => (
                  <div
                    key={row}
                    className="h-6 animate-pulse rounded-md bg-foreground/10"
                  />
                ))}
              </div>
            )}

            {!quoteMode && (
              <Link
                href="/business"
                className="w-fit text-[14px] font-semibold text-primary hover:underline"
              >
                {t("summary.change")}
              </Link>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
