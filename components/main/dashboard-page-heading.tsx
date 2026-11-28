"use client";

import PageHeading from "./page-heading";
import type { PageHeaderKey } from "@/types/site-config";
import { usePageHeader } from "@/components/reusable/site-config-provider";

// PageHeading with its text from the dashboard's page_headers: the eyebrow
// goes on top (`subtitle` here), the dashboard's subtitle under the title
// (`description` here). The props passed in are the fallback for any field
// the dashboard leaves empty. A client component so the pages' error.tsx
// (also client) can share it.
export default function DashboardPageHeading({
  pageKey,
  title,
  subtitle,
  description,
  ...props
}: React.ComponentProps<typeof PageHeading> & { pageKey: PageHeaderKey }) {
  const header = usePageHeader(pageKey);

  return (
    <PageHeading
      {...props}
      title={header.title ?? title}
      subtitle={header.eyebrow ?? subtitle}
      description={header.subtitle ?? description}
    />
  );
}
