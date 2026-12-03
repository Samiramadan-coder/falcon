import "server-only";

import { cache } from "react";
import { api } from "@/lib/api/client";
import type {
  Invoice,
  InvoicesResponse,
  Points,
  PointsEntriesResponse,
  PointsEntry,
  PointsResponse,
  Refund,
  RefundsResponse,
} from "@/types/account";

// One page is plenty for a member's own records; raise it (or page through
// meta) if anyone ever gets close.
const PER_PAGE = 100;

// The member's tax invoices, newest first (GET /v1/me/invoices).
export async function getMyInvoices(): Promise<Invoice[]> {
  const { data } = await api.get<InvoicesResponse>("/v1/me/invoices", {
    query: { per_page: PER_PAGE },
  });
  return data;
}

// The member's refunds, newest first (GET /v1/me/refunds).
export async function getMyRefunds(): Promise<Refund[]> {
  const { data } = await api.get<RefundsResponse>("/v1/me/refunds", {
    query: { per_page: PER_PAGE },
  });
  return data;
}

// The points balance, tier and rules (GET /v1/me/points). Cached per
// request: /more and /wallet may both ask.
export const getMyPoints = cache(async (): Promise<Points> => {
  const { data } = await api.get<PointsResponse>("/v1/me/points");
  return data.points;
});

// Every movement of the points balance, newest first
// (GET /v1/me/points/entries).
export async function getMyPointsEntries(): Promise<PointsEntry[]> {
  const { data } = await api.get<PointsEntriesResponse>(
    "/v1/me/points/entries",
    { query: { per_page: PER_PAGE } },
  );
  return data;
}
