import {
  callbackQuery,
  readCallbackUrl,
  type CallbackSearchParams,
} from "@/lib/auth-routes";

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import AuthCard from "@/components/auth/auth-card";
import AuthPrompt from "@/components/auth/auth-prompt";
import SignInCodeForm from "@/components/auth/sign-in-code-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth.SignInCode");

  return { title: t("metaTitle"), description: t("metaDescription") };
}

// Passwordless sign in with a code sent by SMS. Guest only, like /sign-in
// (its route covers sub-paths).
export default async function SignInCodePage({
  searchParams,
}: {
  searchParams: CallbackSearchParams;
}) {
  const t = await getTranslations("Auth.SignInCode");
  const callbackUrl = readCallbackUrl((await searchParams).callbackUrl);

  return (
    <AuthCard
      eyebrow={t("eyebrow")}
      title={t("title")}
      description={t("description")}
    >
      <SignInCodeForm callbackUrl={callbackUrl} />
      <AuthPrompt
        text={t("havePassword")}
        linkLabel={t("withPassword")}
        href={{ pathname: "/sign-in", query: callbackQuery(callbackUrl) }}
      />
    </AuthCard>
  );
}
