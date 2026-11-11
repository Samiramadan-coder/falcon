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
import { VERIFICATION_CODE_LENGTH } from "@/lib/validations/auth";
import VerificationForm from "@/components/auth/verification-form";

// Unicode "left-to-right isolate" and "pop directional isolate". Written as
// code points because the characters themselves are invisible.
const LRI = String.fromCodePoint(0x2066);
const PDI = String.fromCodePoint(0x2069);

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
        destination: `${LRI}${pending.destination}${PDI}`,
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
