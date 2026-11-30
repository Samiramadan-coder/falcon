import { getTranslations } from "next-intl/server";
import { getFaqs } from "@/lib/faqs";
import FaqSection from "@/components/reusable/faq-section";

export default async function TrialFlightsFaq() {
  const [t, faqs] = await Promise.all([
    getTranslations(),
    getFaqs("trial_flights"),
  ]);

  return <FaqSection title={t("Pages.TrialFlights.faq.title")} items={faqs} />;
}
