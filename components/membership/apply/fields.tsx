import {
  Controller,
  useFormContext,
  type FieldError as FormFieldError,
} from "react-hook-form";

import LabeledField from "@/components/reusable/labeled-field";

import {
  errorClassName,
  fieldLabelClassName,
  questionClassName,
  type ChoiceOption,
  type FileKey,
  type Values,
} from "./shared";

import { useId } from "react";
import { cn } from "@/lib/utils";
import { Upload } from "lucide-react";
import { useTranslations } from "next-intl";
import { FieldError } from "@/components/ui/field";
import { Checkbox } from "@/components/ui/checkbox";
import { MEMBERSHIP_FILE_ACCEPT } from "@/lib/membership-documents";

// Pill buttons for one choice (`multiple` off) or several.
export function ChoiceChips<V extends string>({
  options,
  selected,
  onChange,
  multiple = false,
  labelledBy,
  invalid,
  buttonRef,
  onTouch,
}: {
  options: readonly ChoiceOption<V>[];
  selected: readonly V[];
  onChange: (next: V[]) => void;
  multiple?: boolean;
  labelledBy: string;
  invalid?: boolean;
  buttonRef?: React.Ref<HTMLButtonElement>;
  // Marks the field touched, so an error clears as soon as a pick fixes it.
  onTouch?: () => void;
}) {
  return (
    <div
      role="group"
      aria-labelledby={labelledBy}
      className="flex flex-wrap gap-2"
    >
      {options.map(({ value, label }, index) => {
        const active = selected.includes(value);
        return (
          <button
            key={value}
            ref={index === 0 ? buttonRef : undefined}
            type="button"
            aria-pressed={active}
            onClick={() => {
              onChange(
                multiple
                  ? active
                    ? selected.filter((item) => item !== value)
                    : [...selected, value]
                  : [value],
              );
              onTouch?.();
            }}
            className={cn(
              "cursor-pointer rounded-[14px] border px-3.5 py-2.5 text-[13px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/55",
              active
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-foreground hover:border-foreground/30",
              invalid && !active && "border-destructive",
            )}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

export function ChipsQuestion({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: FormFieldError;
  children: (labelId: string) => React.ReactNode;
}) {
  const labelId = useId();
  return (
    <div className="flex flex-col gap-2.5">
      <p id={labelId} className={questionClassName}>
        {label}
        {hint && <span className="font-normal text-foreground-2"> {hint}</span>}
      </p>
      {children(labelId)}
      <FieldError className={errorClassName} errors={[error]} />
    </div>
  );
}

// A dashed drop area that opens the file picker; shows the file's name once
// one is picked.
export function FileField({ name }: { name: FileKey }) {
  const t = useTranslations("Pages.Membership.application.documents");
  const { control } = useFormContext<Values>();
  const id = useId();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <LabeledField
          id={id}
          label={t("file")}
          error={fieldState.error}
          labelClassName={fieldLabelClassName}
        >
          <label
            htmlFor={id}
            className={cn(
              "flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[14px] border border-dashed border-border bg-background px-4 py-3 text-center text-[13px] text-foreground transition-colors hover:border-primary has-focus-visible:border-primary has-focus-visible:ring-2 has-focus-visible:ring-primary/30",
              fieldState.error && "border-destructive",
            )}
          >
            <Upload
              className="size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span className="truncate">{field.value?.name ?? t("upload")}</span>
            <input
              id={id}
              ref={field.ref}
              type="file"
              accept={MEMBERSHIP_FILE_ACCEPT}
              className="sr-only"
              aria-invalid={!!fieldState.error}
              onBlur={field.onBlur}
              onChange={(event) => {
                field.onChange(event.target.files?.[0] ?? null);
                field.onBlur();
              }}
            />
          </label>
        </LabeledField>
      )}
    />
  );
}

export function EditButton({
  onClick,
  label,
}: {
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="cursor-pointer text-[13px] font-semibold text-primary underline underline-offset-4 hover:no-underline"
    >
      {label}
    </button>
  );
}

// A required tick box bound to one of the form's boolean fields, with its
// error underneath.
export function ConfirmCheckbox({
  name,
  id,
  children,
}: {
  name: "confirmed" | "feeAccepted";
  id: string;
  children: React.ReactNode;
}) {
  const { control } = useFormContext<Values>();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <div className="flex flex-col gap-2">
          <div className="flex items-start gap-3 text-[14px] leading-relaxed">
            <Checkbox
              id={id}
              ref={field.ref}
              checked={field.value}
              onCheckedChange={(checked) => {
                field.onChange(checked === true);
                field.onBlur();
              }}
              aria-invalid={!!fieldState.error}
              className="mt-0.5 size-5"
            />
            <label htmlFor={id} className="cursor-pointer">
              {children}
            </label>
          </div>
          <FieldError className={errorClassName} errors={[fieldState.error]} />
        </div>
      )}
    />
  );
}
