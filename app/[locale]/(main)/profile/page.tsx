import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Container from "@/components/reusable/container";
import { requireCurrentUser } from "@/lib/api/sessions";
import SignOutButton from "@/components/more/sign-out-button";
import ProfileSummary from "@/components/more/profile-summary";
import ProfilePhoto from "@/components/more/profile/profile-photo";
import ProfileHeading from "@/components/more/profile/profile-heading";
import ChangePassword from "@/components/more/profile/change-password";
import SignOutEverywhere from "@/components/more/profile/sign-out-everywhere";
import DeleteAccount from "@/components/more/profile/delete-account";
import ProfileDetails from "@/components/more/profile/profile-details";
import EmergencyContact from "@/components/more/profile/emergency-contact";
import LanguagePreference from "@/components/more/profile/language-preference";
import NotificationPreferences from "@/components/more/profile/notification_preferences";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.Profile");

  return { title: t("metaTitle") };
}

// loading.tsx shows while the user loads; error.tsx if it fails.
export default async function Page() {
  const user = await requireCurrentUser();

  return (
    <Container className="mt-21.25 container max-w-3xl py-18">
      <ProfileHeading />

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

        {/* Sign Out From All Devices */}
        <SignOutEverywhere />

        <SignOutButton className="w-full h-13" />

        {/* Delete Account, last and apart from the rest */}
        <DeleteAccount />
      </div>
    </Container>
  );
}
