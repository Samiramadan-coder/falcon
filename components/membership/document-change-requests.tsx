"use client";

import { useId, useState } from "react";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { toFormData } from "@/lib/api/form-data";
import { uploadMembershipDocument } from "@/lib/api/membership";
import {
  MEMBERSHIP_FILE_ACCEPT,
  MEMBERSHIP_FILE_MAX_BYTES,
  MEMBERSHIP_FILE_MAX_MB,
  isAllowedMembershipFile,
} from "@/lib/membership-documents";
import { licenceTypes, type LicenceType } from "@/constants/membership";
import type { MembershipDocument } from "@/types/membership";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import LabeledField, {
  controlClassName,
} from "@/components/reusable/labeled-field";
import { ChipsQuestion, ChoiceChips } from "./apply/fields";
import { useApplicationOptions } from "./apply/use-application-options";
import { cardClassName, cardTitleClassName } from "./apply/shared";

type Field = "number" | "licenceType" | "expiresOn" | "file";
type Errors = Partial<Record<Field, string>>;

// The API's field names, for its validation errors.
const apiFields: Record<string, Field> = {
  number: "number",
  licence_type: "licenceType",
  expires_on: "expiresOn",
  file: "file",
};

const isLicenceType = (value: string | null): value is LicenceType =>
  licenceTypes.includes(value as LicenceType);

// The documents staff sent back, each with their note and a form to upload a
// new file. Once uploaded it is pending review again and the page refreshes.
export default function DocumentChangeRequests({
  documents,
}: {
  documents: MembershipDocument[];
}) {
  return (
    <div className="flex flex-col gap-3">
      {documents.map((document) => (
        <DocumentUpload
          key={document.id}
          kind={document.kind}
          document={document}
        />
      ))}
    </div>
  );
}

