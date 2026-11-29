"use client";

import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useTranslations } from "next-intl";
import { zodResolver } from "@hookform/resolvers/zod";
import { getErrorMessage } from "@/lib/utils";
import { scenicFlights } from "@/constants/flights";
import { createGift, type CreatedGift } from "@/lib/api/gift";
import { giftSchema, type GiftValues } from "@/lib/validations/gift";
import PageHeading from "@/components/main/page-heading";
import { usePageHeader } from "@/components/reusable/site-config-provider";
import { useBusinessSettings } from "@/components/reusable/business-settings-provider";
import { toAed } from "@/lib/business-settings-shared";
import GiftCardPreview from "./gift-card-preview";
import GiftDone from "./gift-done";
import GiftForm from "./gift-form";
import GiftSummary from "./gift-summary";

type Step = "form" | "payment" | "done";

// Starts on the middle preset.
const getDefaultValues = (presetsAed: number[]): GiftValues => ({
  type: "value",
  amountAed: presetsAed[Math.floor(presetsAed.length / 2)] ?? 0,
  flightKey: scenicFlights[0].key,
  seats: 1,
  recipientName: "",
  recipientEmail: "",
  recipientPhone: "",
  senderName: "",
  message: "",
  deliveryMode: "now",
  deliverOn: "",
});

// Build the gift → review and pay → get the voucher code, with a live card
// preview alongside every step.
export default function GiftBuilder() {
  const t = useTranslations();
  const { gifts } = useBusinessSettings();
  const schema = useMemo(() => giftSchema(t, gifts), [t, gifts]);
  const defaultValues = useMemo(
    () => getDefaultValues(gifts.value_presets.map(toAed)),
    [gifts],
  );
  const form = useForm<GiftValues>({
    resolver: zodResolver(schema),
    defaultValues,
  });
  const values = useWatch({ control: form.control }) as GiftValues;
  const [step, setStep] = useState<Step>("form");
  const [gift, setGift] = useState<CreatedGift | null>(null);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string>();

  const goTo = (next: Step) => {
    setStep(next);
    window.scrollTo({ top: 0 });
  };

  const pay = async () => {
    setPaying(true);
    setPayError(undefined);
    try {
      setGift(await createGift(form.getValues(), gifts.validity_months));
      goTo("done");
    } catch (error) {
      setPayError(getErrorMessage(error, t("Pages.GiftAFlight.summary.error")));
    } finally {
      setPaying(false);
    }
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

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] lg:gap-14">
        <div className="order-2 min-w-0 lg:order-1">
          {step === "form" && (
            <GiftForm form={form} onSubmit={() => goTo("payment")} />
          )}
          {step === "payment" && (
            <GiftSummary
              values={values}
              paying={paying}
              error={payError}
              onBack={() => goTo("form")}
              onPay={pay}
            />
          )}
          {step === "done" && gift && (
            <GiftDone values={values} gift={gift} onAnother={startOver} />
          )}
        </div>

        <div className="order-1 flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:order-2 lg:self-start">
          <GiftCardPreview values={values} code={gift?.code} />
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
