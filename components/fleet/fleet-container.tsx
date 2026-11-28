import { cn } from "@/lib/utils";
import Container from "@/components/reusable/container";

// The fleet page frame, shared with its loading and error states.
export default function FleetContainer({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Container
      className={cn(
        "mt-21.25 flex max-w-340 flex-col gap-10 py-10 md:py-15",
        className,
      )}
    >
      {children}
    </Container>
  );
}
