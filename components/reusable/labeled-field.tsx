import type { FieldError as FormFieldError } from "react-hook-form";
import { cn } from "@/lib/utils";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";

// Default look for the control inside a LabeledField: pass it to shadcn's
// <Input>, or to a native <select> / <textarea>. The md: and ring classes
// override the shadcn Input defaults.
export const controlClassName =
  "h-[52px] w-full min-w-0 rounded-[14px] border border-border bg-background px-4 text-[17px] md:text-[17px] text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-foreground-2/40 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/40";

// Label, control and error message. The class props let a form family (e.g.
// auth) restyle every part without its own wrapper.
export default function LabeledField({
  id,
  label,
  error,
  required = false,
  className,
  labelClassName,
  errorClassName,
  children,
}: {
  id: string;
  label: React.ReactNode;
  error?: FormFieldError;
  // Shows an asterisk; validation itself stays with the form's schema.
  required?: boolean;
  className?: string;
  labelClassName?: string;
  errorClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <Field data-invalid={!!error} className={cn("gap-2", className)}>
      <FieldLabel
        htmlFor={id}
        className={cn(
          "text-[13px] font-medium text-foreground-2",
          labelClassName,
        )}
      >
        {label}
        {required && (
          <span aria-hidden="true" className="text-primary">
            *
          </span>
        )}
      </FieldLabel>

      {children}

      <FieldError
        className={cn("text-[13px] text-destructive", errorClassName)}
        errors={[error]}
      />
    </Field>
  );
}
