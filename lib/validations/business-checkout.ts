import { z } from "zod";
import type { T } from "@/types/common";

const NAME_MIN = 2;

// The tax registration number printed on the tax invoice: 15 digits. Spaces
// and dashes people type between groups are ignored.
export const TRN_LENGTH = 15;
export const normaliseTrn = (value: string) => value.replace(/[\s-]/g, "");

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
      companyName: z.string().trim().max(150),
      tradeLicenceNumber: z.string().trim().max(60),
      trn: z.string().trim(),
      address: z.string().trim(),
      city: z.string().trim(),
      contactName: z.string().trim(),
      email: z.string().trim(),
      phone: z.string().trim(),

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
        need(
          "companyName",
          values.companyName.length >= NAME_MIN,
          t("Pages.ForBusiness.checkout.validation.companyName"),
        );
        need(
          "trn",
          normaliseTrn(values.trn).length === 0 ||
            new RegExp(`^\\d{${TRN_LENGTH}}$`).test(normaliseTrn(values.trn)),
          t("Pages.ForBusiness.checkout.validation.trn", {
            count: TRN_LENGTH,
          }),
        );
        need(
          "address",
          values.address.length > 0,
          t("Pages.ForBusiness.checkout.validation.address"),
        );
        need(
          "city",
          values.city.length > 0,
          t("Pages.ForBusiness.checkout.validation.city"),
        );
      }

      if (!options.hasCompany) {
        need(
          "contactName",
          values.contactName.length >= NAME_MIN,
          t("Pages.ForBusiness.checkout.validation.contactName"),
        );
        need(
          "email",
          z.email().safeParse(values.email).success,
          t("Pages.ForBusiness.checkout.validation.email"),
        );
        // The API stores E.164 and accepts any usual spelling; here only
        // enough digits.
        need(
          "phone",
          values.phone.replace(/\D/g, "").length >= 7,
          t("Pages.ForBusiness.checkout.validation.phone"),
        );
      }

      if (options.printed) {
        need(
          "deliveryAddress",
          values.deliveryAddress.length > 0,
          t("Pages.ForBusiness.checkout.validation.deliveryAddress"),
        );
        need(
          "deliveryContactName",
          values.deliveryContactName.length >= NAME_MIN,
          t("Pages.ForBusiness.checkout.validation.contactName"),
        );
        need(
          "deliveryPhone",
          values.deliveryPhone.replace(/\D/g, "").length >= 7,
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
