import { cn } from "@/lib/utils";

const blockClassName = "animate-pulse rounded-lg bg-foreground/8";

// Placeholder for the tabs and the list: cards on phones and small tablets, the
// table from lg.
export function MyBookingsSkeleton() {
  return (
    <div className="mt-7 flex flex-col gap-6" aria-hidden="true">
      <div className={cn(blockClassName, "h-12 w-64 rounded-2xl")} />

      <div className="grid gap-3 md:grid-cols-2 lg:hidden">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4"
          >
            <div className="flex justify-between gap-3">
              <div className="flex flex-1 flex-col gap-2">
                <div className={cn(blockClassName, "h-4 w-28")} />
                <div className={cn(blockClassName, "h-5 w-40")} />
              </div>
              <div className={cn(blockClassName, "h-6 w-20 rounded-full")} />
            </div>
            <div className="flex justify-between gap-3 border-t border-border pt-3">
              <div className={cn(blockClassName, "h-9 w-44")} />
              <div className={cn(blockClassName, "h-5 w-20")} />
            </div>
          </div>
        ))}
      </div>

      <div className="hidden overflow-hidden rounded-2xl border border-border bg-card lg:block">
        <div className="h-12 border-b border-border" />
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="flex items-center gap-6 border-b border-border px-5 py-5 last:border-b-0"
          >
            <div className={cn(blockClassName, "h-5 w-28")} />
            <div className={cn(blockClassName, "h-5 flex-1")} />
            <div className={cn(blockClassName, "h-5 w-32")} />
            <div className={cn(blockClassName, "h-6 w-20 rounded-full")} />
            <div className={cn(blockClassName, "h-5 w-24")} />
          </div>
        ))}
      </div>
    </div>
  );
}

// Placeholder for one booking: the reference, then the detail cards.
export function BookingDetailsSkeleton() {
  return (
    <div className="flex flex-col gap-7" aria-hidden="true">
      <div className={cn(blockClassName, "h-5 w-28")} />
      <div className="flex flex-col gap-2">
        <div className={cn(blockClassName, "h-4 w-32")} />
        <div className={cn(blockClassName, "h-11 w-72")} />
        <div className={cn(blockClassName, "h-4 w-48")} />
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_24rem]">
        {[6, 4].map((lines, column) => (
          <div
            key={column}
            className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6"
          >
            <div className={cn(blockClassName, "h-6 w-36")} />
            {Array.from({ length: lines }, (_, index) => (
              <div key={index} className="flex justify-between gap-4">
                <div className={cn(blockClassName, "h-4 w-24")} />
                <div className={cn(blockClassName, "h-4 w-32")} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
