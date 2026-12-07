import "server-only";

import { cache } from "react";
import { notFound } from "next/navigation";
import { api } from "@/lib/api/client";
import { NotFoundError } from "@/lib/api/errors";
import type {
  MyTicketsResponse,
  RegistrationResponse,
  RegistrationsResponse,
} from "@/types/events";

export const TICKETS_PER_PAGE = 20;

// One page of the signed-in customer's pending and active tickets
// (GET /me/tickets): upcoming soonest first, past latest first.
export async function getMyTickets(
  when: "upcoming" | "past",
  page = 1,
): Promise<Pick<MyTicketsResponse, "data" | "meta">> {
  const { data, meta } = await api.get<MyTicketsResponse>("/v1/me/tickets", {
    query: { when, page: Math.max(1, page), per_page: TICKETS_PER_PAGE },
  });
  return { data, meta };
}

// One page of their registrations, newest first, cancelled ones included
// (GET /me/event-registrations).
export async function getMyEventRegistrations(
  page = 1,
): Promise<Pick<RegistrationsResponse, "data" | "meta">> {
  const { data, meta } = await api.get<RegistrationsResponse>(
    "/v1/me/event-registrations",
    { query: { page: Math.max(1, page), per_page: TICKETS_PER_PAGE } },
  );
  return { data, meta };
}

// One of their registrations by reference, e.g. "EFA-EV-00001". Someone
// else's or an unknown reference 404s. Cached per request, so the layout,
// generateMetadata and the page share a single call.
export const getMyEventRegistration = cache(async (reference: string) => {
  try {
    const { data } = await api.get<RegistrationResponse>(
      `/v1/me/event-registrations/${encodeURIComponent(reference)}`,
    );
    return data.registration;
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }
});
