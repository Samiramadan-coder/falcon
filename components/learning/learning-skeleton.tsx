import { cn } from "@/lib/utils";

const blockClassName = "animate-pulse rounded-lg bg-foreground/8";

// The hub while it loads: back link, heading with its progress bar, then a
// few module cards.
export default function LearningSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <div className={cn(blockClassName, "h-5 w-32")} />
      <div className="flex flex-col gap-3">
        <div className={cn(blockClassName, "h-11 w-3/4 max-w-md")} />
        <div className={cn(blockClassName, "h-3 w-full rounded-full")} />
      </div>
      {[0, 1, 2].map((item) => (
        <div key={item} className={cn(blockClassName, "h-40 rounded-2xl")} />
      ))}
    </div>
  );
}
