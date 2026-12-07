import { cn } from "@/lib/utils";

const blockClassName = "animate-pulse rounded-lg bg-foreground/8";

// Placeholder for the tabs and the rows.
export function TicketsSkeleton() {
  return (
    <div className="mt-8 flex flex-col gap-6" aria-hidden="true">
      <div className={cn(blockClassName, "h-12 w-80 max-w-full rounded-2xl")} />
      <div className="flex flex-col gap-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="flex items-center gap-3.5 rounded-2xl border border-border bg-card px-5 py-4"
          >
            <div className={cn(blockClassName, "size-10 rounded-xl")} />
            <div className="flex flex-1 flex-col gap-2">
              <div className={cn(blockClassName, "h-4 w-44")} />
              <div className={cn(blockClassName, "h-3.5 w-64 max-w-full")} />
            </div>
            <div className={cn(blockClassName, "h-6 w-20 rounded-full")} />
          </div>
        ))}
      </div>
    </div>
  );
}

// Placeholder for one registration: the back link, title, then the cards.
export function RegistrationSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <div className={cn(blockClassName, "h-5 w-36")} />
      <div className="flex flex-col gap-2">
        <div className={cn(blockClassName, "h-4 w-32")} />
        <div className={cn(blockClassName, "h-10 w-72 max-w-full")} />
        <div className={cn(blockClassName, "h-4 w-48")} />
      </div>
      {[3, 4, 4].map((lines, card) => (
        <div
          key={card}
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
  );
}
