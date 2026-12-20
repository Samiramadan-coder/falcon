"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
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
import { sameOrderInput } from "@/lib/corporate-order";
import {
  businessCheckoutSchema,
  normaliseTrn,
  type BusinessCheckoutValues,
} from "@/lib/validations/business-checkout";
import { useCorporatePrice } from "@/hooks/use-corporate-price";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldError } from "@/components/ui/field";
import { useFeatures } from "@/components/reusable/site-config-provider";
import SubmitBtn from "@/components/reusable/submit-btn";
import BusinessLoading from "@/components/business/business-loading";
import SectionCard from "@/components/business/section-card";
import BackLink from "@/components/reusable/detail/back-link";
import CheckoutReview from "./checkout-review";
import CheckoutSummary from "./checkout-summary";
import CheckoutSteps, { type CheckoutStep } from "./checkout-steps";
import CompanyStep from "./company-step";
import PaymentMethodOptions from "./payment-method-options";
import type {
  CorporateCatalog,
  CorporateCompany,
  CorporateOrderInput,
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

// What the first step asks for; terms are accepted on the last one.
const COMPANY_FIELDS = [
  "companyName",
  "tradeLicenceNumber",
  "trn",
  "address",
  "city",
  "contactName",
  "email",
  "phone",
  "deliveryAddress",
  "deliveryContactName",
  "deliveryPhone",
] as const satisfies readonly (keyof BusinessCheckoutValues)[];

// The step that shows the first of these fields, to open it on an error.
function stepOf(fields: string[]): CheckoutStep | null {
  if (fields.some((field) => COMPANY_FIELDS.some((name) => name === field))) {
    return "company";
  }
  if (fields.includes("paymentMethod")) return "payment";
  return null;
}

const optional = (value: string) => value.trim() || undefined;

export default function BusinessCheckout(props: Props) {
  const draft = useBusinessDraft();
  const storedQuote = useStoredQuote(props.quoteNumber ?? "");

  // The seed from ?package= is kept as the draft, so the lines survive the
  // trip to sign in even if the address loses its query.
  useEffect(() => {
    if (
      props.seed &&
      draft !== undefined &&
      !sameOrderInput(draft?.input, props.seed)
    ) {
      saveBusinessDraft({ input: props.seed });
    }
  }, [props.seed, draft]);

  if (draft === undefined || storedQuote === undefined) {
    return <BusinessLoading />;
  }

  return (
    <CheckoutBody
      {...props}
      input={props.seed ?? draft?.input ?? null}
      initialForm={draft?.form}
      resumeReview={draft?.resumeReview ?? false}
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
  resumeReview,
  quote,
}: Props & {
  input: CorporateOrderInput | null;
  initialForm: Partial<CheckoutFormDraft> | undefined;
  resumeReview: boolean;
  quote: CorporateQuote | null;
}) {
  const t = useTranslations("Pages.ForBusiness.checkout");
  // The schema factories take the root translator.
  const tRoot = useTranslations();
  const locale = useLocale() as Locale;
  const router = useRouter();
  const cardsOn = useFeatures().isFeatureOn("cardPayments");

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
    // The first step is checked before the form is submitted: its errors
    // must clear while they are being fixed.
    mode: "onTouched",
    defaultValues: {
      companyName: initial?.companyName ?? "",
      tradeLicenceNumber: initial?.tradeLicenceNumber ?? "",
      trn: initial?.trn ?? "",
      address: initial?.address ?? "",
      city: initial?.city ?? "",
      contactName: initial?.contactName ?? user?.name ?? "",
      email: initial?.email ?? user?.email ?? "",
      phone: initial?.phone ?? user?.mobile ?? "",
      paymentMethod: initial?.paymentMethod ?? "bank_transfer",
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
  // Card stays out of reach while the cardPayments switch is off (EFA-112).
  useEffect(() => {
    const open = price?.payment_methods.filter(
      (method) => method !== "card" || cardsOn,
    );
    if (paymentMethod === "card" && !cardsOn) {
      setValue("paymentMethod", open?.[0] ?? "bank_transfer");
    } else if (open && !open.includes(paymentMethod) && open[0]) {
      setValue("paymentMethod", open[0]);
    }
  }, [price, paymentMethod, cardsOn, setValue]);

  const [step, setStep] = useState<CheckoutStep>(
    resumeReview ? "review" : "company",
  );
  // Only the return from signing in skips ahead, not a later visit.
  useEffect(() => {
    if (resumeReview) saveBusinessDraft({ resumeReview: false });
  }, [resumeReview]);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const shownStep = useRef(step);
  // A new step starts at its heading, for the eye and for screen readers.
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [step]);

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
    const fields: string[] = [];
    for (const [name, message] of Object.entries(failure.fieldErrors ?? {})) {
      const field = API_FIELDS[name];
      if (field) {
        form.setError(field, { message });
        fields.push(field);
      }
    }
    const errorStep = stepOf(fields);
    if (errorStep) setStep(errorStep);
    setError(failure.message);
  };

  // Typed details survive a refresh and a visit to the builder.
  const keepForm = () => saveBusinessDraft({ form: form.getValues() });

  const goTo = (next: CheckoutStep) => {
    setError(undefined);
    keepForm();
    setStep(next);
  };

  // Marked as touched so each error clears as soon as its field is fixed.
  const checkFields = (
    fields: readonly (keyof BusinessCheckoutValues)[],
  ): Promise<boolean> => {
    for (const name of fields) {
      setValue(name, form.getValues(name), { shouldTouch: true });
    }
    return form.trigger(fields, { shouldFocus: true });
  };

  const placeOrder = async (values: BusinessCheckoutValues) => {
    setError(undefined);

    if (!user) {
      // Ordering needs an account: keep what was typed and come back.
      saveBusinessDraft({ form: values, resumeReview: true });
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
    if (step === "company") {
      event.preventDefault();
      void checkFields(COMPANY_FIELDS).then(
        (valid) => valid && goTo("payment"),
      );
      return;
    }
    if (step === "payment") {
      event.preventDefault();
      goTo("review");
      return;
    }
    void form.handleSubmit(placeOrder, (invalid) => {
      const errorStep = stepOf(Object.keys(invalid));
      if (errorStep) setStep(errorStep);
    })(event);
  };

  const askForQuote = async () => {
    if (!input) return;
    setError(undefined);
    if (!hasCompany) {
      const valid = await checkFields(["companyName", "contactName", "email"]);
      if (!valid) {
        setStep("company");
        return;
      }
    }
    const values = form.getValues();

    setQuoting(true);
    const result = await requestQuote(input, {
      companyName: company?.name ?? values.companyName,
      contactName:
        company?.contact_name ?? values.contactName ?? user?.name ?? "",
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
    <div className="flex flex-col gap-6">
      <BackLink
        href={
          quoteNumber ? businessRoutes.quote(quoteNumber) : businessRoutes.build
        }
        label={quoteNumber ? t("back.quote") : t("back.builder")}
        onClick={keepForm}
        className="w-fit justify-start font-semibold"
      />

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
        <form
          noValidate
          onSubmit={submit}
          className="flex min-w-0 flex-col gap-5"
        >
          <CheckoutSteps current={step} />
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="font-big-shoulders text-[40px] font-extrabold leading-none text-hz-sand outline-none md:text-[44px] rtl:leading-[1.25]"
          >
            {t(`stepTitles.${step}`)}
          </h1>

          {step === "company" && (
            <CompanyStep
              register={register}
              errors={errors}
              company={company}
              printed={printed}
            />
          )}

          {step === "payment" && (
            <PaymentMethodOptions
              catalog={catalog}
              company={company}
              price={price}
              value={paymentMethod}
              onChange={(method) => setValue("paymentMethod", method)}
            />
          )}

          {step === "review" && (
            <>
              <CheckoutReview
                values={form.getValues()}
                company={company}
                printed={printed}
                onEdit={goTo}
              />
              <SectionCard id="biz-terms-title" title={t("termsLabel")}>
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
              </SectionCard>
            </>
          )}

          {expired && (
            <p
              role="alert"
              className="rounded-[14px] border border-destructive/50 bg-destructive/10 px-4 py-3 text-[14px]"
            >
              {t("quoteExpired")}
            </p>
          )}
          <FieldError className="text-[15px]" errors={[{ message: error }]} />

          {step === "review" && !user && (
            <p
              role="status"
              className="rounded-[14px] border border-border bg-foreground/5 px-4 py-3 text-[14px]"
            >
              {t("signInNote")}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            {step !== "company" && (
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => goTo(step === "review" ? "payment" : "company")}
                className="h-12 cursor-pointer rounded-full px-6 text-[15px] font-bold"
              >
                {t("submit.back")}
              </Button>
            )}
            <SubmitBtn
              loading={isSubmitting}
              disabled={quoting || (step === "review" && !canOrder)}
              label={
                step === "company"
                  ? t("submit.toPayment")
                  : step === "payment"
                    ? t("submit.toReview")
                    : user
                      ? t("submit.place")
                      : t("submit.signIn")
              }
              loadingLabel={t("submit.placing")}
              className="h-12 w-fit px-6 text-[15px] hover:brightness-110"
            />
          </div>
        </form>

        <CheckoutSummary
          quoteNumber={quoteNumber}
          price={price}
          priceState={priceState}
          onRetry={retry}
          onLeave={keepForm}
          onQuote={askForQuote}
          quoting={quoting}
          quoteDisabled={!canOrder || isSubmitting}
        />
      </div>
    </div>
  );
}
