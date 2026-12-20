import { fileResponse } from "@/lib/api/file-response";

// The invoice PDF. The API answers 404 for someone else's.
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/invoices/[number]">,
) {
  const { number } = await params;

  return fileResponse(`/v1/invoices/${encodeURIComponent(number)}.pdf`, {
    type: "application/pdf",
    fallbackName: `${number}.pdf`,
  });
}
