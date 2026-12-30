import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { requireCurrentUser } from "@/lib/api/sessions";
import ProfileStats from "@/components/more/more-stats";
import AccountMenu from "@/components/more/account-menu";
import ProfileSummary from "@/components/more/profile-summary";
import ProfileSkeleton from "@/components/more/more-skeleton";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.More");

  return { title: t("metaTitle") };
}

// Reads the auth cookie and calls the API, which is request-time data.
async function ProfileSummarySection() {
  const user = await requireCurrentUser();

  return <ProfileSummary user={user} />;
}

export default function ProfilePage() {
  return (
    <div className="mx-auto mt-21.25 max-w-290 px-5 md:max-xl:px-14 pt-[clamp(48px,8vw,72px)] pb-[clamp(72px,9vw,120px)]">
      <Suspense fallback={<ProfileSkeleton />}>
        <ProfileSummarySection />
      </Suspense>

      <ProfileStats />

      <AccountMenu />
    </div>
  );
}
