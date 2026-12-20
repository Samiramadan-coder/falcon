import { fileResponse } from "@/lib/api/file-response";

// The quote PDF opens with the private token from the quote's pdf_url, so
// guests can get it too. (Apidog shows the path param as an integer, but the
// API's own pdf_url uses the full number: /corporate/quotes/EFA-Q-00003.pdf.)
export async function GET(
  request: Request,
  { params }: RouteContext<"/api/business/quotes/[number]">,
) {
  const { number } = await params;
  const token = new URL(request.url).searchParams.get("token");

  if (!token) {
    return Response.json({ message: "Not found." }, { status: 404 });
  }

  return fileResponse(`/v1/corporate/quotes/${encodeURIComponent(number)}.pdf`, {
    type: "application/pdf",
    fallbackName: `${number}.pdf`,
    query: { token },
    auth: false,
  });
}
