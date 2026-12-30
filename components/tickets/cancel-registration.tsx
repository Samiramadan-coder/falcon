"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { cancelEventRegistration } from "@/lib/api/event-registrations";
import ConfirmDialog from "@/components/reusable/confirm-dialog";

// Releases every ticket of a free registration, or of one still waiting for
// its card payment, after a confirm. The API refuses anything else
// (event_registration_not_cancellable) and its message is shown.
export default function CancelRegistration({
  reference,
  event,
  count,
}: {
  reference: string;
  // The event name, for the confirm text.
  event: string;
  count: number;
}) {
  const t = useTranslations("Pages.Tickets.cancel");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) setError(null);
  };

  const onConfirm = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const result = await cancelEventRegistration(reference);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      toast.success(t("done"));
      setOpen(false);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      labels={{
        action: t("action"),
        title: t("title"),
        description: t("description", { count, event }),
        keep: t("keep"),
        confirm: t("confirm"),
        confirming: t("confirming"),
      }}
      error={error}
      submitting={submitting}
      onConfirm={onConfirm}
    />
  );
}
