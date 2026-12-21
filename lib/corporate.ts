import "server-only";

import { cache } from "react";
import { api } from "@/lib/api/client";
import { getAuthToken } from "@/lib/api/auth-token";
import { ApiError, NotFoundError } from "@/lib/api/errors";
import type {
  CorporateCatalog,
  CorporateCatalogResponse,
  CorporateCompany,
  CorporateCompanyResponse,
  CorporateOrder,
  CorporateOrderResponse,
  CorporateOrdersResponse,
  CorporateQuote,
  CorporateQuotesResponse,
  CorporateVouchersResponse,
} from "@/types/corporate";

// Same window as the business settings: dashboard edits show within a minute.
const REVALIDATE_SECONDS = 30;

// Products, priced packages, fees, payment methods and terms from the corporate
// settings. Public and sent in every language, so the request skips the auth
// cookie and pins the locale: one shared Data Cache entry for everyone.
export const getCorporateCatalog = cache(
  async (): Promise<CorporateCatalog> => {
    const { data } = await api.get<CorporateCatalogResponse>(
      "/v1/corporate/catalog",
      {
        auth: false,
        locale: "en",
        next: { revalidate: REVALIDATE_SECONDS },
      },
    );
    return data;
  },
);

// The signed-in customer's company, or null if they have not placed an order
// yet (the first order creates it).
export const getMyCompany = cache(
  async (): Promise<CorporateCompany | null> => {
    try {
      const { data } = await api.get<CorporateCompanyResponse>(
        "/v1/corporate/company",
      );
      return data.company;
    } catch (error) {
      if (error instanceof NotFoundError) return null;
      throw error;
    }
  },
);

// The visitor's company for the public business pages: a guest, an expired
// session or a failed request just means none. It never sends anyone to sign
// in.
export const getVisitorCompany = cache(
  async (): Promise<CorporateCompany | null> => {
    if (!(await getAuthToken())) return null;

    try {
      const { data } = await api.get<CorporateCompanyResponse>(
        "/v1/corporate/company",
        { skipAuthRedirect: true },
      );
      return data.company;
    } catch (error) {
      if (error instanceof ApiError) return null;
      throw error;
    }
  },
);

// Where the browser gets the company's logo, or null when none is on file.
export const companyLogoSrc = (company: CorporateCompany | null) =>
  company?.logo_url ? "/api/business/company/logo" : null;

// Only owners can change the company or its logo.
export const isCompanyOwner = (
  company: CorporateCompany | null,
  user: { id: number } | null,
) =>
  !!user &&
  !!company?.members?.some(
    (member) => member.user_id === user.id && member.role === "owner",
  );

// 404 (someone else's company's order) becomes null for the page to show
// not-found.
export const getCorporateOrder = cache(
  async (number: string): Promise<CorporateOrder | null> => {
    try {
      const { data } = await api.get<CorporateOrderResponse>(
        `/v1/corporate/orders/${encodeURIComponent(number)}`,
      );
      return data.order;
    } catch (error) {
      if (error instanceof NotFoundError) return null;
      throw error;
    }
  },
);

const ORDERS_PER_PAGE = 10;
const VOUCHERS_PER_PAGE = 20;
const QUOTES_PER_PAGE = 10;

// The orders of the customer's company, newest first. Null without a company
// (company_not_found): the first order creates it.
export async function getMyCorporateOrders(
  page: number,
): Promise<CorporateOrdersResponse | null> {
  try {
    return await api.get<CorporateOrdersResponse>("/v1/corporate/orders", {
      query: { page: Math.max(1, page), per_page: ORDERS_PER_PAGE },
    });
  } catch (error) {
    if (error instanceof NotFoundError) return null;
    throw error;
  }
}

// The codes of an issued order, a page at a time; the CSV has them all. Null if
// they fail to load, so the rest of the order page still shows.
export async function getCorporateVouchers(
  number: string,
  {
    page,
    status,
    q,
  }: { page: number; status: string | null; q: string | null },
): Promise<CorporateVouchersResponse | null> {
  try {
    return await api.get<CorporateVouchersResponse>(
      `/v1/corporate/orders/${encodeURIComponent(number)}/vouchers`,
      {
        query: {
          page: Math.max(1, page),
          per_page: VOUCHERS_PER_PAGE,
          status: status ?? undefined,
          search: q?.trim() || undefined,
        },
      },
    );
  } catch (error) {
    if (error instanceof ApiError) return null;
    throw error;
  }
}

// The quotes the customer asked for while signed in, newest first. A guest is
// sent to sign in.
export const getMyQuotes = (page: number): Promise<CorporateQuotesResponse> =>
  api.get<CorporateQuotesResponse>("/v1/corporate/quotes", {
    query: { page: Math.max(1, page), per_page: QUOTES_PER_PAGE },
  });

// Whether the visitor has any, for the public business page: like
// getVisitorCompany, it never sends anyone to sign in.
export const hasQuotes = cache(async (): Promise<boolean> => {
  if (!(await getAuthToken())) return false;

  try {
    const { meta } = await api.get<CorporateQuotesResponse>(
      "/v1/corporate/quotes",
      { query: { per_page: 1 }, skipAuthRedirect: true },
    );
    return meta.total > 0;
  } catch (error) {
    if (error instanceof ApiError) return false;
    throw error;
  }
});

// A quote the signed-in customer requested. A quote asked for as a guest is
// not in this list: the browser keeps that one (see lib/business-draft.ts).
export const findMyQuote = cache(
  async (number: string): Promise<CorporateQuote | null> => {
    const { data } = await api.get<CorporateQuotesResponse>(
      "/v1/corporate/quotes",
      { query: { per_page: 100 } },
    );
    return data.find((quote) => quote.number === number) ?? null;
  },
);
