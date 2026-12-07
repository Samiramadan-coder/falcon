import { Ticket } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { ticketsHref } from "@/constants/events";
import type { MyTicket } from "@/types/events";
import { AccountRow, Details } from "@/components/reusable/account-list";
import TicketStatusBadge from "./ticket-status-badge";
import { eventWhen } from "./event-when";

// The customer's pending and active tickets, one row each. A row opens its
// registration, where the QR code is.
export default async function TicketList({ tickets }: { tickets: MyTicket[] }) {
  const [t, locale] = await Promise.all([
    getTranslations("Pages.Tickets"),
    getLocale() as Promise<Locale>,
  ]);

  return (
    <ul className="flex flex-col gap-3">
      {await Promise.all(
        tickets.map(async (ticket) => {
          const { date, time } = await eventWhen(ticket.event);
          return (
            <AccountRow
              key={ticket.code}
              icon={<Ticket />}
              title={
                <Link
                  href={ticketsHref(ticket.registration.reference)}
                  className="hover:text-primary"
                >
                  {ticket.event.name[locale]}
                </Link>
              }
              details={
                <Details
                  parts={[
                    date,
                    time,
                    ticket.attendee_name,
                    <span key="code" dir="ltr">
                      {ticket.code}
                    </span>,
                  ]}
                />
              }
              note={
                <TicketStatusBadge
                  status={ticket.checked_in_at ? "checked_in" : ticket.status}
                />
              }
            >
              {ticket.qr && (
                <Link
                  href={ticketsHref(ticket.registration.reference)}
                  className="w-fit text-[13px] font-semibold text-primary underline-offset-4 hover:underline"
                >
                  {t("showQr")}
                </Link>
              )}
            </AccountRow>
          );
        }),
      )}
    </ul>
  );
}
