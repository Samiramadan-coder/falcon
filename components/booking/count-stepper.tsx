"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

// A number picked with − and + inside one rounded box, e.g. hours or
// passengers.
export default function CountStepper({
  id,
  value,
  min,
  max,
  onChange,
  decreaseLabel,
  increaseLabel,
  format = String,
}: {
  // The id of the element that labels the group.
  id: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  decreaseLabel: string;
  increaseLabel: string;
  format?: (value: number) => string;
}) {
  return (
    <div
      role="group"
      aria-labelledby={id}
      className="flex h-12 items-center justify-between rounded-[14px] border border-border bg-background/40 px-1.5"
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={decreaseLabel}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className="size-9 cursor-pointer rounded-full text-primary disabled:text-foreground-2"
      >
        <Minus className="size-4" aria-hidden="true" />
      </Button>
      <span aria-live="polite" className="text-[16px] font-bold">
        {format(value)}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={increaseLabel}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className="size-9 cursor-pointer rounded-full text-primary disabled:text-foreground-2"
      >
        <Plus className="size-4" aria-hidden="true" />
      </Button>
    </div>
  );
}
