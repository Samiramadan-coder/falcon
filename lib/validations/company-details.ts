import { z } from "zod";
import type { T } from "@/types/common";
import type { CorporateCompany, CorporateCompanyDetails } from "@/types/corporate";

// A company's details, asked for on its first order and edited later on
// /business/portal/company.

const NAME_MIN = 2;
const PHONE_MIN_DIGITS = 7;

// The tax registration number printed on the tax invoice: 15 digits. Spaces
// and dashes people type between groups are ignored.
export const TRN_LENGTH = 15;
const normaliseTrn = (value: string) => value.replace(/[\s-]/g, "");

export const isPersonName = (value: string) => value.length >= NAME_MIN;
// The API stores E.164 and accepts any usual spelling; here only enough
// digits.
export const isPhone = (value: string) =>
  value.replace(/\D/g, "").length >= PHONE_MIN_DIGITS;

export const companyDetailsShape = {
  companyName: z.string().trim().max(150),
  tradeLicenceNumber: z.string().trim().max(60),
  trn: z.string().trim(),
  address: z.string().trim(),
  city: z.string().trim(),
  contactName: z.string().trim(),
  email: z.string().trim(),
  phone: z.string().trim(),
};

const companyDetailsObject = z.object(companyDetailsShape);
export type CompanyDetailsValues = z.infer<typeof companyDetailsObject>;
export type CompanyDetailsField = keyof CompanyDetailsValues;

// The message for each field that is wrong.
export function companyDetailsErrors(
  t: T,
  values: CompanyDetailsValues,
): Partial<Record<CompanyDetailsField, string>> {
  const trn = normaliseTrn(values.trn);

  return {
    ...(!isPersonName(values.companyName) && {
      companyName: t("Pages.ForBusiness.checkout.validation.companyName"),
    }),
    ...(trn &&
      !(trn.length === TRN_LENGTH && /^\d+$/.test(trn)) && {
        trn: t("Pages.ForBusiness.checkout.validation.trn", {
          count: TRN_LENGTH,
        }),
      }),
    ...(!values.address && {
      address: t("Pages.ForBusiness.checkout.validation.address"),
    }),
    ...(!values.city && {
      city: t("Pages.ForBusiness.checkout.validation.city"),
    }),
    ...(!isPersonName(values.contactName) && {
      contactName: t("Pages.ForBusiness.checkout.validation.contactName"),
    }),
    ...(!z.email().safeParse(values.email).success && {
      email: t("Pages.ForBusiness.checkout.validation.email"),
    }),
    ...(!isPhone(values.phone) && {
      phone: t("Pages.ForBusiness.checkout.validation.phone"),
    }),
  };
}

export const companyDetailsSchema = (t: T) =>
  companyDetailsObject.superRefine((values, ctx) => {
    for (const [field, message] of Object.entries(
      companyDetailsErrors(t, values),
    )) {
      ctx.addIssue({ code: "custom", path: [field], message });
    }
  });

// The API's field names → the form's. A first order puts "company." before
// them.
export const COMPANY_API_FIELDS: Record<
  keyof CorporateCompanyDetails,
  CompanyDetailsField
> = {
  name: "companyName",
  trade_licence_number: "tradeLicenceNumber",
  trn: "trn",
  address: "address",
  city: "city",
  contact_name: "contactName",
  email: "email",
  phone: "phone",
};

const optional = (value: string) => value.trim() || undefined;

export const toCompanyDetails = (
  values: CompanyDetailsValues,
): CorporateCompanyDetails => ({
  name: values.companyName.trim(),
  trade_licence_number: optional(values.tradeLicenceNumber),
  trn: optional(normaliseTrn(values.trn)),
  address: optional(values.address),
  city: optional(values.city),
  contact_name: optional(values.contactName),
  email: optional(values.email),
  phone: optional(values.phone),
});

export const toCompanyValues = (
  company: CorporateCompany,
): CompanyDetailsValues => ({
  companyName: company.name,
  tradeLicenceNumber: company.trade_licence_number ?? "",
  trn: company.trn ?? "",
  address: company.address ?? "",
  city: company.city ?? "",
  contactName: company.contact_name ?? "",
  email: company.email ?? "",
  phone: company.phone ?? "",
});
