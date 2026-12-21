// GET /v1/me/membership: the signed-in user's club membership, the fees they
// would pay, their uploaded documents and whether they may fly Self-Fly.

// Amounts are in fils (minor units): 21000 = AED 210.00.
export type MembershipFee = {
  amount: number;
  vat: number;
  total: number;
  currency: string;
};

export type MembershipStage =
  | "application"
  | "medical"
  | "pathway"
  | "pathway_in_progress"
  | "fee"
  | "active"
  | "expired"
  | "suspended"
  | "rejected";

export type MembershipPathwayCode =
  "full_course" | "long_conversion" | "short_conversion";

// A membership record: from the application on, through the yearly renewals.
export type Membership = {
  id: number;
  stage: MembershipStage;
  // application → medical → pathway → pathway_in_progress → fee → active.
  steps: {
    key: string;
    status: "done" | "current" | "upcoming";
  }[];
  stage_reason: string | null;
  // The one the applicant asked for; `pathway` is the one staff assign.
  requested_pathway: MembershipPathwayCode | null;
  pathway: MembershipPathwayCode | null;
  // The Academy course of the assigned pathway, once staff assign one.
  pathway_course: {
    id: number;
    slug: string;
    name: { en: string; ar: string };
  } | null;
  has_licence: boolean;
  application_fee_paid: boolean;
  // What is due now, or null when nothing is.
  fee_due: (MembershipFee & { fee: string }) | null;
  card_number: string | null;
  valid_from: string | null;
  valid_until: string | null;
  renewal_pending: boolean;
  approved_at: string | null;
  pathway_completed_at: string | null;
  created_at: string;
};

// An uploaded document; staff review it before it counts.
export type MembershipDocument = {
  id: number;
  kind: "personal" | "licence" | "medical";
  status: "pending" | "approved" | "rejected" | (string & {});
  // Approved and not expired.
  valid: boolean;
  number: string | null;
  licence_type: string | null;
  issued_on: string | null;
  expires_on: string | null;
  review_reason: string | null;
  reviewed_at: string | null;
  file: { name: string; mime: string; size_kb: number };
  file_url: string;
  uploaded_at: string;
};

export type SelfFlyIneligibleReason =
  | "membership_not_active"
  | "personal_document_missing"
  | "licence_document_missing"
  | "medical_document_missing"
  // Codes the API may add later.
  | (string & {});

export type MyMembership = {
  membership: Membership | null;
  fees: {
    application: MembershipFee;
    annual: MembershipFee;
    renewal: MembershipFee;
  };
  documents: {
    personal: MembershipDocument | null;
    licence: MembershipDocument | null;
    medical: MembershipDocument | null;
  };
  self_fly: {
    eligible: boolean;
    reasons: SelfFlyIneligibleReason[];
  };
};

export type MyMembershipResponse = {
  success: boolean;
  message: string;
  data: MyMembership;
};

// POST /v1/membership/apply
export type ApplyForMembershipResponse = {
  success: boolean;
  message: string;
  data: { membership: Membership };
};

// POST /v1/member/documents/{kind}
export type UploadMembershipDocumentResponse = {
  success: boolean;
  message: string;
  data: { document: MembershipDocument };
};
