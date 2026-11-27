import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import { requireCurrentUser } from "@/lib/api/sessions";
import PageHeading from "@/components/main/page-heading";
import ProfileSummary from "@/components/more/profile-summary";
import { ProfilePageSkeleton } from "@/components/more/more-skeleton";
import ProfilePhoto from "@/components/more/profile/profile-photo";
import ChangePassword from "@/components/more/profile/change-password";
import ProfileDetails from "@/components/more/profile/profile-details";
import EmergencyContact from "@/components/more/profile/emergency-contact";
import LanguagePreference from "@/components/more/profile/language-preference";
import NotificationPreferences from "@/components/more/profile/notification_preferences";
import SignOutButton from "@/components/more/sign-out-button";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.Profile");

  return { title: t("metaTitle") };
}

export default async function Page() {
  const t = await getTranslations("Pages.Profile");

  return (
    <Container className="mt-21.25 container max-w-3xl py-18">
      <PageHeading
        title={t("title")}
        subtitle={t("subtitle")}
        titleClassName="text-[clamp(26px,5vw,32px)]!"
        subtitleClassName="text-sm font-normal flex items-center gap-3 before:block before:h-px before:w-6 before:bg-current"
      />

      <Suspense fallback={<ProfilePageSkeleton />}>
        <ProfileContent />
      </Suspense>
    </Container>
  );
}

async function ProfileContent() {
  const user = await requireCurrentUser();

  return (
    <div className="mt-7 flex flex-col gap-5">
      {/* Profile Summary */}
      <ProfileSummary user={user} showSignOut={false} />

      {/* Profile Photo */}
      <ProfilePhoto avatarUrl={user.avatar_url} name={user.name} />

      {/* Profile Details */}
      <ProfileDetails user={user} />

      {/* Emergency Contact */}
      <EmergencyContact emergencyContact={user.emergency_contact} />

      {/* Language */}
      <LanguagePreference />

      {/* Notification Preference */}
      <NotificationPreferences
        notificationPreference={user.notification_preferences}
      />

      {/* Change Password */}
      <ChangePassword />

      <SignOutButton className="w-full h-13" />
    </div>
  );
}
