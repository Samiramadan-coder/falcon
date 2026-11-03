"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

type OtpInputProps = Omit<
  React.ComponentProps<"input">,
  "value" | "onChange" | "maxLength" | "type"
> & {
  value: string;
  onChange: (value: string) => void;
  length: number;
};

// One real input stretched invisibly over the boxes, so typing, paste, SMS
// autofill and backspace all behave like a normal text field. Use it through
// react-hook-form's <Controller>.
export default function OtpInput({
  value,
  onChange,
  length,
  className,
  onFocus,
  onBlur,
  ...props
}: OtpInputProps) {
  const [focused, setFocused] = useState(false);
  const invalid = props["aria-invalid"] === true || props["aria-invalid"] === "true";
  const activeIndex = Math.min(value.length, length - 1);

  // The boxes only show the code filling from the start, so keep the caret
  // at the end instead of letting clicks or arrow keys move it.
  const keepCaretAtEnd = (input: HTMLInputElement) => {
    const end = input.value.length;
    if (input.selectionStart !== end || input.selectionEnd !== end) {
      input.setSelectionRange(end, end);
    }
  };

  return (
    <div dir="ltr" className={cn("relative mx-auto flex w-fit", className)}>
      {Array.from({ length }, (_, index) => {
        const isActive = focused && index === activeIndex;

        return (
          <div
            key={index}
            aria-hidden
            className={cn(
              "relative flex size-12 items-center justify-center border-y border-e border-input bg-background text-xl font-semibold transition-colors first:rounded-s-xl first:border-s last:rounded-e-xl",
              invalid && "border-destructive",
              isActive && "z-10 border-primary ring-1 ring-primary",
            )}
          >
            {value[index] ??
              (isActive && (
                <span className="h-5 w-px animate-pulse bg-foreground" />
              ))}
          </div>
        );
      })}

      <input
        {...props}
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={length}
        value={value}
        onChange={(event) =>
          onChange(event.target.value.replace(/\D/g, "").slice(0, length))
        }
        onSelect={(event) => keepCaretAtEnd(event.currentTarget)}
        onFocus={(event) => {
          setFocused(true);
          keepCaretAtEnd(event.currentTarget);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        className="absolute inset-0 cursor-text bg-transparent text-transparent caret-transparent outline-none selection:bg-transparent"
      />
    </div>
  );
}
