import {
  getPendingVerification,
  secondsUntilResend,
} from "@/lib/api/pending-verification";

import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { SIGN_IN_PATH } from "@/lib/auth-routes";
import AuthCard from "@/components/auth/auth-card";
import { getLocale, getTranslations } from "next-intl/server";
import { VERIFICATION_CODE_LENGTH } from "@/lib/validations/auth";
import VerificationForm from "@/components/auth/verification-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth.Verification");

  return { title: t("metaTitle"), description: t("metaDescription") };
}

// Reads the pending-verification cookie, which is request-time data.
async function VerifyOtpCard() {
  // The resend countdown uses the current time, so opt this part out of
  // prerendering explicitly; Next won't infer that from Date.now().
  await connection();
  const t = await getTranslations("Auth.Verification");
  const pending = await getPendingVerification();

  // Opened directly or the cookie expired: nothing to verify.
  if (!pending) {
    redirect({ href: SIGN_IN_PATH, locale: (await getLocale()) as Locale });
    return null;
  }

  return (
    <AuthCard
      eyebrow={t("eyebrow")}
      title={t("title")}
      description={t("description", {
        length: VERIFICATION_CODE_LENGTH,
        destination: pending.destination,
      })}
    >
      <VerificationForm
        channel={pending.channel}
        resendIn={secondsUntilResend(pending)}
      />
    </AuthCard>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense>
      <VerifyOtpCard />
    </Suspense>
  );
}
