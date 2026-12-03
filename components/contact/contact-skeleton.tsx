import { cn } from "@/lib/utils";
import Container from "@/components/reusable/container";
import { panelCardClassName } from "@/components/reusable/panel-card";

const blockClassName = "animate-pulse rounded-lg bg-foreground/8";

// Placeholder for /contact: heading, form beside the details, then the map.
export default function ContactSkeleton() {
  return (
    <div aria-hidden="true">
      <Container className="max-w-332 mt-21.25 flex flex-col gap-20 py-10 md:gap-30 md:py-15">
        <div className="flex flex-col gap-4">
          <div className={cn(blockClassName, "h-4 w-32")} />
          <div className={cn(blockClassName, "h-14 w-3/5 md:h-24")} />
          <div className={cn(blockClassName, "h-5 w-4/5 max-w-160")} />
        </div>

        <section className="grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className={cn(panelCardClassName, "flex flex-col gap-5")}>
            <div className={cn(blockClassName, "h-8 w-48")} />
            {Array.from({ length: 2 }, (_, row) => (
              <div key={row} className="grid gap-5 sm:grid-cols-2">
                <div className={cn(blockClassName, "h-13 rounded-2xl")} />
                <div className={cn(blockClassName, "h-13 rounded-2xl")} />
              </div>
            ))}
            <div className={cn(blockClassName, "h-33 rounded-2xl")} />
            <div className={cn(blockClassName, "h-13 w-40 rounded-full")} />
          </div>

          <div className={cn(panelCardClassName, "flex flex-col gap-6")}>
            <div className={cn(blockClassName, "h-8 w-40")} />
            {Array.from({ length: 5 }, (_, item) => (
              <div key={item} className="flex gap-4">
                <div className={cn(blockClassName, "size-5.5 shrink-0")} />
                <div className="flex flex-1 flex-col gap-2">
                  <div className={cn(blockClassName, "h-3.5 w-20")} />
                  <div className={cn(blockClassName, "h-5 w-3/4")} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className={cn(blockClassName, "h-90 rounded-[26px] md:h-115")} />
      </Container>
    </div>
  );
}
