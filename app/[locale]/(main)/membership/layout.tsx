import FeatureGate from "@/components/reusable/feature-gate";

// Shows "unavailable" here and on every page below while membership is off.
export default function MembershipLayout({
  children,
}: LayoutProps<"/[locale]/membership">) {
  return <FeatureGate feature="membership">{children}</FeatureGate>;
}
