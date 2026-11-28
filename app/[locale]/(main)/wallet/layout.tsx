import FeatureGate from "@/components/reusable/feature-gate";

// Shows "unavailable" here and on every page below while wallet is off.
export default function WalletLayout({
  children,
}: LayoutProps<"/[locale]/wallet">) {
  return <FeatureGate feature="wallet">{children}</FeatureGate>;
}
