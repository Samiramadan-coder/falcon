import type { Locale } from "@/i18n/routing";
import type { AircraftCategory, Money, Translated } from "@/types/fleet";
import type { Checkout } from "@/types/wallet";

// "training" teaches one aircraft; "membership_pathway" courses lead to a
// membership and always set `pathway`.
export type CourseKind = "training" | "membership_pathway";

export type CoursePathway =
  "full_course" | "long_conversion" | "short_conversion" | (string & {});

export type CourseModule = {
  id: number;
  type: "theory" | "practical";
  title: Translated;
};

// A course from GET /v1/courses.
export type Course = {
  id: number;
  // The URL slug, e.g. "lsa-pilot".
  slug: string;
  kind: CourseKind;
  pathway: CoursePathway | null;
  aircraft_category: AircraftCategory;
  name: Translated;
  description: Translated;
  duration_weeks: number;
  theory_hours: number;
  practical_hours: number;
  total_hours: number;
  price: Money;
  installments_allowed: boolean;
  max_installments: number;
  medical_required: boolean;
  modules: CourseModule[];
  // Most courses have none yet.
  images: {
    id: number;
    url: string;
    caption: Record<Locale, string | null>;
    sort_order: number;
  }[];
  sort_order: number;
  archived: boolean;
  updated_at: string;
};

export type CourseListResponse = {
  success: boolean;
  message: string;
  data: { courses: Course[] };
};

// A course from GET /v1/courses/{key}, where key is the id or the slug. Same
// shape as a list item.
export type CourseResponse = {
  success: boolean;
  message: string;
  data: { course: Course };
};

// ── Applications and enrollments (spec: Customer / Academy) ─────────────────

type Envelope<T> = { success: boolean; message: string; data: T };

type PageMeta = {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
};

// How a fee or an installment was paid. pay_at_desk while staff haven't
// recorded it yet.
export type AcademyPaymentMethod =
  | "wallet"
  | "online"
  | "pay_at_desk"
  | "cash"
  | "card_terminal"
  | "bank_transfer"
  | (string & {});

// The methods a customer can pick: wallet and card pay at once; a bank
// transfer (course installments only) and the desk wait for staff.
export type AcademyPayChoice =
  | "wallet"
  | "online"
  | "bank_transfer"
  | "pay_at_desk";

// The methods that pay at once.
export type InstantPayMethod = Extract<AcademyPayChoice, "wallet" | "online">;

// What an installment can be paid with from its enrollment's page.
export type InstallmentPayMethod = InstantPayMethod | "bank_transfer";

// The course as an application or an enrollment carries it.
export type CourseSummary = Pick<Course, "id" | "slug" | "kind" | "name"> & {
  medical_required?: boolean;
};

export type CourseApplicationStatus =
  | "pending_payment"
  | "submitted"
  | "approved"
  | "rejected";

// A member document attached to the application when it was submitted.
export type ApplicationDocument = {
  kind: "personal" | "licence" | "medical" | (string & {});
  document_id: number;
  status: string;
  number: string | null;
  expires_on: string | null;
  required: boolean;
};

export type ApplicationMedical = {
  required: boolean;
  status:
    | "not_needed"
    | "missing"
    | "pending"
    | "change_requested"
    | "expired"
    | "approved"
    | (string & {});
  document_id: number | null;
  expires_on: string | null;
};

export type ApplicationDecision = {
  status: "approved" | "rejected" | (string & {});
  reason: string | null;
  decided_at: string;
};

