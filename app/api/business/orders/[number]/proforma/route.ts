import { fileResponse } from "@/lib/api/file-response";

// The proforma invoice. The API answers 404 for another company's order.
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/business/orders/[number]/proforma">,
) {
  const { number } = await params;

  return fileResponse(
    `/v1/corporate/orders/${encodeURIComponent(number)}/proforma.pdf`,
    { type: "application/pdf", fallbackName: `${number}-proforma.pdf` },
  );
}
