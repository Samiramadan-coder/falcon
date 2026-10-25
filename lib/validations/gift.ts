import { z } from "zod";
import type { T } from "@/types/common";
import { giftConfig } from "@/constants/gift";
import { formatAmount } from "@/lib/utils";

const NAME_MIN = 2;

// Local date as YYYY-MM-DD, which is what <input type="date"> uses.
export function todayIso() {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export const giftSchema = (t: T) =>
  z
    .object({
      type: z.enum(["value", "experience"]),

      amountAed: z.number(),

      flightKey: z.string(),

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

      message: z.string().trim().max(giftConfig.messageMax),

      deliveryMode: z.enum(["now", "date"]),

      deliverOn: z.string(),
    })
    .superRefine((values, ctx) => {
      const { minAmountAed, maxAmountAed } = giftConfig;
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
