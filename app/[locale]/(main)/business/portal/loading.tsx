import { cn } from "@/lib/utils";
import Container from "@/components/reusable/container";
import { portalPageClassName } from "@/components/business/portal/portal-shell";

const blockClassName = "animate-pulse rounded-2xl bg-foreground/8";

// Shaped like PortalShell: the company, the tabs and a first card.
export default function Loading() {
  return (
    <Container className={portalPageClassName}>
      <div aria-hidden="true" className="flex flex-col gap-6">
        <div className={cn(blockClassName, "h-16 w-3/5")} />
        <div className={cn(blockClassName, "h-12 w-full")} />
        <div className={cn(blockClassName, "h-64 w-full rounded-[28px]")} />
      </div>
    </Container>
  );
}
