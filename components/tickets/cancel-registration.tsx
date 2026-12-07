"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import SubmitBtn from "@/components/reusable/submit-btn";
import { cancelEventRegistration } from "@/lib/api/event-registrations";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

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
    if (submitting) return;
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button
          variant="destructive"
          className="h-11 w-full cursor-pointer rounded-xl text-[15px] font-semibold"
        >
          {t("action")}
        </Button>
      </DialogTrigger>

      <DialogContent className="gap-5 rounded-2xl border border-border bg-card p-6 text-card-foreground sm:max-w-md">
        {/* The close button sits top-right in both directions. */}
        <DialogHeader className="pr-8">
          <DialogTitle className="font-big-shoulders text-2xl font-extrabold">
            {t("title")}
          </DialogTitle>
          <DialogDescription className="text-foreground-2">
            {t("description", { count, event })}
          </DialogDescription>
        </DialogHeader>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <DialogFooter className="mx-0 mb-0 gap-2 border-0 bg-transparent p-0 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            disabled={submitting}
            onClick={() => onOpenChange(false)}
            className="h-11 flex-1 cursor-pointer rounded-xl text-foreground"
          >
            {t("keep")}
          </Button>
          <SubmitBtn
            type="button"
            variant="destructive"
            loading={submitting}
            onClick={onConfirm}
            className="h-11 flex-1 rounded-xl text-[15px] text-destructive"
            label={t("confirm")}
            loadingLabel={t("confirming")}
          />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
