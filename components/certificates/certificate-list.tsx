import { Download, ExternalLink, Medal } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { certificateVerifyHref } from "@/constants/academy";
import type { Certificate } from "@/types/learning";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { AccountRow, Details } from "@/components/reusable/account-list";
import CopyVerifyLink from "./copy-link";

// The customer's certificates, newest first: the PDF, and the public page
// that confirms it is genuine (what the QR on the certificate opens).
export default async function CertificateList({
  certificates,
}: {
  certificates: Certificate[];
}) {
  const [t, format, locale] = await Promise.all([
    getTranslations("Pages.Certificates"),
    getFormatter(),
    getLocale() as Promise<Locale>,
  ]);
  const date = (ymd: string) =>
    format.dateTime(new Date(`${ymd}T00:00:00`), {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <ul className="flex flex-col gap-3">
      {certificates.map((certificate) => {
        const valid = certificate.status === "valid";
        return (
          <AccountRow
            key={certificate.number}
            icon={<Medal />}
            title={certificate.course.name[locale]}
            details={
              <Details
                parts={[
                  <span key="number" dir="ltr">
                    {certificate.number}
                  </span>,
                  t("issuedOn", { date: date(certificate.issued_on) }),
                  t("hours", { count: certificate.practical_hours }),
                ]}
              />
            }
            note={
              <Badge
                className={cn(
                  "h-6 px-2.5 text-[12px]",
                  valid
                    ? "bg-emerald-500/12 text-emerald-400"
                    : "bg-destructive/12 text-destructive",
                )}
              >
                {t(`statuses.${certificate.status}` as never)}
              </Badge>
            }
          >
            <div className="flex flex-wrap items-center gap-3">
              {valid && (
                <a
                  href={`/api/certificates/${encodeURIComponent(certificate.number)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants(),
                    "h-10 gap-2 rounded-xl px-4 text-[14px] font-semibold",
                  )}
                >
                  <Download className="size-4" aria-hidden="true" />
                  {t("download")}
                </a>
              )}
              <CopyVerifyLink code={certificate.verification_code} />
              <Link
                href={certificateVerifyHref(certificate.verification_code)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
              >
                <ExternalLink className="size-4" aria-hidden="true" />
                {t("verifyPage")}
              </Link>
            </div>
            {!valid && certificate.revoked_at && (
              <p className="text-[13px] text-destructive">
                {t("revokedOn", { date: date(certificate.revoked_at.slice(0, 10)) })}
              </p>
            )}
          </AccountRow>
        );
      })}
    </ul>
  );
}
