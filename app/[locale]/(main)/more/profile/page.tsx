import { Suspense } from "react";
import Container from "@/components/reusable/container";
import { requireCurrentUser } from "@/lib/api/sessions";
import PageHeading from "@/components/main/page-heading";
import ProfileSummary from "@/components/more/profile-summary";
import ProfilePhoto from "@/components/more/profile/profile-photo";
import ChangePassword from "@/components/more/profile/change-password";
import ProfileDetails from "@/components/more/profile/profile-details";
import EmergencyContact from "@/components/more/profile/emergency-contact";
import NotificationPreferences from "@/components/more/profile/notification_preferences";
import SignOutButton from "@/components/more/sign-out-button";

export default function Page() {
  return (
    <Container className="mt-21.25 container max-w-3xl py-18">
      <PageHeading
        title="My Profile"
        subtitle="Account"
        titleClassName="text-[clamp(26px,5vw,32px)]!"
        subtitleClassName="text-sm font-normal flex items-center gap-3 before:block before:h-px before:w-6 before:bg-current"
      />

      <Suspense fallback={<div className="mt-7">Loading....</div>}>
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
