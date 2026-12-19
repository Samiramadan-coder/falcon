import Container from "@/components/reusable/container";
import { accountPageClassName } from "@/components/reusable/account-list";
import LearningSkeleton from "@/components/learning/learning-skeleton";

export default function Loading() {
  return (
    <Container className={accountPageClassName}>
      <LearningSkeleton />
    </Container>
  );
}
