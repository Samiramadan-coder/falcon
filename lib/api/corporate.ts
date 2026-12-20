"use server";

import { refresh } from "next/cache";
import { api, toFormData } from "./client";
import { siteUrl } from "./site-url";
import { runAction, type ActionResult } from "./errors";
import {
  COMPANY_LOGO_MAX_BYTES,
  COMPANY_LOGO_TYPES,
} from "@/lib/validations/company-logo";
import type {
  CorporateCompany,
  CorporateCompanyDetails,
  CorporateCompanyResponse,
  CorporateOrder,
  CorporateOrderInput,
  CorporateOrderResponse,
  CorporatePaymentMethod,
  CorporatePrice,
  CorporatePriceResponse,
  CorporateQuote,
  CorporateQuoteResponse,
} from "@/types/corporate";

const linesOf = (input: CorporateOrderInput) => ({
  lines: input.lines.map(({ product, quantity }) => ({ product, quantity })),
  validity_months: input.validity_months,
  logo: input.logo,
  delivery: input.delivery,
});

// The server's price for these lines (POST /v1/corporate/price). Public, and
// saves nothing; the signed-in company's own discount counts.
export async function priceCorporate(
  input: CorporateOrderInput,
): Promise<ActionResult<CorporatePrice>> {
  return runAction(async () => {
    const { data } = await api.post<CorporatePriceResponse>(
      "/v1/corporate/price",
      linesOf(input),
    );
    return data.price;
  });
}

// Asks for a quote (POST /v1/corporate/quotes). Guests can; the quote keeps
// its prices until valid_until.
export async function requestQuote(
  input: CorporateOrderInput,
  contact: { companyName: string; contactName: string; contactEmail: string },
): Promise<ActionResult<CorporateQuote>> {
  return runAction(async () => {
    const { data } = await api.post<CorporateQuoteResponse>(
      "/v1/corporate/quotes",
      {
        ...linesOf(input),
        company_name: contact.companyName.trim(),
        contact_name: contact.contactName.trim(),
        contact_email: contact.contactEmail.trim(),
      },
    );
    return data.quote;
  });
}

export type PlaceOrderValues = {
  // Lines or a quote number: an order from a quote keeps the quote's prices.
  input?: CorporateOrderInput;
  quoteNumber?: string;
  paymentMethod: CorporatePaymentMethod;
  // Sent with the first order only: it creates the company.
  company?: CorporateCompanyDetails;
  delivery?: { address: string; contactName: string; phone: string };
};

// Places the order (POST /v1/corporate/orders). The same idempotency key on a
// retry gives back the same order instead of a second one.
export async function placeCorporateOrder(
  values: PlaceOrderValues,
  idempotencyKey: string,
): Promise<ActionResult<CorporateOrder>> {
  return runAction(async () => {
    const { data } = await api.post<CorporateOrderResponse>(
      "/v1/corporate/orders",
      {
        ...(values.quoteNumber
          ? { quote_number: values.quoteNumber }
          : values.input
            ? linesOf(values.input)
            : {}),
        payment_method: values.paymentMethod,
        ...(values.company ? { company: values.company } : {}),
        ...(values.delivery
          ? {
              delivery_address: values.delivery.address,
              delivery_contact_name: values.delivery.contactName,
              delivery_phone: values.delivery.phone,
            }
          : {}),
      },
      { headers: { "Idempotency-Key": idempotencyKey } },
    );
    return data.order;
  });
}

// Edits the company on file (PATCH /v1/corporate/company). Owners only. The
// optional numbers go as null when they are cleared.
export async function updateCompany(
  details: CorporateCompanyDetails,
): Promise<ActionResult<CorporateCompany>> {
  return runAction(async () => {
    const { data } = await api.patch<CorporateCompanyResponse>(
      "/v1/corporate/company",
      {
        ...details,
        trade_licence_number: details.trade_licence_number ?? null,
        trn: details.trn ?? null,
      },
    );
    // The checkout and the orders read the company from the server.
    refresh();
    return data.company;
  });
}

// Saves the company's logo (POST /v1/corporate/companies/logo; it is read from
// /company/logo). Owners only.
export async function uploadCompanyLogo(
  formData: FormData,
): Promise<ActionResult> {
  return runAction(async () => {
    const logo = formData.get("logo");

    // The client checks this too; this guards direct calls to the action.
    if (
      !(logo instanceof File) ||
      !COMPANY_LOGO_TYPES.includes(logo.type) ||
      logo.size > COMPANY_LOGO_MAX_BYTES
    ) {
      throw new Error("Invalid logo");
    }

    await api.post("/v1/corporate/companies/logo", toFormData({ logo }));
    // Re-render the page so it knows a logo is on file.
    refresh();
  });
}

// Card payment of an order's whole balance (POST
// /v1/corporate/orders/{number}/checkout); the customer is sent to `url` and
// comes back to the order page.
// TODO(EFA-112): cards are off until the gateway is live. The request body
// (return_url) has not been exercised yet; check it when EFA-112 lands.
export async function payOrderByCard(
  number: string,
): Promise<ActionResult<{ url: string }>> {
  return runAction(async () => {
    const returnUrl = await siteUrl(
      `/business/orders/${encodeURIComponent(number)}`,
    );
    const { data } = await api.post<{
      data: { checkout: { url: string } };
    }>(`/v1/corporate/orders/${encodeURIComponent(number)}/checkout`, {
      return_url: returnUrl,
    });
    return { url: data.checkout.url };
  });
}
