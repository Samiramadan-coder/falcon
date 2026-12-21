import { getTranslations } from "next-intl/server";
import { documentsNeedingChange } from "@/lib/membership";
import { MEMBERSHIP_DOCUMENT_KINDS } from "@/lib/membership-documents";
import type { MembershipDocument, MyMembership } from "@/types/membership";
import DocumentCard, { type DocumentStatus } from "./document-card";

function documentStatus(document: MembershipDocument | null): DocumentStatus {
  if (!document) return "missing";
  switch (document.status) {
    // `valid` is approved and not expired, so an approved one that isn't
    // valid has run out.
    case "approved":
      return document.valid ? "approved" : "expired";
    case "change_requested":
      return "change_requested";
    case "rejected":
      return "rejected";
    case "expired":
      return "expired";
    default:
      return "pending";
  }
}

// Every document kind with its status, and a note up top when staff sent
// any back. `info` is null for a user with no membership record yet.
export default async function DocumentsList({
  info,
}: {
  info: MyMembership | null;
}) {
  const t = await getTranslations("Pages.Documents");
  const changes = documentsNeedingChange(info).length;

  return (
    <div className="flex flex-col gap-4">
      {changes > 0 && (
        <p
          role="status"
          className="rounded-xl border border-danger/30 bg-danger/5 px-4 py-3 text-[14px] leading-relaxed text-danger"
        >
          {t("changesSummary", { count: changes })}
        </p>
      )}

      {MEMBERSHIP_DOCUMENT_KINDS.map((kind) => {
        const document = info?.documents[kind] ?? null;

        return (
          <DocumentCard
            key={kind}
            kind={kind}
            document={document}
            status={documentStatus(document)}
            optional={kind === "licence"}
          />
        );
      })}
    </div>
  );
}
