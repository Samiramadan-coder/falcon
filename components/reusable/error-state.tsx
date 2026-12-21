"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { useOnline } from "@/hooks/use-online";
import SubmitBtn from "@/components/reusable/submit-btn";

// Body of an error.tsx boundary: a retry button, plus its own message when
// the browser is offline.
export default function ErrorState({
  error,
  retry,
  className,
}: {
  error: unknown;
  retry: () => void;
  className?: string;
}) {
  const t = useTranslations("Errors");
  const online = useOnline();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div
      role="alert"
      className={cn(
        "mx-auto flex max-w-md flex-col items-center gap-4 text-center",
        className,
      )}
    >
      <h2 className="font-big-shoulders text-[clamp(22px,4vw,28px)] font-extrabold">
        {online ? t("title") : t("offlineTitle")}
      </h2>
      <p className="text-muted-foreground">
        {online ? t("description") : t("offlineDescription")}
      </p>
      <SubmitBtn
        type="button"
        label={t("retry")}
        onClick={retry}
        className="mt-2 h-auto w-auto rounded-2xl px-7 py-3.5 text-sm"
      />
    </div>
  );
}
