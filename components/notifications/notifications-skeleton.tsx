import { cn } from "@/lib/utils";

const blockClassName = "animate-pulse rounded-lg bg-foreground/8";

// Placeholder for the tabs and the rows.
export default function NotificationsSkeleton() {
  return (
    <div className="mt-8 flex flex-col gap-6" aria-hidden="true">
      <div className={cn(blockClassName, "h-12 w-96 max-w-full rounded-2xl")} />
      <div className="flex flex-col gap-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="flex flex-col gap-2.5 rounded-2xl border border-border bg-card px-5 py-4"
          >
            <div className={cn(blockClassName, "h-4 w-44")} />
            <div className={cn(blockClassName, "h-3.5 w-80 max-w-full")} />
            <div className={cn(blockClassName, "h-3 w-28")} />
          </div>
        ))}
      </div>
    </div>
  );
}
