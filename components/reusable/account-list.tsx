import { Fragment } from "react";
import { cn } from "@/lib/utils";

// The rows of the account record pages (invoices, refunds, points history):
// a card per row with an optional icon, a title and a line of details on
// one side, and the amount on the other.
export function AccountRow({
  icon,
  title,
  details,
  amount,
  note,
  action,
  children,
  className,
}: {
  icon?: React.ReactNode;
  title: React.ReactNode;
  details?: React.ReactNode;
  amount?: React.ReactNode;
  note?: React.ReactNode;
  action?: React.ReactNode;
  // Extra lines under the row, full width.
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <li
      className={cn(
        "flex flex-col gap-3 rounded-2xl border border-border bg-card px-4 py-4 sm:px-5",
        className,
      )}
    >
      <div className="flex items-center gap-3.5">
        {icon && (
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border text-primary [&>svg]:size-4.5">
            {icon}
          </span>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="truncate text-[15px] font-semibold">{title}</span>
          {details && (
            <span className="text-[13px] text-foreground-2">{details}</span>
          )}
        </div>
        {(amount || note) && (
          <div className="flex shrink-0 flex-col items-end gap-1 text-end">
            {amount && (
              <span className="text-[15px] font-semibold" dir="ltr">
                {amount}
              </span>
            )}
            {note && <span className="text-[13px]">{note}</span>}
          </div>
        )}
        {action}
      </div>
      {children}
    </li>
  );
}

export function AccountEmpty({
  children,
  action,
}: {
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card px-6 py-14 text-center">
      <p className="max-w-110 text-pretty text-foreground-2">{children}</p>
      {action}
    </div>
  );
}

// The layout every account record page shares, after the reference design:
// a narrow column under the page heading.
export const accountPageClassName =
  "mt-21.25 container max-w-180 py-10 md:py-15 md:max-xl:px-8";

// The parts that are there, with " · " between them.
export function Details({ parts }: { parts: React.ReactNode[] }) {
  return parts
    .filter((part) => part !== null && part !== undefined && part !== "")
    .map((part, index) => (
      <Fragment key={index}>
        {index > 0 && " · "}
        {part}
      </Fragment>
    ));
}
