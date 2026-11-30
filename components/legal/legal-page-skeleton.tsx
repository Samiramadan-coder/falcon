import { cn } from "@/lib/utils";
import Container from "@/components/reusable/container";

const blockClassName = "animate-pulse rounded-lg bg-foreground/8";

// Placeholder for a /legal/[slug] page: heading, intro and a few sections.
export default function LegalPageSkeleton() {
  return (
    <div aria-hidden="true">
      <Container className="max-w-200 mt-21.25 flex flex-col gap-10 py-10 md:py-15">
        <div className="flex flex-col items-center gap-4">
          <div className={cn(blockClassName, "h-4 w-36")} />
          <div className={cn(blockClassName, "h-14 w-2/3")} />
          <div className={cn(blockClassName, "h-4 w-4/5")} />
        </div>

        <div className="flex flex-col gap-8">
          {[4, 3, 5].map((rows, index) => (
            <div key={index} className="flex flex-col gap-2.5">
              <div className={cn(blockClassName, "mb-1 h-7 w-48")} />
              {Array.from({ length: rows }, (_, row) => (
                <div
                  key={row}
                  className={cn(
                    blockClassName,
                    "h-4",
                    row === rows - 1 ? "w-3/5" : "w-full",
                  )}
                />
              ))}
            </div>
          ))}
        </div>
      </Container>
    </div>
  );
}
