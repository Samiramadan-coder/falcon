import { z } from "zod";
import type { T } from "@/types/common";
import { giftConfig } from "@/constants/gift";
import { formatAmount } from "@/lib/utils";
import { toAed } from "@/lib/business-settings-shared";
import type { BusinessSettings } from "@/types/business-settings";

const NAME_MIN = 2;

// Local date as YYYY-MM-DD, which is what <input type="date"> uses.
export function todayIso() {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export const giftSchema = (t: T, gifts: BusinessSettings["gifts"]) =>
  z
    .object({
      type: z.enum(["value", "experience"]),

      amountAed: z.number(),

      // A trial route from GET /v1/trial-routes; 0 while none is picked.
      trialRouteId: z.number().int(),

      seats: z.number().int().min(1).max(giftConfig.maxSeats),

      recipientName: z
        .string()
        .trim()
        .min(NAME_MIN, t("Pages.GiftAFlight.validation.recipientName")),

      recipientEmail: z
        .string()
        .trim()
        .pipe(z.email(t("Pages.GiftAFlight.validation.recipientEmail"))),

      recipientPhone: z.string().trim(),

      senderName: z
        .string()
        .trim()
        .min(NAME_MIN, t("Pages.GiftAFlight.validation.senderName")),

      message: z.string().trim().max(gifts.message_max_chars),

      deliveryMode: z.enum(["now", "date"]),

      deliverOn: z.string(),
    })
    .superRefine((values, ctx) => {
      const minAmountAed = toAed(gifts.value_min);
      const maxAmountAed = toAed(gifts.value_max);
      if (
        values.type === "value" &&
        !(values.amountAed >= minAmountAed && values.amountAed <= maxAmountAed)
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["amountAed"],
          message: t("Pages.GiftAFlight.validation.amount", {
            min: formatAmount(minAmountAed),
            max: formatAmount(maxAmountAed),
          }),
        });
      }

      if (values.type === "experience" && values.trialRouteId <= 0) {
        ctx.addIssue({
          code: "custom",
          path: ["trialRouteId"],
          message: t("Pages.GiftAFlight.validation.route"),
        });
      }

      if (
        values.deliveryMode === "date" &&
        (!values.deliverOn || values.deliverOn < todayIso())
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["deliverOn"],
          message: t("Pages.GiftAFlight.validation.deliverOn"),
        });
      }
    });

export type GiftValues = z.infer<ReturnType<typeof giftSchema>>;
