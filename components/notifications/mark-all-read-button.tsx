"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { markAllNotificationsRead } from "@/lib/api/notifications";

// Marks the whole inbox read, not just the tab or popover it sits in.
export default function MarkAllReadButton({
  disabled,
  className,
}: {
  // Nothing unread.
  disabled?: boolean;
  className?: string;
}) {
  const t = useTranslations("Pages.Notifications");
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="outline"
      disabled={disabled || isPending}
      onClick={() =>
        startTransition(async () => {
          const result = await markAllNotificationsRead();
          if (!result.ok) {
            toast.error(result.message);
            return;
          }
          router.refresh();
        })
      }
      className={cn(
        "cursor-pointer rounded-full border-primary/50 px-4 font-semibold text-primary",
        className,
      )}
    >
      {t("markAllRead")}
    </Button>
  );
}
