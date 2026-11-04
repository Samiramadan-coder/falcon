import { Suspense } from "react";
import Container from "@/components/reusable/container";
import { requireCurrentUser } from "@/lib/api/sessions";
import PageHeading from "@/components/main/page-heading";
import ProfileSummary from "@/components/more/profile-summary";

export default async function Page() {
  const user = await requireCurrentUser();
  console.log(user);

  return (
    <Suspense>
      <Container className="mt-21.25 container max-w-3xl py-18">
        {/* Page Header */}
        <PageHeading
          title="My Profile"
          subtitle="Account"
          titleClassName="text-[clamp(26px,5vw,32px)]!"
          subtitleClassName="text-sm font-normal flex items-center gap-3 before:block before:h-px before:w-6 before:bg-current"
        />

        <div className="mt-7 flex flex-col gap-5">
          {/* Profile Summary */}
          <ProfileSummary user={user} showSignOut={false} />
        </div>
      </Container>
    </Suspense>
  );
}
