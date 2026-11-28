import { cn } from "@/lib/utils";

const blockClassName = "animate-pulse rounded-lg bg-foreground/8";

// Placeholder for the search box, filter tabs and aircraft cards.
export default function FleetSkeleton() {
  return (
    <div className="flex flex-col gap-8" aria-hidden="true">
      <div className="flex flex-col gap-4">
        <div className={cn(blockClassName, "h-12 max-w-120 rounded-full")} />
        <div className="flex gap-2.5 overflow-hidden">
          {[64, 128, 112, 104, 152, 80].map((width, index) => (
            <div
              key={index}
              className={cn(blockClassName, "h-11 flex-none rounded-full")}
              style={{ width }}
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 min-[600px]:grid-cols-2 min-[900px]:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="flex flex-col overflow-hidden rounded-[26px] border border-border bg-card"
          >
            <div className={cn(blockClassName, "h-55 rounded-none")} />
            <div className="flex flex-col gap-3 p-5 sm:p-6">
              <div className={cn(blockClassName, "h-7 w-2/3")} />
              <div className={cn(blockClassName, "h-4 w-full")} />
              <div className={cn(blockClassName, "h-4 w-5/6")} />
              <div className="mt-2 flex gap-2">
                <div className={cn(blockClassName, "h-7 w-20 rounded-full")} />
                <div className={cn(blockClassName, "h-7 w-24 rounded-full")} />
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                <div className={cn(blockClassName, "h-7 w-28")} />
                <div className={cn(blockClassName, "h-5 w-24")} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
