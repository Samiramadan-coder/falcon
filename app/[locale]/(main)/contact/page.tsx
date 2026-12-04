import type { Metadata } from "next";
import { fadeUp } from "@/lib/motion";
import { dashboardMetadata } from "@/lib/seo";
import * as motion from "motion/react-client";
import { getFeatures } from "@/lib/site-config";
import { getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import ContactMap from "@/components/contact/contact-map";
import ContactFaq from "@/components/contact/contact-faq";
import ContactForm from "@/components/contact/contact-form";
import ContactFollow from "@/components/contact/contact-follow";
import ContactDetails from "@/components/contact/contact-details";
import DashboardPageHeading from "@/components/main/dashboard-page-heading";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return dashboardMetadata("contact", {
    title: t("Header.contact"),
    description: t("Pages.Contact.description"),
  });
}

export default async function ContactPage() {
  const [t, { isFeatureOn }] = await Promise.all([
    getTranslations(),
    getFeatures(),
  ]);
  // With the form switched off, the details stand alone.
  const showForm = isFeatureOn("contactForm");

  return (
    <Container className="max-w-332 mt-21.25 flex flex-col gap-20 py-10 md:gap-30 md:py-15">
      <DashboardPageHeading
        pageKey="contact"
        title={t("Header.contact")}
        description={t("Pages.Contact.description")}
        subtitle={t("Pages.Contact.subtitle")}
        titleClassName="text-[56px] leading-[0.9] md:text-[104px] rtl:leading-[1.15] rtl:md:text-[84px]"
        descriptionClassName="text-[19px]"
        animated
      />

      <section
        className={
          showForm
            ? "grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]"
            : "max-w-xl"
        }
      >
        {showForm && (
          <motion.div {...fadeUp()}>
            <ContactForm />
          </motion.div>
        )}
        <motion.div {...fadeUp(0.15)}>
          <ContactDetails />
        </motion.div>
      </section>

      <ContactMap />
      <ContactFaq />
      <ContactFollow />
    </Container>
  );
}
