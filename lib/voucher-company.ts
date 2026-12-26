import "server-only";

import { api } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import type { VoucherLookupResponse } from "@/types/company-voucher";

// The company behind a voucher that paid for a booking: the booking only
// carries the code. A code never changes company, so the answer is kept for a
// day (the lookup is limited to 10 a minute). Null if it can't be read.
export async function getVoucherCompany(code: string): Promise<string | null> {
  try {
    const { data } = await api.get<VoucherLookupResponse>(
      `/v1/vouchers/${encodeURIComponent(code)}`,
      { auth: false, locale: "en", next: { revalidate: 86_400 } },
    );
    return data.voucher.company?.name ?? null;
  } catch (error) {
    if (error instanceof ApiError) return null;
    throw error;
  }
}
