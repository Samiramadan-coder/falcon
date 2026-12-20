import FlightsSkeleton from "@/components/trial-flights/flights-skeleton";
import TrialFlightsHeading from "@/components/trial-flights/trial-flights-heading";
import TrialFlightsContainer from "@/components/trial-flights/trial-flights-container";

export default function Loading() {
  return (
    <TrialFlightsContainer>
      <TrialFlightsHeading />
      <FlightsSkeleton />
    </TrialFlightsContainer>
  );
}
