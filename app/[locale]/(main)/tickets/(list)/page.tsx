import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Link, redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getCheckout } from "@/lib/api/wallet";
import { ticketsHref } from "@/constants/events";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Container from "@/components/reusable/container";
import {
  AccountEmpty,
  accountPageClassName,
} from "@/components/reusable/account-list";
import {
  loadTicketsSearchParams,
  ticketsSearch,
} from "@/lib/tickets-search-params";
import {
  getMyEventRegistrations,
  getMyTickets,
} from "@/lib/event-registrations";
import TicketList from "@/components/tickets/ticket-list";
import TicketsTabs from "@/components/tickets/tickets-tabs";
import TicketsHeading from "@/components/tickets/tickets-heading";
import RegistrationList from "@/components/tickets/registration-list";
import PageNav from "@/components/reusable/page-nav";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.Tickets");

  return { title: t("title") };
}

// Signed-in only (PROTECTED_ROUTES); error.tsx shows if the fetch fails.
// ?checkout= is a card payment the gateway sent the customer back from: it
// goes on to the registration it paid for.
export default async function TicketsPage({
  searchParams,
}: PageProps<"/[locale]/tickets">) {
  const { tab, page, checkout } = await loadTicketsSearchParams(searchParams);

  if (checkout) {
    const result = await getCheckout(checkout);
    const paidFor = result.ok ? result.data.paid_for : null;
    if (paidFor?.type === "event_registration") {
      redirect({
        href: {
          pathname: ticketsHref(paidFor.reference),
          query: { checkout },
        },
        locale: (await getLocale()) as Locale,
      });
    }
  }

  const t = await getTranslations("Pages.Tickets");
  const registrations =
    tab === "registrations" ? await getMyEventRegistrations(page) : null;
  const tickets =
    tab === "registrations" ? null : await getMyTickets(tab, page);
  const { meta } = registrations ?? tickets!;
  const empty = !(registrations ?? tickets!).data.length;

  return (
    <Container className={accountPageClassName}>
      <TicketsHeading />

      <div className="mt-8">
        <TicketsTabs>
          {empty ? (
            <AccountEmpty
              action={
                tab !== "past" && (
                  <Link
                    href="/events"
                    className={cn(
                      buttonVariants(),
                      "h-11 rounded-xl px-5 font-semibold",
                    )}
                  >
                    {t("browse")}
                  </Link>
                )
              }
            >
              {t(`empty.${tab}`)}
            </AccountEmpty>
          ) : registrations ? (
            <RegistrationList registrations={registrations.data} />
          ) : (
            <TicketList tickets={tickets!.data} />
          )}

          <PageNav
            label={t("pagination")}
            href={(page) => `/tickets${ticketsSearch({ tab, page })}`}
            page={meta.current_page}
            lastPage={meta.last_page}
          />
        </TicketsTabs>
      </div>
    </Container>
  );
}
