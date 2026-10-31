import type { Metadata } from "next";
import { Star, UserRound } from "lucide-react";
import { getTranslations } from "next-intl/server";
import AuthCard from "@/components/auth/auth-card";
import AuthPrompt from "@/components/auth/auth-prompt";
import RoleOption from "@/components/auth/role-option";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth.RoleSelect");

  return { title: t("metaTitle"), description: t("metaDescription") };
}

// TODO: remember the chosen role (guest or member) once sessions exist; for
// now each card simply links onward.
export default async function RoleSelectPage() {
  const t = await getTranslations("Auth.RoleSelect");

  return (
    <AuthCard
      eyebrow={t("eyebrow")}
      title={t("title")}
      description={t("description")}
      showBackBtn={false}
    >
      <div className="flex flex-col gap-3.5">
        <RoleOption
          href="/"
          icon={<UserRound strokeWidth={1.6} />}
          title={t("guest.title")}
          description={t("guest.description")}
        />
        <RoleOption
          href="/sign-up"
          icon={<Star strokeWidth={1.6} />}
          title={t("member.title")}
          description={t("member.description")}
        />
      </div>

      <AuthPrompt
        href="/sign-in"
        linkLabel={t("signIn")}
        text={t("alreadyMember")}
      />
    </AuthCard>
  );
}
