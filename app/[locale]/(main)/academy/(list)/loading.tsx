import AcademyContainer from "@/components/academy/academy-container";
import AcademySkeleton, {
  AcademyStatsSkeleton,
} from "@/components/academy/academy-skeleton";

export default function Loading() {
  return (
    <AcademyContainer stats={<AcademyStatsSkeleton />}>
      <AcademySkeleton />
    </AcademyContainer>
  );
}