// One document's upload form: a replacement for `document` when staff sent it
// back, or a first upload (e.g. the medical certificate) without one.
export function DocumentUpload({
  kind,
  document,
  className,
  hideTitle,
  onDone,
}: {
  kind: MembershipDocument["kind"];
  document?: MembershipDocument;
  // Replaces the card look, for a form that sits inside a card already.
  className?: string;
  // The surrounding card names the document and shows the staff note.
  hideTitle?: boolean;
  onDone?: () => void;
}) {
  const t = useTranslations("Pages.Membership.changes");
  const router = useRouter();
  const options = useApplicationOptions();
  const id = useId();
  const isLicence = kind === "licence";

  const [number, setNumber] = useState(document?.number ?? "");
  const oldLicenceType = document?.licence_type ?? null;
  const [licenceType, setLicenceType] = useState<LicenceType | null>(
    isLicenceType(oldLicenceType) ? oldLicenceType : null,
  );
  const [expiresOn, setExpiresOn] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  const fieldError = (field: Field) =>
    errors[field] ? { type: "manual", message: errors[field] } : undefined;
  const clear = (field: Field) =>
    setErrors((all) => ({ ...all, [field]: undefined }));

  const validate = () => {
    const next: Errors = {};
    if (isLicence && !licenceType) next.licenceType = t("errors.licenceType");
    if (!isLicence && !expiresOn) next.expiresOn = t("errors.expiry");
    if (!file) next.file = t("errors.file");
    else if (!isAllowedMembershipFile(file)) next.file = t("errors.fileType");
    else if (file.size > MEMBERSHIP_FILE_MAX_BYTES) {
      next.file = t("errors.fileSize", { max: MEMBERSHIP_FILE_MAX_MB });
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy || !validate()) return;
    setBusy(true);
    try {
      const result = await uploadMembershipDocument(
        kind,
        toFormData({
          file,
          number: number.trim() || undefined,
          licence_type: isLicence ? (licenceType ?? undefined) : undefined,
          expires_on: expiresOn || undefined,
        }),
      );
      if (!result.ok) {
        const next: Errors = {};
        for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
          if (apiFields[field]) next[apiFields[field]] = message;
        }
        setErrors(next);
        toast.error(result.message);
        return;
      }
      toast.success(t("done"));
      // The new document is pending review; the status card reads it again.
      router.refresh();
      onDone?.();
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      className={className ?? cardClassName}
    >
      {!hideTitle && (
        <div className="flex flex-col gap-2">
          <h3 className={cardTitleClassName}>{t(`kinds.${kind}`)}</h3>
          {document?.review_reason && (
            <p className="rounded-xl border border-danger/30 bg-danger/5 px-4 py-3 text-[14px] leading-relaxed text-danger">
              {t("reason", { reason: document.review_reason })}
            </p>
          )}
        </div>
      )}

      {/* minmax(0,1fr) and min-w-0: a date input's intrinsic width would
          otherwise widen the page at 390 px. */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 [&>*]:min-w-0">
        <LabeledField
          id={`${id}-number`}
          label={t(`number.${kind}`)}
          error={fieldError("number")}
        >
          <Input
            id={`${id}-number`}
            value={number}
            disabled={busy}
            maxLength={60}
            autoComplete="off"
            aria-invalid={!!errors.number}
            onChange={(event) => {
              setNumber(event.target.value);
              clear("number");
            }}
            className={controlClassName}
          />
        </LabeledField>
        <LabeledField
          id={`${id}-expiry`}
          label={isLicence ? t("expiryOptional") : t("expiry")}
          required={!isLicence}
          error={fieldError("expiresOn")}
        >
          <Input
            id={`${id}-expiry`}
            type="date"
            value={expiresOn}
            disabled={busy}
            aria-invalid={!!errors.expiresOn}
            onChange={(event) => {
              setExpiresOn(event.target.value);
              clear("expiresOn");
            }}
            className={controlClassName}
          />
        </LabeledField>

        {isLicence && (
          <div className="sm:col-span-2">
            <ChipsQuestion
              label={t("licenceType")}
              error={fieldError("licenceType")}
            >
              {(labelId) => (
                <ChoiceChips
                  labelledBy={labelId}
                  invalid={!!errors.licenceType}
                  options={options.licenceType}
                  selected={licenceType ? [licenceType] : []}
                  onChange={([value]) => {
                    setLicenceType(value ?? null);
                    clear("licenceType");
                  }}
                />
              )}
            </ChipsQuestion>
          </div>
        )}

        <LabeledField
          id={`${id}-file`}
          label={t("file")}
          required
          error={fieldError("file")}
          className="sm:col-span-2"
        >
          <label
            htmlFor={`${id}-file`}
            className={cn(
              "flex min-h-13 cursor-pointer items-center justify-center gap-2 rounded-[14px] border border-dashed border-border bg-background px-4 py-3 text-center text-[13px] transition-colors hover:border-primary has-focus-visible:border-primary has-focus-visible:ring-2 has-focus-visible:ring-primary/30",
              errors.file && "border-destructive",
            )}
          >
            <Upload className="size-4 shrink-0 text-primary" aria-hidden="true" />
            <span className="truncate">
              {file?.name ?? t("choose", { max: MEMBERSHIP_FILE_MAX_MB })}
            </span>
            <input
              id={`${id}-file`}
              type="file"
              accept={MEMBERSHIP_FILE_ACCEPT}
              disabled={busy}
              className="sr-only"
              aria-invalid={!!errors.file}
              onChange={(event) => {
                setFile(event.target.files?.[0] ?? null);
                clear("file");
              }}
            />
          </label>
        </LabeledField>
      </div>

      <Button
        type="submit"
        disabled={busy}
        className="h-auto cursor-pointer self-start rounded-2xl px-6 py-3 text-[14px] font-semibold"
      >
        {busy ? t("submitting") : t(document ? "submit" : "upload")}
      </Button>
    </form>
  );
}
