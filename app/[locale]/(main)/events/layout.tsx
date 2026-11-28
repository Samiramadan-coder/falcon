import FeatureGate from "@/components/reusable/feature-gate";

// Shows "unavailable" here and on every page below while events is off.
export default function EventsLayout({
  children,
}: LayoutProps<"/[locale]/events">) {
  return <FeatureGate feature="events">{children}</FeatureGate>;
}
