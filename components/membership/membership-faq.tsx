import { getFaqs } from "@/lib/faqs";
import { getTranslations } from "next-intl/server";
import FaqList from "@/components/reusable/faq-list";
import MembershipSection from "./membership-section";

export default async function MembershipFaq() {
  const [t, faqs] = await Promise.all([
    getTranslations(),
    getFaqs("membership"),
  ]);

  if (faqs.length === 0) return null;

  return (
    <MembershipSection title={t("Pages.Membership.faq.title")}>
      <FaqList items={faqs} variant="cards" />
    </MembershipSection>
  );
}
