import { cn } from "@/lib/utils";
import Container from "@/components/reusable/container";
import { accountPageClassName } from "@/components/reusable/account-list";
import CertificatesHeading from "@/components/certificates/certificates-heading";

const blockClassName = "animate-pulse rounded-lg bg-foreground/8";

export default function Loading() {
  return (
    <Container className={accountPageClassName}>
      <CertificatesHeading />

      <div className="mt-8 flex flex-col gap-3" aria-hidden="true">
        {Array.from({ length: 2 }, (_, index) => (
          <div
            key={index}
            className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5"
          >
            <div className="flex items-center gap-3.5">
              <div className={cn(blockClassName, "size-10 rounded-xl")} />
              <div className="flex flex-1 flex-col gap-2">
                <div className={cn(blockClassName, "h-4 w-44")} />
                <div className={cn(blockClassName, "h-3.5 w-64 max-w-full")} />
              </div>
              <div className={cn(blockClassName, "h-6 w-16 rounded-full")} />
            </div>
            <div className={cn(blockClassName, "h-10 w-40 rounded-xl")} />
          </div>
        ))}
      </div>
    </Container>
  );
}
