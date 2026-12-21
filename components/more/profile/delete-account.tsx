"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import LabeledField, {
  controlClassName,
} from "@/components/reusable/labeled-field";

import { toast } from "sonner";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { cn, getErrorMessage } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { deleteAccount } from "@/lib/api/auth";
import SubmitBtn from "@/components/reusable/submit-btn";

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
    if (submitting) return;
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
    <Card className="gap-5 rounded-2xl ring-danger/30 [--card-spacing:--spacing(6)]">
      <CardHeader className="gap-4">
        <div className="flex items-center gap-3 text-sm text-danger before:block before:h-px before:w-6 before:bg-current">
          {t("eyebrow")}
        </div>
        <CardTitle className="font-big-shoulders text-xl font-extrabold">
          {t("title")}
        </CardTitle>
        <CardDescription className="text-muted-foreground">
          {t("description")}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <Dialog open={open} onOpenChange={onOpenChange}>
          <DialogTrigger asChild>
            <Button
              variant="destructive"
              className="h-auto cursor-pointer rounded-2xl px-7 py-3.5 text-sm font-semibold"
            >
              {t("action")}
            </Button>
          </DialogTrigger>

          <DialogContent className="gap-5 rounded-2xl border border-border bg-card p-6 text-card-foreground sm:max-w-md">
            {/* The close button sits top-right in both directions. */}
            <DialogHeader className="pr-8">
              <DialogTitle className="font-big-shoulders text-2xl font-extrabold">
                {t("confirmTitle")}
              </DialogTitle>
              <DialogDescription className="text-foreground-2">
                {t("confirmDescription")}
              </DialogDescription>
            </DialogHeader>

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

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}

            <DialogFooter>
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
                className="h-11 flex-1 rounded-xl text-[15px]"
                label={t("confirm")}
                loadingLabel={t("confirming")}
              />
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
