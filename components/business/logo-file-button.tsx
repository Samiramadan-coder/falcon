"use client";

import { ImagePlus } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { COMPANY_LOGO_TYPES } from "@/lib/validations/company-logo";
import { Spinner } from "@/components/ui/spinner";

// Opens the file picker for a company logo.
export default function LogoFileButton({
  id,
  hasLogo,
  uploading,
  onPick,
}: {
  id: string;
  hasLogo: boolean;
  uploading: boolean;
  onPick: (file: File) => void;
}) {
  const t = useTranslations("Pages.ForBusiness.companyLogo");

  return (
    <label
      htmlFor={id}
      className={cn(
        "inline-flex h-11 w-fit items-center gap-2 rounded-full border border-border px-5 text-[15px] font-bold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/55",
        uploading ? "opacity-60" : "cursor-pointer hover:border-primary",
      )}
    >
      {uploading ? (
        <Spinner className="size-4" aria-hidden="true" />
      ) : (
        <ImagePlus className="size-4" aria-hidden="true" />
      )}
      {uploading ? t("uploading") : hasLogo ? t("replace") : t("upload")}
      <input
        id={id}
        type="file"
        accept={COMPANY_LOGO_TYPES.join(",")}
        disabled={uploading}
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          // Reset so picking the same file again still fires a change.
          event.target.value = "";
          if (file) onPick(file);
        }}
      />
    </label>
  );
}
