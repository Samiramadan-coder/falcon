import { cn } from "@/lib/utils";

const blockClassName = "animate-pulse rounded-lg bg-foreground/8";

// Placeholder for the application page: back link, heading, steps, cards.
export function CourseApplySkeleton() {
  return (
    <div className="mx-auto flex max-w-160 flex-col gap-6" aria-hidden="true">
      <div className={cn(blockClassName, "h-5 w-36")} />
      <div className="flex flex-col gap-3">
        <div className={cn(blockClassName, "h-4 w-32")} />
        <div className={cn(blockClassName, "h-10 w-96 max-w-full")} />
        <div className={cn(blockClassName, "h-4 w-full")} />
      </div>
      <div className={cn(blockClassName, "h-8 w-full")} />
      {[120, 220, 160].map((height) => (
        <div
          key={height}
          style={{ height }}
          className="rounded-2xl border border-border bg-card p-5"
        >
          <div className={cn(blockClassName, "h-4 w-40")} />
        </div>
      ))}
    </div>
  );
}
