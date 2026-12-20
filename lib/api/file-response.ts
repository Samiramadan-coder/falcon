import "server-only";

import { api, type RequestOptions } from "./client";
import { toErrorResponse } from "./route";

// Passes a file from the API on to the browser, for Route Handlers: the
// customer's token (or the private link's) stays on the server.
export async function fileResponse(
  path: string,
  {
    type,
    fallbackName,
    disposition = "inline",
    headers,
    ...options
  }: {
    // The file's MIME type, e.g. "application/pdf".
    type: string;
    // Used when the API names no file.
    fallbackName: string;
    disposition?: "inline" | "attachment";
    // More response headers.
    headers?: Record<string, string>;
  } & Pick<RequestOptions, "query" | "auth">,
): Promise<Response> {
  try {
    const file = await api.get(path, {
      ...options,
      responseType: "stream",
      skipAuthRedirect: true,
      headers: { Accept: type },
    });
    const filename = (file.filename ?? fallbackName).replace(/"/g, "");

    return new Response(file.data, {
      headers: {
        "Content-Type": file.contentType ?? type,
        "Content-Disposition": `${disposition}; filename="${filename}"`,
        "Cache-Control": "private, no-store",
        ...headers,
      },
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}
