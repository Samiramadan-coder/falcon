import {
  CourseBookingBar,
  CourseBookingCard,
} from "@/components/academy/detail/course-booking";

import type { Metadata } from "next";
import { itemMetadata } from "@/lib/seo";
import { fadeUp } from "@/lib/motion";
import { getCourse, getVisitorCourseStep } from "@/lib/academy";
import type { Locale } from "@/i18n/routing";
import * as motion from "motion/react-client";
import { getContact } from "@/lib/contact";
import { getLocale, getTranslations } from "next-intl/server";
import { getFeatures } from "@/lib/site-config";
import { courseEnrollHref } from "@/constants/academy";
import CourseHero from "@/components/academy/detail/course-hero";
import CoursePart from "@/components/academy/detail/course-part";
import CourseHeading from "@/components/academy/detail/course-heading";
import CourseOverview from "@/components/academy/detail/course-overview";
import RelatedCourses from "@/components/academy/detail/related-courses";
import CourseChecklist from "@/components/academy/detail/course-checklist";

const benefits = ["certificate", "logbook", "community"] as const;

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/academy/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const locale = (await getLocale()) as Locale;
  const course = await getCourse(slug);

  return itemMetadata(course, locale);
}

export default async function CoursePage({
  params,
}: PageProps<"/[locale]/academy/[slug]">) {
  const { slug } = await params;
  const locale = (await getLocale()) as Locale;
  const [t, course, { isFeatureOn, isHrefOn }, contact] = await Promise.all([
    getTranslations("Pages.Academy"),
    getCourse(slug),
    getFeatures(),
    getContact(locale),
  ]);

  const step = await getVisitorCourseStep(course.id);

  const pathway = course.kind === "membership_pathway";
  const cover = course.images.toSorted(
    (a, b) => a.sort_order - b.sort_order,
  )[0];
  // Someone who already applied or enrolled goes on from there. Anyone else
  // applies online (signing in first) while online booking is on; otherwise
  // through us: the contact page, or WhatsApp (else a call) while the
  // contact form is off.
  const enrollHref = courseEnrollHref(course.slug);
  const action = step
    ? { href: step.href, label: t(`detail.mine.${step.label}`) }
    : isHrefOn(enrollHref)
      ? { href: enrollHref, label: t("detail.apply") }
      : {
          href: isFeatureOn("contactForm")
            ? "/contact"
            : (contact.links.whatsapp ?? contact.links.phone),
          label: t("detail.contactToApply"),
        };
  const booking = {
    price: course.price,
    currency: t("currency"),
    ...action,
  };
  const modules = (type: "theory" | "practical") =>
    course.modules
      .filter((module) => module.type === type)
      .map((module) => module.title[locale]);
  const note = [
    t("detail.note", {
      weeks: course.duration_weeks,
      hours: course.total_hours,
    }),
    course.installments_allowed &&
      course.max_installments > 1 &&
      t("detail.noteInstallments", { count: course.max_installments }),
  ]
    .filter(Boolean)
    .join(" ");
  // The API only says whether a medical is required; pathway courses are for
  // licensed pilots, the rest for beginners.
  const requirements = [
    t("detail.requirement.age"),
    pathway
      ? t("detail.requirement.licence")
      : t("detail.requirement.beginner"),
    ...(course.medical_required ? [t("detail.requirement.medical")] : []),
    t("detail.requirement.id"),
  ];

  return (
    <div className="mt-21.25 pb-28 min-[900px]:pb-8">
      <CourseHero
        title={course.name[locale]}
        category={
          pathway
            ? t("categories.membership_pathway")
            : t(`categories.${course.aircraft_category}`)
        }
        image={cover?.url}
      />

      <div className="mx-auto w-full max-w-340 px-5 pt-10 sm:px-8 md:max-xl:px-14">
        <div className="grid grid-cols-1 gap-8 min-[900px]:grid-cols-[1fr_320px] min-[900px]:items-start">
          <div className="flex min-w-0 flex-col gap-11">
            <CourseOverview course={course} />
            <CoursePart
              part={t("detail.part", { number: 1 })}
              title={t("theory")}
              intro={t("detail.theoryIntro")}
              modules={modules("theory")}
              tags={[
                t("detail.hoursValue", { count: course.theory_hours }),
                t("detail.theoryFormat"),
              ]}
            />
            <CoursePart
              part={t("detail.part", { number: 2 })}
              title={t("practical")}
              intro={t("detail.practicalIntro")}
              modules={modules("practical")}
              note={t("detail.checkride")}
              tags={[
                t("detail.hoursValue", { count: course.practical_hours }),
                t("detail.practicalFormat", { count: course.practical_hours }),
              ]}
            />
            <motion.section {...fadeUp()}>
              <CourseHeading>{t("detail.requirements")}</CourseHeading>
              <CourseChecklist items={requirements} className="mt-4.5" />
            </motion.section>
            <motion.section {...fadeUp()}>
              <CourseHeading>{t("detail.benefits")}</CourseHeading>
              <CourseChecklist
                icon="star"
                items={benefits.map((benefit) =>
                  t(`detail.benefit.${benefit}`),
                )}
                className="mt-4.5"
              />
            </motion.section>
          </div>

          <CourseBookingCard
            {...booking}
            note={note}
            back={{ href: "/academy", label: t("detail.backToAcademy") }}
          />
        </div>

        <RelatedCourses course={course} />
      </div>

      <CourseBookingBar {...booking} />
    </div>
  );
}
