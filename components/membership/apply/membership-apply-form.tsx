"use client";

import {
  emptyMembershipApplication,
  membershipApplicationSchema,
  membershipApplicationSteps,
  membershipStepFields,
  type MembershipApplicationStep,
} from "@/lib/validations/membership";

import {
  primaryButtonClassName,
  type ApplicationFee,
  type PathwayPricing,
  type Values,
} from "./shared";
import type { PathwayPrices } from "@/constants/membership";

import { cn } from "@/lib/utils";
import { useState } from "react";
import ApplyDone from "./apply-done";
import { StepBar } from "./cards";
import ReviewStep from "./review-step";
import PaymentStep from "./payment-step";
import { useTranslations } from "next-intl";
import DocumentsStep from "./documents-step";
import { useAed } from "./use-application-options";
import { useApplySubmit } from "./use-apply-submit";
import { Button } from "@/components/ui/button";
import QualificationsStep from "./qualifications-step";
import type { Membership } from "@/types/membership";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import SubmitBtn from "@/components/reusable/submit-btn";

// Applying for club membership: qualifications → documents → review → fee.
// One form holds every step; Next checks only the current step's fields.
// Submitting uploads the ID (and the licence) and then applies; the fee is
// paid at the club, after which staff approve the application.
export default function MembershipApplyForm({
  fee,
  pathwayPrices,
  vatPercent,
}: {
  fee: ApplicationFee;
  pathwayPrices: PathwayPrices;
  vatPercent: number;
}) {
  const t = useTranslations();
  const aed = useAed();
  const [stepIndex, setStepIndex] = useState(0);
  const [applied, setApplied] = useState<Membership | null>(null);
  const step: MembershipApplicationStep = membershipApplicationSteps[stepIndex];
  const isLastStep = stepIndex === membershipApplicationSteps.length - 1;
  // The fee as paid, VAT included, like the total on the payment step.
  const pricing: PathwayPricing = {
    feeLabel: aed(fee.total),
    prices: pathwayPrices,
    vatPercent,
  };

  const form = useForm<Values>({
    resolver: zodResolver(membershipApplicationSchema(t)),
    defaultValues: emptyMembershipApplication,
    mode: "onTouched",
  });
  const { trigger, handleSubmit, formState, getValues, setValue } = form;

  const goTo = (target: number | MembershipApplicationStep) => {
    setStepIndex(
      typeof target === "number"
        ? target
        : membershipApplicationSteps.indexOf(target),
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onSubmit = useApplySubmit({
    setError: form.setError,
    onDocumentErrors: () => goTo("documents"),
    onApplied: (membership) => {
      setApplied(membership);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
  });

  const next = async () => {
    const valid = await trigger([...membershipStepFields[step]], {
      shouldFocus: true,
    });
    if (!valid) return;

    // The licence document's type is one of the types ticked before; with a
    // single one there's nothing to pick.
    if (step === "qualifications") {
      const types = getValues("licenceTypes");
      const current = getValues("licenceDocumentType");
      if (!current || !types.includes(current)) {
        setValue("licenceDocumentType", types.length === 1 ? types[0] : null);
      }
    }
    goTo(stepIndex + 1);
  };

  if (applied) return <ApplyDone membership={applied} />;

  return (
    <FormProvider {...form}>
      <form
        noValidate
        className="flex flex-col gap-6"
        // Enter in a field moves on instead of submitting early.
        onSubmit={(event) => {
          if (isLastStep) return handleSubmit(onSubmit)(event);
          event.preventDefault();
          void next();
        }}
      >
        <StepBar current={stepIndex} />

        {step === "qualifications" && (
          <QualificationsStep pricing={pricing} />
        )}
        {step === "documents" && <DocumentsStep />}
        {step === "review" && <ReviewStep pricing={pricing} goTo={goTo} />}
        {step === "payment" && <PaymentStep fee={fee} />}

        <div className="flex gap-3">
          {stepIndex > 0 && (
            <Button
              type="button"
              variant="outline"
              onClick={() => goTo(stepIndex - 1)}
              disabled={formState.isSubmitting}
              className={cn(
                primaryButtonClassName,
                "border-border bg-transparent text-primary hover:bg-foreground/5",
              )}
            >
              {t("Pages.Membership.application.actions.back")}
            </Button>
          )}
          {isLastStep ? (
            <SubmitBtn
              loading={formState.isSubmitting}
              loadingLabel={t(
                "Pages.Membership.application.payment.submitting",
              )}
              className={cn(primaryButtonClassName, "w-auto")}
            >
              {t("Pages.Membership.application.payment.submit")}
            </SubmitBtn>
          ) : (
            <Button type="submit" className={primaryButtonClassName}>
              {t("Pages.Membership.application.actions.next")}
            </Button>
          )}
        </div>
      </form>
    </FormProvider>
  );
}
