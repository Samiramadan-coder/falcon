import {
  callbackQuery,
  readCallbackUrl,
  type CallbackSearchParams,
} from "@/lib/auth-routes";

import type { Metadata } from "next";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import AuthCard from "@/components/auth/auth-card";
import { getLocale, getTranslations } from "next-intl/server";
import { getPasswordReset } from "@/lib/api/password-reset";
import ResetPasswordForm from "@/components/auth/reset-password-form";

// Unicode "left-to-right isolate" and "pop directional isolate", so a masked
// phone number isn't reordered inside Arabic text.
const LRI = String.fromCodePoint(0x2066);
const PDI = String.fromCodePoint(0x2069);

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth.ResetPassword");

  return { title: t("metaTitle"), description: t("metaDescription") };
}

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: CallbackSearchParams;
}) {
  const t = await getTranslations("Auth.ResetPassword");
  const callbackUrl = readCallbackUrl((await searchParams).callbackUrl);
  // Set by the forgot-password action; the address never reaches the URL.
  const reset = await getPasswordReset();

  // Opened directly or the cookie expired: nothing to reset; start over.
  if (!reset) {
    return redirect({
      href: { pathname: "/forgot-password", query: callbackQuery(callbackUrl) },
      locale: (await getLocale()) as Locale,
    });
  }

  return (
    <AuthCard
      eyebrow={t("eyebrow")}
      title={t("title")}
      description={t("description", {
        destination: `${LRI}${reset.destination}${PDI}`,
      })}
    >
      <ResetPasswordForm callbackUrl={callbackUrl} />
    </AuthCard>
  );
}
