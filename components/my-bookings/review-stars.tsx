import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

// A read-only 1–5 rating. The label is for screen readers.
export default function ReviewStars({
  rating,
  label,
  className,
}: {
  rating: number;
  label: string;
  className?: string;
}) {
  return (
    <span
      role="img"
      aria-label={label}
      className={cn("flex gap-1 text-primary", className)}
    >
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          aria-hidden="true"
          className={cn(
            "size-5",
            value <= rating ? "fill-current" : "text-foreground-2/40",
          )}
        />
      ))}
    </span>
  );
}
