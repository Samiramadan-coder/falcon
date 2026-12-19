import { api } from "@/lib/api/client";
import { toErrorResponse } from "@/lib/api/route";

// The proforma invoice needs the customer's token, which only the server
// holds, so the browser opens it through here. The API answers 404 for
// another company's order.
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/business/orders/[number]/proforma">,
) {
  const { number } = await params;

  try {
    const file = await api.get(
      `/v1/corporate/orders/${encodeURIComponent(number)}/proforma.pdf`,
      {
        responseType: "stream",
        skipAuthRedirect: true,
        headers: { Accept: "application/pdf" },
      },
    );
    const filename = file.filename ?? `${number}-proforma.pdf`;

    return new Response(file.data, {
      headers: {
        "Content-Type": file.contentType ?? "application/pdf",
        "Content-Disposition": `inline; filename="${filename.replace(/"/g, "")}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}
