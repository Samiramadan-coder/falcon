import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import AuthCard from "@/components/auth/auth-card";
import ForgotPasswordForm from "@/components/auth/forgot-password-form";
import { readCallbackUrl, type CallbackSearchParams } from "@/lib/auth-routes";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth.ForgotPassword");

  return { title: t("metaTitle"), description: t("metaDescription") };
}

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: CallbackSearchParams;
}) {
  const t = await getTranslations("Auth.ForgotPassword");
  const callbackUrl = readCallbackUrl((await searchParams).callbackUrl);

  return (
    <AuthCard
      eyebrow={t("eyebrow")}
      title={t("title")}
      description={t("description")}
    >
      <ForgotPasswordForm callbackUrl={callbackUrl} />
    </AuthCard>
  );
}
