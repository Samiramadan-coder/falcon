import { cn } from "@/lib/utils";

const blockClassName = "animate-pulse rounded-lg bg-foreground/8";

// Placeholder for a detail page: hero, stats grid, lists and price card.
export default function DetailSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="relative h-105 bg-foreground/5">
        <div className="absolute inset-x-5 bottom-7 mx-auto flex max-w-340 flex-col gap-3 sm:inset-x-8">
          <div className="flex gap-2.5">
            <div className={cn(blockClassName, "h-8 w-24 rounded-full")} />
            <div className={cn(blockClassName, "h-8 w-36 rounded-full")} />
          </div>
          <div className={cn(blockClassName, "h-14 w-72 md:h-16")} />
        </div>
      </div>

      <div className="mx-auto w-full max-w-340 px-5 pb-28 pt-10 sm:px-8 md:max-xl:px-14 min-[900px]:pb-20">
        <div className="grid grid-cols-1 gap-8 min-[900px]:grid-cols-[1fr_340px] min-[900px]:items-start">
          <div className="flex min-w-0 flex-col gap-10">
            <div className="flex flex-col gap-2">
              <div className={cn(blockClassName, "h-5 w-full")} />
              <div className={cn(blockClassName, "h-5 w-4/5")} />
            </div>
            <div className="grid grid-cols-2 gap-3 min-[560px]:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <div
                  key={index}
                  className={cn(blockClassName, "h-27 rounded-[20px]")}
                />
              ))}
            </div>
            {[3, 3].map((rows, index) => (
              <div key={index} className="flex flex-col gap-3">
                <div className={cn(blockClassName, "mb-1 h-7 w-56")} />
                {Array.from({ length: rows }, (_, row) => (
                  <div key={row} className={cn(blockClassName, "h-5 w-2/3")} />
                ))}
              </div>
            ))}
          </div>
          <div
            className={cn(
              blockClassName,
              "hidden h-60 rounded-[26px] min-[900px]:block",
            )}
          />
        </div>
      </div>
    </div>
  );
}
