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
import ResetPasswordForm from "@/components/auth/reset-password-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth.ResetPassword");

  return { title: t("metaTitle"), description: t("metaDescription") };
}

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<Awaited<CallbackSearchParams> & { login?: string | string[] }>;
}) {
  const t = await getTranslations("Auth.ResetPassword");
  const params = await searchParams;
  const callbackUrl = readCallbackUrl(params.callbackUrl);
  const login = typeof params.login === "string" ? params.login : "";

  // Without the email there is nothing to reset; start over.
  if (!login) {
    return redirect({
      href: { pathname: "/forgot-password", query: callbackQuery(callbackUrl) },
      locale: (await getLocale()) as Locale,
    });
  }

  return (
    <AuthCard
      eyebrow={t("eyebrow")}
      title={t("title")}
      description={t("description")}
    >
      <ResetPasswordForm login={login} callbackUrl={callbackUrl} />
    </AuthCard>
  );
}
