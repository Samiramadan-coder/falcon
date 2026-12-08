import Container from "@/components/reusable/container";
import { CourseApplySkeleton } from "@/components/academy/apply/course-apply-skeleton";

// Stands in for the course page's skeleton, which would wrap this page too.
export default function Loading() {
  return (
    <Container className="mt-21.25 py-10 md:py-15">
      <CourseApplySkeleton />
    </Container>
  );
}
