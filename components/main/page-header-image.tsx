"use client";

import type { ComponentProps } from "react";
import type { PageHeaderKey } from "@/types/site-config";
import DashboardImage from "@/components/reusable/dashboard-image";
import { usePageHeader } from "@/components/reusable/site-config-provider";

// A page hero's photo: the dashboard's page_headers image, or a plain box
// until one is set. A client component so the pages' error.tsx can share it.
export default function PageHeaderImage({
  pageKey,
  ...props
}: Omit<ComponentProps<typeof DashboardImage>, "image" | "placeholderIcon"> & {
  pageKey: PageHeaderKey;
}) {
  const { image } = usePageHeader(pageKey);

  return <DashboardImage {...props} image={image} placeholderIcon={false} />;
}
