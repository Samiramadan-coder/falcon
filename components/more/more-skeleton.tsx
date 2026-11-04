import { cn } from "@/lib/utils";
import { summaryCardClassName } from "./profile-summary";

const blockClassName = "animate-pulse rounded-lg bg-foreground/8";

// Placeholder for the summary card while the user loads.
export default function ProfileSkeleton() {
  return (
    <div className={summaryCardClassName} aria-hidden="true">
      <div className="flex items-center gap-4">
        <div className={cn(blockClassName, "size-14 rounded-2xl")} />
        <div className="flex flex-col gap-2">
          <div className={cn(blockClassName, "h-5 w-40")} />
          <div className={cn(blockClassName, "h-4 w-56")} />
          <div className={cn(blockClassName, "h-4 w-32")} />
        </div>
      </div>
      <div className={cn(blockClassName, "h-10 w-28 rounded-2xl")} />
    </div>
  );
}
