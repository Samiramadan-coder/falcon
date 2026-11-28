import Container from "@/components/reusable/container";
import AcademyHero from "./academy-hero";

// The academy page frame, shared with its loading and error states: the hero
// (with `stats` under its heading), then the course list.
export default function AcademyContainer({
  stats,
  children,
}: {
  stats?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-21.25">
      <AcademyHero>{stats}</AcademyHero>
      <Container className="max-w-300 py-20 md:py-24">{children}</Container>
    </div>
  );
}
