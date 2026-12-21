import { fileResponse } from "@/lib/api/file-response";

// A membership document's file (an image or a PDF). The API's file_url needs
// the customer's token, so the browser opens it through here. The API answers
// 404 for someone else's.
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/documents/[id]">,
) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) return new Response(null, { status: 404 });

  return fileResponse(`/v1/me/documents/${id}/file`, {
    type: "application/octet-stream",
    fallbackName: `document-${id}`,
  });
}
