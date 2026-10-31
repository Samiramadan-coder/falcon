// The auth forms' look, layered on top of <LabeledField> and shadcn's <Input>:
// pill-shaped inputs, bold labels and errors inset to line up with the pill.

// Spread onto every <LabeledField> in the auth forms; all their fields are
// required.
export const authFieldProps = {
  required: true,
  className: "gap-2.5",
  labelClassName: "gap-1 text-[15px] font-semibold text-foreground",
  errorClassName: "px-6 text-sm",
};

export const authInputClassName =
  "h-14 rounded-full bg-background px-6 text-[15px] md:text-[15px] placeholder:text-foreground-2/40 focus-visible:border-primary focus-visible:ring-0 aria-invalid:ring-0";
