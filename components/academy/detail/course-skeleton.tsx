import { cn } from "@/lib/utils";

const blockClassName = "animate-pulse rounded-lg bg-foreground/8";

// Placeholder for a course page: hero, overview tiles, the two syllabus parts
// and the price card.
export default function CourseSkeleton() {
  return (
    <div className="mt-21.25" aria-hidden="true">
      <div className="relative h-85 bg-card">
        <div className="absolute inset-x-5 bottom-7 mx-auto flex max-w-340 flex-col gap-3.5 sm:inset-x-8">
          <div className={cn(blockClassName, "h-8 w-40 rounded-2xl")} />
          <div className={cn(blockClassName, "h-13 w-80 max-w-full")} />
        </div>
      </div>

      <div className="mx-auto w-full max-w-340 px-5 pt-10 sm:px-8 md:max-xl:px-14">
        <div className="grid grid-cols-1 gap-8 min-[900px]:grid-cols-[1fr_320px] min-[900px]:items-start">
          <div className="flex min-w-0 flex-col gap-11">
            <div className="flex flex-col gap-2">
              <div className={cn(blockClassName, "h-4.5 w-full")} />
              <div className={cn(blockClassName, "h-4.5 w-4/5")} />
              <div className="mt-4 flex flex-wrap gap-3.5">
                {[0, 1, 2].map((index) => (
                  <div
                    key={index}
                    className={cn(
                      blockClassName,
                      "h-20 flex-[1_1_140px] rounded-2xl",
                    )}
                  />
                ))}
              </div>
            </div>
            {[0, 1].map((part) => (
              <div key={part} className="flex flex-col gap-3">
                <div className={cn(blockClassName, "h-4 w-20")} />
                <div className={cn(blockClassName, "h-8 w-40")} />
                <div className={cn(blockClassName, "mb-2 h-4 w-3/4")} />
                {[0, 1, 2, 3].map((row) => (
                  <div key={row} className={cn(blockClassName, "h-4 w-1/2")} />
                ))}
              </div>
            ))}
          </div>
          <div
            className={cn(
              blockClassName,
              "hidden h-56 rounded-2xl min-[900px]:block",
            )}
          />
        </div>
      </div>
    </div>
  );
}
