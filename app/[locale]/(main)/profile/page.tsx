import {
  SESSION_EXPIRED_PARAM,
  SESSION_EXPIRED_VALUE,
} from "@/lib/api/auth-cookie";
import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getCurrentUser } from "@/lib/api/sessions";
import AccountMenu from "@/components/profile/account-menu";
import { getLocale, getTranslations } from "next-intl/server";
import ProfileStats from "@/components/profile/profile-stats";
import ProfileSummary from "@/components/profile/profile-summary";
import ProfileSkeleton from "@/components/profile/profile-skeleton";
import { CALLBACK_URL_PARAM, SIGN_IN_PATH } from "@/lib/auth-routes";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.Profile");

  return { title: t("metaTitle") };
}

// Reads the auth cookie and calls the API, which is request-time data.
async function ProfileSummarySection() {
  const user = await getCurrentUser();

  // proxy.ts only checks that the cookie exists. Here the token itself was
  // rejected, so sign in again; the proxy clears the cookie on the way.
  if (!user) {
    redirect({
      href: {
        pathname: SIGN_IN_PATH,
        query: {
          [SESSION_EXPIRED_PARAM]: SESSION_EXPIRED_VALUE,
          [CALLBACK_URL_PARAM]: "/profile",
        },
      },
      locale: (await getLocale()) as Locale,
    });
    return null;
  }

  return <ProfileSummary user={user} />;
}

export default function ProfilePage() {
  return (
    <div className="mx-auto mt-19 max-w-290 px-5 pt-[clamp(48px,8vw,72px)] pb-[clamp(72px,9vw,120px)]">
      <Suspense fallback={<ProfileSkeleton />}>
        <ProfileSummarySection />
      </Suspense>

      <ProfileStats />
      <AccountMenu />
    </div>
  );
}
