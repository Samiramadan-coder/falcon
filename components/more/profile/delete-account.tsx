"use client";

import ProfileCard from "./profile-card";

import ConfirmDialog from "@/components/reusable/confirm-dialog";

import LabeledField, {
  controlClassName,
} from "@/components/reusable/labeled-field";

import { toast } from "sonner";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { cn, getErrorMessage } from "@/lib/utils";
import { deleteAccount } from "@/lib/api/auth";

const REASON_MAX = 500;

// DELETE /me: the account is anonymised and every session ends. Asks for a
// reason (the API requires one) in a dialog, so it can't happen by a stray
// click.
export default function DeleteAccount() {
  const t = useTranslations("Pages.Profile.DeleteAccount");
  const tCommon = useTranslations("Auth.Common");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) setError(null);
  };

  const onConfirm = async () => {
    if (!reason.trim()) {
      setError(t("reasonRequired", { max: REASON_MAX }));
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const result = await deleteAccount({ reason });
      if (!result.ok) {
        setError(result.fieldErrors?.reason ?? result.message);
        return;
      }
      toast.success(result.data.message);
      // Signed out on the server; leave the protected page.
      router.replace("/");
      router.refresh();
    } catch (cause) {
      setError(getErrorMessage(cause, tCommon("genericError")));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ProfileCard
      eyebrow={t("eyebrow")}
      title={t("title")}
      description={t("description")}
      danger
    >
      <ConfirmDialog
        open={open}
        onOpenChange={onOpenChange}
        labels={{
          action: t("action"),
          title: t("confirmTitle"),
          description: t("confirmDescription"),
          keep: t("keep"),
          confirm: t("confirm"),
          confirming: t("confirming"),
        }}
        triggerClassName="h-auto cursor-pointer rounded-2xl px-7 py-3.5 text-sm font-semibold"
        error={error}
        submitting={submitting}
        onConfirm={onConfirm}
      >
        <LabeledField id="delete-reason" label={t("reason")}>
          <textarea
            id="delete-reason"
            rows={3}
            maxLength={REASON_MAX}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder={t("reasonPlaceholder")}
            aria-required
            aria-invalid={!!error}
            className={cn(
              controlClassName,
              "h-auto resize-y py-3 text-[15px] md:text-[15px]",
            )}
          />
        </LabeledField>
      </ConfirmDialog>
    </ProfileCard>
  );
}
