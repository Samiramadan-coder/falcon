"use client";

import { Button } from "@/components/ui/button";
import SubmitBtn from "@/components/reusable/submit-btn";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

// A red button that asks before it cancels or deletes something. `children`
// go between the description and the buttons. It can't be closed while
// submitting.
export default function ConfirmDialog({
  open,
  onOpenChange,
  labels,
  triggerClassName = "h-11 w-full cursor-pointer rounded-xl text-[15px] font-semibold",
  error,
  submitting,
  disabled,
  onConfirm,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  labels: {
    action: string;
    title: string;
    description: string;
    keep: string;
    confirm: string;
    confirming: string;
  };
  triggerClassName?: string;
  error: string | null;
  submitting: boolean;
  // Not ready to confirm yet.
  disabled?: boolean;
  onConfirm: () => void;
  children?: React.ReactNode;
}) {
  const change = (next: boolean) => {
    if (!submitting) onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogTrigger asChild>
        <Button variant="destructive" className={triggerClassName}>
          {labels.action}
        </Button>
      </DialogTrigger>

      <DialogContent className="gap-5 rounded-2xl border border-border bg-card p-6 text-card-foreground sm:max-w-md">
        {/* The close button sits top-right in both directions. */}
        <DialogHeader className="pr-8">
          <DialogTitle className="font-big-shoulders text-2xl font-extrabold">
            {labels.title}
          </DialogTitle>
          <DialogDescription className="text-foreground-2">
            {labels.description}
          </DialogDescription>
        </DialogHeader>

        {children}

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
            onClick={() => change(false)}
            className="h-11 flex-1 cursor-pointer rounded-xl text-foreground"
          >
            {labels.keep}
          </Button>
          <SubmitBtn
            type="button"
            variant="destructive"
            disabled={disabled}
            loading={submitting}
            onClick={onConfirm}
            className="h-11 flex-1 rounded-xl text-[15px]"
            label={labels.confirm}
            loadingLabel={labels.confirming}
          />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
