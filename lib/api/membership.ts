"use server";

import { refresh } from "next/cache";
import { api, toFormData } from "./client";
import { runAction, type ActionResult } from "./errors";
import {
  MEMBERSHIP_DOCUMENT_KINDS,
  MEMBERSHIP_FILE_MAX_BYTES,
  isAllowedMembershipFile,
  type ApplyForMembershipBody,
  type MembershipDocumentKind,
} from "@/lib/membership-documents";
import type {
  ApplyForMembershipResponse,
  Membership,
  MembershipDocument,
  UploadMembershipDocumentResponse,
} from "@/types/membership";

// Upload a document (POST /v1/member/documents/{kind}, multipart). It
// becomes the user's current document of that kind, pending staff review.
// formData: file, and optionally number, licence_type (licence only),
// issued_on and expires_on (Y-m-d; required for personal and medical).
export async function uploadMembershipDocument(
  kind: MembershipDocumentKind,
  formData: FormData,
): Promise<ActionResult<MembershipDocument>> {
  return runAction(async () => {
    const file = formData.get("file");

    // The form checks these too; this guards direct calls to the action.
    if (
      !MEMBERSHIP_DOCUMENT_KINDS.includes(kind) ||
      !(file instanceof File) ||
      !isAllowedMembershipFile(file) ||
      file.size > MEMBERSHIP_FILE_MAX_BYTES
    ) {
      throw new Error("Invalid document");
    }

    const text = (name: string) => {
      const value = formData.get(name);
      return typeof value === "string" && value ? value : undefined;
    };

    const { data } = await api.post<UploadMembershipDocumentResponse>(
      `/v1/member/documents/${kind}`,
      toFormData({
        file,
        number: text("number"),
        licence_type: kind === "licence" ? text("licence_type") : undefined,
        issued_on: text("issued_on"),
        expires_on: text("expires_on"),
      }),
    );
    return data.document;
  });
}

// Apply for membership (POST /v1/membership/apply). Upload the ID first, and
// the licence when has_licence. Refused with documents_required (a document
// is missing), membership_exists (already a member or applying) or
// feature_disabled; the backend's message says which, in the page's language.
export async function applyForMembership(
  body: ApplyForMembershipBody,
): Promise<ActionResult<Membership>> {
  return runAction(async () => {
    const { data } = await api.post<ApplyForMembershipResponse>(
      "/v1/membership/apply",
      body,
    );
    // The membership pages read the new application from the server.
    refresh();
    return data.membership;
  });
}
