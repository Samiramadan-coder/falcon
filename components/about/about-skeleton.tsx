import { cn } from "@/lib/utils";
import Container from "@/components/reusable/container";

const blockClassName = "animate-pulse rounded-lg bg-foreground/8";

// Placeholder for /about: the hero, then the story beside its image.
export default function AboutSkeleton() {
  return (
    <div aria-hidden="true">
      <Container className="max-w-332 mt-21.25 flex flex-col gap-20 py-10 md:gap-30 md:py-15">
        <div
          className={cn(
            blockClassName,
            "min-h-130 rounded-[36px] md:min-h-140",
          )}
        />

        <section className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col gap-6">
            <div className={cn(blockClassName, "h-12 w-4/5 md:h-18")} />
            <div className="flex flex-col gap-2.5">
              {Array.from({ length: 6 }, (_, row) => (
                <div
                  key={row}
                  className={cn(
                    blockClassName,
                    "h-5",
                    row === 5 ? "w-3/5" : "w-full",
                  )}
                />
              ))}
            </div>
          </div>
          <div className={cn(blockClassName, "aspect-4/3 rounded-[28px]")} />
        </section>
      </Container>
    </div>
  );
}
