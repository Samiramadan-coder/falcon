"use client";

import { useEffect, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { uploadCompanyLogo } from "@/lib/api/corporate";
import {
  COMPANY_LOGO_MAX_BYTES,
  COMPANY_LOGO_TYPES,
} from "@/lib/validations/company-logo";

// A picked company logo: checked, shown at once, and saved to the company when
// `canUpload`. Without it the file is only a preview.
export function useCompanyLogo({
  savedSrc,
  canUpload,
}: {
  savedSrc: string | null;
  canUpload: boolean;
}) {
  const t = useTranslations("Pages.ForBusiness.companyLogo");
  const tCommon = useTranslations("Auth.Common");
  const [picked, setPicked] = useState<string | null>(null);
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState(false);
  const [uploading, startUpload] = useTransition();

  useEffect(() => {
    return () => {
      if (picked) URL.revokeObjectURL(picked);
    };
  }, [picked]);

  const clear = () => {
    setPicked(null);
    setError(undefined);
  };

  // Whether the file can be used; `error` says why not.
  const pick = (file: File): boolean => {
    setSaved(false);
    if (!COMPANY_LOGO_TYPES.includes(file.type)) {
      setError(t("badType"));
      return false;
    }
    if (file.size > COMPANY_LOGO_MAX_BYTES) {
      setError(t("tooLarge"));
      return false;
    }
    setError(undefined);
    setPicked(URL.createObjectURL(file));
    if (!canUpload) return true;

    startUpload(async () => {
      const formData = new FormData();
      formData.append("logo", file);
      const failure = await uploadCompanyLogo(formData).then(
        (result) =>
          result.ok ? null : (result.fieldErrors?.logo ?? result.message),
        () => tCommon("genericError"),
      );
      // Back to the logo on file: this one was not saved.
      if (failure) setPicked(null);
      setError(failure ?? undefined);
      setSaved(!failure);
    });
    return true;
  };

  return {
    src: picked ?? savedSrc,
    picked: !!picked,
    error,
    saved,
    uploading,
    pick,
    clear,
  };
}
