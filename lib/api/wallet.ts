"use server";

import { api } from "./client";
import { runAction, type ActionResult } from "./errors";
import type { Wallet, WalletResponse } from "@/types/wallet";

// The signed-in member's wallet and balance (GET /v1/me/wallet).
export async function getWallet(): Promise<ActionResult<Wallet>> {
  return runAction(async () => {
    const { data } = await api.get<WalletResponse>("/v1/me/wallet");
    return data.wallet;
  });
}
