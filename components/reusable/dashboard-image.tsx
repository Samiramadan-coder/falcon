import Image, { type ImageProps } from "next/image";
import { dashboardImage } from "@/lib/images";
import type { SiteImage } from "@/types/site-config";
import ImagePlaceholder from "./image-placeholder";

// A photo set in the dashboard, filling its (relative) parent; an empty box
// until there is one.
export default function DashboardImage({
  image,
  alt,
  placeholderIcon,
  placeholderClassName,
  ...props
}: Omit<ImageProps, "src" | "fill" | "placeholder" | "unoptimized"> & {
  image: SiteImage | string | null | undefined;
  placeholderIcon?: boolean;
  placeholderClassName?: string;
}) {
  const source = dashboardImage(image);
  if (!source) {
    return (
      <ImagePlaceholder
        icon={placeholderIcon}
        className={placeholderClassName}
      />
    );
  }

  return <Image {...props} {...source} alt={alt} fill />;
}
