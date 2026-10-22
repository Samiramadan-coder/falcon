"use client";

import {
  Controller,
  type Control,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";

type FormInputProps<T extends FieldValues> = Omit<
  React.ComponentProps<typeof Input>,
  "name" | "value" | "defaultValue" | "onChange" | "onBlur" | "ref" | "prefix"
> & {
  control: Control<T>;
  name: FieldPath<T>;
  rules?: ControllerProps<T>["rules"];
  label?: string;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  containerClassName?: string;
};

// Generic over the form's values, so `name` autocompletes and is type-checked
// against whatever `useForm<T>()` the caller passes in through `control`.
export default function FormInput<T extends FieldValues>({
  control,
  name,
  rules,
  label,
  prefix,
  suffix,
  required,
  id,
  className,
  containerClassName,
  ...props
}: FormInputProps<T>) {
  const inputId = id ?? name;
  // `required` only drives the asterisk and aria; validation stays with
  // react-hook-form so the browser's native popup never shows.
  const isRequired = required || !!rules?.required;

  return (
    <Controller
      control={control}
      name={name}
      rules={rules}
      render={({ field, fieldState }) => (
        <Field
          data-invalid={fieldState.invalid}
          className={cn("gap-2.5", containerClassName)}
        >
          {label && (
            <FieldLabel
              htmlFor={inputId}
              className="gap-1 text-[15px] font-semibold text-foreground"
            >
              {label}
              {isRequired && <span className="text-primary">*</span>}
            </FieldLabel>
          )}

          <div className="relative">
            {prefix && (
              <span className="absolute inset-y-0 inset-s-5 flex items-center text-foreground-2/60 [&_svg:not([class*='size-'])]:size-5">
                {prefix}
              </span>
            )}

            <Input
              id={inputId}
              aria-invalid={fieldState.invalid}
              aria-required={isRequired || undefined}
              className={cn(
                "h-14 rounded-full bg-background ps-6 pe-6 text-[15px] md:text-[15px] dark:bg-background",
                prefix && "ps-13",
                suffix && "pe-13",
                "placeholder:text-foreground-2/40",
                "focus-visible:border-primary focus-visible:ring-0",
                "aria-invalid:ring-0",
                className,
              )}
              {...props}
              {...field}
              value={field.value ?? ""}
            />

            {suffix && (
              <span className="absolute inset-y-0 inset-e-5 flex items-center text-foreground-2/60 [&_svg:not([class*='size-'])]:size-5">
                {suffix}
              </span>
            )}
          </div>

          <FieldError className="px-6" errors={[fieldState.error]} />
        </Field>
      )}
    />
  );
}
