import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import AuthCard from "@/components/auth/auth-card";
import AuthPrompt from "@/components/auth/auth-prompt";
import SignInForm from "@/components/auth/sign-in-form";
import SignInSignUpSwitcher from "@/components/auth/sign-in-sign-up-switcher";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth.SignIn");

  return { title: t("metaTitle"), description: t("metaDescription") };
}

export default async function SignInPage() {
  const t = await getTranslations("Auth.SignIn");

  return (
    <AuthCard
      eyebrow={t("eyebrow")}
      title={t("title")}
      description={t("description")}
    >
      <SignInSignUpSwitcher />
      <SignInForm />
      <AuthPrompt text={t("noAccount")} linkLabel={t("register")} href="/sign-up" />
      {/* TODO: point to the gift redemption page once it exists. */}
      <AuthPrompt text={t("gift")} linkLabel={t("redeemGift")} href="/sign-up" />
    </AuthCard>
  );
}
