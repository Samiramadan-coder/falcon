import { fileResponse } from "@/lib/api/file-response";

// Every code of an order as a CSV file.
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/business/orders/[number]/vouchers">,
) {
  const { number } = await params;

  return fileResponse(
    `/v1/corporate/orders/${encodeURIComponent(number)}/vouchers.csv`,
    {
      type: "text/csv",
      fallbackName: `${number}-vouchers.csv`,
      disposition: "attachment",
    },
  );
}
