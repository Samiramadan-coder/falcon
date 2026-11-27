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

// Placeholder for the /more/profile sections while the user loads.
export function ProfilePageSkeleton() {
  return (
    <div className="mt-7 flex flex-col gap-5" aria-hidden="true">
      <ProfileSkeleton />
      {[48, 72, 56, 64].map((height, index) => (
        <div
          key={index}
          className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6"
        >
          <div className={cn(blockClassName, "h-4 w-20")} />
          <div className={cn(blockClassName, "h-6 w-48")} />
          <div
            className={cn(blockClassName, "w-full rounded-xl")}
            style={{ height: height * 2 }}
          />
        </div>
      ))}
    </div>
  );
}
