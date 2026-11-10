import {
  callbackQuery,
  readCallbackUrl,
  type CallbackSearchParams,
} from "@/lib/auth-routes";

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

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: CallbackSearchParams;
}) {
  const t = await getTranslations("Auth.SignUp");
  const callbackUrl = readCallbackUrl((await searchParams).callbackUrl);

  return (
    <AuthCard
      eyebrow={t("eyebrow")}
      title={t("title")}
      description={t("description")}
    >
      <SignInSignUpSwitcher callbackUrl={callbackUrl} />
      <SignUpForm callbackUrl={callbackUrl} />
      <AuthPrompt
        text={t("haveAccount")}
        linkLabel={t("signIn")}
        href={{ pathname: "/sign-in", query: callbackQuery(callbackUrl) }}
      />
    </AuthCard>
  );
}
