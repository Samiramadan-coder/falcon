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

// Placeholder for the stat cards (ProfileStats).
export function StatsSkeleton() {
  return (
    <div
      className="mb-7 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3.5 md:max-lg:grid-cols-2"
      aria-hidden="true"
    >
      {Array.from({ length: 4 }, (_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-border bg-card px-5 py-4.5"
        >
          <div className={cn(blockClassName, "mb-2 h-5 w-24")} />
          <div className={cn(blockClassName, "h-6 w-32")} />
        </div>
      ))}
    </div>
  );
}

// Placeholder for the menu cards (AccountMenu).
export function MenuSkeleton() {
  return (
    <div
      className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-3.5"
      aria-hidden="true"
    >
      {Array.from({ length: 9 }, (_, index) => (
        <div
          key={index}
          className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5"
        >
          <div className={cn(blockClassName, "size-10.5 rounded-2xl")} />
          <div className="flex flex-1 flex-col gap-2">
            <div className={cn(blockClassName, "h-4 w-2/5")} />
            <div className={cn(blockClassName, "h-4 w-4/5")} />
          </div>
        </div>
      ))}
    </div>
  );
}

// Placeholder for the /profile sections while the user loads.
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
