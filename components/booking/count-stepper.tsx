"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

// A number picked with − and + buttons, e.g. hours or passengers.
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
    <div role="group" aria-labelledby={id} className="flex items-center gap-3">
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label={decreaseLabel}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className="size-11 cursor-pointer rounded-full"
      >
        <Minus className="size-4.5" aria-hidden="true" />
      </Button>
      <span
        aria-live="polite"
        className="min-w-14 text-center text-[18px] font-bold"
      >
        {format(value)}
      </span>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label={increaseLabel}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className="size-11 cursor-pointer rounded-full"
      >
        <Plus className="size-4.5" aria-hidden="true" />
      </Button>
    </div>
  );
}
