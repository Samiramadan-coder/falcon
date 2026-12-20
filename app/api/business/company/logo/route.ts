import { fileResponse } from "@/lib/api/file-response";

// The signed-in customer's company logo (see companyLogoSrc). It can be an SVG
// the customer made: opened on its own it must not run anything here.
export async function GET() {
  return fileResponse("/v1/corporate/company/logo", {
    type: "image/*",
    fallbackName: "company-logo",
    headers: {
      "Content-Security-Policy":
        "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
