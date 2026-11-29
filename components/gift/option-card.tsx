import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

// A selectable card inside a `role="radiogroup"`.
export default function OptionCard({
  active,
  onSelect,
  className,
  children,
}: {
  active: boolean;
  onSelect: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onSelect}
      className={cn(
        "relative cursor-pointer border text-start outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/55",
        active
          ? "border-primary bg-primary/10"
          : "border-border bg-card hover:border-foreground/40",
        className,
      )}
    >
      {children}
      {active && (
        <span
          aria-hidden="true"
          className="absolute inset-e-3 top-3 inline-flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground"
        >
          <Check className="size-3.5" strokeWidth={2.5} />
        </span>
      )}
    </button>
  );
}
