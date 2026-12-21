"use client";

import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { formatDate } from "@/lib/time";
import type { MembershipDocument } from "@/types/membership";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DocumentUpload } from "@/components/membership/document-change-requests";
import {
  cardClassName,
  cardTitleClassName,
} from "@/components/membership/apply/shared";

export type DocumentStatus =
  | "missing"
  | "pending"
  | "approved"
  | "change_requested"
  | "rejected"
  | "expired";

const badgeVariant = {
  missing: "outline",
  pending: "secondary",
  approved: "default",
  change_requested: "destructive",
  rejected: "destructive",
  expired: "destructive",
} as const;

// One document: its status and details, and the form to upload it (open when
// there is nothing usable on file, behind "Replace" when there is).
export default function DocumentCard({
  kind,
  document,
  status,
  optional,
}: {
  kind: MembershipDocument["kind"];
  document: MembershipDocument | null;
  status: DocumentStatus;
  optional?: boolean;
}) {
  const t = useTranslations("Pages.Documents");
  const tKinds = useTranslations("Pages.Membership.changes");
  const format = useFormatter();
  const [replacing, setReplacing] = useState(false);

  const needsUpload = status === "missing" || status === "change_requested" ||
    status === "rejected" || status === "expired";
  const formOpen = needsUpload || replacing;
  const day = (value: string) =>
    formatDate(format, value, { dateStyle: "medium" });

  return (
    <section className={cardClassName}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className={cardTitleClassName}>{tKinds(`kinds.${kind}`)}</h2>
        <Badge variant={badgeVariant[status]} className="h-6 px-3 text-[13px]">
          {t(`statuses.${status}`)}
        </Badge>
      </div>

      {document ? (
        <ul className="flex flex-col gap-1 text-[14px] text-foreground-2">
          {document.number && <li>{t("number", { number: document.number })}</li>}
          {document.licence_type && (
            <li>
              {t("licenceType", { type: document.licence_type.toUpperCase() })}
            </li>
          )}
          {document.expires_on && (
            <li>{t("expires", { date: day(document.expires_on) })}</li>
          )}
          <li>{t("uploaded", { date: day(document.uploaded_at) })}</li>
        </ul>
      ) : (
        <p className="text-[14px] text-muted-foreground">
          {optional ? t("licenceOptional") : t("missingHint")}
        </p>
      )}

      {document?.review_reason && (
        <p className="rounded-xl border border-danger/30 bg-danger/5 px-4 py-3 text-[14px] leading-relaxed text-danger">
          {tKinds("reason", { reason: document.review_reason })}
        </p>
      )}

      {document && (
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild variant="outline" size="sm">
            {/* file_url needs the token, which only the server holds. */}
            <a
              href={`/api/documents/${document.id}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink aria-hidden="true" />
              {t("view")}
            </a>
          </Button>
          {!needsUpload && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setReplacing((open) => !open)}
            >
              {t(replacing ? "cancel" : "replace")}
            </Button>
          )}
        </div>
      )}

      {formOpen && (
        <DocumentUpload
          kind={kind}
          document={document ?? undefined}
          hideTitle
          className="flex flex-col gap-4 border-t border-border pt-4"
          onDone={() => setReplacing(false)}
        />
      )}
    </section>
  );
}
