import {
  applicationNotes,
  type MembershipDocumentKind,
} from "@/lib/membership-documents";

import {
  applyForMembership,
  uploadMembershipDocument,
} from "@/lib/api/membership";

import { useRef } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import type { Values } from "./shared";
import type { UseFormSetError } from "react-hook-form";
import { toFormData } from "@/lib/api/form-data";
import type { Membership } from "@/types/membership";
import { membershipPathways, suggestPathway } from "@/constants/membership";

// Where the upload endpoint's field errors show in the form, per document.
const documentFields = {
  personal: {
    number: "idNumber",
    expires_on: "idExpiry",
    file: "idFile",
  },
  licence: {
    number: "licenceNumber",
    licence_type: "licenceDocumentType",
    expires_on: "licenceExpiry",
    file: "licenceFile",
  },
} as const satisfies Partial<
  Record<MembershipDocumentKind, Record<string, keyof Values>>
>;
type UploadedKind = keyof typeof documentFields;

// Submitting uploads the ID (and the licence), then applies. The API's field
// errors land on their fields and `onDocumentErrors` brings them into view.
export function useApplySubmit({
  setError,
  onDocumentErrors,
  onApplied,
}: {
  setError: UseFormSetError<Values>;
  onDocumentErrors: () => void;
  onApplied: (membership: Membership) => void;
}) {
  const t = useTranslations("Pages.Membership.application");
  // What each document was last uploaded with, so a retry after a failed
  // application doesn't send the same file again.
  const uploaded = useRef<Partial<Record<UploadedKind, string>>>({});

  // Uploads one document unless it already went up unchanged. Returns false
  // (after showing why) when the API refuses it.
  const uploadDocument = async (
    kind: UploadedKind,
    fields: Record<string, string | File | null | undefined>,
  ) => {
    const signature = JSON.stringify(
      Object.entries(fields).map(([key, value]) =>
        value instanceof File
          ? [key, value.name, value.size, value.lastModified]
          : [key, value],
      ),
    );
    if (uploaded.current[kind] === signature) return true;

    const result = await uploadMembershipDocument(kind, toFormData(fields));
    if (result.ok) {
      uploaded.current[kind] = signature;
      return true;
    }

    const fieldMap: Record<string, keyof Values> = documentFields[kind];
    const errors = Object.entries(result.fieldErrors ?? {}).filter(
      ([field]) => field in fieldMap,
    );
    for (const [field, message] of errors) {
      setError(fieldMap[field], { type: "server", message });
    }
    if (errors.length > 0) onDocumentErrors();
    toast.error(result.message);
    return false;
  };

  return async (data: Values) => {
    const personalOk = await uploadDocument("personal", {
      file: data.idFile,
      number: data.idNumber,
      expires_on: data.idExpiry,
    });
    if (!personalOk) return;

    if (data.hasLicence) {
      const licenceOk = await uploadDocument("licence", {
        file: data.licenceFile,
        number: data.licenceNumber,
        licence_type: data.licenceDocumentType,
        expires_on: data.licenceExpiry || undefined,
      });
      if (!licenceOk) return;
    }

    const hasLicence = !!data.hasLicence;
    const pathwayKey = suggestPathway(hasLicence, data.licenceTypes);
    const result = await applyForMembership({
      pathway: membershipPathways.find((item) => item.key === pathwayKey)!.code,
      has_licence: hasLicence,
      notes: applicationNotes({ ...data, hasLicence }),
    });
    // documents_required, membership_exists or feature_disabled: the
    // backend's message (in the page's language) says which.
    if (!result.ok) {
      toast.error(result.message);
      return;
    }

    toast.success(t("done.title"));
    onApplied(result.data);
  };
}
