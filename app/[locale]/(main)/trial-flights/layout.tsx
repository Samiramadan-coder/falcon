import FeatureGate from "@/components/reusable/feature-gate";

// Shows "unavailable" here and on every page below while trialFlights is off.
export default function TrialFlightsLayout({
  children,
}: LayoutProps<"/[locale]/trial-flights">) {
  return <FeatureGate feature="trialFlights">{children}</FeatureGate>;
}
