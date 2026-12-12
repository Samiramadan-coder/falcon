import { cn } from "@/lib/utils";
import Container from "@/components/reusable/container";
import { accountPageClassName } from "@/components/reusable/account-list";
import DocumentsHeading from "@/components/documents/documents-heading";

const blockClassName = "animate-pulse rounded-lg bg-foreground/8";

// Placeholder cards shaped like DocumentCard's.
export default function Loading() {
  return (
    <Container className={accountPageClassName}>
      <DocumentsHeading />

      <div className="mt-8 flex flex-col gap-4" aria-hidden="true">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5"
          >
            <div className="flex items-center justify-between">
              <div className={cn(blockClassName, "h-4 w-2/5")} />
              <div className={cn(blockClassName, "h-6 w-24 rounded-full")} />
            </div>
            <div className={cn(blockClassName, "h-3.5 w-3/5")} />
            <div className={cn(blockClassName, "h-8 w-28 rounded-xl")} />
          </div>
        ))}
      </div>
    </Container>
  );
}
