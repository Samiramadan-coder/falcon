"use client";

import { WifiOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useOnline } from "@/hooks/use-online";

// Pinned to the bottom of every page while the browser reports no connection.
export default function OfflineBanner() {
  const online = useOnline();
  const t = useTranslations("Errors");

  if (online) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-xl items-center gap-3 rounded-2xl border border-border bg-card px-5 py-3.5 text-sm shadow-lg"
    >
      <WifiOff className="size-4 shrink-0 text-primary" aria-hidden="true" />
      {t("offlineBanner")}
    </div>
  );
}
