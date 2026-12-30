"use client";

import GiftDone from "./gift-done";
import GiftForm from "./gift-form";
import { buyGift } from "@/lib/api/gift";
import GiftSummary from "./gift-summary";
import { useTranslations } from "next-intl";
import GiftCardPreview from "./gift-card-preview";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toAed } from "@/lib/business-settings-shared";
import PageHeading from "@/components/main/page-heading";
import type {
  Gift,
  GiftAircraftOption,
  GiftPaymentMethod,
  GiftRouteOption,
} from "@/types/gift";
import type { GiftItem } from "@/lib/gift-pricing";
import { useMemo, useRef, useState } from "react";
import { giftSchema, type GiftValues } from "@/lib/validations/gift";
import { usePageHeader } from "@/components/reusable/site-config-provider";
import { useBusinessSettings } from "@/components/reusable/business-settings-provider";

type Step = "form" | "payment" | "done";

// Starts on the middle preset, the first route and the first aircraft for
// its shortest booking, signed by the visitor.
const getDefaultValues = (
  presetsAed: number[],
  routes: GiftRouteOption[],
  aircraft: GiftAircraftOption[],
  senderName: string,
): GiftValues => ({
  type: "value",
  amountAed: presetsAed[Math.floor(presetsAed.length / 2)] ?? 0,
  product: "trial",
  trialRouteId: routes[0]?.id ?? 0,
  seats: 1,
  aircraftId: aircraft[0]?.id ?? 0,
  hours: aircraft[0]?.minHours ?? 1,
  recipientName: "",
  recipientEmail: "",
  recipientPhone: "",
  senderName,
  message: "",
  deliveryMode: "now",
  deliverOn: "",
});

// Build the gift → review and pay from the wallet or by card (POST
// /v1/gifts) → get the voucher code (by card: on /my-gifts once paid), with a
// live card preview alongside every step.
export default function GiftBuilder({
  routes,
  aircraft,
  signedIn,
  senderName,
}: {
  routes: GiftRouteOption[];
  aircraft: GiftAircraftOption[];
  signedIn: boolean;
  senderName: string;
}) {
  const t = useTranslations();
  const { gifts } = useBusinessSettings();
  const schema = useMemo(() => giftSchema(t, gifts), [t, gifts]);
  const defaultValues = useMemo(
    () =>
      getDefaultValues(
        gifts.value_presets.map(toAed),
        routes,
        aircraft,
        senderName,
      ),
    [gifts, routes, aircraft, senderName],
  );
  const form = useForm<GiftValues>({
    resolver: zodResolver(schema),
    defaultValues,
  });
  const values = useWatch({ control: form.control }) as GiftValues;
  const [step, setStep] = useState<Step>("form");
  const [gift, setGift] = useState<Gift | null>(null);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string>();
  // One key per visit to the payment step: retrying the same gift (say after
  // a timeout) can't buy it twice, editing it makes a new one.
  const idempotencyKey = useRef<string>("");
  const item: GiftItem = {
    route: routes.find((option) => option.id === values.trialRouteId),
    aircraft: aircraft.find((option) => option.id === values.aircraftId),
  };

  const goTo = (next: Step) => {
    if (next === "payment") idempotencyKey.current = crypto.randomUUID();
    setPayError(undefined);
    setStep(next);
    window.scrollTo({ top: 0 });
  };

  const pay = async (method: GiftPaymentMethod) => {
    setPaying(true);
    setPayError(undefined);
    const result = await buyGift(
      form.getValues(),
      idempotencyKey.current,
      method,
    );
    if (!result.ok) {
      setPaying(false);
      setPayError(result.message);
      return;
    }
    // By card: the gateway's page, which sends the buyer to /my-gifts. The
    // button keeps its spinner until the page goes.
    if (result.data.checkout?.url) {
      window.location.assign(result.data.checkout.url);
      return;
    }
    setPaying(false);
    setGift(result.data.gift);
    goTo("done");
  };

  const startOver = () => {
    form.reset(defaultValues);
    setGift(null);
    goTo("form");
  };

  // The dashboard's heading is the form's; payment and done keep ours.
  const header = usePageHeader("gift");
  const titles: Record<Step, string> = {
    form: header.title ?? t("Pages.GiftAFlight.title"),
    payment: t("Pages.GiftAFlight.paymentTitle"),
    done: t("Pages.GiftAFlight.doneTitle"),
  };

  return (
    <div className="flex flex-col gap-10">
      <PageHeading
        key={step}
        subtitle={header.eyebrow ?? t("Header.giftAFlight")}
        subtitleClassName="text-[14px] font-bold"
        title={titles[step]}
        description={
          step === "form"
            ? (header.subtitle ??
              t("Pages.GiftAFlight.description", {
                months: gifts.validity_months,
              }))
            : ""
        }
        descriptionClassName="max-w-[56ch]"
        animated
      />

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)] xl:grid-cols-[minmax(0,1fr)_minmax(0,520px)] xl:gap-14">
        <div className="order-2 min-w-0 lg:order-1">
          {step === "form" && (
            <GiftForm
              form={form}
              routes={routes}
              aircraft={aircraft}
              onSubmit={() => goTo("payment")}
            />
          )}

          {step === "payment" && (
            <GiftSummary
              values={values}
              item={item}
              signedIn={signedIn}
              paying={paying}
              error={payError}
              onBack={() => goTo("form")}
              onPay={pay}
            />
          )}

          {step === "done" && gift && (
            <GiftDone gift={gift} onAnother={startOver} />
          )}
        </div>

        <div className="order-1 flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:order-2 lg:self-start">
          <GiftCardPreview
            values={values}
            item={item}
            code={gift?.code ?? undefined}
          />

          {step !== "done" && (
            <p className="text-[13px] text-foreground-2/80">
              {t("Pages.GiftAFlight.preview.live")}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
