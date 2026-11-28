"use client";

import { Ticket } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

// The join button for signed-in members. The popup is a placeholder.
// TODO: put the ticket form here once the registration API is ready.
export default function EventJoinDialog({
  label,
  title,
  className,
}: {
  label: string;
  // The event name, shown as the popup title.
  title: string;
  className: string;
}) {
  const t = useTranslations("Pages.Events.detail.joinDialog");

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className={className}>
          {label}
        </button>
      </DialogTrigger>
      <DialogContent className="gap-5 rounded-2xl border border-border bg-card p-6 sm:max-w-md">
        <DialogHeader className="items-center gap-3 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-primary/15 text-primary">
            <Ticket className="size-7" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <DialogTitle className="font-big-shoulders text-[24px] font-extrabold leading-tight">
            {title}
          </DialogTitle>
          <DialogDescription className="text-[15px] leading-relaxed text-foreground-2">
            {t("description")}
          </DialogDescription>
        </DialogHeader>
        <DialogClose asChild>
          <button
            type="button"
            className="cursor-pointer rounded-2xl bg-primary p-3.5 text-[14px] font-bold text-primary-foreground transition-[filter] hover:brightness-110"
          >
            {t("close")}
          </button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
