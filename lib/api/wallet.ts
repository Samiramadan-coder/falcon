"use server";

import { headers } from "next/headers";
import { api } from "./client";
import { runAction, type ActionResult } from "./errors";
import { getLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import type {
  Checkout,
  CheckoutResponse,
  Wallet,
  WalletEntriesFilter,
  WalletEntry,
  WalletEntriesResponse,
  WalletResponse,
} from "@/types/wallet";

// One page is plenty for a member's own ledger, like invoices and points.
const PER_PAGE = 100;

// The signed-in member's wallet and balance (GET /me/wallet).
export async function getWallet(): Promise<ActionResult<Wallet>> {
  return runAction(async () => {
    const { data } = await api.get<WalletResponse>("/v1/me/wallet");
    return data.wallet;
  });
}

// Every movement of the wallet balance, newest first, narrowed by type and
// date (GET /me/wallet/entries).
export async function getWalletEntries(
  filter: WalletEntriesFilter,
): Promise<ActionResult<WalletEntry[]>> {
  return runAction(async () => {
    const { data } = await api.get<WalletEntriesResponse>(
      "/v1/me/wallet/entries",
      { query: { ...filter, per_page: PER_PAGE } },
    );
    return data;
  });
}

// Opens a card checkout for a top-up (POST /me/wallet/top-up); the wallet is
// credited once the gateway reports it paid. The gateway sends the member
// back to /wallet?checkout={id}.
export async function topUpWallet(
  amount: number,
): Promise<ActionResult<Checkout>> {
  return runAction(async () => {
    const [requestHeaders, locale] = await Promise.all([headers(), getLocale()]);
    const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
    const protocol = requestHeaders.get("x-forwarded-proto") ?? "https";
    const prefix = locale === routing.defaultLocale ? "" : `/${locale}`;

    const { data } = await api.post<CheckoutResponse>("/v1/me/wallet/top-up", {
      amount,
      payment_method: "card",
      return_url: `${protocol}://${host}${prefix}/wallet`,
    });
    return data.checkout;
  });
}

// A card checkout and where it stands (GET /me/checkouts/{id}).
export async function getCheckout(
  id: string,
): Promise<ActionResult<Checkout>> {
  return runAction(async () => {
    const { data } = await api.get<CheckoutResponse>(
      `/v1/me/checkouts/${encodeURIComponent(id)}`,
    );
    return data.checkout;
  });
}
