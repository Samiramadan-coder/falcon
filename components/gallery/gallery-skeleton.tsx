import { cn } from "@/lib/utils";

const blockClassName = "animate-pulse rounded-lg bg-foreground/8";

// Placeholder for the category tabs and the masonry grid.
export default function GallerySkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <div
        className={cn(blockClassName, "h-12 w-full max-w-130 rounded-2xl")}
      />
      <div className="columns-2 gap-3.5 sm:columns-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className={cn(
              blockClassName,
              "mb-3.5 w-full break-inside-avoid rounded-2xl",
              index % 3 === 0 ? "aspect-3/4" : "aspect-square",
            )}
          />
        ))}
      </div>
    </div>
  );
}
