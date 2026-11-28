import { cn } from "@/lib/utils";

const blockClassName = "animate-pulse rounded-lg bg-foreground/8";

// Placeholder for the hero stats row.
export function AcademyStatsSkeleton() {
  return (
    <div
      className="flex max-w-205 flex-wrap gap-4.5 border-t border-primary/25 pt-7 sm:gap-7"
      aria-hidden="true"
    >
      {[176, 152, 160, 128].map((width, index) => (
        <div
          key={index}
          className={cn(blockClassName, "h-5")}
          style={{ width }}
        />
      ))}
    </div>
  );
}

// Placeholder for the first course rows, alternating sides like the real ones.
export default function AcademySkeleton() {
  return (
    <div className="flex flex-col divide-y divide-border" aria-hidden="true">
      {Array.from({ length: 2 }, (_, index) => (
        <div
          key={index}
          className={cn(
            "flex flex-col gap-8 py-18 first:pt-0 last:pb-0 lg:flex-row lg:gap-14",
            index % 2 === 1 && "lg:flex-row-reverse",
          )}
        >
          <div
            className={cn(
              blockClassName,
              "min-h-65 rounded-2xl lg:basis-[42%]",
            )}
          />
          <div className="flex flex-1 flex-col gap-3">
            <div className={cn(blockClassName, "h-4 w-32")} />
            <div className={cn(blockClassName, "h-10 w-2/3")} />
            <div className={cn(blockClassName, "h-4 w-full")} />
            <div className={cn(blockClassName, "h-4 w-5/6")} />
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              {[0, 1].map((column) => (
                <div key={column} className="flex flex-col gap-2.5">
                  <div className={cn(blockClassName, "h-4 w-28")} />
                  {[0, 1, 2, 3].map((line) => (
                    <div
                      key={line}
                      className={cn(blockClassName, "h-3.5 w-4/5")}
                    />
                  ))}
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-2.5">
              <div className={cn(blockClassName, "h-8 w-20 rounded-2xl")} />
              <div className={cn(blockClassName, "h-8 w-32 rounded-2xl")} />
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-border pt-6">
              <div className={cn(blockClassName, "h-12 w-32")} />
              <div className={cn(blockClassName, "h-12 w-40 rounded-2xl")} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
