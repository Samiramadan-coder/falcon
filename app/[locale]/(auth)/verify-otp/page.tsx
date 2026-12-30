import {
  getPendingVerification,
  secondsUntilResend,
} from "@/lib/api/pending-verification";

import {
  SIGN_IN_PATH,
  callbackQuery,
  readCallbackUrl,
  type CallbackSearchParams,
} from "@/lib/auth-routes";

import type { Metadata } from "next";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import AuthCard from "@/components/auth/auth-card";
import { getLocale, getTranslations } from "next-intl/server";
import { isolateLtr } from "@/lib/utils";
import { VERIFICATION_CODE_LENGTH } from "@/lib/validations/auth";
import VerificationForm from "@/components/auth/verification-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth.Verification");

  return { title: t("metaTitle"), description: t("metaDescription") };
}

export default async function VerifyOtpPage({
  searchParams,
}: {
  searchParams: CallbackSearchParams;
}) {
  const t = await getTranslations("Auth.Verification");
  const callbackUrl = readCallbackUrl((await searchParams).callbackUrl);
  const pending = await getPendingVerification();

  // Opened directly or the cookie expired: nothing to verify.
  if (!pending) {
    return redirect({
      href: { pathname: SIGN_IN_PATH, query: callbackQuery(callbackUrl) },
      locale: (await getLocale()) as Locale,
    });
  }

  return (
    <AuthCard
      eyebrow={t("eyebrow")}
      title={t("title")}
      description={t("description", {
        length: VERIFICATION_CODE_LENGTH,
        // Isolated as left-to-right (LRI … PDI) so a phone number like
        // "+97150*****64" doesn't get reordered inside Arabic text.
        destination: isolateLtr(pending.destination),
      })}
    >
      <VerificationForm
        channel={pending.channel}
        resendIn={secondsUntilResend(pending)}
        callbackUrl={callbackUrl}
      />
    </AuthCard>
  );
}
