import FeatureGate from "@/components/reusable/feature-gate";

// Shows "unavailable" here and on every page below while gallery is off.
export default function GalleryLayout({
  children,
}: LayoutProps<"/[locale]/gallery">) {
  return <FeatureGate feature="gallery">{children}</FeatureGate>;
}
