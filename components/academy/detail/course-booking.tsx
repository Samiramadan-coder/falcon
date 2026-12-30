import { ArrowLeft } from "lucide-react";
import { formatAmount } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import type { Money } from "@/types/fleet";

const buttonClassName =
  "rounded-2xl bg-primary text-center text-[14px] font-semibold text-primary-foreground transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

// The API sends fils.
const amount = (price: Money) => formatAmount(price.amount / 100);

// The booking button: a site page through the locale-aware Link, or a plain
// <a> for a call or WhatsApp (while the contact form is off).
function BookingLink({
  href,
  className,
  children,
}: {
  href: string;
  className: string;
  children: React.ReactNode;
}) {
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a
      href={href}
      className={className}
      {...(href.startsWith("http") && {
        target: "_blank",
        rel: "noopener noreferrer",
      })}
    >
      {children}
    </a>
  );
}

type Booking = {
  price: Money;
  // e.g. "AED".
  currency: string;
  href: string;
  label: string;
};

// The sticky price card beside the content from 900px up.
export function CourseBookingCard({
  price,
  currency,
  href,
  label,
  note,
  back,
}: Booking & { note: string; back: { href: string; label: string } }) {
  return (
    <aside className="hidden rounded-2xl border border-border bg-card p-6.5 min-[900px]:sticky min-[900px]:top-25 min-[900px]:block">
      <p className="mb-1 flex items-baseline gap-2">
        <span className="text-[30px] font-bold text-primary">
          {amount(price)}
        </span>
        <span className="text-[14px] text-muted-foreground">{currency}</span>
      </p>
      <p className="mb-5.5 mt-2.5 text-[14px] font-light leading-relaxed text-foreground-2">
        {note}
      </p>
      <BookingLink
        href={href}
        className={`${buttonClassName} block w-full py-3.75`}
      >
        {label}
      </BookingLink>
      <Link
        href={back.href}
        className="mt-3.5 flex items-center justify-center gap-2 text-[14px] text-foreground-2 transition-colors hover:text-foreground"
      >
        <ArrowLeft
          className="size-4 rtl:-scale-x-100"
          strokeWidth={2}
          aria-hidden="true"
        />
        {back.label}
      </Link>
    </aside>
  );
}

// Stands in for the booking card below 900px, pinned to the bottom.
export function CourseBookingBar({ price, currency, href, label }: Booking) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-border bg-card/95 px-5 py-3.5 md:px-14 backdrop-blur-md min-[900px]:hidden">
      <p className="text-[18px] font-bold text-primary">
        {amount(price)}{" "}
        <span className="text-[14px] font-normal text-muted-foreground">{currency}</span>
      </p>
      <BookingLink href={href} className={`${buttonClassName} px-6.5 py-3.25`}>
        {label}
      </BookingLink>
    </div>
  );
}
