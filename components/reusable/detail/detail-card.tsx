import type { ReactNode } from "react";
import { ArrowLeft, Download } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// The cards of a booking's, a ticket's or a course's page.
export function DetailCard({
  title,
  children,
  className,
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card
      className={cn(
        "gap-5 rounded-2xl py-6 text-[15px] ring-border [--card-spacing:--spacing(6)]",
        className,
      )}
    >
      <CardHeader>
        <CardTitle className="font-big-shoulders text-xl font-extrabold">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

// Label on the start, value on the end. Rows with no value are left out.
export function DetailRows({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="flex flex-col gap-3">
      {rows
        .filter(([, value]) => value != null && value !== false && value !== "")
        .map(([label, value]) => (
          <DetailRow key={label} label={label} value={value} />
        ))}
    </dl>
  );
}

// One row of a <dl>, for lists that mix it with other content. `strong` is
// for the total.
export function DetailRow({
  label,
  value,
  strong = false,
  className,
}: {
  label: string;
  value: ReactNode;
  strong?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex justify-between gap-4",
        strong && "text-lg font-bold",
        className,
      )}
    >
      <dt className={cn(!strong && "text-foreground-2")}>{label}</dt>
      <dd className={cn("text-end font-semibold", strong && "text-primary")}>
        {value}
      </dd>
    </div>
  );
}

// A tax invoice number that downloads the PDF.
export function InvoiceLink({
  number,
  newTab = false,
}: {
  number: string;
  newTab?: boolean;
}) {
  return (
    <a
      href={`/api/invoices/${encodeURIComponent(number)}`}
      {...(newTab && { target: "_blank", rel: "noopener" })}
      className="inline-flex items-center gap-1.5 text-primary underline-offset-4 hover:underline"
    >
      <Download className="size-4" aria-hidden="true" />
      <span dir="ltr">{number}</span>
    </a>
  );
}

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="flex w-fit items-center gap-2 text-sm font-semibold text-foreground-2 hover:text-foreground"
    >
      <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
      {label}
    </Link>
  );
}

// A text link to a related page.
export function TextLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="w-fit text-sm font-semibold text-primary underline-offset-4 hover:underline"
    >
      {children}
    </Link>
  );
}

// The button that opens the next step: a lesson, a test, booking…
export function ActionLink({
  href,
  variant,
  children,
}: {
  href: string;
  variant?: "default" | "outline";
  children: ReactNode;
}) {
  return (
    <Button
      asChild
      variant={variant}
      className="h-11 w-fit rounded-xl px-6 text-[15px] font-semibold"
    >
      <Link href={href}>{children}</Link>
    </Button>
  );
}

// The highlighted box for what the customer should do next.
export function ActionPanel({
  tone = "primary",
  children,
}: {
  tone?: "primary" | "success" | "danger" | "info";
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-2xl border p-5",
        tone === "primary" && "border-primary/30 bg-primary/8",
        tone === "success" && "border-emerald-400/30 bg-emerald-400/8",
        tone === "danger" && "border-destructive/30 bg-destructive/8",
        tone === "info" && "border-sky-400/30 bg-sky-400/8",
      )}
    >
      {children}
    </div>
  );
}
