import "server-only";

import { cache } from "react";
import { api } from "@/lib/api/client";
import { getAuthToken } from "@/lib/api/auth-token";
import { ApiError, NotFoundError } from "@/lib/api/errors";
import type {
  CorporateCatalog,
  CorporateCatalogPackage,
  CorporateCatalogResponse,
  CorporateCompany,
  CorporateCompanyResponse,
  CorporateOrder,
  CorporateOrderResponse,
  CorporateOrdersResponse,
  CorporatePrice,
  CorporatePriceResponse,
  CorporateQuote,
  CorporateQuotesResponse,
  CorporateVouchersResponse,
} from "@/types/corporate";

export const CORPORATE_CATALOG_TAG = "corporate-catalog";

// Same window as the business settings: dashboard edits show within a minute.
const REVALIDATE_SECONDS = 30;

// Products, packages, fees, payment methods and terms from the corporate
// settings. Public and sent in every language, so the request skips the auth
// cookie and pins the locale: one shared Data Cache entry for everyone.
export const getCorporateCatalog = cache(
  async (): Promise<CorporateCatalog> => {
    const { data } = await api.get<CorporateCatalogResponse>(
      "/v1/corporate/catalog",
      {
        auth: false,
        locale: "en",
        next: { revalidate: REVALIDATE_SECONDS, tags: [CORPORATE_CATALOG_TAG] },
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

// Whether the visitor is signed in and has a company, for the public business
// page: a guest, an expired session or a failed request just means no. It never
// sends anyone to sign in.
export const hasCompany = cache(async (): Promise<boolean> => {
  if (!(await getAuthToken())) return false;

  try {
    await api.get<CorporateCompanyResponse>("/v1/corporate/company", {
      skipAuthRedirect: true,
    });
    return true;
  } catch (error) {
    if (error instanceof ApiError) return false;
    throw error;
  }
});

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
  page: number,
): Promise<CorporateVouchersResponse | null> {
  try {
    return await api.get<CorporateVouchersResponse>(
      `/v1/corporate/orders/${encodeURIComponent(number)}/vouchers`,
      { query: { page: Math.max(1, page), per_page: VOUCHERS_PER_PAGE } },
    );
  } catch (error) {
    if (error instanceof ApiError) return null;
    throw error;
  }
}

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

// What each ready package costs, from the one pricing function, so the
// packages on the marketing page show the same totals as the builder and
// checkout. Public prices (no sign-in), one entry per package; a package whose
// price fails is null and shows without one.
export const getPackagePrices = cache(
  async (
    catalog: CorporateCatalog,
  ): Promise<Map<CorporateCatalogPackage["key"], CorporatePrice | null>> => {
    const prices = await Promise.all(
      catalog.packages.map(async (pkg) => {
        try {
          const { data } = await api.post<CorporatePriceResponse>(
            "/v1/corporate/price",
            {
              lines: pkg.lines,
              validity_months: catalog.default_validity_months,
              logo: false,
              delivery: "email",
            },
            {
              auth: false,
              locale: "en",
              next: { revalidate: REVALIDATE_SECONDS, tags: [CORPORATE_CATALOG_TAG] },
            },
          );
          return [pkg.key, data.price] as const;
        } catch {
          return [pkg.key, null] as const;
        }
      }),
    );
    return new Map(prices);
  },
);
