"use client";

import { Download, Printer } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { businessRoutes } from "@/constants/business";
import { useStoredQuote } from "@/lib/business-draft";
import { Button, buttonVariants } from "@/components/ui/button";
import CorporateTotals from "@/components/business/corporate-totals";
import type { CorporateQuote } from "@/types/corporate";

// The private token the quote PDF opens with is in the quote's pdf_url.
function pdfHref(quote: CorporateQuote) {
  try {
    const token = new URL(quote.pdf_url).searchParams.get("token");
    return token
      ? `/api/business/quotes/${encodeURIComponent(quote.number)}?token=${encodeURIComponent(token)}`
      : null;
  } catch {
    return null;
  }
}

// A quote as a document: print it, download the PDF, or turn it into an
// order. A signed-in customer's quote comes from the API; a guest's is the
// one this browser kept when they asked for it.
export default function QuoteView({
  number,
  serverQuote,
  terms,
}: {
  number: string;
  serverQuote: CorporateQuote | null;
  terms: string;
}) {
  const t = useTranslations("Pages.ForBusiness.quote");
  const format = useFormatter();
  const locale = useLocale();
  const stored = useStoredQuote(number);
  const quote = serverQuote ?? stored;

  // Session storage is only readable in the browser.
  if (quote === undefined) {
    return (
      <div
        aria-busy="true"
        className="h-96 animate-pulse rounded-[28px] border border-border bg-card"
      />
    );
  }

  if (!quote) {
    return (
      <div className="flex flex-col items-start gap-5 rounded-[28px] border border-border bg-card p-8">
        <h1 className="text-[28px] font-bold">{t("notFound.title")}</h1>
        <p className="max-w-[56ch] text-[15px] text-foreground-2">
          {t("notFound.description")}
        </p>
        <Link
          href="/business"
          className={cn(buttonVariants(), "h-12 rounded-full px-6 font-bold")}
        >
          {t("notFound.cta")}
        </Link>
      </div>
    );
  }

  const href = pdfHref(quote);
  const validUntil = format.dateTime(new Date(`${quote.valid_until}T00:00:00`), {
    dateStyle: "long",
  });
  const termsText = terms.trim();

  return (
    <div className="flex flex-col gap-6">
      {/* The actions are left off the printout. */}
      <div className="flex flex-wrap gap-3 print:hidden">
        <Button
          type="button"
          onClick={() => window.print()}
          className="h-12 cursor-pointer gap-2 rounded-full px-6 font-bold"
        >
          <Printer className="size-4" aria-hidden="true" />
          {t("print")}
        </Button>
        {href && (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-12 gap-2 rounded-full px-6 font-bold",
            )}
          >
            <Download className="size-4" aria-hidden="true" />
            {t("download")}
          </a>
        )}
        {!quote.expired && (
          <Link
            href={`${businessRoutes.checkout}?quote=${encodeURIComponent(quote.number)}`}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-12 rounded-full px-6 font-bold",
            )}
          >
            {t("convert")}
          </Link>
        )}
      </div>

      {quote.expired && (
        <p
          role="alert"
          className="rounded-[14px] border border-destructive/50 bg-destructive/10 px-4 py-3 text-[14px] print:hidden"
        >
          {t("expired", { date: validUntil })}
        </p>
      )}

      {/* The printed area: see the print rules in globals.css. */}
      <article
        data-print-area
        lang={locale}
        className="flex flex-col gap-8 rounded-[28px] border border-border bg-card p-6 md:p-10 print:rounded-none print:border-0 print:p-0"
      >
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <p className="text-[15px] font-semibold text-primary">
              {t("label")}
            </p>
            <h1
              dir="ltr"
              className="font-big-shoulders text-[40px] font-extrabold leading-none"
            >
              {quote.number}
            </h1>
          </div>
          <p className="text-[15px] text-foreground-2">
            {t("validUntil", { date: validUntil })}
          </p>
        </header>

        <dl className="grid grid-cols-1 gap-4 text-[15px] sm:grid-cols-2">
          <div>
            <dt className="text-foreground-2">{t("company")}</dt>
            <dd className="font-bold">{quote.company_name}</dd>
          </div>
          <div>
            <dt className="text-foreground-2">{t("contact")}</dt>
            <dd className="font-bold">
              {quote.contact_name}
              <span dir="ltr" className="block font-normal text-foreground-2">
                {quote.contact_email}
              </span>
            </dd>
          </div>
        </dl>

        <CorporateTotals price={quote.price} />

        {termsText && (
          <section className="flex flex-col gap-2 border-t border-border pt-5">
            <h2 className="text-[15px] font-bold">{t("terms")}</h2>
            <p className="whitespace-pre-line text-[13px] leading-relaxed text-foreground-2">
              {termsText}
            </p>
          </section>
        )}
      </article>
    </div>
  );
}
