import { cn } from "@/lib/utils";

const blockClassName = "animate-pulse rounded-lg bg-foreground/8";

// Placeholder for the filter tabs and route cards.
export default function FlightsSkeleton() {
  return (
    <div className="flex flex-col gap-8" aria-hidden="true">
      <div className="flex gap-2.5 overflow-hidden">
        {[96, 88, 96, 72, 88, 72].map((width, index) => (
          <div
            key={index}
            className={cn(blockClassName, "h-11 flex-none rounded-full")}
            style={{ width }}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 min-[600px]:grid-cols-2 min-[900px]:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="relative h-85 overflow-hidden rounded-[26px] border border-border bg-card"
          >
            <div className="absolute inset-x-4 top-4 flex justify-between">
              <div className={cn(blockClassName, "h-8 w-20 rounded-full")} />
              <div className={cn(blockClassName, "h-8 w-28 rounded-full")} />
            </div>
            <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-5">
              <div className={cn(blockClassName, "h-7 w-2/3")} />
              <div className={cn(blockClassName, "h-4 w-full")} />
              <div className={cn(blockClassName, "h-4 w-4/5")} />
              <div className="mt-2.5 flex items-center justify-between">
                <div className={cn(blockClassName, "h-7 w-28")} />
                <div className={cn(blockClassName, "h-11 w-28 rounded-full")} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
