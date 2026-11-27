"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { useOnline } from "@/hooks/use-online";
import SubmitBtn from "@/components/reusable/submit-btn";

// Shown in place of a page under the header when it fails to render,
// e.g. GET /me failed. Offline gets its own message.
export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const t = useTranslations("Errors");
  const online = useOnline();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto mt-21.25 flex max-w-md flex-col items-center gap-4 px-5 py-24 text-center">
      <h1 className="font-big-shoulders text-[clamp(26px,5vw,32px)] font-extrabold">
        {online ? t("title") : t("offlineTitle")}
      </h1>
      <p className="text-muted">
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
