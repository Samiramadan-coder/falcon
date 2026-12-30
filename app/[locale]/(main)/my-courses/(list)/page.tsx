import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Link, redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { getCheckout } from "@/lib/api/wallet";
import { getMyApplications, getMyEnrollments } from "@/lib/academy";
import { loadMyCoursesSearchParams, myCoursesSearch } from "@/lib/my-courses-search-params";
import {
  applicationHref,
  enrollmentHref,
  MY_COURSES_PATH,
} from "@/constants/academy";
import { buttonVariants } from "@/components/ui/button";
import Container from "@/components/reusable/container";
import {
  AccountEmpty,
  accountPageClassName,
} from "@/components/reusable/account-list";
import MyCoursesTabs from "@/components/my-courses/my-courses-tabs";
import ApplicationList from "@/components/my-courses/application-list";
import EnrollmentList from "@/components/my-courses/enrollment-list";
import MyCoursesHeading from "@/components/my-courses/my-courses-heading";
import PageNav from "@/components/reusable/page-nav";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.MyCourses");

  return { title: t("title") };
}

// Where a card checkout of the academy goes back to: what it paid for.
// Applying and enrolling don't know the new reference when they open the
// checkout, so the gateway comes back here first.
function paidForHref(paidFor: { type: string; reference: string }) {
  if (paidFor.type === "course_application") {
    return applicationHref(paidFor.reference);
  }
  if (paidFor.reference.startsWith("EFA-EN-")) {
    return enrollmentHref(paidFor.reference);
  }
  if (paidFor.reference.startsWith("EFA-AP-")) {
    return applicationHref(paidFor.reference);
  }
  return null;
}

// Signed-in only (PROTECTED_ROUTES); error.tsx shows if the fetch fails.
export default async function MyCoursesPage({
  searchParams,
}: PageProps<"/[locale]/my-courses">) {
  const { tab, page, checkout } = await loadMyCoursesSearchParams(searchParams);

  if (checkout) {
    const result = await getCheckout(checkout);
    const target = result.ok && result.data.paid_for
      ? paidForHref(result.data.paid_for)
      : null;
    if (target) {
      redirect({
        href: { pathname: target, query: { checkout } },
        locale: (await getLocale()) as Locale,
      });
    }
  }

  const t = await getTranslations("Pages.MyCourses");
  const applications =
    tab === "applications" ? await getMyApplications(page) : null;
  const enrollments =
    tab === "enrollments" ? await getMyEnrollments(page) : null;
  const { meta, data } = applications ?? enrollments!;

  return (
    <Container className={accountPageClassName}>
      <MyCoursesHeading />

      <div className="mt-8">
        <MyCoursesTabs>
          {!data.length ? (
            <AccountEmpty
              action={
                <Link
                  href="/academy"
                  className={cn(
                    buttonVariants(),
                    "h-11 rounded-xl px-5 font-semibold",
                  )}
                >
                  {t("browse")}
                </Link>
              }
            >
              {t(`empty.${tab}`)}
            </AccountEmpty>
          ) : applications ? (
            <ApplicationList applications={applications.data} />
          ) : (
            <EnrollmentList enrollments={enrollments!.data} />
          )}

          <PageNav
            label={t("pagination")}
            href={(page) => `${MY_COURSES_PATH}${myCoursesSearch({ tab, page })}`}
            page={meta.current_page}
            lastPage={meta.last_page}
          />
        </MyCoursesTabs>
      </div>
    </Container>
  );
}
