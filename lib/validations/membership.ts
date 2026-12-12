import { z } from "zod";
import type { T } from "@/types/common";
import {
  aircraftCategories,
  identityDocumentTypes,
  licenceAuthorities,
  licenceTypes,
} from "@/constants/membership";
import {
  MEMBERSHIP_FILE_MAX_BYTES,
  isAllowedMembershipFile,
} from "@/lib/membership-documents";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MAX_FLIGHT_HOURS = 100_000;

const file = z.custom<File>((value) => value instanceof File).nullable();

// One form across the four steps. The base shape accepts every in-between
// state so the rules below always run, whichever step is being checked; each
// step then validates only its own fields (see `membershipStepFields`).
export const membershipApplicationSchema = (t: T) => {
  const required = t("Pages.Membership.application.validation.required");
  const expired = t("Pages.Membership.application.validation.expired");
  const hours = t("Pages.Membership.application.validation.hours");
  const fileType = t("Pages.Membership.application.validation.fileType");
  const fileSize = t("Pages.Membership.application.validation.fileSize");

  return z
    .object({
      hasLicence: z.boolean().nullable(),
      authorities: z.array(z.enum(licenceAuthorities)),
      licenceTypes: z.array(z.enum(licenceTypes)),
      categories: z.array(z.enum(aircraftCategories)),
      flightHours: z.string().trim(),

      idType: z.enum(identityDocumentTypes),
      idNumber: z.string().trim(),
      idExpiry: z.string(),
      idFile: file,

      licenceNumber: z.string().trim(),
      licenceExpiry: z.string(),
      // The type printed on the licence document; the API takes one.
      licenceDocumentType: z.enum(licenceTypes).nullable(),
      licenceFile: file,

      confirmed: z.boolean(),
      // Payment: the application fee is non-refundable (business rule 4.2).
      feeAccepted: z.boolean(),
    })
    .superRefine((values, ctx) => {
      const flag = (path: keyof typeof values, message = required) =>
        ctx.addIssue({ code: "custom", path: [path], message });
      // Must be after today. The licence's is optional: some never expire.
      const checkExpiry = (
        path: "idExpiry" | "licenceExpiry",
        optional = false,
      ) => {
        const value = values[path];
        if (optional && !value) return;
        if (!DATE_PATTERN.test(value)) flag(path);
        else if (new Date(value) <= new Date()) flag(path, expired);
      };
      const checkFile = (path: "idFile" | "licenceFile") => {
        const value = values[path];
        if (!value) flag(path);
        else if (!isAllowedMembershipFile(value)) flag(path, fileType);
        else if (value.size > MEMBERSHIP_FILE_MAX_BYTES) flag(path, fileSize);
      };

      // Qualifications
      if (values.hasLicence === null) flag("hasLicence");

      // Documents: everyone sends an ID.
      if (!values.idNumber) flag("idNumber");
      checkExpiry("idExpiry");
      checkFile("idFile");

      if (values.hasLicence) {
        if (values.authorities.length === 0) flag("authorities");
        if (values.licenceTypes.length === 0) flag("licenceTypes");
        if (values.categories.length === 0) flag("categories");
        const flightHours = Number(values.flightHours);
        if (!values.flightHours) flag("flightHours");
        else if (
          !Number.isFinite(flightHours) ||
          flightHours < 0 ||
          flightHours > MAX_FLIGHT_HOURS
        )
          flag("flightHours", hours);

        if (!values.licenceNumber) flag("licenceNumber");
        if (
          !values.licenceDocumentType ||
          !values.licenceTypes.includes(values.licenceDocumentType)
        )
          flag("licenceDocumentType");
        checkExpiry("licenceExpiry", true);
        checkFile("licenceFile");
      }

      // Review
      if (!values.confirmed)
        flag("confirmed", t("Pages.Membership.application.validation.confirm"));

      // Payment
      if (!values.feeAccepted)
        flag(
          "feeAccepted",
          t("Pages.Membership.application.validation.feeAccepted"),
        );
    });
};

export type MembershipApplicationValues = z.infer<
  ReturnType<typeof membershipApplicationSchema>
>;

export const membershipApplicationSteps = [
  "qualifications",
  "documents",
  "review",
  "payment",
] as const;
export type MembershipApplicationStep =
  (typeof membershipApplicationSteps)[number];

// The fields each step checks before moving on.
export const membershipStepFields = {
  qualifications: [
    "hasLicence",
    "authorities",
    "licenceTypes",
    "categories",
    "flightHours",
  ],
  documents: [
    "idType",
    "idNumber",
    "idExpiry",
    "idFile",
    "licenceNumber",
    "licenceDocumentType",
    "licenceExpiry",
    "licenceFile",
  ],
  review: ["confirmed"],
  // The fee itself is paid at the club; the applicant only accepts it.
  payment: ["feeAccepted"],
} as const satisfies Record<
  MembershipApplicationStep,
  readonly (keyof MembershipApplicationValues)[]
>;

export const emptyMembershipApplication: MembershipApplicationValues = {
  hasLicence: null,
  authorities: [],
  licenceTypes: [],
  categories: [],
  flightHours: "",
  idType: "emiratesId",
  idNumber: "",
  idExpiry: "",
  idFile: null,
  licenceNumber: "",
  licenceExpiry: "",
  licenceDocumentType: null,
  licenceFile: null,
  confirmed: false,
  feeAccepted: false,
};
