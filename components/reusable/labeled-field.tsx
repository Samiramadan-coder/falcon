import type { FieldError as FormFieldError } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";

// Label, control and error message for native inputs, selects and textareas.
export const controlClassName =
  "h-[52px] w-full min-w-0 rounded-[14px] border border-border bg-background px-4 text-[17px] text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-foreground-2/40 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/40";

export default function LabeledField({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: FormFieldError;
  children: React.ReactNode;
}) {
  return (
    <Field data-invalid={!!error} className="gap-2">
      <FieldLabel
        htmlFor={id}
        className="text-[13px] font-medium text-foreground-2"
      >
        {label}
      </FieldLabel>

      {children}

      <FieldError className="text-[13px]" errors={[error]} />
    </Field>
  );
}
