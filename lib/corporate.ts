import "server-only";

import { cache } from "react";
import { api } from "@/lib/api/client";
import { NotFoundError } from "@/lib/api/errors";
import type {
  CorporateCatalog,
  CorporateCatalogResponse,
  CorporateCompany,
  CorporateCompanyResponse,
  CorporateOrder,
  CorporateOrderResponse,
  CorporateQuote,
  CorporateQuotesResponse,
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
