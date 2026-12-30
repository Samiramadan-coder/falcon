import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { loadPageSearchParams } from "@/lib/page-search-params";
import { getMyCertificates } from "@/lib/learning";
import { CERTIFICATES_PATH, MY_COURSES_PATH } from "@/constants/academy";
import { buttonVariants } from "@/components/ui/button";
import PageNav from "@/components/reusable/page-nav";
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

// Signed-in only (/more is in PROTECTED_ROUTES); error.tsx shows if the
// fetch fails.
export default async function CertificatesPage({
  searchParams,
}: PageProps<"/[locale]/more/certificates">) {
  const { page } = await loadPageSearchParams(searchParams);
  const [t, { data, meta }] = await Promise.all([
    getTranslations("Pages.Certificates"),
    getMyCertificates(page),
  ]);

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

        <PageNav
          label={t("pagination")}
          page={meta.current_page}
          lastPage={meta.last_page}
          href={(target) => `${CERTIFICATES_PATH}?page=${target}`}
        />
      </div>
    </Container>
  );
}
