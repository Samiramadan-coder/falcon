import {
  callbackQuery,
  readCallbackUrl,
  type CallbackSearchParams,
} from "@/lib/auth-routes";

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

export default async function SignInPage({
  searchParams,
}: {
  searchParams: CallbackSearchParams;
}) {
  const t = await getTranslations("Auth.SignIn");
  const callbackUrl = readCallbackUrl((await searchParams).callbackUrl);
  const signUpHref = { pathname: "/sign-up", query: callbackQuery(callbackUrl) };

  return (
    <AuthCard
      eyebrow={t("eyebrow")}
      title={t("title")}
      description={t("description")}
    >
      <SignInSignUpSwitcher callbackUrl={callbackUrl} />
      <SignInForm callbackUrl={callbackUrl} />
      <AuthPrompt text={t("noAccount")} linkLabel={t("register")} href={signUpHref} />
      {/* TODO: point to the gift redemption page once it exists. */}
      <AuthPrompt text={t("gift")} linkLabel={t("redeemGift")} href={signUpHref} />
    </AuthCard>
  );
}
