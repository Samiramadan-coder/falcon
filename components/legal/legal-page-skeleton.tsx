import { cn } from "@/lib/utils";
import Container from "@/components/reusable/container";
import { Separator } from "@/components/ui/separator";

const blockClassName = "animate-pulse rounded-lg bg-foreground/8";

const sectionRows = [4, 3, 5];

// Placeholder for a /legal/[slug] page: heading, intro, the "On this page"
// list (lg up) and a few numbered sections.
export default function LegalPageSkeleton() {
  return (
    <div aria-hidden="true">
      <Container className="mt-21.25 flex max-w-280 flex-col gap-10 py-10 md:py-15">
        <div className="flex flex-col gap-5">
          <div className={cn(blockClassName, "h-4 w-36")} />
          <div className={cn(blockClassName, "h-14 w-2/3")} />
          <div className={cn(blockClassName, "h-4 w-full max-w-140")} />
        </div>

        <div className="grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16">
          <div className="hidden flex-col gap-3 lg:flex">
            <div className={cn(blockClassName, "mb-1 h-3.5 w-28")} />
            {[80, 60, 72, 52, 66].map((width) => (
              <div
                key={width}
                className={cn(blockClassName, "h-4")}
                style={{ width: `${width}%` }}
              />
            ))}
          </div>

          <div className="flex max-w-200 flex-col gap-8">
            {sectionRows.map((rows, index) => (
              <div key={index} className="flex flex-col gap-8">
                {index > 0 && <Separator />}
                <div className="flex flex-col gap-2.5">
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
              </div>
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
}
