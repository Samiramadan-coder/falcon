"use client";

import { useState } from "react";
import { BellRing } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { enablePush, usePushState } from "@/lib/push-client";

// Asks for browser notification permission on a click. Nothing shows once
// it's allowed or where web push isn't supported; a blocked browser gets a
// hint to change it in the site settings.
export default function PushOptIn({ className }: { className?: string }) {
  const t = useTranslations("Pages.Notifications.push");
  const state = usePushState();
  const [busy, setBusy] = useState(false);

  if (state === "denied") {
    return (
      <p className={cn("text-[13px] text-muted-foreground", className)}>{t("blocked")}</p>
    );
  }
  if (state !== "default") return null;

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3",
        className,
      )}
    >
      <p className="text-sm text-foreground-2">{t("description")}</p>
      <Button
        type="button"
        size="sm"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            await enablePush();
          } finally {
            setBusy(false);
          }
        }}
        className="shrink-0 cursor-pointer rounded-full px-4 font-semibold"
      >
        <BellRing aria-hidden="true" className="size-4" />
        {t("enable")}
      </Button>
    </div>
  );
}
