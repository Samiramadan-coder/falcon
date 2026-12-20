import FeatureGate from "@/components/reusable/feature-gate";

// Shows "unavailable" here and on every page below while business is off.
export default function BusinessLayout({
  children,
}: LayoutProps<"/[locale]/business">) {
  return <FeatureGate href="/business">{children}</FeatureGate>;
}
