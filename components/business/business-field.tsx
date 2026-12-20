"use client";

import { useTranslations } from "next-intl";
import type { FieldError, UseFormRegisterReturn } from "react-hook-form";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import LabeledField, {
  controlClassName,
} from "@/components/reusable/labeled-field";

export const fieldGridClassName = "grid grid-cols-1 gap-5 md:grid-cols-2";

// A text field of the business forms.
export default function BusinessField({
  id,
  field,
  error,
  label,
  hint,
  optional = false,
  wide = false,
  ltr = false,
  ...input
}: {
  id: string;
  // From react-hook-form's register().
  field: UseFormRegisterReturn;
  error?: FieldError;
  label: string;
  // Under the input, and read out with it.
  hint?: string;
  optional?: boolean;
  // Both columns of the grid.
  wide?: boolean;
  // Numbers and emails keep their direction in Arabic.
  ltr?: boolean;
} & Pick<
  React.ComponentProps<"input">,
  "type" | "inputMode" | "autoComplete" | "placeholder"
>) {
  const t = useTranslations("Pages.ForBusiness.checkout.fields");
  const hintId = `${id}-hint`;

  return (
    <LabeledField
      id={id}
      label={
        optional ? (
          <>
            {label}
            <span className="font-normal text-foreground-2">
              {t("optional")}
            </span>
          </>
        ) : (
          label
        )
      }
      error={error}
      labelClassName="text-[15px] font-bold text-foreground"
      className={wide ? "md:col-span-2" : undefined}
    >
      <Input
        id={id}
        dir={ltr ? "ltr" : undefined}
        className={cn(
          controlClassName,
          "bg-foreground/5",
          ltr && "text-start",
        )}
        aria-invalid={!!error}
        aria-describedby={hint ? hintId : undefined}
        {...input}
        {...field}
      />
      {hint && (
        <p id={hintId} className="text-[13px] text-foreground-2/80">
          {hint}
        </p>
      )}
    </LabeledField>
  );
}
