import FleetHeading from "@/components/fleet/fleet-heading";
import FleetSkeleton from "@/components/fleet/fleet-skeleton";
import FleetContainer from "@/components/fleet/fleet-container";

export default function Loading() {
  return (
    <FleetContainer>
      <FleetHeading />
      <FleetSkeleton />
    </FleetContainer>
  );
}
