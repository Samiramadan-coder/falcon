import FeatureGate from "@/components/reusable/feature-gate";

// Shows "unavailable" here and on every page below while academy is off.
export default function AcademyLayout({
  children,
}: LayoutProps<"/[locale]/academy">) {
  return <FeatureGate feature="academy">{children}</FeatureGate>;
}
