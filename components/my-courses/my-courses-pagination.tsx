import { ChevronLeft, ChevronRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { MY_COURSES_PATH } from "@/constants/academy";
import type { MyCoursesTab } from "@/lib/my-courses-search-params";

const linkClassName = cn(
  buttonVariants({ variant: "outline" }),
  "h-10 rounded-xl px-4 font-semibold",
);

// Previous / next under the list, keeping the tab. Hidden on a single page.
export default async function MyCoursesPagination({
  tab,
  page,
  lastPage,
}: {
  tab: MyCoursesTab;
  page: number;
  lastPage: number;
}) {
  if (lastPage <= 1) return null;

  const t = await getTranslations("Pages.Tickets.pagination");
  const href = (target: number) => ({
    pathname: MY_COURSES_PATH,
    query: {
      ...(tab === "applications" ? {} : { tab }),
      ...(target > 1 ? { page: String(target) } : {}),
    },
  });

  return (
    <nav
      aria-label={t("label")}
      className="mt-6 flex items-center justify-between gap-4"
    >
      {page > 1 ? (
        <Link href={href(page - 1)} className={linkClassName}>
          <ChevronLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
          {t("previous")}
        </Link>
      ) : (
        <span />
      )}

      <span className="text-sm text-foreground-2">
        {t("page", { page, total: lastPage })}
      </span>

      {page < lastPage ? (
        <Link href={href(page + 1)} className={linkClassName}>
          {t("next")}
          <ChevronRight aria-hidden="true" className="size-4 rtl:rotate-180" />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
