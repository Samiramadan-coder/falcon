import type { Metadata } from "next";
import { BadgeCheck, SearchX, ShieldAlert, Timer } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/time";
import { verifyCertificate } from "@/lib/learning";
import Container from "@/components/reusable/container";
import { accountPageClassName } from "@/components/reusable/account-list";
import { DetailRows } from "@/components/reusable/detail/detail-card";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.Certificates.verify");

  // A certificate's check page is for whoever holds the code, not for search.
  return { title: t("metaTitle"), robots: { index: false, follow: false } };
}

// Public: no sign-in. What a certificate's QR code opens. Shows only what
// the API gives (number, status, holder, course, date); an unknown code and
// the rate limit read as such, and other failures show error.tsx.
export default async function VerifyCertificatePage({
  params,
}: PageProps<"/[locale]/certificates/verify/[code]">) {
  const { code } = await params;
  const [t, format, locale, result] = await Promise.all([
    getTranslations("Pages.Certificates.verify"),
    getFormatter(),
    getLocale() as Promise<Locale>,
    verifyCertificate(decodeURIComponent(code)),
  ]);

  const Icon =
    result.status === "found"
      ? result.certificate.status === "valid"
        ? BadgeCheck
        : ShieldAlert
      : result.status === "rate_limited"
        ? Timer
        : SearchX;
  const tone =
    result.status === "found" && result.certificate.status === "valid"
      ? "border-emerald-400/30 bg-emerald-400/8 text-emerald-400"
      : "border-destructive/30 bg-destructive/8 text-destructive";

  return (
    <Container className={accountPageClassName}>
      <div className="flex flex-col gap-6">
        <h1 className="font-big-shoulders text-[clamp(32px,6vw,44px)] font-extrabold leading-tight">
          {t("title")}
        </h1>

        <div
          role="status"
          className={cn(
            "flex flex-col items-center gap-3 rounded-2xl border px-6 py-10 text-center",
            tone,
          )}
        >
          <Icon className="size-12" aria-hidden="true" />
          <p className="text-xl font-semibold">
            {result.status === "found"
              ? t(`statuses.${result.certificate.status}` as never)
              : result.status === "rate_limited"
                ? t("rateLimitedTitle")
                : t("notFoundTitle")}
          </p>
          {result.status !== "found" && (
            <p className="max-w-110 text-pretty text-[14px] text-foreground-2">
              {result.status === "rate_limited"
                ? t("rateLimitedBody")
                : t("notFoundBody")}
            </p>
          )}
        </div>

        {result.status === "found" && (
          <div className="rounded-2xl border border-border bg-card p-6">
            <DetailRows
              rows={[
                [
                  t("number"),
                  <span key="number" dir="ltr">
                    {result.certificate.number}
                  </span>,
                ],
                [t("holder"), result.certificate.holder_name],
                [t("course"), result.certificate.course[locale]],
                [
                  t("issuedOn"),
                  formatDate(format, result.certificate.issued_on, {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  }),
                ],
              ]}
            />
          </div>
        )}
      </div>
    </Container>
  );
}
