import { api } from "@/lib/api/client";
import { toErrorResponse } from "@/lib/api/route";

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

  try {
    const file = await api.get(`/v1/corporate/quotes/${encodeURIComponent(number)}.pdf`, {
      query: { token },
      auth: false,
      responseType: "stream",
      skipAuthRedirect: true,
      headers: { Accept: "application/pdf" },
    });
    const filename = file.filename ?? `${number}.pdf`;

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
