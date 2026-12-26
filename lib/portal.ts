import "server-only";

import { cache } from "react";
import { api } from "@/lib/api/client";
import { NotFoundError } from "@/lib/api/errors";
import { addDays } from "@/lib/booking-dates";
import { EVENT_TIME_ZONE } from "@/constants/events";
import type { CorporateOrdersResponse } from "@/types/corporate";
import type {
  ExtensionRequestsResponse,
  PortalInvoicesResponse,
  PortalOverview,
  PortalOverviewResponse,
  PortalTeamResponse,
  PortalVouchersResponse,
} from "@/types/portal";
import type { PortalVoucherFilter } from "@/lib/business-search-params";

const PER_PAGE = 20;
// What the API's expiring_30_days counts.
const EXPIRING_DAYS = 30;

// The company, its counts and newest orders. Null without a company
// (company_not_found): the first order creates it. Cached per request: the
// portal's header and its pages share it.
export const getPortalOverview = cache(
  async (): Promise<PortalOverview | null> => {
    try {
      const { data } = await api.get<PortalOverviewResponse>(
        "/v1/portal/overview",
      );
      return data.overview;
    } catch (error) {
      if (error instanceof NotFoundError) return null;
      throw error;
    }
  },
);

const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: EVENT_TIME_ZONE }).format(
    new Date(),
  );

// The portal's filters as GET /v1/portal/vouchers takes them; the table, the
// CSV and the printable cards share them.
export const portalVoucherQuery = ({
  status,
  q,
  product,
  order,
}: PortalVoucherFilter) => ({
  search: q?.trim() || undefined,
  product: product ?? undefined,
  order: order ?? undefined,
  ...(status === "expiring"
    ? { status: "ready", expiring_before: addDays(today(), EXPIRING_DAYS) }
    : { status: status ?? undefined }),
});

export const getPortalVouchers = (
  filter: PortalVoucherFilter,
  perPage = PER_PAGE,
) =>
  api.get<PortalVouchersResponse>("/v1/portal/vouchers", {
    query: {
      ...portalVoucherQuery(filter),
      page: Math.max(1, filter.page),
      per_page: perPage,
    },
  });

export const getPortalOrders = (page: number, perPage = 10) =>
  api.get<CorporateOrdersResponse>("/v1/portal/orders", {
    query: { page: Math.max(1, page), per_page: perPage },
  });

export const getPortalInvoices = (page: number) =>
  api.get<PortalInvoicesResponse>("/v1/portal/invoices", {
    query: { page: Math.max(1, page), per_page: PER_PAGE },
  });

export async function getPortalTeam() {
  const { data } = await api.get<PortalTeamResponse>("/v1/portal/team");
  return data.team;
}

// Newest first.
export async function getExtensionRequests() {
  const { data } = await api.get<ExtensionRequestsResponse>(
    "/v1/portal/extension-requests",
    { query: { per_page: 5 } },
  );
  return data;
}
