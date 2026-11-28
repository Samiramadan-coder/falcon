import Container from "@/components/reusable/container";

// The trial flights page frame, shared with its loading and error states.
export default function TrialFlightsContainer({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Container className="mt-21.25 flex max-w-340 flex-col gap-8 py-10 md:py-15">
      {children}
    </Container>
  );
}
