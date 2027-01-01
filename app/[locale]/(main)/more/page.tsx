import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { requireCurrentUser } from "@/lib/api/sessions";
import ProfileStats from "@/components/more/more-stats";
import AccountMenu from "@/components/more/account-menu";
import ProfileSummary from "@/components/more/profile-summary";
import ProfileSkeleton, {
  MenuSkeleton,
  StatsSkeleton,
} from "@/components/more/more-skeleton";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.More");

  return { title: t("metaTitle") };
}

// Reads the auth cookie and calls the API, which is request-time data.
async function ProfileSummarySection() {
  const user = await requireCurrentUser();

  return <ProfileSummary user={user} />;
}

// Each part loads on its own, so a slow call doesn't hold back the others.
export default async function ProfilePage() {
  const t = await getTranslations("Pages.More");

  return (
    <div className="mx-auto mt-21.25 max-w-290 px-5 md:max-xl:px-14 pt-[clamp(48px,8vw,72px)] pb-[clamp(72px,9vw,120px)]">
      <h1 className="sr-only">{t("metaTitle")}</h1>

      <Suspense fallback={<ProfileSkeleton />}>
        <ProfileSummarySection />
      </Suspense>

      <Suspense fallback={<StatsSkeleton />}>
        <ProfileStats />
      </Suspense>

      <Suspense fallback={<MenuSkeleton />}>
        <AccountMenu />
      </Suspense>
    </div>
  );
}
