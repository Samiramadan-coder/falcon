import { CalendarCheck } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { formatMoney } from "@/lib/money";
import { ticketsHref } from "@/constants/events";
import type { EventRegistration } from "@/types/events";
import { AccountRow, Details } from "@/components/reusable/account-list";
import TicketStatusBadge from "./ticket-status-badge";
import { eventWhen } from "./event-when";

// Every registration, newest first, cancelled ones too. A row opens it.
export default async function RegistrationList({
  registrations,
}: {
  registrations: EventRegistration[];
}) {
  const [t, locale] = await Promise.all([
    getTranslations("Pages.Tickets"),
    getLocale() as Promise<Locale>,
  ]);

  return (
    <ul className="flex flex-col gap-3">
      {await Promise.all(
        registrations.map(async (registration) => {
          const { date } = await eventWhen(registration.event);
          const { total } = registration.price;
          return (
            <AccountRow
              key={registration.reference}
              icon={<CalendarCheck />}
              title={
                <Link
                  href={ticketsHref(registration.reference)}
                  className="hover:text-primary"
                >
                  {registration.event.name[locale]}
                </Link>
              }
              details={
                <Details
                  parts={[
                    <span key="reference" dir="ltr">
                      {registration.reference}
                    </span>,
                    date,
                    t("ticketCount", { count: registration.quantity }),
                  ]}
                />
              }
              amount={
                total.amount > 0
                  ? formatMoney(total.amount, total.currency, locale)
                  : t("details.methods.free")
              }
              note={<TicketStatusBadge status={registration.status} />}
            />
          );
        }),
      )}
    </ul>
  );
}
