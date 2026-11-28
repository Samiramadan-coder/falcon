import { useTranslations } from "next-intl";
import Container from "@/components/reusable/container";
import DashboardPageHeading from "@/components/main/dashboard-page-heading";

// The events page frame and heading, shared with its loading and error
// states so the heading stays put while events load or after a failure.
// Not animated for the same reason: the page would replay the entrance
// after the loading state.
export default function EventsContainer({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = useTranslations();

  return (
    <Container className="max-w-275 mt-21.25 flex flex-col gap-7 py-10 md:py-15">
      <DashboardPageHeading
        pageKey="events"
        title={t("Header.events")}
        description={t("Pages.Events.description")}
        subtitle={t("Pages.Events.subtitle")}
      />
      {children}
    </Container>
  );
}
