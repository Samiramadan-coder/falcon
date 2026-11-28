import { useTranslations } from "next-intl";
import Container from "@/components/reusable/container";
import DashboardPageHeading from "@/components/main/dashboard-page-heading";

// The gallery page frame and heading, shared with its loading and error
// states so the heading stays put while albums load or after a failure.
export default function GalleryContainer({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = useTranslations();

  return (
    <Container className="max-w-275 mt-21.25 flex flex-col gap-7 py-10 md:py-15">
      <DashboardPageHeading
        pageKey="gallery"
        title={t("Pages.Gallery.title")}
        description={t("Pages.Gallery.description")}
        subtitle={t("Footer.gallery")}
      />
      {children}
    </Container>
  );
}
