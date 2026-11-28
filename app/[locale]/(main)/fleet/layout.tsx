import FeatureGate from "@/components/reusable/feature-gate";

// Shows "unavailable" here and on every page below while hourlyFlights is off.
export default function FleetLayout({
  children,
}: LayoutProps<"/[locale]/fleet">) {
  return <FeatureGate feature="hourlyFlights">{children}</FeatureGate>;
}
