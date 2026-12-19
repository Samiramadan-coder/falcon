import type { Metadata } from "next";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { getMyCertificates } from "@/lib/learning";
import { CERTIFICATES_PATH, MY_COURSES_PATH } from "@/constants/academy";
import { buttonVariants } from "@/components/ui/button";
import Container from "@/components/reusable/container";
import {
  AccountEmpty,
  accountPageClassName,
} from "@/components/reusable/account-list";
import CertificatesHeading from "@/components/certificates/certificates-heading";
import CertificateList from "@/components/certificates/certificate-list";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.Certificates");

  return { title: t("metaTitle") };
}

const linkClassName = cn(
  buttonVariants({ variant: "outline" }),
  "h-10 rounded-xl px-4 font-semibold",
);

// Signed-in only (/more is in PROTECTED_ROUTES); error.tsx shows if the
// fetch fails.
export default async function CertificatesPage({
  searchParams,
}: PageProps<"/[locale]/more/certificates">) {
  const raw = (await searchParams).page;
  const page = Math.max(1, Number(Array.isArray(raw) ? raw[0] : raw) || 1);
  const [t, pagination, { data, meta }] = await Promise.all([
    getTranslations("Pages.Certificates"),
    getTranslations("Pages.Tickets.pagination"),
    getMyCertificates(page),
  ]);
  const href = (target: number) => ({
    pathname: CERTIFICATES_PATH,
    query: target > 1 ? { page: String(target) } : {},
  });

  return (
    <Container className={accountPageClassName}>
      <CertificatesHeading />

      <div className="mt-8">
        {data.length === 0 ? (
          <AccountEmpty
            action={
              <Link
                href={MY_COURSES_PATH}
                className={cn(buttonVariants(), "h-10 rounded-xl px-5")}
              >
                {t("myCourses")}
              </Link>
            }
          >
            {t("empty")}
          </AccountEmpty>
        ) : (
          <CertificateList certificates={data} />
        )}

        {meta.last_page > 1 && (
          <nav
            aria-label={pagination("label")}
            className="mt-6 flex items-center justify-between gap-4"
          >
            {page > 1 ? (
              <Link href={href(page - 1)} className={linkClassName}>
                <ChevronLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
                {pagination("previous")}
              </Link>
            ) : (
              <span />
            )}
            <span className="text-sm text-foreground-2">
              {pagination("page", { page, total: meta.last_page })}
            </span>
            {page < meta.last_page ? (
              <Link href={href(page + 1)} className={linkClassName}>
                {pagination("next")}
                <ChevronRight aria-hidden="true" className="size-4 rtl:rotate-180" />
              </Link>
            ) : (
              <span />
            )}
          </nav>
        )}
      </div>
    </Container>
  );
}
