"use client";

import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { ANNOUNCEMENT_STORAGE_KEY } from "@/constants/layout";

// Hides the bar and remembers it, so the inline script in AnnouncementBar
// keeps it hidden on the next visit (until the dashboard posts a new one).
export default function AnnouncementDismiss({ id }: { id: string }) {
  const t = useTranslations("Announcement");

  function dismiss() {
    try {
      localStorage.setItem(ANNOUNCEMENT_STORAGE_KEY, id);
    } catch {
      // Storage blocked (private mode): hide it for this page view only.
    }
    document.documentElement.setAttribute("data-announcement-dismissed", "");
  }

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={dismiss}
      aria-label={t("dismiss")}
      className="shrink-0 rounded-full text-current hover:bg-black/10 hover:text-current"
    >
      <X />
    </Button>
  );
}
