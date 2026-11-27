import Container from "@/components/reusable/container";
import { ProfilePageSkeleton } from "@/components/more/more-skeleton";
import ProfileHeading from "@/components/more/profile/profile-heading";

export default function Loading() {
  return (
    <Container className="mt-21.25 container max-w-3xl py-18">
      <ProfileHeading />
      <ProfilePageSkeleton />
    </Container>
  );
}