// POST /courses/{key}/applications and GET /me/applications/{reference}.
// The administrative approval that comes before enrolling.
export type CourseApplication = {
  // e.g. "EFA-AP-00001".
  reference: string;
  status: CourseApplicationStatus | (string & {});
  course: CourseSummary;
  notes: string | null;
  fee: {
    due: boolean;
    waived: boolean;
    waived_reason: "membership" | (string & {}) | null;
    // Before VAT.
    amount: Money;
    vat: Money;
    total: Money;
    vat_rate_percent: number;
    prices_include_vat: boolean;
    non_refundable: boolean;
    payment_method: AcademyPaymentMethod | null;
    paid_at: string | null;
    // The tax invoice number, once paid.
    invoice: string | null;
  };
  documents: ApplicationDocument[];
  // Step 2 of a flight course (EFA-240): the medical certificate, after the
  // preliminary approval. "missing" doesn't block the application; enrolling
  // needs "approved" (422 medical_not_approved otherwise). `required` is false
  // for a course without medical_required and for a pathway course with the
  // fee waived.
  medical: ApplicationMedical;
  // 1, then +1 per resubmission.
  submission: number;
  submitted_at: string | null;
  decision: ApplicationDecision | null;
  history: {
    submission: number;
    decision: string;
    reason: string | null;
    decided_at: string;
  }[];
  // The open card checkout while the fee is due by card.
  checkout: Checkout | null;
  // The enrollment made from it, if any.
  enrollment: { reference: string; status: string } | null;
  created_at: string;
};

// A bank transfer the customer sent for an installment (POST
// /me/enrollments/{reference}/installments/{n}/bank-transfer). It waits for
// Finance to confirm or reject it.
export type BankTransfer = {
  id: number;
  status: "awaiting_confirmation" | "confirmed" | "rejected" | (string & {});
  // The installment total.
  amount: Money;
  transfer_reference: string | null;
  // YYYY-MM-DD.
  transferred_on: string;
  // Shown to the customer when rejected.
  reject_reason: string | null;
  // `url` is signed and works until `expires_at` (30 minutes).
  receipt: {
    mime: string;
    size: number;
    url: string;
    expires_at: string;
  } | null;
  submitted_at: string;
  decided_at: string | null;
};

export type EnrollmentStatus =
  | "pending_payment"
  | "active"
  | "completed"
  | "cancelled";

export type Installment = {
  number: number;
  of: number;
  status: "paid" | "due" | "overdue" | (string & {});
  subtotal: Money;
  vat: Money;
  total: Money;
  // YYYY-MM-DD.
  due_on: string;
  paid_at: string | null;
  payment_method: AcademyPaymentMethod | null;
  invoice: string | null;
  checkout: Checkout | null;
  // The latest bank transfer sent for it, or null.
  bank_transfer: BankTransfer | null;
};

// POST /me/applications/{reference}/enroll and GET /me/enrollments/{ref}.
export type Enrollment = {
  // e.g. "EFA-EN-00001".
  reference: string;
  status: EnrollmentStatus | (string & {});
  // The application's reference.
  application: string;
  course: CourseSummary;
  price: {
    subtotal: Money;
    vat: Money;
    total: Money;
    vat_rate_percent: number;
    prices_include_vat: boolean;
  };
  installments_count: number;
  paid: Money;
  outstanding: Money;
  next_installment: {
    number: number;
    due_on: string;
    total: Money;
    status: Installment["status"];
  } | null;
  // True while the trainee may not take the next lesson or get the
  // certificate.
  blocked: boolean;
  blocked_reason:
    | "installment_overdue"
    | "enrollment_not_active"
    | (string & {})
    | null;
  payment_method: AcademyPaymentMethod | null;
  activated_at: string | null;
  cancelled_at: string | null;
  cancel_reason: "payment_timeout" | (string & {}) | null;
  installments: Installment[];
  created_at: string;
};

export type ApplicationResponse = Envelope<{ application: CourseApplication }>;
export type ApplicationsResponse = Envelope<CourseApplication[]> & {
  meta: PageMeta;
};
export type EnrollmentResponse = Envelope<{ enrollment: Enrollment }>;
export type BankTransferResponse = Envelope<{
  transfer: BankTransfer;
  enrollment: Enrollment;
}>;
export type EnrollmentsResponse = Envelope<Enrollment[]> & { meta: PageMeta };
