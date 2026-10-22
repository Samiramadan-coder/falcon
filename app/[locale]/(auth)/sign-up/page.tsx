import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import AuthCard from "@/components/auth/auth-card";
import AuthPrompt from "@/components/auth/auth-prompt";
import SignUpForm from "@/components/auth/sign-up-form";
import SignInSignUpSwitcher from "@/components/auth/sign-in-sign-up-switcher";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth.SignUp");

  return { title: t("metaTitle"), description: t("metaDescription") };
}

export default async function SignUpPage() {
  const t = await getTranslations("Auth.SignUp");

  return (
    <AuthCard
      eyebrow={t("eyebrow")}
      title={t("title")}
      description={t("description")}
    >
      <SignInSignUpSwitcher />
      <SignUpForm />
      <AuthPrompt text={t("haveAccount")} linkLabel={t("signIn")} href="/sign-in" />
    </AuthCard>
  );
}
