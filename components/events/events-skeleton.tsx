import { cn } from "@/lib/utils";

const blockClassName = "animate-pulse rounded-lg bg-foreground/8";

// Placeholder for the tabs, price filter and event cards.
export default function EventsSkeleton() {
  return (
    <div className="flex flex-col gap-7" aria-hidden="true">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className={cn(blockClassName, "h-12 w-80 rounded-2xl")} />
        <div className="flex gap-2">
          {[48, 56, 56].map((width, index) => (
            <div
              key={index}
              className={cn(blockClassName, "h-9 flex-none rounded-full")}
              style={{ width }}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-5">
        {Array.from({ length: 2 }, (_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl border border-border bg-card"
          >
            <div className="relative h-55 bg-foreground/5">
              <div
                className={cn(
                  blockClassName,
                  "absolute inset-s-4 top-4 h-8 w-36 rounded-2xl",
                )}
              />
            </div>
            <div className="flex flex-col gap-3.5 p-6">
              <div className="flex flex-col gap-2">
                <div className={cn(blockClassName, "h-6 w-1/3")} />
                <div className={cn(blockClassName, "h-4 w-1/2")} />
              </div>
              <div className={cn(blockClassName, "h-4 w-full")} />
              <div className={cn(blockClassName, "h-4 w-4/5")} />
              <div className="flex items-center justify-between border-t border-border pt-2.5">
                <div className={cn(blockClassName, "h-10 w-32")} />
                <div className={cn(blockClassName, "h-11 w-40 rounded-2xl")} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
