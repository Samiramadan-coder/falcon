import { cn } from "@/lib/utils";
import Container from "@/components/reusable/container";
import { accountPageClassName } from "@/components/reusable/account-list";
import InvoicesHeading from "@/components/invoices/invoices-heading";

const blockClassName = "animate-pulse rounded-lg bg-foreground/8";

// Placeholder rows shaped like InvoiceList's.
export default function Loading() {
  return (
    <Container className={accountPageClassName}>
      <InvoicesHeading />

      <ul className="mt-8 flex flex-col gap-3" aria-hidden="true">
        {Array.from({ length: 4 }, (_, index) => (
          <li
            key={index}
            className="flex items-center gap-3.5 rounded-2xl border border-border bg-card px-4 py-4 sm:px-5"
          >
            <div
              className={cn(blockClassName, "size-10 shrink-0 rounded-xl")}
            />
            <div className="flex flex-1 flex-col gap-2">
              <div className={cn(blockClassName, "h-4 w-2/5")} />
              <div className={cn(blockClassName, "h-3.5 w-3/5")} />
            </div>
            <div className={cn(blockClassName, "h-5 w-20")} />
            <div className={cn(blockClassName, "h-10 w-14 rounded-xl")} />
          </li>
        ))}
      </ul>
    </Container>
  );
}
