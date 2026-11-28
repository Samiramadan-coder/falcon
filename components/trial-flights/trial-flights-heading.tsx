import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import DashboardPageHeading from "@/components/main/dashboard-page-heading";
import TrialPerks from "./trial-perks";

// The back link, heading and perks. Shared by the page, loading.tsx and
// error.tsx, so they stay put while the routes load or after a failure. Not
// animated for the same reason: the page would replay the entrance after
// the loading state.
export default function TrialFlightsHeading() {
  const t = useTranslations("Pages.TrialFlights");

  return (
    <>
      <Link
        href="/"
        className="inline-flex w-fit items-center gap-2 text-[15px] font-medium text-foreground-2 hover:text-foreground"
      >
        <ArrowLeft
          className="size-4 rtl:-scale-x-100"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        {t("backHome")}
      </Link>

      <DashboardPageHeading
        pageKey="trial-flights"
        title={t("title")}
        description={t("description")}
        subtitle={t("subtitle")}
        descriptionClassName="max-w-[680px]"
        titleClassName="max-w-[680px]"
      />

      <TrialPerks />
    </>
  );
}
