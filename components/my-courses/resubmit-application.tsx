"use client";

import { useId, useState } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { resubmitApplication } from "@/lib/api/academy";
import { APPLICATION_NOTES_MAX } from "@/constants/academy";
import { Label } from "@/components/ui/label";
import SubmitBtn from "@/components/reusable/submit-btn";
import { controlClassName } from "@/components/reusable/labeled-field";
import DocumentUploads, {
  useDocumentUploads,
  type DocumentSlot,
} from "@/components/academy/document-uploads";

// Sends a rejected application again, free of charge: replace the
// documents staff refused, update the note, submit.
export default function ResubmitApplication({
  reference,
  notes: initialNotes,
  documents,
}: {
  reference: string;
  notes: string | null;
  documents: DocumentSlot[];
}) {
  const t = useTranslations("Pages.MyCourses.resubmit");
  const router = useRouter();
  const id = useId();
  const uploads = useDocumentUploads(documents);
  const [notes, setNotes] = useState(initialNotes ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!uploads.validate()) return;
    setSubmitting(true);
    setError(null);
    try {
      const uploadError = await uploads.upload();
      if (uploadError) {
        setError(uploadError);
        return;
      }
      const result = await resubmitApplication(reference, notes);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      toast.success(t("done"));
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <p className="text-[14px] leading-relaxed text-foreground-2">
        {t("intro")}
      </p>
      <DocumentUploads state={uploads} disabled={submitting} />
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-notes`} className="text-[14px] font-bold">
          {t("notes")}
        </Label>
        <textarea
          id={`${id}-notes`}
          value={notes}
          rows={3}
          maxLength={APPLICATION_NOTES_MAX}
          disabled={submitting}
          onChange={(event) => setNotes(event.target.value)}
          className={cn(
            controlClassName,
            "h-auto resize-y py-3 text-[15px] md:text-[15px]",
          )}
        />
      </div>
      {error && (
        <p role="alert" className="text-[14px] text-destructive">
          {error}
        </p>
      )}
      <SubmitBtn
        loading={submitting}
        loadingLabel={t("submitting")}
        className="h-11 rounded-xl text-[15px] font-semibold"
      >
        {t("action")}
      </SubmitBtn>
    </form>
  );
}
