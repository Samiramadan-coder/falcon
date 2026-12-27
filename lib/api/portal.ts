"use server";

import { refresh } from "next/cache";
import { api, toFormData } from "./client";
import { runAction, type ActionResult } from "./errors";
import type {
  RecipientsResponse,
  RecipientsResult,
  ResendVoucherResponse,
} from "@/types/portal";

// Gives each row of the CSV a code and emails it, now or on its send_on day
// (POST /v1/portal/recipients). All or nothing: one bad row and none is sent
// (recipients_invalid, with the rows in `data`).
export async function sendVouchers(
  csv: string,
): Promise<ActionResult<RecipientsResult>> {
  return runAction(async () => {
    const file = new File([csv], "recipients.csv", { type: "text/csv" });
    const { data } = await api.post<RecipientsResponse>(
      "/v1/portal/recipients",
      toFormData({ file }),
      // Emails due today go out before it answers.
      { timeout: 60_000 },
    );
    return data;
  });
}

// Emails a voucher again to the person it was sent to, in their language
// (POST /v1/portal/vouchers/{code}/resend). Three an hour per code (429); 409
// once it is used, cancelled or expired.
export async function resendVoucher(code: string): Promise<ActionResult> {
  return runAction(async () => {
    await api.post<ResendVoucherResponse>(
      `/v1/portal/vouchers/${encodeURIComponent(code)}/resend`,
    );
    refresh();
  });
}

// Asks for a later last day for these codes; staff approve or reject it
// (POST /v1/portal/extension-requests).
export async function requestExtension(input: {
  codes: string[];
  // Y-m-d
  expiresOn: string;
  reason: string;
}): Promise<ActionResult> {
  return runAction(async () => {
    await api.post("/v1/portal/extension-requests", {
      codes: input.codes,
      expires_on: input.expiresOn,
      reason: input.reason,
    });
    refresh();
  });
}
