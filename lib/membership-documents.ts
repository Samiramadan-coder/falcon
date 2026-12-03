// Shared by the membership application form and its Server Actions.

export const MEMBERSHIP_DOCUMENT_KINDS = [
  "personal",
  "licence",
  "medical",
] as const;
export type MembershipDocumentKind = (typeof MEMBERSHIP_DOCUMENT_KINDS)[number];

// POST /v1/member/documents/{kind}: JPG, PNG, HEIC or PDF, max 10 MB.
export const MEMBERSHIP_FILE_MAX_MB = 10;
export const MEMBERSHIP_FILE_MAX_BYTES = MEMBERSHIP_FILE_MAX_MB * 1024 * 1024;
export const MEMBERSHIP_FILE_ACCEPT =
  "image/jpeg,image/png,image/heic,image/heif,application/pdf,.jpg,.jpeg,.png,.heic,.heif,.pdf";

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/heic",
  "image/heif",
  "application/pdf",
];
const ALLOWED_EXTENSIONS = /\.(jpe?g|png|heic|heif|pdf)$/i;

// Some browsers leave HEIC files without a type, so the extension counts too.
export const isAllowedMembershipFile = (file: File) =>
  ALLOWED_TYPES.includes(file.type) || ALLOWED_EXTENSIONS.test(file.name);

// The pathway the applicant asks for; staff assign the final one.
export type RequestedPathway =
  "full_course" | "long_conversion" | "short_conversion";

export type ApplyForMembershipBody = {
  pathway: RequestedPathway;
  has_licence: boolean;
  // Max 1000 characters.
  notes?: string;
};

export const MEMBERSHIP_NOTES_MAX = 1000;

// The answers the API has no fields for, summed up in `notes` for the staff
// who review the application. In English, whatever the page's language.
const AUTHORITY_NAMES = { gcaa: "GCAA (UAE)", faa: "FAA", easa: "EASA" };
const CATEGORY_NAMES = {
  lightSport: "Light Sport Aircraft (aeroplane)",
  gyrocopter: "Gyrocopter",
  paramotor: "Paramotor",
};
const ID_NAMES = { emiratesId: "Emirates ID", passport: "Passport" };

export function applicationNotes(answers: {
  hasLicence: boolean;
  idType: keyof typeof ID_NAMES;
  authorities: (keyof typeof AUTHORITY_NAMES)[];
  licenceTypes: string[];
  categories: (keyof typeof CATEGORY_NAMES)[];
  flightHours: string;
}): string {
  const lines = [`ID document: ${ID_NAMES[answers.idType]}`];
  if (answers.hasLicence) {
    lines.push(
      `Issuing authority: ${answers.authorities.map((key) => AUTHORITY_NAMES[key]).join(", ")}`,
      `Licence types: ${answers.licenceTypes.map((key) => key.toUpperCase()).join(", ")}`,
      `Aircraft categories: ${answers.categories.map((key) => CATEGORY_NAMES[key]).join(", ")}`,
      `Total flight hours: ${answers.flightHours}`,
    );
  }
  return lines.join("\n").slice(0, MEMBERSHIP_NOTES_MAX);
}
