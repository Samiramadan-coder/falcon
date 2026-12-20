import { z } from "zod";
import type { T } from "@/types/common";
import {
  companyDetailsErrors,
  companyDetailsShape,
  isPersonName,
  isPhone,
} from "@/lib/validations/company-details";

export const businessCheckoutSchema = (
  t: T,
  options: {
    // A customer with a company already on file: its details are not asked
    // for again.
    hasCompany: boolean;
    printed: boolean;
  },
) =>
  z
    .object({
      ...companyDetailsShape,

      paymentMethod: z.enum(["bank_transfer", "invoice", "card"]),

      deliveryAddress: z.string().trim(),
      deliveryContactName: z.string().trim(),
      deliveryPhone: z.string().trim(),

      terms: z.boolean(),
    })
    .superRefine((values, ctx) => {
      const need = (
        field: keyof typeof values,
        ok: boolean,
        message: string,
      ) => {
        if (!ok) ctx.addIssue({ code: "custom", path: [field], message });
      };

      if (!options.hasCompany) {
        for (const [field, message] of Object.entries(
          companyDetailsErrors(t, values),
        )) {
          ctx.addIssue({ code: "custom", path: [field], message });
        }
      }

      if (options.printed) {
        need(
          "deliveryAddress",
          values.deliveryAddress.length > 0,
          t("Pages.ForBusiness.checkout.validation.deliveryAddress"),
        );
        need(
          "deliveryContactName",
          isPersonName(values.deliveryContactName),
          t("Pages.ForBusiness.checkout.validation.contactName"),
        );
        need(
          "deliveryPhone",
          isPhone(values.deliveryPhone),
          t("Pages.ForBusiness.checkout.validation.phone"),
        );
      }

      need(
        "terms",
        values.terms,
        t("Pages.ForBusiness.checkout.validation.terms"),
      );
    });

export type BusinessCheckoutValues = z.infer<
  ReturnType<typeof businessCheckoutSchema>
>;
