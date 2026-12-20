import { api } from "@/lib/api/client";
import { toErrorResponse } from "@/lib/api/route";

// Every code of an order as a CSV file. Like the proforma, it needs the
// customer's token, which only the server holds.
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/business/orders/[number]/vouchers">,
) {
  const { number } = await params;

  try {
    const file = await api.get(
      `/v1/corporate/orders/${encodeURIComponent(number)}/vouchers.csv`,
      {
        responseType: "stream",
        skipAuthRedirect: true,
        headers: { Accept: "text/csv" },
      },
    );
    const filename = file.filename ?? `${number}-vouchers.csv`;

    return new Response(file.data, {
      headers: {
        "Content-Type": file.contentType ?? "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename.replace(/"/g, "")}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}
