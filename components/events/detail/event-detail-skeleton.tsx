import { cn } from "@/lib/utils";
import Container from "@/components/reusable/container";

const blockClassName = "animate-pulse rounded-lg bg-foreground/8";

// Placeholder for the event detail page: photo, title, details and the join
// card.
export default function EventDetailSkeleton() {
  return (
    <div aria-hidden="true">
      <Container className="max-w-275 mt-21.25 pb-[clamp(72px,9vw,120px)] pt-[clamp(48px,8vw,72px)]">
        <div className={cn(blockClassName, "mb-5 h-5 w-32")} />

        <div className="flex flex-wrap items-start gap-8">
          <div className="min-w-0 flex-[1_1_560px]">
            <div className={cn(blockClassName, "h-85 rounded-2xl")} />
            <div className={cn(blockClassName, "mb-2.5 mt-6.5 h-14 w-2/3")} />
            <div className={cn(blockClassName, "mb-4.5 h-4 w-1/2")} />
            <div className={cn(blockClassName, "mb-5.5 h-4 w-1/3")} />
            <div className="flex flex-col gap-2">
              <div className={cn(blockClassName, "h-4 w-full")} />
              <div className={cn(blockClassName, "h-4 w-4/5")} />
            </div>
            {[4, 3].map((rows, index) => (
              <div key={index} className="mt-7 flex flex-col gap-2.5">
                <div className={cn(blockClassName, "mb-1 h-5 w-28")} />
                {Array.from({ length: rows }, (_, row) => (
                  <div key={row} className={cn(blockClassName, "h-4 w-1/2")} />
                ))}
              </div>
            ))}
          </div>

          <div
            className={cn(
              blockClassName,
              "h-56 w-full flex-none rounded-2xl sm:w-80",
            )}
          />
        </div>
      </Container>
    </div>
  );
}
