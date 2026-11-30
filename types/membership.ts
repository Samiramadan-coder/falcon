// GET /v1/me/membership: the signed-in user's club membership, the fees they
// would pay, their uploaded documents and whether they may fly Self-Fly.

// Amounts are in fils (minor units): 21000 = AED 210.00.
export type MembershipFee = {
  amount: number;
  vat: number;
  total: number;
  currency: string;
};

// TODO: type the fields once the API documents a non-null membership; only
// `null` (never applied) has been seen so far.
export type Membership = Record<string, unknown>;

// TODO: type the documents once one has been uploaded; null = missing.
export type MembershipDocument = Record<string, unknown>;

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
