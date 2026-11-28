import FeatureGate from "@/components/reusable/feature-gate";

// Shows "unavailable" here and on every page below while giftRedeem is off.
export default function GiftRedeemLayout({
  children,
}: LayoutProps<"/[locale]/gift/redeem">) {
  return <FeatureGate feature="giftRedeem">{children}</FeatureGate>;
}
