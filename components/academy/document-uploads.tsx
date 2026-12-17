"use client";

import { useId, useRef, useState } from "react";
import { CircleAlert, FileCheck2, Upload } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { toFormData } from "@/lib/api/form-data";
import { uploadMembershipDocument } from "@/lib/api/membership";
import {
  MEMBERSHIP_FILE_ACCEPT,
  MEMBERSHIP_FILE_MAX_BYTES,
  MEMBERSHIP_FILE_MAX_MB,
  isAllowedMembershipFile,
} from "@/lib/membership-documents";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import LabeledField, {
  controlClassName,
} from "@/components/reusable/labeled-field";

// The member documents a course application can attach. Today that's the
// ID only (documentSlots): the medical certificate comes after the
// preliminary approval.
export type DocumentKind = "personal" | "medical";

export type DocumentSlot = {
  kind: DocumentKind;
  // The current document of this kind, or null. `usable` when the API will
  // attach it: pending review or approved, and not expired.
  current: {
    status: string;
    number: string | null;
    expires_on: string | null;
    usable: boolean;
  } | null;
};

type Draft = { number: string; expiresOn: string; file: File | null };
type Field = keyof Draft;
type Errors = Partial<Record<`${DocumentKind}.${Field}`, string>>;

const emptyDraft: Draft = { number: "", expiresOn: "", file: null };

// The API's field names, for its validation errors.
const apiFields: Record<string, Field> = {
  number: "number",
  expires_on: "expiresOn",
  file: "file",
};

