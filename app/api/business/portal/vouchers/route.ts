import type { NextRequest } from "next/server";
import { fileResponse } from "@/lib/api/file-response";
import { loadPortalVoucherParams } from "@/lib/business-search-params";
import { portalVoucherQuery } from "@/lib/portal";

// The company's codes as a CSV file, with the portal's filters.
export async function GET(request: NextRequest) {
  const filter = loadPortalVoucherParams(request.nextUrl.searchParams);

  return fileResponse("/v1/portal/vouchers", {
    query: { ...portalVoucherQuery(filter), format: "csv" },
    type: "text/csv",
    fallbackName: "vouchers.csv",
    disposition: "attachment",
  });
}
