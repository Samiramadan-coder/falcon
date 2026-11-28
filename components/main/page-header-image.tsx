"use client";

import Image, { type ImageProps, type StaticImageData } from "next/image";
import { dashboardImage } from "@/lib/images";
import type { PageHeaderKey } from "@/types/site-config";
import { usePageHeader } from "@/components/reusable/site-config-provider";

// A page hero's photo: the dashboard's page_headers image when set, otherwise
// `fallback`. A client component so the pages' error.tsx can share it.
export default function PageHeaderImage({
  pageKey,
  fallback,
  alt,
  ...props
}: Omit<ImageProps, "src" | "placeholder"> & {
  pageKey: PageHeaderKey;
  fallback: StaticImageData;
}) {
  const { image } = usePageHeader(pageKey);

  return <Image {...props} {...dashboardImage(image, fallback)} alt={alt} />;
}