// The upload state of every slot: which need a new file, what was typed,
// the errors, and uploading what's needed before the application is sent.
export function useDocumentUploads(slots: DocumentSlot[]) {
  const t = useTranslations("Pages.Academy.documents.errors");
  const [replacing, setReplacing] = useState<Partial<Record<DocumentKind, boolean>>>({});
  const [drafts, setDrafts] = useState<Partial<Record<DocumentKind, Draft>>>({});
  const [errors, setErrors] = useState<Errors>({});
  // Kinds uploaded in this visit; they count as on file from then on.
  const [uploaded, setUploaded] = useState<Partial<Record<DocumentKind, boolean>>>({});
  const busy = useRef(false);

  const needsUpload = (slot: DocumentSlot) =>
    !uploaded[slot.kind] && (!slot.current?.usable || !!replacing[slot.kind]);

  const draft = (kind: DocumentKind) => drafts[kind] ?? emptyDraft;

  const setField = <F extends Field>(kind: DocumentKind, field: F, value: Draft[F]) => {
    setDrafts((all) => ({ ...all, [kind]: { ...draft(kind), [field]: value } }));
    setErrors((all) => ({ ...all, [`${kind}.${field}`]: undefined }));
  };

  // Checks the slots that need a file; true when all are complete.
  const validate = () => {
    const next: Errors = {};
    for (const slot of slots.filter(needsUpload)) {
      const { number, expiresOn, file } = draft(slot.kind);
      if (slot.kind === "personal" && !number.trim()) {
        next[`${slot.kind}.number`] = t("number");
      }
      if (!expiresOn) next[`${slot.kind}.expiresOn`] = t("expiry");
      if (!file) next[`${slot.kind}.file`] = t("file");
      else if (!isAllowedMembershipFile(file)) {
        next[`${slot.kind}.file`] = t("fileType");
      } else if (file.size > MEMBERSHIP_FILE_MAX_BYTES) {
        next[`${slot.kind}.file`] = t("fileSize", {
          max: MEMBERSHIP_FILE_MAX_MB,
        });
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  // Uploads every slot that needs it. Returns the API's message when one is
  // refused (its field errors land on the fields), or null when all went up.
  const upload = async (): Promise<string | null> => {
    if (busy.current) return null;
    busy.current = true;
    try {
      for (const slot of slots.filter(needsUpload)) {
        const { number, expiresOn, file } = draft(slot.kind);
        const result = await uploadMembershipDocument(
          slot.kind,
          toFormData({
            file,
            number: number.trim() || undefined,
            expires_on: expiresOn,
          }),
        );
        if (!result.ok) {
          const next: Errors = {};
          for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
            if (apiFields[field]) next[`${slot.kind}.${apiFields[field]}`] = message;
          }
          setErrors((all) => ({ ...all, ...next }));
          return result.message;
        }
        setUploaded((all) => ({ ...all, [slot.kind]: true }));
      }
      return null;
    } finally {
      busy.current = false;
    }
  };

  return {
    slots,
    needsUpload,
    draft,
    errors,
    uploaded,
    setField,
    setReplacing: (kind: DocumentKind, value: boolean) => {
      setReplacing((all) => ({ ...all, [kind]: value }));
      if (!value) setErrors({});
    },
    validate,
    upload,
  };
}

export type DocumentUploadsState = ReturnType<typeof useDocumentUploads>;

// One card per document: what's on file with a "Replace" button, or the
// fields to upload a new one.
export default function DocumentUploads({
  state,
  disabled,
}: {
  state: DocumentUploadsState;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-col gap-3">
      {state.slots.map((slot) => (
        <DocumentCard
          key={slot.kind}
          slot={slot}
          state={state}
          disabled={disabled}
        />
      ))}
    </div>
  );
}

function DocumentCard({
  slot,
  state,
  disabled,
}: {
  slot: DocumentSlot;
  state: DocumentUploadsState;
  disabled?: boolean;
}) {
  const t = useTranslations("Pages.Academy.documents");
  const format = useFormatter();
  const id = useId();
  const { kind, current } = slot;
  const editing = state.needsUpload(slot);
  const draft = state.draft(kind);
  const error = (field: Field) => {
    const message = state.errors[`${kind}.${field}`];
    return message ? { type: "manual", message } : undefined;
  };
  const date = (value: string) =>
    format.dateTime(new Date(`${value}T00:00:00`), {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  const statusKey = `statuses.${current?.status}` as Parameters<typeof t>[0];

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-border bg-background/40 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="text-[14px] font-bold">{t(`kinds.${kind}`)}</h3>
          {state.uploaded[kind] ? (
            <p className="flex items-center gap-1.5 text-[13px] text-emerald-400">
              <FileCheck2 className="size-4 shrink-0" aria-hidden="true" />
              {t("uploaded")}
            </p>
          ) : current?.usable && !editing ? (
            <p className="flex items-start gap-1.5 text-[13px] text-foreground-2">
              <FileCheck2
                className="mt-px size-4 shrink-0 text-emerald-400"
                aria-hidden="true"
              />
              <span>
                {t("onFile")} ·{" "}
                {t.has(statusKey) ? t(statusKey) : current.status}
                {current.number && (
                  <>
                    {" · "}
                    <span dir="ltr">{current.number}</span>
                  </>
                )}
                {current.expires_on &&
                  ` · ${t("expires", { date: date(current.expires_on) })}`}
              </span>
            </p>
          ) : current && !current.usable ? (
            <p className="flex items-center gap-1.5 text-[13px] text-destructive">
              <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
              {t("notUsable")}
            </p>
          ) : (
            <p className="text-[13px] text-foreground-2">{t("missing")}</p>
          )}
        </div>
        {current?.usable && !state.uploaded[kind] && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={() => state.setReplacing(kind, !editing)}
            className="shrink-0 cursor-pointer rounded-lg"
          >
            {editing ? t("keep") : t("replace")}
          </Button>
        )}
      </div>

      {editing && (
        // minmax(0,1fr) and min-w-0: a date input's intrinsic width would
        // otherwise widen the page at 390 px.
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 [&>*]:min-w-0">
          <LabeledField
            id={`${id}-number`}
            label={t(`number.${kind}`)}
            required={kind === "personal"}
            error={error("number")}
          >
            <Input
              id={`${id}-number`}
              value={draft.number}
              disabled={disabled}
              maxLength={60}
              autoComplete="off"
              aria-invalid={!!error("number")}
              onChange={(event) => state.setField(kind, "number", event.target.value)}
              className={controlClassName}
            />
          </LabeledField>
          <LabeledField
            id={`${id}-expiry`}
            label={t("expiry")}
            required
            error={error("expiresOn")}
          >
            <Input
              id={`${id}-expiry`}
              type="date"
              value={draft.expiresOn}
              disabled={disabled}
              aria-invalid={!!error("expiresOn")}
              onChange={(event) =>
                state.setField(kind, "expiresOn", event.target.value)
              }
              className={controlClassName}
            />
          </LabeledField>
          <LabeledField
            id={`${id}-file`}
            label={t("file")}
            required
            error={error("file")}
            className="sm:col-span-2"
          >
            <label
              htmlFor={`${id}-file`}
              className={cn(
                "flex min-h-13 cursor-pointer items-center justify-center gap-2 rounded-[14px] border border-dashed border-border bg-background px-4 py-3 text-center text-[13px] transition-colors hover:border-primary has-focus-visible:border-primary has-focus-visible:ring-2 has-focus-visible:ring-primary/30",
                error("file") && "border-destructive",
              )}
            >
              <Upload className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="truncate">
                {draft.file?.name ?? t("choose", { max: MEMBERSHIP_FILE_MAX_MB })}
              </span>
              <input
                id={`${id}-file`}
                type="file"
                accept={MEMBERSHIP_FILE_ACCEPT}
                disabled={disabled}
                className="sr-only"
                aria-invalid={!!error("file")}
                onChange={(event) =>
                  state.setField(kind, "file", event.target.files?.[0] ?? null)
                }
              />
            </label>
          </LabeledField>
        </div>
      )}
    </section>
  );
}
