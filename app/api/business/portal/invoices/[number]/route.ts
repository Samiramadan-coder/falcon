import { fileResponse } from "@/lib/api/file-response";

// A company invoice's PDF, for any member of the company.
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/business/portal/invoices/[number]">,
) {
  const { number } = await params;

  return fileResponse(`/v1/portal/invoices/${encodeURIComponent(number)}.pdf`, {
    type: "application/pdf",
    fallbackName: `${number}.pdf`,
  });
}
